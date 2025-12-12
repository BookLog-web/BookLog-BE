import { PartialType } from '@nestjs/mapped-types';
import { CreateReadingGoalDto } from './create-reading-goal.dto';
import { IsOptional, IsBoolean } from 'class-validator';

export class UpdateReadingGoalDto extends PartialType(CreateReadingGoalDto) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
