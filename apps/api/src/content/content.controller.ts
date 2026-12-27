import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { pick, pickJson } from './i18n.util';
import { levelOfWorld } from '../adaptive/adaptive.service';

const SECRET_KEYS = new Set([
  'solution',
  'solutions',
  'solutionByLang',
  'solutionIndex',
  'acceptedAnswers',
  'correct',
  'isCorrect',
  'answer',
]);

function stripSecrets(value: any): any {
  if (Array.isArray(value)) return value.map(stripSecrets);
  if (value && typeof value === 'object') {
    const out: any = {};
    for (const [k, v] of Object.entries(value)) {
      if (SECRET_KEYS.has(k)) continue;
      out[k] = stripSecrets(v);
    }
    return out;
  }
  return value;
}

@ApiTags('content')
@Controller('content')
export class ContentController {
  constructor(private prisma: PrismaService) {}

  @Public()
  @Get('courses')
  async courses(@Query('lang') lang = 'en') {
    const courses = await this.prisma.course.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { order: 'asc' },
      include: {
        worlds: {
          where: { status: 'PUBLISHED' },
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              where: { status: 'PUBLISHED' },
              orderBy: { order: 'asc' },
              select: {
                id: true,
                slug: true,
                order: true,
                type: true,
                estimatedMinutes: true,
                xpReward: true,
                coinReward: true,
                translations: true,
              },
            },
          },
        },
      },
    });
    return courses.map((c) => ({
      ...c,
      title: pickJson(c.title, lang),
      description: pickJson(c.description, lang),
      worlds: c.worlds.map((w) => ({
        ...w,
        title: pickJson(w.title, lang),
        description: pickJson(w.description, lang),
        lessons: w.lessons.map((l) => ({
          ...l,
          translations: undefined,
          title: pick(l.translations, lang)?.title ?? l.slug,
        })),
      })),
    }));
  }

  @Public()
  @Get('lessons/:id')
  async lesson(
    @Param('id') id: string,
    @Query('lang') lang = 'en',
    @Query('duration') duration?: string,
  ) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        translations: true,
        exercises: { orderBy: { order: 'asc' } },
        vocabItems: {
          include: { vocabulary: { include: { translations: true } } },
        },
        world: { include: { course: { select: { status: true } } } },
        grammarTopic: { include: { translations: true } },
      },
    });
    if (
      !lesson ||
      lesson.status !== 'PUBLISHED' ||
      lesson.world?.course?.status !== 'PUBLISHED'
    )
      return { error: 'Not found' };
    // Duration adaptation: scale the exercise count to the student's preferred
    // lesson length. ~2.5 min per exercise; keep at least 2 and never drop
    // explanations (grammar block stays intact regardless).
    const dur = Number(duration);
    const targetMinutes = [5, 10, 15, 20, 30, 45, 60, 90, 120].includes(dur)
      ? dur
      : null;
    const allExercises = lesson.exercises;
    const maxByDuration = targetMinutes
      ? Math.max(2, Math.round(targetMinutes / 2.5))
      : allExercises.length;
    // pick evenly across the exercise list so all lesson stages stay represented
    const exercises =
      allExercises.length > maxByDuration
        ? Array.from(
            { length: maxByDuration },
            (_, i) =>
              allExercises[
                Math.round(
                  (i * (allExercises.length - 1)) / (maxByDuration - 1),
                )
              ],
          )
        : allExercises;
    const t = pick(lesson.translations, lang);
    const grammar = lesson.grammarTopic
      ? (() => {
          const gt = pick(lesson.grammarTopic.translations, lang);
          return gt
            ? {
                ...gt,
                topicId: lesson.grammarTopic.id,
                slug: lesson.grammarTopic.slug,
                level: lesson.grammarTopic.level,
              }
            : null;
        })()
      : null;
    return {
      id: lesson.id,
      slug: lesson.slug,
      type: lesson.type,
      order: lesson.order,
      estimatedMinutes: lesson.estimatedMinutes,
      xpReward: lesson.xpReward,
      coinReward: lesson.coinReward,
      worldId: lesson.worldId,
      title: t?.title ?? lesson.slug,
      description: t?.description ?? '',
      exercises: exercises.map((e) => ({
        id: e.id,
        order: e.order,
        type: e.type,
        prompt: pickJson(e.prompt, lang),
        // correct answers (solution/acceptedAnswers/correct flags) stay server-side
        payload: stripSecrets(e.payload),
        xpReward: e.xpReward,
      })),
      vocabulary: lesson.vocabItems.map((v) => {
        const vt = pick(v.vocabulary.translations, lang);
        return {
          id: v.vocabulary.id,
          word: v.vocabulary.word,
          ipa: v.vocabulary.ipa,
          audioUrl: v.vocabulary.audioUrl,
          imageUrl: v.vocabulary.imageUrl,
          category: v.vocabulary.category,
          memoryHint: v.vocabulary.memoryHint,
          example: v.vocabulary.example,
          translation: vt?.translation ?? '',
          definition: vt?.definition ?? null,
          exampleTranslation: vt?.exampleTranslation ?? null,
        };
      }),
      grammar,
    };
  }

  @Public()
  @Get('grammar')
  async grammar(@Query('lang') lang = 'en') {
    const topics = await this.prisma.grammarTopic.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { order: 'asc' },
      include: { translations: true },
    });
    return topics.map((t) => {
      const tr = pick(t.translations, lang);
      return {
        id: t.id,
        slug: t.slug,
        order: t.order,
        level: t.level,
        title: tr?.title ?? t.slug,
        explanation: tr?.explanation ?? '',
        formula: tr?.formula ?? null,
        examples: tr?.examples ?? [],
        commonMistakes: tr?.commonMistakes ?? [],
        summary: tr?.summary ?? '',
      };
    });
  }

  @Public()
  @Get('grammar/:slug')
  async grammarTopic(@Param('slug') slug: string, @Query('lang') lang = 'en') {
    const t = await this.prisma.grammarTopic.findUnique({
      where: { slug },
      include: { translations: true },
    });
    if (!t || t.status !== 'PUBLISHED') return { error: 'Not found' };
    const tr = pick(t.translations, lang);
    return {
      id: t.id,
      slug: t.slug,
      level: t.level,
      title: tr?.title ?? t.slug,
      explanation: tr?.explanation ?? '',
      formula: tr?.formula ?? null,
      examples: tr?.examples ?? [],
      commonMistakes: tr?.commonMistakes ?? [],
      summary: tr?.summary ?? '',
    };
  }

  @Public()
  @Get('vocabulary')
  async vocabulary(
    @Query('lang') lang = 'en',
    @Query('category') category?: string,
    @Query('q') q?: string,
    @Query('limit') limit = '100',
  ) {
    const items = await this.prisma.vocabulary.findMany({
      where: {
        status: 'PUBLISHED',
        ...(category ? { category } : {}),
        ...(q ? { word: { contains: q, mode: 'insensitive' } } : {}),
      },
      include: { translations: true },
      orderBy: [{ category: 'asc' }, { word: 'asc' }],
      take: Math.min(Number(limit) || 100, 500),
    });
    return items.map((v) => {
      const vt = pick(v.translations, lang);
      return {
        id: v.id,
        word: v.word,
        ipa: v.ipa,
        audioUrl: v.audioUrl,
        imageUrl: v.imageUrl,
        category: v.category,
        difficulty: v.difficulty,
        memoryHint: v.memoryHint,
        example: v.example,
        translation: vt?.translation ?? '',
        definition: vt?.definition ?? null,
        exampleTranslation: vt?.exampleTranslation ?? null,
      };
    });
  }

  @Public()
  @Get('vocabulary/categories')
  async vocabCategories() {
    const rows = await this.prisma.vocabulary.groupBy({
      by: ['category'],
      where: { status: 'PUBLISHED' },
      _count: true,
    });
    return rows.map((r) => ({ category: r.category, count: r._count }));
  }

  @Public()
  @Get('games')
  async games(@Query('lang') lang = 'en') {
    const games = await this.prisma.game.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { slug: 'asc' },
    });
    return games.map((g) => ({
      ...g,
      title: pickJson(g.title, lang),
      description: pickJson(g.description, lang),
      config: undefined,
    }));
  }

  @Public()
  @Get('facts')
  async facts(
    @Query('lang') lang = 'en',
    @Query('category') category?: string,
  ) {
    const facts = await this.prisma.fact.findMany({
      where: { status: 'PUBLISHED', ...(category ? { category } : {}) },
      include: { translations: true },
      orderBy: { slug: 'asc' },
    });
    return facts.map((f) => {
      const t = pick(f.translations, lang);
      return {
        id: f.id,
        slug: f.slug,
        category: f.category,
        imageUrl: f.imageUrl,
        source: f.source,
        title: t?.title ?? f.slug,
        text: t?.text ?? '',
        question: t?.question ?? null,
        answer: t?.answer ?? null,
        vocab: t?.vocab ?? [],
      };
    });
  }

  /** CEFR level catalog: A0-C2 with honest content availability. */
  @Public()
  @Get('levels')
  async levels(@Query('lang') lang = 'en') {
    const worlds = await this.prisma.world.findMany({
      where: { status: 'PUBLISHED', course: { status: 'PUBLISHED' } },
      include: {
        course: { select: { level: true } },
        _count: { select: { lessons: { where: { status: 'PUBLISHED' } } } },
      },
      orderBy: [{ course: { order: 'asc' } }, { order: 'asc' }],
    });
    const perLevel: Record<string, number> = {};
    for (const w of worlds) {
      const lv = levelOfWorld(w);
      perLevel[lv] = (perLevel[lv] ?? 0) + w._count.lessons;
    }
    const LEVEL_META: Record<string, { objectives: string[] }> = {
      A0: {
        objectives: [
          'alphabet',
          'phonics',
          'greetings',
          'numbers',
          'colors',
          'basic words',
        ],
      },
      A1: {
        objectives: [
          'verb to be',
          'present simple',
          'daily routines',
          'conversations',
        ],
      },
      A2: {
        objectives: [
          'past simple',
          'future forms',
          'comparatives',
          'everyday communication',
        ],
      },
      B1: {
        objectives: [
          'present perfect',
          'conditionals',
          'opinions',
          'storytelling',
        ],
      },
      B2: {
        objectives: [
          'advanced tenses',
          'reported speech',
          'argumentative writing',
        ],
      },
      C1: {
        objectives: ['inversion', 'idioms', 'academic english', 'register'],
      },
      C2: {
        objectives: [
          'linguistic nuances',
          'rhetoric',
          'literary comprehension',
        ],
      },
    };
    return ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => {
      const lessons = perLevel[level] ?? 0;
      return {
        level,
        // all levels are selectable; hasContent flags where a dedicated
        // curriculum exists vs. levels still in development
        status: 'AVAILABLE',
        hasContent: lessons > 0,
        lessonCount: lessons,
        objectives: LEVEL_META[level]?.objectives ?? [],
      };
    });
  }

  @Public()
  @Get('shop/items')
  async shopItems(@Query('lang') lang = 'en') {
    const items = await this.prisma.virtualItem.findMany({
      where: { status: 'PUBLISHED' },
      include: { translations: true },
    });
    return items.map((i) => {
      const t = pick(i.translations, lang);
      return {
        id: i.id,
        slug: i.slug,
        type: i.type,
        price: i.price,
        name: t?.name ?? i.slug,
        description: t?.description ?? '',
      };
    });
  }
}
