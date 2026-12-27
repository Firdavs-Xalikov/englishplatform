/**
 * Incremental seed for the expanded A0/A1 curriculum:
 * - new A1 grammar topics (object pronouns, contractions, ...)
 * - A1 grammar studio worlds appended to english-a0-a1
 * - new vocabulary categories + memory hints
 * Safe to run against production (Neon): upsert-only, no deletes except
 * exercise rebuild inside the two new worlds.
 *
 *   DATABASE_URL=... npx tsx prisma/seed-a0a1-extra.ts
 */
import { PrismaClient, ExerciseType } from '@prisma/client';
import { GRAMMAR } from './seed/grammar-data';
import { VOCAB } from './seed/vocab-data';
import { MEMORY_HINTS } from './seed/memory-data';
import { A0A1_EXTRA_WORLDS } from './seed/curriculum';
import { PREREQUISITES } from '../src/adaptive/prereqs';
import { T, L, WorldSpec, simpleIpa } from './seed/lib';

const prisma = new PrismaClient();

const NEW_TOPIC_SLUGS = [
  'object-pronouns',
  'contractions',
  'possessives',
  'some-any',
  'much-many',
  'demonstratives',
  'going-to',
  'should',
  'comparatives-superlatives',
  'imperatives',
  'conjunctions',
];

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
          translations: {
            create: L(...ls.title).map((t, i) => ({
              ...t,
              description: ls.desc ? L(...ls.desc)[i].description : t.title,
            })),
          },
        },
      });
      await prisma.exercise.deleteMany({ where: { lessonId: lesson.id } });
      for (const [i, ex] of ls.exercises.entries()) {
        await prisma.exercise.create({
          data: { ...ex, lessonId: lesson.id, order: i },
        });
      }
    }
  }
}

async function main() {
  console.log('Seeding A0/A1 curriculum expansion…');

  // 1. new grammar topics
  for (const slug of NEW_TOPIC_SLUGS) {
    const g = GRAMMAR.find((x) => x.slug === slug);
    if (!g) throw new Error(`missing topic ${slug}`);
    const topic = await prisma.grammarTopic.upsert({
      where: { slug: g.slug },
      update: { prerequisiteSlugs: PREREQUISITES[g.slug] ?? [] },
      create: {
        slug: g.slug,
        order: g.order,
        level: g.level,
        status: 'PUBLISHED',
        prerequisiteSlugs: PREREQUISITES[g.slug] ?? [],
      },
    });
    for (const tr of g.translations) {
      await prisma.grammarTopicTranslation.upsert({
        where: { topicId_lang: { topicId: topic.id, lang: tr.lang } },
        update: {},
        create: {
          topicId: topic.id,
          lang: tr.lang,
          title: tr.title,
          explanation: tr.explanation,
          formula: tr.formula,
          examples: tr.examples,
          commonMistakes: tr.commonMistakes,
          summary: tr.summary,
        },
      });
    }
    console.log(`  topic ${slug}`);
  }

  // 2. grammar studio worlds on the legacy course
  const course = await prisma.course.findUnique({ where: { slug: 'english-a0-a1' } });
  if (!course) throw new Error('english-a0-a1 course missing — run full seed first');
  await seedWorlds(course.id, A0A1_EXTRA_WORLDS);
  console.log(`  worlds: ${A0A1_EXTRA_WORLDS.map((w) => w.slug).join(', ')}`);

  // 3. link lessons to grammar topics
  for (const slug of NEW_TOPIC_SLUGS) {
    const topic = await prisma.grammarTopic.findUnique({ where: { slug } });
    if (!topic) continue;
    await prisma.lesson.updateMany({
      where: { slug },
      data: { grammarTopicId: topic.id },
    });
  }
  console.log('  grammar links done');

  // 4. vocabulary: new words + memory hints (upsert-safe)
  let added = 0;
  let hinted = 0;
  for (const [category, words] of Object.entries(VOCAB)) {
    for (const [en, ru, uz] of words) {
      const slug = en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const hint = MEMORY_HINTS[en.toLowerCase()];
      const memoryHint = hint
        ? JSON.stringify({ en: hint[0], ru: hint[1], uz: hint[2] })
        : null;
      const existing = await prisma.vocabulary.findUnique({ where: { slug } });
      if (existing) {
        for (const [lang, translation] of [
          ['ru', ru],
          ['uz', uz],
        ] as const) {
          await prisma.vocabularyTranslation.upsert({
            where: { vocabularyId_lang: { vocabularyId: existing.id, lang } },
            update: { translation },
            create: { vocabularyId: existing.id, lang, translation },
          });
        }
        if (memoryHint && existing.memoryHint !== memoryHint) {
          await prisma.vocabulary.update({
            where: { id: existing.id },
            data: { memoryHint },
          });
          hinted++;
        }
        continue;
      }
      await prisma.vocabulary.create({
        data: {
          word: en,
          slug,
          ipa: simpleIpa(en),
          category,
          difficulty: 1,
          memoryHint,
          status: 'PUBLISHED',
          translations: {
            create: [
              { lang: 'en', translation: en, definition: en },
              { lang: 'ru', translation: ru },
              { lang: 'uz', translation: uz },
            ],
          },
        },
      });
      added++;
    }
  }
  console.log(`  vocabulary: ${added} new, ${hinted} hints updated`);
  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
