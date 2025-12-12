import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getSummary(userId: string) {
    const [
      totalBooks,
      completedBooks,
      currentlyReading,
      toRead,
      totalPages,
      totalMinutes,
      averageRating,
    ] = await Promise.all([
      // Total books added
      this.prisma.reading_log.count({
        where: { userId },
      }),
      // Completed books
      this.prisma.reading_log.count({
        where: {
          userId,
          status: 'COMPLETED',
        },
      }),
      // Currently reading
      this.prisma.reading_log.count({
        where: {
          userId,
          status: 'READING',
        },
      }),
      // To read
      this.prisma.reading_log.count({
        where: {
          userId,
          status: 'TO_READ',
        },
      }),
      // Total pages read
      this.prisma.reading_log.aggregate({
        where: {
          userId,
          status: 'COMPLETED',
        },
        _sum: {
          totalPages: true,
        },
      }),
      // Total minutes
      this.prisma.reading_log.aggregate({
        where: {
          userId,
        },
        _sum: {
          totalMinutes: true,
        },
      }),
      // Average rating
      this.prisma.reading_log.aggregate({
        where: {
          userId,
          status: 'COMPLETED',
          rating: {
            not: null,
          },
        },
        _avg: {
          rating: true,
        },
      }),
    ]);

    return {
      totalBooks,
      completedBooks,
      currentlyReading,
      toRead,
      totalPages: totalPages._sum.totalPages || 0,
      totalMinutes: totalMinutes._sum.totalMinutes || 0,
      totalHours: Math.round((totalMinutes._sum.totalMinutes || 0) / 60),
      averageRating: averageRating._avg.rating
        ? Number(averageRating._avg.rating.toFixed(1))
        : null,
    };
  }

  async getYearly(userId: string, year: number) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    const [completedBooks, totalPages, totalMinutes] = await Promise.all([
      this.prisma.reading_log.count({
        where: {
          userId,
          status: 'COMPLETED',
          finishedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      this.prisma.reading_log.aggregate({
        where: {
          userId,
          status: 'COMPLETED',
          finishedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: {
          totalPages: true,
        },
      }),
      this.prisma.reading_log.aggregate({
        where: {
          userId,
          finishedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: {
          totalMinutes: true,
        },
      }),
    ]);

    // Get monthly breakdown
    const monthlyData = await this.getMonthlyBreakdown(
      userId,
      startDate,
      endDate,
    );

    return {
      year,
      completedBooks,
      totalPages: totalPages._sum.totalPages || 0,
      totalMinutes: totalMinutes._sum.totalMinutes || 0,
      totalHours: Math.round((totalMinutes._sum.totalMinutes || 0) / 60),
      monthlyData,
    };
  }

  async getMonthly(userId: string, year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const [completedBooks, totalPages, totalMinutes] = await Promise.all([
      this.prisma.reading_log.count({
        where: {
          userId,
          status: 'COMPLETED',
          finishedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      this.prisma.reading_log.aggregate({
        where: {
          userId,
          status: 'COMPLETED',
          finishedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: {
          totalPages: true,
        },
      }),
      this.prisma.reading_log.aggregate({
        where: {
          userId,
          finishedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: {
          totalMinutes: true,
        },
      }),
    ]);

    return {
      year,
      month,
      completedBooks,
      totalPages: totalPages._sum.totalPages || 0,
      totalMinutes: totalMinutes._sum.totalMinutes || 0,
      totalHours: Math.round((totalMinutes._sum.totalMinutes || 0) / 60),
    };
  }

  async getStreak(userId: string) {
    // Get all reading logs ordered by date
    const logs = await this.prisma.reading_log.findMany({
      where: {
        userId,
      },
      select: {
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    if (logs.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
      };
    }

    // Calculate current streak
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastLog = new Date(logs[0].updatedAt);
    lastLog.setHours(0, 0, 0, 0);

    // Check if last log was today or yesterday
    const diffDays = Math.floor(
      (today.getTime() - lastLog.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffDays <= 1) {
      currentStreak = 1;

      // Calculate streak
      for (let i = 1; i < logs.length; i++) {
        const currentDate = new Date(logs[i - 1].updatedAt);
        currentDate.setHours(0, 0, 0, 0);

        const prevDate = new Date(logs[i].updatedAt);
        prevDate.setHours(0, 0, 0, 0);

        const diff = Math.floor(
          (currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (diff === 1) {
          currentStreak++;
          tempStreak++;
        } else if (diff === 0) {
          // Same day
          continue;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    tempStreak = 1;
    for (let i = 1; i < logs.length; i++) {
      const currentDate = new Date(logs[i - 1].updatedAt);
      currentDate.setHours(0, 0, 0, 0);

      const prevDate = new Date(logs[i].updatedAt);
      prevDate.setHours(0, 0, 0, 0);

      const diff = Math.floor(
        (currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (diff === 1) {
        tempStreak++;
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
      } else if (diff === 0) {
        // Same day
        continue;
      } else {
        tempStreak = 1;
      }
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }

    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    return {
      currentStreak,
      longestStreak,
    };
  }

  private async getMonthlyBreakdown(
    userId: string,
    startDate: Date,
    endDate: Date,
  ) {
    const logs = await this.prisma.reading_log.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        finishedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        finishedAt: true,
        totalPages: true,
      },
    });

    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      books: 0,
      pages: 0,
    }));

    logs.forEach((log) => {
      if (log.finishedAt) {
        const month = log.finishedAt.getMonth();
        monthlyData[month].books++;
        monthlyData[month].pages += log.totalPages || 0;
      }
    });

    return monthlyData;
  }
}
