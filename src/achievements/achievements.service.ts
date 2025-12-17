import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import type { achievement } from '@prisma/client';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { UnlockAchievementDto } from './dto/unlock-achievement.dto';

@Injectable()
export class AchievementsService {
  constructor(private prisma: PrismaService) {}

  async create(createAchievementDto: CreateAchievementDto) {
    return this.prisma.achievement.create({
      data: createAchievementDto,
    });
  }

  async findAll() {
    return this.prisma.achievement.findMany({
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { id },
    });

    if (!achievement) {
      throw new NotFoundException(`Achievement with ID ${id} not found`);
    }

    return achievement;
  }

  async findUnlocked(userId: string) {
    const userAchievements = await this.prisma.user_achievement.findMany({
      where: { userId },
      include: {
        achievement: true,
      },
      orderBy: { unlockedAt: 'desc' },
    });

    return userAchievements.map((ua) => ({
      ...ua.achievement,
      unlockedAt: ua.unlockedAt,
    }));
  }

  async findRecent(userId: string, limit = 4) {
    const userAchievements = await this.prisma.user_achievement.findMany({
      where: { userId },
      include: {
        achievement: true,
      },
      orderBy: { unlockedAt: 'desc' },
      take: limit,
    });

    return userAchievements.map((ua) => ({
      ...ua.achievement,
      unlockedAt: ua.unlockedAt,
    }));
  }

  async unlock(unlockAchievementDto: UnlockAchievementDto) {
    const { userId, achievementId } = unlockAchievementDto;

    // Check if already unlocked
    const existing = await this.prisma.user_achievement.findUnique({
      where: {
        userId_achievementId: {
          userId,
          achievementId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Achievement already unlocked');
    }

    // Verify user and achievement exist
    const [user, achievement] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.achievement.findUnique({ where: { id: achievementId } }),
    ]);

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    if (!achievement) {
      throw new NotFoundException(
        `Achievement with ID ${achievementId} not found`,
      );
    }

    return this.prisma.user_achievement.create({
      data: {
        userId,
        achievementId,
      },
      include: {
        achievement: true,
      },
    });
  }

  async seed() {
    const achievements = [
      {
        key: 'streak',
        name: '연속 독서',
        description: '7일 연속 독서 기록',
        icon: 'local_fire_department',
      },
      {
        key: 'ten-books',
        name: '10권 완독',
        description: '책 10권 완독 달성',
        icon: 'bookmark_added',
      },
      {
        key: 'page-turner',
        name: '페이지 러버',
        description: '1,000페이지 읽기 달성',
        icon: 'import_contacts',
      },
      {
        key: 'night-owl',
        name: '야간 독서',
        description: '밤 10시 이후 독서 기록 10회',
        icon: 'nights_stay',
      },
      {
        key: 'first-book',
        name: '첫 완독',
        description: '첫 번째 책 완독',
        icon: 'auto_stories',
      },
      {
        key: 'goal-achiever',
        name: '목표 달성',
        description: '첫 독서 목표 달성',
        icon: 'emoji_events',
      },
    ];

    const created: achievement[] = [];
    for (const achievement of achievements) {
      const existing = await this.prisma.achievement.findUnique({
        where: { key: achievement.key },
      });

      if (!existing) {
        const result = await this.prisma.achievement.create({
          data: achievement,
        });
        created.push(result);
      }
    }

    return {
      message: `Seeded ${created.length} achievements`,
      achievements: created,
    };
  }
}
