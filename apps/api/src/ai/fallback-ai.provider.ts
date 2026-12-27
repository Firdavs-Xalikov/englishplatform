import { Injectable } from '@nestjs/common';
import { AIProvider, ChatMessage } from './ai-provider.interface';

/**
 * Deterministic, curriculum-aware fallback tutor.
 * Used when no AI provider is configured or the provider fails.
 * It explains beginner grammar using the seeded grammar corpus and
 * answers with simple, level-appropriate templates in the UI language.
 */
@Injectable()
export class FallbackAIProvider implements AIProvider {
  name = 'fallback';

  private grammarCorpus: Record<
    string,
    { title: string; explanation: string; examples: string[] }
  > = {
    'to-be': {
      title: 'Verb "to be"',
      explanation:
        'We use am with I, is with he/she/it, and are with you/we/they. It is the most important verb in beginner English.',
      examples: [
        'I am happy.',
        'She is a student.',
        'They are friends.',
        'You are my friend.',
      ],
    },
    pronouns: {
      title: 'Subject pronouns',
      explanation:
        'Pronouns replace names: I, you, he, she, it, we, they. Use he for one man/boy, she for one woman/girl, it for things and animals.',
      examples: [
        'He is my brother.',
        'She is a teacher.',
        'It is a cat.',
        'We are students.',
      ],
    },
    articles: {
      title: 'Articles a / an / the',
      explanation:
        'Use "a" before a consonant sound and "an" before a vowel sound when you mention something for the first time. Use "the" when both people know which thing we mean.',
      examples: ['I see a cat.', 'She is an engineer.', 'The sun is big.'],
    },
    plural: {
      title: 'Plural nouns',
      explanation:
        'Most nouns add -s to become plural: cat -> cats, book -> books. Some are irregular: child -> children, person -> people.',
      examples: [
        'I have two cats.',
        'The books are red.',
        'We have three children.',
      ],
    },
    'present-simple': {
      title: 'Present Simple',
      explanation:
        "Present Simple is for habits and facts. Add -s/-es to the verb with he/she/it: He plays. She watches. Negative: does not (doesn't). Question: Do/Does + subject + verb.",
      examples: [
        'I play tennis.',
        'She plays tennis.',
        "He doesn't like coffee.",
        'Do you speak English?',
      ],
    },
    'present-continuous': {
      title: 'Present Continuous',
      explanation:
        'Present Continuous is for actions happening now. Use am/is/are + verb-ing: I am reading. She is cooking.',
      examples: [
        'I am reading a book.',
        'They are playing football.',
        "He isn't sleeping.",
      ],
    },
    'past-simple': {
      title: 'Past Simple',
      explanation:
        'Past Simple is for finished actions. Regular verbs add -ed: play -> played. Common irregular verbs: go -> went, see -> saw, eat -> ate.',
      examples: ['I played yesterday.', 'She went home.', 'We ate pizza.'],
    },
    can: {
      title: 'Can / cannot',
      explanation:
        "Can shows ability or permission. Negative: cannot (can't). Question: Can + subject + verb?",
      examples: ['I can swim.', "She can't fly.", 'Can you help me?'],
    },
    'there-is-are': {
      title: 'There is / There are',
      explanation:
        'Use "there is" with one thing and "there are" with many things: There is a book on the table. There are three books.',
      examples: [
        'There is a park near my house.',
        'There are many animals in the zoo.',
      ],
    },
    prepositions: {
      title: 'Prepositions of place and time',
      explanation:
        "In/on/at show place and time. At + time (at 5 o'clock), on + day (on Monday), in + month/year (in May).",
      examples: [
        'The cat is on the table.',
        "I wake up at 7 o'clock.",
        'We meet on Friday.',
      ],
    },
    questions: {
      title: 'Question words',
      explanation:
        'Question words: who (person), what (thing), where (place), when (time), why (reason), how (manner).',
      examples: ['Where do you live?', 'What is your name?', 'How are you?'],
    },
  };

  private greetings: Record<string, string> = {
    en: 'Hello! I am your USHD English tutor. Ask me about grammar, words, or English in general. For example: "Why do we say She is?"',
    ru: 'Привет! Я твой учитель английского USHD. Спрашивай меня о грамматике, словах или английском языке. Например: "Почему мы говорим She is?"',
    uz: 'Salom! Men USHD ingliz tili o‘qituvchingman. Grammatikа, so‘zlar yoki ingliz tili haqida so‘rang. Masalan: "Nega She is deyamiz?"',
  };

  async chat(messages: ChatMessage[]): Promise<string> {
    const last = messages[messages.length - 1]?.content ?? '';
    const lower = last.toLowerCase();
    const lang = this.detectLang(last);

    // greeting / help
    if (
      /\b(hi|hello|hey|привет|здравствуй|salom|Assalomu)\b/.test(lower) &&
      messages.length <= 2
    ) {
      return this.greetings[lang] ?? this.greetings.en;
    }

    // grammar question -> find topic
    for (const [key, topic] of Object.entries(this.grammarCorpus)) {
      if (lower.includes(key.replace(/-/g, ' ')) || lower.includes(key)) {
        return this.formatTopic(topic, lang);
      }
    }

    // "why she is not are" style questions
    if (
      lower.includes('she is') ||
      lower.includes('she are') ||
      lower.includes('is/are')
    ) {
      return this.formatTopic(this.grammarCorpus['to-be'], lang);
    }
    if (lower.includes('present simple') || lower.includes('present tense')) {
      return this.formatTopic(this.grammarCorpus['present-simple'], lang);
    }

    // in-lesson quick actions
    if (/\b(hint|подсказ|maslahat|clue)\b/i.test(lower)) {
      return this.wrap(
        lang,
        'Here is a hint: read the sentence slowly and think about which word fits the blank. You can do it — try once more!',
        'Подсказка: прочитай предложение медленно и подумай, какое слово подходит. У тебя получится — попробуй ещё раз!',
        'Maslahat: gapni sekin o‘qing va qaysi so‘z mos kelishini o‘ylab ko‘ring. Siz uddalayapsiz — yana urinib ko‘ring!',
      );
    }
    if (
      /\b(why.*wrong|incorrect|my answer|неправильно|noto‘g‘ri|xato)\b/i.test(
        lower,
      )
    ) {
      return this.wrap(
        lang,
        'Let us look at it together! Compare your answer with the rule you just learned. Try changing one small thing — often the fix is just one letter or word. What do you think?',
        'Давай разберём вместе! Сравни свой ответ с правилом, которое ты только что выучил. Часто достаточно изменить одно маленькое слово. Как думаешь?',
        'Keling, birga ko‘rib chiqamiz! Javobingizni hozirgina o‘rganilgan qoida bilan solishtiring. Ko‘pincha bitta kichik so‘zni o‘zgartirish kifoya. Nima deysiz?',
      );
    }
    if (/\b(explain|объясни|izoh|simpler|проще|osonroq)\b/i.test(lower)) {
      return this.wrap(
        lang,
        'Sure! Think of it like this: the rule is a small pattern that almost never changes. Find one example in the lesson, then try to make your own sentence with it.',
        'Конечно! Представь это как маленький шаблон, который почти никогда не меняется. Найди один пример в уроке и попробуй составить своё предложение.',
        'Albatta! Buni kichik andoza kabi tasavvur qiling — u deyarli o‘zgarmaydi. Darsdagi bitta misolni toping va o‘zingizning gapingizni tuzing.',
      );
    }

    // translation request: "how to say X" / "X 뜻" / "X deb"
    const translateMatch = last.match(
      /(?:how (?:do|to) (?:say|translate)|перевод|tarjima)/i,
    );
    if (translateMatch) {
      const word = last.split(/\s+/).pop() ?? '';
      return this.wrap(
        lang,
        `To say "${word}" — I can help you practice it! Try using it in a sentence. For example: "This is ${word}."`,
        `Чтобы сказать «${word}» — попробуй использовать его в предложении: "This is ${word}."`,
        `"${word}" degan so‘zni gapda ishlatib ko‘ring: "This is ${word}."`,
      );
    }

    // default: encourage practice
    return this.wrap(
      lang,
      'Great question! I am still learning new things too. Try asking me about a grammar topic like "to be", "present simple", or "articles". Or practice with a mini-game on your dashboard!',
      'Отличный вопрос! Я тоже многому учусь. Спроси меня о грамматике: "to be", "present simple" или "артикли". Или попробуй мини-игру на главной странице!',
      'Ajoyib savol! Men ham ko‘p narsaga o‘rganaman. Menga "to be", "present simple" yoki "artikllar" haqida so‘rang. Yoki bosh sahifadagi mini-o‘yinlarni sinab ko‘ring!',
    );
  }

  private formatTopic(
    topic: { title: string; explanation: string; examples: string[] },
    lang: string,
  ): string {
    const examples = topic.examples
      .slice(0, 3)
      .map((e) => `- ${e}`)
      .join('\n');
    const body = `**${topic.title}**\n\n${topic.explanation}\n\nExamples:\n${examples}\n\nNow you try: make one sentence using this grammar!`;
    if (lang === 'ru') {
      return `Отличный вопрос! Вот простое объяснение:\n\n${body}\n\nЕсли хочешь, я могу дать ещё упражнение.`;
    }
    if (lang === 'uz') {
      return `Ajoyib savol! Mana oddiy izoh:\n\n${body}\n\nXohlasangiz, yana mashq beraman.`;
    }
    return `Great question! Here is a simple explanation:\n\n${body}`;
  }

  private detectLang(text: string): string {
    if (/[а-яА-ЯёЁ]/.test(text)) return 'ru';
    if (/[o‘’ʻʼ]/.test(text) || /\b(va|uchun|bilan|men|siz)\b/i.test(text))
      return 'uz';
    return 'en';
  }

  private wrap(lang: string, en: string, ru: string, uz: string): string {
    if (lang === 'ru') return ru;
    if (lang === 'uz') return uz;
    return en;
  }
}
