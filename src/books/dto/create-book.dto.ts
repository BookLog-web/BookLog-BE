import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateBookDto {
  @IsOptional()
  @IsString()
  isbn?: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  publisher?: string;

  @IsOptional()
  @IsDateString()
  published_at?: string;

  @IsOptional()
  @IsString()
  cover_url?: string;
}
