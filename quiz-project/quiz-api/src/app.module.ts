import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { QuizzesModule } from './quizzes/quizzes.module';
import { AttemptsModule } from './attempts/attempts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Zaroori settings na hon to server start hi nahi hoga
      validate: (env: Record<string, unknown>) => {
        if (!env.DATABASE_URL) {
          throw new Error('DATABASE_URL .env mein nahi hai');
        }
        const secret = env.SESSION_SECRET;
        if (typeof secret !== 'string' || secret.length < 32) {
          throw new Error('SESSION_SECRET .env mein hona chahiye (kam se kam 32 characters)');
        }
        return env;
      },
    }),
    // Har IP se 1 minute mein max 100 requests
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    QuizzesModule,
    AttemptsModule,
  ],
  providers: [
    // Guards ek ek karke chalte hain: pehle rate limit, phir login check, phir role check
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
