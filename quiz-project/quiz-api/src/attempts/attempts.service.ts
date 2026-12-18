import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';

@Injectable()
export class AttemptsService {
  constructor(private prisma: PrismaService) {}

  /** Student ke jawab check karke score nikalta hai (score hamesha server par banta hai) */
  async submit(studentId: string, dto: SubmitAttemptDto) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: dto.quizId },
      select: { id: true, questions: { select: { id: true, correctIndex: true } } },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');

    // Har sawal ka jawab hona chahiye, na kam na zyada, na dobara
    const answerByQuestion = new Map<string, number>();
    for (const a of dto.answers) {
      if (answerByQuestion.has(a.questionId)) {
        throw new BadRequestException('An answer was submitted twice for one question');
      }
      answerByQuestion.set(a.questionId, a.selectedIndex);
    }
    const allAnswered =
      answerByQuestion.size === quiz.questions.length &&
      quiz.questions.every((q) => answerByQuestion.has(q.id));
    if (!allAnswered) {
      throw new BadRequestException('Answer every question');
    }

    const score = quiz.questions.filter(
      (q) => answerByQuestion.get(q.id) === q.correctIndex,
    ).length;

    try {
      const attempt = await this.prisma.attempt.create({
        data: { userId: studentId, quizId: quiz.id, score, total: quiz.questions.length },
        select: { id: true, score: true, total: true },
      });
      return attempt;
    } catch (e) {
      // Database ka unique rule: ek student ek quiz ek hi dafa de sakta hai
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('You have already taken this quiz');
      }
      throw e;
    }
  }

  /** Student ke apne results */
  mine(studentId: string) {
    return this.prisma.attempt.findMany({
      where: { userId: studentId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        score: true,
        total: true,
        createdAt: true,
        quiz: { select: { id: true, title: true } },
      },
    });
  }

  /** Teacher ko sirf apne quizzes ke results milte hain */
  received(teacherId: string) {
    return this.prisma.attempt.findMany({
      where: { quiz: { createdById: teacherId } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        score: true,
        total: true,
        createdAt: true,
        quiz: { select: { id: true, title: true } },
        user: { select: { name: true, email: true } },
      },
    });
  }
}
