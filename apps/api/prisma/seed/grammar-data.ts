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

  // ================= A2 =================
  {
    slug: 'past-continuous',
    order: 13,
    level: 'A2',
    translations: [
      {
        lang: 'en',
        title: 'Past Continuous',
        explanation:
          'We use the past continuous for an action that was in progress at a moment in the past. Signal words: when, while, at 7 o\'clock, all day.',
        formula: 'was/were + verb-ing  (I/he/she/it → was, you/we/they → were)',
        examples: [
          { en: 'I was cooking when you called.', translation: 'Я готовил, когда ты позвонил.' },
          { en: 'They were playing football at 5 pm.', translation: 'Они играли в футбол в 5 вечера.' },
        ],
        commonMistakes: [
          { wrong: 'I was cook dinner.', right: 'I was cooking dinner.', explanation: 'After was/were use verb-ing.' },
          { wrong: 'She were sleeping.', right: 'She was sleeping.', explanation: 'Use was with she.' },
        ],
        summary: 'was/were + -ing for actions in progress in the past',
      },
      {
        lang: 'ru',
        title: 'Past Continuous (прошедшее длительное)',
        explanation:
          'Past Continuous показывает действие, которое происходило в определённый момент в прошлом. Маркеры: when, while, at 7 o\'clock, all day.',
        formula: 'was/were + verb-ing (I/he/she/it → was, you/we/they → were)',
        examples: [
          { en: 'I was cooking when you called.', translation: 'Я готовил, когда ты позвонил.' },
          { en: 'They were playing football at 5 pm.', translation: 'Они играли в футбол в 5 вечера.' },
        ],
        commonMistakes: [
          { wrong: 'I was cook dinner.', right: 'I was cooking dinner.', explanation: 'После was/were нужен глагол с -ing.' },
          { wrong: 'She were sleeping.', right: 'She was sleeping.', explanation: 'С she используем was.' },
        ],
        summary: 'was/were + -ing — действие в процессе в прошлом',
      },
      {
        lang: 'uz',
        title: 'Past Continuous (o‘tgan davomli)',
        explanation:
          'Past Continuous o‘tgan zamonda ma\'lum bir paytda davom etayotgan harakatni bildiradi. Belgilar: when, while, at 7 o\'clock.',
        formula: 'was/were + fe\'l-ing (I/he/she/it → was, you/we/they → were)',
        examples: [
          { en: 'I was cooking when you called.', translation: 'Sen qo‘ng‘iroq qilganingda men ovqat tayyorlayotgan edim.' },
          { en: 'They were playing football at 5 pm.', translation: 'Ular soat 5da futbol o‘ynayotgan edi.' },
        ],
        commonMistakes: [
          { wrong: 'I was cook dinner.', right: 'I was cooking dinner.', explanation: 'was/were dan keyin -ing bilan fe\'l.' },
          { wrong: 'She were sleeping.', right: 'She was sleeping.', explanation: 'she bilan was ishlatiladi.' },
        ],
        summary: 'was/were + -ing — o‘tgan zamondagi davom etayotgan harakat',
      },
    ],
  },
  {
    slug: 'future-forms',
    order: 14,
    level: 'A2',
    translations: [
      {
        lang: 'en',
        title: 'Future: will / going to',
        explanation:
          'Use will for quick decisions, promises and predictions. Use going to for plans and decisions made before speaking.',
        formula: 'will + verb  |  am/is/are + going to + verb',
        examples: [
          { en: 'I will help you. (decided now)', translation: 'Я тебе помогу (решил сейчас).' },
          { en: 'We are going to visit grandma tomorrow. (planned)', translation: 'Мы собираемся навестить бабушку завтра (план).' },
        ],
        commonMistakes: [
          { wrong: 'I going to study tonight.', right: 'I am going to study tonight.', explanation: 'Need am/is/are before going to.' },
          { wrong: 'She will to come.', right: 'She will come.', explanation: 'After will use the base verb, no to.' },
        ],
        summary: 'will = решение сейчас/обещание; going to = план',
      },
      {
        lang: 'ru',
        title: 'Будущее: will / going to',
        explanation:
          'Will используем для быстрых решений, обещаний и предсказаний. Going to — для планов и решений, принятых до момента речи.',
        formula: 'will + глагол  |  am/is/are + going to + глагол',
        examples: [
          { en: 'I will help you.', translation: 'Я тебе помогу.' },
          { en: 'We are going to visit grandma tomorrow.', translation: 'Мы собираемся навестить бабушку завтра.' },
        ],
        commonMistakes: [
          { wrong: 'I going to study tonight.', right: 'I am going to study tonight.', explanation: 'Перед going to нужен am/is/are.' },
          { wrong: 'She will to come.', right: 'She will come.', explanation: 'После will — инфинитив без to.' },
        ],
        summary: 'will — быстрое решение/обещание; going to — план',
      },
      {
        lang: 'uz',
        title: 'Kelajak: will / going to',
        explanation:
          'Tez qarorlar, va\'dalar va bashoratlar uchun will ishlatamiz. Rejalar va oldindan qabul qilingan qararlar uchun going to.',
        formula: 'will + fe\'l  |  am/is/are + going to + fe\'l',
        examples: [
          { en: 'I will help you.', translation: 'Men senga yordam beraman.' },
          { en: 'We are going to visit grandma tomorrow.', translation: 'Biz ertaga buvimni ko\'rishga bormoqchimiz.' },
        ],
        commonMistakes: [
          { wrong: 'I going to study tonight.', right: 'I am going to study tonight.', explanation: 'going to oldidan am/is/are kerak.' },
          { wrong: 'She will to come.', right: 'She will come.', explanation: 'will dan keyin to siz asosiy fe\'l.' },
        ],
        summary: 'will — hozirgi qaror/va\'da; going to — reja',
      },
    ],
  },
  {
    slug: 'present-perfect',
    order: 15,
    level: 'A2',
    translations: [
      {
        lang: 'en',
        title: 'Present Perfect',
        explanation:
          'Present perfect connects the past to now. Use it for experience, recent news and unfinished time. Markers: ever, never, just, already, yet, since, for.',
        formula: 'have/has + past participle (I/you/we/they → have, he/she/it → has)',
        examples: [
          { en: 'I have never been to London.', translation: 'Я никогда не был в Лондоне.' },
          { en: 'She has just finished homework.', translation: 'Она только что закончила домашку.' },
        ],
        commonMistakes: [
          { wrong: 'I have went there.', right: 'I have gone there.', explanation: 'After have/has use the past participle (gone, not went).' },
          { wrong: 'He have eaten.', right: 'He has eaten.', explanation: 'Use has with he/she/it.' },
        ],
        summary: 'have/has + V3 — опыт, новости, незаконченное время',
      },
      {
        lang: 'ru',
        title: 'Present Perfect',
        explanation:
          'Present Perfect связывает прошлое с настоящим: опыт, недавние новости, незаконченный период. Маркеры: ever, never, just, already, yet, since, for.',
        formula: 'have/has + V3 (I/you/we/they → have, he/she/it → has)',
        examples: [
          { en: 'I have never been to London.', translation: 'Я никогда не был в Лондоне.' },
          { en: 'She has just finished homework.', translation: 'Она только что закончила домашку.' },
        ],
        commonMistakes: [
          { wrong: 'I have went there.', right: 'I have gone there.', explanation: 'После have/has — третья форма (gone).' },
          { wrong: 'He have eaten.', right: 'He has eaten.', explanation: 'С he/she/it — has.' },
        ],
        summary: 'have/has + V3 — опыт, новости, незаконченный период',
      },
      {
        lang: 'uz',
        title: 'Present Perfect',
        explanation:
          'Present Perfect o‘tgan zamonni hozirgi bilan bog‘laydi: tajriba, so‘nggi xabarlar, tugallanmagan davr. Belgilar: ever, never, just, already, yet, since, for.',
        formula: 'have/has + V3 (I/you/we/they → have, he/she/it → has)',
        examples: [
          { en: 'I have never been to London.', translation: 'Men hech qachon Londonga bo\'lmaganman.' },
          { en: 'She has just finished homework.', translation: 'U hozirgina uy vazifasini tugatdi.' },
        ],
        commonMistakes: [
          { wrong: 'I have went there.', right: 'I have gone there.', explanation: 'have/has dan keyin V3 (gone) kerak.' },
          { wrong: 'He have eaten.', right: 'He has eaten.', explanation: 'he/she/it bilan has.' },
        ],
        summary: 'have/has + V3 — tajriba, xabar, tugallanmagan davr',
      },
    ],
  },
  {
    slug: 'modal-verbs',
    order: 16,
    level: 'A2',
    translations: [
      {
        lang: 'en',
        title: 'Modal verbs (must / have to / should / might)',
        explanation:
          'Modals express obligation, advice and possibility. Must is strong obligation; have to is external rules; should is advice; might is a small chance.',
        formula: 'modal + base verb  (no -s, no to)',
        examples: [
          { en: 'You must wear a helmet. (strong rule)', translation: 'Ты должен носить шлем (строгое правило).' },
          { en: 'It might rain tomorrow.', translation: 'Завтра может пойти дождь.' },
        ],
        commonMistakes: [
          { wrong: 'She musts go.', right: 'She must go.', explanation: 'Modals never take -s.' },
          { wrong: 'You should to sleep.', right: 'You should sleep.', explanation: 'After should use the base verb, no to.' },
        ],
        summary: 'must = должен; have to = надо по правилам; should = совет; might = может быть',
      },
      {
        lang: 'ru',
        title: 'Модальные глаголы (must / have to / should / might)',
        explanation:
          'Модальные глаголы выражают обязанность, совет и возможность. Must — сильная обязанность; have to — внешние правила; should — совет; might — маленький шанс.',
        formula: 'модальный + инфинитив без to (без -s)',
        examples: [
          { en: 'You must wear a helmet.', translation: 'Ты должен носить шлем.' },
          { en: 'It might rain tomorrow.', translation: 'Завтра может пойти дождь.' },
        ],
        commonMistakes: [
          { wrong: 'She musts go.', right: 'She must go.', explanation: 'Модальные глаголы не принимают -s.' },
          { wrong: 'You should to sleep.', right: 'You should sleep.', explanation: 'После should — инфинитив без to.' },
        ],
        summary: 'must — должен; have to — по правилам; should — совет; might — возможно',
      },
      {
        lang: 'uz',
        title: 'Modal fe\'llar (must / have to / should / might)',
        explanation:
          'Modal fe\'llar majburiyat, maslahat va ehtimolni bildiradi. must — kuchli majburiyat; have to — tashqi qoidalar; should — maslahat; might — kichik ehtimol.',
        formula: 'modal + asosiy fe\'l (to siz, -s siz)',
        examples: [
          { en: 'You must wear a helmet.', translation: 'Shlem kiyishingiz shart.' },
          { en: 'It might rain tomorrow.', translation: 'Ertaga yomg\'ir yog\'ishi mumkin.' },
        ],
        commonMistakes: [
          { wrong: 'She musts go.', right: 'She must go.', explanation: 'Modal fe\'llar -s olmaydi.' },
          { wrong: 'You should to sleep.', right: 'You should sleep.', explanation: 'should dan keyin to siz fe\'l.' },
        ],
        summary: 'must — shart; have to — qoidalar; should — maslahat; might — balki',
      },
    ],
  },
  {
    slug: 'comparatives',
    order: 17,
    level: 'A2',
    translations: [
      {
        lang: 'en',
        title: 'Comparatives & Superlatives',
        explanation:
          'Comparatives compare two things: -er/more + than. Superlatives pick the best of a group: the -est/most. Use good → better → the best, bad → worse → the worst.',
        formula: 'short adj: -er + than / the -est  |  long adj: more/most + adj',
        examples: [
          { en: 'This book is more interesting than that one.', translation: 'Эта книга интереснее той.' },
          { en: 'She is the tallest girl in class.', translation: 'Она самая высокая девочка в классе.' },
        ],
        commonMistakes: [
          { wrong: 'She is more tall than me.', right: 'She is taller than me.', explanation: 'Short adjectives take -er, not more.' },
          { wrong: 'He is the most fast runner.', right: 'He is the fastest runner.', explanation: 'Use the -est for short adjectives.' },
        ],
        summary: '-er/more … than; the -est/most — сравнение и превосходная степень',
      },
      {
        lang: 'ru',
        title: 'Сравнительная и превосходная степень',
        explanation:
          'Сравнительная степень сравнивает два предмета: -er/more + than. Превосходная выбирает лучший: the -est/most. good → better → the best, bad → worse → the worst.',
        formula: 'короткое прил.: -er + than / the -est  |  длинное: more/most + прил.',
        examples: [
          { en: 'This book is more interesting than that one.', translation: 'Эта книга интереснее той.' },
          { en: 'She is the tallest girl in class.', translation: 'Она самая высокая девочка в классе.' },
        ],
        commonMistakes: [
          { wrong: 'She is more tall than me.', right: 'She is taller than me.', explanation: 'Короткие прилагательные — с -er, не more.' },
          { wrong: 'He is the most fast runner.', right: 'He is the fastest runner.', explanation: 'Для коротких — the -est.' },
        ],
        summary: '-er/more … than; the -est/most — сравнение и превосходная степень',
      },
      {
        lang: 'uz',
        title: 'Qiyosiy va ortiqcha daraja',
        explanation:
          'Qiyosiy daraja ikki narsani solishtiradi: -er/more + than. Ortiqcha daraja eng yaxshisini tanlaydi: the -est/most. good → better → the best.',
        formula: 'qisqa sifat: -er + than / the -est  |  uzun: more/most + sifat',
        examples: [
          { en: 'This book is more interesting than that one.', translation: 'Bu kitob otdan qiziqroq.' },
          { en: 'She is the tallest girl in class.', translation: 'U sinfdagi eng baland qiz.' },
        ],
        commonMistakes: [
          { wrong: 'She is more tall than me.', right: 'She is taller than me.', explanation: 'Qisqa sifatlarga -er, more emas.' },
          { wrong: 'He is the most fast runner.', right: 'He is the fastest runner.', explanation: 'Qisqa sifatlar uchun the -est.' },
        ],
        summary: '-er/more … than; the -est/most — solishtirish darajasi',
      },
    ],
  },
  {
    slug: 'countable-uncountable',
    order: 18,
    level: 'A2',
    translations: [
      {
        lang: 'en',
        title: 'Countable & Uncountable Nouns',
        explanation:
          'Countable nouns can be counted: one book, two books. Uncountable nouns (water, money, information) have no plural — use some/a piece of, never a/an or plural -s.',
        formula: 'countable: a/an + one, many, few  |  uncountable: some, much, a piece of',
        examples: [
          { en: 'I bought two apples.', translation: 'Я купил два яблока.' },
          { en: 'There is some water in the glass.', translation: 'В стакане есть вода.' },
        ],
        commonMistakes: [
          { wrong: 'I need an advice.', right: 'I need some advice.', explanation: 'Advice is uncountable — no a/an.' },
          { wrong: 'How many money do you have?', right: 'How much money do you have?', explanation: 'Money is uncountable — use much, not many.' },
        ],
        summary: 'countable → a/an, many; uncountable → some, much, a piece of',
      },
      {
        lang: 'ru',
        title: 'Исчисляемые и неисчисляемые существительные',
        explanation:
          'Исчисляемые можно посчитать: one book, two books. Неисчисляемые (water, money, information) не имеют множественного числа — some/a piece of, без a/an и -s.',
        formula: 'исчисл.: a/an, many, few  |  неисчисл.: some, much, a piece of',
        examples: [
          { en: 'I bought two apples.', translation: 'Я купил два яблока.' },
          { en: 'There is some water in the glass.', translation: 'В стакане есть вода.' },
        ],
        commonMistakes: [
          { wrong: 'I need an advice.', right: 'I need some advice.', explanation: 'Advice неисчисляемое — без a/an.' },
          { wrong: 'How many money do you have?', right: 'How much money do you have?', explanation: 'Money неисчисляемое — much, не many.' },
        ],
        summary: 'исчисл. → a/an, many; неисчисл. → some, much, a piece of',
      },
      {
        lang: 'uz',
        title: 'Sanaladigan va sanalmaydigan otlar',
        explanation:
          'Sanaladigan otlarni sanash mumkin: one book, two books. Sanalmaydigan otlar (water, money, information) ko\'plik shaklga ega emas — some/a piece of, a/an va -s siz.',
        formula: 'sanaladigan: a/an, many  |  sanalmaydigan: some, much, a piece of',
        examples: [
          { en: 'I bought two apples.', translation: 'Men ikkita olma oldim.' },
          { en: 'There is some water in the glass.', translation: 'Stakanda biroz suv bor.' },
        ],
        commonMistakes: [
          { wrong: 'I need an advice.', right: 'I need some advice.', explanation: 'Advice sanalmaydigan — a/an yo\'q.' },
          { wrong: 'How many money do you have?', right: 'How much money do you have?', explanation: 'Money uchun much, many emas.' },
        ],
        summary: 'sanaladigan → a/an, many; sanalmaydigan → some, much, a piece of',
      },
    ],
  },

  // ================= B1 =================
  {
    slug: 'first-conditional',
    order: 19,
    level: 'B1',
    translations: [
      {
        lang: 'en',
        title: 'First Conditional',
        explanation:
          'The first conditional talks about real, possible situations in the future. If-clause uses present simple, main clause uses will + verb.',
        formula: 'If + present simple, will + verb  |  will + verb if + present simple',
        examples: [
          { en: 'If it rains, we will stay at home.', translation: 'Если пойдёт дождь, мы останемся дома.' },
          { en: 'I will call you if I finish early.', translation: 'Я позвоню тебе, если закончу рано.' },
        ],
        commonMistakes: [
          { wrong: 'If it will rain, we stay home.', right: 'If it rains, we will stay home.', explanation: 'No will in the if-clause — present simple.' },
          { wrong: 'If you study, you pass the exam.', right: 'If you study, you will pass the exam.', explanation: 'Main clause needs will for a real future result.' },
        ],
        summary: 'If + Present Simple, will + V — реальное будущее условие',
      },
      {
        lang: 'ru',
        title: 'First Conditional (условие первого типа)',
        explanation:
          'First Conditional говорит о реальных возможных ситуациях в будущем. В придаточном if — Present Simple, в главном — will + глагол.',
        formula: 'If + Present Simple, will + глагол',
        examples: [
          { en: 'If it rains, we will stay at home.', translation: 'Если пойдёт дождь, мы останемся дома.' },
          { en: 'I will call you if I finish early.', translation: 'Я позвоню тебе, если закончу рано.' },
        ],
        commonMistakes: [
          { wrong: 'If it will rain, we stay home.', right: 'If it rains, we will stay home.', explanation: 'В if-предложении не ставим will — только Present Simple.' },
          { wrong: 'If you study, you pass the exam.', right: 'If you study, you will pass the exam.', explanation: 'В главном предложении нужно will.' },
        ],
        summary: 'If + Present Simple, will + V — реальное условие в будущем',
      },
      {
        lang: 'uz',
        title: 'First Conditional (birinchi shart)',
        explanation:
          'First Conditional kelajakdagi real, ehtimolli holatlar haqida. If-bandda hozirgi zamon, asosiy bandda will + fe\'l.',
        formula: 'If + hozirgi zamon, will + fe\'l',
        examples: [
          { en: 'If it rains, we will stay at home.', translation: 'Agar yomg\'ir yog\'sa, uyda qolamiz.' },
          { en: 'I will call you if I finish early.', translation: 'Erta tugatsam, senga qo\'ng\'iroq qilaman.' },
        ],
        commonMistakes: [
          { wrong: 'If it will rain, we stay home.', right: 'If it rains, we will stay home.', explanation: 'if-bandda will bo\'lmaydi — hozirgi zamon.' },
          { wrong: 'If you study, you pass the exam.', right: 'If you study, you will pass the exam.', explanation: 'Asosiy bandda will kerak.' },
        ],
        summary: 'If + hozirgi zamon, will + V — kelajakdagi real shart',
      },
    ],
  },
  {
    slug: 'second-conditional',
    order: 20,
    level: 'B1',
    translations: [
      {
        lang: 'en',
        title: 'Second Conditional',
        explanation:
          'The second conditional imagines unreal or unlikely present/future situations. If-clause uses past simple, main clause uses would + verb.',
        formula: 'If + past simple, would + verb  |  would + verb if + past simple',
        examples: [
          { en: 'If I had more money, I would buy a car.', translation: 'Если бы у меня было больше денег, я бы купил машину.' },
          { en: 'She would travel more if she had time.', translation: 'Она бы больше путешествовала, если бы у неё было время.' },
        ],
        commonMistakes: [
          { wrong: 'If I will have money, I buy a car.', right: 'If I had money, I would buy a car.', explanation: 'Unreal condition → past simple in if, would in main clause.' },
          { wrong: 'If I was you, I will go.', right: 'If I were you, I would go.', explanation: 'Use were (formal) and would.' },
        ],
        summary: 'If + Past Simple, would + V — нереальное/маловероятное условие',
      },
      {
        lang: 'ru',
        title: 'Second Conditional (условие второго типа)',
        explanation:
          'Second Conditional представляет нереальные или маловероятные ситуации в настоящем/будущем. В придаточном if — Past Simple, в главном — would + глагол.',
        formula: 'If + Past Simple, would + глагол',
        examples: [
          { en: 'If I had more money, I would buy a car.', translation: 'Если бы у меня было больше денег, я бы купил машину.' },
          { en: 'She would travel more if she had time.', translation: 'Она бы больше путешествовала, если бы у неё было время.' },
        ],
        commonMistakes: [
          { wrong: 'If I will have money, I buy a car.', right: 'If I had money, I would buy a car.', explanation: 'Нереальное условие → Past Simple + would.' },
          { wrong: 'If I was you, I will go.', right: 'If I were you, I would go.', explanation: 'Формально — were; в главном — would.' },
        ],
        summary: 'If + Past Simple, would + V — нереальное условие',
      },
      {
        lang: 'uz',
        title: 'Second Conditional (ikkinchi shart)',
        explanation:
          'Second Conditional hozirgi/kelajakdagi nereal yoki ehtimolsiz holatlarni tasavvur qiladi. If-bandda o‘tgan zamon, asosiy bandda would + fe\'l.',
        formula: 'If + o‘tgan zamon, would + fe\'l',
        examples: [
          { en: 'If I had more money, I would buy a car.', translation: 'Agar mendagi pulim bo\'lsa, mashina olardim.' },
          { en: 'She would travel more if she had time.', translation: 'Vaqti bo\'lsa, u ko\'proq sayohat qilardi.' },
        ],
        commonMistakes: [
          { wrong: 'If I will have money, I buy a car.', right: 'If I had money, I would buy a car.', explanation: 'Nereal shart → o‘tgan zamon + would.' },
          { wrong: 'If I was you, I will go.', right: 'If I were you, I would go.', explanation: 'rasmiy holda were, asosiy bandda would.' },
        ],
        summary: 'If + o‘tgan zamon, would + V — nereal shart',
      },
    ],
  },
  {
    slug: 'passive-voice',
    order: 21,
    level: 'B1',
    translations: [
      {
        lang: 'en',
        title: 'Passive Voice',
        explanation:
          'The passive puts the focus on the action or the receiver, not the doer. Form: be + past participle. Use by to name the doer when needed.',
        formula: 'be (am/is/are/was/were/been/being) + V3 [+ by + agent]',
        examples: [
          { en: 'English is spoken in many countries.', translation: 'На английском говорят во многих странах.' },
          { en: 'The letter was written by my grandmother.', translation: 'Письмо было написано моей бабушкой.' },
        ],
        commonMistakes: [
          { wrong: 'The house built in 1990.', right: 'The house was built in 1990.', explanation: 'Passive needs be + V3.' },
          { wrong: 'It is made from China.', right: 'It is made in China.', explanation: 'Use "in" for places, "from" for material.' },
        ],
        summary: 'be + V3 — фокус на действии; by + тот, кто совершает',
      },
      {
        lang: 'ru',
        title: 'Пассивный залог (Passive Voice)',
        explanation:
          'Пассив переносит внимание на действие или получателя, а не на исполнителя. Форма: be + V3. Исполнителя вводим через by.',
        formula: 'be (am/is/are/was/were/been) + V3 [+ by + исполнитель]',
        examples: [
          { en: 'English is spoken in many countries.', translation: 'На английском говорят во многих странах.' },
          { en: 'The letter was written by my grandmother.', translation: 'Письмо было написано моей бабушкой.' },
        ],
        commonMistakes: [
          { wrong: 'The house built in 1990.', right: 'The house was built in 1990.', explanation: 'В пассиве нужен be + V3.' },
          { wrong: 'This table is made of wood.', right: 'This table is made of wood.', explanation: 'of — материал, in — место.' },
        ],
        summary: 'be + V3 — фокус на действии; by + исполнитель',
      },
      {
        lang: 'uz',
        title: 'Otmash nisbat (Passive Voice)',
        explanation:
          'Passive e\'tiborni harakatga yoki qabul qiluvchiga qaratadi, ijrochiga emas. Shakl: be + V3. Ijrochini by bilan kiritamiz.',
        formula: 'be (am/is/are/was/were/been) + V3 [+ by + ijrochi]',
        examples: [
          { en: 'English is spoken in many countries.', translation: 'Ingliz tili ko\'plab mamlakatlarda Gapiriladi.' },
          { en: 'The letter was written by my grandmother.', translation: 'Xat mening buvimim tomonidan yozilgan edi.' },
        ],
        commonMistakes: [
          { wrong: 'The house built in 1990.', right: 'The house was built in 1990.', explanation: 'Passive uchun be + V3 kerak.' },
          { wrong: 'It is made by wood.', right: 'It is made of wood.', explanation: 'material uchun of, joy uchun in.' },
        ],
        summary: 'be + V3 — harakatga e\'tibor; by + ijrochi',
      },
    ],
  },
  {
    slug: 'reported-speech',
    order: 22,
    level: 'B1',
    translations: [
      {
        lang: 'en',
        title: 'Reported Speech',
        explanation:
          'When we report what someone said, we usually move the verb one tense back: "I am tired" → He said he was tired. Pronouns and time words also change.',
        formula: 'said (that) + clause  |  told + person + (that) + clause',
        examples: [
          { en: 'She said she was busy. (= "I am busy")', translation: 'Она сказала, что занята.' },
          { en: 'He told me he would come. (= "I will come")', translation: 'Он сказал мне, что придёт.' },
        ],
        commonMistakes: [
          { wrong: 'She said she is busy.', right: 'She said she was busy.', explanation: 'Backshift: am → was after said.' },
          { wrong: 'He said me that…', right: 'He told me that…', explanation: 'Use told + person, or said (that) without person.' },
        ],
        summary: 'said/told + сдвиг времени назад: am→was, will→would, can→could',
      },
      {
        lang: 'ru',
        title: 'Косвенная речь (Reported Speech)',
        explanation:
          'Передавая чужие слова, мы обычно сдвигаем время на шаг назад: "I am tired" → He said he was tired. Меняются также местоимения и слова времени.',
        formula: 'said (that) + предложение  |  told + лицо + (that) + предложение',
        examples: [
          { en: 'She said she was busy.', translation: 'Она сказала, что занята.' },
          { en: 'He told me he would come.', translation: 'Он сказал мне, что придёт.' },
        ],
        commonMistakes: [
          { wrong: 'She said she is busy.', right: 'She said she was busy.', explanation: 'Сдвиг: am → was после said.' },
          { wrong: 'He said me that…', right: 'He told me that…', explanation: 'told + лицо, или said без лица.' },
        ],
        summary: 'said/told + сдвиг времени: am→was, will→would, can→could',
      },
      {
        lang: 'uz',
        title: 'Ko‘chirma nutq (Reported Speech)',
        explanation:
          'Boshqalar aytganini uzatishda zamonni odatda bir qadam orqaga siljitmiz: "I am tired" → He said he was tired. Olmoshlar va vaqt so‘zlari ham o‘zgaradi.',
        formula: 'said (that) + gap  |  told + shaxs + (that) + gap',
        examples: [
          { en: 'She said she was busy.', translation: 'U band ekanini aytdi.' },
          { en: 'He told me he would come.', translation: 'U menga kelishini aytdi.' },
        ],
        commonMistakes: [
          { wrong: 'She said she is busy.', right: 'She said she was busy.', explanation: 'said dan keyin am → was.' },
          { wrong: 'He said me that…', right: 'He told me that…', explanation: 'told + shaxs, yoki said shaxsiz.' },
        ],
        summary: 'said/told + vaqt siljishi: am→was, will→would, can→could',
      },
    ],
  },
  {
    slug: 'relative-clauses',
    order: 23,
    level: 'B1',
    translations: [
      {
        lang: 'en',
        title: 'Relative Clauses',
        explanation:
          'Relative clauses add information about a noun. Who for people, which/that for things, where for places, whose for possession, when for time. In defining clauses we cannot drop the pronoun after a preposition.',
        formula: 'noun + who/which/that/where/whose/when + clause',
        examples: [
          { en: 'The woman who lives next door is a doctor.', translation: 'Женщина, которая живёт рядом, — врач.' },
          { en: 'This is the book that I bought yesterday.', translation: 'Это книга, которую я купил вчера.' },
        ],
        commonMistakes: [
          { wrong: 'The man which helped me.', right: 'The man who helped me.', explanation: 'Use who for people.' },
          { wrong: 'The city where I born.', right: 'The city where I was born.', explanation: 'Need a full clause with subject and verb.' },
        ],
        summary: 'who — люди, which/that — вещи, where — места, whose — принадлежность',
      },
      {
        lang: 'ru',
        title: 'Придаточные определительные (Relative Clauses)',
        explanation:
          'Придаточные дают информацию о существительном. Who — для людей, which/that — для вещей, where — для мест, whose — для принадлежности, when — для времени.',
        formula: 'существительное + who/which/that/where/whose/when + предложение',
        examples: [
          { en: 'The woman who lives next door is a doctor.', translation: 'Женщина, которая живёт рядом, — врач.' },
          { en: 'This is the book that I bought yesterday.', translation: 'Это книга, которую я купил вчера.' },
        ],
        commonMistakes: [
          { wrong: 'The man which helped me.', right: 'The man who helped me.', explanation: 'Для людей — who.' },
          { wrong: 'The city where I born.', right: 'The city where I was born.', explanation: 'Нужен полный оборот с подлежащим и сказуемым.' },
        ],
        summary: 'who — люди, which/that — вещи, where — места, whose — принадлежность',
      },
      {
        lang: 'uz',
        title: 'Relative Clauses (aniqlovchi gaplar)',
        explanation:
          'Relative gaplar ot haqida qo‘shimcha ma\'lumot beradi. who — odamlar, which/that — narsalar, where — joylar, whose — egalik, when — vaqt uchun.',
        formula: 'ot + who/which/that/where/whose/when + gap',
        examples: [
          { en: 'The woman who lives next door is a doctor.', translation: 'Yonida yashovchi ayol shifokor.' },
          { en: 'This is the book that I bought yesterday.', translation: 'Bu kecha olgan kitobim.' },
        ],
        commonMistakes: [
          { wrong: 'The man which helped me.', right: 'The man who helped me.', explanation: 'Odamlar uchun who.' },
          { wrong: 'The city where I born.', right: 'The city where I was born.', explanation: 'To\'liq gap — ega va kesim kerak.' },
        ],
        summary: 'who — odam, which/that — narsa, where — joy, whose — egalik',
      },
    ],
  },
  {
    slug: 'used-to-would',
    order: 24,
    level: 'B1',
    translations: [
      {
        lang: 'en',
        title: 'Used to / Would (past habits)',
        explanation:
          'Used to and would describe past habits or repeated actions that no longer happen. Would is only for repeated actions, not states.',
        formula: 'used to + base verb  |  would + base verb (repeated actions only)',
        examples: [
          { en: 'I used to play football every day.', translation: 'Я раньше играл в футбол каждый день.' },
          { en: 'When we were kids, we would walk to school.', translation: 'В детстве мы ходили в школу пешком.' },
        ],
        commonMistakes: [
          { wrong: 'I would live in Moscow.', right: 'I used to live in Moscow.', explanation: 'States need used to — would is for repeated actions.' },
          { wrong: 'I am used to get up early.', right: 'I am used to getting up early.', explanation: 'Be used to + -ing means accustomed to.' },
        ],
        summary: 'used to = привычки/состояния в прошлом; would = только повторяющиеся действия',
      },
      {
        lang: 'ru',
        title: 'Used to / Would (привычки в прошлом)',
        explanation:
          'Used to и would описывают привычки или повторяющиеся действия в прошлом, которых больше нет. Would — только для повторяющихся действий, не для состояний.',
        formula: 'used to + инфинитив  |  would + инфинитив (только повтор)',
        examples: [
          { en: 'I used to play football every day.', translation: 'Я раньше играл в футбол каждый день.' },
          { en: 'When we were kids, we would walk to school.', translation: 'В детстве мы ходили в школу пешком.' },
        ],
        commonMistakes: [
          { wrong: 'I would live in Moscow.', right: 'I used to live in Moscow.', explanation: 'Для состояний — used to, would только для повторов.' },
          { wrong: 'I am used to get up early.', right: 'I am used to getting up early.', explanation: 'Be used to + -ing — привыкнуть.' },
        ],
        summary: 'used to — привычки/состояния; would — только повторяющиеся действия',
      },
      {
        lang: 'uz',
        title: 'Used to / Would (o‘tgan odatlar)',
        explanation:
          'Used to va would endi mavjud bo\'lmagan o‘tgan zamondagi odatlar yoki takroriy harakatlarni bildiradi. Would faqat takroriy harakatlar uchun, holatlar uchun emas.',
        formula: 'used to + asosiy fe\'l  |  would + asosiy fe\'l (faqat takror)',
        examples: [
          { en: 'I used to play football every day.', translation: 'Men ilgari har kuni futbol o\'ynardim.' },
          { en: 'When we were kids, we would walk to school.', translation: 'Bolaligimizda maktabga piyoda borardik.' },
        ],
        commonMistakes: [
          { wrong: 'I would live in Moscow.', right: 'I used to live in Moscow.', explanation: 'Holatlar uchun used to, would faqat takrorlar uchun.' },
          { wrong: 'I am used to get up early.', right: 'I am used to getting up early.', explanation: 'be used to + -ing — o\'rganib qolgan.' },
        ],
        summary: 'used to — odatlar/holatlar; would — faqat takroriy harakatlar',
      },
    ],
  },

  // ================= B2 =================
  {
    slug: 'third-conditional',
    order: 25,
    level: 'B2',
    translations: [
      {
        lang: 'en',
        title: 'Third Conditional',
        explanation:
          'The third conditional talks about unreal situations in the past — things that did not happen. If-clause uses past perfect, main clause uses would have + V3.',
        formula: 'If + had + V3, would have + V3  |  would have + V3 if + had + V3',
        examples: [
          { en: 'If I had studied harder, I would have passed the exam.', translation: 'Если бы я учился усерднее, я бы сдал экзамен.' },
          { en: 'She would have come if you had invited her.', translation: 'Она бы пришла, если бы ты её пригласил.' },
        ],
        commonMistakes: [
          { wrong: 'If I would have studied, I passed.', right: 'If I had studied, I would have passed.', explanation: 'If-clause: had + V3; main: would have + V3.' },
          { wrong: 'If I studied harder, I would have passed.', right: 'If I had studied harder, I would have passed.', explanation: 'Past unreal needs past perfect (had studied).' },
        ],
        summary: 'If + had + V3, would have + V3 — нереальное прошлое',
      },
      {
        lang: 'ru',
        title: 'Third Conditional (условие третьего типа)',
        explanation:
          'Third Conditional говорит о нереальных ситуациях в прошлом — о том, что не случилось. В придаточном if — Past Perfect, в главном — would have + V3.',
        formula: 'If + had + V3, would have + V3',
        examples: [
          { en: 'If I had studied harder, I would have passed the exam.', translation: 'Если бы я учился усерднее, я бы сдал экзамен.' },
          { en: 'She would have come if you had invited her.', translation: 'Она бы пришла, если бы ты её пригласил.' },
        ],
        commonMistakes: [
          { wrong: 'If I would have studied, I passed.', right: 'If I had studied, I would have passed.', explanation: 'if → had + V3; главное → would have + V3.' },
          { wrong: 'If I studied harder, I would have passed.', right: 'If I had studied harder, I would have passed.', explanation: 'Для прошлого нереального — Past Perfect.' },
        ],
        summary: 'If + had + V3, would have + V3 — нереальное прошлое',
      },
      {
        lang: 'uz',
        title: 'Third Conditional (uchinchi shart)',
        explanation:
          'Third Conditional o‘tgan zamondagi nereal holatlar — bo‘lmagan voqealar haqida. If-bandda Past Perfect, asosiy bandda would have + V3.',
        formula: 'If + had + V3, would have + V3',
        examples: [
          { en: 'If I had studied harder, I would have passed the exam.', translation: 'Agar qattiqroq o‘qiganimda, imtihondan o‘tgan bo‘lardim.' },
          { en: 'She would have come if you had invited her.', translation: 'Agar uni taklif qilgan bo‘lsangiz, u kelgan bo‘lardi.' },
        ],
        commonMistakes: [
          { wrong: 'If I would have studied, I passed.', right: 'If I had studied, I would have passed.', explanation: 'if → had + V3; asosiy → would have + V3.' },
          { wrong: 'If I studied harder, I would have passed.', right: 'If I had studied harder, I would have passed.', explanation: 'o‘tgan nereal uchun Past Perfect kerak.' },
        ],
        summary: 'If + had + V3, would have + V3 — o‘tgan nereal holat',
      },
    ],
  },
  {
    slug: 'mixed-conditionals',
    order: 26,
    level: 'B2',
    translations: [
      {
        lang: 'en',
        title: 'Mixed Conditionals',
        explanation:
          'Mixed conditionals combine different time frames. The most common: past condition → present result (If I had studied medicine, I would be a doctor now) and present condition → past result (If I spoke English, I would have got the job).',
        formula: 'If + had + V3, would + base verb (now)  |  If + past simple, would have + V3',
        examples: [
          { en: 'If I had taken that job, I would be rich now.', translation: 'Если бы я тогда устроился на ту работу, я бы сейчас был богат.' },
          { en: 'If she lived in Paris, she would have visited the museum.', translation: 'Если бы она жила в Париже, она бы посетила музей.' },
        ],
        commonMistakes: [
          { wrong: 'If I had money, I would have bought it.', right: 'If I had money, I would buy it. / If I had had money, I would have bought it.', explanation: 'Match the time frames — don\'t mix accidentally.' },
        ],
        summary: 'Смешанные условия: if + Past Perfect → would + V (сейчас); if + Past Simple → would have + V3',
      },
      {
        lang: 'ru',
        title: 'Смешанные условные (Mixed Conditionals)',
        explanation:
          'Смешанные условные сочетают разные времена. Самый частый случай: условие в прошлом → результат в настоящем (If I had studied medicine, I would be a doctor now).',
        formula: 'If + had + V3, would + V (сейчас)  |  If + Past Simple, would have + V3',
        examples: [
          { en: 'If I had taken that job, I would be rich now.', translation: 'Если бы я тогда устроился на ту работу, я бы сейчас был богат.' },
          { en: 'If she lived in Paris, she would have visited the museum.', translation: 'Если бы она жила в Париже, она бы посетила музей.' },
        ],
        commonMistakes: [
          { wrong: 'If I had money, I would have bought it.', right: 'If I had money, I would buy it.', explanation: 'Времена в частях должны соответствовать смыслу.' },
        ],
        summary: 'if + Past Perfect → would + V (сейчас); if + Past Simple → would have + V3',
      },
      {
        lang: 'uz',
        title: 'Aralashma shartlar (Mixed Conditionals)',
        explanation:
          'Aralashma shartlar turli vaqtni birlashtiradi. Eng keng tarqalgan: o‘tgan shart → hozirgi natija.',
        formula: 'If + had + V3, would + V (hozir)  |  If + o‘tgan zamon, would have + V3',
        examples: [
          { en: 'If I had taken that job, I would be rich now.', translation: 'Agar o‘sha ishni olganimda, hozir boy bo‘lardim.' },
          { en: 'If she lived in Paris, she would have visited the museum.', translation: 'Agar u Parijda yashagan bo‘lsa, muzeyga borgan bo‘lardi.' },
        ],
        commonMistakes: [
          { wrong: 'If I had money, I would have bought it.', right: 'If I had money, I would buy it.', explanation: 'Vaqtlar mazmunga mos kelishi kerak.' },
        ],
        summary: 'if + Past Perfect → would + V (hozir); if + Past Simple → would have + V3',
      },
    ],
  },
  {
    slug: 'inversion',
    order: 27,
    level: 'B2',
    translations: [
      {
        lang: 'en',
        title: 'Inversion for Emphasis',
        explanation:
          'Inversion puts the auxiliary verb before the subject for dramatic effect. Common triggers: negative adverbials (never, rarely, hardly), so/such…that, not only…but also.',
        formula: 'Never/Rarely/Seldom + auxiliary + subject + verb',
        examples: [
          { en: 'Never have I seen such a beautiful sunset.', translation: 'Никогда я не видел такого красивого заката.' },
          { en: 'Not only did he lie, but he also blamed me.', translation: 'Он не только солгал, но и обвинил меня.' },
        ],
        commonMistakes: [
          { wrong: 'Never I have seen…', right: 'Never have I seen…', explanation: 'Auxiliary goes before the subject.' },
          { wrong: 'Rarely she goes out.', right: 'Rarely does she go out.', explanation: 'Add the correct auxiliary (does/do/did/have).' },
        ],
        summary: 'Never/Rarely/Not only + aux + subject + verb — драматичный акцент',
      },
      {
        lang: 'ru',
        title: 'Инверсия для усиления (Inversion)',
        explanation:
          'Инверсия ставит вспомогательный глагол перед подлежащим для драматического эффекта. Триггеры: never, rarely, hardly, so/such…that, not only…but also.',
        formula: 'Never/Rarely/Seldom + вспом. глагол + подлежащее + сказуемое',
        examples: [
          { en: 'Never have I seen such a beautiful sunset.', translation: 'Никогда я не видел такого красивого заката.' },
          { en: 'Not only did he lie, but he also blamed me.', translation: 'Он не только солгал, но и обвинил меня.' },
        ],
        commonMistakes: [
          { wrong: 'Never I have seen…', right: 'Never have I seen…', explanation: 'Вспомогательный глагол идёт перед подлежащим.' },
          { wrong: 'Rarely she goes out.', right: 'Rarely does she go out.', explanation: 'Нужен правильный вспомогательный (does/did/have).' },
        ],
        summary: 'Never/Rarely/Not only + aux + подлежащее + глагол — акцент',
      },
      {
        lang: 'uz',
        title: 'Inversion (urg‘ulash uchun)',
        explanation:
          'Inversion dramatik ta\'sir uchun yordamchi fe\'lni ega oldiga qo\'yadi. Triggerlar: never, rarely, hardly, so/such…that, not only…but also.',
        formula: 'Never/Rarely/Seldom + yordamchi fe\'l + ega + fe\'l',
        examples: [
          { en: 'Never have I seen such a beautiful sunset.', translation: 'Men bunday go\'zal botishni hech qachon ko\'rmaganman.' },
          { en: 'Not only did he lie, but he also blamed me.', translation: 'U nafaqat yolg\'on gapirdi, balki meni aybladi.' },
        ],
        commonMistakes: [
          { wrong: 'Never I have seen…', right: 'Never have I seen…', explanation: 'Yordamchi fe\'l egadan oldin.' },
          { wrong: 'Rarely she goes out.', right: 'Rarely does she go out.', explanation: 'To\'g\'ri yordamchi kerak (does/did/have).' },
        ],
        summary: 'Never/Rarely/Not only + yordamchi + ega + fe\'l — urg‘u',
      },
    ],
  },
  {
    slug: 'participle-clauses',
    order: 28,
    level: 'B2',
    translations: [
      {
        lang: 'en',
        title: 'Participle Clauses (-ing / -ed)',
        explanation:
          'Participle clauses make sentences shorter and more formal. -ing for active meaning, -ed for passive. The subject of the participle must be the subject of the main clause.',
        formula: 'Walking home, I saw a fox.  |  Built in 1900, the house is old.',
        examples: [
          { en: 'Knowing the answer, she raised her hand.', translation: 'Зная ответ, она подняла руку.' },
          { en: 'Exhausted by the journey, they went straight to bed.', translation: 'Измученные дорогой, они сразу легли спать.' },
        ],
        commonMistakes: [
          { wrong: 'Walking home, a fox was seen.', right: 'Walking home, I saw a fox.', explanation: 'Dangling participle — subject must match.' },
        ],
        summary: '-ing = активное значение, -ed = пассивное; подлежащее совпадает',
      },
      {
        lang: 'ru',
        title: 'Причастные обороты (Participle Clauses)',
        explanation:
          'Причастные обороты делают фразы короче и формальнее. -ing — активное значение, -ed — пассивное. Подлежащее оборота должно совпадать с подлежащим главного предложения.',
        formula: 'Walking home, I saw a fox.  |  Built in 1900, the house is old.',
        examples: [
          { en: 'Knowing the answer, she raised her hand.', translation: 'Зная ответ, она подняла руку.' },
          { en: 'Exhausted by the journey, they went straight to bed.', translation: 'Измученные дорогой, они сразу легли спать.' },
        ],
        commonMistakes: [
          { wrong: 'Walking home, a fox was seen.', right: 'Walking home, I saw a fox.', explanation: 'Подлежащее должно совпадать — нет "висячего" оборота.' },
        ],
        summary: '-ing — активное значение, -ed — пассивное; подлежащее совпадает',
      },
      {
        lang: 'uz',
        title: 'Participle Clauses (-ing / -ed)',
        explanation:
          'Participle gaplar gapni qisqartiradi va rasmiylashtiradi. -ing — faol ma\'no, -ed — majhul ma\'no. Participle egasi asosiy gapning egasi bilan bir xil bo\'lishi kerak.',
        formula: 'Walking home, I saw a fox.  |  Built in 1900, the house is old.',
        examples: [
          { en: 'Knowing the answer, she raised her hand.', translation: 'Javobni bilib, u qo\'lini ko\'tardi.' },
          { en: 'Exhausted by the journey, they went straight to bed.', translation: 'Yo\'ldan charchagan holda, ular darhol yotishdi.' },
        ],
        commonMistakes: [
          { wrong: 'Walking home, a fox was seen.', right: 'Walking home, I saw a fox.', explanation: 'Ega mos kelishi shart.' },
        ],
        summary: '-ing = faol, -ed = majhul; ega mos kelishi kerak',
      },
    ],
  },
  {
    slug: 'cleft-sentences',
    order: 29,
    level: 'B2',
    translations: [
      {
        lang: 'en',
        title: 'Cleft Sentences',
        explanation:
          'Cleft sentences emphasize one part of a sentence by splitting it in two. It-clefts focus on the subject or object; wh-clefts focus on time, place, reason or manner.',
        formula: 'It + be + emphasized part + that/who clause  |  What/When/Where + clause + be + …',
        examples: [
          { en: 'It was John who broke the window.', translation: 'Именно Джон разбил окно.' },
          { en: 'What I need is a holiday.', translation: 'Что мне нужно — это отпуск.' },
        ],
        commonMistakes: [
          { wrong: 'It John who broke…', right: 'It was John who broke…', explanation: 'Need be after It: It was/were…' },
        ],
        summary: 'It was…that / What…is — выделение важной части фразы',
      },
      {
        lang: 'ru',
        title: 'Расщеплённые предложения (Cleft Sentences)',
        explanation:
          'Расщеплённые предложения делят фразу надвое, чтобы выделить важную часть. It-cleft выделяет подлежащее или дополнение; wh-cleft — время, место, причину или образ действия.',
        formula: 'It + be + выделенная часть + that/who  |  What/When/Where + … + be',
        examples: [
          { en: 'It was John who broke the window.', translation: 'Именно Джон разбил окно.' },
          { en: 'What I need is a holiday.', translation: 'Что мне нужно — это отпуск.' },
        ],
        commonMistakes: [
          { wrong: 'It John who broke…', right: 'It was John who broke…', explanation: 'После It нужен be: It was/were.' },
        ],
        summary: 'It was…that / What…is — выделение важной части',
      },
      {
        lang: 'uz',
        title: 'Cleft Sentences (ajratilgan gaplar)',
        explanation:
          'Cleft gaplar muhim qismini ajratib ko\'rsatish uchun gapni ikkiga bo\'ladi. It-cleft — ega yoki to\'ldiruvchini, wh-cleft — vaqt, joy, sababni ajratadi.',
        formula: 'It + be + ajratilgan qism + that/who  |  What/When/Where + … + be',
        examples: [
          { en: 'It was John who broke the window.', translation: 'Derazani aynan Jon sindirgan.' },
          { en: 'What I need is a holiday.', translation: 'Menga kerak bo\'lgan narsa — ta\'til.' },
        ],
        commonMistakes: [
          { wrong: 'It John who broke…', right: 'It was John who broke…', explanation: 'It dan keyin be kerak: It was/were.' },
        ],
        summary: 'It was…that / What…is — muhim qismni ajratish',
      },
    ],
  },
  {
    slug: 'wish-if-only',
    order: 30,
    level: 'B2',
    translations: [
      {
        lang: 'en',
        title: 'Wish / If Only',
        explanation:
          'Wish and if only express regrets and unreal wishes. Present wish → past simple; past regret → past perfect; future wish → would/could + verb.',
        formula: 'wish/if only + past simple (now)  |  + had + V3 (past)  |  + would/could + V (future)',
        examples: [
          { en: 'I wish I had a car. (= but I don\'t)', translation: 'Жаль, у меня нет машины.' },
          { en: 'If only I had studied harder. (= but I didn\'t)', translation: 'Если бы я тогда усерднее учился.' },
        ],
        commonMistakes: [
          { wrong: 'I wish I have a car.', right: 'I wish I had a car.', explanation: 'Wish about the present uses past simple.' },
          { wrong: 'I wish I would have more time. (general)', right: 'I wish I had more time.', explanation: 'General wish → had, not would have.' },
        ],
        summary: 'wish/if only + Past Simple (сейчас), had + V3 (прошлое), would + V (будущее)',
      },
      {
        lang: 'ru',
        title: 'Wish / If Only (пожелания и сожаления)',
        explanation:
          'Wish и if only выражают сожаления и нереальные желания. О настоящем — Past Simple; о прошлом — Past Perfect; о будущем — would/could + глагол.',
        formula: 'wish/if only + Past Simple (сейчас)  |  + had + V3 (прошлое)  |  + would/could + V (будущее)',
        examples: [
          { en: 'I wish I had a car.', translation: 'Жаль, у меня нет машины.' },
          { en: 'If only I had studied harder.', translation: 'Если бы я тогда усерднее учился.' },
        ],
        commonMistakes: [
          { wrong: 'I wish I have a car.', right: 'I wish I had a car.', explanation: 'О настоящем — Past Simple.' },
          { wrong: 'I wish I would have more time.', right: 'I wish I had more time.', explanation: 'Общее желание — had.' },
        ],
        summary: 'wish/if only + Past Simple (сейчас), had + V3 (прошлое), would + V (будущее)',
      },
      {
        lang: 'uz',
        title: 'Wish / If Only (istak va afsus)',
        explanation:
          'Wish va if only afsus va nereal istaklarni bildiradi. Hozirgi uchun — o‘tgan zamon; o‘tgan uchun — Past Perfect; kelajak uchun — would/could + fe\'l.',
        formula: 'wish/if only + o‘tgan zamon (hozir)  |  + had + V3 (o‘tgan)  |  + would/could + V (kelajak)',
        examples: [
          { en: 'I wish I had a car.', translation: 'Afsuski, mashinam yo\'q.' },
          { en: 'If only I had studied harder.', translation: 'Agar u payt qattiqroq o\'qiganimda.' },
        ],
        commonMistakes: [
          { wrong: 'I wish I have a car.', right: 'I wish I had a car.', explanation: 'Hozirgi istak uchun o‘tgan zamon.' },
          { wrong: 'I wish I would have more time.', right: 'I wish I had more time.', explanation: 'Umumiy istak — had.' },
        ],
        summary: 'wish/if only + o‘tgan zamon (hozir), had + V3 (o‘tgan), would + V (kelajak)',
      },
    ],
  },

  // ================= C1 =================
  {
    slug: 'subjunctive',
    order: 31,
    level: 'C1',
    translations: [
      {
        lang: 'en',
        title: 'Subjunctive & Formal Structures',
        explanation:
          'The mandative subjunctive uses the base form of the verb after verbs of demand, recommendation and necessity: suggest, recommend, insist, essential that + subject + base verb. It appears mainly in formal English.',
        formula: 'suggest/insist/essential that + subject + base verb (no -s, no to)',
        examples: [
          { en: 'The doctor suggested that he rest for a week.', translation: 'Врач посоветовал ему отдохнуть неделю.' },
          { en: 'It is essential that she be informed immediately.', translation: 'Необходимо, чтобы её немедленно проинформировали.' },
        ],
        commonMistakes: [
          { wrong: 'I suggest that he goes home.', right: 'I suggest that he go home.', explanation: 'Subjunctive uses the base form — no -s.' },
          { wrong: 'It is important that she to come.', right: 'It is important that she come.', explanation: 'No to and no -s after the subjunctive.' },
        ],
        summary: 'suggest/insist/essential that + подлежащее + базовая форма глагола',
      },
      {
        lang: 'ru',
        title: 'Сослагательное наклонение (Subjunctive)',
        explanation:
          'Mandative subjunctive использует начальную форму глагола после глаголов требования, рекомендации и необходимости: suggest, recommend, insist, essential that. Встречается в основном в формальном английском.',
        formula: 'suggest/insist/essential that + подлежащее + начальная форма V',
        examples: [
          { en: 'The doctor suggested that he rest for a week.', translation: 'Врач посоветовал ему отдохнуть неделю.' },
          { en: 'It is essential that she be informed immediately.', translation: 'Необходимо, чтобы её немедленно проинформировали.' },
        ],
        commonMistakes: [
          { wrong: 'I suggest that he goes home.', right: 'I suggest that he go home.', explanation: 'Subjunctive — начальная форма без -s.' },
          { wrong: 'It is important that she to come.', right: 'It is important that she come.', explanation: 'Без to и без -s.' },
        ],
        summary: 'suggest/insist/essential that + подлежащее + начальная форма V',
      },
      {
        lang: 'uz',
        title: 'Subjunctive (rasmiy shart)',
        explanation:
          'Mandative subjunctive talab, maslahat va zarurat fe\'llaridan keyin fe\'lning asosiy shaklini ishlatadi: suggest, recommend, insist, essential that. Asosan rasmiy ingliz tilida uchraydi.',
        formula: 'suggest/insist/essential that + ega + asosiy fe\'l shakli',
        examples: [
          { en: 'The doctor suggested that he rest for a week.', translation: 'Shifokor unga bir hafta dam olishni maslahat berdi.' },
          { en: 'It is essential that she be informed immediately.', translation: 'Uning darhol xabardor qilinishi zarur.' },
        ],
        commonMistakes: [
          { wrong: 'I suggest that he goes home.', right: 'I suggest that he go home.', explanation: 'Subjunctive — -s siz asosiy shakl.' },
          { wrong: 'It is important that she to come.', right: 'It is important that she come.', explanation: 'to va -s bo\'lmaydi.' },
        ],
        summary: 'suggest/insist/essential that + ega + asosiy fe\'l shakli',
      },
    ],
  },
  {
    slug: 'nominalization',
    order: 32,
    level: 'C1',
    translations: [
      {
        lang: 'en',
        title: 'Nominalization',
        explanation:
          'Nominalization turns verbs and adjectives into nouns — a key feature of formal and academic English. It makes writing objective and compact: decide → decision, develop → development, possible → possibility.',
        formula: 'verb → noun: decide → decision, develop → development, analyze → analysis',
        examples: [
          { en: 'The government\'s decision to raise taxes caused protest.', translation: 'Решение правительства поднять налоги вызвало протест.' },
          { en: 'Further analysis of the data is required.', translation: 'Требуется дальнейший анализ данных.' },
        ],
        commonMistakes: [
          { wrong: 'The develop of the city…', right: 'The development of the city…', explanation: 'Use the noun form: development, not the verb develop.' },
        ],
        summary: 'Глаголы/прилагательные → существительные: decide→decision, develop→development',
      },
      {
        lang: 'ru',
        title: 'Номинализация',
        explanation:
          'Номинализация превращает глаголы и прилагательные в существительные — ключевой приём формального и академического английского. decide → decision, develop → development, possible → possibility.',
        formula: 'глагол → существительное: decide → decision, develop → development',
        examples: [
          { en: 'The government\'s decision to raise taxes caused protest.', translation: 'Решение правительства поднять налоги вызвало протест.' },
          { en: 'Further analysis of the data is required.', translation: 'Требуется дальнейший анализ данных.' },
        ],
        commonMistakes: [
          { wrong: 'The develop of the city…', right: 'The development of the city…', explanation: 'Нужна форма существительного: development.' },
        ],
        summary: 'Глаголы/прилагательные → существительные: decide→decision, develop→development',
      },
      {
        lang: 'uz',
        title: 'Nominalization (otlashtirish)',
        explanation:
          'Nominalization fe\'l va sifatlarni otlarga aylantiradi — rasmiy va akademik ingliz tilining asosiy uslubi. decide → decision, develop → development.',
        formula: 'fe\'l → ot: decide → decision, develop → development',
        examples: [
          { en: 'The government\'s decision to raise taxes caused protest.', translation: 'Soliqlarni oshirish to\'g\'risidagi hukumat qarori norozilik keltirib chiqardi.' },
          { en: 'Further analysis of the data is required.', translation: 'Ma\'lumotlarni yanada tahlil qilish talab qilinadi.' },
        ],
        commonMistakes: [
          { wrong: 'The develop of the city…', right: 'The development of the city…', explanation: 'Ot shakli kerak: development.' },
        ],
        summary: 'Fe\'l/sifat → ot: decide→decision, develop→development',
      },
    ],
  },
  {
    slug: 'ellipsis-substitution',
    order: 33,
    level: 'C1',
    translations: [
      {
        lang: 'en',
        title: 'Ellipsis & Substitution',
        explanation:
          'Ellipsis omits words that are obvious from context; substitution replaces them with so, not, one/ones, do so or the like. Both make speech and writing concise and natural.',
        formula: 'I like tea, but John doesn\'t.  |  "Is it raining?" — "I think so."',
        examples: [
          { en: 'She can speak French, and I can too. / She can, and so can I.', translation: 'Она говорит по-французски, и я тоже могу.' },
          { en: '"Do you want coffee?" — "I\'d rather not."', translation: '«Хочешь кофе?» — «Я бы не хотел».' },
        ],
        commonMistakes: [
          { wrong: 'I like tea, but John doesn\'t like.', right: 'I like tea, but John doesn\'t.', explanation: 'Ellipsis — drop the repeated verb entirely.' },
        ],
        summary: 'so / not / one / do so — замена и пропуск повторов',
      },
      {
        lang: 'ru',
        title: 'Эллипсис и замещение (Ellipsis & Substitution)',
        explanation:
          'Эллипсис опускает очевидные из контекста слова; замещение заменяет их на so, not, one/ones, do so. Оба приёма делают речь и письмо лаконичными.',
        formula: 'I like tea, but John doesn\'t.  |  "I think so."',
        examples: [
          { en: 'She can speak French, and I can too.', translation: 'Она говорит по-французски, и я тоже могу.' },
          { en: '"Do you want coffee?" — "I\'d rather not."', translation: '«Хочешь кофе?» — «Я бы не хотел».' },
        ],
        commonMistakes: [
          { wrong: 'I like tea, but John doesn\'t like.', right: 'I like tea, but John doesn\'t.', explanation: 'Эллипсис — опускаем повтор глагола полностью.' },
        ],
        summary: 'so / not / one / do so — замещение и пропуск повторов',
      },
      {
        lang: 'uz',
        title: 'Ellipsis va Substitution',
        explanation:
          'Ellipsis kontekstdan aniq so\'zlarni tushirib qoldiradi; substitution ularni so, not, one/ones, do so bilan almashtiradi. Ikkalasi nutq va yozuvni ixcham qiladi.',
        formula: 'I like tea, but John doesn\'t.  |  "I think so."',
        examples: [
          { en: 'She can speak French, and I can too.', translation: 'U fransuzcha gapiradi, men ham qila olaman.' },
          { en: '"Do you want coffee?" — "I\'d rather not."', translation: '«Qahva xohlaysizmi?» — «Xohlamasdim».' },
        ],
        commonMistakes: [
          { wrong: 'I like tea, but John doesn\'t like.', right: 'I like tea, but John doesn\'t.', explanation: 'Ellipsis — takror fe\'lni butunlay tushiramiz.' },
        ],
        summary: 'so / not / one / do so — takrorlarni almashtirish',
      },
    ],
  },
  {
    slug: 'discourse-markers',
    order: 34,
    level: 'C1',
    translations: [
      {
        lang: 'en',
        title: 'Discourse Markers & Linking',
        explanation:
          'Discourse markers connect ideas and guide the listener: addition (moreover, furthermore), contrast (however, nevertheless), cause (therefore, consequently), example (for instance), sequence (firstly, subsequently).',
        formula: 'however, moreover, therefore, for instance, firstly…',
        examples: [
          { en: 'The plan is risky; however, the rewards could be huge.', translation: 'План рискованный; однако награда может быть огромной.' },
          { en: 'Sales fell; consequently, the company cut jobs.', translation: 'Продажи упали; следовательно, компания сократила штаты.' },
        ],
        commonMistakes: [
          { wrong: 'He is rich, however he is unhappy.', right: 'He is rich; however, he is unhappy.', explanation: 'However as a connector takes a semicolon or new sentence.' },
        ],
        summary: 'however/moreover/therefore/for instance — связки идей',
      },
      {
        lang: 'ru',
        title: 'Дискурсивные маркеры и связки (Discourse Markers)',
        explanation:
          'Дискурсивные маркеры связывают идеи и направляют слушателя: добавление (moreover), противопоставление (however, nevertheless), причина (therefore), пример (for instance).',
        formula: 'however, moreover, therefore, for instance, firstly…',
        examples: [
          { en: 'The plan is risky; however, the rewards could be huge.', translation: 'План рискованный; однако награда может быть огромной.' },
          { en: 'Sales fell; consequently, the company cut jobs.', translation: 'Продажи упали; следовательно, компания сократила штаты.' },
        ],
        commonMistakes: [
          { wrong: 'He is rich, however he is unhappy.', right: 'He is rich; however, he is unhappy.', explanation: 'However как связка — с точкой с запятой или новым предложением.' },
        ],
        summary: 'however/moreover/therefore/for instance — связки идей',
      },
      {
        lang: 'uz',
        title: 'Discourse Markers (bog\'lovchilar)',
        explanation:
          'Discourse markerlar g\'oyalarni bog\'laydi va tinglovchini yo\'naltiradi: qo\'shish (moreover), zid (however, nevertheless), sabab (therefore), misol (for instance).',
        formula: 'however, moreover, therefore, for instance, firstly…',
        examples: [
          { en: 'The plan is risky; however, the rewards could be huge.', translation: 'Reja xavfli; ammo mukofot ulkan bo\'lishi mumkin.' },
          { en: 'Sales fell; consequently, the company cut jobs.', translation: 'Savdo tushdi; natijada kompaniya xodimlarni qisqartirdi.' },
        ],
        commonMistakes: [
          { wrong: 'He is rich, however he is unhappy.', right: 'He is rich; however, he is unhappy.', explanation: 'however bog\'lovchi sifatida nuqtali vergul yoki yangi gap bilan.' },
        ],
        summary: 'however/moreover/therefore/for instance — g\'oyalarni bog\'lash',
      },
    ],
  },
  {
    slug: 'passive-causative',
    order: 35,
    level: 'C1',
    translations: [
      {
        lang: 'en',
        title: 'Advanced Passive & Causative',
        explanation:
          'Beyond basic be + V3, advanced passives appear in all tenses and with modal verbs: is being built, has been reported, must be done. The causative have/get + object + V3 means arranging for someone else to do something.',
        formula: 'have/get + object + V3  (= arrange for someone to do it)',
        examples: [
          { en: 'I had my car serviced yesterday.', translation: 'Вчера мне обслужили машину (сделали это для меня).' },
          { en: 'The report must be submitted by Friday.', translation: 'Отчёт должен быть подан до пятницы.' },
        ],
        commonMistakes: [
          { wrong: 'I made my hair cut.', right: 'I had my hair cut.', explanation: 'Causative: have/get + object + V3.' },
        ],
        summary: 'have/get + object + V3 — «сделать так, чтобы кто-то сделал»',
      },
      {
        lang: 'ru',
        title: 'Продвинутый пассив и каузатив',
        explanation:
          'Помимо базового be + V3, продвинутый пассив встречается во всех временах и с модальными глаголами. Каузатив have/get + object + V3 означает «устроить, чтобы кто-то сделал».',
        formula: 'have/get + дополнение + V3 (= поручить кому-то сделать)',
        examples: [
          { en: 'I had my car serviced yesterday.', translation: 'Вчера мне обслужили машину.' },
          { en: 'The report must be submitted by Friday.', translation: 'Отчёт должен быть подан до пятницы.' },
        ],
        commonMistakes: [
          { wrong: 'I made my hair cut.', right: 'I had my hair cut.', explanation: 'Каузатив: have/get + дополнение + V3.' },
        ],
        summary: 'have/get + дополнение + V3 — «поручить сделать»',
      },
      {
        lang: 'uz',
        title: 'Kengaytirilgan passive va causative',
        explanation:
          'Oddiy be + V3 dan tashqari, kengaytirilgan passive barcha zamonlarda va modal fe\'llar bilan uchraydi. Causative have/get + object + V3 — birovga topshiriq berish ma\'nosini bildiradi.',
        formula: 'have/get + to\'ldiruvchi + V3 (= birovga qildirish)',
        examples: [
          { en: 'I had my car serviced yesterday.', translation: 'Kecha mashinamni servis qildirdim.' },
          { en: 'The report must be submitted by Friday.', translation: 'Hisobot juma kunigacha topshirilishi kerak.' },
        ],
        commonMistakes: [
          { wrong: 'I made my hair cut.', right: 'I had my hair cut.', explanation: 'Causative: have/get + to\'ldiruvchi + V3.' },
        ],
        summary: 'have/get + to\'ldiruvchi + V3 — «qildirib topshirish»',
      },
    ],
  },

  // ================= C2 =================
  {
    slug: 'formal-inversion',
    order: 36,
    level: 'C2',
    translations: [
      {
        lang: 'en',
        title: 'Formal Inversion & Negative Adverbials',
        explanation:
          'At C2 level, inversion extends beyond emphasis: negative adverbials (under no circumstances, at no time, little), conditional structures without if (had I known, were it not for, should you need), and place adverbials (into the room walked…).',
        formula: 'Under no circumstances + aux + S + V  |  Had I known… = If I had known…  |  Were it not for… = If it were not for…',
        examples: [
          { en: 'Under no circumstances should you open this door.', translation: 'Ни при каких обстоятельствах не открывайте эту дверь.' },
          { en: 'Had I known about the delay, I would have left earlier.', translation: 'Знай я о задержке, я бы уехал раньше.' },
          { en: 'Little did she know what awaited her.', translation: 'Мало она знала, что её ждёт.' },
        ],
        commonMistakes: [
          { wrong: 'Were I you I would apologize — mixed registers.', right: 'Were I you, I would apologize.', explanation: 'Formal inversion drops if and puts the verb first.' },
        ],
        summary: 'Had I…/Were it…/Should you… — formal inversion without if',
      },
      {
        lang: 'ru',
        title: 'Формальная инверсия и отрицательные наречия',
        explanation:
          'На уровне C2 инверсия выходит за рамки усиления: отрицательные наречия (under no circumstances, at no time, little), условные конструкции без if (had I known, were it not for, should you need) и обстоятельства места.',
        formula: 'Under no circumstances + aux + подл. + V  |  Had I known… = If I had known…',
        examples: [
          { en: 'Under no circumstances should you open this door.', translation: 'Ни при каких обстоятельствах не открывайте эту дверь.' },
          { en: 'Had I known about the delay, I would have left earlier.', translation: 'Знай я о задержке, я бы уехал раньше.' },
          { en: 'Little did she know what awaited her.', translation: 'Мало она знала, что её ждёт.' },
        ],
        commonMistakes: [
          { wrong: 'Were I you I would apologize — mixed registers.', right: 'Were I you, I would apologize.', explanation: 'Формальная инверсия убирает if и ставит глагол первым.' },
        ],
        summary: 'Had I…/Were it…/Should you… — формальная инверсия без if',
      },
      {
        lang: 'uz',
        title: 'Rasmiy inversion va inkor ravishlari',
        explanation:
          'C2 darajasida inversion urg\'ulashdan tashqariga chiqadi: inkor ravishlar (under no circumstances, at no time, little), if siz shartli konstruksiyalar (had I known, were it not for, should you need).',
        formula: 'Under no circumstances + yordamchi + ega + V  |  Had I known… = If I had known…',
        examples: [
          { en: 'Under no circumstances should you open this door.', translation: 'Hech qanday holatda bu eshikni ochmang.' },
          { en: 'Had I known about the delay, I would have left earlier.', translation: 'Kechikish haqida bilganimda, oldinroq ketgan bo\'lardim.' },
          { en: 'Little did she know what awaited her.', translation: 'U uni nima kutayotganini deyarli bilmasdi.' },
        ],
        commonMistakes: [
          { wrong: 'Were I you I would apologize — mixed registers.', right: 'Were I you, I would apologize.', explanation: 'Rasmiy inversion if ni olib tashlaydi va fe\'lni oldinga qo\'yadi.' },
        ],
        summary: 'Had I…/Were it…/Should you… — if siz rasmiy inversion',
      },
    ],
  },
  {
    slug: 'aspect-nuance',
    order: 37,
    level: 'C2',
    translations: [
      {
        lang: 'en',
        title: 'Aspect & Modal Nuance',
        explanation:
          'At C2 you choose between near-synonymous forms for precise meaning: be to vs be going to (formal arrangement vs intention), would rather vs prefer, keep + -ing (annoying habit), be about to, seem to. Aspect choice signals attitude and register.',
        formula: 'be to + V = formal arrangement  |  be going to = intention  |  would rather + V = preference',
        examples: [
          { en: 'The president is to visit the region next week.', translation: 'Президент должен посетить регион на следующей неделе (официально).' },
          { en: 'He keeps interrupting me — it is really annoying.', translation: 'Он постоянно меня перебивает — это раздражает.' },
          { en: 'I would rather not discuss it now.', translation: 'Я бы предпочёл не обсуждать это сейчас.' },
        ],
        commonMistakes: [
          { wrong: 'I would rather stay home than going out.', right: 'I would rather stay home than go out.', explanation: 'would rather + bare infinitive on both sides.' },
        ],
        summary: 'be to / be going to / would rather / keep + -ing — precise form choice',
      },
      {
        lang: 'ru',
        title: 'Нюансы вида и модальности (Aspect & Modal Nuance)',
        explanation:
          'На уровне C2 вы выбираете между почти синонимичными формами ради точного смысла: be to vs be going to, would rather vs prefer, keep + -ing (раздражающая привычка), be about to. Выбор вида сигналит об отношении и стиле.',
        formula: 'be to + V = официальное решение  |  be going to = намерение  |  would rather + V = предпочтение',
        examples: [
          { en: 'The president is to visit the region next week.', translation: 'Президент должен посетить регион на следующей неделе.' },
          { en: 'He keeps interrupting me.', translation: 'Он постоянно меня перебивает.' },
          { en: 'I would rather not discuss it now.', translation: 'Я бы предпочёл не обсуждать это сейчас.' },
        ],
        commonMistakes: [
          { wrong: 'I would rather stay home than going out.', right: 'I would rather stay home than go out.', explanation: 'would rather + инфинитив без to с обеих сторон.' },
        ],
        summary: 'be to / be going to / would rather / keep + -ing — точный выбор',
      },
      {
        lang: 'uz',
        title: 'Aspect va modal ohang (nuance)',
        explanation:
          'C2 da siz aniq ma\'no uchun deyarli sinonim shakllar orasidan tanlaysiz: be to vs be going to, would rather vs prefer, keep + -ing. Shakl tanlovi munosabat va uslubni bildiradi.',
        formula: 'be to + V = rasmiy kelishuv  |  be going to = niyat  |  would rather + V = afzal ko\'rish',
        examples: [
          { en: 'The president is to visit the region next week.', translation: 'Prezident keyingi hafta hududni ziyorat qilishi rejalashtirilgan.' },
          { en: 'He keeps interrupting me.', translation: 'U meni doimo so\'zini bo\'lib turadi.' },
          { en: 'I would rather not discuss it now.', translation: 'Men hozir buni muhokama qilmasdim.' },
        ],
        commonMistakes: [
          { wrong: 'I would rather stay home than going out.', right: 'I would rather stay home than go out.', explanation: 'would rather + to\'ldiriluvchsiz fe\'l ikkala tomonda.' },
        ],
        summary: 'be to / be going to / would rather / keep + -ing — aniq tanlov',
      },
    ],
  },
  {
    slug: 'hedging-politeness',
    order: 38,
    level: 'C2',
    translations: [
      {
        lang: 'en',
        title: 'Hedging & Diplomatic Language',
        explanation:
          'Hedging softens claims and disagreements — essential in academic and professional English. Devices: modal verbs (may, might, could), vague language (somewhat, rather, to some extent), and tentative phrases (it seems that, I am inclined to think, with respect).',
        formula: 'It seems that…  |  I am inclined to believe…  |  somewhat/rather/to a certain extent',
        examples: [
          { en: 'The results would seem to suggest a different interpretation.', translation: 'Результаты, похоже, указывают на другую интерпретацию.' },
          { en: 'I am not entirely convinced by your argument.', translation: 'Я не полностью убеждён вашим аргументом.' },
        ],
        commonMistakes: [
          { wrong: 'Your idea is wrong. (too blunt)', right: 'I see your point, though I have some reservations.', explanation: 'Hedge disagreement: acknowledge first, qualify second.' },
        ],
        summary: 'It seems / I am inclined to / somewhat — softening claims',
      },
      {
        lang: 'ru',
        title: 'Смягчение и дипломатичный язык (Hedging)',
        explanation:
          'Хеджирование смягчает утверждения и разногласия — обязательно в академическом и деловом английском. Средства: модальные глаголы, размытые слова (somewhat, rather) и осторожные обороты (it seems that, I am inclined to think).',
        formula: 'It seems that…  |  I am inclined to believe…  |  somewhat/rather/to a certain extent',
        examples: [
          { en: 'The results would seem to suggest a different interpretation.', translation: 'Результаты, похоже, указывают на другую интерпретацию.' },
          { en: 'I am not entirely convinced by your argument.', translation: 'Я не полностью убеждён вашим аргументом.' },
        ],
        commonMistakes: [
          { wrong: 'Your idea is wrong.', right: 'I see your point, though I have some reservations.', explanation: 'Смягчаем несогласие: сначала признание, потом оговорка.' },
        ],
        summary: 'It seems / I am inclined to / somewhat — смягчение утверждений',
      },
      {
        lang: 'uz',
        title: 'Hedging va diplomatik til',
        explanation:
          'Hedging da\'volarni va kelishmovchiliklarni yumshatadi — akademik va professional ingliz tilida zarur. Vositalar: modal fe\'llar, noaniq so\'zlar (somewhat, rather) va ehtiyotkor iboralar (it seems that).',
        formula: 'It seems that…  |  I am inclined to believe…  |  somewhat/rather/to a certain extent',
        examples: [
          { en: 'The results would seem to suggest a different interpretation.', translation: 'Natijalar, ko\'rinib turibdiki, boshqa talqinni taklif qiladi.' },
          { en: 'I am not entirely convinced by your argument.', translation: 'Men sizning dalilingizga to\'liq ishonmayapman.' },
        ],
        commonMistakes: [
          { wrong: 'Your idea is wrong.', right: 'I see your point, though I have some reservations.', explanation: 'Kelishmovchilikni yumshatish: avval tan olish, keyin ogohlantirish.' },
        ],
        summary: 'It seems / I am inclined to / somewhat — da\'volarni yumshatish',
      },
    ],
  },
  // ---------- A1 extension topics ----------
  {
    slug: 'object-pronouns',
    order: 15,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Object pronouns (me, him, her, us, them)',
        explanation:
          'Object pronouns replace a noun that receives the action. After verbs and prepositions we use me, you, him, her, it, us, them — not I/he/she.',
        formula: 'Subject → Object: I→me, he→him, she→her, we→us, they→them',
        examples: [
          { en: 'She loves me.', translation: 'Она любит меня.' },
          { en: 'I see him every day.', translation: 'Я вижу его каждый день.' },
          { en: 'Give it to her, please.', translation: 'Дай это ей, пожалуйста.' },
          { en: 'They invited us to dinner.', translation: 'Они пригласили нас на ужин.' },
        ],
        commonMistakes: [
          { wrong: 'She loves I.', right: 'She loves me.', explanation: 'After a verb use the object form "me".' },
          { wrong: 'Give it to she.', right: 'Give it to her.', explanation: 'After a preposition use "her".' },
          { wrong: 'He saw they.', right: 'He saw them.', explanation: 'Use "them" for more than one person.' },
        ],
        summary: 'After verbs/prepositions: me, him, her, us, them',
      },
      {
        lang: 'ru',
        title: 'Объектные местоимения (me, him, her, us, them)',
        explanation:
          'Объектные местоимения заменяют существительное, над которым совершается действие. После глаголов и предлогов используем me, you, him, her, it, us, them — не I/he/she.',
        formula: 'I→me, he→him, she→her, we→us, they→them',
        examples: [
          { en: 'She loves me.', translation: 'Она любит меня.' },
          { en: 'I see him every day.', translation: 'Я вижу его каждый день.' },
          { en: 'They invited us to dinner.', translation: 'Они пригласили нас на ужин.' },
        ],
        commonMistakes: [
          { wrong: 'She loves I.', right: 'She loves me.', explanation: 'После глагола — me.' },
          { wrong: 'Give it to she.', right: 'Give it to her.', explanation: 'После предлога — her.' },
        ],
        summary: 'После глаголов и предлогов: me, him, her, us, them',
      },
      {
        lang: 'uz',
        title: 'To‘ldiruvchi olmoshlar (me, him, her, us, them)',
        explanation:
          'To‘ldiruvchi olmoshlar harakat qilingan narsani almashtiradi. Feil va predloglardan keyin me, you, him, her, it, us, them ishlatamiz — I/he/she emas.',
        formula: 'I→me, he→him, she→her, we→us, they→them',
        examples: [
          { en: 'She loves me.', translation: 'U meni sevadi.' },
          { en: 'I see him every day.', translation: 'Men uni har kuni ko‘raman.' },
          { en: 'They invited us to dinner.', translation: 'Ular bizni kechki ovqatga taklif qildi.' },
        ],
        commonMistakes: [
          { wrong: 'She loves I.', right: 'She loves me.', explanation: 'Feildan keyin me ishlating.' },
          { wrong: 'Give it to she.', right: 'Give it to her.', explanation: 'Predlogdan keyin her ishlating.' },
        ],
        summary: 'Feil/predloglardan keyin: me, him, her, us, them',
      },
    ],
  },
  {
    slug: 'contractions',
    order: 16,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Contractions (I\'m, don\'t, can\'t)',
        explanation:
          'Contractions are short forms we use in everyday speech and writing. They join two words with an apostrophe: I am → I\'m, do not → don\'t, cannot → can\'t, it is → it\'s.',
        formula: 'I am→I\'m | do not→don\'t | does not→doesn\'t | cannot→can\'t | it is→it\'s',
        examples: [
          { en: 'I\'m a student.', translation: 'Я студент.' },
          { en: 'She doesn\'t like coffee.', translation: 'Она не любит кофе.' },
          { en: 'We can\'t come today.', translation: 'Мы не можем прийти сегодня.' },
          { en: 'It\'s a beautiful day.', translation: 'Прекрасный день.' },
        ],
        commonMistakes: [
          { wrong: 'I amn\'t happy → I isn\'t happy confusion', right: 'I\'m not happy.', explanation: 'The negative of "I am" is "I\'m not", not "I aren\'t".' },
          { wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', explanation: 'With he/she/it use doesn\'t.' },
        ],
        summary: 'I\'m, don\'t, doesn\'t, can\'t, it\'s — short everyday forms',
      },
      {
        lang: 'ru',
        title: 'Сокращения (I\'m, don\'t, can\'t)',
        explanation:
          'Сокращения — короткие формы для разговорной речи и неформального письма. Два слова соединяются апострофом: I am → I\'m, do not → don\'t, cannot → can\'t.',
        formula: 'I am→I\'m | do not→don\'t | does not→doesn\'t | cannot→can\'t',
        examples: [
          { en: 'I\'m a student.', translation: 'Я студент.' },
          { en: 'She doesn\'t like coffee.', translation: 'Она не любит кофе.' },
          { en: 'We can\'t come today.', translation: 'Мы не можем прийти сегодня.' },
        ],
        commonMistakes: [
          { wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', explanation: 'С he/she/it — doesn\'t.' },
          { wrong: 'I am not → I aren\'t', right: 'I\'m not', explanation: 'Отрицание "I am" — "I\'m not".' },
        ],
        summary: 'I\'m, don\'t, doesn\'t, can\'t — разговорные формы',
      },
      {
        lang: 'uz',
        title: 'Qisqartmalar (I\'m, don\'t, can\'t)',
        explanation:
          'Qisqartmalar kundalik nutq va yozuvda ishlatiladigan qisqa shakllar. Ikkita so‘z apostrof bilan birlashadi: I am → I\'m, do not → don\'t, cannot → can\'t.',
        formula: 'I am→I\'m | do not→don\'t | does not→doesn\'t | cannot→can\'t',
        examples: [
          { en: 'I\'m a student.', translation: 'Men o‘quvchiman.' },
          { en: 'She doesn\'t like coffee.', translation: 'U qahvani yoqtirmaydi.' },
          { en: 'We can\'t come today.', translation: 'Bugun kela olmaymiz.' },
        ],
        commonMistakes: [
          { wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', explanation: 'he/she/it bilan doesn\'t.' },
        ],
        summary: 'I\'m, don\'t, doesn\'t, can\'t — qisqa shakllar',
      },
    ],
  },
  {
    slug: 'possessives',
    order: 17,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Possessives (my, your, his, her... and \'s)',
        explanation:
          'Possessive adjectives show who something belongs to: my, your, his, her, its, our, their. For names and singular nouns we add \'s: Anna\'s book, my brother\'s car.',
        formula: 'my/your/his/her/its/our/their + noun | name + \'s',
        examples: [
          { en: 'This is my bag.', translation: 'Это моя сумка.' },
          { en: 'Her name is Anna.', translation: 'Её зовут Анна.' },
          { en: 'Tom\'s phone is new.', translation: 'Телефон Тома новый.' },
          { en: 'Their house is big.', translation: 'Их дом большой.' },
        ],
        commonMistakes: [
          { wrong: 'This is mine bag.', right: 'This is my bag.', explanation: 'Before a noun use "my", not "mine".' },
          { wrong: 'The dog\'s it bone.', right: 'The dog\'s bone.', explanation: 'Use \'s for the owner: the dog\'s bone.' },
        ],
        summary: 'my/your/his/her/its/our/their + noun; name + \'s',
      },
      {
        lang: 'ru',
        title: 'Притяжательные местоимения (my, your, his... и \'s)',
        explanation:
          'Притяжательные прилагательные показывают принадлежность: my, your, his, her, its, our, their. Для имён и единственного числа добавляем \'s: Anna\'s book, my brother\'s car.',
        formula: 'my/your/his/her/its/our/their + сущ. | имя + \'s',
        examples: [
          { en: 'This is my bag.', translation: 'Это моя сумка.' },
          { en: 'Her name is Anna.', translation: 'Её зовут Анна.' },
          { en: 'Tom\'s phone is new.', translation: 'Телефон Тома новый.' },
        ],
        commonMistakes: [
          { wrong: 'This is mine bag.', right: 'This is my bag.', explanation: 'Перед существительным — my.' },
        ],
        summary: 'my/your/his/her/its/our/their + сущ.; имя + \'s',
      },
      {
        lang: 'uz',
        title: 'Egallik olmoshlari (my, your, his... va \'s)',
        explanation:
          'Egallik sifatlari egalikni ko‘rsatadi: my, your, his, her, its, our, their. Ismlar va birlik otlar uchun \'s qo‘shiladi: Anna\'s book, my brother\'s car.',
        formula: 'my/your/his/her/its/our/their + ot | ism + \'s',
        examples: [
          { en: 'This is my bag.', translation: 'Bu mening sumkam.' },
          { en: 'Her name is Anna.', translation: 'Uning ismi Anna.' },
          { en: 'Tom\'s phone is new.', translation: 'Tomning telefoni yangi.' },
        ],
        commonMistakes: [
          { wrong: 'This is mine bag.', right: 'This is my bag.', explanation: 'Ot oldidan my ishlating.' },
        ],
        summary: 'my/your/his/her/its/our/their + ot; ism + \'s',
      },
    ],
  },
  {
    slug: 'some-any',
    order: 18,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Some and any',
        explanation:
          'Use "some" in positive sentences and "any" in negative sentences and questions. Some = an amount we don\'t name; any = none or we don\'t know.',
        formula: '(+) some | (−/?) any',
        examples: [
          { en: 'I have some money.', translation: 'У меня есть немного денег.' },
          { en: 'I don\'t have any money.', translation: 'У меня нет денег.' },
          { en: 'Do you have any brothers?', translation: 'У тебя есть братья?' },
          { en: 'Would you like some tea?', translation: 'Хочешь чаю?' },
        ],
        commonMistakes: [
          { wrong: 'I don\'t have some money.', right: 'I don\'t have any money.', explanation: 'In negatives use "any".' },
          { wrong: 'Do you have some tea?', right: 'Do you have any tea?', explanation: 'In questions use "any" (except offers).' },
        ],
        summary: 'Positive → some; negative/question → any',
      },
      {
        lang: 'ru',
        title: 'Some и any',
        explanation:
          '"Some" используется в утвердительных предложениях, "any" — в отрицательных и вопросах. Some — какое-то количество; any — никакое или неизвестное.',
        formula: '(+) some | (−/?) any',
        examples: [
          { en: 'I have some money.', translation: 'У меня есть немного денег.' },
          { en: 'I don\'t have any money.', translation: 'У меня нет денег.' },
          { en: 'Do you have any brothers?', translation: 'У тебя есть братья?' },
        ],
        commonMistakes: [
          { wrong: 'I don\'t have some money.', right: 'I don\'t have any money.', explanation: 'В отрицаниях — any.' },
        ],
        summary: 'Утверждение → some; отрицание/вопрос → any',
      },
      {
        lang: 'uz',
        title: 'Some va any',
        explanation:
          '"Some" tasdiq gaplarda, "any" inkor va so‘roq gaplarda ishlatiladi. Some — nomalum miqdor; any — umuman yo‘q yoki noma\'lum.',
        formula: '(+) some | (−/?) any',
        examples: [
          { en: 'I have some money.', translation: 'Menda biroz pul bor.' },
          { en: 'I don\'t have any money.', translation: 'Menda hech pul yo‘q.' },
          { en: 'Do you have any brothers?', translation: 'Akangiz bormi?' },
        ],
        commonMistakes: [
          { wrong: 'I don\'t have some money.', right: 'I don\'t have any money.', explanation: 'Inkor gaplarda any.' },
        ],
        summary: 'Tasdiq → some; inkor/soroq → any',
      },
    ],
  },
  {
    slug: 'much-many',
    order: 19,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Much, many, a lot of',
        explanation:
          '"Many" goes with countable nouns (many books), "much" with uncountable nouns (much water). In everyday positive sentences we usually say "a lot of" for both.',
        formula: 'many + countable | much + uncountable | a lot of + both',
        examples: [
          { en: 'How many books do you have?', translation: 'Сколько у тебя книг?' },
          { en: 'I don\'t have much time.', translation: 'У меня мало времени.' },
          { en: 'We have a lot of friends.', translation: 'У нас много друзей.' },
        ],
        commonMistakes: [
          { wrong: 'much books', right: 'many books', explanation: 'Books can be counted → many.' },
          { wrong: 'many water', right: 'much water', explanation: 'Water cannot be counted → much.' },
        ],
        summary: 'many + исчисляемые, much + неисчисляемые, a lot of — оба',
      },
      {
        lang: 'ru',
        title: 'Much, many, a lot of',
        explanation:
          '"Many" — с исчисляемыми существительными (many books), "much" — с неисчисляемыми (much water). В обычной речи для обоих чаще говорят "a lot of".',
        formula: 'many + исчисл. | much + неисчисл. | a lot of + оба',
        examples: [
          { en: 'How many books do you have?', translation: 'Сколько у тебя книг?' },
          { en: 'I don\'t have much time.', translation: 'У меня мало времени.' },
          { en: 'We have a lot of friends.', translation: 'У нас много друзей.' },
        ],
        commonMistakes: [
          { wrong: 'much books', right: 'many books', explanation: 'Книги можно сосчитать → many.' },
        ],
        summary: 'many + исчисляемые, much + неисчисляемые, a lot of — оба',
      },
      {
        lang: 'uz',
        title: 'Much, many, a lot of',
        explanation:
          '"Many" sanaladigan otlar bilan (many books), "much" sanalmaydigan otlar bilan (much water). Kundalik nutqda ikkalasi uchun ham "a lot of" deymiz.',
        formula: 'many + sanaladigan | much + sanalmaydigan | a lot of + ikkalasi',
        examples: [
          { en: 'How many books do you have?', translation: 'Qancha kitobingiz bor?' },
          { en: 'I don\'t have much time.', translation: 'Vaqtim kam.' },
          { en: 'We have a lot of friends.', translation: 'Bizda ko‘p do‘st bor.' },
        ],
        commonMistakes: [
          { wrong: 'much books', right: 'many books', explanation: 'Kitoblarni sanash mumkin → many.' },
        ],
        summary: 'many + sanaladigan, much + sanalmaydigan, a lot of — ikkalasi',
      },
    ],
  },
  {
    slug: 'demonstratives',
    order: 20,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'This, that, these, those',
        explanation:
          'Use "this/these" for things near you and "that/those" for things far away. This/that go with singular nouns; these/those go with plural nouns.',
        formula: 'near: this (sg), these (pl) | far: that (sg), those (pl)',
        examples: [
          { en: 'This is my phone.', translation: 'Это мой телефон.' },
          { en: 'These are my keys.', translation: 'Это мои ключи.' },
          { en: 'That building is old.', translation: 'То здание старое.' },
          { en: 'Those shoes are expensive.', translation: 'Те туфли дорогие.' },
        ],
        commonMistakes: [
          { wrong: 'This are my books.', right: 'These are my books.', explanation: 'Plural → these.' },
          { wrong: 'That shoes are nice.', right: 'Those shoes are nice.', explanation: 'Plural → those.' },
        ],
        summary: 'Близко: this/these; далеко: that/those',
      },
      {
        lang: 'ru',
        title: 'This, that, these, those',
        explanation:
          '"This/these" — для предметов рядом, "that/those" — для далёких. This/that — с единственным числом, these/those — с множественным.',
        formula: 'рядом: this (ед.), these (мн.) | далеко: that (ед.), those (мн.)',
        examples: [
          { en: 'This is my phone.', translation: 'Это мой телефон.' },
          { en: 'These are my keys.', translation: 'Это мои ключи.' },
          { en: 'That building is old.', translation: 'То здание старое.' },
        ],
        commonMistakes: [
          { wrong: 'This are my books.', right: 'These are my books.', explanation: 'Множественное число → these.' },
        ],
        summary: 'Рядом: this/these; далеко: that/those',
      },
      {
        lang: 'uz',
        title: 'This, that, these, those',
        explanation:
          '"This/these" yaqin narsalar uchun, "that/those" uzoq narsalar uchun. This/that birlikda, these/those ko‘plikda ishlatiladi.',
        formula: 'yaqin: this (birlik), these (ko‘plik) | uzoq: that (birlik), those (ko‘plik)',
        examples: [
          { en: 'This is my phone.', translation: 'Bu mening telefonim.' },
          { en: 'These are my keys.', translation: 'Bular mening kalitlarim.' },
          { en: 'That building is old.', translation: 'U bino eski.' },
        ],
        commonMistakes: [
          { wrong: 'This are my books.', right: 'These are my books.', explanation: 'Ko‘plik → these.' },
        ],
        summary: 'Yaqin: this/these; uzoq: that/those',
      },
    ],
  },
  {
    slug: 'going-to',
    order: 21,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Going to (future plans)',
        explanation:
          'Use "going to" for plans and intentions we decided before speaking, and for predictions based on evidence now. Formula: am/is/are + going to + verb.',
        formula: 'am/is/are + going to + verb',
        examples: [
          { en: 'I am going to visit my grandmother.', translation: 'Я собираюсь навестить бабушку.' },
          { en: 'We are going to watch a film tonight.', translation: 'Мы собираемся смотреть фильм вечером.' },
          { en: 'Look at the clouds — it is going to rain.', translation: 'Посмотри на облака — будет дождь.' },
        ],
        commonMistakes: [
          { wrong: 'I going to study.', right: 'I am going to study.', explanation: 'Need "am/is/are" before going to.' },
          { wrong: 'She going to buy a car.', right: 'She is going to buy a car.', explanation: 'With she use "is".' },
        ],
        summary: 'am/is/are + going to + verb — планы и намерения',
      },
      {
        lang: 'ru',
        title: 'Going to (планы на будущее)',
        explanation:
          '"Going to" — для планов и намерений, решённых заранее, и для предсказаний по видимым признакам. Формула: am/is/are + going to + глагол.',
        formula: 'am/is/are + going to + глагол',
        examples: [
          { en: 'I am going to visit my grandmother.', translation: 'Я собираюсь навестить бабушку.' },
          { en: 'We are going to watch a film tonight.', translation: 'Мы собираемся смотреть фильм вечером.' },
          { en: 'Look at the clouds — it is going to rain.', translation: 'Посмотри на облака — будет дождь.' },
        ],
        commonMistakes: [
          { wrong: 'I going to study.', right: 'I am going to study.', explanation: 'Нужны am/is/are перед going to.' },
        ],
        summary: 'am/is/are + going to + глагол — планы',
      },
      {
        lang: 'uz',
        title: 'Going to (kelajak rejalari)',
        explanation:
          '"Going to" oldindan qaror qilingan rejalar va aniq belgilarga asoslangan bashoratlar uchun. Formula: am/is/are + going to + feil.',
        formula: 'am/is/are + going to + feil',
        examples: [
          { en: 'I am going to visit my grandmother.', translation: 'Men buvimni ko‘rishga bormoqchiman.' },
          { en: 'We are going to watch a film tonight.', translation: 'Bugun kechqurun film ko‘ramiz.' },
          { en: 'Look at the clouds — it is going to rain.', translation: 'Bulutlarga qarang — yomg‘ir yog‘adi.' },
        ],
        commonMistakes: [
          { wrong: 'I going to study.', right: 'I am going to study.', explanation: 'going to oldidan am/is/are kerak.' },
        ],
        summary: 'am/is/are + going to + feil — rejalar',
      },
    ],
  },
  {
    slug: 'should',
    order: 22,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Should (advice)',
        explanation:
          '"Should" gives advice or says what is a good idea. Formula: subject + should + verb. Negative: should not (shouldn\'t). It is the same for all persons.',
        formula: 'subject + should + verb | shouldn\'t = should not',
        examples: [
          { en: 'You should drink more water.', translation: 'Тебе стоит пить больше воды.' },
          { en: 'We should leave early.', translation: 'Нам лучше уйти рано.' },
          { en: 'You shouldn\'t smoke here.', translation: 'Здесь нельзя курить.' },
        ],
        commonMistakes: [
          { wrong: 'He shoulds sleep more.', right: 'He should sleep more.', explanation: 'Should never changes: he should, not he shoulds.' },
          { wrong: 'You should to go.', right: 'You should go.', explanation: 'After should use the base verb, no "to".' },
        ],
        summary: 'should + глагол — совет; shouldn\'t — не стоит',
      },
      {
        lang: 'ru',
        title: 'Should (совет)',
        explanation:
          '"Should" даёт совет или говорит, что хорошо бы сделать. Формула: подлежащее + should + глагол. Отрицание: shouldn\'t. Форма одна для всех лиц.',
        formula: 'подлежащее + should + глагол | shouldn\'t = should not',
        examples: [
          { en: 'You should drink more water.', translation: 'Тебе стоит пить больше воды.' },
          { en: 'We should leave early.', translation: 'Нам лучше уйти рано.' },
          { en: 'You shouldn\'t smoke here.', translation: 'Здесь нельзя курить.' },
        ],
        commonMistakes: [
          { wrong: 'He shoulds sleep more.', right: 'He should sleep more.', explanation: 'Should не меняется.' },
          { wrong: 'You should to go.', right: 'You should go.', explanation: 'После should — глагол без to.' },
        ],
        summary: 'should + глагол — совет; shouldn\'t — не стоит',
      },
      {
        lang: 'uz',
        title: 'Should (maslahat)',
        explanation:
          '"Should" maslahat yoki nima yaxshi ekanini bildiradi. Formula: ega + should + feil. Inkori: shouldn\'t. Barcha shaxslar uchun bir xil.',
        formula: 'ega + should + feil | shouldn\'t = should not',
        examples: [
          { en: 'You should drink more water.', translation: 'Ko‘proq suv ichganingiz yaxshi.' },
          { en: 'We should leave early.', translation: 'Erta ketganimiz yaxshi.' },
          { en: 'You shouldn\'t smoke here.', translation: 'Bu yerda chekish mumkin emas.' },
        ],
        commonMistakes: [
          { wrong: 'He shoulds sleep more.', right: 'He should sleep more.', explanation: 'Should o‘zgarmaydi.' },
          { wrong: 'You should to go.', right: 'You should go.', explanation: 'should dan keyin to\'siz feil.' },
        ],
        summary: 'should + feil — maslahat; shouldn\'t — kerak emas',
      },
    ],
  },
  {
    slug: 'comparatives-superlatives',
    order: 23,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Comparatives and superlatives',
        explanation:
          'Comparatives compare two things: short adjectives + -er (taller), long adjectives + more (more beautiful). Superlatives pick the best of a group: the + -est or the most.',
        formula: 'tall→taller→the tallest | beautiful→more beautiful→the most beautiful',
        examples: [
          { en: 'My brother is taller than me.', translation: 'Мой брат выше меня.' },
          { en: 'This is the biggest house in town.', translation: 'Это самый большой дом в городе.' },
          { en: 'English is more interesting than math.', translation: 'Английский интереснее математики.' },
        ],
        commonMistakes: [
          { wrong: 'more taller', right: 'taller', explanation: 'Short adjectives take -er, not "more".' },
          { wrong: 'the most tall', right: 'the tallest', explanation: 'Short adjectives take -est.' },
        ],
        summary: '-er/more для сравнения двух; the -est/the most для группы',
      },
      {
        lang: 'ru',
        title: 'Сравнительная и превосходная степень',
        explanation:
          'Сравнительная степень сравнивает два предмета: короткие прилагательные + -er (taller), длинные + more (more beautiful). Превосходная выбирает лучший в группе: the + -est или the most.',
        formula: 'tall→taller→the tallest | beautiful→more beautiful→the most beautiful',
        examples: [
          { en: 'My brother is taller than me.', translation: 'Мой брат выше меня.' },
          { en: 'This is the biggest house in town.', translation: 'Это самый большой дом в городе.' },
          { en: 'English is more interesting than math.', translation: 'Английский интереснее математики.' },
        ],
        commonMistakes: [
          { wrong: 'more taller', right: 'taller', explanation: 'Короткие прилагательные — с -er.' },
          { wrong: 'the most tall', right: 'the tallest', explanation: 'Короткие прилагательные — с -est.' },
        ],
        summary: '-er/more для двух; the -est/the most для группы',
      },
      {
        lang: 'uz',
        title: 'Qiyosiy va ortiqcha daraja',
        explanation:
          'Qiyosiy daraja ikki narsani solishtiradi: qisqa sifatlar + -er (taller), uzun sifatlar + more (more beautiful). Ortirma daraja guruhdagi eng yaxshisini tanlaydi: the + -est yoki the most.',
        formula: 'tall→taller→the tallest | beautiful→more beautiful→the most beautiful',
        examples: [
          { en: 'My brother is taller than me.', translation: 'Akam mendan bo‘yi balandroq.' },
          { en: 'This is the biggest house in town.', translation: 'Bu shahardagi eng katta uy.' },
          { en: 'English is more interesting than math.', translation: 'Ingliz tili matematikadan qiziqarliroq.' },
        ],
        commonMistakes: [
          { wrong: 'more taller', right: 'taller', explanation: 'Qisqa sifatlarga -er qo‘shiladi.' },
          { wrong: 'the most tall', right: 'the tallest', explanation: 'Qisqa sifatlarga -est qo‘shiladi.' },
        ],
        summary: '-er/more ikkita narsa uchun; the -est/the most guruh uchun',
      },
    ],
  },
  {
    slug: 'imperatives',
    order: 24,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Imperatives (commands and requests)',
        explanation:
          'Imperatives give orders or make requests. They use the base verb with no subject: "Sit down!", "Open the window, please." Negative: don\'t + verb.',
        formula: 'Verb! | Don\'t + verb | please = softer',
        examples: [
          { en: 'Open the window, please.', translation: 'Открой окно, пожалуйста.' },
          { en: 'Don\'t be late!', translation: 'Не опаздывай!' },
          { en: 'Listen to the teacher.', translation: 'Слушай учителя.' },
        ],
        commonMistakes: [
          { wrong: 'You open the door.', right: 'Open the door.', explanation: 'Commands have no subject "you".' },
          { wrong: 'Don\'t to smoke.', right: 'Don\'t smoke.', explanation: 'After don\'t use the base verb, no "to".' },
        ],
        summary: 'Глагол без подлежащего — команда; don\'t + глагол — запрет',
      },
      {
        lang: 'ru',
        title: 'Повелительное наклонение (команды и просьбы)',
        explanation:
          'Императивы дают приказы или просьбы. Используется начальная форма глагола без подлежащего: "Sit down!", "Open the window, please." Отрицание: don\'t + глагол.',
        formula: 'Глагол! | Don\'t + глагол | please = мягче',
        examples: [
          { en: 'Open the window, please.', translation: 'Открой окно, пожалуйста.' },
          { en: 'Don\'t be late!', translation: 'Не опаздывай!' },
          { en: 'Listen to the teacher.', translation: 'Слушай учителя.' },
        ],
        commonMistakes: [
          { wrong: 'You open the door.', right: 'Open the door.', explanation: 'В команде нет "you".' },
          { wrong: 'Don\'t to smoke.', right: 'Don\'t smoke.', explanation: 'После don\'t — глагол без to.' },
        ],
        summary: 'Глагол без подлежащего — команда; don\'t + глагол — запрет',
      },
      {
        lang: 'uz',
        title: 'Buyruq mayli (buyruqlar va iltimoslar)',
        explanation:
          'Buyruq mayli buyruq yoki iltimos beradi. Egasiz asosiy feil ishlatiladi: "Sit down!", "Open the window, please." Inkori: don\'t + feil.',
        formula: 'Feil! | Don\'t + feil | please = yumshoq',
        examples: [
          { en: 'Open the window, please.', translation: 'Iltimos, derazani oching.' },
          { en: 'Don\'t be late!', translation: 'Kechikmang!' },
          { en: 'Listen to the teacher.', translation: 'O‘qituvchini tinglang.' },
        ],
        commonMistakes: [
          { wrong: 'You open the door.', right: 'Open the door.', explanation: 'Buyruqda "you" bo‘lmaydi.' },
          { wrong: 'Don\'t to smoke.', right: 'Don\'t smoke.', explanation: 'don\'t dan keyin to\'siz feil.' },
        ],
        summary: 'Egasiz feil — buyruq; don\'t + feil — taqiqlash',
      },
    ],
  },
  {
    slug: 'conjunctions',
    order: 25,
    level: 'A1',
    translations: [
      {
        lang: 'en',
        title: 'Basic conjunctions (and, but, because, so)',
        explanation:
          'Conjunctions join words and sentences. "And" adds, "but" shows contrast, "because" gives a reason, "so" shows a result. "Or" offers a choice.',
        formula: 'A and B | A, but B | because + reason | so + result',
        examples: [
          { en: 'I like tea and coffee.', translation: 'Я люблю чай и кофе.' },
          { en: 'She is small but strong.', translation: 'Она маленькая, но сильная.' },
          { en: 'I stayed home because it rained.', translation: 'Я остался дома, потому что шёл дождь.' },
          { en: 'It was late, so I went to bed.', translation: 'Было поздно, поэтому я лёг спать.' },
        ],
        commonMistakes: [
          { wrong: 'I like tea, and I like coffee → comma misuse is fine, but avoid "because...so" together', right: 'I stayed home because it rained.', explanation: 'Don\'t use "because" and "so" in the same sentence.' },
          { wrong: 'I am tired but I go to bed.', right: 'I am tired, so I go to bed.', explanation: 'Use "so" for results, "but" for contrast.' },
        ],
        summary: 'and — добавление, but — контраст, because — причина, so — результат',
      },
      {
        lang: 'ru',
        title: 'Базовые союзы (and, but, because, so)',
        explanation:
          'Союзы соединяют слова и предложения. "And" добавляет, "but" показывает контраст, "because" называет причину, "so" — результат. "Or" предлагает выбор.',
        formula: 'A and B | A, but B | because + причина | so + результат',
        examples: [
          { en: 'I like tea and coffee.', translation: 'Я люблю чай и кофе.' },
          { en: 'She is small but strong.', translation: 'Она маленькая, но сильная.' },
          { en: 'I stayed home because it rained.', translation: 'Я остался дома, потому что шёл дождь.' },
          { en: 'It was late, so I went to bed.', translation: 'Было поздно, поэтому я лёг спать.' },
        ],
        commonMistakes: [
          { wrong: 'because... so together', right: 'because it rained', explanation: 'Не используйте because и so в одном предложении.' },
        ],
        summary: 'and — добавление, but — контраст, because — причина, so — результат',
      },
      {
        lang: 'uz',
        title: 'Asosiy bog\'lovchilar (and, but, because, so)',
        explanation:
          'Bog\'lovchilar so\'z va gaplarni bog\'laydi. "And" qo\'shadi, "but" qarama-qarshilik, "because" sabab, "so" natija. "Or" tanlov taklif qiladi.',
        formula: 'A and B | A, but B | because + sabab | so + natija',
        examples: [
          { en: 'I like tea and coffee.', translation: 'Men choy va qahvani yoqtiraman.' },
          { en: 'She is small but strong.', translation: 'U kichkina, lekin kuchli.' },
          { en: 'I stayed home because it rained.', translation: 'Yomg\'ir yoqqani uchun uyda qoldim.' },
          { en: 'It was late, so I went to bed.', translation: 'Kech bo\'lgani uchun uxlashga bordim.' },
        ],
        commonMistakes: [
          { wrong: 'because... so birga', right: 'because it rained', explanation: 'because va so\'ni bir gapda ishlatmang.' },
        ],
        summary: 'and — qo\'shish, but — qarama-qarshilik, because — sabab, so — natija',
      },
    ],
  },
];
