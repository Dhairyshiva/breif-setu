import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { createMessageSchema } from "@/lib/validations/projects";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: communityId } = await context.params;
    const { supabase, userId } = auth.ctx;
    const { data: membership } = await supabase
      .from("community_memberships")
      .select("id")
      .eq("community_id", communityId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!membership) return fail("FORBIDDEN", "Join the community first.", 403);
    const { data, error } = await auth.ctx.supabase
      .from("messages")
      .select("*, users!inner(id, full_name, avatar_url, role)")
      .eq("community_id", communityId)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) return fail("BAD_REQUEST", error.message, 400);

    const rows = (data ?? []).reverse();
    await Promise.all(
      rows.map(async (row) => {
        const file = row.attachments?.[0];
        if (!file?.path?.startsWith("communities/" + communityId + "/")) {
          row.attachments = [];
          return;
        }
        const { data: signed } = await supabase.storage.from("project-assets").createSignedUrl(file.path, 3600);
        row.attachments = signed ? [{ ...file, url: signed.signedUrl }] : [];
      }),
    );
    return ok(rows);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: communityId } = await context.params;
    const { supabase, userId } = auth.ctx;
    const { data: membership } = await supabase
      .from("community_memberships")
      .select("id")
      .eq("community_id", communityId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!membership) return fail("FORBIDDEN", "Join the community first.", 403);
    const body = await req.json();
    const parsed = createMessageSchema.parse(body);

    if (parsed.content.startsWith("[ANNOUNCEMENT]") && auth.ctx.role !== "agency")
      return fail("FORBIDDEN", "Agency only", 403);
    const attachments = [];
    for (const file of parsed.attachments.slice(0, 1)) {
      if (!file.url.startsWith("data:") || !file.url.includes(";base64,"))
        return fail("BAD_REQUEST", "Invalid upload", 400);
      const bytes = Buffer.from(file.url.split(",")[1], "base64");
      if (bytes.length > 3 * 1024 * 1024) return fail("BAD_REQUEST", "File exceeds 3 MB", 400);
      const path = "communities/" + communityId + "/" + crypto.randomUUID();
      const { error } = await supabase.storage
        .from("project-assets")
        .upload(path, bytes, { contentType: "application/octet-stream" });
      if (error) return fail("BAD_REQUEST", "Storage upload failed. Check project-assets access.", 400);
      attachments.push({ name: file.name, mimeType: file.mimeType, path });
    }
    const { data, error } = await auth.ctx.supabase
      .from("messages")
      .insert({
        community_id: communityId,
        sender_id: auth.ctx.userId,
        content: parsed.content,
        attachments,
      })
      .select("*")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);

    return ok(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
