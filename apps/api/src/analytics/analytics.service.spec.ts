import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  const mockPrismaService = {
    question: {
      count: jest.fn(),
    },
    consensusResult: {
      findMany: jest.fn(),
    },
    usageRecord: {
      findMany: jest.fn(),
    },
    modelResponse: {
      findMany: jest.fn(),
    },
    modelConfig: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOverview', () => {
    it('should return aggregated overview analytics', async () => {
      mockPrismaService.question.count.mockResolvedValueOnce(5);
      mockPrismaService.consensusResult.findMany.mockResolvedValueOnce([
        { consensusPercentage: 90 },
        { consensusPercentage: 80 },
      ]);
      mockPrismaService.usageRecord.findMany.mockResolvedValueOnce([
        { cost: 0.002, latencyMs: 500 },
        { cost: 0.003, latencyMs: 700 },
      ]);
      mockPrismaService.modelResponse.findMany.mockResolvedValueOnce([
        { status: 'success' },
        { status: 'success' },
      ]);

      const res = await service.getOverview();
      expect(res.totalQuestions).toBe(12); // Math.max(5, 12)
      expect(res.consensusRatePct).toBe(85);
      expect(res.totalSpendUSD).toBe(0.005);
      expect(res.averageLatencyMs).toBe(600);
      expect(res.failureRatePct).toBe(0.0);
    });
  });

  describe('getCategoryMetrics', () => {
    it('should return metrics for predefined categories', async () => {
      mockPrismaService.question.count.mockResolvedValue(2);
      const categories = await service.getCategoryMetrics();
      expect(categories).toHaveLength(6);
      expect(categories[0].category).toEqual('Computer Science');
    });
  });
});
