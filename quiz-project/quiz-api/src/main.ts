import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Saari API ka address /api/... se shuru hoga
  app.setGlobalPrefix('api');

  // Security headers (helmet) aur cookie padhna
  app.use(helmet());
  app.use(cookieParser());

  // Har request ka input check: sirf wohi fields allowed jo DTO mein likhi hain
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Nginx ke peeche chal rahe hon to asli IP (rate limit ke liye) sahi milti hai
  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  // Sirf apne server ke andar se sunta hai (internet seedha is tak nahi aata)
  const port = Number(process.env.PORT ?? 4000);
  const host = process.env.HOST ?? '127.0.0.1';
  await app.listen(port, host);
  console.log(`API chal rahi hai: http://${host}:${port}/api`);
}

bootstrap();
