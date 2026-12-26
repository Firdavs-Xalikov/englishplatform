// Grammar topics: explanations in en/ru/uz with formula, examples, common mistakes.
export interface GrammarSeed {
  slug: string;
  order: number;
  level: string;
  translations: {
    lang: string;
    title: string;
    explanation: string;
    formula?: string;
    examples: { en: string; translation: string }[];
    commonMistakes: { wrong: string; right: string; explanation: string }[];
    summary: string;
  }[];
}

export const GRAMMAR: GrammarSeed[] = [
  {
    slug: 'verb-to-be',
    order: 1,
    level: 'A0',
    translations: [
      {
        lang: 'en',
        title: 'Verb "to be" (am / is / are)',
        explanation:
          '"To be" is the most important verb. We say am with I, is with he/she/it, and are with you/we/they. Use it to say who someone is and how someone feels.',
        formula: 'I → am | he/she/it → is | you/we/they → are',
        examples: [
          { en: 'I am happy.', translation: 'Я счастлив.' },
          { en: 'She is a student.', translation: 'Она студентка.' },
          { en: 'They are friends.', translation: 'Они друзья.' },
          { en: 'It is a cat.', translation: 'Это кошка.' },
        ],
        commonMistakes: [
          { wrong: 'She are a teacher.', right: 'She is a teacher.', explanation: 'Use "is" with she.' },
          { wrong: 'I is happy.', right: 'I am happy.', explanation: 'Use "am" with I.' },
          { wrong: 'They is friends.', right: 'They are friends.', explanation: 'Use "are" with they.' },
        ],
        summary: 'am → I, is → he/she/it, are → you/we/they',
      },
      {
        lang: 'ru',
        title: 'Глагол "to be" (am / is / are)',
        explanation:
          '"To be" — самый важный глагол. С I говорим am, с he/she/it — is, с you/we/they — are. Он нужен, чтобы сказать, кто человек и какой он.',
        formula: 'I → am | he/she/it → is | you/we/they → are',
        examples: [
          { en: 'I am happy.', translation: 'Я счастлив.' },
          { en: 'She is a student.', translation: 'Она студентка.' },
          { en: 'They are friends.', translation: 'Они друзья.' },
        ],
        commonMistakes: [
          { wrong: 'She are a teacher.', right: 'She is a teacher.', explanation: 'С she используем is.' },
          { wrong: 'I is happy.', right: 'I am happy.', explanation: 'С I используем am.' },
        ],
        summary: 'am → I, is → he/she/it, are → you/we/they',
      },
      {
        lang: 'uz',
        title: '"To be" feili (am / is / are)',
        explanation:
          '"To be" eng muhim feil. I bilan am, he/she/it bilan is, you/we/they bilan are deymiz. U kimdir ekanini va qanday ekanini aytish uchun kerak.',
        formula: 'I → am | he/she/it → is | you/we/they → are',
        examples: [
          { en: 'I am happy.', translation: 'Men baxtliman.' },
          { en: 'She is a student.', translation: 'U o‘quvchi.' },
          { en: 'They are friends.', translation: 'Ular do‘stlar.' },
        ],
        commonMistakes: [
          { wrong: 'She are a teacher.', right: 'She is a teacher.', explanation: 'she bilan is ishlatiladi.' },
          { wrong: 'I is happy.', right: 'I am happy.', explanation: 'I bilan am ishlatiladi.' },
        ],
        summary: 'am → I, is → he/she/it, are → you/we/they',
      },
    ],
  },
  {
    slug: 'subject-pronouns',
    order: 2,
    level: 'A0',
    translations: [
      {
        lang: 'en',
        title: 'Subject pronouns (I, you, he, she...)',
        explanation:
          'Pronouns replace names. I = speaker, you = listener, he = one man/boy, she = one woman/girl, it = thing or animal, we = group including me, they = other people/things.',
        formula: 'I, you, he, she, it, we, they',
        examples: [
          { en: 'I am a student.', translation: 'Я студент.' },
          { en: 'He is my friend.', translation: 'Он мой друг.' },
          { en: 'We are a team.', translation: 'Мы — команда.' },
        ],
        commonMistakes: [
          { wrong: 'Me am happy.', right: 'I am happy.', explanation: 'Use "I" as the subject.' },
          { wrong: 'She is happy. He are tall.', right: 'He is tall.', explanation: 'Use is with he.' },
        ],
        summary: 'I / you / he / she / it / we / they',
      },
      {
        lang: 'ru',
        title: 'Личные местоимения',
        explanation:
          'Местоимения заменяют имена: I — говорящий, you — собеседник, he — один мужчина/мальчик, she — одна женщина/девочка, it — вещь или животное, we — группа с говорящим, they — другие люди или вещи.',
        formula: 'I, you, he, she, it, we, they',
        examples: [
          { en: 'I am a student.', translation: 'Я студент.' },
          { en: 'He is my friend.', translation: 'Он мой друг.' },
          { en: 'We are a team.', translation: 'Мы — команда.' },
        ],
        commonMistakes: [
          { wrong: 'Me am happy.', right: 'I am happy.', explanation: 'В начале предложения используем I.' },
        ],
        summary: 'I / you / he / she / it / we / they',
      },
      {
        lang: 'uz',
        title: 'Shaxs olmoshlar (I, you, he, she...)',
        explanation:
          'Olmoshlar ism o‘rniga ishlatiladi: I — gapiruvchi, you — tinglovchi, he — bitta erkak/o‘g‘il bola, she — bitta ayol/qiz, it — narsa yoki hayvon, we — men bilan guruh, they — boshqa odamlar/narsalar.',
        formula: 'I, you, he, she, it, we, they',
        examples: [
          { en: 'I am a student.', translation: 'Men o‘quvchiman.' },
          { en: 'He is my friend.', translation: 'U mening do‘stim.' },
          { en: 'We are a team.', translation: 'Biz jamoamiz.' },
        ],
        commonMistakes: [
          { wrong: 'Me am happy.', right: 'I am happy.', explanation: 'Gap boshida I ishlating.' },
        ],
        summary: 'I / you / he / she / it / we / they',
      },
    ],
  },
  {
    slug: 'articles',
    order: 3,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Articles: a, an, the',
        explanation:
          'Use "a" before words starting with a consonant sound and "an" before a vowel sound (a, e, i, o, u) when you mention something for the first time. Use "the" when both people know which thing we mean.',
        formula: 'a + consonant | an + vowel | the = specific thing',
        examples: [
          { en: 'I see a cat.', translation: 'Я вижу кошку.' },
          { en: 'She is an engineer.', translation: 'Она инженер.' },
          { en: 'The sun is big.', translation: 'Солнце большое.' },
          { en: 'Open the door, please.', translation: 'Открой дверь, пожалуйста.' },
        ],
        commonMistakes: [
          { wrong: 'I am a engineer.', right: 'I am an engineer.', explanation: 'Use "an" before a vowel sound.' },
          { wrong: 'She has a apple.', right: 'She has an apple.', explanation: 'Apple starts with a vowel sound.' },
        ],
        summary: 'a/an = one thing, first time; the = specific thing',
      },
      {
        lang: 'ru',
        title: 'Артикли: a, an, the',
        explanation:
          '"A" ставим перед словами с согласного звука, "an" — перед гласного (a, e, i, o, u), когда упоминаем что-то впервые. "The" — когда оба знают, о какой именно вещи речь.',
        formula: 'a + согласный | an + гласный | the = конкретная вещь',
        examples: [
          { en: 'I see a cat.', translation: 'Я вижу кошку.' },
          { en: 'She is an engineer.', translation: 'Она инженер.' },
          { en: 'The sun is big.', translation: 'Солнце большое.' },
        ],
        commonMistakes: [
          { wrong: 'I am a engineer.', right: 'I am an engineer.', explanation: 'Перед гласного звука — an.' },
        ],
        summary: 'a/an = одна вещь впервые; the = конкретная вещь',
      },
      {
        lang: 'uz',
        title: 'Artikllar: a, an, the',
        explanation:
          'Birinchi marta biror narsani aytganda undosh tovush oldidan "a", unli tovush (a, e, i, o, u) oldidan "an" qo‘llaniladi. "The" ikkala tomon qaysi narsa ekanini bilganda ishlatiladi.',
        formula: 'a + undosh | an + unli | the = aniq narsa',
        examples: [
          { en: 'I see a cat.', translation: 'Men mushuk ko‘ryapman.' },
          { en: 'She is an engineer.', translation: 'U muhandis.' },
          { en: 'The sun is big.', translation: 'Quyosh katta.' },
        ],
        commonMistakes: [
          { wrong: 'I am a engineer.', right: 'I am an engineer.', explanation: 'Unli tovush oldidan an ishlating.' },
        ],
        summary: 'a/an = birinchi marta; the = aniq narsa',
      },
    ],
  },
  {
    slug: 'plural-nouns',
    order: 4,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Plural nouns',
        explanation:
          'Most nouns add -s to become plural: cat → cats, book → books. Nouns ending in -s, -sh, -ch, -x add -es: bus → buses, watch → watches. Some nouns are irregular: child → children, person → people, mouse → mice.',
        formula: 'cat → cats | bus → buses | child → children',
        examples: [
          { en: 'I have two cats.', translation: 'У меня две кошки.' },
          { en: 'The books are on the table.', translation: 'Книги на столе.' },
          { en: 'We have three children.', translation: 'У нас трое детей.' },
        ],
        commonMistakes: [
          { wrong: 'I have two cat.', right: 'I have two cats.', explanation: 'After numbers use plural nouns.' },
          { wrong: 'Three childs.', right: 'Three children.', explanation: 'Child has an irregular plural.' },
        ],
        summary: 'Most +s; -s/-sh/-ch/-x → +es; some are irregular',
      },
      {
        lang: 'ru',
        title: 'Множественное число',
        explanation:
          'Большинство существительных добавляют -s: cat → cats. Слова на -s, -sh, -ch, -x добавляют -es: bus → buses. Некоторые неправильные: child → children, person → people.',
        formula: 'cat → cats | bus → buses | child → children',
        examples: [
          { en: 'I have two cats.', translation: 'У меня две кошки.' },
          { en: 'We have three children.', translation: 'У нас трое детей.' },
        ],
        commonMistakes: [
          { wrong: 'I have two cat.', right: 'I have two cats.', explanation: 'После чисел нужно множественное число.' },
        ],
        summary: 'Обычно +s; после -s/-sh/-ch/-x +es; есть исключения',
      },
      {
        lang: 'uz',
        title: 'Ko‘plik shakl',
        explanation:
          'Ko‘pchilik otlar -s qo‘shib ko‘plik bo‘ladi: cat → cats. -s, -sh, -ch, -x bilan tugaydigan otlarga -es qo‘shiladi: bus → buses. Ba‘zilari tartibsiz: child → children, person → people.',
        formula: 'cat → cats | bus → buses | child → children',
        examples: [
          { en: 'I have two cats.', translation: 'Menda ikkita mushuk bor.' },
          { en: 'We have three children.', translation: 'Bizda uchta bola bor.' },
        ],
        commonMistakes: [
          { wrong: 'I have two cat.', right: 'I have two cats.', explanation: 'Sonlardan keyin ko‘plik ot ishlating.' },
        ],
        summary: 'Odatda +s; -s/-sh/-ch/-x dan keyin +es; istisnolar bor',
      },
    ],
  },
  {
    slug: 'have-has',
    order: 5,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Have / has',
        explanation:
          'Use "have" with I/you/we/they and "has" with he/she/it. Negative: haven\'t / hasn\'t. Question: Do/Does + subject + have?',
        formula: 'I/you/we/they → have | he/she/it → has',
        examples: [
          { en: 'I have a dog.', translation: 'У меня собака.' },
          { en: 'She has two brothers.', translation: 'У неё два брата.' },
          { en: 'They have a big house.', translation: 'У них большой дом.' },
        ],
        commonMistakes: [
          { wrong: 'She have a cat.', right: 'She has a cat.', explanation: 'Use has with she.' },
          { wrong: 'He don\'t have time.', right: 'He doesn\'t have time.', explanation: 'With he/she/it use doesn\'t.' },
        ],
        summary: 'have → I/you/we/they; has → he/she/it',
      },
      {
        lang: 'ru',
        title: 'Have / has',
        explanation:
          'Have используем с I/you/we/they, has — с he/she/it. Отрицание: haven\'t / hasn\'t. Вопрос: Do/Does + подлежащее + have?',
        formula: 'I/you/we/they → have | he/she/it → has',
        examples: [
          { en: 'I have a dog.', translation: 'У меня собака.' },
          { en: 'She has two brothers.', translation: 'У неё два брата.' },
        ],
        commonMistakes: [
          { wrong: 'She have a cat.', right: 'She has a cat.', explanation: 'С she используем has.' },
        ],
        summary: 'have → I/you/we/they; has → he/she/it',
      },
      {
        lang: 'uz',
        title: 'Have / has',
        explanation:
          'I/you/we/they bilan have, he/she/it bilan has ishlatiladi. Inkori: haven\'t / hasn\'t. Savol: Do/Does + ega + have?',
        formula: 'I/you/we/they → have | he/she/it → has',
        examples: [
          { en: 'I have a dog.', translation: 'Menda it bor.' },
          { en: 'She has two brothers.', translation: 'Unda ikki aka bor.' },
        ],
        commonMistakes: [
          { wrong: 'She have a cat.', right: 'She has a cat.', explanation: 'she bilan has ishlating.' },
        ],
        summary: 'have → I/you/we/they; has → he/she/it',
      },
    ],
  },
  {
    slug: 'present-simple',
    order: 6,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Present Simple',
        explanation:
          'Present Simple describes habits and facts. With he/she/it add -s or -es to the verb: play → plays, watch → watches. Negative: don\'t / doesn\'t + verb. Question: Do/Does + subject + verb?',
        formula: 'habit: I play | he plays | she doesn\'t play | Do you play?',
        examples: [
          { en: 'I play football every day.', translation: 'Я играю в футбол каждый день.' },
          { en: 'She works at a school.', translation: 'Она работает в школе.' },
          { en: 'He doesn\'t like coffee.', translation: 'Он не любит кофе.' },
          { en: 'Do you speak English?', translation: 'Ты говоришь по-английски?' },
        ],
        commonMistakes: [
          { wrong: 'She play tennis.', right: 'She plays tennis.', explanation: 'Add -s with he/she/it.' },
          { wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', explanation: 'With he/she/it use doesn\'t.' },
          { wrong: 'Does she plays?', right: 'Does she play?', explanation: 'After does use the base verb.' },
        ],
        summary: 'habits/facts; -s with he/she/it; don\'t/doesn\'t; Do/Does',
      },
      {
        lang: 'ru',
        title: 'Present Simple',
        explanation:
          'Present Simple описывает привычки и факты. С he/she/it добавляем -s или -es: play → plays. Отрицание: don\'t / doesn\'t + глагол. Вопрос: Do/Does + подлежащее + глагол?',
        formula: 'привычка: I play | he plays | she doesn\'t play | Do you play?',
        examples: [
          { en: 'I play football every day.', translation: 'Я играю в футбол каждый день.' },
          { en: 'He doesn\'t like coffee.', translation: 'Он не любит кофе.' },
          { en: 'Do you speak English?', translation: 'Ты говоришь по-английски?' },
        ],
        commonMistakes: [
          { wrong: 'She play tennis.', right: 'She plays tennis.', explanation: 'С he/she/it добавляем -s.' },
          { wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', explanation: 'С he/she/it — doesn\'t.' },
        ],
        summary: 'привычки/факты; -s с he/she/it; don\'t/doesn\'t; Do/Does',
      },
      {
        lang: 'uz',
        title: 'Present Simple',
        explanation:
          'Present Simple odatlar va faktlarni bildiradi. he/she/it bilan feilga -s yoki -es qo‘shiladi: play → plays. Inkori: don\'t / doesn\'t + feil. Savol: Do/Does + ega + feil?',
        formula: 'odat: I play | he plays | she doesn\'t play | Do you play?',
        examples: [
          { en: 'I play football every day.', translation: 'Men har kuni futbol o‘ynayman.' },
          { en: 'He doesn\'t like coffee.', translation: 'U qahvani yoqtirmaydi.' },
          { en: 'Do you speak English?', translation: 'Siz inglizcha gapirasizmi?' },
        ],
        commonMistakes: [
          { wrong: 'She play tennis.', right: 'She plays tennis.', explanation: 'he/she/it bilan -s qo‘shing.' },
          { wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', explanation: 'he/she/it bilan doesn\'t.' },
        ],
        summary: 'odat/fakt; he/she/it bilan -s; don\'t/doesn\'t; Do/Does',
      },
    ],
  },
  {
    slug: 'present-continuous',
    order: 7,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Present Continuous',
        explanation:
          'Present Continuous describes actions happening right now. Use am/is/are + verb-ing: I am reading, she is cooking. Negative: am not/isn\'t/aren\'t + verb-ing.',
        formula: 'am/is/are + verb-ing | now: I am reading',
        examples: [
          { en: 'I am reading a book now.', translation: 'Я сейчас читаю книгу.' },
          { en: 'She is cooking dinner.', translation: 'Она готовит ужин.' },
          { en: 'They aren\'t watching TV.', translation: 'Они не смотрят телевизор.' },
          { en: 'Are you listening?', translation: 'Ты слушаешь?' },
        ],
        commonMistakes: [
          { wrong: 'I reading a book.', right: 'I am reading a book.', explanation: 'Need am/is/are before verb-ing.' },
          { wrong: 'She is cook dinner.', right: 'She is cooking dinner.', explanation: 'Use verb-ing form.' },
        ],
        summary: 'now-actions: am/is/are + verb-ing',
      },
      {
        lang: 'ru',
        title: 'Present Continuous',
        explanation:
          'Present Continuous описывает действия, которые происходят прямо сейчас. Используем am/is/are + глагол-ing: I am reading, she is cooking.',
        formula: 'am/is/are + глагол-ing | сейчас: I am reading',
        examples: [
          { en: 'I am reading a book now.', translation: 'Я сейчас читаю книгу.' },
          { en: 'She is cooking dinner.', translation: 'Она готовит ужин.' },
        ],
        commonMistakes: [
          { wrong: 'I reading a book.', right: 'I am reading a book.', explanation: 'Нужны am/is/are перед глаголом-ing.' },
        ],
        summary: 'действия сейчас: am/is/are + глагол-ing',
      },
      {
        lang: 'uz',
        title: 'Present Continuous',
        explanation:
          'Present Continuous hozir bo‘layotgan harakatlarni bildiradi. am/is/are + fel-ing: I am reading, she is cooking.',
        formula: 'am/is/are + fel-ing | hozir: I am reading',
        examples: [
          { en: 'I am reading a book now.', translation: 'Men hozir kitob o‘qiyapman.' },
          { en: 'She is cooking dinner.', translation: 'U kechki ovqat tayyorlayapti.' },
        ],
        commonMistakes: [
          { wrong: 'I reading a book.', right: 'I am reading a book.', explanation: 'Feldan oldin am/is/are kerak.' },
        ],
        summary: 'hozirgi harakat: am/is/are + fel-ing',
      },
    ],
  },
  {
    slug: 'past-simple',
    order: 8,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Past Simple (basic)',
        explanation:
          'Past Simple describes finished actions. Regular verbs add -ed: play → played, watch → watched. Common irregular verbs: go → went, see → saw, eat → ate, have → had, do → did.',
        formula: 'yesterday: I played | she went | they ate',
        examples: [
          { en: 'I played football yesterday.', translation: 'Я играл в футбол вчера.' },
          { en: 'She went to school.', translation: 'Она пошла в школу.' },
          { en: 'We ate pizza last night.', translation: 'Мы ели пиццу вчера вечером.' },
        ],
        commonMistakes: [
          { wrong: 'I go yesterday.', right: 'I went yesterday.', explanation: 'Use past form for finished actions.' },
          { wrong: 'She eated dinner.', right: 'She ate dinner.', explanation: 'Eat is irregular: eat → ate.' },
        ],
        summary: 'finished actions; regular -ed; common irregulars: went, saw, ate, had, did',
      },
      {
        lang: 'ru',
        title: 'Past Simple (базовый)',
        explanation:
          'Past Simple описывает завершённые действия. Правильные глаголы добавляют -ed: play → played. Частые неправильные: go → went, see → saw, eat → ate.',
        formula: 'вчера: I played | she went | they ate',
        examples: [
          { en: 'I played football yesterday.', translation: 'Я играл в футбол вчера.' },
          { en: 'She went to school.', translation: 'Она пошла в школу.' },
        ],
        commonMistakes: [
          { wrong: 'I go yesterday.', right: 'I went yesterday.', explanation: 'Для завершённых действий нужна прошедшая форма.' },
        ],
        summary: 'завершённые действия; правильные -ed; частые неправильные',
      },
      {
        lang: 'uz',
        title: 'Past Simple (asosiy)',
        explanation:
          'Past Simple tugagan harakatlarni bildiradi. Oddiy feillar -ed qo‘shadi: play → played. Tez-tez uchraydigan tartibsiz feillar: go → went, see → saw, eat → ate.',
        formula: 'kecha: I played | she went | they ate',
        examples: [
          { en: 'I played football yesterday.', translation: 'Men kecha futbol o‘ynadim.' },
          { en: 'She went to school.', translation: 'U maktabga bordi.' },
        ],
        commonMistakes: [
          { wrong: 'I go yesterday.', right: 'I went yesterday.', explanation: 'Tugagan harakat uchun o‘tgan zamon kerak.' },
        ],
        summary: 'tugagan harakat; oddiy -ed; tez-tez tartibsiz feillar',
      },
    ],
  },
  {
    slug: 'can-cannot',
    order: 9,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Can / cannot',
        explanation:
          'Can shows ability or permission. It never changes: I can, she can, they can. Negative: cannot (can\'t). Question: Can + subject + verb?',
        formula: 'I can swim | she can\'t fly | Can you help?',
        examples: [
          { en: 'I can swim.', translation: 'Я умею плавать.' },
          { en: 'She can\'t fly.', translation: 'Она не умеет летать.' },
          { en: 'Can you help me?', translation: 'Ты можешь мне помочь?' },
        ],
        commonMistakes: [
          { wrong: 'She cans swim.', right: 'She can swim.', explanation: 'Can never changes.' },
          { wrong: 'I am can swim.', right: 'I can swim.', explanation: 'No am/is/are before can.' },
        ],
        summary: 'ability: can / can\'t / Can ...? — can never changes',
      },
      {
        lang: 'ru',
        title: 'Can / cannot',
        explanation:
          'Can показывает умение или разрешение. Он не меняется: I can, she can. Отрицание: cannot (can\'t). Вопрос: Can + подлежащее + глагол?',
        formula: 'I can swim | she can\'t fly | Can you help?',
        examples: [
          { en: 'I can swim.', translation: 'Я умею плавать.' },
          { en: 'Can you help me?', translation: 'Ты можешь мне помочь?' },
        ],
        commonMistakes: [
          { wrong: 'She cans swim.', right: 'She can swim.', explanation: 'Can не меняется.' },
        ],
        summary: 'умение: can / can\'t / Can ...?',
      },
      {
        lang: 'uz',
        title: 'Can / cannot',
        explanation:
          'Can qobiliyat yoki ruxsatni bildiradi. U o‘zgarmaydi: I can, she can. Inkori: cannot (can\'t). Savol: Can + ega + feil?',
        formula: 'I can swim | she can\'t fly | Can you help?',
        examples: [
          { en: 'I can swim.', translation: 'Men suza olaman.' },
          { en: 'Can you help me?', translation: 'Menga yordam bera olasizmi?' },
        ],
        commonMistakes: [
          { wrong: 'She cans swim.', right: 'She can swim.', explanation: 'Can o‘zgarmaydi.' },
        ],
        summary: 'qobiliyat: can / can\'t / Can ...?',
      },
    ],
  },
  {
    slug: 'there-is-are',
    order: 10,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'There is / There are',
        explanation:
          'Use "there is" with one thing and "there are" with many things. Negative: there isn\'t / there aren\'t. Question: Is there...? / Are there...?',
        formula: 'one → there is | many → there are',
        examples: [
          { en: 'There is a book on the table.', translation: 'На столе книга.' },
          { en: 'There are three cats in the garden.', translation: 'В саду три кошки.' },
          { en: 'Is there a park near here?', translation: 'Здесь рядом есть парк?' },
        ],
        commonMistakes: [
          { wrong: 'There is many books.', right: 'There are many books.', explanation: 'Use are with plural.' },
          { wrong: 'There have a cat.', right: 'There is a cat.', explanation: 'Use there is/are, not have.' },
        ],
        summary: 'one → there is; many → there are',
      },
      {
        lang: 'ru',
        title: 'There is / There are',
        explanation:
          'There is используем с одной вещью, there are — с многими. Отрицание: there isn\'t / there aren\'t. Вопрос: Is there...? / Are there...?',
        formula: 'одна → there is | много → there are',
        examples: [
          { en: 'There is a book on the table.', translation: 'На столе книга.' },
          { en: 'There are three cats in the garden.', translation: 'В саду три кошки.' },
        ],
        commonMistakes: [
          { wrong: 'There is many books.', right: 'There are many books.', explanation: 'Сo множественным — are.' },
        ],
        summary: 'одна → there is; много → there are',
      },
      {
        lang: 'uz',
        title: 'There is / There are',
        explanation:
          'Bitta narsa uchun there is, ko‘p narsa uchun there are ishlatiladi. Inkori: there isn\'t / there aren\'t. Savol: Is there...? / Are there...?',
        formula: 'bitta → there is | ko‘p → there are',
        examples: [
          { en: 'There is a book on the table.', translation: 'Stolda kitob bor.' },
          { en: 'There are three cats in the garden.', translation: 'Bog‘da uchta mushuk bor.' },
        ],
        commonMistakes: [
          { wrong: 'There is many books.', right: 'There are many books.', explanation: 'Ko‘plik bilan are ishlating.' },
        ],
        summary: 'bitta → there is; ko‘p → there are',
      },
    ],
  },
  {
    slug: 'prepositions-place',
    order: 11,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Prepositions of place (in, on, at, under...)',
        explanation:
          'In = inside, on = touching the surface, at = a point, under = below, next to = beside, between = in the middle of two, behind = at the back, in front of = before.',
        formula: 'in the box | on the table | under the chair | next to me',
        examples: [
          { en: 'The cat is on the table.', translation: 'Кошка на столе.' },
          { en: 'The book is in my bag.', translation: 'Книга в моей сумке.' },
          { en: 'She sits next to me.', translation: 'Она сидит рядом со мной.' },
        ],
        commonMistakes: [
          { wrong: 'The cat is in the table.', right: 'The cat is on the table.', explanation: 'On = touching the surface.' },
        ],
        summary: 'in/on/at/under/next to/between/behind/in front of',
      },
      {
        lang: 'ru',
        title: 'Предлоги места',
        explanation:
          'In = внутри, on = на поверхности, at = в точке, under = под, next to = рядом, between = между, behind = позади, in front of = перед.',
        formula: 'in the box | on the table | under the chair | next to me',
        examples: [
          { en: 'The cat is on the table.', translation: 'Кошка на столе.' },
          { en: 'She sits next to me.', translation: 'Она сидит рядом со мной.' },
        ],
        commonMistakes: [
          { wrong: 'The cat is in the table.', right: 'The cat is on the table.', explanation: 'On — на поверхности.' },
        ],
        summary: 'in/on/at/under/next to/between/behind/in front of',
      },
      {
        lang: 'uz',
        title: 'Joy predloglari',
        explanation:
          'In = ichida, on = yuzada, at = nuqtada, under = ostida, next to = yonida, between = orasida, behind = orqasida, in front of = oldida.',
        formula: 'in the box | on the table | under the chair | next to me',
        examples: [
          { en: 'The cat is on the table.', translation: 'Mushuk stol ustida.' },
          { en: 'She sits next to me.', translation: 'U yonimda o‘tiradi.' },
        ],
        commonMistakes: [
          { wrong: 'The cat is in the table.', right: 'The cat is on the table.', explanation: 'On — yuzada.' },
        ],
        summary: 'in/on/at/under/next to/between/behind/in front of',
      },
    ],
  },
  {
    slug: 'prepositions-time',
    order: 12,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Prepositions of time (in, on, at)',
        explanation:
          'At + clock time (at 7 o\'clock, at noon). On + days and dates (on Monday, on May 5). In + longer periods (in May, in 2024, in the morning).',
        formula: 'at 7 o\'clock | on Monday | in May',
        examples: [
          { en: 'I wake up at 7 o\'clock.', translation: 'Я встаю в 7 часов.' },
          { en: 'We meet on Friday.', translation: 'Мы встречаемся в пятницу.' },
          { en: 'My birthday is in May.', translation: 'Мой день рождения в мае.' },
        ],
        commonMistakes: [
          { wrong: 'I wake up in 7 o\'clock.', right: 'I wake up at 7 o\'clock.', explanation: 'Clock times take "at".' },
          { wrong: 'On the morning.', right: 'In the morning.', explanation: 'Parts of day take "in".' },
        ],
        summary: 'at + time, on + day/date, in + month/year/part of day',
      },
      {
        lang: 'ru',
        title: 'Предлоги времени',
        explanation:
          'At + время (at 7 o\'clock). On + дни и даты (on Monday). In + длинные периоды (in May, in the morning).',
        formula: 'at 7 o\'clock | on Monday | in May',
        examples: [
          { en: 'I wake up at 7 o\'clock.', translation: 'Я встаю в 7 часов.' },
          { en: 'We meet on Friday.', translation: 'Мы встречаемся в пятницу.' },
        ],
        commonMistakes: [
          { wrong: 'I wake up in 7 o\'clock.', right: 'I wake up at 7 o\'clock.', explanation: 'Время — at.' },
        ],
        summary: 'at + время, on + день/дата, in + месяц/год/часть дня',
      },
      {
        lang: 'uz',
        title: 'Vaqt predloglari',
        explanation:
          'At + soat (at 7 o\'clock). On + kun va sana (on Monday). In + uzun davrlar (in May, in the morning).',
        formula: 'at 7 o\'clock | on Monday | in May',
        examples: [
          { en: 'I wake up at 7 o\'clock.', translation: 'Men soat 7 da turaman.' },
          { en: 'We meet on Friday.', translation: 'Biz jumada uchrashamiz.' },
        ],
        commonMistakes: [
          { wrong: 'I wake up in 7 o\'clock.', right: 'I wake up at 7 o\'clock.', explanation: 'Soat uchun at.' },
        ],
        summary: 'at + vaqt, on + kun/sana, in + oy/yil/kunning qismi',
      },
    ],
  },
  {
    slug: 'question-words',
    order: 13,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Question words (who, what, where...)',
        explanation:
          'Who = person, what = thing, where = place, when = time, why = reason, how = manner/way. In yes/no questions we use Do/Does/Is/Are/Can.',
        formula: 'Who? What? Where? When? Why? How?',
        examples: [
          { en: 'Where do you live?', translation: 'Где ты живёшь?' },
          { en: 'What is your name?', translation: 'Как тебя зовут?' },
          { en: 'How are you?', translation: 'Как дела?' },
          { en: 'Why are you late?', translation: 'Почему ты опоздал?' },
        ],
        commonMistakes: [
          { wrong: 'Where you live?', right: 'Where do you live?', explanation: 'Need Do/Does after question words.' },
        ],
        summary: 'who/what/where/when/why/how + Do/Does',
      },
      {
        lang: 'ru',
        title: 'Вопросительные слова',
        explanation:
          'Who = кто, what = что, where = где, when = когда, why = почему, how = как. В общих вопросах используем Do/Does/Is/Are/Can.',
        formula: 'Who? What? Where? When? Why? How?',
        examples: [
          { en: 'Where do you live?', translation: 'Где ты живёшь?' },
          { en: 'What is your name?', translation: 'Как тебя зовут?' },
        ],
        commonMistakes: [
          { wrong: 'Where you live?', right: 'Where do you live?', explanation: 'После вопросительного слова нужен Do/Does.' },
        ],
        summary: 'who/what/where/when/why/how + Do/Does',
      },
      {
        lang: 'uz',
        title: 'Savol so‘zlari',
        explanation:
          'Who = kim, what = nima, where = qayerda, when = qachon, why = nega, how = qanday. Ha/yo‘q savollarda Do/Does/Is/Are/Can ishlatiladi.',
        formula: 'Who? What? Where? When? Why? How?',
        examples: [
          { en: 'Where do you live?', translation: 'Siz qayerda yashaysiz?' },
          { en: 'What is your name?', translation: 'Ismingiz nima?' },
        ],
        commonMistakes: [
          { wrong: 'Where you live?', right: 'Where do you live?', explanation: 'Savol so‘zidan keyin Do/Does kerak.' },
        ],
        summary: 'who/what/where/when/why/how + Do/Does',
      },
    ],
  },
  {
    slug: 'adverbs-frequency',
    order: 14,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Adverbs of frequency (always, usually...)',
        explanation:
          'Adverbs of frequency tell how often: always (100%), usually (80%), often (60%), sometimes (40%), rarely (20%), never (0%). They go before the main verb but after "to be".',
        formula: 'I always eat breakfast | She is never late | They often play',
        examples: [
          { en: 'I always drink tea in the morning.', translation: 'Я всегда пью чай утром.' },
          { en: 'She is never late.', translation: 'Она никогда не опаздывает.' },
          { en: 'We often watch movies.', translation: 'Мы часто смотрим фильмы.' },
        ],
        commonMistakes: [
          { wrong: 'I am always late for school.', right: 'I am always late for school. ✓ (after "to be" is correct!)', explanation: 'After to be, the adverb comes after: She is always happy.' },
          { wrong: 'He plays often tennis.', right: 'He often plays tennis.', explanation: 'Frequency adverbs go before the main verb.' },
        ],
        summary: 'always/usually/often/sometimes/rarely/never — before main verb, after "to be"',
      },
      {
        lang: 'ru',
        title: 'Наречия частотности',
        explanation:
          'Наречия частотности показывают, как часто: always, usually, often, sometimes, rarely, never. Они стоят перед смысловым глаголом, но после "to be".',
        formula: 'I always eat breakfast | She is never late',
        examples: [
          { en: 'I always drink tea in the morning.', translation: 'Я всегда пью чай утром.' },
          { en: 'She is never late.', translation: 'Она никогда не опаздывает.' },
        ],
        commonMistakes: [
          { wrong: 'He plays often tennis.', right: 'He often plays tennis.', explanation: 'Наречие стоит перед глаголом.' },
        ],
        summary: 'always/usually/often/sometimes/rarely/never — перед глаголом, после "to be"',
      },
      {
        lang: 'uz',
        title: 'Chastota ravishlari',
        explanation:
          'Chastota ravishlari qancha tez-tez bo‘lishini ko‘rsatadi: always, usually, often, sometimes, rarely, never. Ular asosiy feldan oldin, lekin "to be" dan keyin turadi.',
        formula: 'I always eat breakfast | She is never late',
        examples: [
          { en: 'I always drink tea in the morning.', translation: 'Men ertalab har doim choy ichaman.' },
          { en: 'She is never late.', translation: 'U hech qachon kech qolmaydi.' },
        ],
        commonMistakes: [
          { wrong: 'He plays often tennis.', right: 'He often plays tennis.', explanation: 'Ravish feldan oldin turadi.' },
        ],
        summary: 'always/usually/often/sometimes/rarely/never — feldan oldin, "to be" dan keyin',
      },
    ],
  },
];
