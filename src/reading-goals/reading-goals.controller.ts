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
import { ReadingGoalsService } from './reading-goals.service';
import { CreateReadingGoalDto } from './dto/create-reading-goal.dto';
import { UpdateReadingGoalDto } from './dto/update-reading-goal.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reading-goals')
@UseGuards(JwtAuthGuard)
export class ReadingGoalsController {
  constructor(private readonly readingGoalsService: ReadingGoalsService) {}

  @Post()
  create(@Body() createReadingGoalDto: CreateReadingGoalDto) {
    return this.readingGoalsService.create(createReadingGoalDto);
  }

  @Get()
  findAll(@Query('userId') userId?: string) {
    return this.readingGoalsService.findAll(userId);
  }

  @Get('current/:userId')
  findCurrent(@Param('userId') userId: string) {
    return this.readingGoalsService.findCurrent(userId);
  }

  @Get(':id/progress')
  getProgress(@Param('id') id: string) {
    return this.readingGoalsService.getProgress(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.readingGoalsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateReadingGoalDto: UpdateReadingGoalDto,
  ) {
    return this.readingGoalsService.update(id, updateReadingGoalDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.readingGoalsService.remove(id);
  }
}
