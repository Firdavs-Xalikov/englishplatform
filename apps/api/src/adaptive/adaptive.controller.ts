import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { AdaptiveService, LEVELS, isValidLevel } from './adaptive.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/types';

class TopicReviewDto {
  @IsString() topicKey!: string;
  @IsIn(['AGAIN', 'HARD', 'GOOD', 'EASY']) quality!: string;
}

@ApiTags('adaptive')
@Controller('adaptive')
export class AdaptiveController {
  constructor(private adaptive: AdaptiveService) {}

  @Get('levels')
  levels() {
    return LEVELS.map((level) => ({
      level,
      // honest availability: full curriculum exists for A0/A1 today
      status: level === 'A0' || level === 'A1' ? 'AVAILABLE' : 'IN_DEVELOPMENT',
    }));
  }

  @Get('mastery')
  mastery(@CurrentUser() user: AuthUser) {
    return this.adaptive.getMastery(user.id);
  }

  @Get('map')
  map(@CurrentUser() user: AuthUser, @Query('lang') lang = 'en') {
    return this.adaptive.getMap(user.id, lang);
  }

  @Get('gaps')
  gaps(@CurrentUser() user: AuthUser) {
    return this.adaptive.getGaps(user.id);
  }

  @Get('next')
  next(@CurrentUser() user: AuthUser) {
    return this.adaptive.getNext(user.id);
  }

  @Get('roadmap')
  roadmap(@CurrentUser() user: AuthUser, @Query('lang') lang = 'en') {
    return this.adaptive.getRoadmap(user.id, lang);
  }

  @Get('reviews/due')
  dueReviews(@CurrentUser() user: AuthUser) {
    return this.adaptive.dueTopicReviews(user.id);
  }

  @Post('reviews')
  submitReview(@CurrentUser() user: AuthUser, @Body() dto: TopicReviewDto) {
    return this.adaptive.submitTopicReview(user.id, dto.topicKey, dto.quality);
  }

  // expose level validator for other modules
  static validLevel(level: string) {
    return isValidLevel(level);
  }
}
