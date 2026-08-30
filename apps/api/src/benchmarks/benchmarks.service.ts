import { Injectable, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BenchmarksService {
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

  constructor(private prisma: PrismaService) {}

  async getBenchmarks() {
    return this.prisma.benchmark.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { questions: true } },
        results: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  async getBenchmarkById(id: string) {
    const bm = await this.prisma.benchmark.findUnique({
      where: { id },
      include: {
        questions: true,
        results: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!bm) {
      throw new NotFoundException(`Benchmark ${id} not found`);
    }

    return bm;
  }

  async createBenchmark(dto: { title: string; description?: string; questions: Array<{ questionText: string; options: Record<string, string>; correctAnswer: string; category?: string }> }) {
    const bm = await this.prisma.benchmark.create({
      data: {
        title: dto.title,
        description: dto.description || '',
        totalQuestions: dto.questions.length,
        status: 'PENDING',
        questions: {
          create: dto.questions.map(q => ({
            questionText: q.questionText,
            optionsJson: JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            category: q.category || 'Computer Science',
          })),
        },
      },
      include: { questions: true },
    });

    return bm;
  }

  async runBenchmark(id: string, selectedModels: any[], consensusStrategy: string = 'HYBRID') {
    const bm = await this.getBenchmarkById(id);

    await this.prisma.benchmark.update({
      where: { id },
      data: { status: 'RUNNING' },
    });

    // Format questions for AI service
    const formattedQuestions = bm.questions.map(q => {
      let optsMap: Record<string, string> = {};
      try {
        optsMap = JSON.parse(q.optionsJson);
      } catch (e) {
        optsMap = { A: 'Option A', B: 'Option B' };
      }
      return {
        questionText: q.questionText,
        options: Object.entries(optsMap).map(([identifier, optionText]) => ({ identifier, optionText })),
        correctAnswer: q.correctAnswer,
        category: q.category,
      };
    });

    try {
      const res = await axios.post(`${this.aiServiceUrl}/api/benchmark/run`, {
        benchmarkId: id,
        questions: formattedQuestions,
        selectedModels,
        consensusStrategy,
      });

      const data = res.data;

      const result = await this.prisma.benchmarkResult.create({
        data: {
          benchmarkId: id,
          modelPerformanceJson: JSON.stringify(data.modelSummaries),
          ensembleAccuracy: data.ensembleAccuracy,
          runTimeMs: data.totalRunTimeMs,
          totalCost: data.totalCost,
        },
      });

      await this.prisma.benchmark.update({
        where: { id },
        data: { status: 'COMPLETED' },
      });

      return {
        ...data,
        resultId: result.id,
      };
    } catch (e) {
      await this.prisma.benchmark.update({
        where: { id },
        data: { status: 'FAILED' },
      });
      throw new Error(`Benchmark execution failed: ${e.message}`);
    }
  }
}
