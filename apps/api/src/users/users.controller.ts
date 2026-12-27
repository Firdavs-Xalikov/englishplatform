import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';

const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

class OnboardingDto {
  @IsOptional() @IsIn(['CHILD', 'TEEN', 'ADULT']) ageGroup?: string;
  @IsOptional() @IsString() nativeLanguage?: string;
  @IsOptional() @IsString() goal?: string;
  @IsOptional() @IsIn([...LEVELS, 'unknown']) level?: string;
  @IsOptional() @IsInt() @Min(1) @Max(120) dailyGoalMinutes?: number;
  @IsOptional() @IsString() activities?: string; // comma-separated
  @IsOptional() @IsIn(['start', 'test']) placementChoice?: string;
}

class LevelDto {
  @IsIn(LEVELS) level!: string;
}

class LearningPrefsDto {
  @IsOptional() @IsIn([5, 10, 15, 20, 30, 45, 60, 90, 120]) lessonDurationMinutes?: number;
  @IsOptional() @IsInt() @Min(5) @Max(120) dailyGoalMinutes?: number;
  @IsOptional() @IsIn(['STANDARD', 'INTENSIVE']) learningMode?: string;
  @IsOptional() @IsString() interests?: string; // comma-separated
}

class GoalDto {
  @IsOptional() @IsIn(['A0', 'A1']) currentLevel?: string;
  @IsOptional() @IsIn(['A0', 'A1']) targetLevel?: string;
  @IsOptional() @IsString() targetDate?: string; // YYYY-MM-DD
  @IsOptional() @IsInt() @Min(5) @Max(120) dailyMinutes?: number;
  @IsOptional() @IsIn(['STANDARD', 'INTENSIVE']) mode?: string;
}

class SettingsDto {
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsString() fontSize?: string;
  @IsOptional() @IsString() uiLanguage?: string;
  @IsOptional() @IsString() soundEnabled?: string;
  @IsOptional() @IsString() slowAudio?: string;
  @IsOptional() @IsString() socialPrivacy?: string;
  @IsOptional() @IsString() publicProfile?: string;
}

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get('me')
  async me(@CurrentUser() user: AuthUser) {
    return this.prisma.user.findUnique({
      where: { id: user.id },
      include: {
        profile: true,
        settings: true,
        streak: true,
        character: true,
      },
    });
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: AuthUser,
    @Body() body: { name?: string; uiLanguage?: string },
  ) {
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { name: body.name },
    });
    if (body.uiLanguage) {
      await this.prisma.userSettings.upsert({
        where: { userId: user.id },
        create: { userId: user.id, uiLanguage: body.uiLanguage },
        update: { uiLanguage: body.uiLanguage },
      });
    }
    return updated;
  }

  @Patch('me/onboarding')
  async onboarding(@CurrentUser() user: AuthUser, @Body() dto: OnboardingDto) {
    const activities = (dto.activities ?? '')
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean) as any[];
    const level = dto.level && dto.level !== 'unknown' ? dto.level : undefined;
    const profile = await this.prisma.userProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        ageGroup: (dto.ageGroup as any) ?? null,
        nativeLanguage: dto.nativeLanguage ?? null,
        goal: dto.goal ?? null,
        dailyGoalMinutes: dto.dailyGoalMinutes ?? 10,
        activities,
        onboardingDone: true,
        placementScore: level === 'A0' ? 0 : level ? null : null,
      },
      update: {
        ageGroup: (dto.ageGroup as any) ?? undefined,
        nativeLanguage: dto.nativeLanguage ?? undefined,
        goal: dto.goal ?? undefined,
        dailyGoalMinutes: dto.dailyGoalMinutes ?? undefined,
        activities: activities.length ? activities : undefined,
        onboardingDone: true,
      },
    });
    if (level) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { level },
      });
    }
    // starter streak record
    await this.prisma.streak.upsert({
      where: { userId: user.id },
      create: { userId: user.id },
      update: {},
    });
    return profile;
  }

  /** Change selected proficiency level (A0-C2). Content availability is honest:
   *  A2+ currently returns IN_DEVELOPMENT until curricula are authored. */
  @Patch('me/level')
  async setLevel(@CurrentUser() user: AuthUser, @Body() dto: LevelDto) {
    await this.prisma.user.update({
      where: { id: user.id },
      data: { level: dto.level },
    });
    return { level: dto.level };
  }

  /** Learning preferences: lesson duration + interests. */
  @Patch('me/learning-prefs')
  async learningPrefs(
    @CurrentUser() user: AuthUser,
    @Body() dto: LearningPrefsDto,
  ) {
    const interests = (dto.interests ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 20);
    return this.prisma.userProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        lessonDurationMinutes: dto.lessonDurationMinutes ?? 10,
        dailyGoalMinutes: dto.dailyGoalMinutes ?? 10,
        learningMode: (dto.learningMode as any) ?? 'STANDARD',
        interests,
      },
      update: {
        lessonDurationMinutes: dto.lessonDurationMinutes ?? undefined,
        dailyGoalMinutes: dto.dailyGoalMinutes ?? undefined,
        learningMode: dto.learningMode ?? undefined,
        interests: dto.interests !== undefined ? interests : undefined,
      },
    });
  }

  // ---------- Long-term learning goal (A0 -> A1) ----------

  @Get('me/goal')
  async getGoal(@CurrentUser() user: AuthUser) {
    const goal = await this.prisma.learningGoal.findUnique({
      where: { userId: user.id },
    });
    return { goal: goal ? await this.withGoalPlan(user.id, goal) : null };
  }

  @Patch('me/goal')
  async setGoal(@CurrentUser() user: AuthUser, @Body() dto: GoalDto) {
    const data: any = {};
    if (dto.currentLevel) data.currentLevel = dto.currentLevel;
    if (dto.targetLevel) data.targetLevel = dto.targetLevel;
    if (dto.dailyMinutes) data.dailyMinutes = dto.dailyMinutes;
    if (dto.mode) data.mode = dto.mode;
    if (dto.targetDate !== undefined) {
      data.targetDate = dto.targetDate ? new Date(`${dto.targetDate}T00:00:00`) : null;
    }
    const goal = await this.prisma.learningGoal.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
    });
    // mirror mode/daily minutes into learning prefs so the daily plan adapts
    await this.prisma.userProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        dailyGoalMinutes: goal.dailyMinutes,
        learningMode: goal.mode,
      },
      update: {
        dailyGoalMinutes: goal.dailyMinutes,
        learningMode: goal.mode,
      },
    });
    return { goal: await this.withGoalPlan(user.id, goal) };
  }

  /**
   * Estimated plan for the goal: lessons remaining in the target level,
   * realistic daily pace, estimated completion date, and assessment dates.
   * Deliberately conservative — no proficiency guarantees.
   */
  private async withGoalPlan(userId: string, goal: any) {
    // A0/A1 content lives in the shared legacy course (level 'A0-A1')
    const course = await this.prisma.course.findFirst({
      where: {
        status: 'PUBLISHED',
        OR: [
          { level: goal.targetLevel },
          {
            level: 'A0-A1',
            slug: 'english-a0-a1',
          },
        ],
      },
      include: {
        worlds: {
          include: {
            lessons: {
              where: { status: 'PUBLISHED' },
              select: { id: true },
            },
          },
        },
      },
    });
    const lessonIds = (course?.worlds ?? []).flatMap((w) =>
      w.lessons.map((l) => l.id),
    );
    const done = lessonIds.length
      ? await this.prisma.userProgress.count({
          where: {
            userId,
            lessonId: { in: lessonIds },
            status: 'COMPLETED',
          },
        })
      : 0;
    const remaining = Math.max(0, lessonIds.length - done);

    // pace: lessons per study day from daily minutes (conservative)
    const lessonsPerDay =
      goal.dailyMinutes >= 45 ? 2 : goal.dailyMinutes >= 20 ? 1.5 : 1;
    const daysNeeded = Math.ceil(remaining / lessonsPerDay);
    const estCompletion = new Date();
    estCompletion.setDate(estCompletion.getDate() + daysNeeded);

    // weekly assessments every Sunday; final = level exam at completion
    const nextSunday = new Date();
    nextSunday.setDate(nextSunday.getDate() + ((7 - nextSunday.getDay()) % 7 || 7));

    return {
      ...goal,
      plan: {
        lessonsTotal: lessonIds.length,
        lessonsDone: done,
        lessonsRemaining: remaining,
        lessonsPerDay,
        estimatedDays: daysNeeded,
        estimatedCompletion: estCompletion.toISOString().slice(0, 10),
        onTrack:
          goal.targetDate == null ||
          estCompletion <= new Date(goal.targetDate),
        nextWeeklyAssessment: nextSunday.toISOString().slice(0, 10),
        finalAssessment: 'a1-final',
      },
    };
  }

  @Patch('me/settings')
  async settings(@CurrentUser() user: AuthUser, @Body() dto: SettingsDto) {
    const map: Record<string, any> = {};
    for (const [k, v] of Object.entries(dto)) {
      if (v === undefined) continue;
      map[k] =
        k === 'soundEnabled' || k === 'slowAudio' || k === 'publicProfile'
          ? v === 'true' || v === true
          : v;
    }
    return this.prisma.userSettings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...map },
      update: map,
    });
  }

  /** GDPR-style data export: everything we store about the user. */
  @Get('me/export')
  async exportData(@CurrentUser() user: AuthUser) {
    const [
      me,
      progress,
      dictionary,
      mistakes,
      achievements,
      reviews,
      gameResults,
    ] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: user.id },
        include: {
          profile: true,
          settings: true,
          streak: true,
          character: true,
        },
      }),
      this.prisma.userProgress.findMany({ where: { userId: user.id } }),
      this.prisma.userDictionary.findMany({ where: { userId: user.id } }),
      this.prisma.userMistake.findMany({ where: { userId: user.id } }),
      this.prisma.userAchievement.findMany({ where: { userId: user.id } }),
      this.prisma.vocabularyReview.findMany({ where: { userId: user.id } }),
      this.prisma.gameResult.findMany({ where: { userId: user.id } }),
    ]);
    if (me) delete (me as any).passwordHash;
    return {
      exportedAt: new Date().toISOString(),
      user: me,
      progress,
      dictionary,
      mistakes,
      achievements,
      vocabularyReviews: reviews,
      gameResults,
    };
  }

  /** Account deletion: soft-delete (deactivates) and anonymizes PII. */
  @Delete('me')
  async deleteMe(@CurrentUser() user: AuthUser) {
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          isActive: false,
          email: `deleted-${user.id}@deleted.ushd.app`,
          name: 'Deleted User',
        },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'ACCOUNT_DELETE',
          entity: 'User',
          entityId: user.id,
        },
      }),
    ]);
    return { deleted: true };
  }

  @Get('me/dashboard')
  async dashboard(@CurrentUser() user: AuthUser) {
    const [
      me,
      completedLessons,
      wordsLearned,
      grammarDone,
      todayXp,
      weekXp,
      dueReviews,
      openMistakes,
      dailyChallenges,
      recentFacts,
    ] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: user.id },
        include: { streak: true, profile: true, character: true },
      }),
      this.prisma.userProgress.count({
        where: { userId: user.id, status: 'COMPLETED' },
      }),
      this.prisma.userDictionary.count({
        where: { userId: user.id },
      }),
      this.prisma.userProgress.count({
        where: {
          userId: user.id,
          status: 'COMPLETED',
          lesson: { grammarTopicId: { not: null } },
        },
      }),
      this.prisma.xPTransaction.aggregate({
        _sum: { amount: true },
        where: { userId: user.id, createdAt: { gte: startOfDay(new Date()) } },
      }),
      this.prisma.xPTransaction.aggregate({
        _sum: { amount: true },
        where: {
          userId: user.id,
          createdAt: { gte: startOfDay(addDays(new Date(), -7)) },
        },
      }),
      this.prisma.vocabularyReview.count({
        where: { userId: user.id, dueAt: { lte: new Date() } },
      }),
      this.prisma.userMistake.count({
        where: { userId: user.id, resolved: false },
      }),
      this.prisma.dailyChallenge.findMany({
        where: { date: startOfDay(new Date()) },
        include: {
          completions: { where: { userId: user.id } },
          translations: true,
        },
      }),
      this.prisma.fact.findMany({
        where: { status: 'PUBLISHED' },
        include: { translations: true },
        take: 1,
        orderBy: { slug: 'asc' },
      }),
    ]);

    // next recommended lesson: first published lesson not completed, in order
    const nextLesson = await this.prisma.lesson.findFirst({
      where: {
        status: 'PUBLISHED',
        progress: { none: { userId: user.id, status: 'COMPLETED' } },
      },
      orderBy: [{ world: { order: 'asc' } }, { order: 'asc' }],
      include: { translations: true, world: true },
    });

    return {
      user: me,
      stats: {
        lessonsCompleted: completedLessons,
        wordsLearned,
        grammarTopicsCompleted: grammarDone,
        xpToday: todayXp._sum.amount ?? 0,
        xpThisWeek: weekXp._sum.amount ?? 0,
        reviewsDue: dueReviews,
        openMistakes,
      },
      nextLesson,
      dailyChallenges,
      dailyFact: recentFacts[0] ?? null,
    };
  }
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
