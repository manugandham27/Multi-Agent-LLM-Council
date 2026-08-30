import { Test, TestingModule } from '@nestjs/testing';
import { BenchmarksService } from './benchmarks.service';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('BenchmarksService', () => {
  let service: BenchmarksService;

  const mockPrismaService = {
    benchmark: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    benchmarkResult: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BenchmarksService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<BenchmarksService>(BenchmarksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getBenchmarks', () => {
    it('should list all benchmarks', async () => {
      mockPrismaService.benchmark.findMany.mockResolvedValueOnce([{ id: 'bm-1', title: 'CS Benchmark' }]);
      const res = await service.getBenchmarks();
      expect(res).toHaveLength(1);
      expect(res[0].id).toBe('bm-1');
    });
  });

  describe('runBenchmark', () => {
    it('should trigger AI benchmark run and persist results', async () => {
      const mockBm = {
        id: 'bm-1',
        title: 'Test BM',
        questions: [
          {
            questionText: 'What is O(1)?',
            optionsJson: JSON.stringify({ A: 'Constant', B: 'Linear' }),
            correctAnswer: 'A',
            category: 'CS',
          },
        ],
      };

      mockPrismaService.benchmark.findUnique.mockResolvedValueOnce(mockBm);
      mockPrismaService.benchmark.update.mockResolvedValue({});
      mockPrismaService.benchmarkResult.create.mockResolvedValueOnce({ id: 'res-1' });

      mockedAxios.post.mockResolvedValueOnce({
        data: {
          modelSummaries: [],
          ensembleAccuracy: 1.0,
          totalRunTimeMs: 1200,
          totalCost: 0.001,
        },
      });

      const result = await service.runBenchmark('bm-1', [{ provider: 'openai', modelId: 'gpt-4o' }]);
      expect(result.resultId).toBe('res-1');
      expect(result.ensembleAccuracy).toBe(1.0);
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });
  });
});
