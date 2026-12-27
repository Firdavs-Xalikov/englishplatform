import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ContentModule } from './content/content.module';
import { ProgressModule } from './progress/progress.module';
import { GamificationModule } from './gamification/gamification.module';
import { GamesModule } from './games/games.module';
import { FactsModule } from './facts/facts.module';
import { ExamsModule } from './exams/exams.module';
import { AiModule } from './ai/ai.module';
import { SocialModule } from './social/social.module';
import { AdminModule } from './admin/admin.module';
import { AdaptiveModule } from './adaptive/adaptive.module';
import { JwtAuthGuard } from './common/jwt-auth.guard';
import { RolesGuard } from './common/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    ContentModule,
    ProgressModule,
    GamificationModule,
    GamesModule,
    FactsModule,
    ExamsModule,
    AiModule,
    SocialModule,
    AdminModule,
    AdaptiveModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
