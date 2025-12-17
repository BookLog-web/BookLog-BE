import { PartialType } from '@nestjs/mapped-types';
import { CreateReadingLogDto } from './create-reading-log.dto';
import { IsOptional, IsInt, Min, Max, IsString, IsDateString } from 'class-validator';

export class UpdateReadingLogDto extends PartialType(CreateReadingLogDto) {
  @IsOptional()
  @IsDateString()
  finishedAt?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  review?: string;

  @IsOptional()
  @IsString()
  lastLocation?: string;
}
