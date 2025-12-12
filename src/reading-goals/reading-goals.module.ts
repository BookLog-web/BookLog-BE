import { Module } from '@nestjs/common';
import { ReadingGoalsService } from './reading-goals.service';
import { ReadingGoalsController } from './reading-goals.controller';

@Module({
  controllers: [ReadingGoalsController],
  providers: [ReadingGoalsService],
  exports: [ReadingGoalsService],
})
export class ReadingGoalsModule {}
