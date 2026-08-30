import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json([
    { displayName: 'Claude 3.5 Sonnet', accuracyPct: 96, avgLatencyMs: 1350, totalSpendUSD: 0.015 },
    { displayName: 'GPT-4o', accuracyPct: 95, avgLatencyMs: 1100, totalSpendUSD: 0.012 },
    { displayName: 'Gemini 1.5 Pro', accuracyPct: 94, avgLatencyMs: 950, totalSpendUSD: 0.008 },
    { displayName: 'DeepSeek V3', accuracyPct: 93, avgLatencyMs: 820, totalSpendUSD: 0.003 },
    { displayName: 'Mistral Large 2', accuracyPct: 92, avgLatencyMs: 1400, totalSpendUSD: 0.009 },
  ]);
}
