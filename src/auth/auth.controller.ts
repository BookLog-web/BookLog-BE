import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import type { user as PrismaUser } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  // 구글 로그인 시작
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleLogin() {
    // Guard가 자동으로 Google OAuth로 리다이렉트
  }

  // 구글 OAuth 콜백
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user as PrismaUser;

    // JWT 토큰 생성
    const { accessToken } = await this.authService.generateJwtToken(user.id);

    // 프론트엔드로 리다이렉트 (토큰을 쿼리 파라미터로 전달)
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const redirectUrl = `${frontendUrl}/auth/callback?token=${accessToken}`;

    return res.redirect(redirectUrl);
  }

  // 현재 로그인한 사용자 정보 조회
  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async getProfile(@Req() req: Request) {
    return req.user as PrismaUser;
  }
}
