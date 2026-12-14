import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { generateAssessmentInputSchema } from "@/lib/agents/skill-assessment/schema";
import { generateSkillAssessment } from "@/lib/agents/skill-assessment";
import { ok, handleApiError } from "@/lib/api/response";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = generateAssessmentInputSchema.parse(body);

    const generated = await generateSkillAssessment(parsed);
    return ok(generated);
  } catch (error) {
    return handleApiError(error);
  }
}
