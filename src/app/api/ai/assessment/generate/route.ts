import { NextResponse } from 'next/server';
import { parseJsonRequest } from '@/lib/ai/client';
import { toErrorResponse } from '@/lib/ai/errors';
import {
  generateSkillAssessment,
  GenerateAssessmentInputSchema,
} from '@/lib/agents/skill-assessment';

export async function POST(req: Request) {
  try {
    const input = await parseJsonRequest(req, GenerateAssessmentInputSchema);
    const assessment = await generateSkillAssessment(input);
    return NextResponse.json({ data: assessment }, { status: 200 });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}