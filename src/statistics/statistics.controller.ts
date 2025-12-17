import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('statistics')
@UseGuards(JwtAuthGuard)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('summary/:userId')
  getSummary(@Param('userId') userId: string) {
    return this.statisticsService.getSummary(userId);
  }

  @Get('yearly/:userId')
  getYearly(@Param('userId') userId: string, @Query('year') year: string) {
    const yearNum = year ? parseInt(year, 10) : new Date().getFullYear();
    return this.statisticsService.getYearly(userId, yearNum);
  }

  @Get('monthly/:userId')
  getMonthly(
    @Param('userId') userId: string,
    @Query('year') year: string,
    @Query('month') month: string,
  ) {
    const yearNum = year ? parseInt(year, 10) : new Date().getFullYear();
    const monthNum = month ? parseInt(month, 10) : new Date().getMonth() + 1;
    return this.statisticsService.getMonthly(userId, yearNum, monthNum);
  }

  @Get('streak/:userId')
  getStreak(@Param('userId') userId: string) {
    return this.statisticsService.getStreak(userId);
  }
}
