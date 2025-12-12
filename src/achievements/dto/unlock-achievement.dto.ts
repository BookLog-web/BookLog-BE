import { IsString } from 'class-validator';

export class UnlockAchievementDto {
  @IsString()
  userId: string;

  @IsString()
  achievementId: string;
}
