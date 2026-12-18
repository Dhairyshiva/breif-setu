import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

function getExtension(mime: string, filename: string): string {
  const fromName = filename.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/gif") return "gif";
  if (mime === "image/svg+xml") return "svg";
  return "jpg";
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { ctx } = auth;
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return fail("BAD_REQUEST", "No logo file provided", 400);
    }

    if (!ALLOWED_IMAGE_MIME.has(file.type)) {
      return fail(
        "VALIDATION_ERROR",
        "Unsupported logo format. Please upload PNG, JPG, WebP, GIF, or SVG.",
        400,
      );
    }

    if (file.size > MAX_LOGO_BYTES) {
      return fail(
        "VALIDATION_ERROR",
        "Logo file is too large. Maximum size is 5 MB.",
        400,
      );
    }

    const ext = getExtension(file.type, file.name);
    const storagePath = `${ctx.userId}/logo-${Date.now()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await ctx.supabase.storage
      .from("avatars")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return fail("INTERNAL_ERROR", `Logo upload failed: ${uploadError.message}`, 500);
    }

    const { data: publicUrlData } = ctx.supabase.storage
      .from("avatars")
      .getPublicUrl(storagePath);

    const avatarUrl = publicUrlData.publicUrl;

    const { error: updateError } = await ctx.supabase
      .from("users")
      .update({ avatar_url: avatarUrl })
      .eq("id", ctx.userId);

    if (updateError) {
      return fail("INTERNAL_ERROR", `Failed to save logo URL: ${updateError.message}`, 500);
    }

    return ok({ avatarUrl });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;

    const { ctx } = auth;
    const { error: updateError } = await ctx.supabase
      .from("users")
      .update({ avatar_url: null })
      .eq("id", ctx.userId);

    if (updateError) {
      return fail("INTERNAL_ERROR", `Failed to remove logo: ${updateError.message}`, 500);
    }

    return ok({ avatarUrl: null });
  } catch (error) {
    return handleApiError(error);
  }
}
