import { Test, TestingModule } from '@nestjs/testing';
import { QuestionsService } from './questions.service';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('QuestionsService', () => {
  let service: QuestionsService;
  let prismaService: any;

  const mockPrismaService = {
    question: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      delete: jest.fn(),
    },
    usageRecord: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<QuestionsService>(QuestionsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('solveQuestion', () => {
    it('should query AI service and create question record', async () => {
      const dto = {
        questionText: 'What is LIFO?',
        category: 'CS',
        routingMode: 'FAST',
        consensusStrategy: 'MAJORITY',
        options: [
          { identifier: 'A', optionText: 'Queue' },
          { identifier: 'B', optionText: 'Stack' },
        ],
      };

      const mockAiServiceResponse = {
        data: {
          modelResponses: [
            { provider: 'openai', model: 'GPT-4o', answer: 'B', confidence: 0.99, latencyMs: 200, status: 'success' },
          ],
          consensus: {
            finalAnswer: 'B',
            consensusPercentage: 100,
            agreeingCount: 1,
            totalCount: 1,
            disagreementLevel: 'LOW',
            consensusConfidence: 0.99,
            summaryReasoning: '1 out of 1 models selected Option B',
            strategyUsed: 'MAJORITY',
          },
          judge: null,
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockAiServiceResponse);
      mockPrismaService.question.create.mockResolvedValueOnce({
        id: 'q-123',
        createdAt: new Date(),
        ...dto,
      });

      const result = await service.solveQuestion(dto);
      expect(result.id).toEqual('q-123');
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.question.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('getQuestions', () => {
    it('should return paginated questions and total count', async () => {
      mockPrismaService.question.findMany.mockResolvedValueOnce([{ id: 'q-1' }]);
      mockPrismaService.question.count.mockResolvedValueOnce(1);

      const res = await service.getQuestions('CS', undefined, 10, 0);
      expect(res.total).toBe(1);
      expect(res.items).toHaveLength(1);
    });
  });
});
