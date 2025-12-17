import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateReadingGoalDto } from './dto/create-reading-goal.dto';
import { UpdateReadingGoalDto } from './dto/update-reading-goal.dto';

@Injectable()
export class ReadingGoalsService {
  private readonly logger = new Logger(ReadingGoalsService.name);

  constructor(private prisma: PrismaService) {}

  async create(createReadingGoalDto: CreateReadingGoalDto) {
    // Deactivate other active goals for this user
    await this.prisma.reading_goal.updateMany({
      where: {
        userId: createReadingGoalDto.userId,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    return this.prisma.reading_goal.create({
      data: {
        ...createReadingGoalDto,
        startDate: new Date(createReadingGoalDto.startDate),
        endDate: new Date(createReadingGoalDto.endDate),
      },
    });
  }

  async findAll(userId?: string) {
    const where = userId ? { userId } : {};

    return this.prisma.reading_goal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            nickname: true,
          },
        },
      },
    });
  }

  async findCurrent(userId: string) {
    const goal = await this.prisma.reading_goal.findFirst({
      where: {
        userId,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!goal) {
      return null;
    }

    // Calculate progress
    const progress = await this.calculateProgress(goal.id, userId);

    return {
      ...goal,
      progress,
    };
  }

  async findOne(id: string) {
    const goal = await this.prisma.reading_goal.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            nickname: true,
          },
        },
      },
    });

    if (!goal) {
      throw new NotFoundException(`Reading goal with ID ${id} not found`);
    }

    return goal;
  }

  async getProgress(id: string) {
    const goal = await this.findOne(id);

    const progress = await this.calculateProgress(id, goal.userId);

    return {
      goal,
      progress,
    };
  }

  private async calculateProgress(goalId: string, userId: string) {
    const goal = await this.findOne(goalId);

    this.logger.debug(
      `Calculating progress goalId=${goalId} userId=${userId} startDate=${goal.startDate} endDate=${goal.endDate} targetBooks=${goal.targetBooks}`,
    );

    // Count completed books in the goal period
    // A book is considered completed in the period if:
    // 1. It has finishedAt within the period, OR
    // 2. It's COMPLETED status and startedAt is within the period (fallback for missing finishedAt)
    const completedBooksWithFinishedAt = await this.prisma.reading_log.count({
      where: {
        userId,
        status: 'COMPLETED',
        finishedAt: {
          gte: goal.startDate,
          lte: goal.endDate,
        },
      },
    });

    // Also count books that are COMPLETED but might not have finishedAt set,
    // but have startedAt in the period
    const completedBooksWithStartedAt = await this.prisma.reading_log.count({
      where: {
        userId,
        status: 'COMPLETED',
        finishedAt: null,
        startedAt: {
          gte: goal.startDate,
          lte: goal.endDate,
        },
      },
    });

    const completedBooks = completedBooksWithFinishedAt + completedBooksWithStartedAt;

    this.logger.debug(`Completed books with finishedAt: ${completedBooksWithFinishedAt}`);
    this.logger.debug(`Completed books with startedAt only: ${completedBooksWithStartedAt}`);
    this.logger.debug(`Total completed books in period: ${completedBooks}`);

    // Get all completed books for debugging
    const allCompletedBooks = await this.prisma.reading_log.findMany({
      where: {
        userId,
        status: 'COMPLETED',
      },
      select: {
        id: true,
        startedAt: true,
        finishedAt: true,
        book: {
          select: {
            title: true,
          },
        },
      },
      orderBy: {
        finishedAt: 'desc',
      },
    });

    this.logger.debug(
      `All completed books: ${JSON.stringify(allCompletedBooks)}`,
    );

    // Sum total pages read in the goal period
    const pagesReadWithFinishedAt = await this.prisma.reading_log.aggregate({
      where: {
        userId,
        status: 'COMPLETED',
        finishedAt: {
          gte: goal.startDate,
          lte: goal.endDate,
        },
      },
      _sum: {
        totalPages: true,
      },
    });

    const pagesReadWithStartedAt = await this.prisma.reading_log.aggregate({
      where: {
        userId,
        status: 'COMPLETED',
        finishedAt: null,
        startedAt: {
          gte: goal.startDate,
          lte: goal.endDate,
        },
      },
      _sum: {
        totalPages: true,
      },
    });

    const totalPagesRead = 
      (pagesReadWithFinishedAt._sum.totalPages || 0) + 
      (pagesReadWithStartedAt._sum.totalPages || 0);

    const progress = {
      completedBooks,
      targetBooks: goal.targetBooks,
      booksPercentage:
        goal.targetBooks && goal.targetBooks > 0
          ? Math.round((completedBooks / goal.targetBooks) * 100)
          : 0,
      totalPagesRead,
      targetPages: goal.targetPages || 0,
      pagesPercentage:
        goal.targetPages && goal.targetPages > 0
          ? Math.round((totalPagesRead / goal.targetPages) * 100)
          : 0,
    };

    this.logger.log(`Final progress: ${JSON.stringify(progress)}`);

    return progress;
  }

  async update(id: string, updateReadingGoalDto: UpdateReadingGoalDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.reading_goal.update({
      where: { id },
      data: {
        ...updateReadingGoalDto,
        startDate: updateReadingGoalDto.startDate
          ? new Date(updateReadingGoalDto.startDate)
          : undefined,
        endDate: updateReadingGoalDto.endDate
          ? new Date(updateReadingGoalDto.endDate)
          : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    return this.prisma.reading_goal.delete({
      where: { id },
    });
  }
}
