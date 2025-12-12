import { IsInt, Min, IsOptional, IsString } from 'class-validator';

export class UpdateProgressDto {
  @IsInt()
  @Min(0)
  currentPage: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  totalPages?: number;

  @IsOptional()
  @IsString()
  lastLocation?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  totalMinutes?: number;
}
