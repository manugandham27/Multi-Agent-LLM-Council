import { NextResponse } from 'next/server';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({
    benchmarkId: params.id,
    totalQuestions: 5,
    modelSummaries: [
      { modelId: 'claude-3-5-sonnet', provider: 'anthropic', accuracy: 0.96, avgLatencyMs: 1300, totalCost: 0.0012, failureRate: 0 },
      { modelId: 'gpt-4o', provider: 'openai', accuracy: 0.94, avgLatencyMs: 1100, totalCost: 0.0009, failureRate: 0 },
      { modelId: 'gemini-1.5-pro', provider: 'google', accuracy: 0.92, avgLatencyMs: 950, totalCost: 0.0005, failureRate: 0 },
    ],
    ensembleAccuracy: 0.98,
    ensembleAccuracyBoost: 0.04,
    totalRunTimeMs: 1850,
    totalCost: 0.0026,
  });
}
