import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateReadingLogDto } from './dto/create-reading-log.dto';
import { UpdateReadingLogDto } from './dto/update-reading-log.dto';
import { QueryReadingLogDto } from './dto/query-reading-log.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { FinishReadingDto } from './dto/finish-reading.dto';

@Injectable()
export class ReadingLogsService {
  constructor(private prisma: PrismaService) {}

  async create(createReadingLogDto: CreateReadingLogDto) {
    return this.prisma.reading_log.create({
      data: {
        ...createReadingLogDto,
        startedAt: createReadingLogDto.startedAt
          ? new Date(createReadingLogDto.startedAt)
          : new Date(),
      },
      include: {
        book: true,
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

  async findAll(query: QueryReadingLogDto) {
    const { userId, status, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (userId) {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    const [logs, total] = await Promise.all([
      this.prisma.reading_log.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          book: true,
          user: {
            select: {
              id: true,
              email: true,
              nickname: true,
            },
          },
        },
      }),
      this.prisma.reading_log.count({ where }),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const log = await this.prisma.reading_log.findUnique({
      where: { id },
      include: {
        book: true,
        user: {
          select: {
            id: true,
            email: true,
            nickname: true,
          },
        },
      },
    });

    if (!log) {
      throw new NotFoundException(`Reading log with ID ${id} not found`);
    }

    return log;
  }

  async findCurrent(userId: string) {
    return this.prisma.reading_log.findMany({
      where: {
        userId,
        status: 'READING',
      },
      include: {
        book: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findCompleted(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.reading_log.findMany({
        where: {
          userId,
          status: 'COMPLETED',
        },
        skip,
        take: limit,
        include: {
          book: true,
        },
        orderBy: { finishedAt: 'desc' },
      }),
      this.prisma.reading_log.count({
        where: {
          userId,
          status: 'COMPLETED',
        },
      }),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findToRead(userId: string) {
    return this.prisma.reading_log.findMany({
      where: {
        userId,
        status: 'TO_READ',
      },
      include: {
        book: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, updateReadingLogDto: UpdateReadingLogDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.reading_log.update({
      where: { id },
      data: updateReadingLogDto,
      include: {
        book: true,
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

  async updateProgress(id: string, updateProgressDto: UpdateProgressDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.reading_log.update({
      where: { id },
      data: {
        currentPage: updateProgressDto.currentPage,
        totalPages: updateProgressDto.totalPages,
        lastLocation: updateProgressDto.lastLocation,
        totalMinutes: updateProgressDto.totalMinutes,
      },
      include: {
        book: true,
      },
    });
  }

  async finishReading(id: string, finishReadingDto: FinishReadingDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.reading_log.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        finishedAt: finishReadingDto.finishedAt
          ? new Date(finishReadingDto.finishedAt)
          : new Date(),
        rating: finishReadingDto.rating,
        review: finishReadingDto.review,
      },
      include: {
        book: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    return this.prisma.reading_log.delete({
      where: { id },
    });
  }
}
