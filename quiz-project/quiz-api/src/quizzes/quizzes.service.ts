import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/auth.types';
import { CreateQuizDto } from './dto/create-quiz.dto';

@Injectable()
export class QuizzesService {
  constructor(private prisma: PrismaService) {}

  create(teacherId: string, dto: CreateQuizDto) {
    return this.prisma.quiz.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        createdById: teacherId,
        questions: {
          create: dto.questions.map((q) => ({
            text: q.text,
            options: q.options,
            correctIndex: q.correctIndex,
          })),
        },
      },
      select: { id: true, title: true },
    });
  }

  /** Sab quizzes ki list (is mein sawal ya sahi jawab nahi hote) */
  async listAll(userId: string) {
    const quizzes = await this.prisma.quiz.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        createdBy: { select: { name: true } },
        _count: { select: { questions: true } },
        attempts: { where: { userId }, select: { id: true } },
      },
    });
    return quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      description: q.description,
      teacher: q.createdBy.name,
      questionCount: q._count.questions,
      attempted: q.attempts.length > 0,
    }));
  }

  /** Teacher ke apne banaye hue quizzes */
  async listMine(teacherId: string) {
    const quizzes = await this.prisma.quiz.findMany({
      where: { createdById: teacherId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
        _count: { select: { questions: true, attempts: true } },
      },
    });
    return quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      description: q.description,
      createdAt: q.createdAt,
      questionCount: q._count.questions,
      attemptCount: q._count.attempts,
    }));
  }

  /**
   * Ek quiz ke sawal.
   * Sahi jawab (correctIndex) sirf us teacher ko milta hai jisne quiz banaya,
   * student ko kabhi nahi, warna wo jawab pehle se dekh lete.
   */
  async findOne(user: AuthUser, id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        createdById: true,
        questions: {
          orderBy: { id: 'asc' },
          select: { id: true, text: true, options: true, correctIndex: true },
        },
      },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');

    const isOwner = user.role === 'TEACHER' && quiz.createdById === user.id;
    return {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      questions: quiz.questions.map((q) => ({
        id: q.id,
        text: q.text,
        options: q.options,
        ...(isOwner ? { correctIndex: q.correctIndex } : {}),
      })),
    };
  }

  async remove(teacherId: string, id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      select: { createdById: true },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    // Sirf banane wala teacher delete kar sakta hai
    if (quiz.createdById !== teacherId) {
      throw new ForbiddenException('This quiz does not belong to you');
    }
    await this.prisma.quiz.delete({ where: { id } });
    return { message: 'Quiz deleted' };
  }
}
