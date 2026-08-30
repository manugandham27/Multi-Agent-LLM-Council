import {
  Controller, Post, Get, Delete, Body, Param, Query, Res, Req, UseGuards
} from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { SolveQuestionDto } from './dto/solve.dto';
import { Response } from 'express';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Post('solve')
  async solve(@Body() dto: SolveQuestionDto, @Req() req: any) {
    const userId = req.user?.id;
    return this.questionsService.solveQuestion(dto, userId);
  }

  @Post('solve/stream')
  async solveStream(@Body() dto: SolveQuestionDto, @Res() res: Response, @Req() req: any) {
    const userId = req.user?.id;
    return this.questionsService.solveQuestionStream(dto, res, userId);
  }

  @Get()
  async findAll(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.questionsService.getQuestions(category, search, limit, offset);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.questionsService.getQuestionById(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.questionsService.deleteQuestion(id);
  }
}
