import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json([
    {
      id: 'bm_sample_1',
      title: 'Computer Science Core MCQ Benchmark v1',
      description: 'Standard computer science MCQs evaluating data structures, binary search, and algorithms.',
      status: 'COMPLETED',
      totalQuestions: 10,
      results: [
        {
          ensembleAccuracy: 0.97,
          runTimeMs: 1420,
          totalCost: 0.0024,
          modelPerformanceJson: JSON.stringify([
            { modelId: 'claude-3-5-sonnet', provider: 'anthropic', accuracy: 0.95, avgLatencyMs: 1350, totalCost: 0.001 },
            { modelId: 'gpt-4o', provider: 'openai', accuracy: 0.94, avgLatencyMs: 1100, totalCost: 0.0008 },
            { modelId: 'gemini-1.5-pro', provider: 'google', accuracy: 0.92, avgLatencyMs: 950, totalCost: 0.0006 },
          ]),
        },
      ],
    },
  ]);
}

export async function POST(req: Request) {
  const body = await req.json();
  return NextResponse.json({ id: `bm_${Date.now()}`, ...body, status: 'PENDING' });
}
