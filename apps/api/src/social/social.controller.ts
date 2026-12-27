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
import { IsString } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/types';

class FriendDto {
  @IsString() userId!: string;
}

@ApiTags('social')
@Controller('social')
export class SocialController {
  constructor(private prisma: PrismaService) {}

  @Get('leaderboard')
  async leaderboard(
    @CurrentUser() user: AuthUser,
    @Query('scope') scope = 'global',
  ) {
    const top = await this.prisma.user.findMany({
      where: { isActive: true },
      orderBy: { xp: 'desc' },
      take: 50,
      select: {
        id: true,
        name: true,
        xp: true,
        level: true,
        settings: { select: { publicProfile: true, socialPrivacy: true } },
        streak: { select: { current: true } },
      },
    });
    return top
      .filter((u) => u.settings?.publicProfile || u.id === user.id)
      .map((u, i) => ({
        rank: i + 1,
        name: u.name,
        xp: u.xp,
        level: u.level,
        streak: u.streak?.current ?? 0,
        isMe: u.id === user.id,
      }));
  }

  @Get('friends')
  async friends(@CurrentUser() user: AuthUser) {
    const [sent, received] = await Promise.all([
      this.prisma.friend.findMany({
        where: { requesterId: user.id },
        include: {
          addressee: {
            select: { id: true, name: true, xp: true, level: true },
          },
        },
      }),
      this.prisma.friend.findMany({
        where: { addresseeId: user.id },
        include: {
          requester: {
            select: { id: true, name: true, xp: true, level: true },
          },
        },
      }),
    ]);
    return {
      friends: sent
        .filter((f) => f.status === 'ACCEPTED')
        .map((f) => ({ id: f.id, user: f.addressee })),
      outgoing: sent
        .filter((f) => f.status === 'PENDING')
        .map((f) => ({ id: f.id, user: f.addressee })),
      incoming: received
        .filter((f) => f.status === 'PENDING')
        .map((f) => ({ id: f.id, user: f.requester })),
    };
  }

  @Post('friends/request')
  async sendRequest(@CurrentUser() user: AuthUser, @Body() dto: FriendDto) {
    if (dto.userId === user.id)
      throw new BadRequestException('Cannot friend yourself');
    const target = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });
    if (!target) throw new BadRequestException('User not found');
    // privacy: only allow if target accepts friends (publicProfile or friends scope)
    const targetSettings = await this.prisma.userSettings.findUnique({
      where: { userId: dto.userId },
    });
    if (
      targetSettings?.socialPrivacy === 'private' &&
      !targetSettings.publicProfile
    ) {
      // still allow request but mark pending; notification only
    }
    const existing = await this.prisma.friend.findFirst({
      where: {
        OR: [
          { requesterId: user.id, addresseeId: dto.userId },
          { requesterId: dto.userId, addresseeId: user.id },
        ],
      },
    });
    if (existing?.status === 'ACCEPTED')
      throw new BadRequestException('Already friends');
    if (existing) {
      // auto-accept if reverse pending request exists
      if (
        existing.requesterId === dto.userId &&
        existing.status === 'PENDING'
      ) {
        return this.prisma.friend.update({
          where: { id: existing.id },
          data: { status: 'ACCEPTED' },
        });
      }
      throw new BadRequestException('Request already sent');
    }
    const req = await this.prisma.friend.create({
      data: { requesterId: user.id, addresseeId: dto.userId },
    });
    await this.prisma.notification.create({
      data: {
        userId: dto.userId,
        type: 'FRIEND_REQUEST',
        payload: { fromUserId: user.id, fromName: user.name, friendId: req.id },
      },
    });
    return req;
  }

  @Post('friends/:id/accept')
  async accept(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const f = await this.prisma.friend.findUnique({ where: { id } });
    if (!f || f.addresseeId !== user.id)
      throw new BadRequestException('Not found');
    return this.prisma.friend.update({
      where: { id },
      data: { status: 'ACCEPTED' },
    });
  }

  @Post('friends/:id/remove')
  async remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const f = await this.prisma.friend.findUnique({ where: { id } });
    if (!f || (f.requesterId !== user.id && f.addresseeId !== user.id)) {
      throw new BadRequestException('Not found');
    }
    return this.prisma.friend.delete({ where: { id } });
  }

  @Get('notifications')
  notifications(@CurrentUser() user: AuthUser) {
    return this.prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  @Post('notifications/:id/read')
  async readNotification(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ) {
    return this.prisma.notification.updateMany({
      where: { id, userId: user.id },
      data: { readAt: new Date() },
    });
  }

  @Get('users/search')
  async searchUsers(@CurrentUser() user: AuthUser, @Query('q') q = '') {
    if (q.length < 2) return [];
    const users = await this.prisma.user.findMany({
      where: {
        isActive: true,
        name: { contains: q, mode: 'insensitive' },
        id: { not: user.id },
      },
      take: 10,
      select: { id: true, name: true, level: true, xp: true },
    });
    return users;
  }
}
