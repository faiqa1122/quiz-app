import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { AttemptsService } from './attempts.service';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';

@Controller('attempts')
export class AttemptsController {
  constructor(private attempts: AttemptsService) {}

  @Roles('STUDENT')
  @Post()
  submit(@CurrentUser() user: AuthUser, @Body() dto: SubmitAttemptDto) {
    return this.attempts.submit(user.id, dto);
  }

  @Roles('STUDENT')
  @Get('mine')
  mine(@CurrentUser() user: AuthUser) {
    return this.attempts.mine(user.id);
  }

  @Roles('TEACHER')
  @Get('received')
  received(@CurrentUser() user: AuthUser) {
    return this.attempts.received(user.id);
  }
}
