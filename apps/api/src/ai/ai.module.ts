import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { HttpAIProvider } from './http-ai.provider';
import { FallbackAIProvider } from './fallback-ai.provider';

@Module({
  imports: [ConfigModule],
  controllers: [AiController],
  providers: [AiService, HttpAIProvider, FallbackAIProvider],
})
export class AiModule {}
