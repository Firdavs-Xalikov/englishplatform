import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';
import { pick } from '../content/i18n.util';
import { Public } from '../common/decorators';
import { AdaptiveService, isValidLevel } from '../adaptive/adaptive.service';
import { masteryScore } from '../adaptive/mastery';

class AnswerDto {
  @IsString() exerciseId!: string;
  // any JSON value (string/number/boolean/array/object); @IsOptional keeps it
  // from being stripped by the global whitelist ValidationPipe
  @IsOptional() answer?: any;
}

class AttemptDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers!: AnswerDto[];
}

class ReviewDto {
  @IsString() vocabularyId!: string;
  @IsString() quality!: string; // AGAIN | HARD | GOOD | EASY
}

@ApiTags('progress')
@Controller('progress')
export class ProgressController {
  constructor(
    private prisma: PrismaService,
    private adaptive: AdaptiveService,
  ) {}

  /** Submit a lesson attempt. Server grades every exercise, awards XP/coins once. */
  @Post('lessons/:id/attempt')
  async submitAttempt(
    @CurrentUser() user: AuthUser,
    @Param('id') lessonId: string,
    @Body() dto: AttemptDto,
  ) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        exercises: true,
        grammarTopic: { select: { slug: true } },
        vocabItems: { include: { vocabulary: { select: { category: true } } } },
      },
    });
    if (!lesson || lesson.status !== 'PUBLISHED') {
      throw new BadRequestException('Lesson not found');
    }

    // idempotency: one completed attempt per user per lesson per "session" is not enforced,
    // but XP for lesson completion is only granted once (first completion).
    const alreadyCompleted = await this.prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
    });

    const byId = new Map(lesson.exercises.map((e) => [e.id, e]));
    const results: {
      exerciseId: string;
      correct: boolean;
      correctAnswer?: any;
    }[] = [];
    const mistakes: any[] = [];
    let correctCount = 0;

    for (const ex of lesson.exercises) {
      const sub = dto.answers.find((a) => a.exerciseId === ex.id);
      const graded = gradeExercise(ex, sub?.answer);
      results.push({
        exerciseId: ex.id,
        correct: graded.correct,
        correctAnswer: graded.correctAnswer,
      });
      if (graded.correct) correctCount++;
      else {
        mistakes.push({
          source: 'LESSON',
          sourceId: ex.id,
          question: JSON.stringify(ex.prompt),
          userAnswer: sub?.answer != null ? String(sub.answer) : null,
          correctAnswer:
            graded.correctAnswer != null ? String(graded.correctAnswer) : null,
          explanation: (ex.payload as any)?.explanation ?? null,
          relatedLessonId: lessonId,
        });
      }
    }

    const total = lesson.exercises.length;
    const score = total === 0 ? 0 : Math.round((correctCount / total) * 100);
    const passed = score >= 60;

    // XP: per-exercise XP for correct answers + lesson bonus only on first completion.
    const exerciseXp = results.reduce((sum, r, i) => {
      const ex = lesson.exercises[i];
      return sum + (r.correct ? ex.xpReward : 0);
    }, 0);
    const firstCompletion =
      !alreadyCompleted || alreadyCompleted.status !== 'COMPLETED';
    const lessonXp = firstCompletion && passed ? lesson.xpReward : 0;
    const lessonCoins = firstCompletion && passed ? lesson.coinReward : 0;
    const totalXp = exerciseXp + lessonXp;
    const totalCoins = lessonCoins + Math.floor(correctCount / 2);

    const [attempt] = await this.prisma.$transaction([
      this.prisma.lessonAttempt.create({
        data: {
          userId: user.id,
          lessonId,
          score,
          total,
          xpEarned: totalXp,
          coinsEarned: totalCoins,
        },
      }),
      this.prisma.userProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId } },
        create: {
          userId: user.id,
          lessonId,
          status: passed ? 'COMPLETED' : 'IN_PROGRESS',
          score,
          completedAt: passed ? new Date() : null,
        },
        update: {
          status: passed ? 'COMPLETED' : undefined,
          score: Math.max(score, alreadyCompleted?.score ?? 0),
          completedAt: passed ? new Date() : undefined,
        },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          xp: { increment: totalXp },
          coins: { increment: totalCoins },
        },
      }),
      ...(totalXp > 0
        ? [
            this.prisma.xPTransaction.create({
              data: {
                userId: user.id,
                amount: totalXp,
                reason: 'LESSON',
                sourceId: lessonId,
              },
            }),
          ]
        : []),
      ...(totalCoins > 0
        ? [
            this.prisma.coinTransaction.create({
              data: {
                userId: user.id,
                amount: totalCoins,
                reason: 'LESSON',
                sourceId: lessonId,
              },
            }),
          ]
        : []),
      ...mistakes.map((m) =>
        this.prisma.userMistake.create({
          data: { userId: user.id, ...m },
        }),
      ),
    ]);

    // update knowledge mastery (grammar topic, skills, vocab categories)
    await this.adaptive.recordLesson(
      user.id,
      {
        grammarSlug: lesson.grammarTopic?.slug ?? null,
        vocabCategories: [
          ...new Set(lesson.vocabItems.map((v) => v.vocabulary.category)),
        ],
      },
      results,
      lesson.exercises.map((e) => e.type),
    );

    // streak + achievements (best-effort, non-blocking)
    await this.touchStreak(user.id);
    await this.checkAchievements(user.id);

    return {
      attemptId: attempt.id,
      score,
      passed,
      correctCount,
      total,
      xpEarned: totalXp,
      coinsEarned: totalCoins,
      results,
    };
  }

  /** Record a practice session (listening/speaking/reading/writing). Small server-computed rewards. */
  @Post('practice')
  async practice(
    @CurrentUser() user: AuthUser,
    @Body() body: { type?: string; score?: number; total?: number },
  ) {
    const total = Math.max(1, Math.min(100, Number(body.total) || 1));
    const score = Math.max(0, Math.min(total, Number(body.score) || 0));
    const ratio = score / total;
    const xpEarned = Math.round(5 + ratio * 15);
    const coinsEarned = Math.round(ratio * 5);
    const type = String(body.type ?? 'practice')
      .toUpperCase()
      .slice(0, 30);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          xp: { increment: xpEarned },
          coins: { increment: coinsEarned },
        },
      }),
      this.prisma.xPTransaction.create({
        data: {
          userId: user.id,
          amount: xpEarned,
          reason: 'PRACTICE',
          sourceId: type,
        },
      }),
      this.prisma.coinTransaction.create({
        data: {
          userId: user.id,
          amount: coinsEarned,
          reason: 'PRACTICE',
          sourceId: type,
        },
      }),
    ]);
    await this.touchStreak(user.id);
    await this.checkAchievements(user.id);
    return { xpEarned, coinsEarned };
  }

  /** Instant single-exercise check (does not record attempt). */
  @Post('check')
  async checkExercise(
    @CurrentUser() user: AuthUser,
    @Body() body: { exerciseId: string; answer: any },
  ) {
    const ex = await this.prisma.exercise.findUnique({
      where: { id: body.exerciseId },
      include: {
        lesson: { include: { grammarTopic: { select: { slug: true } } } },
      },
    });
    if (!ex) throw new BadRequestException('Exercise not found');
    const graded = gradeExercise(ex, body.answer);
    const p: any = ex.payload ?? {};
    // single-answer evidence still feeds mastery (weaker weight via attempts count)
    await this.adaptive.recordExercise(
      user.id,
      { grammarSlug: ex.lesson?.grammarTopic?.slug ?? null },
      ex.type,
      graded.correct,
    );
    return {
      correct: graded.correct,
      correctAnswer: graded.correctAnswer ?? p.solution ?? null,
      explanation: p.explanation ?? null,
    };
  }

  // ---------- Guest learning (no account required) ----------

  /**
   * Grade a guest lesson attempt without persisting anything.
   * Guests keep progress in localStorage; it is transferred on registration
   * via /progress/sync-guest.
   */
  @Public()
  @Post('guest-attempt')
  async guestAttempt(
    @Body()
    body: {
      lessonId: string;
      answers: { exerciseId: string; answer: any }[];
    },
  ) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: body.lessonId },
      include: { exercises: true },
    });
    if (!lesson || lesson.status !== 'PUBLISHED') {
      throw new BadRequestException('Lesson not found');
    }
    const results = lesson.exercises.map((ex) => {
      const sub = body.answers?.find((a) => a.exerciseId === ex.id);
      return { exerciseId: ex.id, ...gradeExercise(ex, sub?.answer) };
    });
    const correctCount = results.filter((r) => r.correct).length;
    const total = results.length;
    const score = total === 0 ? 0 : Math.round((correctCount / total) * 100);
    return {
      score,
      passed: score >= 60,
      correctCount,
      total,
      results: results.map((r) => ({
        exerciseId: r.exerciseId,
        correct: r.correct,
        correctAnswer: r.correctAnswer ?? null,
      })),
    };
  }

  /** Instant check for guests — same grading, no persistence, no auth. */
  @Public()
  @Post('guest-check')
  async guestCheck(@Body() body: { exerciseId: string; answer: any }) {
    const ex = await this.prisma.exercise.findUnique({
      where: { id: body.exerciseId },
    });
    if (!ex) throw new BadRequestException('Exercise not found');
    const graded = gradeExercise(ex, body.answer);
    const p: any = ex.payload ?? {};
    return {
      correct: graded.correct,
      correctAnswer: graded.correctAnswer ?? p.solution ?? null,
      explanation: p.explanation ?? null,
    };
  }

  /**
   * Merge guest progress (localStorage snapshot) into a new account.
   * Idempotent via profile.guestSyncedAt — calling twice does not duplicate
   * XP, coins, lessons, or mistakes.
   */
  @Post('sync-guest')
  async syncGuest(@CurrentUser() user: AuthUser, @Body() body: any) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId: user.id },
    });
    if (profile?.guestSyncedAt)
      return { synced: false, reason: 'already_synced' };

    const lessons: { lessonId: string; score: number }[] = Array.isArray(
      body.lessons,
    )
      ? body.lessons.slice(0, 500)
      : [];
    const mistakes: any[] = Array.isArray(body.mistakes)
      ? body.mistakes.slice(0, 500)
      : [];
    const mastery: any[] = Array.isArray(body.mastery)
      ? body.mastery.slice(0, 500)
      : [];
    const dictionaryIds: string[] = Array.isArray(body.dictionary)
      ? body.dictionary.slice(0, 2000)
      : [];
    const xp = Math.max(0, Math.min(1_000_000, Number(body.xp) || 0));
    const coins = Math.max(0, Math.min(1_000_000, Number(body.coins) || 0));

    const ops: any[] = [];
    // completed lessons -> UserProgress (no XP re-award; XP comes as one lump sum)
    for (const l of lessons) {
      ops.push(
        this.prisma.userProgress.upsert({
          where: { userId_lessonId: { userId: user.id, lessonId: l.lessonId } },
          create: {
            userId: user.id,
            lessonId: l.lessonId,
            status: 'COMPLETED',
            score: Math.max(0, Math.min(100, Number(l.score) || 0)),
            completedAt: new Date(),
          },
          update: {},
        }),
      );
    }
    for (const m of mistakes) {
      if (!m.question) continue;
      ops.push(
        this.prisma.userMistake.create({
          data: {
            userId: user.id,
            source: 'LESSON',
            sourceId: m.sourceId ?? null,
            question: String(m.question).slice(0, 2000),
            userAnswer:
              m.userAnswer != null ? String(m.userAnswer).slice(0, 2000) : null,
            correctAnswer:
              m.correctAnswer != null
                ? String(m.correctAnswer).slice(0, 2000)
                : null,
            explanation: m.explanation ?? null,
            relatedLessonId: m.relatedLessonId ?? null,
          },
        }),
      );
    }
    // mastery: take element-wise max so re-sync can't inflate evidence counts
    for (const m of mastery) {
      if (!m.topicKey || !m.topicType) continue;
      const existing = await this.prisma.topicMastery.findUnique({
        where: {
          userId_topicKey: { userId: user.id, topicKey: String(m.topicKey) },
        },
      });
      if (existing) {
        const correct = Math.max(existing.correct, Number(m.correct) || 0);
        const incorrect = Math.max(
          existing.incorrect,
          Number(m.incorrect) || 0,
        );
        const attempts = Math.max(existing.attempts, Number(m.attempts) || 0);
        ops.push(
          this.prisma.topicMastery.update({
            where: { id: existing.id },
            data: {
              correct,
              incorrect,
              attempts,
              score: masteryScore(correct, incorrect, attempts),
            },
          }),
        );
      } else {
        const correct = Math.max(0, Number(m.correct) || 0);
        const incorrect = Math.max(0, Number(m.incorrect) || 0);
        const attempts = Math.max(1, Number(m.attempts) || 1);
        ops.push(
          this.prisma.topicMastery.create({
            data: {
              userId: user.id,
              topicKey: String(m.topicKey),
              topicType: String(m.topicType),
              correct,
              incorrect,
              attempts,
              score: masteryScore(correct, incorrect, attempts),
              lastActivityAt: new Date(),
            },
          }),
        );
      }
    }
    for (const vid of dictionaryIds) {
      ops.push(
        this.prisma.userDictionary.upsert({
          where: {
            userId_vocabularyId: { userId: user.id, vocabularyId: vid },
          },
          create: { userId: user.id, vocabularyId: vid },
          update: {},
        }),
        this.prisma.vocabularyReview.upsert({
          where: {
            userId_vocabularyId: { userId: user.id, vocabularyId: vid },
          },
          create: { userId: user.id, vocabularyId: vid },
          update: {},
        }),
      );
    }
    if (xp > 0 || coins > 0) {
      ops.push(
        this.prisma.user.update({
          where: { id: user.id },
          data: { xp: { increment: xp }, coins: { increment: coins } },
        }),
        ...(xp > 0
          ? [
              this.prisma.xPTransaction.create({
                data: {
                  userId: user.id,
                  amount: xp,
                  reason: 'GUEST_SYNC',
                  sourceId: 'guest',
                },
              }),
            ]
          : []),
        ...(coins > 0
          ? [
              this.prisma.coinTransaction.create({
                data: {
                  userId: user.id,
                  amount: coins,
                  reason: 'GUEST_SYNC',
                  sourceId: 'guest',
                },
              }),
            ]
          : []),
      );
    }
    // selected level
    if (body.level && isValidLevel(String(body.level))) {
      ops.push(
        this.prisma.user.update({
          where: { id: user.id },
          data: { level: String(body.level) },
        }),
      );
    }
    // mark synced
    ops.push(
      this.prisma.userProfile.upsert({
        where: { userId: user.id },
        create: { userId: user.id, guestSyncedAt: new Date() },
        update: { guestSyncedAt: new Date() },
      }),
    );

    await this.prisma.$transaction(ops);
    return { synced: true, lessons: lessons.length, mistakes: mistakes.length };
  }

  @Get('me')
  async myProgress(@CurrentUser() user: AuthUser) {
    const [progress, attempts, mistakes] = await Promise.all([
      this.prisma.userProgress.findMany({
        where: { userId: user.id },
        include: { lesson: { include: { translations: true, world: true } } },
      }),
      this.prisma.lessonAttempt.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.prisma.userMistake.findMany({
        where: { userId: user.id, resolved: false },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ]);
    return { progress, attempts, mistakes };
  }

  // ---------- Mistakes ----------

  @Get('mistakes')
  mistakes(@CurrentUser() user: AuthUser) {
    return this.prisma.userMistake.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  @Post('mistakes/:id/resolve')
  async resolveMistake(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.prisma.userMistake.updateMany({
      where: { id, userId: user.id },
      data: { resolved: true },
    });
  }

  // ---------- Vocabulary SRS ----------

  @Get('reviews/due')
  async dueReviews(@CurrentUser() user: AuthUser, @Query('lang') lang = 'en') {
    const reviews = await this.prisma.vocabularyReview.findMany({
      where: { userId: user.id, dueAt: { lte: new Date() } },
      include: { vocabulary: { include: { translations: true } } },
      orderBy: { dueAt: 'asc' },
      take: 20,
    });
    return reviews.map((r) => {
      const vt = pick(r.vocabulary.translations, lang);
      return {
        vocabularyId: r.vocabularyId,
        word: r.vocabulary.word,
        ipa: r.vocabulary.ipa,
        audioUrl: r.vocabulary.audioUrl,
        translation: vt?.translation ?? '',
        example: r.vocabulary.example,
        exampleTranslation: vt?.exampleTranslation ?? null,
        ease: r.ease,
        intervalDays: r.intervalDays,
        reps: r.reps,
      };
    });
  }

  @Post('reviews')
  async submitReview(@CurrentUser() user: AuthUser, @Body() dto: ReviewDto) {
    const quality = dto.quality.toUpperCase();
    const grade = { AGAIN: 1, HARD: 2, GOOD: 3, EASY: 4 }[quality] ?? 3;
    const existing = await this.prisma.vocabularyReview.findUnique({
      where: {
        userId_vocabularyId: {
          userId: user.id,
          vocabularyId: dto.vocabularyId,
        },
      },
    });
    const ease = existing?.ease ?? 2.5;
    const interval = existing?.intervalDays ?? 0;
    const reps = existing?.reps ?? 0;
    const lapses = existing?.lapses ?? 0;

    // simplified SM-2
    let newEase = ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
    newEase = Math.max(1.3, newEase);
    let newInterval: number;
    let newLapses = lapses;
    if (grade === 1) {
      newInterval = 0; // review again soon (10 min)
      newLapses++;
    } else if (reps === 0 && grade >= 3) {
      newInterval = grade === 4 ? 4 : 1;
    } else if (interval === 0) {
      newInterval = 1;
    } else {
      newInterval = Math.round(interval * newEase * (grade === 4 ? 1.3 : 1));
    }
    const minutes = newInterval === 0 ? 10 : newInterval * 24 * 60;
    const dueAt = new Date(Date.now() + minutes * 60 * 1000);

    const review = await this.prisma.vocabularyReview.upsert({
      where: {
        userId_vocabularyId: {
          userId: user.id,
          vocabularyId: dto.vocabularyId,
        },
      },
      create: {
        userId: user.id,
        vocabularyId: dto.vocabularyId,
        ease: newEase,
        intervalDays: Math.max(0, Math.round(newInterval)),
        reps: reps + 1,
        lapses: newLapses,
        dueAt,
        lastReviewedAt: new Date(),
      },
      update: {
        ease: newEase,
        intervalDays: Math.max(0, Math.round(newInterval)),
        reps: reps + 1,
        lapses: newLapses,
        dueAt,
        lastReviewedAt: new Date(),
      },
    });

    // small XP for reviewing
    await this.prisma.user.update({
      where: { id: user.id },
      data: { xp: { increment: 2 } },
    });
    await this.prisma.xPTransaction.create({
      data: {
        userId: user.id,
        amount: 2,
        reason: 'VOCAB_REVIEW',
        sourceId: dto.vocabularyId,
      },
    });

    return review;
  }

  // ---------- Personal dictionary ----------

  @Get('dictionary')
  async dictionary(@CurrentUser() user: AuthUser, @Query('lang') lang = 'en') {
    const items = await this.prisma.userDictionary.findMany({
      where: { userId: user.id },
      include: { vocabulary: { include: { translations: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((d) => {
      const vt = pick(d.vocabulary.translations, lang);
      return {
        id: d.id,
        vocabularyId: d.vocabularyId,
        word: d.vocabulary.word,
        ipa: d.vocabulary.ipa,
        audioUrl: d.vocabulary.audioUrl,
        category: d.vocabulary.category,
        memoryHint: d.vocabulary.memoryHint,
        example: d.vocabulary.example,
        translation: vt?.translation ?? '',
        exampleTranslation: vt?.exampleTranslation ?? null,
        status: d.status,
        notes: d.notes,
      };
    });
  }

  @Post('dictionary')
  async addToDictionary(
    @CurrentUser() user: AuthUser,
    @Body() body: { vocabularyId: string; notes?: string },
  ) {
    const entry = await this.prisma.userDictionary.upsert({
      where: {
        userId_vocabularyId: {
          userId: user.id,
          vocabularyId: body.vocabularyId,
        },
      },
      create: {
        userId: user.id,
        vocabularyId: body.vocabularyId,
        notes: body.notes,
      },
      update: { notes: body.notes },
    });
    // add to SRS queue if new
    await this.prisma.vocabularyReview.upsert({
      where: {
        userId_vocabularyId: {
          userId: user.id,
          vocabularyId: body.vocabularyId,
        },
      },
      create: { userId: user.id, vocabularyId: body.vocabularyId },
      update: {},
    });
    return entry;
  }

  @Post('dictionary/:vocabularyId/status')
  async setWordStatus(
    @CurrentUser() user: AuthUser,
    @Param('vocabularyId') vocabularyId: string,
    @Body() body: { status: string },
  ) {
    return this.prisma.userDictionary.updateMany({
      where: { userId: user.id, vocabularyId },
      data: { status: body.status },
    });
  }

  // ---------- helpers ----------

  private async touchStreak(userId: string) {
    const today = startOfDay(new Date());
    const streak = await this.prisma.streak.findUnique({ where: { userId } });
    if (!streak) {
      await this.prisma.streak.create({
        data: { userId, current: 1, longest: 1, lastActiveOn: today },
      });
      return;
    }
    const last = streak.lastActiveOn ? startOfDay(streak.lastActiveOn) : null;
    if (last && last.getTime() === today.getTime()) return; // already counted today
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const current =
      last && last.getTime() === yesterday.getTime() ? streak.current + 1 : 1;
    await this.prisma.streak.update({
      where: { userId },
      data: {
        current,
        longest: Math.max(streak.longest, current),
        lastActiveOn: today,
      },
    });
  }

  private async checkAchievements(userId: string) {
    const achievements = await this.prisma.achievement.findMany();
    if (achievements.length === 0) return;
    const [lessonsCompleted, wordsLearned, gamesPlayed, streak] =
      await Promise.all([
        this.prisma.userProgress.count({
          where: { userId, status: 'COMPLETED' },
        }),
        this.prisma.userDictionary.count({ where: { userId } }),
        this.prisma.gameResult.count({ where: { userId } }),
        this.prisma.streak.findUnique({ where: { userId } }),
      ]);
    const earned = await this.prisma.userAchievement.findMany({
      where: { userId },
    });
    const earnedKeys = new Set(earned.map((e) => e.achievementId));

    for (const a of achievements) {
      if (earnedKeys.has(a.id)) continue;
      const c = a.condition as any;
      let progress = 0;
      switch (c?.type) {
        case 'LESSONS_COMPLETED':
          progress = lessonsCompleted;
          break;
        case 'WORDS_LEARNED':
          progress = wordsLearned;
          break;
        case 'GAMES_PLAYED':
          progress = gamesPlayed;
          break;
        case 'STREAK_DAYS':
          progress = streak?.current ?? 0;
          break;
        case 'XP_TOTAL': {
          const u = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { xp: true },
          });
          progress = u?.xp ?? 0;
          break;
        }
        default:
          continue;
      }
      if (progress >= (c?.value ?? Infinity)) {
        await this.prisma.userAchievement.create({
          data: { userId, achievementId: a.id },
        });
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            xp: { increment: a.xpReward },
            coins: { increment: a.coinReward },
          },
        });
        if (a.xpReward > 0) {
          await this.prisma.xPTransaction.create({
            data: {
              userId,
              amount: a.xpReward,
              reason: 'ACHIEVEMENT',
              sourceId: a.id,
            },
          });
        }
        if (a.coinReward > 0) {
          await this.prisma.coinTransaction.create({
            data: {
              userId,
              amount: a.coinReward,
              reason: 'ACHIEVEMENT',
              sourceId: a.id,
            },
          });
        }
      }
    }
  }
}

/** Server-side grading for exercise types. */
export function gradeExercise(
  ex: any,
  answer: any,
): { correct: boolean; correctAnswer?: any } {
  const p = ex.payload;
  const sol = p?.solution;
  const solByLang = p?.solutionByLang ? Object.values(p.solutionByLang) : [];
  const acceptedAll = (v: any) =>
    [sol, ...solByLang].filter((x) => x !== undefined);
  switch (ex.type) {
    case 'MULTIPLE_CHOICE':
    case 'TRANSLATE':
    case 'TRUE_FALSE':
    case 'LISTEN_CHOOSE': {
      const accepted = acceptedAll(sol).flatMap((s: any) =>
        Array.isArray(s) ? s : [s],
      );
      const norm = (v: any) =>
        String(v ?? '')
          .trim()
          .toLowerCase();
      return {
        correct: accepted.some((s: any) => norm(s) === norm(answer)),
        correctAnswer: sol ?? p?.solutionByLang,
      };
    }
    case 'FILL_BLANK': {
      const accepted = acceptedAll(sol).flatMap((s: any) =>
        Array.isArray(s) ? s : [s],
      );
      const norm = (v: any) =>
        String(v ?? '')
          .trim()
          .toLowerCase();
      return {
        correct: accepted.some((s: any) => norm(s) === norm(answer)),
        correctAnswer: sol,
      };
    }
    case 'ORDER_WORDS': {
      const norm = (v: any) =>
        Array.isArray(v)
          ? v.map((x) => String(x).toLowerCase()).join(' ')
          : String(v ?? '').toLowerCase();
      const expected = Array.isArray(sol) ? sol.join(' ') : String(sol ?? '');
      return { correct: norm(answer) === norm(expected), correctAnswer: sol };
    }
    case 'MATCH_PAIRS': {
      // answer: object {leftId: rightId} or array of pairs; solution: array of [l,r]
      if (!sol) return { correct: false };
      const pairs = Array.isArray(sol) ? sol : Object.entries(sol);
      const submitted = Array.isArray(answer)
        ? answer
        : Object.entries(answer ?? {});
      const ok =
        pairs.length === submitted.length &&
        pairs.every(([l, r]: any[]) =>
          submitted.some(
            ([sl, sr]: any[]) =>
              String(sl) === String(l) && String(sr) === String(r),
          ),
        );
      return { correct: ok, correctAnswer: sol };
    }
    case 'FREE_TEXT':
    case 'LISTEN_TYPE': {
      // lenient check: normalized equality against accepted answers
      const accepted = Array.isArray(sol) ? sol : [sol];
      const norm = (v: any) =>
        String(v ?? '')
          .trim()
          .toLowerCase()
          .replace(/[.,!?]/g, '')
          .replace(/\s+/g, ' ');
      return {
        correct: accepted.some((s: any) => norm(s) === norm(answer)),
        correctAnswer: sol,
      };
    }
    default:
      return { correct: false };
  }
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
