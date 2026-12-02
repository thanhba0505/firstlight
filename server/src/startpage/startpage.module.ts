import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { StartpageController } from './startpage.controller';
import { StartpageService } from './startpage.service';

@Module({
  imports: [AuthModule],
  controllers: [StartpageController],
  providers: [StartpageService],
  exports: [StartpageService],
})
export class StartpageModule {}
