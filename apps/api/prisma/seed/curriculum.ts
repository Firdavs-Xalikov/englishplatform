import { GRAMMAR, GrammarSeed } from './grammar-data';
import {
  T,
  mcq,
  fillBlank,
  orderWords,
  trueFalse,
  LessonSpec,
  WorldSpec,
  CourseSpec,
} from './lib';

// ---------- grammar-topic -> lesson generator ----------
// Exercises are derived from the curated topic data (common mistakes,
// formula, examples) so every lesson ships with real, correct content.

const trOf = (g: GrammarSeed, lang: string) =>
  g.translations.find((t) => t.lang === lang) ?? g.translations[0];

const shuffle = <X>(arr: X[]): X[] => [...arr].sort(() => Math.random() - 0.5);

function topicExercises(g: GrammarSeed): any[] {
  const en = trOf(g, 'en');
  const ru = trOf(g, 'ru');
  const ruTr = g.translations.find((t) => t.lang === 'ru');
  const uzTr = g.translations.find((t) => t.lang === 'uz');
  const ex: any[] = [];

  // 1-3. "choose the correct sentence" from common mistakes (max 3)
  en.commonMistakes.slice(0, 3).forEach((m, i) => {
    const ruM = ruTr?.commonMistakes?.[i];
    const uzM = uzTr?.commonMistakes?.[i];
    const pool = [
      m.right,
      m.wrong,
      ...en.commonMistakes.filter((x) => x !== m).map((x) => x.wrong),
      ...en.commonMistakes.filter((x) => x !== m).map((x) => x.right),
    ];
    const options = shuffle([...new Set(pool)]).slice(0, 4);
    if (!options.includes(m.right)) options[0] = m.right;
    ex.push(
      mcq(
        T('Choose the correct sentence.', 'Выберите правильное предложение.', 'To‘g‘ri gapni tanlang.'),
        options,
        options.indexOf(m.right),
        T(m.explanation, ruM?.explanation ?? m.explanation, uzM?.explanation ?? m.explanation),
      ),
    );
  });

  // 4. true/false on a wrong sentence
  const first = en.commonMistakes[0];
  if (first) {
    ex.push(
      trueFalse(
        T(`"${first.wrong}"`, `"${first.wrong}"`, `"${first.wrong}"`),
        false,
        T(first.explanation, ruTr?.commonMistakes?.[0]?.explanation, uzTr?.commonMistakes?.[0]?.explanation),
      ),
    );
  }

  // 5. formula recall — distractors are formulas of sibling topics
  if (en.formula) {
    return ex.concat(formulaExercise(g));
  }
  return ex;
}

function formulaExercise(g: GrammarSeed, pool?: GrammarSeed[]): any[] {
  const en = trOf(g, 'en');
  const siblings = (pool ?? GRAMMAR.filter((x) => x.level === g.level && x.slug !== g.slug))
    .map((x) => trOf(x, 'en').formula)
    .filter((f): f is string => !!f);
  const distractors = shuffle(siblings).slice(0, 3);
  const options = shuffle([en.formula as string, ...distractors]);
  return [
    mcq(
      T(
        `Which pattern belongs to "${en.title}"?`,
        `Какая схема относится к «${ruTitle(g)}»?`,
        `«${uzTitle(g)}» ga qaysi formula mos keladi?`,
      ),
      options,
      options.indexOf(en.formula as string),
      T(`Formula: ${en.formula}`, undefined, undefined),
    ),
  ];
}

const ruTitle = (g: GrammarSeed) => trOf(g, 'ru').title;
const uzTitle = (g: GrammarSeed) => trOf(g, 'uz').title;

function grammarLesson(g: GrammarSeed, order: number): LessonSpec {
  const en = trOf(g, 'en');
  const ru = trOf(g, 'ru');
  const uz = trOf(g, 'uz');
  const exercises = topicExercises(g);
  // one sentence-ordering exercise from a clean example when possible
  const ex = en.examples.find(
    (e) => {
      const words = e.en.replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean);
      return words.length >= 3 && words.length <= 8 && new Set(words.map((w) => w.toLowerCase())).size === words.length;
    },
  );
  if (ex) {
    const words = ex.en.replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean);
    exercises.push(
      orderWords(
        T('Arrange the words into a correct sentence.', 'Составьте предложение из слов.', 'So‘zlardan to‘g‘ri gap tuzing.'),
        words,
        words,
      ),
    );
  }
  return {
    slug: g.slug,
    order,
    title: [en.title, ru.title, uz.title],
    desc: [en.summary ?? '', ru.summary ?? '', uz.summary ?? ''],
    grammar: g.slug,
    exercises,
  };
}

function grammarWorld(level: string, order: number): WorldSpec {
  const topics = GRAMMAR.filter((g) => g.level === level).sort((a, b) => a.order - b.order);
  const lvlName: Record<string, [string, string, string]> = {
    A2: ['Elementary Grammar Studio', 'Грамматика Elementary', 'Elementary grammatika studiyasi'],
    B1: ['Intermediate Grammar Studio', 'Грамматика Intermediate', 'Intermediate grammatika studiyasi'],
    B2: ['Upper-Intermediate Grammar Studio', 'Грамматика Upper-Intermediate', 'Upper-Intermediate grammatika studiyasi'],
    C1: ['Advanced Grammar Studio', 'Грамматика Advanced', 'Advanced grammatika studiyasi'],
    C2: ['Proficiency Grammar Studio', 'Грамматика Proficiency', 'Proficiency grammatika studiyasi'],
  };
  return {
    slug: `${level.toLowerCase()}-grammar-studio`,
    order,
    title: lvlName[level] ?? [level, level, level],
    desc: [
      `Focused grammar lessons for ${level}.`,
      `Сфокусированные уроки грамматики ${level}.`,
      `${level} uchun fokuslangan grammatika darslari.`,
    ],
    lessons: topics.map((g, i) => grammarLesson(g, i + 1)),
  };
}

// ---------- thematic units (hand-authored) ----------

const A2_WORLDS: WorldSpec[] = [
  {
    slug: 'a2-city-transport',
    order: 2,
    title: ['City & Transportation', 'Город и транспорт', 'Shahar va transport'],
    desc: [
      'Public transport, tickets, directions and city problems.',
      'Общественный транспорт, билеты, указатели и городские проблемы.',
      'Jamoat transporti, chiptalar, yo‘nalishlar va shahar muammolari.',
    ],
    lessons: [
      {
        slug: 'a2-public-transport',
        order: 1,
        title: ['Public Transport', 'Общественный транспорт', 'Jamoat transporti'],
        exercises: [
          mcq(T('You want to go downtown. What do you take?', 'Ты хочешь поехать в центр. На чём поедешь?', 'Shahar markaziga bormoqchisiz. Nimaga utirasiz?'), ['the bus', 'the bed', 'the rain'], 0),
          fillBlank(T('The train ___ at 9 o\'clock.', 'Поезд ___ в 9 часов.', 'Poyezd soat 9da ___.'), ['arrives', 'arrive', 'arriving'], 'arrives'),
          orderWords(T('Arrange: / platform / the / is / where / ?', 'Составь: / platform / the / is / where / ?', '/ platform / the / is / where / ? ni tuz'), ['Where', 'is', 'the', 'platform', '?'], ['Where', 'is', 'the', 'platform', '?']),
        ],
      },
      {
        slug: 'a2-directions',
        order: 2,
        title: ['Asking for Directions', 'Как спросить дорогу', 'Yo‘l so‘rash'],
        exercises: [
          mcq(T('A: "Excuse me, where is the station?" B: ___', 'A: «Извините, где вокзал?» B: ___', 'A: «Uzr, vokzal qayerda?» B: ___'), ['Go straight, then turn left.', 'I am a student.', 'It is raining.'], 0),
          fillBlank(T('Turn ___ at the traffic lights.', 'Поверни ___ на светофоре.', 'Trafik chirog‘ida ___.'), ['left', 'hungry', 'slowly'], 'left'),
          trueFalse(T('"It\'s on your left" means it is on the left side.', '«It\'s on your left» значит — слева.', '«It\'s on your left» chap tomonda degani.'), true),
        ],
      },
      {
        slug: 'a2-city-problems',
        order: 3,
        title: ['City Problems', 'Городские проблемы', 'Shahar muammolari'],
        exercises: [
          mcq(T('There is too much ___ in the city centre.', 'В центре слишком много ___.', 'Shahar markazida juda ko‘p ___.'), ['traffic', 'water', 'music'], 0),
          fillBlank(T('The city needs more ___ for people.', 'Городу нужно больше ___ для людей.', 'Shahar uchun ko‘proq ___ kerak.'), ['parks', 'park', 'parking'], 'parks'),
          orderWords(T('Arrange: / problem / big / a / is / traffic / .', 'Составь: / problem / big / a / is / traffic / .', 'Tuz: / problem / big / a / is / traffic / .'), ['Traffic', 'is', 'a', 'big', 'problem', '.'], ['Traffic', 'is', 'a', 'big', 'problem', '.']),
        ],
      },
      {
        slug: 'a2-city-checkpoint',
        order: 4,
        type: 'CHECKPOINT',
        title: ['City Checkpoint', 'Проверка: город', 'Tekshiruv: shahar'],
        exercises: [
          mcq(T('Which word means "the place where trains stop"?', 'Какое слово значит «место, где останавливаются поезда»?', 'Poyezdlar to‘xtaydigan joy qaysi so‘z?'), ['station', 'airport', 'beach'], 0),
          fillBlank(T('I buy a ___ at the bus stop.', 'Я покупаю ___ на автобусной остановке.', 'Avtobus bekatida ___ olaman.'), ['ticket', 'ticketss', 'ticketsing'], 'ticket'),
          trueFalse(T('"Turn right at the corner" is a direction.', '«Turn right at the corner» — это указание дороги.', '«Turn right at the corner» yo‘l ko‘rsatmasi.'), true),
        ],
      },
    ],
  },
  {
    slug: 'a2-travel',
    order: 3,
    title: ['Travel & Tourism', 'Путешествия и туризм', 'Sayohat va turizm'],
    desc: [
      'Hotels, airports, documents, reservations and holiday planning.',
      'Отели, аэропорты, документы, бронирование и планирование отпуска.',
      'Mehmonxonalar, aeroportlar, hujjatlar, bron qilish va ta’tillarni rejalashtirish.',
    ],
    lessons: [
      {
        slug: 'a2-hotels',
        order: 1,
        title: ['Hotels & Check-in', 'Отели и заселение', 'Mehmonxonalar va ro‘yxatdan o‘tish'],
        exercises: [
          mcq(T('At the hotel you need a ___.', 'В отеле вам нужен ___.', 'Mehmonxonada sizga ___ kerak.'), ['key', 'keynote', 'keyboard'], 0),
          fillBlank(T('We booked a room for two ___.', 'Мы забронировали номер на двоих ___.', 'Ikki kishi uchun xona ___ qildik.'), ['nights', 'night', 'nightly'], 'nights'),
          trueFalse(T('"Check out" means to leave the hotel in the morning.', '«Check out» значит выехать из отеля утром.', '«Check out» ertalab mehmonxonadan chiqish demak.'), true),
        ],
      },
      {
        slug: 'a2-airport',
        order: 2,
        title: ['At the Airport', 'В аэропорту', 'Aeroportda'],
        exercises: [
          mcq(T('You show your ___ at passport control.', 'На контроле показываешь ___.', 'Pasport nazoratida ___ ko‘rsatasan.'), ['passport', 'pencil', 'plate'], 0),
          fillBlank(T('The plane ___ at 6 pm.', 'Самолёт ___ в 18:00.', 'Samolyot soat 18:00da ___.'), ['lands', 'land', 'landing'], 'lands'),
          orderWords(T('Arrange: / luggage / where / my / is / ?', 'Составь: / luggage / where / my / is / ?', '/ luggage / where / my / is / ? ni tuz'), ['Where', 'is', 'my', 'luggage', '?'], ['Where', 'is', 'my', 'luggage', '?']),
        ],
      },
      {
        slug: 'a2-travel-problems',
        order: 3,
        title: ['Travel Problems', 'Проблемы в путешествии', 'Sayohatdagi muammolar'],
        exercises: [
          mcq(T('Your flight is late. What do you do?', 'Рейс задерживается. Что делаешь?', 'Reys kechikdi. Nima qilasiz?'), ['Wait at the gate', 'Swim in the sea', 'Cook dinner'], 0),
          fillBlank(T('I lost my suitcase at the ___.', 'Я потерял чемодан в ___.', 'Men ___ yukimni yo‘qotdim.'), ['airport', 'library', 'theatre'], 'airport'),
          trueFalse(T('"Can I have a window seat?" is something you say on a plane.', '«Can I have a window seat?» говорят в самолёте.', '«Can I have a window seat?» samolyotda deyiladi.'), true),
        ],
      },
    ],
  },
  {
    slug: 'a2-practical',
    order: 4,
    title: ['Practical English', 'Практический английский', 'Amaliy ingliz tili'],
    desc: [
      'Doctor, pharmacy, bank, complaints and invitations.',
      'Врач, аптека, банк, жалобы и приглашения.',
      'Shifokor, dorixona, bank, shikoyatlar va takliflar.',
    ],
    lessons: [
      {
        slug: 'a2-doctor',
        order: 1,
        title: ['At the Doctor', 'У врача', 'Shifokorda'],
        exercises: [
          mcq(T('You say: "I have a ___." to describe pain.', 'Вы говорите: «У меня ___» о боли.', 'Og‘riq haqida «Menda ___ bor» deysiz.'), ['headache', 'headphones', 'headquarters'], 0),
          fillBlank(T('Take this medicine ___ a day.', 'Принимай это лекарство ___ в день.', 'Bu dorini kuniga ___ iching.'), ['twice', 'two', 'second'], 'twice'),
          trueFalse(T('"Where does it hurt?" is a question a doctor asks.', '«Where does it hurt?» — вопрос врача.', '«Where does it hurt?» shifokor savoli.'), true),
        ],
      },
      {
        slug: 'a2-bank',
        order: 2,
        title: ['At the Bank', 'В банке', 'Bankda'],
        exercises: [
          mcq(T('You want to take out money. You go to a ___.', 'Хочешь снять деньги — идёшь в ___.', 'Pul yechmoqchi — ___ borasiz.'), ['bank', 'beach', 'bakery'], 0),
          fillBlank(T('I want to open a ___ account.', 'Я хочу открыть ___ счёт.', 'Men ___ hisob ochmoqchiman.'), ['savings', 'saving', 'saved'], 'savings'),
          trueFalse(T('"How much does it cost?" is about price, not bank.', '«How much does it cost?» — про цену, не про банк.', '«How much does it cost?» narx haqida, bank emas.'), true),
        ],
      },
      {
        slug: 'a2-complaints-invitations',
        order: 3,
        title: ['Complaints & Invitations', 'Жалобы и приглашения', 'Shikoyatlar va takliflar'],
        exercises: [
          mcq(T('The food is cold. You make a ___.', 'Еда холодная. Ты делаешь ___.', 'Ovqat sovuq. Siz ___ qilasiz.'), ['complaint', 'concert', 'computer'], 0),
          fillBlank(T('Would you like to ___ to my party?', 'Хочешь ___ на мою вечеринку?', 'Mening ziyofatimga ___ xohlaysizmi?'), ['come', 'came', 'coming'], 'come'),
          orderWords(T('Arrange: / you / like / Would / some / tea / ?', 'Составь: / you / like / Would / some / tea / ?', '/ you / like / Would / some / tea / ? ni tuz'), ['Would', 'you', 'like', 'some', 'tea', '?'], ['Would', 'you', 'like', 'some', 'tea', '?']),
        ],
      },
    ],
  },
];

const B1_WORLDS: WorldSpec[] = [
  {
    slug: 'b1-education-work',
    order: 2,
    title: ['Education & Work', 'Образование и работа', 'Ta’lim va ish'],
    desc: [
      'University, careers, workplace communication and job interviews.',
      'Университет, карьера, общение на работе и собеседования.',
      'Universitet, karyera, ishdagi muloqot va intervyular.',
    ],
    lessons: [
      {
        slug: 'b1-education',
        order: 1,
        title: ['Education & University', 'Образование и университет', 'Ta’lim va universitet'],
        exercises: [
          mcq(T('You study at a ___.', 'Ты учишься в ___.', 'Siz ___ o‘qisiz.'), ['university', 'universe', 'uniform'], 0),
          fillBlank(T('I am ___ for my exam next week.', 'Я ___ к экзамену на следующей неделе.', 'Men keyingi hafta imtihon uchun ___.'), ['preparing', 'prepare', 'preparation'], 'preparing'),
          trueFalse(T('"I have to write an essay" is about education.', '«I have to write an essay» — про учёбу.', '«I have to write an essay» ta’lim haqida.'), true),
        ],
      },
      {
        slug: 'b1-workplace',
        order: 2,
        title: ['Workplace Communication', 'Общение на работе', 'Ishdagi muloqot'],
        exercises: [
          mcq(T('In an email to your boss you write: "Dear ___,"', 'В письме начальнику пишешь: «Dear ___»', 'Bosingizga xatda «Dear ___» deb yozasiz'), ['Mr Smith', 'my cat', 'the weather'], 0),
          fillBlank(T('I will ___ the report by Friday.', 'Я ___ отчёт к пятнице.', 'Men hisobotni juma kunigacha ___.'), ['send', 'sent', 'sending'], 'send'),
          orderWords(T('Arrange: / meeting / The / is / at / ten / .', 'Составь: / meeting / The / is / at / ten / .', 'Tuz: / meeting / The / is / at / ten / .'), ['The', 'meeting', 'is', 'at', 'ten', '.'], ['The', 'meeting', 'is', 'at', 'ten', '.']),
        ],
      },
      {
        slug: 'b1-job-interview',
        order: 3,
        title: ['Job Interviews', 'Собеседования', 'Intervyular'],
        exercises: [
          mcq(T('A good answer to "Tell me about yourself" is:', 'Хороший ответ на «Расскажи о себе»:', '«O‘zingiz haqingizda gapirib bering»ga yaxshi javob:'), ['I have five years of experience.', 'I like pizza.', 'It is Tuesday.'], 0),
          fillBlank(T('I am ___ for this position.', 'Я ___ на эту должность.', 'Men bu lavozimga ___.'), ['applying', 'apply', 'applied'], 'applying'),
          trueFalse(T('In an interview you should speak clearly and politely.', 'На собеседовании нужно говорить чётко и вежливо.', 'Intervyuda aniq va xushmuomala gapirish kerak.'), true),
        ],
      },
    ],
  },
  {
    slug: 'b1-opinions',
    order: 3,
    title: ['Opinions & Discussion', 'Мнения и дискуссия', 'Fikrlar va munozara'],
    desc: [
      'Expressing opinions, agreeing, disagreeing and discussing advantages.',
      'Выражение мнений, согласие, несогласие и обсуждение плюсов и минусов.',
      'Fikr bildirish, rozi va rozilik, afzalliklar va kamchiliklarni muhokama qilish.',
    ],
    lessons: [
      {
        slug: 'b1-opinions',
        order: 1,
        title: ['Expressing Opinions', 'Выражение мнений', 'Fikr bildirish'],
        exercises: [
          mcq(T('Which sentence gives an opinion?', 'Какое предложение выражает мнение?', 'Qaysi gap fikr bildiradi?'), ['I think online learning is convenient.', 'The meeting is at five.', 'She has a red car.'], 0),
          fillBlank(T('___ my opinion, this plan is good.', '___ моему мнению, этот план хорош.', '___ fikrimcha, bu reja yaxshi.'), ['In', 'On', 'At'], 'In'),
          trueFalse(T('"In my view" is a phrase for giving an opinion.', '«In my view» — фраза для выражения мнения.', '«In my view» fikr bildirish iborasi.'), true),
        ],
      },
      {
        slug: 'b1-agree-disagree',
        order: 2,
        title: ['Agreeing & Disagreeing', 'Согласие и несогласие', 'Rozilik va rozilik emasligi'],
        exercises: [
          mcq(T('A polite way to disagree:', 'Вежливый способ не согласиться:', 'Rozilik bildirmaslikning xushmuomala usuli:'), ['I see your point, but I disagree.', 'You are stupid.', 'Whatever.'], 0),
          fillBlank(T('I ___ with you on this.', 'Я ___ с тобой в этом.', 'Bu masalada ___.'), ['agree', 'agreeing', 'agreement'], 'agree'),
          orderWords(T('Arrange: / I / think / so / .', 'Составь: / I / think / so / .', 'Tuz: / I / think / so / .'), ['I', 'think', 'so', '.'], ['I', 'think', 'so', '.']),
        ],
      },
      {
        slug: 'b1-advantages',
        order: 3,
        title: ['Advantages & Disadvantages', 'Плюсы и минусы', 'Afzalliklar va kamchiliklar'],
        exercises: [
          mcq(T('One advantage of cities is ___.', 'Один плюс городов — ___.', 'Shaharlardan bir afzalligi — ___.'), ['more jobs', 'more silence', 'less people'], 0),
          fillBlank(T('A disadvantage of cars is ___.', 'Минус машин — ___.', 'Mashinalarning kamchiligi — ___.'), ['traffic', 'speed', 'freedom'], 'traffic'),
          trueFalse(T('"On the one hand… on the other hand" compares two sides.', '«On the one hand… on the other hand» сравнивает две стороны.', '«On the one hand… on the other hand» ikki tomonni solishtiradi.'), true),
        ],
      },
    ],
  },
];

const B2_WORLDS: WorldSpec[] = [
  {
    slug: 'b2-academic',
    order: 2,
    title: ['Academic English', 'Академический английский', 'Akademik ingliz tili'],
    desc: [
      'Essay structure, paraphrasing, data description and critical reading.',
      'Структура эссе, перефразирование, описание данных и критическое чтение.',
      'Insho tuzilishi, qayta ifodalash, ma’lumotlarni tasvirlash va tanqidiy o‘qish.',
    ],
    lessons: [
      {
        slug: 'b2-essay-structure',
        order: 1,
        title: ['Essay Structure', 'Структура эссе', 'Insho tuzilishi'],
        exercises: [
          mcq(T('A strong essay starts with ___.', 'Сильное эссе начинается с ___.', 'Kuchli insho ___ bilan boshlanadi.'), ['a clear thesis', 'a long quote', 'a joke'], 0),
          fillBlank(T('Each paragraph should have a topic ___.', 'В каждом абзаце должна быть главная ___.', 'Har bir paragrafada asosiy ___ bo‘lishi kerak.'), ['sentence', 'letter', 'number'], 'sentence'),
          trueFalse(T('Paraphrasing means copying the original text word by word.', 'Перефразирование — это копирование текста слово в слово.', 'Qayta ifodalash matnni so‘zma-so‘z nusxalash demak.'), false),
        ],
      },
      {
        slug: 'b2-paraphrasing',
        order: 2,
        title: ['Paraphrasing & Summarizing', 'Перефразирование и суммаризация', 'Qayta ifodalash va umumlashtirish'],
        exercises: [
          mcq(T('A good paraphrase ___.', 'Хороший пересказ ___.', 'Yaxshi qayta ifodalash ___.'), ['keeps the meaning with new words', 'copies everything', 'changes the meaning'], 0),
          fillBlank(T('In short, the author argues that ___.', 'Коротко: автор утверждает, что ___.', 'Qisqacha: muallif shuni da’vo qiladi: ___.'), ['technology changes society', 'cats are cute', 'water is wet'], 'technology changes society'),
          orderWords(T('Arrange: / summary / Write / a / of / the / text / .', 'Составь: / summary / Write / a / of / the / text / .', 'Tuz: / summary / Write / a / of / the / text / .'), ['Write', 'a', 'summary', 'of', 'the', 'text', '.'], ['Write', 'a', 'summary', 'of', 'the', 'text', '.']),
        ],
      },
      {
        slug: 'b2-describing-data',
        order: 3,
        title: ['Describing Data', 'Описание данных', 'Ma’lumotlarni tasvirlash'],
        exercises: [
          mcq(T('The graph shows a clear ___.', 'График показывает явный ___.', 'Grafik aniq ___ ko‘rsatadi.'), ['increase', 'decrease of nothing', 'blue color'], 0),
          fillBlank(T('Sales ___ sharply in 2020.', 'Продажи ___ резко в 2020.', 'Savdo 2020-yilda keskin ___.'), ['rose', 'rosee', 'rosing'], 'rose'),
          trueFalse(T('"The data suggests" is a cautious academic phrase.', '«The data suggests» — осторожная академическая фраза.', '«The data suggests» ehtiyotkor akademik ibora.'), true),
        ],
      },
    ],
  },
  {
    slug: 'b2-business',
    order: 3,
    title: ['Business & Negotiation', 'Бизнес и переговоры', 'Biznes va muzokaralar'],
    desc: [
      'Negotiating, presenting, professional emails and meetings.',
      'Переговоры, презентации, деловые письма и встречи.',
      'Muzokaralar, taqdimotlar, ish xatlari va yig‘ilishlar.',
    ],
    lessons: [
      {
        slug: 'b2-negotiation',
        order: 1,
        title: ['Negotiating', 'Переговоры', 'Muzokaralar'],
        exercises: [
          mcq(T('A diplomatic offer: "We could ___ the price."', 'Дипломатичное предложение: «Мы могли бы ___ цену»', 'Diplomatik taklif: «Biz narxni ___ olsak»'), ['reduce', 'reducee', 'reducing'], 0),
          fillBlank(T('Let\'s meet in the ___ and discuss.', 'Давай встретимся в ___ и обсудим.', '___ uchrashib muhokama qilaylik.'), ['middle', 'middlee', 'middlish'], 'middle'),
          trueFalse(T('In negotiation, listening is as important as speaking.', 'В переговорах слушать так же важно, как говорить.', 'Muzokarada tinglash gapirish kabi muhim.'), true),
        ],
      },
      {
        slug: 'b2-presentations',
        order: 2,
        title: ['Presentations', 'Презентации', 'Taqdimotlar'],
        exercises: [
          mcq(T('Start a presentation with ___.', 'Начни презентацию с ___.', 'Taqdimotni ___ bilan boshlang.'), ['a clear introduction', 'a long silence', 'a private joke'], 0),
          fillBlank(T('The main ___ of my talk is costs.', 'Главная ___ моего выступления — расходы.', 'Mening nutqumning asosiy ___ — xarajatlar.'), ['point', 'pointing', 'pointed'], 'point'),
          orderWords(T('Arrange: / any / Do / questions / have / you / ?', 'Составь: / any / Do / questions / have / you / ?', '/ any / Do / questions / have / you / ? ni tuz'), ['Do', 'you', 'have', 'any', 'questions', '?'], ['Do', 'you', 'have', 'any', 'questions', '?']),
        ],
      },
      {
        slug: 'b2-business-email',
        order: 3,
        title: ['Business Emails', 'Деловые письма', 'Ish xatlari'],
        exercises: [
          mcq(T('A formal email usually starts with ___.', 'Формальное письмо обычно начинается с ___.', 'Rasmiy xat odatda ___ bilan boshlanadi.'), ['Dear Mr/Ms…', 'Hey!!', 'To whom it may concern never'], 0),
          fillBlank(T('I am writing to ___ about the contract.', 'Я пишу, чтобы ___ по контракту.', 'Men shartnoma bo‘yicha ___ uchun yozyapman.'), ['inquire', 'inquiry', 'inquired'], 'inquire'),
          trueFalse(T('In business English, "ASAP" means as soon as possible.', 'В деловом английском «ASAP» значит как можно скорее.', 'Biznes inglizchasida «ASAP» imkon qadar tez degani.'), true),
        ],
      },
    ],
  },
];

const C1_WORLDS: WorldSpec[] = [
  {
    slug: 'c1-ielts-prep',
    order: 2,
    title: ['IELTS Preparation', 'Подготовка к IELTS', 'IELTS tayyorlovi'],
    desc: [
      'Exam-style practice for reading, writing and speaking. Preparation activities — not official IELTS exams or scores.',
      'Практика в формате IELTS для чтения, письма и говорения. Подготовительные задания — не официальные экзамены IELTS и не баллы.',
      'O‘qish, yozish va gapirish uchun IELTS formatidagi mashqlar. Tayyorlov mashg‘ulotlari — rasmiy IELTS imtihoni yoki ball emas.',
    ],
    lessons: [
      {
        slug: 'c1-reading-strategies',
        order: 1,
        title: ['Reading Strategies', 'Стратегии чтения', 'O‘qish strategiyalari'],
        exercises: [
          mcq(T('Skimming means reading quickly to get the ___.', 'Skimming — это быстрое чтение ради ___.', 'Skimming — umumiy ma’no uchun tez o‘qish.'), ['main idea', 'every word', 'the footnotes'], 0),
          fillBlank(T('Scanning means searching for ___ information.', 'Scanning — поиск ___ информации.', 'Scanning — ___ ma’lumotni qidirish.'), ['specific', 'specifical', 'specifically'], 'specific'),
          trueFalse(T('In IELTS reading, you should read the questions before the text.', 'В IELTS чтении сначала читают вопросы, потом текст.', 'IELTS o‘qishda avval savollar, keyin matn o‘qiladi.'), true),
        ],
      },
      {
        slug: 'c1-writing-tasks',
        order: 2,
        title: ['Writing Task Practice', 'Практика письменных заданий', 'Yozish topshiriqlari amaliyoti'],
        exercises: [
          mcq(T('Task 1 asks you to ___.', 'Task 1 просит вас ___.', 'Task 1 sizdan ___ so‘raydi.'), ['describe data in a chart', 'write a story', 'answer yes/no'], 0),
          fillBlank(T('Task 2 requires an essay of at least ___ words.', 'Task 2 требует эссе минимум на ___ слов.', 'Task 2 kamida ___ so‘zli insho talab qiladi.'), ['250', '25', '2500'], '250'),
          trueFalse(T('Paraphrasing the question in your introduction is a good strategy.', 'Перефразировать вопрос во введении — хорошая стратегия.', 'Kirishda savolni qayta ifodalash yaxshi strategiya.'), true),
        ],
      },
      {
        slug: 'c1-speaking-parts',
        order: 3,
        title: ['Speaking Part Practice', 'Практика устной части', 'Gapirish qismi amaliyoti'],
        exercises: [
          mcq(T('Part 2 is a ___.', 'Part 2 — это ___.', 'Part 2 — ___.'), ['long turn on a topic card', 'yes/no questions', 'group discussion'], 0),
          fillBlank(T('In Part 3 you discuss ___ topics.', 'В Part 3 обсуждают ___ темы.', 'Part 3 da ___ mavzular muhokama qilinadi.'), ['abstract', 'abstracted', 'abstracting'], 'abstract'),
          orderWords(T('Arrange: / speak / fluently / Try / and / clearly / .', 'Составь: / speak / fluently / Try / and / clearly / .', 'Tuz: / speak / fluently / Try / and / clearly / .'), ['Try', 'to', 'speak', 'fluently', 'and', 'clearly', '.'], ['Try', 'to', 'speak', 'fluently', 'and', 'clearly', '.']),
        ],
      },
    ],
  },
];

const C2_WORLDS: WorldSpec[] = [
  {
    slug: 'c2-mastery',
    order: 2,
    title: ['Language Mastery', 'Владение языком', 'Tilni egallash'],
    desc: [
      'Register, rhetoric, implied meaning and sophisticated expression.',
      'Регистр, риторика, скрытый смысл и сложные формы выражения.',
      'Registr, ritorika, yashirin ma’no va murakkab ifoda uslublari.',
    ],
    lessons: [
      {
        slug: 'c2-register',
        order: 1,
        title: ['Register & Style', 'Регистр и стиль', 'Registr va uslub'],
        exercises: [
          mcq(T('"Kindly refrain from smoking" is ___ register.', '«Kindly refrain from smoking» — ___ регистр.', '«Kindly refrain from smoking» ___ registr.'), ['formal', 'informal', 'slang'], 0),
          fillBlank(T('With close friends you can be more ___.', 'С близкими друзьями можно быть более ___.', 'Yaqin do‘stlar bilan ___ bo‘lish mumkin.'), ['casual', 'casually', 'casuality'], 'casual'),
          trueFalse(T('The same idea can be expressed differently depending on the audience.', 'Одну идею можно выразить по-разному в зависимости от аудитории.', 'Bir fikrni auditoriyaga qarab turlicha ifodalash mumkin.'), true),
        ],
      },
      {
        slug: 'c2-rhetoric',
        order: 2,
        title: ['Rhetoric & Implied Meaning', 'Риторика и скрытый смысл', 'Ritorika va yashirin ma’no'],
        exercises: [
          mcq(T('"It\'s a bit cold in here, isn\'t it?" is likely a ___.', '«It\'s a bit cold in here, isn\'t it?» — вероятно, ___.', '«It\'s a bit cold in here, isn\'t it?» ehtimol ___.'), ['hint to close the window', 'weather report', 'compliment'], 0),
          fillBlank(T('The author\'s tone is ___ throughout the essay.', 'Тон автора ___ на протяжении эссе.', 'Muallif ohangi insho davomida ___.'), ['consistent', 'consistently', 'consistency'], 'consistent'),
          orderWords(T('Arrange: / argument / The / persuasive / is / .', 'Составь: / argument / The / persuasive / is / .', 'Tuz: / argument / The / persuasive / is / .'), ['The', 'argument', 'is', 'persuasive', '.'], ['The', 'argument', 'is', 'persuasive', '.']),
        ],
      },
      {
        slug: 'c2-professional',
        order: 3,
        title: ['Professional Communication', 'Профессиональное общение', 'Professional muloqot'],
        exercises: [
          mcq(T('A diplomatic way to disagree in a meeting:', 'Дипломатичный способ не согласиться на встрече:', 'Yig‘ilishda rozilik bildirmaslikning diplomatik usuli:'), ['I see it differently; may I explain?', 'That is wrong, obviously.', 'Whatever you say.'], 0),
          fillBlank(T('We need to ___ our proposal before Friday.', 'Нам нужно ___ наше предложение до пятницы.', 'Jumagacha taklifimizni ___ kerak.'), ['finalize', 'final', 'finality'], 'finalize'),
          trueFalse(T('Precision in word choice matters more at C2 than at lower levels.', 'Точность в выборе слов важнее на C2, чем на младших уровнях.', 'C2 da so‘z tanlash aniqligi pastroq darajalarga qaraganda muhimroq.'), true),
        ],
      },
    ],
  },
];

// ---------- course assembly ----------

const COURSE_META: Record<string, { order: number; title: [string, string, string]; desc: [string, string, string] }> = {
  A2: {
    order: 2,
    title: ['English A2 — Elementary', 'Английский A2 — Elementary', 'Ingliz A2 — Elementary'],
    desc: ['Elementary English: past and future forms, comparisons, modals, travel and practical communication.', 'Элементарный английский: прошедшее и будущее, сравнения, модальные глаголы, путешествия и практическое общение.', 'Elementar ingliz tili: o‘tgan va kelajak zamonlar, solishtirish, modal fe’llar, sayohat va amaliy muloqot.'],
  },
  B1: {
    order: 3,
    title: ['English B1 — Intermediate', 'Английский B1 — Intermediate', 'Ingliz B1 — Intermediate'],
    desc: ['Intermediate English: perfect tenses, conditionals, passive, reported speech, opinions and work English.', 'Средний английский: перфектные времена, условные, пассив, косвенная речь, мнения и деловой английский.', 'O‘rta daraja ingliz tili: perfekt zamonlar, shartli gaplar, majhul nisbat, ko‘chirma nutq, fikrlar va ish tili.'],
  },
  B2: {
    order: 4,
    title: ['English B2 — Upper Intermediate', 'Английский B2 — Upper Intermediate', 'Ingliz B2 — Upper Intermediate'],
    desc: ['Upper-intermediate English: advanced grammar, academic writing, business communication and complex topics.', 'Upper-intermediate английский: продвинутая грамматика, академическое письмо, деловое общение и сложные темы.', 'Yuqori-o‘rta daraja: murakkab grammatika, akademik yozuv, biznes muloqoti va qiyin mavzular.'],
  },
  C1: {
    order: 5,
    title: ['English C1 — Advanced', 'Английский C1 — Advanced', 'Ingliz C1 — Advanced'],
    desc: ['Advanced English: inversion, clefts, hedging, academic and professional mastery, IELTS preparation.', 'Продвинутый английский: инверсия, cleft-конструкции, хеджирование, академическое и профессиональное мастерство, подготовка к IELTS.', 'Ilg‘or daraja: inversion, cleft konstruksiyalar, yumshoq ifodalar, akademik va professional mahorat, IELTS tayyorlovi.'],
  },
  C2: {
    order: 6,
    title: ['English C2 — Proficiency', 'Английский C2 — Proficiency', 'Ingliz C2 — Proficiency'],
    desc: ['Proficiency English: subtle distinctions, rhetoric, register, implied meaning and sophisticated expression.', 'Английский C2 — Proficiency: тонкие различия, риторика, регистр, скрытый смысл и сложные формы выражения.', 'C2 darajasi: nozik farqlar, ritorika, registr, yashirin ma’no va murakkab ifodalar.'],
  },
};

const LEVEL_WORLDS: Record<string, WorldSpec[]> = {
  A2: A2_WORLDS,
  B1: B1_WORLDS,
  B2: B2_WORLDS,
  C1: C1_WORLDS,
  C2: C2_WORLDS,
};

/** Levels with a complete, published curriculum. A2–C2 content is kept in the
 *  repo/DB as DRAFT so it can be published once it reaches production quality. */
export const PUBLISHED_COURSE_LEVELS = new Set(['A0', 'A1']);

export const EXTRA_COURSES: CourseSpec[] = (['A2', 'B1', 'B2', 'C1', 'C2'] as const).map((level) => {
  const meta = COURSE_META[level];
  const thematic = LEVEL_WORLDS[level];
  // renumber thematic worlds to follow the grammar studio
  const worlds = thematic.map((w, i) => ({ ...w, order: i + 2 }));
  return {
    slug: `english-${level.toLowerCase()}`,
    level,
    order: meta.order,
    title: meta.title,
    desc: meta.desc,
    status: PUBLISHED_COURSE_LEVELS.has(level) ? 'PUBLISHED' : 'DRAFT',
    worlds: [grammarWorld(level, 1), ...worlds],
  };
});


// ---------- A0/A1 grammar studio (appended to the legacy course) ----------
// Focused lessons generated from the extended A1 GrammarTopic set —
// topics not already covered by the thematic worlds above.

const A1_STUDIO_1 = [
  'object-pronouns',
  'contractions',
  'possessives',
  'some-any',
  'much-many',
  'demonstratives',
];
const A1_STUDIO_2 = [
  'going-to',
  'should',
  'comparatives-superlatives',
  'imperatives',
  'conjunctions',
];

const studioLesson = (slug: string, order: number): LessonSpec => {
  const g = GRAMMAR.find((x) => x.slug === slug);
  if (!g) throw new Error(`grammar topic missing: ${slug}`);
  return grammarLesson(g, order);
};

export const A0A1_EXTRA_WORLDS: WorldSpec[] = [
  {
    slug: 'a1-grammar-core',
    order: 7,
    title: ['A1 Grammar Studio I', 'Грамматика A1 I', 'A1 grammatika studiyasi I'],
    desc: [
      'Core A1 grammar: pronouns, contractions, possession, quantity words and demonstratives.',
      'Основная грамматика A1: местоимения, сокращения, принадлежность, количество и указательные слова.',
      'Asosiy A1 grammatika: olmoshlar, qisqartmalar, egalik, miqdor so‘zlari va ko‘rsatish olmoshlari.',
    ],
    lessons: A1_STUDIO_1.map((s, i) => studioLesson(s, i + 1)),
  },
  {
    slug: 'a1-grammar-extended',
    order: 8,
    title: ['A1 Grammar Studio II', 'Грамматика A1 II', 'A1 grammatika studiyasi II'],
    desc: [
      'Extended A1 grammar: future plans, advice, comparisons, commands and connectors.',
      'Расширенная грамматика A1: планы, советы, сравнения, команды и связки.',
      'Kengaytirilgan A1 grammatika: rejalar, maslahatlar, taqqoslash, buyruqlar va bog‘lovchilar.',
    ],
    lessons: A1_STUDIO_2.map((s, i) => studioLesson(s, i + 1)),
  },
];
