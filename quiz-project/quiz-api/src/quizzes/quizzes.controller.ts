import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { QuizzesService } from './quizzes.service';

@Controller('quizzes')
export class QuizzesController {
  constructor(private quizzes: QuizzesService) {}

  @Get()
  listAll(@CurrentUser() user: AuthUser) {
    return this.quizzes.listAll(user.id);
  }

  // Dhyan: 'mine' ko ':id' se pehle likhna zaroori hai, warna 'mine' ko id samajh liya jata hai
  @Roles('TEACHER')
  @Get('mine')
  listMine(@CurrentUser() user: AuthUser) {
    return this.quizzes.listMine(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.quizzes.findOne(user, id);
  }

  @Roles('TEACHER')
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateQuizDto) {
    return this.quizzes.create(user.id, dto);
  }

  @Roles('TEACHER')
  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.quizzes.remove(user.id, id);
  }
}
