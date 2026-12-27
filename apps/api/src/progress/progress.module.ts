import { Module } from '@nestjs/common';
import { ProgressController } from './progress.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AdaptiveModule } from '../adaptive/adaptive.module';

@Module({
  imports: [PrismaModule, AdaptiveModule],
  controllers: [ProgressController],
})
export class ProgressModule {}
