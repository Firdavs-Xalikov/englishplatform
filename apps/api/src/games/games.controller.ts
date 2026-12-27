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
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';

class GameResultDto {
  @IsInt() @Min(0) score!: number;
  @IsOptional() @IsInt() @Min(0) @Max(1000) questionsAnswered?: number;
  @IsOptional() @IsString() detail?: string; // JSON summary of mistakes
}

@ApiTags('games')
@Controller('games')
export class GamesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  games(@Query('lang') lang = 'en') {
    return this.prisma.game.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { slug: 'asc' },
    });
  }

  @Get(':slug')
  async game(@Param('slug') slug: string) {
    const game = await this.prisma.game.findUnique({ where: { slug } });
    if (!game || game.status !== 'PUBLISHED')
      throw new BadRequestException('Game not found');
    return game;
  }

  /**
   * Submit a game result. Rewards are computed server-side from game config
   * (score thresholds), never trusted from the client.
   */
  @Post(':slug/result')
  async submitResult(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
    @Body() dto: GameResultDto,
  ) {
    const game = await this.prisma.game.findUnique({ where: { slug } });
    if (!game || game.status !== 'PUBLISHED')
      throw new BadRequestException('Game not found');

    // Sanity cap: score cannot exceed questions answered * 100 (or a flat cap).
    const cap = dto.questionsAnswered ? dto.questionsAnswered * 100 : 5000;
    const score = Math.min(Math.max(0, dto.score), cap);

    const cfg = (game.config ?? {}) as any;
    const maxScore = cfg.maxScore ?? cap;
    const ratio = maxScore > 0 ? score / maxScore : 0;
    const xpEarned = Math.round(game.xpReward * Math.min(1, 0.25 + ratio));
    const coinsEarned = Math.round(game.coinReward * Math.min(1, 0.25 + ratio));

    const [result] = await this.prisma.$transaction([
      this.prisma.gameResult.create({
        data: {
          userId: user.id,
          gameId: game.id,
          gameSlug: slug,
          score,
          xpEarned,
          coinsEarned,
        },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          xp: { increment: xpEarned },
          coins: { increment: coinsEarned },
        },
      }),
      ...(xpEarned > 0
        ? [
            this.prisma.xPTransaction.create({
              data: {
                userId: user.id,
                amount: xpEarned,
                reason: 'GAME',
                sourceId: game.id,
              },
            }),
          ]
        : []),
      ...(coinsEarned > 0
        ? [
            this.prisma.coinTransaction.create({
              data: {
                userId: user.id,
                amount: coinsEarned,
                reason: 'GAME',
                sourceId: game.id,
              },
            }),
          ]
        : []),
    ]);

    return { resultId: result.id, score, xpEarned, coinsEarned };
  }

  @Get('me/results')
  myResults(@CurrentUser() user: AuthUser) {
    return this.prisma.gameResult.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
