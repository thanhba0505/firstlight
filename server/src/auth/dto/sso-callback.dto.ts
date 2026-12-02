import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUrl, MaxLength } from 'class-validator';

export class SsoCallbackDto {
  @ApiProperty({ description: 'Single-use OAuth2 authorization code issued by Central Gateway' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  code!: string;

  @ApiProperty({ description: 'PKCE S256 code_verifier matching the authorization challenge' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  codeVerifier!: string;

  @ApiProperty({ description: 'Registered redirect URI used during OAuth2 authorize step' })
  @IsString()
  @IsUrl({ require_tld: false, require_protocol: true })
  @MaxLength(512)
  redirectUri!: string;
}
