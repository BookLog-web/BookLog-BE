import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { UnlockAchievementDto } from './dto/unlock-achievement.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/decorators/public.decorator';

@Controller('achievements')
@UseGuards(JwtAuthGuard)
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  @Post()
  create(@Body() createAchievementDto: CreateAchievementDto) {
    return this.achievementsService.create(createAchievementDto);
  }

  @Public()
  @Post('seed')
  seed() {
    return this.achievementsService.seed();
  }

  @Post('unlock')
  unlock(@Body() unlockAchievementDto: UnlockAchievementDto) {
    return this.achievementsService.unlock(unlockAchievementDto);
  }

  @Get()
  findAll() {
    return this.achievementsService.findAll();
  }

  @Get('unlocked/:userId')
  findUnlocked(@Param('userId') userId: string) {
    return this.achievementsService.findUnlocked(userId);
  }

  @Get('recent/:userId')
  findRecent(
    @Param('userId') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.achievementsService.findRecent(userId, limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.achievementsService.findOne(id);
  }
}
