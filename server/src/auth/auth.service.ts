import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { JwtSessionPayload, SessionUser } from './auth.types';
import { SsoCallbackDto } from './dto/sso-callback.dto';

interface GatewayUserPayload {
  id: string;
  username: string;
  email: string;
  role?: string;
  avatarUrl?: string | null;
}

interface GatewayTokenExchangeResponse {
  user?: GatewayUserPayload;
  accessToken?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async exchangeSsoCode(dto: SsoCallbackDto): Promise<{ token: string; user: SessionUser }> {
    const gatewayApiUrl = (
      this.configService.get<string>('CENTRAL_GATEWAY_API_URL') ?? 'http://localhost:5101'
    ).replace(/\/+$/, '');
    const clientId = this.configService.get<string>('CENTRAL_GATEWAY_CLIENT_ID') ?? 'firstlight';

    const response = await fetch(`${gatewayApiUrl}/api/v1/auth/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code: dto.code,
        code_verifier: dto.codeVerifier,
        redirect_uri: dto.redirectUri,
        client_id: clientId,
      }),
    });

    if (!response.ok) {
      throw new UnauthorizedException('Central Gateway SSO token exchange failed');
    }

    const rawBody: unknown = await response.json();
    const gatewayUser = this.extractGatewayUser(rawBody);
    if (!gatewayUser) {
      throw new UnauthorizedException('Invalid user payload returned by Central Gateway');
    }

    const upserted = await this.prisma.user.upsert({
      where: { id: gatewayUser.id },
      update: {
        username: gatewayUser.username,
        email: gatewayUser.email,
        role: gatewayUser.role ?? 'USER',
        avatarUrl: gatewayUser.avatarUrl ?? null,
        isActive: true,
      },
      create: {
        id: gatewayUser.id,
        username: gatewayUser.username,
        email: gatewayUser.email,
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

  private extractGatewayUser(body: unknown): GatewayUserPayload | null {
    if (typeof body !== 'object' || body === null) return null;
    const data = body as GatewayTokenExchangeResponse;
    const candidate = data.user;
    if (!candidate || typeof candidate !== 'object') return null;

    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.username !== 'string' ||
      typeof candidate.email !== 'string'
    ) {
      return null;
    }

    return candidate;
  }
}
