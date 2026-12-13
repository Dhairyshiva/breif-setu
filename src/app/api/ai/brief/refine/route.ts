import { NextResponse } from 'next/server';
import { parseJsonRequest } from '@/lib/ai/client';
import { toErrorResponse } from '@/lib/ai/errors';
import {
  refineProjectBrief,
  RefineBriefInputSchema,
} from '@/lib/agents/project-structuring';

export async function POST(req: Request) {
  try {
    const input = await parseJsonRequest(req, RefineBriefInputSchema);
    const brief = await refineProjectBrief(input);
    return NextResponse.json({ data: brief }, { status: 200 });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}