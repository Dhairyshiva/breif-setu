import { requireAuth } from "@/lib/auth/guards";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { parseTaskDescription } from "@/lib/workflow/models";

// Dashboard queries omit brief bodies, assessment answers and private profile fields.
export async function GET(request: Request) {
  try {
    const auth = await requireAuth(["agency"]);
    if (auth.error) return auth.error;
    const { supabase, userId } = auth.ctx;

    const directory = () =>
      supabase
        .from("freelancer_profiles")
        .select("user_id,users!inner(full_name)", { count: "exact" })
        .order("updated_at", { ascending: false })
        .limit(50);
    const published = () =>
      supabase
        .from("assessments")
        .select("id,title,created_at", { count: "exact" })
        .eq("created_by", userId)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(50);
    const first = <T>(value: T | T[]) => (Array.isArray(value) ? value[0] : value);
    if (new URL(request.url).searchParams.has("search")) {
      const [people, tests, projects, groups] = await Promise.all([
        directory(),
        published(),
        supabase
          .from("projects")
          .select("id,title")
          .eq("agency_id", userId)
          .order("updated_at", { ascending: false })
          .limit(100),
        supabase
          .from("communities")
          .select("id,name")
          .eq("created_by", userId)
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      if ([people, tests, projects, groups].some((r) => r.error))
        return fail("BAD_REQUEST", "Cannot load search records", 400);
      return ok({
        people: (people.data ?? []).map((p) => first(p.users)?.full_name).filter(Boolean),
        assessments: tests.data ?? [],
        projects: projects.data ?? [],
        communities: groups.data ?? [],
      });
    }
    const submissionPage = (offset: number) =>
      supabase
        .from("test_submissions")
        .select(
          "id,assessment_id,submitted_at,assessments!inner(created_by,title),users(full_name),assessment_results(score,feedback)",
          { count: "exact" },
        )
        .eq("assessments.created_by", userId)
        .order("submitted_at", { ascending: false })
        .order("id")
        .range(offset, offset + 499);
    const [groups, people, tests, projects, results] = await Promise.all([
      supabase
        .from("communities")
        .select("id,name,description,created_at,community_memberships(count)", { count: "exact" })
        .eq("created_by", userId)
        .order("created_at", { ascending: false })
        .limit(100),
      directory(),
      published(),
      supabase
        .from("projects")
        .select(
          "id,title,deadline,status,freelancer:users!projects_freelancer_id_fkey(full_name),tasks(title,created_at,status,description,assignee:users!tasks_assignee_id_fkey(full_name))",
          { count: "exact" },
        )
        .eq("agency_id", userId)
        .in("status", ["in_progress", "in_review"])
        .order("updated_at", { ascending: false })
        .limit(100),
      submissionPage(0),
    ]);
    const failed = [groups, people, tests, projects, results].findIndex((row) => row.error);
    if (failed >= 0)
      return fail(
        "BAD_REQUEST",
        "Could not load " + ["communities", "freelancers", "assessments", "projects", "submissions"][failed],
        400,
      );
    const submissions = results.data ?? [];
    while (submissions.length < (results.count ?? 0)) {
      const next = await submissionPage(submissions.length);
      if (next.error || !next.data?.length)
        return fail("BAD_REQUEST", "Submission history changed. Refresh to retry.", 400);
      submissions.push(...next.data);
    }
    return ok({
      taskEvents: (projects.data ?? []).flatMap((p) =>
        p.tasks.map((t) => ({
          label: "Task created · " + t.title + " · " + p.title,
          href: "/agency/projects/" + p.id,
          happened_at: t.created_at,
        })),
      ),
      totals: [groups.count, people.count, tests.count, projects.count],
      communities: (groups.data ?? []).map((c) => ({
        ...c,
        memberCount: c.community_memberships?.[0]?.count ?? 0,
      })),
      people: (people.data ?? []).map((p) => first(p.users)?.full_name).filter(Boolean),
      assessments: tests.data ?? [],
      projects: (projects.data ?? []).map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        deadline: p.deadline,
        names: [
          ...new Set(
            [first(p.freelancer)?.full_name, ...p.tasks.map((t) => first(t.assignee)?.full_name)].filter(Boolean),
          ),
        ],
        done: p.tasks.filter((t) => t.status === "done").length,
        total: p.tasks.length,
        reviews: p.tasks.flatMap((t) =>
          (parseTaskDescription(t.description).meta.reviewHistory ?? []).map((h) => ({
            title: t.title,
            reviewer: h.reviewerName,
            status: h.status,
            at: h.reviewedAt,
          })),
        ),
      })),
      submissions: submissions.map((s) => {
        const result = first(s.assessment_results);
        return {
          id: s.id,
          assessmentId: s.assessment_id,
          assessmentTitle: first(s.assessments)?.title,
          freelancerName: first(s.users)?.full_name,
          submittedAt: s.submitted_at,
          status: result?.feedback?.decision ?? "submitted",
          score: result?.score,
        };
      }),
    });
  } catch (e) {
    return handleApiError(e);
  }
}
