import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    totalQuestions: 12482,
    consensusRatePct: 91.7,
    averageAccuracyPct: 96.2,
    averageLatencyMs: 1840,
    totalSpendUSD: 0.018,
    failureRatePct: 0.8,
  });
}
