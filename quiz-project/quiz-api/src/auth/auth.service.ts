import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

// Jab email database mein na ho tab bhi itna hi time lagta hai (timing se email pata na chale)
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 12);

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const hashed = await bcrypt.hash(dto.password, 12);
    try {
      // role hum yahan khud STUDENT rakhte hain, user se kabhi nahi lete
      await this.prisma.user.create({
        data: { name: dto.name, email: dto.email, password: hashed, role: 'STUDENT' },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Ye email pehle se registered hai');
      }
      throw e;
    }
    return { message: 'Account ban gaya' };
  }

  /** Email/password sahi ho to JWT token wapas karta hai */
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    const ok = await bcrypt.compare(dto.password, user?.password ?? DUMMY_HASH);

    // Galat email ya galat password: jawab ek hi
    if (!user || !ok) {
      throw new UnauthorizedException('Email ya password galat hai');
    }
    return this.jwt.signAsync({ sub: user.id });
  }

  me(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });
  }
}
