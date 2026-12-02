import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { JwtSessionPayload, SessionUser } from './auth.types';
import { GoogleLoginDto, LoginDto, RegisterDto } from './dto/auth.dto';

interface GatewayUserPayload {
  id: string;
  username: string;
  email?: string | null;
  role?: string;
  avatarUrl?: string | null;
  isActive?: boolean;
}

interface GatewayAuthResponse {
  user?: GatewayUserPayload;
  message?: string | string[];
}

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async login(dto: LoginDto): Promise<{ token: string; user: SessionUser }> {
    const gatewayUser = await this.callGatewayAuth('/api/v1/auth/login', {
      username: dto.username.trim(),
      password: dto.password,
      rememberMe: dto.rememberMe ?? true,
    });
    return this.syncAndSign(gatewayUser);
  }

  async register(dto: RegisterDto): Promise<{ token: string; user: SessionUser }> {
    const gatewayUser = await this.callGatewayAuth('/api/v1/auth/register', {
      username: dto.username.trim(),
      email: dto.email?.trim() || undefined,
      password: dto.password,
    });
    return this.syncAndSign(gatewayUser);
  }

  async googleLogin(dto: GoogleLoginDto): Promise<{ token: string; user: SessionUser }> {
    const gatewayUser = await this.callGatewayAuth('/api/v1/auth/google', {
      credential: dto.credential,
    });
    return this.syncAndSign(gatewayUser);
  }

  async resolveOptionalSession(token: string | null): Promise<SessionUser | null> {
    if (!token) return null;

    try {
      const payload = await this.jwtService.verifyAsync<JwtSessionPayload>(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          avatarUrl: true,
          isActive: true,
        },
      });
      if (!user || !user.isActive) return null;
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      };
    } catch {
      return null;
    }
  }

  private async callGatewayAuth(
    path: string,
    payload: Record<string, unknown>,
  ): Promise<GatewayUserPayload> {
    const gatewayApiUrl = (
      this.configService.get<string>('CENTRAL_GATEWAY_API_URL') ?? 'http://localhost:5101'
    ).replace(/\/+$/, '');

    let response: Response;
    try {
      response = await fetch(`${gatewayApiUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw new UnauthorizedException('Không thể kết nối tới Central Gateway.');
    }

    const rawBody: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errMessage = this.extractErrorMessage(rawBody);
      if (response.status === 400 || response.status === 409) {
        throw new BadRequestException(errMessage ?? 'Thông tin tài khoản không hợp lệ.');
      }
      throw new UnauthorizedException(errMessage ?? 'Tên đăng nhập hoặc mật khẩu không đúng.');
    }

    const gatewayUser = this.extractGatewayUser(rawBody);
    if (!gatewayUser) {
      throw new UnauthorizedException('Dữ liệu tài khoản trả về từ Central Gateway không hợp lệ.');
    }
    if (gatewayUser.isActive === false) {
      throw new UnauthorizedException('Tài khoản này đã bị tạm khóa.');
    }

    return gatewayUser;
  }

  private async syncAndSign(
    gatewayUser: GatewayUserPayload,
  ): Promise<{ token: string; user: SessionUser }> {
    const resolvedEmail =
      gatewayUser.email && gatewayUser.email.trim().length > 0
        ? gatewayUser.email.trim().toLowerCase()
        : `${gatewayUser.username.toLowerCase()}@prism.local`;

    const upserted = await this.prisma.user.upsert({
      where: { id: gatewayUser.id },
      update: {
        username: gatewayUser.username,
        email: resolvedEmail,
        role: gatewayUser.role ?? 'USER',
        avatarUrl: gatewayUser.avatarUrl ?? null,
        isActive: true,
      },
      create: {
        id: gatewayUser.id,
        username: gatewayUser.username,
        email: resolvedEmail,
        role: gatewayUser.role ?? 'USER',
        avatarUrl: gatewayUser.avatarUrl ?? null,
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatarUrl: true,
      },
    });

    const jwtPayload: JwtSessionPayload = {
      sub: upserted.id,
      username: upserted.username,
      email: upserted.email,
      role: upserted.role,
    };

    const token = await this.jwtService.signAsync(jwtPayload);
    return { token, user: upserted };
  }

  private extractGatewayUser(body: unknown): GatewayUserPayload | null {
    if (typeof body !== 'object' || body === null) return null;
    const data = body as GatewayAuthResponse & Partial<GatewayUserPayload>;
    const candidate = data.user && typeof data.user === 'object' ? data.user : data;

    if (typeof candidate.id !== 'string' || typeof candidate.username !== 'string') {
      return null;
    }

    return candidate as GatewayUserPayload;
  }

  private extractErrorMessage(body: unknown): string | null {
    if (typeof body !== 'object' || body === null) return null;
    const message = (body as GatewayAuthResponse).message;
    if (typeof message === 'string' && message.trim().length > 0) return message;
    if (Array.isArray(message) && typeof message[0] === 'string') return message[0];
    return null;
  }
}
