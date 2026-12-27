import { ExerciseType } from '@prisma/client';
import { VOCAB } from './vocab-data';

// ---------- shared seed helpers ----------

export const T = (en: any, ru?: any, uz?: any) =>
  typeof en === 'object' && en !== null ? en : { en, ru, uz };

export const L = (en: string, ru: string, uz: string) => [
  { lang: 'en', title: en, description: en },
  { lang: 'ru', title: ru, description: ru },
  { lang: 'uz', title: uz, description: uz },
];

// ---------- exercise builders ----------
// payload.solution is server-only (stripped from public GET).

export function mcq(prompt: any, options: any[], solutionIndex: number, explanation?: any, xp = 5) {
  return {
    type: 'MULTIPLE_CHOICE' as ExerciseType,
    order: 0,
    prompt,
    payload: { options, solution: options[solutionIndex], solutionIndex, explanation },
    xpReward: xp,
  };
}

export function fillBlank(prompt: any, options: string[], solution: string, explanation?: any) {
  return {
    type: 'FILL_BLANK' as ExerciseType,
    order: 0,
    prompt,
    payload: { options, solution, explanation },
    xpReward: 5,
  };
}

export function orderWords(prompt: any, words: string[], solution: string[], explanation?: any) {
  return {
    type: 'ORDER_WORDS' as ExerciseType,
    order: 0,
    prompt,
    payload: { words: [...words].sort(() => Math.random() - 0.5), solution, explanation },
    xpReward: 5,
  };
}

export function translate(promptText: any, accepted: string[], distractors: { en: string; ru: string; uz: string }[]) {
  const langs = ['en', 'ru', 'uz'] as const;
  const options: Record<string, string[]> = { en: [], ru: [], uz: [] };
  const correctIdx = langs.map((l) => {
    const correct = accepted[0];
    const arr = [correct, ...distractors.map((d) => d[l])];
    const uniq = [...new Set(arr)];
    options[l] = uniq.sort(() => Math.random() - 0.5);
    return options[l].indexOf(correct);
  });
  return {
    type: 'TRANSLATE' as ExerciseType,
    order: 0,
    prompt: promptText,
    payload: {
      optionsByLang: options,
      solutionByLang: Object.fromEntries(langs.map((l, i) => [l, options[l][correctIdx[i]]])),
      explanation: `Correct answer: ${accepted[0]}`,
    },
    xpReward: 5,
  };
}

export function listenChoose(word: string, translation: string, distractors: string[]) {
  const options = [translation, ...distractors].sort(() => Math.random() - 0.5);
  return {
    type: 'LISTEN_CHOOSE' as ExerciseType,
    order: 0,
    prompt: { speak: word },
    payload: { options, solution: translation },
    xpReward: 5,
  };
}

export function trueFalse(statement: any, isTrue: boolean, explanation?: any) {
  return {
    type: 'TRUE_FALSE' as ExerciseType,
    order: 0,
    prompt: statement,
    payload: { solution: isTrue, explanation },
    xpReward: 3,
  };
}

// vocab lookup helpers
const vocabIndex = new Map<string, { en: string; ru: string; uz: string; cat: string }>();
for (const [cat, words] of Object.entries(VOCAB)) {
  for (const [en, ru, uz] of words) {
    vocabIndex.set(en.toLowerCase(), { en, ru, uz, cat });
  }
}
export const getVocab = (...words: string[]) =>
  words.map((w) => vocabIndex.get(w.toLowerCase())).filter(Boolean) as any[];

export function vocabMcq(wordEn: string, catDistractors: string[], direction: 'en2ui' | 'ui2en', langIdx = 1) {
  const v = vocabIndex.get(wordEn.toLowerCase());
  if (!v) throw new Error(`vocab missing: ${wordEn}`);
  if (direction === 'en2ui') {
    const langs = ['en', 'ru', 'uz'] as const;
    const optionsByLang: Record<string, string[]> = { en: [], ru: [], uz: [] };
    const solutionByLang: Record<string, string> = {};
    for (const l of langs) {
      const correct = v[l as 'en' | 'ru' | 'uz'] ?? v.en;
      const distractors = catDistractors
        .map((w) => vocabIndex.get(w.toLowerCase())?.[l as 'ru' | 'uz' | 'en'])
        .filter(Boolean) as string[];
      const uniq = [...new Set([correct, ...distractors])].sort(() => Math.random() - 0.5);
      optionsByLang[l] = uniq;
      solutionByLang[l] = correct;
    }
    return {
      type: 'MULTIPLE_CHOICE' as ExerciseType,
      order: 0,
      prompt: { word: v.en, speak: v.en },
      payload: { optionsByLang, solutionByLang, explanation: `${v.en} = ${v.ru} / ${v.uz}` },
      xpReward: 5,
    };
  }
  const langs = ['en', 'ru', 'uz'] as const;
  const options: string[] = [v.en, ...catDistractors.map((w) => vocabIndex.get(w.toLowerCase())?.en ?? w)];
  const uniq = [...new Set(options)].sort(() => Math.random() - 0.5);
  const prompts: Record<string, string> = {
    en: v.ru,
    ru: v.ru,
    uz: v.uz,
  };
  return {
    type: 'MULTIPLE_CHOICE' as ExerciseType,
    order: 0,
    prompt: { textByLang: { en: v.ru, ru: v.ru, uz: v.uz }, speak: v.en },
    payload: { options: uniq, solution: v.en, solutionByLang: Object.fromEntries(langs.map((l) => [l, v.en])), explanation: `${v.en}` },
    xpReward: 5,
  };
}

export function simpleIpa(word: string): string {
  return `/${word.toLowerCase().replace(/[^a-z]/g, '')}/`;
}

// ---------- curriculum spec types ----------

export interface LessonSpec {
  slug: string;
  order: number;
  type?: 'LESSON' | 'CHECKPOINT';
  title: [string, string, string];
  desc?: [string, string, string];
  grammar?: string; // grammar topic slug
  vocab?: string[]; // vocab words to attach
  exercises: any[];
}
export interface WorldSpec {
  slug: string;
  order: number;
  title: [string, string, string];
  desc: [string, string, string];
  lessons: LessonSpec[];
}
export interface CourseSpec {
  slug: string;
  level: string;
  order: number;
  title: [string, string, string];
  desc: [string, string, string];
  /** Defaults to PUBLISHED. DRAFT keeps content in DB but hidden from students. */
  status?: 'PUBLISHED' | 'DRAFT';
  worlds: WorldSpec[];
}
