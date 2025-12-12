import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma.module';
import { BooksModule } from './books/books.module';
import { ReadingLogsModule } from './reading-logs/reading-logs.module';
import { ReadingGoalsModule } from './reading-goals/reading-goals.module';
import { AchievementsModule } from './achievements/achievements.module';
import { StatisticsModule } from './statistics/statistics.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    BooksModule,
    ReadingLogsModule,
    ReadingGoalsModule,
    AchievementsModule,
    StatisticsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
