import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export interface ProjectAttachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  path: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
  approvalStatus?: "pending" | "approved" | "rejected";
}

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_MIME_PREFIXES = ["image/", "video/"];
const ALLOWED_EXACT_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
]);

function isAllowedMime(mime: string) {
  if (!mime || mime === "image/svg+xml") return false;
  return ALLOWED_MIME_PREFIXES.some((p) => mime.startsWith(p)) || ALLOWED_EXACT_MIMES.has(mime);
}

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const { supabase } = auth.ctx;

    const { data: brief } = await supabase
      .from("project_briefs")
      .select("structured_data")
      .eq("project_id", projectId)
      .single();

    const attachments: ProjectAttachment[] = Array.isArray(brief?.structured_data?.attachments)
      ? brief.structured_data.attachments
      : [];

    const { data: deliveries, error: deliveryError } = await supabase
      .from("messages")
      .select("attachments")
      .eq("project_id", projectId)
      .contains("attachments", JSON.stringify([{ kind: "delivery" }]));
    if (deliveryError) return fail("BAD_REQUEST", "Unable to load project deliveries.", 400);
    for (const delivery of deliveries ?? []) {
      for (const item of delivery.attachments ?? []) {
        if (item.kind === "delivery" && item.path?.startsWith(projectId + "/"))
          attachments.push({ ...item, approvalStatus: brief?.structured_data?.reviews?.[item.id] ?? "pending" });
      }
    }

    // Refresh signed URLs if stored in Supabase Storage
    const refreshed = await Promise.all(
      attachments.map(async (att) => {
        if (att.path?.startsWith(projectId + "/")) {
          const { data: signed } = await supabase.storage
            .from("project-assets")
            .createSignedUrl(att.path, 60 * 60 * 24);
          if (signed?.signedUrl) {
            return { ...att, url: signed.signedUrl };
          }
        }
        return att;
      }),
    );

    return ok(refreshed);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const { supabase, userId, fullName, email } = auth.ctx;

    const { data: project, error: pErr } = await supabase
      .from("projects")
      .select("id, agency_id, freelancer_id")
      .eq("id", projectId)
      .single();

    if (pErr || !project) {
      return fail("NOT_FOUND", "Project not found.", 404);
    }
    if (project.agency_id !== userId && project.freelancer_id !== userId) {
      return fail("FORBIDDEN", "Not authorized to upload files to this project.", 403);
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return fail("BAD_REQUEST", "Missing file in form data.", 400);
    }
    if (file.size > MAX_FILE_BYTES) {
      return fail("BAD_REQUEST", "File exceeds 25 MB limit.", 400);
    }
    if (!isAllowedMime(file.type)) {
      return fail(
        "BAD_REQUEST",
        `Unsupported file type (${file.type}). Upload images, videos, PDFs, or documents.`,
        400,
      );
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectPath = `${projectId}/${Date.now()}-${safeName}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: upErr } = await supabase.storage.from("project-assets").upload(objectPath, arrayBuffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

    if (upErr) {
      return fail("BAD_REQUEST", `Storage upload failed: ${upErr.message}`, 400);
    }

    const { data: signed } = await supabase.storage
      .from("project-assets")
      .createSignedUrl(objectPath, 60 * 60 * 24);

    const attachment: ProjectAttachment = {
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      mimeType: file.type || "application/octet-stream",
      path: objectPath,
      url: signed?.signedUrl ?? "",
      uploadedAt: new Date().toISOString(),
      uploadedBy: fullName || email,
      approvalStatus: "pending",
    };

    if (auth.ctx.role === "freelancer") {
      const { error } = await supabase
        .from("messages")
        .insert({
          sender_id: userId,
          project_id: projectId,
          content: "Deliverable submitted · " + safeName,
          attachments: [{ ...attachment, kind: "delivery", url: "" }],
        })
        .select("id")
        .single();
      if (error) {
        await supabase.storage.from("project-assets").remove([objectPath]);
        return fail("BAD_REQUEST", "Could not record delivery.", 400);
      }
      return ok({ ...attachment, kind: "delivery" }, 201);
    }
    const { data: existingBrief } = await supabase
      .from("project_briefs")
      .select("id, version, structured_data")
      .eq("project_id", projectId)
      .single();

    const currentData = existingBrief?.structured_data ?? {};
    const existingAttachments: ProjectAttachment[] = Array.isArray(currentData.attachments)
      ? currentData.attachments
      : [];
    const nextData = {
      ...currentData,
      attachments: [...existingAttachments, attachment],
    };

    if (existingBrief) {
      const { error: saveError } = await supabase
        .from("project_briefs")
        .update({ structured_data: nextData })
        .eq("project_id", projectId)
        .select("id")
        .single();
      if (saveError) {
        await supabase.storage.from("project-assets").remove([objectPath]);
        return fail("BAD_REQUEST", "File metadata could not be saved.", 400);
      }
    } else {
      const { error: saveError } = await supabase.from("project_briefs").insert({
        project_id: projectId,
        version: 1,
        raw_prompt: "",
        structured_data: nextData,
        approved_by_agency: false,
      });
      if (saveError) {
        await supabase.storage.from("project-assets").remove([objectPath]);
        return fail("BAD_REQUEST", "File metadata could not be saved.", 400);
      }
    }

    return ok(attachment, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const { searchParams } = new URL(req.url);
    const attachmentId = searchParams.get("attachmentId");
    if (!attachmentId) {
      return fail("BAD_REQUEST", "attachmentId query parameter is required.", 400);
    }

    const { supabase } = auth.ctx;
    const { data: brief } = await supabase
      .from("project_briefs")
      .select("structured_data")
      .eq("project_id", projectId)
      .single();

    if (!brief) return fail("NOT_FOUND", "Project brief not found.", 404);

    const existing: ProjectAttachment[] = Array.isArray(brief.structured_data?.attachments)
      ? brief.structured_data.attachments
      : [];
    const target = existing.find((a) => a.id === attachmentId);
    if (!target) return fail("NOT_FOUND", "A submitted deliverable cannot be removed here.", 404);
    if (target?.path) {
      if (!target.path.startsWith(projectId + "/")) return fail("FORBIDDEN", "Invalid file path", 403);
      const { error: storageError } = await supabase.storage.from("project-assets").remove([target.path]);
      if (storageError) return fail("BAD_REQUEST", "File removal failed.", 400);
    }

    const nextAttachments = existing.filter((a) => a.id !== attachmentId);
    const { error } = await supabase
      .from("project_briefs")
      .update({
        structured_data: {
          ...(brief.structured_data ?? {}),
          attachments: nextAttachments,
        },
      })
      .eq("project_id", projectId);

    if (error) return fail("BAD_REQUEST", error.message, 400);
    return ok({ removed: true, attachmentId });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { id: projectId } = await context.params;
    const { data: authorized } = await auth.ctx.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq(auth.ctx.role === "agency" ? "agency_id" : "freelancer_id", auth.ctx.userId)
      .maybeSingle();
    if (!authorized) return fail("FORBIDDEN", "Project unavailable", 403);
    const { attachmentId, approvalStatus } = await req.json();
    if (!attachmentId || !["pending", "approved", "rejected"].includes(approvalStatus)) {
      return fail("BAD_REQUEST", "Valid attachmentId and approvalStatus are required.", 400);
    }

    const { supabase } = auth.ctx;
    const { data: brief } = await supabase
      .from("project_briefs")
      .select("structured_data")
      .eq("project_id", projectId)
      .single();

    if (!brief) return fail("NOT_FOUND", "Project brief not found.", 404);

    const existing: ProjectAttachment[] = Array.isArray(brief.structured_data?.attachments)
      ? brief.structured_data.attachments
      : [];
    if (!existing.some((a) => a.id === attachmentId)) {
      const { data } = await supabase
        .from("messages")
        .select("id")
        .eq("project_id", projectId)
        .contains("attachments", JSON.stringify([{ kind: "delivery", id: attachmentId }]))
        .maybeSingle();
      if (!data) return fail("NOT_FOUND", "Delivery not found", 404);
    }
    const nextAttachments = existing.map((a) => (a.id === attachmentId ? { ...a, approvalStatus } : a));

    const { error } = await supabase
      .from("project_briefs")
      .update({
        structured_data: {
          ...(brief.structured_data ?? {}),
          attachments: nextAttachments,
          reviews: { ...brief.structured_data?.reviews, [attachmentId]: approvalStatus },
        },
      })
      .eq("project_id", projectId)
      .select("id")
      .single();

    if (error) return fail("BAD_REQUEST", error.message, 400);
    return ok({ attachmentId, approvalStatus });
  } catch (error) {
    return handleApiError(error);
  }
}
