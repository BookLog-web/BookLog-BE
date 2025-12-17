import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateReadingLogDto } from './dto/create-reading-log.dto';
import { UpdateReadingLogDto } from './dto/update-reading-log.dto';
import { QueryReadingLogDto } from './dto/query-reading-log.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { FinishReadingDto } from './dto/finish-reading.dto';
import type { Prisma } from '@prisma/client';

@Injectable()
export class ReadingLogsService {
  private readonly logger = new Logger(ReadingLogsService.name);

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

    const where: Prisma.reading_logWhereInput = {};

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
    const existingLog = await this.findOne(id); // Check if exists

    this.logger.debug('Updating reading log', {
      logId: id,
      currentStatus: existingLog.status,
      newStatus: updateReadingLogDto.status,
      currentFinishedAt: existingLog.finishedAt,
    });

    // 상태가 COMPLETED로 변경되면서 finishedAt이 설정되지 않은 경우, 자동으로 현재 시간 설정
    const updateData: Prisma.reading_logUpdateInput = { ...updateReadingLogDto };
    
    if (
      updateReadingLogDto.status === 'COMPLETED' && 
      !updateReadingLogDto.finishedAt &&
      existingLog.status !== 'COMPLETED'
    ) {
      updateData.finishedAt = new Date();
      this.logger.log(`Auto-setting finishedAt: ${updateData.finishedAt}`);
    }

    // 상태가 READING으로 변경되면서 startedAt이 설정되지 않은 경우, 자동으로 현재 시간 설정
    if (
      updateReadingLogDto.status === 'READING' && 
      !existingLog.startedAt
    ) {
      updateData.startedAt = new Date();
      this.logger.log(`Auto-setting startedAt: ${updateData.startedAt}`);
    }

    const result = await this.prisma.reading_log.update({
      where: { id },
      data: updateData,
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

    this.logger.log(
      `Updated successfully id=${result.id} status=${result.status} finishedAt=${result.finishedAt} bookTitle=${result.book.title}`,
    );

    return result;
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
