import { PrismaClient, ExerciseType } from '@prisma/client';
import { EXTRA_COURSES } from './seed/curriculum';
import { GRAMMAR } from './seed/grammar-data';
import { T, L, WorldSpec } from './seed/lib';

const prisma = new PrismaClient();

async function seedWorlds(courseId: string, worlds: WorldSpec[]) {
  for (const ws of worlds) {
    const world = await prisma.world.upsert({
      where: { courseId_slug: { courseId, slug: ws.slug } },
      update: {},
      create: {
        courseId,
        slug: ws.slug,
        order: ws.order,
        title: T(...ws.title),
        description: T(...ws.desc),
        status: 'PUBLISHED',
      },
    });
    for (const ls of ws.lessons) {
      const lesson = await prisma.lesson.upsert({
        where: { worldId_slug: { worldId: world.id, slug: ls.slug } },
        update: {},
        create: {
          worldId: world.id,
          slug: ls.slug,
          order: ls.order,
          type: ls.type ?? 'LESSON',
          status: 'PUBLISHED',
          estimatedMinutes: ls.exercises.length * 2 + 3,
          xpReward: ls.type === 'CHECKPOINT' ? 50 : 20,
          coinReward: ls.type === 'CHECKPOINT' ? 15 : 5,
          translations: { create: L(...ls.title).map((t, i) => ({ ...t, description: ls.desc ? L(...ls.desc)[i].description : t.title })) },
        },
      });
      await prisma.exercise.deleteMany({ where: { lessonId: lesson.id } });
      for (const [i, ex] of ls.exercises.entries()) {
        await prisma.exercise.create({ data: { ...ex, lessonId: lesson.id, order: i } });
      }
      if (ls.vocab) {
        for (const w of ls.vocab) {
          const v = await prisma.vocabulary.findFirst({ where: { word: w } });
          if (v) {
            await prisma.lessonVocabulary.upsert({
              where: { lessonId_vocabularyId: { lessonId: lesson.id, vocabularyId: v.id } },
              create: { lessonId: lesson.id, vocabularyId: v.id },
              update: {},
            });
          }
        }
      }
    }
  }
}

async function main() {
  console.log('Seeding level courses (A2–C2)…');
  const levelCourseIds = new Map<string, string>();
  for (const cs of EXTRA_COURSES) {
    const c = await prisma.course.upsert({
      where: { slug: cs.slug },
      update: { status: cs.status ?? 'PUBLISHED' },
      create: {
        slug: cs.slug,
        level: cs.level,
        order: cs.order,
        title: T(...cs.title),
        description: T(...cs.desc),
        status: cs.status ?? 'PUBLISHED',
      },
    });
    levelCourseIds.set(cs.level, c.id);
    await seedWorlds(c.id, cs.worlds);
    console.log(`  ${cs.slug}: ${cs.worlds.length} worlds`);
  }

  // link lessons to grammar topics (same rule as full seed)
  for (const g of GRAMMAR) {
    const topic = await prisma.grammarTopic.findUnique({ where: { slug: g.slug }, select: { id: true } });
    if (!topic) continue;
    const lessonSlugs =
      g.slug === 'verb-to-be' ? ['verb-to-be', 'introductions'] : g.slug === 'subject-pronouns' ? ['pronouns'] : [g.slug];
    await prisma.lesson.updateMany({
      where: { slug: { in: lessonSlugs } },
      data: { grammarTopicId: topic.id },
    });
  }
  console.log('  grammar links done');

  // level exams
  const LEGACY_COURSE = await prisma.course.findUnique({ where: { slug: 'english-a0-a1' } });
  const LEVEL_EXAMS = [
    { slug: 'a0-foundation', level: 'A0', title: ['A0 Foundation Assessment', 'Базовая проверка A0', 'A0 asosiy baholash'] as [string, string, string] },
    { slug: 'a2-final', level: 'A2', courseLevel: 'A2', title: ['A2 Elementary Examination', 'Экзамен A2 Elementary', 'A2 Elementary imtihoni'] as [string, string, string] },
    { slug: 'b1-final', level: 'B1', courseLevel: 'B1', title: ['B1 Intermediate Examination', 'Экзамен B1 Intermediate', 'B1 Intermediate imtihoni'] as [string, string, string] },
    { slug: 'b2-final', level: 'B2', courseLevel: 'B2', title: ['B2 Upper-Intermediate Examination', 'Экзамен B2 Upper-Intermediate', 'B2 Upper-Intermediate imtihoni'] as [string, string, string] },
    { slug: 'c1-final', level: 'C1', courseLevel: 'C1', title: ['C1 Advanced Examination', 'Экзамен C1 Advanced', 'C1 Advanced imtihoni'] as [string, string, string] },
    { slug: 'c2-final', level: 'C2', courseLevel: 'C2', title: ['C2 Proficiency Examination', 'Экзамен C2 Proficiency', 'C2 Proficiency imtihoni'] as [string, string, string] },
  ];
  for (const le of LEVEL_EXAMS) {
    const topics = GRAMMAR.filter((g) => g.level === le.level);
    const mistakes: { right: string; wrong: string }[] = [];
    for (const g of topics) {
      const en = g.translations.find((t) => t.lang === 'en') ?? g.translations[0];
      for (const m of en.commonMistakes ?? []) mistakes.push({ right: m.right, wrong: m.wrong });
    }
    if (!mistakes.length) continue;
    const pool = [...new Set(mistakes.flatMap((m) => [m.right, m.wrong]))];
    const picked = [...mistakes].sort(() => Math.random() - 0.5).slice(0, 12);
    const examStatus = (le as any).courseLevel ? 'DRAFT' : 'PUBLISHED';
    const exam = await prisma.exam.upsert({
      where: { slug: le.slug },
      update: { status: examStatus },
      create: {
        slug: le.slug,
        level: le.level,
        title: T(...le.title),
        status: examStatus,
        courseId: (le as any).courseLevel ? levelCourseIds.get((le as any).courseLevel) : LEGACY_COURSE?.id,
      },
    });
    const qCount = await prisma.question.count({ where: { examId: exam.id } });
    if (qCount > 0) continue;
    for (const [i, m] of picked.entries()) {
      const distractors = [...new Set([m.wrong, ...pool.filter((x) => x !== m.right && x !== m.wrong)])]
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [...new Set([m.right, ...distractors])].sort(() => Math.random() - 0.5);
      await prisma.question.create({
        data: {
          examId: exam.id,
          order: i,
          type: 'MULTIPLE_CHOICE' as ExerciseType,
          prompt: T('Choose the correct sentence.', 'Выберите правильное предложение.', 'To‘g‘ri gapni tanlang.'),
          payload: { options, solution: m.right },
          points: 1,
          answers: { create: options.map((text, j) => ({ text, isCorrect: text === m.right, order: j })) },
        },
      });
    }
    console.log(`  exam ${le.slug}: ${picked.length} questions`);
  }

  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
