import {
  IsString,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  Max,
} from 'class-validator';

export class CreateReadingLogDto {
  @IsString()
  userId: string;

  @IsString()
  bookId: string;

  @IsOptional()
  @IsString()
  status?: string = 'READING'; // READING, COMPLETED, TO_READ, STOPPED

  @IsOptional()
  @IsDateString()
  startedAt?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  currentPage?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  totalPages?: number;
}
