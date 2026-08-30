import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json([
    { category: 'Programming', accuracyPct: 96, totalQuestions: 420 },
    { category: 'Mathematics', accuracyPct: 95, totalQuestions: 380 },
    { category: 'Computer Science', accuracyPct: 94, totalQuestions: 510 },
    { category: 'Science', accuracyPct: 92, totalQuestions: 290 },
    { category: 'Logical Reasoning', accuracyPct: 91, totalQuestions: 340 },
  ]);
}
