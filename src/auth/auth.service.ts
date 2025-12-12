import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';

export interface GoogleUser {
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
  providerId: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async validateGoogleUser(googleUser: GoogleUser) {
    const { email, firstName, lastName, picture, providerId } = googleUser;

    // 기존 사용자 확인
    let user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { provider: 'google', providerId },
        ],
      },
    });

    // 사용자가 없으면 새로 생성
    if (!user) {
      const nickname = `${firstName} ${lastName}`.trim() || email.split('@')[0];
      user = await this.prisma.user.create({
        data: {
          email,
          nickname,
          avatar: picture,
          provider: 'google',
          providerId,
        },
      });
    } else if (!user.providerId) {
      // 기존 이메일 사용자에게 provider 정보 업데이트
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          provider: 'google',
          providerId,
          avatar: picture || user.avatar,
        },
      });
    }

    return user;
  }

  async generateJwtToken(userId: string) {
    const payload = { sub: userId };
    return {
      accessToken: this.jwtService.sign(payload),
    };
  }

  async validateUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        provider: true,
        createdAt: true,
      },
    });
  }
}
