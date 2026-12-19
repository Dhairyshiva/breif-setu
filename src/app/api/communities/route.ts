import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createCommunitySchema } from "@/lib/validations/communities";
import { ok, fail, handleApiError } from "@/lib/api/response";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const q = searchParams.get("q");

    let query = auth.ctx.supabase
      .from("communities")
      .select(
        "id, slug, name, description, category, is_public, created_by, created_at, community_memberships(count)",
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (auth.ctx.role === "agency") query = query.eq("created_by", auth.ctx.userId);
    if (category) query = query.eq("category", category);
    if (q) query = query.ilike("name", `%${q}%`);

    const { data, error } = await query;
    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok((data ?? []).map((c) => ({ ...c, memberCount: c.community_memberships?.[0]?.count ?? 0 })));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createCommunitySchema.parse(body);
    const slug = parsed.slug ?? `${slugify(parsed.name)}-${Math.random().toString(36).slice(2, 6)}`;

    const { supabase, userId } = auth.ctx;
    const { data: community, error } = await supabase
      .from("communities")
      .insert({
        name: parsed.name,
        slug,
        description: parsed.description,
        category: parsed.category,
        is_public: parsed.isPublic,
        created_by: userId,
      })
      .select("*")
      .single();

    if (error || !community) {
      const isConflict = error?.code === "23505";
      return fail(
        isConflict ? "CONFLICT" : "BAD_REQUEST",
        error?.message ?? "Failed to create community.",
        isConflict ? 409 : 400,
      );
    }

    await supabase.from("community_memberships").insert({
      community_id: community.id,
      user_id: userId,
      member_role: "owner",
    });

    return ok(community, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
