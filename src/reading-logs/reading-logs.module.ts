import { Module } from '@nestjs/common';
import { ReadingLogsService } from './reading-logs.service';
import { ReadingLogsController } from './reading-logs.controller';

@Module({
  controllers: [ReadingLogsController],
  providers: [ReadingLogsService],
  exports: [ReadingLogsService],
})
export class ReadingLogsModule {}
