import { NextResponse } from 'next/server';

export async function GET() {
  const models = [
    { id: 'm1', provider: 'openai', modelId: 'gpt-4o', displayName: 'GPT-4o', isEnabled: true, costPer1kInputTokens: 0.0025, costPer1kOutputTokens: 0.01, historicalAccuracy: 0.95, avgLatencyMs: 1100, totalAnswered: 124 },
    { id: 'm2', provider: 'google', modelId: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', isEnabled: true, costPer1kInputTokens: 0.00125, costPer1kOutputTokens: 0.005, historicalAccuracy: 0.94, avgLatencyMs: 950, totalAnswered: 118 },
    { id: 'm3', provider: 'anthropic', modelId: 'claude-3-5-sonnet', displayName: 'Claude 3.5 Sonnet', isEnabled: true, costPer1kInputTokens: 0.003, costPer1kOutputTokens: 0.015, historicalAccuracy: 0.96, avgLatencyMs: 1350, totalAnswered: 140 },
    { id: 'm4', provider: 'deepseek', modelId: 'deepseek-chat', displayName: 'DeepSeek V3', isEnabled: true, costPer1kInputTokens: 0.00014, costPer1kOutputTokens: 0.00028, historicalAccuracy: 0.93, avgLatencyMs: 820, totalAnswered: 96 },
    { id: 'm5', provider: 'mistral', modelId: 'mistral-large', displayName: 'Mistral Large 2', isEnabled: true, costPer1kInputTokens: 0.002, costPer1kOutputTokens: 0.006, historicalAccuracy: 0.92, avgLatencyMs: 1400, totalAnswered: 88 },
    { id: 'm6', provider: 'ollama', modelId: 'llama3', displayName: 'Llama 3.1 8B (Local)', isEnabled: true, costPer1kInputTokens: 0.0, costPer1kOutputTokens: 0.0, historicalAccuracy: 0.87, avgLatencyMs: 700, totalAnswered: 74 },
  ];

  return NextResponse.json(models);
}
