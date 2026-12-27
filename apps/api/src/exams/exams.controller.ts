import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/types';
import { pickJson } from '../content/i18n.util';
import { gradeExercise } from '../progress/progress.controller';

@ApiTags('exams')
@Controller('exams')
export class ExamsController {
  constructor(private prisma: PrismaService) {}

  @Public()
  @Get()
  async list(@Query('lang') lang = 'en') {
    const exams = await this.prisma.exam.findMany({
      where: { status: 'PUBLISHED', slug: { not: 'placement' } },
      include: { _count: { select: { questions: true } } },
    });
    return exams.map((e) => ({
      id: e.id,
      slug: e.slug,
      level: e.level,
      title: pickJson(e.title, lang),
      questionCount: e._count.questions,
    }));
  }

  /** Placement test: the seeded 'placement' exam, excluded from the public exam list flow. */
  @Public()
  @Get('placement')
  async placement(@Query('lang') lang = 'en') {
    const exam = await this.prisma.exam.findUnique({
      where: { slug: 'placement' },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: { answers: { orderBy: { order: 'asc' } } },
        },
      },
    });
    if (!exam) throw new BadRequestException('Placement test not available');
    return {
      id: exam.id,
      slug: exam.slug,
      level: exam.level,
      title: pickJson(exam.title, lang),
      questions: exam.questions.map((q) => ({
        id: q.id,
        type: q.type,
        prompt: pickJson(q.prompt, lang),
        payload: stripSecrets(q.payload),
        points: q.points,
        answers: q.answers.map((a) => ({
          id: a.id,
          text: a.text,
          order: a.order,
        })),
      })),
    };
  }

  @Post('placement/submit')
  async submitPlacement(
    @CurrentUser() user: AuthUser,
    @Body() body: { answers: { questionId: string; answer: any }[] },
  ) {
    const exam = await this.prisma.exam.findUnique({
      where: { slug: 'placement' },
      include: { questions: { include: { answers: true } } },
    });
    if (!exam) throw new BadRequestException('Placement test not available');

    const answerMap = new Map(
      body.answers.map((a) => [a.questionId, a.answer]),
    );
    let correct = 0;
    for (const q of exam.questions) {
      const submitted = answerMap.get(q.id);
      const isCorrect =
        q.answers.length > 0
          ? q.answers.some(
              (ca) =>
                ca.id === submitted ||
                String(ca.text).toLowerCase() ===
                  String(submitted ?? '').toLowerCase(),
            )
          : gradeExercise({ type: q.type, payload: q.payload }, submitted)
              .correct;
      if (isCorrect) correct++;
    }
    const percent = exam.questions.length
      ? Math.round((correct / exam.questions.length) * 100)
      : 0;
    const { estimated, recommended } = estimateLevel(percent);

    await this.prisma.$transaction([
      this.prisma.userProfile.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          placementScore: percent,
          onboardingDone: true,
        },
        update: { placementScore: percent },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { xp: { increment: 10 } },
      }),
      this.prisma.xPTransaction.create({
        data: {
          userId: user.id,
          amount: 10,
          reason: 'PLACEMENT',
          sourceId: exam.id,
        },
      }),
    ]);

    return {
      score: percent,
      estimatedLevel: estimated,
      recommendedLevel: recommended,
      correct,
      total: exam.questions.length,
    };
  }

  /** Guest placement: grade the test without an account; returns the estimate only. */
  @Public()
  @Post('placement/guest')
  async submitPlacementGuest(
    @Body() body: { answers: { questionId: string; answer: any }[] },
  ) {
    const exam = await this.prisma.exam.findUnique({
      where: { slug: 'placement' },
      include: { questions: { include: { answers: true } } },
    });
    if (!exam) throw new BadRequestException('Placement test not available');
    const answerMap = new Map(
      body.answers.map((a) => [a.questionId, a.answer]),
    );
    let correct = 0;
    for (const q of exam.questions) {
      const submitted = answerMap.get(q.id);
      const isCorrect =
        q.answers.length > 0
          ? q.answers.some(
              (ca) =>
                ca.id === submitted ||
                String(ca.text).toLowerCase() ===
                  String(submitted ?? '').toLowerCase(),
            )
          : gradeExercise({ type: q.type, payload: q.payload }, submitted)
              .correct;
      if (isCorrect) correct++;
    }
    const percent = exam.questions.length
      ? Math.round((correct / exam.questions.length) * 100)
      : 0;
    const { estimated, recommended } = estimateLevel(percent);
    return {
      score: percent,
      estimatedLevel: estimated,
      recommendedLevel: recommended,
      correct,
      total: exam.questions.length,
    };
  }

  @Public()
  @Get(':id')
  async get(@Param('id') id: string, @Query('lang') lang = 'en') {
    const exam = await this.prisma.exam.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: { answers: { orderBy: { order: 'asc' } } },
        },
      },
    });
    if (!exam || exam.status !== 'PUBLISHED')
      throw new BadRequestException('Exam not found');
    return {
      id: exam.id,
      slug: exam.slug,
      level: exam.level,
      title: pickJson(exam.title, lang),
      questions: exam.questions.map((q) => ({
        id: q.id,
        type: q.type,
        prompt: pickJson(q.prompt, lang),
        payload: stripSecrets(q.payload),
        points: q.points,
        answers: q.answers.map((a) => ({
          id: a.id,
          text: a.text,
          order: a.order,
        })), // no isCorrect
      })),
    };
  }

  @Post(':id/submit')
  async submit(
    @CurrentUser() user: AuthUser,
    @Param('id') examId: string,
    @Body() body: { answers: { questionId: string; answer: any }[] },
  ) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: { include: { answers: true } } },
    });
    if (!exam || exam.status !== 'PUBLISHED')
      throw new BadRequestException('Exam not found');

    const answerMap = new Map(
      body.answers.map((a) => [a.questionId, a.answer]),
    );
    let earned = 0;
    let totalPoints = 0;
    const details: any[] = [];

    for (const q of exam.questions) {
      totalPoints += q.points;
      const submitted = answerMap.get(q.id);
      let correct = false;
      if (q.answers.length > 0) {
        // MCQ-style: submitted is answer id or text
        const correctAnswers = q.answers.filter((a) => a.isCorrect);
        correct = correctAnswers.some(
          (ca) =>
            ca.id === submitted ||
            String(ca.text).toLowerCase() ===
              String(submitted ?? '').toLowerCase(),
        );
      } else {
        correct = gradeExercise(
          { type: q.type, payload: q.payload },
          submitted,
        ).correct;
      }
      if (correct) earned += q.points;
      details.push({ questionId: q.id, answer: submitted, correct });
    }

    const percent =
      totalPoints === 0 ? 0 : Math.round((earned / totalPoints) * 100);
    const passed = percent >= 60;

    const existing = await this.prisma.examResult.findUnique({
      where: { userId_examId: { userId: user.id, examId } },
    });
    const result = existing
      ? await this.prisma.examResult.update({
          where: { id: existing.id },
          data: {
            score: earned,
            total: totalPoints,
            percent,
            passed,
            answers: details,
          },
        })
      : await this.prisma.examResult.create({
          data: {
            userId: user.id,
            examId,
            score: earned,
            total: totalPoints,
            percent,
            passed,
            answers: details,
          },
        });

    // XP + coins for passing; certificate on first pass
    let certificate: any = null;
    if (passed) {
      const firstPass = !existing || !existing.passed;
      const xp = firstPass ? 100 : 25;
      const coins = firstPass ? 50 : 10;
      await this.prisma.$transaction([
        this.prisma.user.update({
          where: { id: user.id },
          data: { xp: { increment: xp }, coins: { increment: coins } },
        }),
        this.prisma.xPTransaction.create({
          data: {
            userId: user.id,
            amount: xp,
            reason: 'EXAM',
            sourceId: examId,
          },
        }),
        this.prisma.coinTransaction.create({
          data: {
            userId: user.id,
            amount: coins,
            reason: 'EXAM',
            sourceId: examId,
          },
        }),
      ]);
      if (firstPass) {
        certificate = await this.prisma.certificate.create({
          data: {
            userId: user.id,
            examId,
            examResultId: result.id,
            code: `USH-${randomBytes(6).toString('hex').toUpperCase()}`,
            level: exam.level,
          },
        });
      } else {
        certificate = await this.prisma.certificate.findUnique({
          where: { examResultId: result.id },
        });
      }
    }

    return { result, certificate };
  }

  @Get('me/results')
  myResults(@CurrentUser() user: AuthUser) {
    return this.prisma.examResult.findMany({
      where: { userId: user.id },
      include: { exam: true, certificate: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get('me/certificates')
  myCertificates(@CurrentUser() user: AuthUser) {
    return this.prisma.certificate.findMany({
      where: { userId: user.id },
      include: { examResult: { include: { exam: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  }

  @Get('certificates/:code/verify')
  @Public()
  async verify(@Param('code') code: string) {
    const cert = await this.prisma.certificate.findUnique({
      where: { code },
      include: {
        user: { select: { name: true } },
        examResult: { include: { exam: true } },
      },
    });
    if (!cert) return { valid: false };
    return {
      valid: true,
      code: cert.code,
      level: cert.level,
      issuedAt: cert.issuedAt,
      studentName: cert.user.name,
      score: cert.examResult?.percent ?? null,
      examTitle: cert.examResult?.exam
        ? pickJson(cert.examResult.exam.title, 'en')
        : null,
    };
  }
}

/** Map a placement score to an estimated CEFR level + a recommended starting
 *  point clamped to levels that actually have published content (A0/A1). */
function estimateLevel(percent: number): {
  estimated: string;
  recommended: string;
} {
  const estimated =
    percent >= 80 ? 'B1' : percent >= 60 ? 'A2' : percent >= 40 ? 'A1' : 'A0';
  const recommended =
    estimated === 'B1' || estimated === 'A2' ? 'A1' : estimated;
  return { estimated, recommended };
}

const SECRET_KEYS = new Set([
  'solution',
  'solutions',
  'acceptedAnswers',
  'correct',
  'isCorrect',
  'answer',
]);
function stripSecrets(value: any): any {
  if (Array.isArray(value)) return value.map(stripSecrets);
  if (value && typeof value === 'object') {
    const out: any = {};
    for (const [k, v] of Object.entries(value)) {
      if (SECRET_KEYS.has(k)) continue;
      out[k] = stripSecrets(v);
    }
    return out;
  }
  return value;
}
