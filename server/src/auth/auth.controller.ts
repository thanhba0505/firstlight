import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { AuthenticatedRequest, SESSION_COOKIE_NAME, SessionUser } from './auth.types';
import { SsoCallbackDto } from './dto/sso-callback.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('sso/callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Exchange Central Gateway PKCE authorization code for session cookie' })
  async ssoCallback(
    @Body() dto: SsoCallbackDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ authenticated: true; user: SessionUser }> {
    const { token, user } = await this.authService.exchangeSsoCode(dto);
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: isProduction ? 'none' : 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { authenticated: true, user };
  }

  @Get('session')
  @ApiOperation({ summary: 'Check session status without returning 401 in Guest Mode' })
  async getSession(
    @Req() req: AuthenticatedRequest,
  ): Promise<{ authenticated: boolean; user: SessionUser | null }> {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const rawCookie = cookies?.[SESSION_COOKIE_NAME];
    const token = typeof rawCookie === 'string' && rawCookie.length > 0 ? rawCookie : null;
    const user = await this.authService.resolveOptionalSession(token);

    return {
      authenticated: user !== null,
      user,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Return authenticated user profile' })
  getMe(@Req() req: AuthenticatedRequest): { user: SessionUser } {
    return { user: req.user as SessionUser };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Clear Firstlight session cookie' })
  logout(@Res({ passthrough: true }) res: Response): { success: true } {
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: isProduction ? 'none' : 'lax',
      secure: isProduction,
      path: '/',
    });

    return { success: true };
  }
}
