import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { pick, pickJson } from '../content/i18n.util';
import {
  masteryScore,
  masteryCategory,
  skillKeyForExercise,
  SKILL_LABELS,
  MasteryCategory,
} from './mastery';
import { prerequisitesOf } from './prereqs';

/** CEFR levels offered by the platform. Only A0/A1 have full content today. */
export const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Level = (typeof LEVELS)[number];

/** Legacy single course covers A0–A1; world order maps to its level there. */
const LEGACY_COURSE_LEVEL = 'A0-A1';
const WORLD_LEVEL: Record<number, Level> = {
  1: 'A0',
  2: 'A1',
  3: 'A1',
  4: 'A1',
  5: 'A1',
  6: 'A1',
};

export function isValidLevel(level: string): level is Level {
  return (LEVELS as readonly string[]).includes(level);
}

/** CEFR level of a world: dedicated courses use course.level; the legacy
 *  A0–A1 course keeps the historical world-order mapping. */
export function levelOfWorld(w: {
  order: number;
  course?: { level?: string | null } | null;
}): Level {
  const cl = w.course?.level;
  if (cl === LEGACY_COURSE_LEVEL) {
    return WORLD_LEVEL[w.order] ?? 'A1';
  }
  if (cl && isValidLevel(cl)) return cl;
  return 'A1';
}

interface LessonTopics {
  grammarSlug?: string | null;
  vocabCategories?: string[];
}

@Injectable()
export class AdaptiveService {
  constructor(private prisma: PrismaService) {}

  // ---------- mastery recording ----------

  /**
   * Record a full lesson attempt. `results` = per-exercise correctness.
   * Grammar topic + skill keys get per-exercise evidence; each vocabulary
   * category gets one lesson-level evidence unit (correct if lesson accuracy
   * >= 60%).
   */
  async recordLesson(
    userId: string,
    lesson: LessonTopics & { exercises?: { type: string }[] },
    results: { correct: boolean }[],
    exerciseTypes: string[],
  ) {
    const keys = new Map<
      string,
      { topicType: string; correct: number; incorrect: number }
    >();
    const add = (key: string, topicType: string, ok: boolean) => {
      const g = keys.get(key) ?? { topicType, correct: 0, incorrect: 0 };
      if (ok) g.correct++;
      else g.incorrect++;
      keys.set(key, g);
    };

    results.forEach((r, i) => {
      if (lesson.grammarSlug)
        add(`grammar:${lesson.grammarSlug}`, 'GRAMMAR', r.correct);
      add(skillKeyForExercise(exerciseTypes[i] ?? ''), 'SKILL', r.correct);
    });

    // vocabulary categories: one evidence unit per category per lesson
    const acc = results.length
      ? results.filter((r) => r.correct).length / results.length
      : 0;
    for (const cat of lesson.vocabCategories ?? []) {
      add(`vocab:${cat.toLowerCase()}`, 'VOCAB', acc >= 0.6);
    }

    await this.apply(keys, userId);
  }

  /** Record a single checked exercise (instant feedback path). */
  async recordExercise(
    userId: string,
    lesson: LessonTopics,
    exerciseType: string,
    correct: boolean,
  ) {
    const keys = new Map<
      string,
      { topicType: string; correct: number; incorrect: number }
    >();
    const add = (key: string, topicType: string, ok: boolean) => {
      const g = keys.get(key) ?? { topicType, correct: 0, incorrect: 0 };
      if (ok) g.correct++;
      else g.incorrect++;
      keys.set(key, g);
    };
    if (lesson.grammarSlug)
      add(`grammar:${lesson.grammarSlug}`, 'GRAMMAR', correct);
    add(skillKeyForExercise(exerciseType), 'SKILL', correct);
    await this.apply(keys, userId);
  }

  private async apply(
    keys: Map<
      string,
      { topicType: string; correct: number; incorrect: number }
    >,
    userId: string,
  ) {
    for (const [topicKey, delta] of keys) {
      const row = await this.prisma.topicMastery.upsert({
        where: { userId_topicKey: { userId, topicKey } },
        create: {
          userId,
          topicKey,
          topicType: delta.topicType,
          correct: delta.correct,
          incorrect: delta.incorrect,
          attempts: 1,
          lastActivityAt: new Date(),
        },
        update: {
          correct: { increment: delta.correct },
          incorrect: { increment: delta.incorrect },
          attempts: { increment: 1 },
          lastActivityAt: new Date(),
        },
      });
      const score = masteryScore(row.correct, row.incorrect, row.attempts);
      if (score !== row.score) {
        await this.prisma.topicMastery.update({
          where: { id: row.id },
          data: { score },
        });
      }
    }
  }

  // ---------- queries ----------

  async getMastery(userId: string) {
    const rows = await this.prisma.topicMastery.findMany({ where: { userId } });
    return rows.map((r) => ({
      ...r,
      category: masteryCategory(r.score),
    }));
  }

  /** Knowledge map: grammar topics + vocab categories + skills with mastery. */
  async getMap(userId: string, lang = 'en') {
    const [topics, vocabCats, masteryRows, reviewRows] = await Promise.all([
      this.prisma.grammarTopic.findMany({
        where: { status: 'PUBLISHED' },
        include: { translations: true },
        orderBy: { order: 'asc' },
      }),
      this.prisma.vocabulary.groupBy({
        by: ['category'],
        where: { status: 'PUBLISHED' },
        _count: true,
      }),
      this.prisma.topicMastery.findMany({ where: { userId } }),
      this.prisma.topicReview.findMany({ where: { userId } }),
    ]);
    const m = new Map(masteryRows.map((r) => [r.topicKey, r]));
    const reviews = new Map(reviewRows.map((r) => [r.topicKey, r]));

    const node = (
      key: string,
      type: string,
      label: string,
      extra: any = {},
    ) => {
      const row = m.get(key);
      const rev = reviews.get(key);
      const score = row?.score ?? 0;
      return {
        key,
        type,
        label,
        mastery: score,
        category: masteryCategory(score),
        attempts: row?.attempts ?? 0,
        reviewDue: rev ? rev.dueAt <= new Date() : false,
        ...extra,
      };
    };

    return {
      grammar: topics.map((t) => {
        const tr = pick(t.translations, lang);
        return node(`grammar:${t.slug}`, 'GRAMMAR', tr?.title ?? t.slug, {
          slug: t.slug,
          level: t.level,
          prerequisites: prerequisitesOf(t),
        });
      }),
      vocabulary: vocabCats.map((c) =>
        node(`vocab:${c.category.toLowerCase()}`, 'VOCAB', c.category, {
          words: c._count,
        }),
      ),
      skills: Object.keys(SKILL_LABELS).map((k) =>
        node(k, 'SKILL', SKILL_LABELS[k]),
      ),
    };
  }

  /** Weak topics + missing prerequisites — the "knowledge gaps" report. */
  async getGaps(userId: string) {
    const [masteryRows, topics] = await Promise.all([
      this.prisma.topicMastery.findMany({ where: { userId } }),
      this.prisma.grammarTopic.findMany({ where: { status: 'PUBLISHED' } }),
    ]);
    const byKey = new Map(masteryRows.map((r) => [r.topicKey, r]));
    const topicBySlug = new Map(topics.map((t) => [t.slug, t]));

    const weak: any[] = [];
    const missingPrereqs = new Set<string>();

    for (const row of masteryRows) {
      if (row.topicType !== 'GRAMMAR' || row.attempts === 0) continue;
      const slug = row.topicKey.replace('grammar:', '');
      const topic = topicBySlug.get(slug);
      if (!topic) continue;
      if (row.score < 60) {
        weak.push({
          topicKey: row.topicKey,
          slug,
          mastery: row.score,
          attempts: row.attempts,
          incorrect: row.incorrect,
        });
      }
      // prerequisite check: prereq with attempts>0 but low score = gap;
      // prereq never attempted while topic is weak = suspected gap
      for (const pre of prerequisitesOf(topic)) {
        const preRow = byKey.get(`grammar:${pre}`);
        const preMastery = preRow?.score ?? 0;
        if (
          preMastery < 40 &&
          (row.score < 60 || (preRow && preRow.attempts > 0 && preMastery < 60))
        ) {
          missingPrereqs.add(pre);
        }
      }
    }

    // also flag prerequisites of weak topics that were never practiced
    for (const w of weak) {
      const topic = topicBySlug.get(w.slug);
      if (!topic) continue;
      for (const pre of prerequisitesOf(topic)) {
        const preRow = byKey.get(`grammar:${pre}`);
        if (!preRow || preRow.score < 40) missingPrereqs.add(pre);
      }
    }

    const prereqDetails = [...missingPrereqs].map((slug) => {
      const t = topicBySlug.get(slug);
      const row = byKey.get(`grammar:${slug}`);
      return {
        slug,
        topicKey: `grammar:${slug}`,
        mastery: row?.score ?? 0,
        attempts: row?.attempts ?? 0,
      };
    });

    return {
      weakTopics: weak.sort((a, b) => a.mastery - b.mastery),
      missingPrerequisites: prereqDetails,
    };
  }

  /** Smart next activity. Never locks content — always returns something doable. */
  async getNext(userId: string) {
    const [dueTopic, dueVocab, masteryRows, progress] = await Promise.all([
      this.prisma.topicReview.findFirst({
        where: { userId, dueAt: { lte: new Date() } },
        orderBy: { dueAt: 'asc' },
      }),
      this.prisma.vocabularyReview.count({
        where: { userId, dueAt: { lte: new Date() } },
      }),
      this.prisma.topicMastery.findMany({ where: { userId } }),
      this.prisma.userProgress.findMany({
        where: { userId },
        select: { lessonId: true, status: true },
      }),
    ]);

    // 1. spaced repetition due
    if (dueTopic || dueVocab > 0) {
      return {
        kind: 'REVIEW',
        href: '/review',
        reason: 'reviews_due',
        dueTopics: dueTopic ? 1 : 0,
        dueWords: dueVocab,
      };
    }

    // 2. weak grammar topic with an unmet prerequisite -> revision lesson first
    const weakGrammar = masteryRows
      .filter(
        (r) => r.topicType === 'GRAMMAR' && r.attempts > 0 && r.score < 60,
      )
      .sort((a, b) => a.score - b.score);

    if (weakGrammar.length) {
      const weakest = weakGrammar[0];
      const slug = weakest.topicKey.replace('grammar:', '');
      const topic = await this.prisma.grammarTopic.findUnique({
        where: { slug },
      });
      const preSlugs = topic ? prerequisitesOf(topic) : [];
      const preRow = preSlugs.length
        ? await this.prisma.topicMastery.findFirst({
            where: { userId, topicKey: `grammar:${preSlugs[0]}` },
          })
        : null;
      const lesson = await this.prisma.lesson.findFirst({
        where: {
          status: 'PUBLISHED',
          world: { course: { status: 'PUBLISHED' } },
          grammarTopic: { slug },
        },
        orderBy: { order: 'asc' },
      });
      if (preRow && preRow.score < 40 && preSlugs[0] !== slug) {
        const preLesson = await this.prisma.lesson.findFirst({
          where: {
            status: 'PUBLISHED',
            world: { course: { status: 'PUBLISHED' } },
            grammarTopic: { slug: preSlugs[0] },
          },
          orderBy: { order: 'asc' },
        });
        if (preLesson) {
          return {
            kind: 'REVISION',
            lessonId: preLesson.id,
            reason: 'missing_prerequisite',
            weakTopic: weakest.topicKey,
            prerequisite: `grammar:${preSlugs[0]}`,
          };
        }
      }
      if (lesson) {
        return {
          kind: 'PRACTICE',
          lessonId: lesson.id,
          reason: 'weak_topic',
          weakTopic: weakest.topicKey,
          mastery: weakest.score,
        };
      }
    }

    // 3. next incomplete lesson at the user's level
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const level = (user?.level ?? 'A0') as Level;
    const scopeWorlds = await this.prisma.world.findMany({
      where: { status: 'PUBLISHED', course: { status: 'PUBLISHED' } },
      orderBy: [{ course: { order: 'asc' } }, { order: 'asc' }],
      include: { course: { select: { level: true } } },
    });
    const levelWorldIds = scopeWorlds
      .filter((w) => levelOfWorld(w) === level)
      .map((w) => w.id);
    const worldPos = new Map(scopeWorlds.map((w, i) => [w.id, i]));
    const done = new Set(
      progress.filter((p) => p.status === 'COMPLETED').map((p) => p.lessonId),
    );
    const candidates = await this.prisma.lesson.findMany({
      where: {
        status: 'PUBLISHED',
        worldId: { in: levelWorldIds.length ? levelWorldIds : scopeWorlds.map((w) => w.id) },
        id: { notIn: [...done] },
      },
    });
    candidates.sort(
      (a, b) =>
        (worldPos.get(a.worldId) ?? 0) - (worldPos.get(b.worldId) ?? 0) ||
        a.order - b.order,
    );
    const nextLesson = candidates[0];
    if (nextLesson) {
      return {
        kind: 'LESSON',
        lessonId: nextLesson.id,
        reason: 'next_in_path',
      };
    }

    // 4. everything at this level done -> level assessment
    const exam = await this.prisma.exam.findFirst({
      where: { status: 'PUBLISHED', level: { in: [level, 'A0-A1'] } },
      orderBy: { slug: 'asc' },
    });
    return {
      kind: 'EXAM',
      examSlug: exam?.slug ?? null,
      reason: 'level_complete',
    };
  }

  /**
   * Personalized daily learning plan. Stateless: computed from the user's
   * level, study-time budget, spaced-repetition queues, mistakes, and the
   * adaptive "next" recommendation. Items carry i18n keys + params so the
   * client can render them in the interface language.
   */
  async getDailyPlan(userId: string, lang = 'en') {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const [
      user,
      dueVocab,
      vocabReviewedToday,
      dueTopics,
      topicsReviewedToday,
      openMistakes,
      wordsLearnedToday,
      next,
    ] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      }),
      this.prisma.vocabularyReview.count({
        where: { userId, dueAt: { lte: new Date() } },
      }),
      this.prisma.vocabularyReview.count({
        where: { userId, lastReviewedAt: { gte: start } },
      }),
      this.prisma.topicReview.count({
        where: { userId, dueAt: { lte: new Date() } },
      }),
      this.prisma.topicReview.count({
        where: { userId, lastReviewedAt: { gte: start } },
      }),
      this.prisma.userMistake.count({
        where: { userId, resolved: false },
      }),
      this.prisma.userDictionary.count({
        where: { userId, createdAt: { gte: start } },
      }),
      this.getNext(userId),
    ]);

    const goalMinutes = Math.max(
      5,
      user?.profile?.dailyGoalMinutes ?? user?.profile?.lessonDurationMinutes ?? 20,
    );
    const intensive = user?.profile?.learningMode === 'INTENSIVE';
    // new-word daily target: 20 by default, scaled down for short sessions;
    // intensive mode raises the ceiling and floor
    const newWordTarget = intensive
      ? Math.min(30, Math.max(10, Math.round(goalMinutes * 0.8)))
      : Math.min(20, Math.max(5, Math.round(goalMinutes * 0.7)));

    const items: any[] = [];
    const pct = (p: number) => Math.max(5, Math.round((goalMinutes * p) / 5) * 5);

    // 1. spaced repetition — words + topics
    const reviewDue = dueVocab + dueTopics;
    items.push({
      type: 'VOCAB_REVIEW',
      titleKey: 'plan.vocabReview',
      minutes: pct(0.2),
      href: '/review',
      done: reviewDue === 0,
      detail: { dueWords: dueVocab, dueTopics },
    });

    // 2. new vocabulary
    items.push({
      type: 'NEW_VOCAB',
      titleKey: 'plan.newVocab',
      minutes: pct(0.25),
      href: '/vocabulary',
      done: wordsLearnedToday >= newWordTarget,
      detail: { target: newWordTarget, learned: wordsLearnedToday },
    });

    // 3. grammar — lesson, weak-topic practice, or level assessment
    if (next.kind === 'EXAM') {
      items.push({
        type: 'ASSESSMENT',
        titleKey: 'plan.assessment',
        minutes: pct(0.4),
        href: '/exams',
        done: false,
        detail: { examSlug: next.examSlug },
      });
    } else if (next.lessonId) {
      const lesson = await this.prisma.lesson.findUnique({
        where: { id: next.lessonId },
        include: { translations: true },
      });
      const lt = lesson
        ? (pick(lesson.translations as any, lang) as { title?: string } | null)
        : null;
      items.push({
        type: 'GRAMMAR',
        titleKey:
          next.kind === 'REVISION'
            ? 'plan.grammarRevision'
            : next.kind === 'PRACTICE'
              ? 'plan.grammarPractice'
              : 'plan.grammarLesson',
        minutes: pct(0.35),
        href: `/lesson/${next.lessonId}`,
        done: false,
        detail: {
          lessonTitle: lt?.title ?? null,
          reason: next.reason,
          mastery: next.mastery ?? null,
        },
      });
    }

    // 4. practical skill — rotate listening/speaking/reading/writing by weekday
    const skills = ['listening', 'speaking', 'reading', 'writing'];
    const skill = skills[new Date().getDay() % skills.length];
    items.push({
      type: 'PRACTICE',
      titleKey: 'plan.practice',
      minutes: pct(0.1),
      href: `/practice/${skill}`,
      done: false,
      detail: { skill },
    });

    // 4b. intensive mode: a second practical activity on a different skill
    if (intensive) {
      const skill2 = skills[(new Date().getDay() + 2) % skills.length];
      items.push({
        type: 'PRACTICE',
        titleKey: 'plan.practiceExtra',
        minutes: pct(0.1),
        href: `/practice/${skill2}`,
        done: false,
        detail: { skill: skill2 },
      });
    }

    // 4c. weekly assessment — Sundays get a mixed review/quiz session
    if (new Date().getDay() === 0) {
      items.push({
        type: 'WEEKLY_REVIEW',
        titleKey: 'plan.weeklyReview',
        minutes: pct(0.15),
        href: '/review',
        done: false,
        detail: {},
      });
    }

    // 5. mistake correction
    items.push({
      type: 'MISTAKES',
      titleKey: 'plan.mistakes',
      minutes: pct(0.1),
      href: '/mistakes',
      done: openMistakes === 0,
      detail: { open: openMistakes },
    });

    const doneCount = items.filter((i) => i.done).length;
    return {
      date: start.toISOString(),
      goalMinutes,
      mode: intensive ? 'INTENSIVE' : 'STANDARD',
      newWordTarget,
      items,
      doneCount,
      totalCount: items.length,
      next,
    };
  }

  /** CEFR level catalog with real published-lesson counts per level. */
  async levelCatalog() {
    const worlds = await this.prisma.world.findMany({
      where: { status: 'PUBLISHED', course: { status: 'PUBLISHED' } },
      include: {
        course: { select: { level: true } },
        _count: { select: { lessons: { where: { status: 'PUBLISHED' } } } },
      },
    });
    const counts: Record<string, number> = {};
    for (const w of worlds) {
      const lv = levelOfWorld(w);
      counts[lv] = (counts[lv] ?? 0) + w._count.lessons;
    }
    return LEVELS.map((level) => ({
      level,
      status: 'AVAILABLE',
      hasContent: (counts[level] ?? 0) > 0,
      lessonCount: counts[level] ?? 0,
    }));
  }

  /** Personalized roadmap for the user's selected level. */
  async getRoadmap(userId: string, lang = 'en') {
    const [user, worlds, masteryRows, reviews] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      }),
      this.prisma.world.findMany({
        where: { status: 'PUBLISHED', course: { status: 'PUBLISHED' } },
        orderBy: [{ course: { order: 'asc' } }, { order: 'asc' }],
        include: {
          course: true,
          lessons: {
            where: { status: 'PUBLISHED' },
            orderBy: { order: 'asc' },
            include: {
              translations: true,
              grammarTopic: { include: { translations: true } },
            },
          },
        },
      }),
      this.prisma.topicMastery.findMany({ where: { userId } }),
      this.prisma.topicReview.findMany({
        where: { userId, dueAt: { lte: new Date() } },
      }),
    ]);

    const level = ((user?.level ?? 'A0') as Level) ?? 'A0';
    const m = new Map(masteryRows.map((r) => [r.topicKey, r]));
    const doneIds = new Set(
      (
        await this.prisma.userProgress.findMany({
          where: { userId, status: 'COMPLETED' },
          select: { lessonId: true },
        })
      ).map((p) => p.lessonId),
    );

    const modules = worlds.map((w) => {
      const wLevel = levelOfWorld(w);
      return {
        worldId: w.id,
        slug: w.slug,
        order: w.order,
        level: wLevel,
        title: pickJson(w.title as any, lang) ?? w.slug,
        inSelectedLevel: wLevel === level,
        lessons: w.lessons.map((l) => {
          const lt = pick(l.translations, lang);
          const gSlug = l.grammarTopic?.slug;
          const mRow = gSlug ? m.get(`grammar:${gSlug}`) : undefined;
          return {
            id: l.id,
            slug: l.slug,
            order: l.order,
            type: l.type,
            title: lt?.title ?? l.slug,
            estimatedMinutes: l.estimatedMinutes,
            completed: doneIds.has(l.id),
            topicMastery: mRow?.score ?? null,
            topicCategory: mRow ? masteryCategory(mRow.score) : null,
          };
        }),
      };
    });

    const contentAvailable = modules.some(
      (m) => m.inSelectedLevel && m.lessons.length > 0,
    );

    return {
      level,
      available: isValidLevel(level),
      contentAvailable,
      interests: user?.profile?.interests ?? [],
      lessonDurationMinutes: user?.profile?.lessonDurationMinutes ?? 10,
      modules,
      dueReviews: reviews.length,
    };
  }

  // ---------- topic SRS ----------

  async dueTopicReviews(userId: string) {
    const rows = await this.prisma.topicReview.findMany({
      where: { userId, dueAt: { lte: new Date() } },
      orderBy: { dueAt: 'asc' },
      take: 20,
    });
    const keys = rows.map((r) => r.topicKey);
    const mastery = await this.prisma.topicMastery.findMany({
      where: { userId, topicKey: { in: keys } },
    });
    const m = new Map(mastery.map((r) => [r.topicKey, r]));
    return rows.map((r) => ({
      topicKey: r.topicKey,
      topicType: r.topicKey.startsWith('grammar:')
        ? 'GRAMMAR'
        : r.topicKey.startsWith('vocab:')
          ? 'VOCAB'
          : 'SKILL',
      mastery: m.get(r.topicKey)?.score ?? 0,
      intervalDays: r.intervalDays,
      reps: r.reps,
    }));
  }

  /** SM-2 spaced repetition for topic keys (same ladder as vocabulary). */
  async submitTopicReview(userId: string, topicKey: string, quality: string) {
    const grade =
      { AGAIN: 1, HARD: 2, GOOD: 3, EASY: 4 }[quality.toUpperCase()] ?? 3;
    const existing = await this.prisma.topicReview.findUnique({
      where: { userId_topicKey: { userId, topicKey } },
    });
    const ease = existing?.ease ?? 2.5;
    const interval = existing?.intervalDays ?? 0;
    const reps = existing?.reps ?? 0;
    const lapses = existing?.lapses ?? 0;

    const newEase = Math.max(
      1.3,
      ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)),
    );
    let newInterval: number;
    let newLapses = lapses;
    if (grade === 1) {
      newInterval = 0;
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

    const review = await this.prisma.topicReview.upsert({
      where: { userId_topicKey: { userId, topicKey } },
      create: {
        userId,
        topicKey,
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

    // feed the review outcome back into mastery as evidence
    await this.apply(
      new Map([
        [
          topicKey,
          {
            topicType: topicKey.split(':')[0].toUpperCase(),
            correct: grade >= 3 ? 1 : 0,
            incorrect: grade < 3 ? 1 : 0,
          },
        ],
      ]),
      userId,
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: 2 } },
    });
    await this.prisma.xPTransaction.create({
      data: { userId, amount: 2, reason: 'TOPIC_REVIEW', sourceId: topicKey },
    });
    return review;
  }
}
