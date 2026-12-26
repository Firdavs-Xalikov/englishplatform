import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { AiService } from './ai.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';

class TutorDto {
  @IsString() message!: string;
  @IsOptional() @IsString() conversationId?: string;
  @IsOptional() @IsString() lang?: string;
}

class ScenarioDto {
  @IsString() message!: string;
}

@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private ai: AiService) {}

  @Get('scenarios')
  scenarios(@Query('lang') lang = 'en') {
    return this.ai.listScenarios(lang);
  }

  @Post('tutor')
  tutor(@CurrentUser() user: AuthUser, @Body() dto: TutorDto) {
    return this.ai.tutor(user.id, dto.message, dto.conversationId, dto.lang ?? user.uiLanguage);
  }

  @Get('conversations')
  conversations(@CurrentUser() user: AuthUser) {
    return this.ai.listConversations(user.id);
  }

  @Post('scenarios/:slug/message')
  scenarioMessage(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
    @Body() dto: ScenarioDto,
  ) {
    return this.ai.scenarioMessage(user.id, slug, dto.message);
  }
}
