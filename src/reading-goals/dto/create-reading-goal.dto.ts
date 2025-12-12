import {
  IsString,
  IsInt,
  Min,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateReadingGoalDto {
  @IsString()
  userId: string;

  @IsString()
  period: string; // "올해", "이번 달", "다음 3개월", "직접 입력"

  @IsInt()
  @Min(1)
  targetBooks: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  targetPages?: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;
}
