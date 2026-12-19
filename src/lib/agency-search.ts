import { getDemoRole, loadDemoState } from "@/lib/demo/store";
export const communityLink = (id: string) => "/agency/communities?id=" + encodeURIComponent(id);
export const reviewLink = (id: string) => "/agency/assessments?tab=review&assessment=" + encodeURIComponent(id);
export const projectLink = (id: string) => "/agency/projects/" + encodeURIComponent(id);

type SearchRecords = {
  demo: boolean;
  projects: { id: string; title: string }[];
  communities: { id: string; name: string; members?: { name: string }[] }[];
  assessments: { id: string; title: string }[];
  people: string[];
};
export function destinations(data: SearchRecords) {
  return data
    ? [
        ...data.projects.map((p) => ({ label: p.title, href: projectLink(p.id), group: "Project" })),
        ...data.communities.map((c) => ({ label: c.name, href: communityLink(c.id), group: "Community" })),
        ...data.assessments.map((a) => ({
          label: a.title,
          href: "/agency/assessments?tab=published#" + a.id,
          group: "Assessment",
        })),
        ...data.people.map((name) => ({
          label: name,
          href: data.demo
            ? communityLink(data.communities.find((c) => c.members?.some((m) => m.name === name))?.id ?? "")
            : "/agency/discover?q=" + encodeURIComponent(name),
          group: "Freelancer",
        })),
      ]
    : [];
}
export async function agencyDestinations() {
  if (getDemoRole() === "agency") {
    const state = loadDemoState();
    const communities = state.communities ?? [];
    return destinations({
      ...state,
      communities,
      demo: true,
      people: [
        ...new Set(
          communities.flatMap((c) => c.members.filter((m) => !m.role.includes("Admin")).map((m) => m.name)),
        ),
      ],
    });
  }
  const res = await fetch("/api/agency/dashboard?search", { cache: "no-store" });
  if (!res.ok) throw Error("Search unavailable");
  return destinations({ ...(await res.json()).data, demo: false });
}
