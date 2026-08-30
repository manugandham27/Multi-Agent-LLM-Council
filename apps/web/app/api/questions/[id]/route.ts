import { NextResponse } from 'next/server';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({
    id: params.id,
    questionText: 'Which data structure follows LIFO?',
    category: 'Computer Science',
    routingMode: 'BALANCED',
    consensusStrategy: 'HYBRID',
    createdAt: new Date().toISOString(),
    options: [
      { id: '1', identifier: 'A', optionText: 'Queue' },
      { id: '2', identifier: 'B', optionText: 'Stack' },
      { id: '3', identifier: 'C', optionText: 'Array' },
      { id: '4', identifier: 'D', optionText: 'Tree' },
    ],
    modelResponses: [
      { id: 'mr1', modelName: 'GPT-4o', provider: 'openai', answer: 'B', confidence: 0.99, reasoning: 'Stack is a linear data structure following LIFO principle.', latencyMs: 1100, estimatedCost: 0.00069, status: 'simulated' },
      { id: 'mr2', modelName: 'Gemini 1.5 Pro', provider: 'google', answer: 'B', confidence: 0.98, reasoning: 'Pushes and pops at top of stack conform strictly to LIFO.', latencyMs: 950, estimatedCost: 0.00032, status: 'simulated' },
      { id: 'mr3', modelName: 'Claude 3.5 Sonnet', provider: 'anthropic', answer: 'B', confidence: 0.99, reasoning: 'Option B Stack operates under LIFO semantics.', latencyMs: 1350, estimatedCost: 0.00095, status: 'simulated' },
      { id: 'mr4', modelName: 'Mistral Large 2', provider: 'mistral', answer: 'C', confidence: 0.71, reasoning: 'Array is contiguous memory.', latencyMs: 1400, estimatedCost: 0.00042, status: 'simulated' },
    ],
    consensusResult: {
      finalAnswer: 'B',
      consensusPercentage: 75.0,
      agreeingCount: 3,
      totalCount: 4,
      disagreementLevel: 'LOW',
      consensusConfidence: 0.97,
      summaryReasoning: '3 out of 4 models (75%) selected Option B (Stack). Verified by Council Hybrid Strategy.',
      strategyUsed: 'HYBRID',
    },
    judgeResult: {
      judgeModelId: 'gpt-4o',
      selectedAnswer: 'B',
      evaluationReasoning: 'Option B (Stack) is logically correct. Mistral incorrectly suggested Array (C).',
      confidence: 0.99,
    },
  });
}
