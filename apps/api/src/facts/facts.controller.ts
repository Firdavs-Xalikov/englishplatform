import { Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';

@ApiTags('facts')
@Controller('facts')
export class FactsController {
  constructor(private prisma: PrismaService) {}

  @Post(':id/read')
  async markRead(@CurrentUser() user: AuthUser, @Param('id') factId: string) {
    return this.prisma.factProgress.upsert({
      where: { userId_factId: { userId: user.id, factId } },
      create: { userId: user.id, factId },
      update: {},
    });
  }

  @Get('me/read')
  myRead(@CurrentUser() user: AuthUser) {
    return this.prisma.factProgress.findMany({ where: { userId: user.id } });
  }

  @Get('daily')
  async daily(@CurrentUser() user: AuthUser) {
    // deterministic daily pick: hash of date -> index into published facts
    const facts = await this.prisma.fact.findMany({
      where: { status: 'PUBLISHED' },
      include: { translations: true, progress: { where: { userId: user.id } } },
      orderBy: { slug: 'asc' },
    });
    if (facts.length === 0) return null;
    const day = Math.floor(Date.now() / 864e5);
    const fact = facts[day % facts.length];
    const read = fact.progress.length > 0;
    const t =
      fact.translations.find((x) => x.lang === 'en') ?? fact.translations[0];
    return {
      id: fact.id,
      slug: fact.slug,
      category: fact.category,
      imageUrl: fact.imageUrl,
      source: fact.source,
      read,
      title: t?.title,
      text: t?.text,
      question: t?.question,
      answer: t?.answer,
      vocab: t?.vocab ?? [],
    };
  }
}
