import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (exists) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        name: dto.name.trim(),
        profile: { create: {} },
        settings: { create: {} },
        streak: { create: {} },
        character: { create: { name: `${dto.name.trim()}'s Explorer` } },
      },
    });
    return this.issueTokens(user.id, user.email, user.name, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (!user.isActive) throw new UnauthorizedException('Account disabled');
    return this.issueTokens(user.id, user.email, user.name, user.role);
  }

  private async issueTokens(
    id: string,
    email: string,
    name: string,
    role: string,
  ) {
    const accessToken = await this.jwt.signAsync({ sub: id, email, role });
    return {
      accessToken,
      user: { id, email, name, role },
    };
  }
}
