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
import { IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';
import { pick } from '../content/i18n.util';

@ApiTags('gamification')
@Controller('gamification')
export class GamificationController {
  constructor(private prisma: PrismaService) {}

  @Get('achievements')
  async achievements(
    @CurrentUser() user: AuthUser,
    @Query('lang') lang = 'en',
  ) {
    const [all, earned] = await Promise.all([
      this.prisma.achievement.findMany({ include: { translations: true } }),
      this.prisma.userAchievement.findMany({ where: { userId: user.id } }),
    ]);
    const earnedIds = new Set(earned.map((e) => e.achievementId));
    return all.map((a) => {
      const t = pick(a.translations, lang);
      return {
        id: a.id,
        key: a.key,
        icon: a.icon,
        xpReward: a.xpReward,
        coinReward: a.coinReward,
        title: t?.title ?? a.key,
        description: t?.description ?? '',
        earned: earnedIds.has(a.id),
      };
    });
  }

  @Get('character')
  character(@CurrentUser() user: AuthUser) {
    return this.prisma.character.findUnique({ where: { userId: user.id } });
  }

  @Post('character')
  async updateCharacter(
    @CurrentUser() user: AuthUser,
    @Body() body: { name?: string; look?: any },
  ) {
    return this.prisma.character.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        name: body.name ?? 'Explorer',
        look: body.look ?? {},
      },
      update: { name: body.name, look: body.look },
    });
  }

  @Post('shop/buy')
  async buy(@CurrentUser() user: AuthUser, @Body() body: { itemId: string }) {
    const item = await this.prisma.virtualItem.findUnique({
      where: { id: body.itemId },
    });
    if (!item) throw new BadRequestException('Item not found');
    const existing = await this.prisma.userInventory.findUnique({
      where: { userId_itemId: { userId: user.id, itemId: item.id } },
    });
    if (existing) throw new BadRequestException('Already owned');
    const u = await this.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });
    if (u.coins < item.price) throw new BadRequestException('Not enough coins');

    const [inv] = await this.prisma.$transaction([
      this.prisma.userInventory.create({
        data: { userId: user.id, itemId: item.id },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { coins: { decrement: item.price } },
      }),
      this.prisma.coinTransaction.create({
        data: {
          userId: user.id,
          amount: -item.price,
          reason: 'SHOP',
          sourceId: item.id,
        },
      }),
    ]);
    return inv;
  }

  @Post('inventory/:itemId/equip')
  async equip(@CurrentUser() user: AuthUser, @Param('itemId') itemId: string) {
    const owned = await this.prisma.userInventory.findUnique({
      where: { userId_itemId: { userId: user.id, itemId } },
    });
    if (!owned) throw new BadRequestException('Item not owned');
    const item = await this.prisma.virtualItem.findUniqueOrThrow({
      where: { id: itemId },
    });
    await this.prisma.$transaction([
      this.prisma.userInventory.updateMany({
        where: { userId: user.id, item: { type: item.type } },
        data: { equipped: false },
      }),
      this.prisma.userInventory.update({
        where: { userId_itemId: { userId: user.id, itemId } },
        data: { equipped: true },
      }),
    ]);
    return { equipped: true };
  }

  @Get('inventory')
  inventory(@CurrentUser() user: AuthUser) {
    return this.prisma.userInventory.findMany({
      where: { userId: user.id },
      include: { item: { include: { translations: true } } },
    });
  }

  @Get('world')
  async world(@CurrentUser() user: AuthUser, @Query('lang') lang = 'en') {
    const worlds = await this.prisma.world.findMany({
      where: { status: 'PUBLISHED', course: { status: 'PUBLISHED' } },
      orderBy: [{ course: { order: 'asc' } }, { order: 'asc' }],
      include: {
        course: true,
        lessons: {
          where: { status: 'PUBLISHED' },
          orderBy: { order: 'asc' },
          select: {
            id: true,
            slug: true,
            order: true,
            type: true,
            estimatedMinutes: true,
            xpReward: true,
            coinReward: true,
            translations: true,
          },
        },
      },
    });
    const progress = await this.prisma.userProgress.findMany({
      where: { userId: user.id },
      select: { lessonId: true, status: true, score: true },
    });
    const progMap = new Map(progress.map((p) => [p.lessonId, p]));
    const userWorld = await this.prisma.userWorld.findUnique({
      where: { userId: user.id },
    });
    return {
      decor: userWorld?.decor ?? {},
      level: user.level,
      worlds: worlds.map((w) => {
        // unlock rule: world unlocked if it's the first world or all lessons of previous world completed
        const lessonsWithStatus = w.lessons.map((l) => {
          const p = progMap.get(l.id);
          return {
            ...l,
            title: pick(l.translations, lang)?.title ?? l.slug,
            translations: undefined,
            // free exploration: nothing is permanently locked; the adaptive
            // engine decides what to recommend next
            status: p?.status ?? 'AVAILABLE',
            score: p?.score ?? 0,
          };
        });
        const allDone = lessonsWithStatus.every(
          (l) => l.status === 'COMPLETED',
        );
        const anyDone = lessonsWithStatus.some((l) => l.status === 'COMPLETED');
        return {
          id: w.id,
          slug: w.slug,
          order: w.order,
          courseLevel: w.course.level,
          title: pickJsonT(w.title, lang),
          description: pickJsonT(w.description, lang),
          lessons: lessonsWithStatus,
          unlocked:
            w.order === 1 ||
            allDone ||
            (w.order > 1 && anyDone) ||
            userWorld?.worldId === w.id,
          completed: allDone,
        };
      }),
    };
  }

  @Post('world/decor')
  async setDecor(@CurrentUser() user: AuthUser, @Body() body: { decor: any }) {
    const firstWorld = await this.prisma.world.findFirst({
      where: { status: 'PUBLISHED' },
      orderBy: { order: 'asc' },
    });
    if (!firstWorld) throw new BadRequestException('No worlds');
    return this.prisma.userWorld.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        worldId: firstWorld.id,
        decor: body.decor ?? {},
      },
      update: { decor: body.decor ?? {} },
    });
  }

  @Get('stats')
  async stats(@CurrentUser() user: AuthUser) {
    const [
      u,
      lessons,
      words,
      reviews,
      mistakes,
      games,
      factsRead,
      achievements,
    ] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({
        where: { id: user.id },
        include: { streak: true },
      }),
      this.prisma.userProgress.count({
        where: { userId: user.id, status: 'COMPLETED' },
      }),
      this.prisma.userDictionary.count({ where: { userId: user.id } }),
      this.prisma.vocabularyReview.count({ where: { userId: user.id } }),
      this.prisma.userMistake.count({
        where: { userId: user.id, resolved: false },
      }),
      this.prisma.gameResult.count({ where: { userId: user.id } }),
      this.prisma.factProgress.count({ where: { userId: user.id } }),
      this.prisma.userAchievement.count({ where: { userId: user.id } }),
    ]);
    const weekly = await this.prisma.xPTransaction.groupBy({
      by: ['createdAt'],
      where: {
        userId: user.id,
        createdAt: { gte: new Date(Date.now() - 7 * 864e5) },
      },
      _sum: { amount: true },
    });
    return {
      xp: u.xp,
      coins: u.coins,
      level: u.level,
      streak: u.streak,
      lessonsCompleted: lessons,
      wordsLearned: words,
      wordsInReview: reviews,
      openMistakes: mistakes,
      gamesPlayed: games,
      factsRead,
      achievementsEarned: achievements,
      weeklyXp: weekly.map((w) => ({
        date: w.createdAt,
        xp: w._sum.amount ?? 0,
      })),
    };
  }
}

function pickJsonT(json: any, lang: string) {
  if (!json || typeof json !== 'object') return json;
  const l = lang.toLowerCase();
  return json[l] ?? json.en ?? Object.values(json)[0] ?? json;
}
