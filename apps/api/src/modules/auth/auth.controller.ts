import { Body, Controller, Get, Post, Req, Res, UseGuards, UsePipes, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { TokensService } from './tokens.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { signupSchema, loginSchema, type SignupInput, type LoginInput, type SessionUser } from '@taxpilot/shared';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokensService,
  ) {}

  private setRefreshCookie(res: Response, token: string) {
    res.cookie('refresh_token', token, {
      httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
      path: '/api/v1/auth', maxAge: 1000 * 60 * 60 * 24 * 14,
    });
  }

  @Public()
  @Post('signup')
  @ApiOperation({ summary: 'Register a new firm + admin user' })
  @UsePipes(new ZodValidationPipe(signupSchema))
  async signup(@Body() body: SignupInput, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { user, tokens } = await this.auth.signup(body, { ip: req.ip, ua: req.headers['user-agent'] });
    this.setRefreshCookie(res, tokens.refreshToken);
    return { user, accessToken: tokens.accessToken, expiresIn: tokens.expiresIn };
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email + password' })
  @UsePipes(new ZodValidationPipe(loginSchema))
  async login(@Body() body: LoginInput, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { user, tokens } = await this.auth.login(body, { ip: req.ip, ua: req.headers['user-agent'] });
    this.setRefreshCookie(res, tokens.refreshToken);
    return { user, accessToken: tokens.accessToken, expiresIn: tokens.expiresIn };
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Rotate refresh token, get new access token' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const raw = req.cookies?.refresh_token;
    if (!raw) throw new UnauthorizedException('No refresh token');
    const tokens = await this.tokens.rotate(raw, { ip: req.ip, ua: req.headers['user-agent'] });
    this.setRefreshCookie(res, tokens.refreshToken);
    return { accessToken: tokens.accessToken, expiresIn: tokens.expiresIn };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Revoke current refresh token' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const raw = req.cookies?.refresh_token;
    if (raw) await this.tokens.revoke(raw);
    res.clearCookie('refresh_token', { path: '/api/v1/auth' });
    return { ok: true };
  }

  @Get('me')
  @ApiOperation({ summary: 'Current session user' })
  async me(@CurrentUser('id') userId: string) {
    return this.auth.me(userId);
  }

  // --- Google OAuth ---
  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async google() { /* handled by passport redirect */ }

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request & { user: any }, @Res() res: Response) {
    const { tokens } = await this.auth.loginWithGoogle(req.user, { ip: req.ip, ua: req.headers['user-agent'] });
    this.setRefreshCookie(res, tokens.refreshToken);
    const url = new URL('/auth/callback', process.env.APP_URL ?? 'http://localhost:3000');
    url.searchParams.set('token', tokens.accessToken);
    res.redirect(url.toString());
  }
}
