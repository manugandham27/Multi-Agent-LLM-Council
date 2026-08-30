import { NextResponse } from 'next/server';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({
    id: params.id,
    status: 'healthy',
    latencyMs: 120,
    displayName: `Model (${params.id})`,
    isHealthy: true,
  });
}
