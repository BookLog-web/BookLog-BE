import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBookDto } from './dto/query-book.dto';
import { SearchBookDto } from './dto/search-book.dto';
import { ConfigService } from '@nestjs/config';
import type { Prisma } from '@prisma/client';

@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  constructor(
    private prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async searchNaver(searchBookDto: SearchBookDto) {
    type NaverBookItem = {
      title: string;
      link: string;
      image: string;
      author: string;
      discount?: string;
      publisher: string;
      isbn: string;
      description: string;
      pubdate?: string;
    };

    type NaverSearchResponse = {
      total: number;
      start: number;
      display: number;
      items: NaverBookItem[];
    };

    this.logger.debug(`NAVER SEARCH request: ${JSON.stringify(searchBookDto)}`);

    const { query, display = 20, start = 1 } = searchBookDto;

    const clientId = this.config.get<string>('NAVER_CLIENT_ID');
    const clientSecret = this.config.get<string>('NAVER_CLIENT_SECRET');

    if (!clientId || !clientSecret) {
      this.logger.error('NAVER credentials missing');
      throw new BadRequestException('Naver API credentials are not configured');
    }

    const url = `https://openapi.naver.com/v1/search/book.json?query=${encodeURIComponent(
      query,
    )}&display=${display}&start=${start}`;
    this.logger.debug(`NAVER SEARCH calling: ${url}`);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, {
        headers: {
          'X-Naver-Client-Id': clientId,
          'X-Naver-Client-Secret': clientSecret,
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`NAVER SEARCH failed: ${response.status} ${errorText}`);
        throw new InternalServerErrorException(
          `Naver API error: ${response.status}`,
        );
      }

      const data = (await response.json()) as NaverSearchResponse;
      this.logger.log(
        `NAVER SEARCH success total=${data.total} count=${
          data.items?.length || 0
        }`,
      );

      return {
        total: data.total,
        start: data.start,
        display: data.display,
        items: (data.items || []).map((item) => ({
          title: item.title.replace(/<\/?b>/g, ''),
          author: item.author,
          publisher: item.publisher,
          isbn: item.isbn,
          description: item.description?.replace(/<\/?b>/g, ''),
          cover_url: item.image,
          published_at: item.pubdate,
          link: item.link,
        })),
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        this.logger.error('NAVER SEARCH timeout');
        throw new InternalServerErrorException('Naver API request timed out');
      }
      this.logger.error(`NAVER SEARCH exception: ${String(error)}`);
      throw new InternalServerErrorException('Failed to search books');
    } finally {
      clearTimeout(timeout);
    }
  }

  async create(createBookDto: CreateBookDto) {
    // 날짜 파싱 개선 (YYYYMMDD 형식 처리)
    let publishedDate: Date | null = null;
    if (createBookDto.published_at) {
      try {
        const dateStr = createBookDto.published_at;
        // YYYYMMDD 형식인 경우 (예: "20251010")
        if (/^\d{8}$/.test(dateStr)) {
          const year = dateStr.substring(0, 4);
          const month = dateStr.substring(4, 6);
          const day = dateStr.substring(6, 8);
          publishedDate = new Date(`${year}-${month}-${day}`);
        } else {
          publishedDate = new Date(dateStr);
        }
        
        // Invalid Date 체크
        if (isNaN(publishedDate.getTime())) {
          this.logger.warn(`Invalid date format: ${dateStr}`);
          publishedDate = null;
        }
      } catch (error) {
        this.logger.warn(`Failed to parse date: ${createBookDto.published_at}`);
        publishedDate = null;
      }
    }

    return this.prisma.book.create({
      data: {
        ...createBookDto,
        published_at: publishedDate,
      },
    });
  }

  async findAll(query: QueryBookDto) {
    const { search, author, publisher, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.bookWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (author) {
      where.author = { contains: author, mode: 'insensitive' };
    }

    if (publisher) {
      where.publisher = { contains: publisher, mode: 'insensitive' };
    }

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        readingLogs: {
          select: {
            id: true,
            status: true,
            rating: true,
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.book.update({
      where: { id },
      data: {
        ...updateBookDto,
        published_at: updateBookDto.published_at
          ? new Date(updateBookDto.published_at)
          : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    return this.prisma.book.delete({
      where: { id },
    });
  }
}
