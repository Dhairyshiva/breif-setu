import { NextResponse } from 'next/server';
import { parseJsonRequest } from '@/lib/ai/client';
import { toErrorResponse } from '@/lib/ai/errors';
import {
  evaluateSkillSubmission,
  EvaluateSubmissionInputSchema,
} from '@/lib/agents/skill-assessment';

export async function POST(req: Request) {
  try {
    const input = await parseJsonRequest(req, EvaluateSubmissionInputSchema);
    const evaluation = await evaluateSkillSubmission(input);
    return NextResponse.json({ data: evaluation }, { status: 200 });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}