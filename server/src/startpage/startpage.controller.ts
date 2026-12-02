import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedRequest, SessionUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SyncStartpageDto } from './dto/sync-startpage.dto';
import { StartpageService } from './startpage.service';
import { StartpageMetaResponse, StartpageSnapshot } from './startpage.types';

@ApiTags('Startpage')
@Controller('startpage')
@UseGuards(JwtAuthGuard)
export class StartpageController {
  constructor(private readonly startpageService: StartpageService) {}

  @Get()
  @ApiOperation({ summary: 'Fetch authenticated user startpage snapshot (auto-provisions if new)' })
  async getStartpage(@Req() req: AuthenticatedRequest): Promise<StartpageSnapshot> {
    const user = req.user as SessionUser;
    return this.startpageService.getOrProvisionSnapshot(user.id);
  }

  @Get('meta')
  @ApiOperation({ summary: 'Lightweight revision check for multi-device background sync' })
  async getMeta(@Req() req: AuthenticatedRequest): Promise<StartpageMetaResponse> {
    const user = req.user as SessionUser;
    return this.startpageService.getSnapshotMeta(user.id);
  }

  @Put('sync')
  @ApiOperation({ summary: 'Atomically persist full startpage snapshot and increment revision' })
  async syncStartpage(
    @Req() req: AuthenticatedRequest,
    @Body() dto: SyncStartpageDto,
  ): Promise<StartpageSnapshot> {
    const user = req.user as SessionUser;
    return this.startpageService.syncSnapshot(user.id, dto);
  }
}
