import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { AIProvider, ChatMessage } from './ai-provider.interface';
import { HttpAIProvider } from './http-ai.provider';
import { FallbackAIProvider } from './fallback-ai.provider';

export const SCENARIOS: Record<
  string,
  {
    title: Record<string, string>;
    prompt: string;
    opener: Record<string, string>;
  }
> = {
  greeting: {
    title: {
      en: 'Meeting a new person',
      ru: 'Знакомство',
      uz: 'Yangi odam bilan tanishish',
    },
    prompt:
      'You are a friendly person at an English corner. The student is an absolute beginner (A0-A1). Chat only in simple English. Use short sentences. If the student writes in Russian or Uzbek, gently reply in simple English and offer the translation in parentheses. Correct big mistakes gently after they finish a turn.',
    opener: {
      en: 'Hi! My name is Sam. What is your name?',
      ru: 'Hi! My name is Sam. What is your name?',
      uz: 'Hi! My name is Sam. What is your name?',
    },
  },
  food: {
    title: {
      en: 'Ordering food',
      ru: 'Заказ еды',
      uz: 'Ovqat buyurtma qilish',
    },
    prompt:
      'You are a waiter in a small cafe. The student is an absolute beginner (A0-A1). Speak only in simple English with very short sentences. Offer menu items: tea, coffee, water, bread, soup, cake. Ask what they want politely.',
    opener: {
      en: 'Hello! What would you like?',
      ru: 'Hello! What would you like?',
      uz: 'Hello! What would you like?',
    },
  },
  shopping: {
    title: {
      en: 'Buying clothes',
      ru: 'Покупка одежды',
      uz: 'Kiyim sotib olish',
    },
    prompt:
      'You are a shop assistant. The student is an absolute beginner (A0-A1). Use simple English only. Ask about size and color, suggest items: T-shirt, jacket, shoes, hat.',
    opener: {
      en: 'Hi! Can I help you?',
      ru: 'Hi! Can I help you?',
      uz: 'Hi! Can I help you?',
    },
  },
  directions: {
    title: {
      en: 'Asking for directions',
      ru: 'Как пройти',
      uz: 'Yo‘l so‘rash',
    },
    prompt:
      'You are a helpful local. The student is an absolute beginner (A0-A1). Use simple English only. Give directions with: go straight, turn left, turn right, next to, near.',
    opener: {
      en: 'Excuse me, do you need help?',
      ru: 'Excuse me, do you need help?',
      uz: 'Excuse me, do you need help?',
    },
  },
  hobbies: {
    title: {
      en: 'Talking about hobbies',
      ru: 'Разговор об увлечениях',
      uz: 'Qiziqishlar haqida suhbat',
    },
    prompt:
      'You are a friendly classmate. The student is an absolute beginner (A0-A1). Use simple English only. Ask about hobbies: reading, football, music, games, cooking.',
    opener: {
      en: 'Hi! Do you like sports?',
      ru: 'Hi! Do you like sports?',
      uz: 'Hi! Do you like sports?',
    },
  },
  family: {
    title: {
      en: 'Introducing family',
      ru: 'Знакомство с семьёй',
      uz: 'Oila bilan tanishish',
    },
    prompt:
      "You are a new friend visiting the student's home. The student is an absolute beginner (A0-A1). Use simple English only. Ask about family members: mother, father, sister, brother.",
    opener: {
      en: 'Hello! Is this your house? Wow, nice!',
      ru: 'Hello! Is this your house? Wow, nice!',
      uz: 'Hello! Is this your house? Wow, nice!',
    },
  },
};

const TUTOR_SYSTEM = `You are USHD, a friendly English tutor for absolute beginners (CEFR A0-A1).
Rules:
- Explain grammar in very simple words, in the student's UI language (en/ru/uz).
- Keep English examples short and level-appropriate.
- Never use advanced grammar terminology.
- Encourage the student to try making a sentence.
- When the student is inside a lesson, coach them: give hints and explanations first, reveal the answer only if they ask again.
- Be warm and motivating.`;

@Injectable()
export class AiService {
  private logger = new Logger(AiService.name);
  private provider: AIProvider;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    http: HttpAIProvider,
    fallback: FallbackAIProvider,
  ) {
    const mode = this.config.get<string>('AI_PROVIDER', 'none');
    this.provider =
      mode !== 'none' && this.config.get<string>('AI_API_KEY')
        ? http
        : fallback;
    this.logger.log(`AI provider: ${this.provider.name}`);
  }

  private async callProvider(messages: ChatMessage[]): Promise<string> {
    try {
      return await this.provider.chat(messages);
    } catch (e) {
      this.logger.warn(
        `AI provider failed, using fallback: ${(e as Error).message}`,
      );
      return this.provider.name === 'fallback'
        ? ''
        : new FallbackAIProvider().chat(messages);
    }
  }

  async tutor(
    userId: string,
    message: string,
    conversationId?: string,
    lang = 'en',
    context?: {
      lessonId?: string;
      exerciseId?: string;
      grammarSlug?: string;
      level?: string;
      currentAnswer?: string;
      action?: string;
    },
  ) {
    // Persistent student profile context — the tutor always knows who it's
    // talking to, even outside a lesson.
    const studentContext = await this.studentContext(userId, lang);
    let conv = conversationId
      ? await this.prisma.aIConversation.findFirst({
          where: { id: conversationId, userId, kind: 'TUTOR' },
        })
      : null;
    if (!conv) {
      conv = await this.prisma.aIConversation.create({
        data: { userId, kind: 'TUTOR', messages: [] },
      });
    }
    const history = (conv.messages as any[]).slice(-10) as ChatMessage[];

    // In-lesson teacher context: lesson topic, exercise, student level/answer.
    let lessonContext = '';
    if (
      context?.lessonId ||
      context?.exerciseId ||
      context?.grammarSlug
    ) {
      const parts: string[] = [];
      if (context.lessonId) {
        const lesson = await this.prisma.lesson.findUnique({
          where: { id: context.lessonId },
          include: { grammarTopic: { include: { translations: true } } },
        });
        if (lesson) {
          parts.push(`lesson "${lesson.slug}"`);
          const gt =
            lesson.grammarTopic?.translations?.find((t) => t.lang === lang) ??
            lesson.grammarTopic?.translations?.[0];
          if (gt?.title) parts.push(`grammar topic "${gt.title}"`);
        }
      }
      if (context.exerciseId) {
        const ex = await this.prisma.exercise.findUnique({
          where: { id: context.exerciseId },
        });
        if (ex)
          parts.push(
            `exercise type ${ex.type}, prompt ${JSON.stringify(ex.prompt)?.slice(0, 200)}`,
          );
      }
      if (context.grammarSlug) {
        const gt = await this.prisma.grammarTopic.findUnique({
          where: { slug: context.grammarSlug },
          include: { translations: true },
        });
        if (gt) {
          const tr =
            gt.translations.find((t) => t.lang === lang) ?? gt.translations[0];
          parts.push(
            `grammar reference "${gt.slug}"${tr?.title ? ` (${tr.title})` : ''}`,
          );
        }
      }
      if (context.level) parts.push(`student level ${context.level}`);
      if (context.currentAnswer)
        parts.push(`student's current answer: "${context.currentAnswer}"`);
      if (context.action)
        parts.push(`student tapped quick action: ${context.action}`);
      lessonContext = `\nLesson context: ${parts.join('; ')}.\nThe student is inside a lesson right now. Guide them toward the answer — prefer hints and explanations over revealing the full answer directly.`;
    }

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `${TUTOR_SYSTEM}\nUI language: ${lang}${studentContext}${lessonContext}`,
      },
      ...history,
      { role: 'user', content: message },
    ];

    const reply =
      this.provider.name === 'fallback'
        ? await this.provider.chat([
            {
              role: 'user',
              content: `${studentContext || lessonContext ? `[${studentContext}${lessonContext}] ` : ''}${message}`,
            },
          ])
        : await this.callProvider(messages);

    const updated = [
      ...history,
      { role: 'user' as const, content: message },
      { role: 'assistant' as const, content: reply },
    ];
    await this.prisma.aIConversation.update({
      where: { id: conv.id },
      data: { messages: updated.slice(-50) as any },
    });

    return { conversationId: conv.id, reply, provider: this.provider.name };
  }

  /**
   * Compact learner profile injected into every tutor call:
   * level, current lesson, weakest topics, recent mistakes, vocab progress.
   */
  private async studentContext(userId: string, lang: string) {
    try {
      const [user, progress, weak, mistakes, dictCount, dueCount, next] =
        await Promise.all([
          this.prisma.user.findUnique({
            where: { id: userId },
            select: { level: true },
          }),
          this.prisma.userProgress.count({
            where: { userId, status: 'COMPLETED' },
          }),
          this.prisma.topicMastery.findMany({
            where: { userId, attempts: { gte: 3 } },
            orderBy: { score: 'asc' },
            take: 3,
          }),
          this.prisma.userMistake.findMany({
            where: { userId, resolved: false },
            orderBy: { createdAt: 'desc' },
            take: 3,
            select: { question: true, correctAnswer: true },
          }),
          this.prisma.userDictionary.count({ where: { userId } }),
          this.prisma.vocabularyReview.count({
            where: { userId, dueAt: { lte: new Date() } },
          }),
          this.prisma.userProgress.findFirst({
            where: { userId, status: 'IN_PROGRESS' },
            orderBy: { completedAt: 'desc' },
            select: { lessonId: true },
          }),
        ]);

      const parts: string[] = [];
      parts.push(`CEFR level ${user?.level ?? 'unknown'}`);
      parts.push(`${progress} lessons completed`);
      parts.push(`${dictCount} words in personal dictionary`);
      parts.push(`${dueCount} vocabulary reviews due`);
      if (next?.lessonId) {
        const lesson = await this.prisma.lesson.findUnique({
          where: { id: next.lessonId },
          include: { translations: true },
        });
        const title =
          lesson?.translations?.find((t) => t.lang === lang)?.title ??
          lesson?.translations?.[0]?.title;
        if (title) parts.push(`currently studying lesson "${title}"`);
      }
      if (weak.length) {
        parts.push(
          `weakest topics: ${weak.map((w) => `${w.topicKey} (${w.score}%)`).join(', ')}`,
        );
      }
      if (mistakes.length) {
        parts.push(
          `recent open mistakes: ${mistakes
            .map((m) => `"${String(m.question).slice(0, 80)}"`)
            .join('; ')}`,
        );
      }
      return `\nStudent profile: ${parts.join('; ')}.`;
    } catch {
      return '';
    }
  }

  async scenarioMessage(userId: string, scenarioSlug: string, message: string) {
    const scenario = SCENARIOS[scenarioSlug];
    if (!scenario) return { error: 'Unknown scenario' };

    let conv = await this.prisma.aIConversation.findFirst({
      where: { userId, kind: 'SCENARIO', scenario: scenarioSlug },
      orderBy: { updatedAt: 'desc' },
    });
    if (!conv) {
      const opener = scenario.opener['en'];
      conv = await this.prisma.aIConversation.create({
        data: {
          userId,
          kind: 'SCENARIO',
          scenario: scenarioSlug,
          messages: [{ role: 'assistant', content: opener }],
          summary: opener,
        },
      });
      return {
        conversationId: conv.id,
        reply: opener,
        provider: this.provider.name,
        finished: false,
      };
    }

    const history = (conv.messages as any[]).slice(-12) as ChatMessage[];
    const messages: ChatMessage[] = [
      { role: 'system', content: scenario.prompt },
      ...history,
      { role: 'user', content: message },
    ];

    const reply = await this.callProvider(messages);
    const finished =
      /bye|goodbye|see you|thank you.*bye/i.test(reply) || history.length > 24;
    const updated = [
      ...history,
      { role: 'user' as const, content: message },
      { role: 'assistant' as const, content: reply },
    ];
    await this.prisma.aIConversation.update({
      where: { id: conv.id },
      data: { messages: updated.slice(-60) as any },
    });

    return {
      conversationId: conv.id,
      reply,
      provider: this.provider.name,
      finished,
    };
  }

  listConversations(userId: string) {
    return this.prisma.aIConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        kind: true,
        scenario: true,
        updatedAt: true,
        messages: true,
      },
      take: 20,
    });
  }

  listScenarios(lang = 'en') {
    return Object.entries(SCENARIOS).map(([slug, s]) => ({
      slug,
      title: s.title[lang] ?? s.title.en,
      description: '',
    }));
  }
}
