import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBookDto } from './dto/query-book.dto';
import { SearchBookDto } from './dto/search-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async searchNaver(searchBookDto: SearchBookDto) {
    console.log('🔍 [NAVER SEARCH] Request received:', searchBookDto);
    
    const { query, display = 20, start = 1 } = searchBookDto;

    const clientId = process.env.NAVER_CLIENT_ID;
    const clientSecret = process.env.NAVER_CLIENT_SECRET;

    console.log('🔑 [NAVER SEARCH] Credentials check:', {
      hasClientId: !!clientId,
      hasClientSecret: !!clientSecret,
      clientId: clientId ? `${clientId.substring(0, 5)}...` : 'undefined',
    });

    if (!clientId || !clientSecret) {
      console.error('❌ [NAVER SEARCH] Missing credentials');
      throw new Error('Naver API credentials are not configured');
    }

    const url = `https://openapi.naver.com/v1/search/book.json?query=${encodeURIComponent(query)}&display=${display}&start=${start}`;
    console.log('🌐 [NAVER SEARCH] Calling URL:', url);

    try {
      const response = await fetch(url, {
        headers: {
          'X-Naver-Client-Id': clientId,
          'X-Naver-Client-Secret': clientSecret,
        },
      });

      console.log('📡 [NAVER SEARCH] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [NAVER SEARCH] API Error:', {
          status: response.status,
          error: errorText,
        });
        throw new Error(`Naver API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ [NAVER SEARCH] Success:', {
        total: data.total,
        itemCount: data.items?.length || 0,
      });

      // 네이버 API 응답을 우리 형식에 맞게 변환
      return {
        total: data.total,
        start: data.start,
        display: data.display,
        items: data.items.map((item: any) => ({
          title: item.title.replace(/<\/?b>/g, ''), // HTML 태그 제거
          author: item.author,
          publisher: item.publisher,
          isbn: item.isbn,
          description: item.description.replace(/<\/?b>/g, ''),
          cover_url: item.image,
          published_at: item.pubdate,
          link: item.link,
        })),
      };
    } catch (error) {
      console.error('💥 [NAVER SEARCH] Exception:', error);
      throw new Error(`Failed to search books: ${error.message}`);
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
          console.warn('Invalid date format:', dateStr);
          publishedDate = null;
        }
      } catch (error) {
        console.warn('Failed to parse date:', createBookDto.published_at);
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

    const where: any = {};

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
