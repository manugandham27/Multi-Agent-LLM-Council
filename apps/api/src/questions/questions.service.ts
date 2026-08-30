import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { SolveQuestionDto } from './dto/solve.dto';
import { Response } from 'express';

@Injectable()
export class QuestionsService {
  private readonly logger = new Logger(QuestionsService.name);
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

  constructor(private prisma: PrismaService) {}

  async solveQuestion(dto: SolveQuestionDto, userId?: string) {
    this.logger.log(`Solving question: "${dto.questionText.slice(0, 40)}..."`);
    
    // 1. Call Python FastAPI AI Service
    let aiResponse;
    try {
      const res = await axios.post(`${this.aiServiceUrl}/api/orchestrate/solve`, dto, {
        timeout: 30000,
      });
      aiResponse = res.data;
    } catch (error) {
      this.logger.error(`AI service request failed: ${error.message}`);
      throw new Error(`AI Orchestration Service failed: ${error.message}`);
    }

    // 2. Persist to PostgreSQL via Prisma
    const question = await this.prisma.question.create({
      data: {
        userId: userId || null,
        title: dto.questionText.slice(0, 50),
        questionText: dto.questionText,
        category: dto.category || 'General Knowledge',
        routingMode: dto.routingMode || 'BALANCED',
        consensusStrategy: dto.consensusStrategy || 'HYBRID',
        isCouncilMode: dto.isCouncilMode || false,
        status: 'COMPLETED',
        options: {
          create: dto.options.map(opt => ({
            identifier: opt.identifier,
            optionText: opt.optionText,
          })),
        },
        modelResponses: {
          create: aiResponse.modelResponses.map((r: any) => ({
            provider: r.provider,
            modelName: r.model,
            answer: r.answer,
            confidence: r.confidence,
            reasoning: r.reasoning,
            latencyMs: r.latencyMs,
            inputTokens: r.inputTokens || 0,
            outputTokens: r.outputTokens || 0,
            estimatedCost: r.estimatedCost || 0.0,
            status: r.status,
            errorMessage: r.errorMessage || null,
          })),
        },
        consensusResult: {
          create: {
            finalAnswer: aiResponse.consensus.finalAnswer,
            consensusPercentage: aiResponse.consensus.consensusPercentage,
            agreeingCount: aiResponse.consensus.agreeingCount,
            totalCount: aiResponse.consensus.totalCount,
            disagreementLevel: aiResponse.consensus.disagreementLevel,
            consensusConfidence: aiResponse.consensus.consensusConfidence,
            summaryReasoning: aiResponse.consensus.summaryReasoning,
            strategyUsed: aiResponse.consensus.strategyUsed,
          },
        },
        judgeResult: aiResponse.judge
          ? {
              create: {
                judgeModelId: aiResponse.judge.judgeModel,
                selectedAnswer: aiResponse.judge.selectedAnswer,
                evaluationReasoning: aiResponse.judge.evaluationReasoning,
                confidence: aiResponse.judge.confidence,
              },
            }
          : undefined,
      },
      include: {
        options: true,
        modelResponses: true,
        consensusResult: true,
        judgeResult: true,
      },
    });

    // 3. Record Usage Record per model response
    for (const r of aiResponse.modelResponses) {
      await this.prisma.usageRecord.create({
        data: {
          userId: userId || null,
          questionId: question.id,
          provider: r.provider,
          model: r.model,
          inputTokens: r.inputTokens || 0,
          outputTokens: r.outputTokens || 0,
          cost: r.estimatedCost || 0.0,
          latencyMs: r.latencyMs || 0,
        },
      });
    }

    return {
      id: question.id,
      questionId: question.id,
      ...aiResponse,
      createdAt: question.createdAt,
    };
  }

  async solveQuestionStream(dto: SolveQuestionDto, res: Response, userId?: string) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const emitEvent = (event: string, data: any) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      emitEvent('status', { phase: 'INITIATED', message: 'Orchestrating model queries...' });
      
      const solveResult = await this.solveQuestion(dto, userId);

      // Emit simulated streaming completion for each model
      for (const modelResp of solveResult.modelResponses) {
        emitEvent('model_update', modelResp);
      }

      emitEvent('consensus_ready', {
        consensus: solveResult.consensus,
        judge: solveResult.judge,
        councilRounds: solveResult.councilRounds,
        questionId: solveResult.id,
      });

      emitEvent('complete', { success: true, questionId: solveResult.id });
    } catch (err) {
      emitEvent('error', { message: err.message || 'Stream processing failed' });
    } finally {
      res.end();
    }
  }

  async getQuestions(category?: string, search?: string, limit: number = 20, offset: number = 0) {
    const where: any = {};
    if (category && category !== 'All') {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { questionText: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        take: Number(limit),
        skip: Number(offset),
        orderBy: { createdAt: 'desc' },
        include: {
          options: true,
          modelResponses: true,
          consensusResult: true,
          judgeResult: true,
        },
      }),
      this.prisma.question.count({ where }),
    ]);

    return { items, total };
  }

  async getQuestionById(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: {
        options: true,
        modelResponses: true,
        consensusResult: true,
        judgeResult: true,
      },
    });

    if (!question) {
      throw new NotFoundException(`Question with ID ${id} not found`);
    }

    return question;
  }

  async deleteQuestion(id: string) {
    await this.getQuestionById(id);
    await this.prisma.question.delete({ where: { id } });
    return { success: true, message: 'Question deleted successfully' };
  }
}
