import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    demo_mode: 'true',
    default_consensus_strategy: 'HYBRID',
    default_routing_mode: 'BALANCED',
    judge_model_id: 'gpt-4o',
    request_timeout_ms: '15000',
  });
}

export async function PUT(req: Request) {
  const body = await req.json();
  return NextResponse.json({ success: true, ...body });
}
