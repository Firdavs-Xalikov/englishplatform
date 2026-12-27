import { PrismaClient, ExerciseType, ContentStatus, ItemType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { VOCAB } from './seed/vocab-data';
import { MEMORY_HINTS } from './seed/memory-data';
import { GRAMMAR } from './seed/grammar-data';
import { FACTS } from './seed/facts-data';
import { PREREQUISITES } from '../src/adaptive/prereqs';
import { EXTRA_COURSES, A0A1_EXTRA_WORLDS } from './seed/curriculum';
import type { WorldSpec } from './seed/lib';

const prisma = new PrismaClient();

const T = (en: any, ru?: any, uz?: any) =>
  typeof en === 'object' && en !== null ? en : { en, ru, uz };
const L = (en: string, ru: string, uz: string) => [
  { lang: 'en', title: en, description: en },
  { lang: 'ru', title: ru, description: ru },
  { lang: 'uz', title: uz, description: uz },
];

// ---------- exercise builders ----------
// payload.solution is server-only (stripped from public GET).

function mcq(prompt: any, options: any[], solutionIndex: number, explanation?: string, xp = 5) {
  return {
    type: 'MULTIPLE_CHOICE' as ExerciseType,
    order: 0,
    prompt,
    payload: { options, solution: options[solutionIndex], solutionIndex, explanation },
    xpReward: xp,
  };
}

function fillBlank(prompt: any, options: string[], solution: string, explanation?: string) {
  return {
    type: 'FILL_BLANK' as ExerciseType,
    order: 0,
    prompt,
    payload: { options, solution, explanation },
    xpReward: 5,
  };
}

function orderWords(prompt: any, words: string[], solution: string[]) {
  return {
    type: 'ORDER_WORDS' as ExerciseType,
    order: 0,
    prompt,
    payload: { words: [...words].sort(() => Math.random() - 0.5), solution },
    xpReward: 5,
  };
}

function translate(promptText: any, accepted: string[], distractors: { en: string; ru: string; uz: string }[]) {
  // options per UI language; solution index per language is same position
  const langs = ['en', 'ru', 'uz'] as const;
  const options: Record<string, string[]> = { en: [], ru: [], uz: [] };
  const correctIdx = langs.map((l) => {
    const correct = accepted[0];
    const arr = [correct, ...distractors.map((d) => d[l])];
    // dedupe
    const uniq = [...new Set(arr)];
    options[l] = uniq.sort(() => Math.random() - 0.5);
    return options[l].indexOf(correct);
  });
  // use ru index as canonical? solution differs per lang -> store per-lang solutions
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

function listenChoose(word: string, translation: string, distractors: string[]) {
  const options = [translation, ...distractors].sort(() => Math.random() - 0.5);
  return {
    type: 'LISTEN_CHOOSE' as ExerciseType,
    order: 0,
    prompt: { speak: word },
    payload: { options, solution: translation },
    xpReward: 5,
  };
}

function trueFalse(statement: any, isTrue: boolean) {
  return {
    type: 'TRUE_FALSE' as ExerciseType,
    order: 0,
    prompt: statement,
    payload: { solution: isTrue },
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
const getVocab = (...words: string[]) =>
  words.map((w) => vocabIndex.get(w.toLowerCase())).filter(Boolean) as any[];

function vocabMcq(wordEn: string, catDistractors: string[], direction: 'en2ui' | 'ui2en', langIdx = 1) {
  // direction en2ui: show English word, options are translations (per-lang stored)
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
  // ui2en: prompt is translation (per lang), options are English words
  const langs = ['en', 'ru', 'uz'] as const;
  const options: string[] = [v.en, ...catDistractors.map((w) => vocabIndex.get(w.toLowerCase())?.en ?? w)];
  const uniq = [...new Set(options)].sort(() => Math.random() - 0.5);
  const prompts: Record<string, string> = {
    en: v.ru, // english UI -> show russian? no: show translation... use definition-ish: show ru for en UI? Actually show target-lang translation of word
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

// ---------- lesson specs ----------
const WORLDS: WorldSpec[] = [
  {
    slug: 'beginner-island',
    order: 1,
    title: ['Beginner Island', 'Остров новичков', 'Boshlovchilar oroli'],
    desc: ['Alphabet, sounds, greetings, numbers and colors.', 'Алфавит, звуки, приветствия, числа и цвета.', 'Alifbo, tovushlar, salomlashish, sonlar va ranglar.'],
    lessons: [
      {
        slug: 'alphabet-abc',
        order: 1,
        title: ['The English Alphabet', 'Английский алфавит', 'Ingliz alifbosi'],
        vocab: ['hello', 'school', 'book', 'friend'],
        exercises: [
          vocabMcq('hello', ['school', 'book', 'cat'], 'en2ui'),
          vocabMcq('book', ['hello', 'friend', 'water'], 'en2ui'),
          trueFalse(T({ en: 'The English alphabet has 26 letters.', ru: 'В английском алфавите 26 букв.', uz: 'Ingliz alifbosida 26 harf bor.' }), true),
        ],
      },
      {
        slug: 'greetings',
        order: 2,
        title: ['Greetings & Farewells', 'Приветствия и прощания', 'Salomlashish va xayrlashish'],
        vocab: ['hello', 'hi', 'goodbye', 'good morning', 'please', 'thank you', 'sorry', 'yes', 'no'],
        exercises: [
          vocabMcq('good morning', ['good night', 'goodbye', 'hello'], 'en2ui'),
          vocabMcq('thank you', ['sorry', 'please', 'goodbye'], 'en2ui'),
          mcq(T({ en: 'You meet a friend in the morning. What do you say?', ru: 'Ты встречаешь друга утром. Что скажешь?', uz: 'Ertalab do‘stingiz bilan uchrashyapsiz. Nima deysiz?' }), ['Good morning!', 'Good night!', 'Goodbye!'], 0),
        ],
      },
      {
        slug: 'numbers-1-20',
        order: 3,
        title: ['Numbers 1–20', 'Числа от 1 до 20', '1–20 sonlari'],
        vocab: ['one', 'two', 'three', 'five', 'ten', 'twenty', 'first', 'second'],
        exercises: [
          vocabMcq('seven', ['six', 'seventeen', 'seventy'], 'en2ui'),
          vocabMcq('twenty', ['twelve', 'two', 'ten'], 'en2ui'),
          translate({ en: 'три', ru: 'три', uz: 'uch' }, ['three'], getVocab('two', 'four', 'ten')),
        ],
      },
      {
        slug: 'colors',
        order: 4,
        title: ['Colors', 'Цвета', 'Ranglar'],
        vocab: ['red', 'blue', 'green', 'yellow', 'black', 'white', 'orange', 'pink'],
        exercises: [
          vocabMcq('blue', ['black', 'brown', 'green'], 'en2ui'),
          vocabMcq('yellow', ['white', 'gold', 'red'], 'en2ui'),
          mcq(T({ en: 'The sky is usually this color:', ru: 'Небо обычно этого цвета:', uz: 'Osmon odatda shu rangda:' }), ['blue', 'green', 'red'], 0),
        ],
      },
      {
        slug: 'introductions',
        order: 5,
        title: ['Introducing Yourself', 'Знакомство', 'O‘zini tanishtirish'],
        grammar: 'verb-to-be',
        vocab: ['my name is', 'friend', 'student', 'teacher', 'I\'m fine', 'how are you'],
        exercises: [
          vocabMcq('my name is', ['how are you', 'nice to meet you', 'see you'], 'en2ui'),
          fillBlank(T({ en: 'I ___ Anna.', ru: 'Меня зовут Анна. → I ___ Anna.', uz: 'Men Anna. → I ___ Anna.' }), ['am', 'is', 'are'], 'am'),
          orderWords(T({ en: 'Arrange: name / my / is / Tom', ru: 'Составь: name / my / is / Tom', uz: 'Tuz: name / my / is / Tom' }), ['name', 'my', 'is', 'Tom'], ['My', 'name', 'is', 'Tom']),
        ],
      },
      {
        slug: 'island-checkpoint',
        order: 6,
        type: 'CHECKPOINT',
        title: ['Island Checkpoint', 'Проверка острова', 'Orol tekshiruvi'],
        vocab: ['hello', 'goodbye', 'one', 'five', 'red', 'blue', 'friend'],
        exercises: [
          vocabMcq('goodbye', ['hello', 'please', 'thank you'], 'en2ui'),
          vocabMcq('five', ['four', 'fifteen', 'fifty'], 'en2ui'),
          fillBlank(T({ en: 'She ___ my friend.', ru: 'Она ___ моя подруга.', uz: 'U ___ mening do‘stim.' }), ['am', 'is', 'are'], 'is'),
          trueFalse(T({ en: '"They are" is correct English.', ru: '"They are" — правильный английский.', uz: '"They are" — to‘g‘ri inglizcha.' }), true),
        ],
      },
    ],
  },
  {
    slug: 'vocabulary-forest',
    order: 2,
    title: ['Vocabulary Forest', 'Лес слов', 'So‘zlar o‘rmoni'],
    desc: ['Family, animals, food, clothes, school and everyday objects.', 'Семья, животные, еда, одежда, школа и повседневные вещи.', 'Oila, hayvonlar, ovqat, kiyim, maktab va kundalik buyumlar.'],
    lessons: [
      {
        slug: 'family',
        order: 1,
        title: ['Family', 'Семья', 'Oila'],
        vocab: ['family', 'mother', 'father', 'brother', 'sister', 'son', 'daughter', 'grandmother', 'grandfather', 'uncle', 'aunt', 'child'],
        exercises: [
          vocabMcq('mother', ['father', 'sister', 'daughter'], 'en2ui'),
          vocabMcq('brother', ['sister', 'uncle', 'son'], 'en2ui'),
          translate({ en: 'бабушка', ru: 'бабушка', uz: 'bibi' }, ['grandmother'], getVocab('grandfather', 'aunt', 'mother')),
        ],
      },
      {
        slug: 'animals',
        order: 2,
        title: ['Animals', 'Животные', 'Hayvonlar'],
        vocab: ['dog', 'cat', 'bird', 'fish', 'horse', 'rabbit', 'lion', 'tiger', 'monkey', 'elephant', 'bear', 'bee'],
        exercises: [
          vocabMcq('cat', ['dog', 'rabbit', 'bird'], 'en2ui'),
          vocabMcq('elephant', ['lion', 'tiger', 'monkey'], 'en2ui'),
          translate({ en: 'лошадь', ru: 'лошадь', uz: 'ot' }, ['horse'], getVocab('cow', 'sheep', 'pig')),
        ],
      },
      {
        slug: 'food',
        order: 3,
        title: ['Food & Drinks', 'Еда и напитки', 'Ovqat va ichimliklar'],
        vocab: ['bread', 'water', 'milk', 'juice', 'tea', 'coffee', 'egg', 'cheese', 'rice', 'soup', 'apple', 'banana', 'hungry', 'thirsty'],
        exercises: [
          vocabMcq('bread', ['butter', 'cheese', 'cake'], 'en2ui'),
          vocabMcq('hungry', ['thirsty', 'tired', 'happy'], 'en2ui'),
          translate({ en: 'яблоко', ru: 'яблоко', uz: 'olma' }, ['apple'], getVocab('banana', 'orange', 'grape')),
        ],
      },
      {
        slug: 'clothes',
        order: 4,
        title: ['Clothes', 'Одежда', 'Kiyimlar'],
        vocab: ['shirt', 'T-shirt', 'pants', 'jeans', 'dress', 'jacket', 'coat', 'shoes', 'boots', 'socks', 'hat', 'scarf'],
        exercises: [
          vocabMcq('jacket', ['coat', 'shirt', 'sweater'], 'en2ui'),
          vocabMcq('socks', ['shoes', 'boots', 'gloves'], 'en2ui'),
          translate({ en: 'платье', ru: 'платье', uz: 'ko‘ylak' }, ['dress'], getVocab('skirt', 'shirt', 'coat')),
        ],
      },
      {
        slug: 'school-objects',
        order: 5,
        title: ['School Objects', 'Школьные вещи', 'Maktab buyumlari'],
        vocab: ['school', 'student', 'teacher', 'class', 'book', 'notebook', 'pen', 'pencil', 'bag', 'desk', 'chair', 'blackboard'],
        exercises: [
          vocabMcq('pencil', ['pen', 'eraser', 'ruler'], 'en2ui'),
          vocabMcq('teacher', ['student', 'doctor', 'driver'], 'en2ui'),
          translate({ en: 'тетрадь', ru: 'тетрадь', uz: 'daftar' }, ['notebook'], getVocab('book', 'pen', 'bag')),
        ],
      },
      {
        slug: 'forest-checkpoint',
        order: 6,
        type: 'CHECKPOINT',
        title: ['Forest Checkpoint', 'Проверка леса', 'O‘rmon tekshiruvi'],
        vocab: ['mother', 'dog', 'apple', 'shirt', 'book', 'teacher'],
        exercises: [
          vocabMcq('mother', ['sister', 'daughter', 'aunt'], 'en2ui'),
          vocabMcq('dog', ['cat', 'fish', 'bird'], 'en2ui'),
          translate({ en: 'учитель', ru: 'учитель', uz: 'o‘qituvchi' }, ['teacher'], getVocab('student', 'doctor', 'driver')),
          trueFalse(T({ en: '"She have a cat" is correct.', ru: '"She have a cat" — правильно.', uz: '"She have a cat" — to‘g‘ri.' }), false),
        ],
      },
    ],
  },
  {
    slug: 'grammar-kingdom',
    order: 3,
    title: ['Grammar Kingdom', 'Грамматическое королевство', 'Grammatika qirolligi'],
    desc: ['Pronouns, to be, articles, plurals and sentence building.', 'Местоимения, to be, артикли, множественное число и построение предложений.', 'Olmoshlar, to be, artikllar, ko‘plik va gap tuzish.'],
    lessons: [
      {
        slug: 'pronouns',
        order: 1,
        title: ['Subject Pronouns', 'Личные местоимения', 'Shaxs olmoshlari'],
        grammar: 'subject-pronouns',
        exercises: [
          fillBlank(T({ en: '___ am a student.', ru: '___ — студент.', uz: '___ — o‘quvchi.' }), ['I', 'He', 'They'], 'I'),
          fillBlank(T({ en: '___ is my friend. (about a girl)', ru: '___ — моя подруга. (о девочке)', uz: '___ — mening do‘stim. (qiz haqida)' }), ['She', 'He', 'It'], 'She'),
          mcq(T({ en: 'Which pronoun for a cat?', ru: 'Какое местоимение для кошки?', uz: 'Mushuk uchun qaysi olmosh?' }), ['it', 'he', 'she'], 0),
        ],
      },
      {
        slug: 'verb-to-be',
        order: 2,
        title: ['Verb "To Be"', 'Глагол "to be"', '"To be" feili'],
        grammar: 'verb-to-be',
        vocab: ['happy', 'student', 'teacher', 'friend'],
        exercises: [
          fillBlank(T({ en: 'I ___ happy.', ru: 'Я ___ счастлив.', uz: 'Men ___ baxtliman.' }), ['am', 'is', 'are'], 'am'),
          fillBlank(T({ en: 'She ___ a teacher.', ru: 'Она ___ учитель.', uz: 'U ___ o‘qituvchi.' }), ['am', 'is', 'are'], 'is'),
          fillBlank(T({ en: 'They ___ friends.', ru: 'Они ___ друзья.', uz: 'Ular ___ do‘stlar.' }), ['am', 'is', 'are'], 'are'),
          orderWords(T({ en: 'Arrange: are / they / not / late', ru: 'Составь: are / they / not / late', uz: 'Tuz: are / they / not / late' }), ['are', 'they', 'not', 'late'], ['They', 'are', 'not', 'late']),
        ],
      },
      {
        slug: 'articles',
        order: 3,
        title: ['Articles a / an / the', 'Артикли a / an / the', 'Artikllar a / an / the'],
        grammar: 'articles',
        exercises: [
          fillBlank(T({ en: 'I see ___ cat.', ru: 'Я вижу ___ кошку.', uz: 'Men ___ mushuk ko‘ryapman.' }), ['a', 'an', 'the'], 'a'),
          fillBlank(T({ en: 'She is ___ engineer.', ru: 'Она ___ инженер.', uz: 'U ___ muhandis.' }), ['a', 'an', 'the'], 'an'),
          mcq(T({ en: '___ sun is big.', ru: '___ солнце большое.', uz: '___ quyosh katta.' }), ['The', 'A', 'An'], 0),
        ],
      },
      {
        slug: 'plural-nouns',
        order: 4,
        title: ['Plural Nouns', 'Множественное число', 'Ko‘plik otlar'],
        grammar: 'plural-nouns',
        vocab: ['cat', 'book', 'child', 'person'],
        exercises: [
          fillBlank(T({ en: 'I have two ___.', ru: 'У меня две ___.', uz: 'Menda ikkita ___ bor.' }, ), ['cats', 'cat', 'cates'], 'cats'),
          mcq(T({ en: 'Plural of "child"?', ru: 'Мн. число "child"?', uz: '"child" ko‘pligi?' }), ['children', 'childs', 'childes'], 0),
          trueFalse(T({ en: '"Three book" is correct.', ru: '"Three book" — правильно.', uz: '"Three book" — to‘g‘ri.' }), false),
        ],
      },
      {
        slug: 'sentence-builder',
        order: 5,
        title: ['Sentence Builder', 'Строитель предложений', 'Gap quruvchi'],
        exercises: [
          orderWords(T({ en: 'Arrange: like / I / coffee / don\'t', ru: 'Составь: like / I / coffee / don\'t', uz: 'Tuz: like / I / coffee / don\'t' }), ['like', 'I', "don't", 'coffee'], ["I", "don't", 'like', 'coffee']),
          orderWords(T({ en: 'Arrange: is / she / a / doctor', ru: 'Составь: is / she / a / doctor', uz: 'Tuz: is / she / a / doctor' }), ['is', 'she', 'a', 'doctor'], ['She', 'is', 'a', 'doctor']),
          fillBlank(T({ en: 'He ___ two brothers.', ru: 'У него два брата. → He ___ two brothers.', uz: 'Unda ikki aka bor → He ___ two brothers.' }), ['have', 'has', 'is'], 'has'),
        ],
      },
      {
        slug: 'kingdom-checkpoint',
        order: 6,
        type: 'CHECKPOINT',
        title: ['Kingdom Checkpoint', 'Проверка королевства', 'Qirollik tekshiruvi'],
        exercises: [
          fillBlank(T({ en: 'We ___ students.', ru: 'Мы ___ студенты.', uz: 'Biz ___ talabalar.' }), ['am', 'is', 'are'], 'are'),
          fillBlank(T({ en: 'It ___ a dog.', ru: 'Это ___ собака.', uz: 'Bu ___ it.' }), ['am', 'is', 'are'], 'is'),
          mcq(T({ en: '___ apple is red.', ru: '___ яблоко красное.', uz: '___ olma qizil.' }), ['An', 'A', 'The'], 0),
          mcq(T({ en: 'Plural of "bus"?', ru: 'Мн. число "bus"?', uz: '"bus" ko‘pligi?' }), ['buses', 'buss', 'buseses'], 0),
        ],
      },
    ],
  },
  {
    slug: 'everyday-city',
    order: 4,
    title: ['Everyday City', 'Город каждый день', 'Har kuni shahri'],
    desc: ['Present Simple, daily routines, shopping, time and questions.', 'Present Simple, распорядок дня, покупки, время и вопросы.', 'Present Simple, kun tartibi, xarid, vaqt va savollar.'],
    lessons: [
      {
        slug: 'present-simple',
        order: 1,
        title: ['Present Simple', 'Present Simple', 'Present Simple'],
        grammar: 'present-simple',
        vocab: ['play', 'work', 'eat', 'drink', 'live', 'like', 'speak', 'every day'],
        exercises: [
          fillBlank(T({ en: 'She ___ tennis every day.', ru: 'Она ___ в теннис каждый день.', uz: 'U har kuni tennis ___.' }), ['plays', 'play', 'playing'], 'plays'),
          fillBlank(T({ en: 'He ___ like coffee.', ru: 'Он не любит кофе.', uz: 'U qahvani ___.' }), ["doesn't", "don't", 'not'], "doesn't"),
          mcq(T({ en: '___ you speak English?', ru: '___ ты говоришь по-английски?', uz: '___ siz inglizcha gapirasizmi?' }), ['Do', 'Does', 'Are'], 0),
        ],
      },
      {
        slug: 'daily-routines',
        order: 2,
        title: ['Daily Routines', 'Распорядок дня', 'Kun tartibi'],
        vocab: ['wake up', 'get up', 'have breakfast', 'go to work', 'go to school', 'have lunch', 'come home', 'go to bed', 'sleep', 'morning', 'evening'],
        exercises: [
          vocabMcq('wake up', ['go to bed', 'have lunch', 'sleep'], 'en2ui'),
          orderWords(T({ en: 'Arrange: up / I / at / 7 / o\'clock', ru: 'Составь: up / I / at / 7 / o\'clock', uz: 'Tuz: up / I / at / 7 / o\'clock' }), ['up', 'I', 'at', '7', "o'clock"], ['I', 'wake', 'up', 'at', '7', "o'clock"]),
          translate({ en: 'завтракать', ru: 'завтракать', uz: 'nonushta qilmoq' }, ['have breakfast'], getVocab('have lunch', 'go to bed', 'wake up')),
        ],
      },
      {
        slug: 'shopping',
        order: 3,
        title: ['Shopping', 'Покупки', 'Xarid'],
        vocab: ['shop', 'market', 'buy', 'sell', 'money', 'price', 'cheap', 'expensive', 'pay', 'how much'],
        exercises: [
          vocabMcq('cheap', ['expensive', 'small', 'new'], 'en2ui'),
          vocabMcq('how much', ['where', 'when', 'why'], 'en2ui'),
          mcq(T({ en: 'In a shop you can ___ things.', ru: 'В магазине можно ___ вещи.', uz: 'Do‘konda narsalarni ___ mumkin.' }), ['buy', 'sell', 'eat'], 0),
        ],
      },
      {
        slug: 'time-clock',
        order: 4,
        title: ['Telling Time', 'Время на часах', 'Vaqtni aytish'],
        vocab: ['time', 'hour', 'minute', 'o\'clock', 'half past', 'quarter', 'Monday', 'Friday', 'today', 'tomorrow', 'yesterday', 'now'],
        exercises: [
          vocabMcq('tomorrow', ['yesterday', 'today', 'now'], 'en2ui'),
          fillBlank(T({ en: 'It is 5 ___ .', ru: 'Сейчас 5 ___.', uz: 'Hozir 5 ___.' }), ["o'clock", 'hour', 'time'], "o'clock"),
          translate({ en: 'вчера', ru: 'вчера', uz: 'kecha' }, ['yesterday'], getVocab('tomorrow', 'today', 'now')),
        ],
      },
      {
        slug: 'transport',
        order: 5,
        title: ['Transport & Directions', 'Транспорт и указатели', 'Transport va yo‘nalish'],
        vocab: ['car', 'bus', 'train', 'plane', 'taxi', 'bicycle', 'ticket', 'map', 'left', 'right', 'straight', 'near', 'far', 'where'],
        exercises: [
          vocabMcq('plane', ['train', 'bus', 'ship'], 'en2ui'),
          vocabMcq('straight', ['left', 'right', 'near'], 'en2ui'),
          mcq(T({ en: 'To ask about location: "___ is the station?"', ru: 'Чтобы спросить где: "___ is the station?"', uz: 'Qayerdaligini so‘rash: "___ is the station?"' }), ['Where', 'When', 'What'], 0),
        ],
      },
      {
        slug: 'city-checkpoint',
        order: 6,
        type: 'CHECKPOINT',
        title: ['City Checkpoint', 'Проверка города', 'Shahar tekshiruvi'],
        exercises: [
          fillBlank(T({ en: 'They ___ to school by bus.', ru: 'Они ___ в школу на автобусе.', uz: 'Ular avtobusda maktabga ___.' }), ['go', 'goes', 'going'], 'go'),
          vocabMcq('yesterday', ['tomorrow', 'today', 'now'], 'en2ui'),
          mcq(T({ en: '"Does she like tea?" — correct?', ru: '"Does she like tea?" — правильно?', uz: '"Does she like tea?" — to‘g‘rimi?' }), ['Yes', 'No'], 0),
        ],
      },
    ],
  },
  {
    slug: 'adventure-mountains',
    order: 5,
    title: ['Adventure Mountains', 'Горы приключений', 'Sarguzasht tog‘lari'],
    desc: ['Present Continuous, can, there is/are, prepositions, describing.', 'Present Continuous, can, there is/are, предлоги, описание.', 'Present Continuous, can, there is/are, predloglar, ta‘riflash.'],
    lessons: [
      {
        slug: 'present-continuous',
        order: 1,
        title: ['Present Continuous', 'Present Continuous', 'Present Continuous'],
        grammar: 'present-continuous',
        vocab: ['read', 'write', 'cook', 'play', 'watch', 'listen', 'now'],
        exercises: [
          fillBlank(T({ en: 'I ___ a book now.', ru: 'Я ___ книгу сейчас.', uz: 'Men hozir kitob ___.' }), ['am reading', 'read', 'reads'], 'am reading'),
          fillBlank(T({ en: 'She ___ dinner.', ru: 'Она готовит ужин.', uz: 'U kechki ovqat ___.' }), ['is cooking', 'cook', 'cooks'], 'is cooking'),
          mcq(T({ en: '___ you listening?', ru: '___ ты слушаешь?', uz: '___ tinglayapsizmi?' }), ['Are', 'Is', 'Do'], 0),
        ],
      },
      {
        slug: 'can-ability',
        order: 2,
        title: ['Can / Cannot', 'Can / cannot', 'Can / cannot'],
        grammar: 'can-cannot',
        vocab: ['swim', 'fly', 'speak', 'read', 'help'],
        exercises: [
          fillBlank(T({ en: 'I ___ swim.', ru: 'Я умею плавать.', uz: 'Men suza ___.' }), ['can', 'cans', 'am'], 'can'),
          fillBlank(T({ en: 'She ___ fly.', ru: 'Она не умеет летать.', uz: 'U uchish ___.' }), ["can't", 'cans', 'not can'], "can't"),
          mcq(T({ en: '___ you help me?', ru: '___ ты можешь помочь?', uz: '___ yordam bera olasizmi?' }), ['Can', 'Do', 'Are'], 0),
        ],
      },
      {
        slug: 'there-is-are',
        order: 3,
        title: ['There Is / There Are', 'There is / there are', 'There is / there are'],
        grammar: 'there-is-are',
        exercises: [
          fillBlank(T({ en: 'There ___ a book on the table.', ru: 'На столе ___ книга.', uz: 'Stolda ___ kitob bor.' }), ['is', 'are', 'am'], 'is'),
          fillBlank(T({ en: 'There ___ three cats.', ru: 'Там ___ три кошки.', uz: 'U yerda ___ uchta mushuk bor.' }), ['is', 'are', 'am'], 'are'),
          mcq(T({ en: 'Is there a park ___ ? — near my house', ru: 'Есть ли парк ___? — рядом с домом', uz: 'Park ___? — uyim yonida' }), ['near', 'on', 'under'], 0),
        ],
      },
      {
        slug: 'prepositions',
        order: 4,
        title: ['Prepositions', 'Предлоги', 'Predloglar'],
        grammar: 'prepositions-place',
        vocab: ['table', 'chair', 'box', 'next to', 'under', 'between', 'behind', 'in front of'],
        exercises: [
          fillBlank(T({ en: 'The cat is ___ the table.', ru: 'Кошка ___ столе.', uz: 'Mushuk stol ___.' }), ['on', 'in', 'under'], 'on'),
          fillBlank(T({ en: 'The book is ___ the bag.', ru: 'Книга ___ сумке.', uz: 'Kitob sumka ___.' }), ['in', 'on', 'at'], 'in'),
          mcq(T({ en: 'She sits ___ me. (beside)', ru: 'Она сидит ___ меня. (рядом)', uz: 'U ___ o‘tiradi. (yonida)' }), ['next to', 'under', 'behind'], 0),
        ],
      },
      {
        slug: 'describing-people',
        order: 5,
        title: ['Describing People', 'Описание людей', 'Odamlarni tasvirlash'],
        vocab: ['tall', 'short', 'big', 'small', 'young', 'old', 'happy', 'sad', 'kind', 'friendly', 'smart', 'strong'],
        exercises: [
          vocabMcq('tall', ['short', 'small', 'thin'], 'en2ui'),
          vocabMcq('friendly', ['kind', 'smart', 'strong'], 'en2ui'),
          mcq(T({ en: 'A person who is 200 cm is ___ .', ru: 'Человек ростом 200 см ___.', uz: 'Bo‘yi 200 sm bo‘lgan odam ___.' }), ['tall', 'short', 'small'], 0),
        ],
      },
      {
        slug: 'mountains-checkpoint',
        order: 6,
        type: 'CHECKPOINT',
        title: ['Mountains Checkpoint', 'Проверка гор', 'Tog‘lar tekshiruvi'],
        exercises: [
          fillBlank(T({ en: 'Look! They ___ football.', ru: 'Смотри! Они ___ в футбол.', uz: 'Qarang! Ular futbol ___.' }), ['are playing', 'play', 'plays'], 'are playing'),
          fillBlank(T({ en: 'There ___ a mountain near my town.', ru: 'Рядом с городом ___ гора.', uz: 'Shahri yonida ___ tog‘ bor.' }), ['is', 'are', 'am'], 'is'),
          mcq(T({ en: 'The pen is ___ the desk. (under)', ru: 'Ручка ___ столом. (под)', uz: 'Ruchka stol ___ (ostida)' }), ['under', 'on', 'next to'], 0),
        ],
      },
    ],
  },
  {
    slug: 'communication-capital',
    order: 6,
    title: ['Communication Capital', 'Столица общения', 'Muloqot poytaxti'],
    desc: ['Past Simple, conversations, listening, speaking — and the final A1 exam.', 'Past Simple, разговоры, аудирование, говорение — и финальный экзамен A1.', 'Past Simple, suhbatlar, tinglab tushunish, gapirish — va yakuniy A1 imtihoni.'],
    lessons: [
      {
        slug: 'past-simple',
        order: 1,
        title: ['Past Simple', 'Past Simple', 'Past Simple'],
        grammar: 'past-simple',
        vocab: ['go', 'see', 'eat', 'have', 'do', 'yesterday', 'last night'],
        exercises: [
          fillBlank(T({ en: 'I ___ to school yesterday.', ru: 'Я ___ в школу вчера.', uz: 'Men kecha maktabga ___.' }), ['went', 'go', 'goed'], 'went'),
          fillBlank(T({ en: 'She ___ pizza last night.', ru: 'Она ___ пиццу вчера вечером.', uz: 'U kecha kechqurun pitsa ___.' }), ['ate', 'eat', 'eated'], 'ate'),
          mcq(T({ en: 'We ___ a good film yesterday.', ru: 'Мы ___ хороший фильм вчера.', uz: 'Biz kecha yaxshi film ___.' }), ['saw', 'see', 'seed'], 0),
        ],
      },
      {
        slug: 'everyday-conversations',
        order: 2,
        title: ['Everyday Conversations', 'Бытовые разговоры', 'Kundalik suhbatlar'],
        vocab: ['hello', 'how are you', 'I\'m fine', 'thank you', 'sorry', 'please', 'goodbye', 'see you'],
        exercises: [
          mcq(T({ en: 'Friend: "How are you?" You answer:', ru: 'Друг: "How are you?" Ты отвечаешь:', uz: 'Do‘st: "How are you?" Javob:' }), ['I\'m fine, thanks.', 'I am a student.', 'Good morning!'], 0),
          mcq(T({ en: 'You want to pass in a busy street. You say:', ru: 'Хочешь пройти в толпе. Говоришь:', uz: 'Band ko‘chada o‘tmoqchisiz. Nima deysiz:' }), ['Excuse me.', 'Thank you!', 'Goodbye.'], 0),
          orderWords(T({ en: 'Arrange: are / how / you', ru: 'Составь: are / how / you', uz: 'Tuz: are / how / you' }), ['are', 'how', 'you'], ['How', 'are', 'you']),
        ],
      },
      {
        slug: 'listening-challenge',
        order: 3,
        title: ['Listening Challenge', 'Испытание слушания', 'Tinglab tushunish sinovi'],
        vocab: ['apple', 'water', 'school', 'friend', 'book', 'cat'],
        exercises: [
          listenChoose('apple', vocabIndex.get('apple')!.ru, [vocabIndex.get('banana')!.ru, vocabIndex.get('orange')!.ru, vocabIndex.get('grape')!.ru]),
          listenChoose('water', vocabIndex.get('water')!.ru, [vocabIndex.get('juice')!.ru, vocabIndex.get('milk')!.ru, vocabIndex.get('tea')!.ru]),
          listenChoose('school', vocabIndex.get('school')!.ru, [vocabIndex.get('book')!.ru, vocabIndex.get('teacher')!.ru, vocabIndex.get('bag')!.ru]),
        ],
      },
      {
        slug: 'speaking-practice',
        order: 4,
        title: ['Speaking Practice', 'Практика речи', 'Nutq amaliyoti'],
        vocab: ['hello', 'my name is', 'I like', 'I can', 'thank you', 'goodbye'],
        exercises: [
          mcq(T({ en: 'To introduce yourself: "___ Tom."', ru: 'Представиться: "___ Tom."', uz: 'Tanishish: "___ Tom."' }), ['I am', 'I have', 'I can'], 0),
          orderWords(T({ en: 'Arrange: can / I / swim', ru: 'Составь: can / I / swim', uz: 'Tuz: can / I / swim' }), ['can', 'I', 'swim'], ['I', 'can', 'swim']),
          fillBlank(T({ en: '___ you very much!', ru: '___ большое!', uz: '___ katta!' }), ['Thank', 'Thanks you', 'Please'], 'Thank'),
        ],
      },
      {
        slug: 'capital-checkpoint',
        order: 5,
        type: 'CHECKPOINT',
        title: ['Capital Checkpoint', 'Проверка столицы', 'Poytaxt tekshiruvi'],
        exercises: [
          fillBlank(T({ en: 'They ___ football yesterday.', ru: 'Они ___ в футбол вчера.', uz: 'Ular kecha futbol ___.' }), ['played', 'play', 'plaied'], 'played'),
          mcq(T({ en: 'Complete: "I ___ to the shop."', ru: 'Допиши: "I ___ to the shop."', uz: 'To‘ldir: "I ___ to the shop."' }), ['went', 'goed', 'go'], 0),
          trueFalse(T({ en: '"She can\'t fly" is correct.', ru: '"She can\'t fly" — правильно.', uz: '"She can\'t fly" — to‘g‘ri.' }), true),
        ],
      },
    ],
  },
];

// ---------- seed main ----------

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

      // exercises (delete + recreate for idempotency simplicity on fresh DB)
      await prisma.exercise.deleteMany({ where: { lessonId: lesson.id } });
      for (const [i, ex] of ls.exercises.entries()) {
        await prisma.exercise.create({
          data: { ...ex, lessonId: lesson.id, order: i },
        });
      }

      // vocab links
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
  console.log('Seeding USHD database...');

  // admin
  const adminPass = await bcrypt.hash('admin12345', 12);
  await prisma.user.upsert({
    where: { email: 'admin@ushd.app' },
    update: { role: 'ADMIN' },
    create: {
      email: 'admin@ushd.app',
      passwordHash: adminPass,
      name: 'USHD Admin',
      role: 'ADMIN',
      profile: { create: {} },
      settings: { create: {} },
      streak: { create: {} },
      character: { create: { name: 'Admin' } },
    },
  });

  // demo student
  const demoPass = await bcrypt.hash('student123', 12);
  await prisma.user.upsert({
    where: { email: 'demo@ushd.app' },
    update: {},
    create: {
      email: 'demo@ushd.app',
      passwordHash: demoPass,
      name: 'Demo Student',
      profile: { create: { onboardingDone: true, ageGroup: 'TEEN', nativeLanguage: 'ru', dailyGoalMinutes: 10 } },
      settings: { create: { publicProfile: true } },
      streak: { create: {} },
      character: { create: { name: 'Demo Explorer' } },
    },
  });

  // course
  const course = await prisma.course.upsert({
    where: { slug: 'english-a0-a1' },
    update: {},
    create: {
      slug: 'english-a0-a1',
      level: 'A0-A1',
      title: T('English from Zero (A0–A1)', 'Английский с нуля (A0–A1)', 'Noldan ingliz tili (A0–A1)'),
      description: T('Complete beginner course: alphabet to A1 level.', 'Полный курс для начинающих: от алфавита до A1.', 'Boshlovchilar uchun to‘liq kurs: alifbodan A1 gacha.'),
      status: 'PUBLISHED',
      order: 1,
    },
  });

  // worlds + lessons (legacy A0-A1 course)
  await seedWorlds(course.id, [...WORLDS, ...A0A1_EXTRA_WORLDS]);

  // additional level courses A2-C2 (grammar studio + thematic units)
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
  }


  // grammar topics
  for (const g of GRAMMAR) {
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
    // link lessons
    await prisma.lesson.updateMany({
      where: { slug: { in: g.slug === 'verb-to-be' ? ['verb-to-be', 'introductions'] : [g.slug === 'subject-pronouns' ? 'pronouns' : g.slug] } },
      data: { grammarTopicId: topic.id },
    });
  }

  // vocabulary
  let vocabCount = 0;
  for (const [category, words] of Object.entries(VOCAB)) {
    for (const [en, ru, uz] of words) {
      const slug = en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const existing = await prisma.vocabulary.findUnique({ where: { slug } });
      if (existing) {
        // ensure translations exist
        for (const [lang, translation] of [['ru', ru], ['uz', uz]] as const) {
          await prisma.vocabularyTranslation.upsert({
            where: { vocabularyId_lang: { vocabularyId: existing.id, lang } },
            update: { translation },
            create: { vocabularyId: existing.id, lang, translation },
          });
        }
        const hint = MEMORY_HINTS[en.toLowerCase()];
        if (hint) {
          await prisma.vocabulary.update({
            where: { id: existing.id },
            data: { memoryHint: JSON.stringify({ en: hint[0], ru: hint[1], uz: hint[2] }) },
          });
        }
        continue;
      }
      const ipa = simpleIpa(en);
      const hint = MEMORY_HINTS[en.toLowerCase()];
      const memoryHint = hint
        ? JSON.stringify({ en: hint[0], ru: hint[1], uz: hint[2] })
        : null;
      await prisma.vocabulary.create({
        data: {
          word: en,
          slug,
          ipa,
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
      vocabCount++;
    }
  }
  console.log(`Vocabulary: ${vocabCount} new entries`);

  // games
  const gamesData = [
    ['word-match', 'WORD_MATCH', 'Word Match', 'Словесная пара', 'So‘z juftligi', 10, 3],
    ['memory-cards', 'MEMORY', 'Memory Cards', 'Карточки памяти', 'Xotira kartalari', 10, 3],
    ['sentence-builder', 'SENTENCE_BUILDER', 'Sentence Builder', 'Конструктор предложений', 'Gap quruvchi', 15, 5],
    ['grammar-detective', 'GRAMMAR_DETECTIVE', 'Grammar Detective', 'Грамматический детектив', 'Grammatika detektivi', 15, 5],
    ['missing-word', 'MISSING_WORD', 'Missing Word', 'Пропущенное слово', 'O‘tkazib yuborilgan so‘z', 10, 3],
    ['vocab-battle', 'VOCAB_BATTLE', 'Vocabulary Battle', 'Битва слов', 'So‘zlar jangi', 20, 8],
    ['speed-translation', 'SPEED_TRANSLATION', 'Speed Translation', 'Скоростной перевод', 'Tezkor tarjima', 15, 5],
    ['word-puzzle', 'WORD_PUZZLE', 'Word Puzzle', 'Словесная головоломка', 'So‘z jumboqli', 10, 3],
    ['picture-quiz', 'PICTURE_QUIZ', 'Picture Quiz', 'Викторина с картинками', 'Rasmlar viktorinasi', 10, 3],
    ['listening-challenge', 'LISTENING', 'Listening Challenge', 'Испытание слуха', 'Tinglash sinovi', 15, 5],
    ['grammar-boss', 'GRAMMAR_BOSS', 'Grammar Boss', 'Грамматический босс', 'Grammatika bossi', 25, 10],
    ['word-maze', 'WORD_MAZE', 'Word Maze', 'Словесный лабиринт', 'So‘z labirinti', 15, 5],
    ['pronunciation', 'PRONUNCIATION', 'Pronunciation Practice', 'Практика произношения', 'Talaffuz amaliyoti', 15, 5],
    ['conversation-sim', 'CONVERSATION', 'Conversation Simulator', 'Симулятор разговоров', 'Suhbat simulyatori', 20, 8],
    ['story-adventure', 'STORY', 'Story Adventure', 'Приключение истории', 'Hikoya sarguzashti', 20, 8],
  ] as const;
  for (const [slug, type, en, ru, uz, xp, coins] of gamesData) {
    await prisma.game.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        type,
        title: T(en, ru, uz),
        description: T(`${en} — learn while you play.`, `${en} — учись играя.`, `${en} — o‘ynab o‘rganing.`),
        difficulty: 1,
        xpReward: xp,
        coinReward: coins,
        status: 'PUBLISHED',
        config: { maxScore: 1000 },
      },
    });
  }

  // achievements
  const achievements = [
    ['first-lesson', 'First Lesson', 'Первый урок', 'Birinchi dars', 10, 5, { type: 'LESSONS_COMPLETED', value: 1 }],
    ['lessons-5', 'Lesson Explorer', 'Исследователь уроков', 'Dars tadqiqotchisi', 25, 10, { type: 'LESSONS_COMPLETED', value: 5 }],
    ['lessons-10', 'Dedicated Learner', 'Преданный ученик', 'Sodiq o‘quvchi', 50, 20, { type: 'LESSONS_COMPLETED', value: 10 }],
    ['words-10', 'First Words', 'Первые слова', 'Birinchi so‘zlar', 15, 5, { type: 'WORDS_LEARNED', value: 10 }],
    ['words-50', 'Word Collector', 'Коллекционер слов', 'So‘z to‘plovchi', 40, 15, { type: 'WORDS_LEARNED', value: 50 }],
    ['words-100', 'Vocabulary Hero', 'Герой словаря', 'Lug‘at qahramoni', 75, 30, { type: 'WORDS_LEARNED', value: 100 }],
    ['games-1', 'First Game', 'Первая игра', 'Birinchi o‘yin', 10, 5, { type: 'GAMES_PLAYED', value: 1 }],
    ['games-10', 'Game Master', 'Мастер игр', 'O‘yin ustasi', 50, 20, { type: 'GAMES_PLAYED', value: 10 }],
    ['streak-3', '3-Day Streak', 'Серия 3 дня', '3 kunlik seriya', 20, 10, { type: 'STREAK_DAYS', value: 3 }],
    ['streak-7', 'Week Warrior', 'Воин недели', 'Hafta jangchisi', 50, 25, { type: 'STREAK_DAYS', value: 7 }],
    ['xp-500', 'Rising Star', 'Восходящая звезда', 'Chiqayotgan yulduz', 30, 15, { type: 'XP_TOTAL', value: 500 }],
    ['xp-2000', 'XP Champion', 'Чемпион XP', 'XP chempioni', 100, 50, { type: 'XP_TOTAL', value: 2000 }],
  ] as const;
  for (const [key, en, ru, uz, xp, coins, cond] of achievements) {
    const existing = await prisma.achievement.findUnique({ where: { key } });
    if (existing) continue;
    await prisma.achievement.create({
      data: {
        key,
        icon: 'trophy',
        xpReward: xp,
        coinReward: coins,
        condition: cond,
        translations: {
          create: [
            { lang: 'en', title: en, description: `Earned by reaching this goal.` },
            { lang: 'ru', title: ru, description: `Получено за достижение цели.` },
            { lang: 'uz', title: uz, description: `Maqsadga erishganlik uchun.` },
          ],
        },
      },
    });
  }

  // shop items
  const items = [
    ['cap-red', ItemType.ACCESSORY, 'Red Cap', 'Красная кепка', 'Qizil kepka', 50],
    ['hat-summer', ItemType.ACCESSORY, 'Summer Hat', 'Летняя шляпа', 'Yozgi shlyapa', 40],
    ['scarf-blue', ItemType.ACCESSORY, 'Blue Scarf', 'Синий шарф', 'Ko‘k sharfl', 60],
    ['glasses', ItemType.ACCESSORY, 'Cool Glasses', 'Крутые очки', 'Zamonaviy ko‘zoynak', 80],
    ['outfit-adventurer', ItemType.OUTFIT, 'Adventurer Outfit', 'Костюм искателя приключений', 'Sarguzashtchi kiyimi', 150],
    ['outfit-scholar', ItemType.OUTFIT, 'Scholar Outfit', 'Костюм учёного', 'Olim kiyimi', 150],
    ['pet-cat', ItemType.PET, 'Pet Cat', 'Домашняя кошка', 'Uy mushugi', 200],
    ['pet-dog', ItemType.PET, 'Pet Dog', 'Домашняя собака', 'Uy iti', 200],
    ['decoration-flower', ItemType.DECORATION, 'Flower Bed', 'Клумба', 'Gulzor', 30],
    ['decoration-lamp', ItemType.DECORATION, 'Garden Lamp', 'Садовый фонарь', 'Bog‘ chirog‘i', 45],
    ['decoration-tree', ItemType.DECORATION, 'Big Tree', 'Большое дерево', 'Katta daraxt', 100],
    ['profile-frame-gold', ItemType.PROFILE, 'Gold Frame', 'Золотая рамка', 'Oltin ramka', 120],
    ['profile-frame-star', ItemType.PROFILE, 'Star Frame', 'Звёздная рамка', 'Yulduz ramka', 90],
    ['world-flag', ItemType.WORLD, 'Adventure Flag', 'Флаг приключений', 'Sarguzasht bayrog‘i', 75],
  ] as const;
  for (const [slug, type, en, ru, uz, price] of items) {
    const existing = await prisma.virtualItem.findUnique({ where: { slug } });
    if (existing) continue;
    await prisma.virtualItem.create({
      data: {
        slug,
        type,
        price,
        status: 'PUBLISHED',
        translations: {
          create: [
            { lang: 'en', name: en, description: 'A cool virtual item.' },
            { lang: 'ru', name: ru, description: 'Крутой виртуальный предмет.' },
            { lang: 'uz', name: uz, description: 'Zamonaviy virtual buyum.' },
          ],
        },
      },
    });
  }

  // facts
  for (const f of FACTS) {
    const existing = await prisma.fact.findUnique({ where: { slug: f.slug } });
    if (existing) continue;
    await prisma.fact.create({
      data: {
        slug: f.slug,
        category: f.category,
        source: f.source,
        status: 'PUBLISHED',
        translations: {
          create: f.translations.map((t) => ({
            lang: t.lang,
            title: t.title,
            text: t.text,
            question: t.question,
            answer: t.answer,
            vocab: t.vocab,
          })),
        },
      },
    });
  }

  // final A1 exam
  const exam = await prisma.exam.upsert({
    where: { slug: 'a1-final' },
    update: {},
    create: {
      slug: 'a1-final',
      level: 'A1',
      title: T('A1 Final Exam', 'Финальный экзамен A1', 'A1 yakuniy imtihoni'),
      status: 'PUBLISHED',
      courseId: course.id,
    },
  });
  const examQuestions = [
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'She ___ a doctor.', ru: 'Она ___ врач.', uz: 'U ___ shifokor.' }), payload: { options: ['am', 'is', 'are'], solution: 'is' }, answers: [{ text: 'am', isCorrect: false }, { text: 'is', isCorrect: true }, { text: 'are', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'They ___ football yesterday.', ru: 'Они ___ в футбол вчера.', uz: 'Ular kecha futbol ___.' }), payload: { options: ['play', 'played', 'plaied'], solution: 'played' }, answers: [{ text: 'play', isCorrect: false }, { text: 'played', isCorrect: true }, { text: 'plaied', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'I see ___ apple.', ru: 'Я вижу ___ яблоко.', uz: 'Men ___ olma ko‘ryapman.' }), payload: { options: ['a', 'an', 'the'], solution: 'an' }, answers: [{ text: 'a', isCorrect: false }, { text: 'an', isCorrect: true }, { text: 'the', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: '___ you speak English?', ru: '___ ты говоришь по-английски?', uz: '___ siz inglizcha gapirasizmi?' }), payload: { options: ['Do', 'Does', 'Are'], solution: 'Do' }, answers: [{ text: 'Do', isCorrect: true }, { text: 'Does', isCorrect: false }, { text: 'Are', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'There ___ three books.', ru: 'Там ___ три книги.', uz: 'U yerda ___ uchta kitob bor.' }), payload: { options: ['is', 'are', 'am'], solution: 'are' }, answers: [{ text: 'is', isCorrect: false }, { text: 'are', isCorrect: true }, { text: 'am', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'What is the plural of "child"?', ru: 'Мн. число "child"?', uz: '"child" ko‘pligi?' }), payload: { options: ['childs', 'children', 'childes'], solution: 'children' }, answers: [{ text: 'childs', isCorrect: false }, { text: 'children', isCorrect: true }, { text: 'childes', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'I ___ swim very well.', ru: 'Я очень хорошо ___ плавать.', uz: 'Men yaxshi ___ olaman.' }), payload: { options: ['can', 'cans', 'am'], solution: 'can' }, answers: [{ text: 'can', isCorrect: true }, { text: 'cans', isCorrect: false }, { text: 'am', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'The cat is ___ the chair. (under)', ru: 'Кошка ___ стулом. (под)', uz: 'Mushuk stul ___ (ostida)' }), payload: { options: ['on', 'under', 'next to'], solution: 'under' }, answers: [{ text: 'on', isCorrect: false }, { text: 'under', isCorrect: true }, { text: 'next to', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: '___ you like coffee?', ru: '___ тебе нравится кофе?', uz: '___ sizga qahva yoqadimi?' }), payload: { options: ['Do', 'Does', 'Is'], solution: 'Do' }, answers: [{ text: 'Do', isCorrect: true }, { text: 'Does', isCorrect: false }, { text: 'Is', isCorrect: false }] },
    { type: 'MULTIPLE_CHOICE' as ExerciseType, prompt: T({ en: 'She ___ breakfast every morning.', ru: 'Она ___ завтрак каждое утро.', uz: 'U har ertalab nonushta ___.' }), payload: { options: ['have', 'has', 'having'], solution: 'has' }, answers: [{ text: 'have', isCorrect: false }, { text: 'has', isCorrect: true }, { text: 'having', isCorrect: false }] },
  ];
  const qCount = await prisma.question.count({ where: { examId: exam.id } });
  if (qCount === 0) {
    for (const [i, q] of examQuestions.entries()) {
      await prisma.question.create({
        data: {
          examId: exam.id,
          order: i,
          type: q.type,
          prompt: q.prompt as any,
          payload: q.payload as any,
          points: 1,
          answers: { create: q.answers.map((a, j) => ({ text: a.text, isCorrect: a.isCorrect, order: j })) },
        },
      });
    }
  }

  // placement test (A0 → A1)
  const placementExam = await prisma.exam.upsert({
    where: { slug: 'placement' },
    update: {},
    create: {
      slug: 'placement',
      level: 'A0',
      title: T('English Placement Test', 'Тест на определение уровня', 'Ingliz tili darajasini aniqlash testi'),
      status: 'PUBLISHED',
      courseId: course.id,
    },
  });
  const placementQuestions = [
    { prompt: T({ en: 'Hello! My name ___ Anna.', ru: 'Привет! Меня ___ Анна.', uz: 'Salom! Men ___ Anna.' }), options: ['am', 'is', 'are'], solution: 'is' },
    { prompt: T({ en: 'I ___ a student.', ru: 'Я ___ студент.', uz: 'Men ___ talaba.' }), options: ['am', 'is', 'are'], solution: 'am' },
    { prompt: T({ en: 'How ___ you?', ru: 'Как ___ дела?', uz: 'Qalaying ___?' }), options: ['are', 'is', 'am'], solution: 'are' },
    { prompt: T({ en: 'This ___ my book.', ru: 'Это ___ моя книга.', uz: 'Bu ___ mening kitobim.' }), options: ['is', 'am', 'are'], solution: 'is' },
    { prompt: T({ en: 'She ___ got two cats.', ru: 'У неё ___ две кошки.', uz: 'Uning ___ ikki mushugi bor.' }), options: ['have', 'has', 'is'], solution: 'has' },
    { prompt: T({ en: 'We ___ to school every day.', ru: 'Мы ___ в школу каждый день.', uz: 'Biz har kuni maktabga ___.' }), options: ['go', 'goes', 'going'], solution: 'go' },
    { prompt: T({ en: 'There ___ a park near my house.', ru: 'Рядом с домом ___ парк.', uz: 'Uyim yaqinida ___ park bor.' }), options: ['is', 'are', 'am'], solution: 'is' },
    { prompt: T({ en: 'I ___ swim.', ru: 'Я ___ плавать.', uz: 'Men ___ olaman.' }), options: ['can', 'cans', 'is'], solution: 'can' },
    // progressively harder (A1-A2)
    { prompt: T({ en: 'Yesterday I ___ to the park.', ru: 'Вчера я ___ в парк.', uz: 'Kecha men parkka ___.' }), options: ['went', 'go', 'goed'], solution: 'went' },
    { prompt: T({ en: 'She is ___ than her brother.', ru: 'Она ___ своего брата.', uz: 'U akasidan ___.' }), options: ['taller', 'tall', 'more tall'], solution: 'taller' },
  ];
  const pCount = await prisma.question.count({ where: { examId: placementExam.id } });
  if (pCount === 0) {
    for (const [i, q] of placementQuestions.entries()) {
      await prisma.question.create({
        data: {
          examId: placementExam.id,
          order: i,
          type: 'MULTIPLE_CHOICE' as ExerciseType,
          prompt: q.prompt as any,
          payload: { options: q.options, solution: q.solution } as any,
          points: 1,
          answers: {
            create: q.options.map((text, j) => ({
              text,
              isCorrect: text === q.solution,
              order: j,
            })),
          },
        },
      });
    }
  }

  // level exams generated from grammar topic common-mistake data
  const LEVEL_EXAMS: { slug: string; level: string; courseLevel?: string; title: [string, string, string] }[] = [
    { slug: 'a0-foundation', level: 'A0', title: ['A0 Foundation Assessment', 'Базовая проверка A0', 'A0 asosiy baholash'] },
    { slug: 'a2-final', level: 'A2', courseLevel: 'A2', title: ['A2 Elementary Examination', 'Экзамен A2 Elementary', 'A2 Elementary imtihoni'] },
    { slug: 'b1-final', level: 'B1', courseLevel: 'B1', title: ['B1 Intermediate Examination', 'Экзамен B1 Intermediate', 'B1 Intermediate imtihoni'] },
    { slug: 'b2-final', level: 'B2', courseLevel: 'B2', title: ['B2 Upper-Intermediate Examination', 'Экзамен B2 Upper-Intermediate', 'B2 Upper-Intermediate imtihoni'] },
    { slug: 'c1-final', level: 'C1', courseLevel: 'C1', title: ['C1 Advanced Examination', 'Экзамен C1 Advanced', 'C1 Advanced imtihoni'] },
    { slug: 'c2-final', level: 'C2', courseLevel: 'C2', title: ['C2 Proficiency Examination', 'Экзамен C2 Proficiency', 'C2 Proficiency imtihoni'] },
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
    const examStatus = le.courseLevel ? 'DRAFT' : 'PUBLISHED';
    const exam = await prisma.exam.upsert({
      where: { slug: le.slug },
      update: { status: examStatus },
      create: {
        slug: le.slug,
        level: le.level,
        title: T(...le.title),
        status: examStatus,
        courseId: le.courseLevel ? levelCourseIds.get(le.courseLevel) : course.id,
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
          answers: {
            create: options.map((text, j) => ({ text, isCorrect: text === m.right, order: j })),
          },
        },
      });
    }
  }

  // daily challenges (today + tomorrow via upsert pattern — seed a week)
  const challengeDefs = [
    { key: 'daily-lessons', type: 'LESSONS', target: 2, xp: 15, coins: 5 },
    { key: 'daily-vocab', type: 'VOCAB_REVIEW', target: 10, xp: 10, coins: 5 },
    { key: 'daily-game', type: 'GAME_WINS', target: 1, xp: 15, coins: 5 },
  ];
  for (let d = 0; d < 7; d++) {
    const date = new Date();
    date.setDate(date.getDate() + d);
    date.setHours(0, 0, 0, 0);
    for (const c of challengeDefs) {
      const key = `${c.key}-${date.toISOString().slice(0, 10)}`;
      const existing = await prisma.dailyChallenge.findFirst({ where: { key, date } });
      if (existing) continue;
      await prisma.dailyChallenge.create({
        data: {
          key,
          date,
          type: c.type,
          target: c.target,
          xpReward: c.xp,
          coinReward: c.coins,
          translations: {
            create: [
              { lang: 'en', title: `Complete ${c.target} ${c.type.toLowerCase().replace('_', ' ')}s`, description: 'Daily challenge' },
              { lang: 'ru', title: `Выполни ${c.target} ${c.type === 'LESSONS' ? 'уроков' : c.type === 'VOCAB_REVIEW' ? 'повторений слов' : 'игр'}`, description: 'Ежедневное задание' },
              { lang: 'uz', title: `Kunlik: ${c.target} ta ${c.type === 'LESSONS' ? 'dars' : c.type === 'VOCAB_REVIEW' ? 'so‘z takrori' : 'o‘yin'}`, description: 'Kunlik vazifa' },
            ],
          },
        },
      });
    }
  }

  console.log('Seed complete!');
  console.log('Admin: admin@ushd.app / admin12345');
  console.log('Demo:  demo@ushd.app / student123');
}

function simpleIpa(word: string): string {
  // Very rough IPA-ish hint for display; replace with real data later.
  return `/${word.toLowerCase().replace(/[^a-z]/g, '')}/`;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
