import { IsString, IsOptional } from 'class-validator';

export class CreateAchievementDto {
  @IsString()
  key: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  icon: string;
}
