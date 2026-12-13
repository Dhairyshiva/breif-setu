import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { supabase, userId } = auth.ctx;

    const { data: projects, error: projErr } = await supabase
      .from("projects")
      .select("id, title, agency_id, freelancer_id")
      .or(`agency_id.eq.${userId},freelancer_id.eq.${userId}`)
      .order("updated_at", { ascending: false })
      .limit(20);

    if (projErr) return fail("BAD_REQUEST", projErr.message, 400);

    const threads = await Promise.all(
      (projects ?? []).map(async (p) => {
        const { data: msgs } = await supabase
          .from("messages")
          .select("id, sender_id, content, created_at, users!inner(full_name, role)")
          .eq("project_id", p.id)
          .order("created_at", { ascending: true })
          .limit(100);

        const mapped = (msgs ?? []).map((m: any) => ({
          id: m.id,
          sender: m.sender_id === userId ? ("me" as const) : ("them" as const),
          senderName: m.users?.full_name || "Collaborator",
          text: m.content,
          time: new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));

        const last = mapped[mapped.length - 1];
        return {
          id: p.id,
          projectId: p.id,
          participantName: p.title,
          participantRole: p.agency_id === userId ? "Project Thread (Agency)" : "Project Thread (Freelancer)",
          lastMessage: last?.text ?? "No messages yet. Start the conversation!",
          timestamp: last?.time ?? "Now",
          unread: 0,
          messages: mapped,
        };
      })
    );

    return ok(threads);
  } catch (error) {
    return handleApiError(error);
  }
}
