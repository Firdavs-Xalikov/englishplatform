import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../common/decorators';

@ApiTags('admin')
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private prisma: PrismaService) {}

  // ---------- overview ----------
  @Get('stats')
  async stats() {
    const [
      users,
      lessons,
      vocabulary,
      exercises,
      facts,
      games,
      achievements,
      exams,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.lesson.count(),
      this.prisma.vocabulary.count(),
      this.prisma.exercise.count(),
      this.prisma.fact.count(),
      this.prisma.game.count(),
      this.prisma.achievement.count(),
      this.prisma.exam.count(),
    ]);
    const recentUsers = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, name: true, email: true, createdAt: true, xp: true },
    });
    return {
      users,
      lessons,
      vocabulary,
      exercises,
      facts,
      games,
      achievements,
      exams,
      recentUsers,
    };
  }

  // ---------- users ----------
  @Get('users')
  users(@Query('q') q?: string, @Query('page') page = '1') {
    const take = 25;
    const skip = (Number(page) - 1) * take;
    return this.prisma.user.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {},
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        level: true,
        xp: true,
        coins: true,
        createdAt: true,
        isActive: true,
      },
    });
  }

  @Patch('users/:id')
  async updateUser(@Param('id') id: string, @Body() body: any) {
    const allowed: any = {};
    for (const k of ['name', 'role', 'level', 'isActive', 'xp', 'coins']) {
      if (body[k] !== undefined) allowed[k] = body[k];
    }
    return this.prisma.user.update({ where: { id }, data: allowed });
  }

  // ---------- content: lessons ----------
  @Get('lessons')
  lessons(@Query('status') status?: string) {
    return this.prisma.lesson.findMany({
      where: status ? { status: status as any } : {},
      include: { world: true, _count: { select: { exercises: true } } },
      orderBy: [{ worldId: 'asc' }, { order: 'asc' }],
      take: 200,
    });
  }

  @Patch('lessons/:id')
  async updateLesson(@Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of [
      'slug',
      'order',
      'type',
      'status',
      'estimatedMinutes',
      'xpReward',
      'coinReward',
    ]) {
      if (body[k] !== undefined) data[k] = body[k];
    }
    return this.prisma.lesson.update({ where: { id }, data });
  }

  @Post('lessons/:id/exercises')
  async addExercise(@Param('id') lessonId: string, @Body() body: any) {
    if (!body.type || !body.prompt || !body.payload) {
      throw new BadRequestException('type, prompt, payload required');
    }
    const count = await this.prisma.exercise.count({ where: { lessonId } });
    return this.prisma.exercise.create({
      data: {
        lessonId,
        order: body.order ?? count,
        type: body.type,
        prompt: body.prompt,
        payload: body.payload,
        xpReward: body.xpReward ?? 5,
      },
    });
  }

  @Patch('exercises/:id')
  async updateExercise(@Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['order', 'type', 'prompt', 'payload', 'xpReward']) {
      if (body[k] !== undefined) data[k] = body[k];
    }
    return this.prisma.exercise.update({ where: { id }, data });
  }

  @Delete('exercises/:id')
  deleteExercise(@Param('id') id: string) {
    return this.prisma.exercise.delete({ where: { id } });
  }

  // ---------- vocabulary ----------
  @Get('vocabulary')
  vocab(@Query('q') q?: string, @Query('category') category?: string) {
    return this.prisma.vocabulary.findMany({
      where: {
        ...(q ? { word: { contains: q, mode: 'insensitive' } } : {}),
        ...(category ? { category } : {}),
      },
      include: { translations: true },
      take: 200,
    });
  }

  @Post('vocabulary')
  createVocab(@Body() body: any) {
    return this.prisma.vocabulary.create({
      data: {
        word: body.word,
        slug: body.slug ?? body.word.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        ipa: body.ipa,
        category: body.category ?? 'general',
        difficulty: body.difficulty ?? 1,
        memoryHint: body.memoryHint,
        example: body.example,
        status: body.status ?? 'DRAFT',
        translations: {
          create: (body.translations ?? []).map((t: any) => ({
            lang: t.lang,
            translation: t.translation,
            definition: t.definition,
            example: t.example,
            exampleTranslation: t.exampleTranslation,
          })),
        },
      },
    });
  }

  @Patch('vocabulary/:id')
  async updateVocab(@Param('id') id: string, @Body() body: any) {
    const { translations, ...data } = body;
    if (translations) {
      for (const t of translations) {
        await this.prisma.vocabularyTranslation.upsert({
          where: { vocabularyId_lang: { vocabularyId: id, lang: t.lang } },
          create: { vocabularyId: id, ...t },
          update: t,
        });
      }
    }
    const allowed: any = {};
    for (const k of [
      'word',
      'ipa',
      'audioUrl',
      'imageUrl',
      'category',
      'difficulty',
      'memoryHint',
      'example',
      'status',
    ]) {
      if (data[k] !== undefined) allowed[k] = data[k];
    }
    return this.prisma.vocabulary.update({ where: { id }, data: allowed });
  }

  // ---------- grammar ----------
  @Get('grammar')
  grammar() {
    return this.prisma.grammarTopic.findMany({
      include: { translations: true },
      orderBy: { order: 'asc' },
    });
  }

  @Patch('grammar/:id')
  async updateGrammar(@Param('id') id: string, @Body() body: any) {
    const { translations, ...data } = body;
    if (translations) {
      for (const t of translations) {
        await this.prisma.grammarTopicTranslation.upsert({
          where: { topicId_lang: { topicId: id, lang: t.lang } },
          create: { topicId: id, ...t },
          update: t,
        });
      }
    }
    const allowed: any = {};
    for (const k of ['slug', 'order', 'level', 'status']) {
      if (data[k] !== undefined) allowed[k] = data[k];
    }
    return this.prisma.grammarTopic.update({ where: { id }, data: allowed });
  }

  // ---------- facts ----------
  @Get('facts')
  facts(@Query('status') status?: string) {
    return this.prisma.fact.findMany({
      where: status ? { status: status as any } : {},
      include: { translations: true },
    });
  }

  @Post('facts')
  createFact(@Body() body: any) {
    return this.prisma.fact.create({
      data: {
        slug:
          body.slug ??
          body.title?.en
            ?.toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .slice(0, 60),
        category: body.category ?? 'general',
        imageUrl: body.imageUrl,
        source: body.source,
        status: body.status ?? 'DRAFT',
        translations: {
          create: (body.translations ?? []).map((t: any) => ({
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

  @Patch('facts/:id')
  async updateFact(@Param('id') id: string, @Body() body: any) {
    const { translations, ...data } = body;
    if (translations) {
      for (const t of translations) {
        await this.prisma.factTranslation.upsert({
          where: { factId_lang: { factId: id, lang: t.lang } },
          create: { factId: id, ...t },
          update: t,
        });
      }
    }
    const allowed: any = {};
    for (const k of ['slug', 'category', 'imageUrl', 'source', 'status']) {
      if (data[k] !== undefined) allowed[k] = data[k];
    }
    return this.prisma.fact.update({ where: { id }, data: allowed });
  }

  // ---------- achievements ----------
  @Get('achievements')
  achievements() {
    return this.prisma.achievement.findMany({
      include: { translations: true },
    });
  }

  @Post('achievements')
  createAchievement(@Body() body: any) {
    return this.prisma.achievement.create({
      data: {
        key: body.key,
        icon: body.icon ?? 'trophy',
        xpReward: body.xpReward ?? 0,
        coinReward: body.coinReward ?? 0,
        condition: body.condition ?? {},
        translations: {
          create: (body.translations ?? []).map((t: any) => ({
            lang: t.lang,
            title: t.title,
            description: t.description,
          })),
        },
      },
    });
  }

  // ---------- games ----------
  @Get('games')
  games() {
    return this.prisma.game.findMany();
  }

  @Patch('games/:id')
  async updateGame(@Param('id') id: string, @Body() body: any) {
    const allowed: any = {};
    for (const k of [
      'slug',
      'type',
      'difficulty',
      'xpReward',
      'coinReward',
      'status',
      'title',
      'description',
      'config',
    ]) {
      if (body[k] !== undefined) allowed[k] = body[k];
    }
    return this.prisma.game.update({ where: { id }, data: allowed });
  }

  // ---------- exams ----------
  @Get('exams')
  exams() {
    return this.prisma.exam.findMany({
      include: { _count: { select: { questions: true } } },
    });
  }

  @Patch('exams/:id')
  updateExam(@Param('id') id: string, @Body() body: any) {
    const allowed: any = {};
    for (const k of ['slug', 'level', 'title', 'status']) {
      if (body[k] !== undefined) allowed[k] = body[k];
    }
    return this.prisma.exam.update({ where: { id }, data: allowed });
  }

  @Post('exams/:id/questions')
  async addQuestion(@Param('id') examId: string, @Body() body: any) {
    const count = await this.prisma.question.count({ where: { examId } });
    const question = await this.prisma.question.create({
      data: {
        examId,
        order: body.order ?? count,
        type: body.type ?? 'MULTIPLE_CHOICE',
        prompt: body.prompt,
        payload: body.payload ?? {},
        points: body.points ?? 1,
      },
    });
    if (body.answers) {
      await this.prisma.answer.createMany({
        data: body.answers.map((a: any, i: number) => ({
          questionId: question.id,
          text: a.text,
          isCorrect: !!a.isCorrect,
          order: a.order ?? i,
        })),
      });
    }
    return question;
  }

  // ---------- audit ----------
  @Get('audit')
  audit(@Query('page') page = '1') {
    const take = 50;
    const skip = (Number(page) - 1) * take;
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }
}
