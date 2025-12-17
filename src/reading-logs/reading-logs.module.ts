import { Module } from '@nestjs/common';
import { ReadingLogsService } from './reading-logs.service';
import { ReadingLogsController } from './reading-logs.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ReadingLogsController],
  providers: [ReadingLogsService],
  exports: [ReadingLogsService],
})
export class ReadingLogsModule {}
