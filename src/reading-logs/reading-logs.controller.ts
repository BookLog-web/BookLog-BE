import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReadingLogsService } from './reading-logs.service';
import { CreateReadingLogDto } from './dto/create-reading-log.dto';
import { UpdateReadingLogDto } from './dto/update-reading-log.dto';
import { QueryReadingLogDto } from './dto/query-reading-log.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { FinishReadingDto } from './dto/finish-reading.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reading-logs')
@UseGuards(JwtAuthGuard)
export class ReadingLogsController {
  constructor(private readonly readingLogsService: ReadingLogsService) {}

  @Post()
  create(@Body() createReadingLogDto: CreateReadingLogDto) {
    return this.readingLogsService.create(createReadingLogDto);
  }

  @Get()
  findAll(@Query() query: QueryReadingLogDto) {
    return this.readingLogsService.findAll(query);
  }

  @Get('current/:userId')
  findCurrent(@Param('userId') userId: string) {
    return this.readingLogsService.findCurrent(userId);
  }

  @Get('completed/:userId')
  findCompleted(
    @Param('userId') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.readingLogsService.findCompleted(userId, page, limit);
  }

  @Get('to-read/:userId')
  findToRead(@Param('userId') userId: string) {
    return this.readingLogsService.findToRead(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.readingLogsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateReadingLogDto: UpdateReadingLogDto,
  ) {
    return this.readingLogsService.update(id, updateReadingLogDto);
  }

  @Patch(':id/progress')
  updateProgress(
    @Param('id') id: string,
    @Body() updateProgressDto: UpdateProgressDto,
  ) {
    return this.readingLogsService.updateProgress(id, updateProgressDto);
  }

  @Patch(':id/finish')
  finishReading(
    @Param('id') id: string,
    @Body() finishReadingDto: FinishReadingDto,
  ) {
    return this.readingLogsService.finishReading(id, finishReadingDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.readingLogsService.remove(id);
  }
}
