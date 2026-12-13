import { NextResponse } from 'next/server';
import { parseJsonRequest } from '@/lib/ai/client';
import { toErrorResponse } from '@/lib/ai/errors';
import {
  structureProjectBrief,
  StructureBriefInputSchema,
} from '@/lib/agents/project-structuring';

export async function POST(req: Request) {
  try {
    const input = await parseJsonRequest(req, StructureBriefInputSchema);
    const brief = await structureProjectBrief(input);
    return NextResponse.json({ data: brief }, { status: 200 });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}