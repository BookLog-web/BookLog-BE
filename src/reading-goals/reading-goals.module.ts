import { Module } from '@nestjs/common';
import { ReadingGoalsService } from './reading-goals.service';
import { ReadingGoalsController } from './reading-goals.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ReadingGoalsController],
  providers: [ReadingGoalsService],
  exports: [ReadingGoalsService],
})
export class ReadingGoalsModule {}
