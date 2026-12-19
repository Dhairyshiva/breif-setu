"use client";
import { InviteFreelancerPopover } from "@/components/shared/InviteFreelancerPopover";

import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2, Clock, MapPin, Search, Star, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

const CATEGORIES = [
  "All",
  "UI/UX Design",
  "Website Making",
  "Video Editing",
  "Logo Designing",
  "Mobile App",
  "AI & Automation",
];

const PROJECT_THEMES = CATEGORIES.filter((c) => c !== "All").concat(["Brand Campaign", "Custom Theme"]);

const TALENT = [
  {
    id: "1",
    name: "Aarav Mehta",
    role: "Senior UI/UX & Product Designer",
    category: "UI/UX Design",
    location: "Bengaluru, India",
    rate: "₹1,400/hr",
    experience: "7+ yrs",
    completedProjects: 34,
    availability: "Available now",
    score: 96,
    bio: "Specializes in B2B SaaS dashboards, design systems, and interactive Figma prototypes. Delivered 30+ web products with high conversion and clean handoffs.",
    portfolio: ["FinOps Billing Dashboard", "Pulse Design System (64 components)"],
    skills: ["UI/UX Design", "Figma", "Design Systems", "Prototyping"],
  },
  {
    id: "2",
    name: "Maya Lin",
    role: "Full-Stack Website Developer",
    category: "Website Making",
    location: "Singapore / Remote",
    rate: "₹1,800/hr",
    experience: "6+ yrs",
    completedProjects: 28,
    availability: "Available now",
    score: 94,
    bio: "Builds fast, responsive marketing sites and SaaS web apps using Next.js, React, Tailwind CSS, and headless CMS integrations with SEO optimization.",
    portfolio: ["Northstar SaaS Landing & App", "Kinetix Developer Portal"],
    skills: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "3",
    name: "Rohan Kapoor",
    role: "Commercial Video Editor & Motion Artist",
    category: "Video Editing",
    location: "Mumbai, India",
    rate: "₹950/hr",
    experience: "5+ yrs",
    completedProjects: 52,
    availability: "Available this week",
    score: 92,
    bio: "Crafts high-retention product launch videos, SaaS explainers, YouTube edits, and motion graphics in Premiere Pro and After Effects.",
    portfolio: ["SaaS Launch Trailer (1.2M views)", "Fintech Product Explainer"],
    skills: ["Premiere Pro", "After Effects", "Motion Graphics", "Color Grading"],
  },
  {
    id: "4",
    name: "Elena Rostova",
    role: "Brand Identity & Logo Designer",
    category: "Logo Designing",
    location: "Berlin / Remote",
    rate: "₹1,200/hr",
    experience: "8+ yrs",
    completedProjects: 47,
    availability: "Available now",
    score: 95,
    bio: "Creates memorable geometric logos, full brand guidelines, typography systems, and social media kits for startups and modern agencies.",
    portfolio: ["Brief Setu Brand Concept", "Veloce Mobility Rebrand"],
    skills: ["Logo Design", "Brand Identity", "Illustrator", "Brand Guidelines"],
  },
  {
    id: "5",
    name: "Priya Nair",
    role: "AI & Automation Specialist",
    category: "AI & Automation",
    location: "Hyderabad / Remote",
    rate: "₹2,000/hr",
    experience: "6+ yrs",
    completedProjects: 31,
    availability: "Available now",
    score: 95,
    bio: "Builds practical AI assistants and automated workflows, connecting language models with the tools teams already use.",
    portfolio: ["AI Invoice Triage Workflow", "Customer Support Copilot"],
    skills: ["OpenAI API", "Workflow Automation", "Python", "n8n"],
  },
  {
    id: "6",
    name: "Dev Shah",
    role: "Mobile App Developer",
    category: "Mobile App",
    location: "Pune / Remote",
    rate: "₹1,600/hr",
    experience: "7+ yrs",
    completedProjects: 29,
    availability: "Available this week",
    score: 94,
    bio: "Creates responsive iOS and Android apps with polished interfaces, reliable integrations, and smooth release workflows.",
    portfolio: ["Wellness Companion App", "Mobile Payments Experience"],
    skills: ["React Native", "Flutter", "iOS & Android", "API Integration"],
  },
  {
    id: "7",
    name: "Nina Kapoor",
    role: "Product Designer & Researcher",
    category: "UI/UX Design",
    location: "Delhi / Remote",
    rate: "₹1,650/hr",
    experience: "6+ yrs",
    completedProjects: 26,
    availability: "Available now",
    score: 95,
    bio: "Designs clear product journeys for SaaS teams, from early user research and prototypes through detailed design systems.",
    portfolio: ["Healthcare Scheduling Suite", "SaaS Onboarding Refresh"],
    skills: ["Figma", "User Research", "Prototyping", "Design Systems"],
  },
  {
    id: "8",
    name: "Omar Reyes",
    role: "Frontend & Webflow Developer",
    category: "Website Making",
    location: "Madrid / Remote",
    rate: "₹1,500/hr",
    experience: "5+ yrs",
    completedProjects: 22,
    availability: "Available this week",
    score: 93,
    bio: "Builds responsive marketing websites and CMS experiences with careful attention to performance and accessibility.",
    portfolio: ["Climate Tech Marketing Site", "Studio CMS Platform"],
    skills: ["Webflow", "Next.js", "Accessibility", "CMS"],
  },
  {
    id: "9",
    name: "Kavya Rao",
    role: "Video Editor & Motion Designer",
    category: "Video Editing",
    location: "Chennai / Remote",
    rate: "₹1,100/hr",
    experience: "6+ yrs",
    completedProjects: 38,
    availability: "Available now",
    score: 94,
    bio: "Edits product stories, launch films, and short-form campaigns with a strong sense of pacing and visual clarity.",
    portfolio: ["Product Launch Film", "Creator Campaign Series"],
    skills: ["Premiere Pro", "After Effects", "Editing", "Motion Design"],
  },
  {
    id: "10",
    name: "Ibrahim Hassan",
    role: "Brand & Visual Identity Designer",
    category: "Logo Designing",
    location: "Dubai / Remote",
    rate: "₹1,300/hr",
    experience: "7+ yrs",
    completedProjects: 33,
    availability: "Available now",
    score: 96,
    bio: "Creates distinctive identity systems for growing businesses, including logos, typography, and practical brand guidelines.",
    portfolio: ["Atlas Foods Identity", "Northline Mobility Brand"],
    skills: ["Logo Design", "Illustrator", "Typography", "Brand Systems"],
  },
  {
    id: "11",
    name: "Laura Chen",
    role: "iOS & Android App Engineer",
    category: "Mobile App",
    location: "Taipei / Remote",
    rate: "₹1,900/hr",
    experience: "8+ yrs",
    completedProjects: 35,
    availability: "Available now",
    score: 97,
    bio: "Ships reliable mobile products from prototype to app store, with experience across native and cross-platform builds.",
    portfolio: ["Travel Planner App", "Personal Finance Companion"],
    skills: ["Swift", "React Native", "Mobile UX", "App Store Release"],
  },
  {
    id: "12",
    name: "Mateo Silva",
    role: "AI Workflow Engineer",
    category: "AI & Automation",
    location: "Lisbon / Remote",
    rate: "₹2,200/hr",
    experience: "5+ yrs",
    completedProjects: 19,
    availability: "Available this week",
    score: 94,
    bio: "Connects AI models, business tools, and human review steps to make dependable automations for everyday team workflows.",
    portfolio: ["Research Intake Assistant", "Operations Workflow Hub"],
    skills: ["LLM Workflows", "Python", "API Integrations", "Zapier"],
  },
];

export default function AgencyDiscoverFreelancersPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  useEffect(()=>{setQuery(new URLSearchParams(location.search).get("q")??"")},[]);
  const [query, setQuery] = useState("");
  const [invited, setInvited] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteStatusMap, setInviteStatusMap] = useState<
    Record<string, "idle" | "inviting" | "invited" | "failed">
  >({});
  const [talentList, setTalentList] = useState<Array<(typeof TALENT)[number] & { isReal?: boolean }>>([]);
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [inviteModalTalent, setInviteModalTalent] = useState<
    ((typeof TALENT)[number] & { isReal?: boolean }) | null
  >(null);
  const [selectedTheme, setSelectedTheme] = useState<string>("Website Making");
  const [customTheme, setCustomTheme] = useState<string>("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [invitedThemesMap, setInvitedThemesMap] = useState<Record<string, string>>({});

  useEffect(() => {
    if (getDemoRole()) {
      setTalentList(TALENT);
      const ds = loadDemoState();
      setProjects(ds.projects.map((p) => ({ id: p.id, title: p.title })));
      if (ds.projects.length > 0) {
        setActiveProjectId(ds.projects[0].id);
        setSelectedProjectId(ds.projects[0].id);
      }
      return;
    }

    fetch("/api/freelancers", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const rows = json?.data;
        if (Array.isArray(rows) && rows.length > 0) {
          const realMapped = rows.map((f: any) => ({
            id: f.user_id,
            isReal: true,
            name: f.users?.full_name || f.users?.email || "Freelancer",
            role: f.headline || "Freelancer",
            category: "All",
            location: "Remote",
            rate: f.hourly_rate ? `₹${f.hourly_rate}/hr` : "₹1,200–₹1,800/hr",
            experience: `${f.experience_years ?? 0}+ yrs`,
            completedProjects: 0,
            availability: f.availability_status || "Available now",
            score: 0,
            bio: f.bio || "Registered BriefSetu freelancer.",
            portfolio: f.portfolio_url ? [f.portfolio_url] : [],
            skills: Array.isArray(f.skills) && f.skills.length > 0 ? f.skills : ["General"],
          }));
          setTalentList(realMapped);
        }
      })
      .catch(() => null);

    fetch("/api/projects", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const rows = json?.data;
        if (Array.isArray(rows) && rows.length > 0) {
          setProjects(rows.map((r: any) => ({ id: r.id, title: r.title })));
          setActiveProjectId(rows[0].id);
          setSelectedProjectId(rows[0].id);
        }
      })
      .catch(() => null);
  }, []);

  const openInviteModal = (t: (typeof TALENT)[number] & { isReal?: boolean }) => {
    const current = inviteStatusMap[t.id];
    if (current === "inviting" || current === "invited") return;
    const defaultTheme =
      t.category && t.category !== "All" && PROJECT_THEMES.includes(t.category) ? t.category : "Website Making";
    setSelectedTheme(defaultTheme);
    setCustomTheme("");
    setSelectedProjectId(activeProjectId ?? "__new__");
    setInviteModalTalent(t);
  };

  const handleInvite = async (
    t: (typeof TALENT)[number] & { isReal?: boolean },
    themeLabel: string,
    targetProjectId: string | null,
  ) => {
    const current = inviteStatusMap[t.id];
    if (current === "inviting" || current === "invited") return;

    setInviteModalTalent(null);
    setInviteError(null);
    setInviteStatusMap((prev) => ({ ...prev, [t.id]: "inviting" }));
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const projTitle =
          ds.projects.find((p) => p.id === targetProjectId)?.title ?? `${themeLabel} Collaboration with ${t.name}`;
        ds.notifications.unshift({
          id: `notif-${Date.now()}`,
          type: "project_invite",
          title: `Invitation sent to ${t.name}`,
          description: `Project Theme: ${themeLabel} • Project: ${projTitle}`,
          createdAt: new Date().toISOString(),
          read: false,
          requiresResponse: false,
          responseStatus: "info",
        });
        saveDemoState(ds);
        setInvitedThemesMap((prev) => ({ ...prev, [t.id]: themeLabel }));
        setInviteStatusMap((prev) => ({ ...prev, [t.id]: "invited" }));
        setInvited(`${t.name} (Theme: ${themeLabel})`);
        return;
      }

      let projectId = targetProjectId && targetProjectId !== "__new__" ? targetProjectId : null;
      if (!projectId) {
        const pRes = await fetch("/api/projects", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: `${themeLabel} — ${t.name}`,
            category: themeLabel,
            status: "open",
          }),
        });
        if (pRes.ok) {
          const pJson = await pRes.json();
          projectId = pJson?.data?.id ?? null;
          if (projectId) {
            setActiveProjectId(projectId);
            setProjects((prev) => [{ id: projectId!, title: `${themeLabel} — ${t.name}` }, ...prev]);
          }
        } else if (pRes.status === 401 || pRes.status === 403) {
          setInviteStatusMap((prev) => ({ ...prev, [t.id]: "failed" }));
          setInviteError("Please sign in as an Agency to send real project invitations.");
          return;
        } else {
          setInviteStatusMap((prev) => ({ ...prev, [t.id]: "failed" }));
          setInviteError(`Could not create project for ${t.name}.`);
          return;
        }
      }

      if (projectId && t.isReal) {
        const assignRes = await fetch(`/api/projects/${projectId}/assign`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ freelancerId: t.id }),
        });
        if (!assignRes.ok) {
          setInviteStatusMap((prev) => ({ ...prev, [t.id]: "failed" }));
          setInviteError(`Failed to assign ${t.name} to project.`);
          return;
        }
      }
      if (projectId) {
        const msgRes = await fetch(`/api/projects/${projectId}/messages`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `Project invitation sent to ${t.name} (${t.role}). Project Theme: ${themeLabel}.`,
          }),
        });
        if (!msgRes.ok) {
          setInviteStatusMap((prev) => ({ ...prev, [t.id]: "failed" }));
          setInviteError(`Failed to send invitation message to ${t.name}.`);
          return;
        }
      }
      setInvitedThemesMap((prev) => ({ ...prev, [t.id]: themeLabel }));
      setInviteStatusMap((prev) => ({ ...prev, [t.id]: "invited" }));
      setInvited(`${t.name} (Theme: ${themeLabel})`);
    } catch {
      setInviteStatusMap((prev) => ({ ...prev, [t.id]: "failed" }));
      setInviteError(`Failed to send invitation to ${t.name}.`);
    }
  };

  const filtered = talentList.filter((t) => {
    const matchesCategory =
      selectedCategory === "All" || t.category === selectedCategory || t.skills.includes(selectedCategory);
    const matchesQuery =
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.role.toLowerCase().includes(query.toLowerCase()) ||
      t.skills.some((s) => s.toLowerCase().includes(query.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  return (
    <AppShell
      role="agency"
      title="Find Freelancers"
      subtitle="Select the type of work you need and review detailed freelancer profiles"
    >
      <div className="space-y-6">
        {invited && <SuccessBanner message={`Project invitation sent to ${invited}.`} />}
        {inviteError && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {inviteError}
          </p>
        )}

        {/* Category Selector & Search */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(talentList.some((t) => t.isReal)
              ? ["All", ...new Set(talentList.flatMap((t) => t.skills))]
              : CATEGORIES
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search by name, role, or skill (e.g. Figma, Premiere, Next.js)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Detailed Freelancer Cards */}
        {filtered.length === 0 ? (
          <EmptyState
            title="No freelancers match this filter"
            description="Try selecting 'All' categories or clearing your search."
            actionLabel="Reset filters"
            onAction={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {filtered.map((t) => (
              <Card key={t.id} className="hover:border-indigo-200 hover:shadow-md">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 text-white font-semibold">
                        {t.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">{t.name}</h3>
                        <p className="text-xs font-medium text-indigo-600">{t.role}</p>
                      </div>
                    </div>
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> {t.isReal ? "Profile" : t.score + "% Score"}
                    </Badge>
                  </div>

                  {/* Key Stats Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Rate</span>
                      <span className="font-semibold text-slate-900">{t.rate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Experience</span>
                      <span className="font-semibold text-slate-900">{t.experience}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Projects</span>
                      <span className="font-semibold text-slate-900">
                        {t.isReal ? t.availability : t.completedProjects + " done"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Status</span>
                      <span className="font-semibold text-emerald-700">{t.availability}</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{t.bio}</p>

                  {/* Portfolio Highlights */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Recent Work
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-700">
                      {t.portfolio.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1"
                        >
                          <Briefcase className="h-3 w-3 text-slate-500" /> {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Skills & Location */}
                  <div className="flex flex-wrap gap-1.5">
                    {t.skills.map((s) => (
                      <Badge key={s} variant="blue">
                        {s}
                      </Badge>
                    ))}
                  </div>

                  <div className="relative flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {t.location}
                    </span>
                    {(() => {
                      const status = inviteStatusMap[t.id] ?? "idle";
                      const invitedTheme = invitedThemesMap[t.id];
                      if (status === "invited") {
                        return (
                          <div className="flex flex-wrap items-center gap-2">
                            {invitedTheme && <Badge variant="blue">Theme: {invitedTheme}</Badge>}
                            <Button
                              size="sm"
                              disabled
                              className="bg-emerald-600 text-white opacity-100 cursor-default"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Invited
                            </Button>
                          </div>
                        );
                      }
                      if (status === "failed") {
                        return (
                          <Button
                            size="sm"
                            className="bg-rose-600 hover:bg-rose-700 text-white"
                            onClick={() => openInviteModal(t)}
                          >
                            Invitation Failed — Retry
                          </Button>
                        );
                      }
                      if (t.isReal) return <InviteFreelancerPopover defaultFreelancer={t} buttonLabel="Invite" />;
                      return (
                        <Button
                          size="sm"
                          disabled={status === "inviting"}
                          className="bg-indigo-600 hover:bg-indigo-700"
                          onClick={() => openInviteModal(t)}
                        >
                          {status === "inviting" ? "Inviting..." : "Invite to Project"}
                        </Button>
                      );
                    })()}

                    {inviteModalTalent?.id === t.id && (
                      <div className="absolute right-0 bottom-full z-40 mb-2 w-80 rounded-xl border border-indigo-500/40 bg-slate-900/95 p-4 text-slate-100 shadow-2xl backdrop-blur-xl space-y-3">
                        <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                          <div>
                            <h4 className="text-xs font-bold text-white">Invite {inviteModalTalent.name}</h4>
                            <p className="text-[11px] text-slate-400">Pick project theme &amp; target project</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setInviteModalTalent(null)}
                            className="rounded p-1 text-slate-400 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Project Theme / Category
                          </label>
                          <select
                            value={selectedTheme}
                            onChange={(e) => setSelectedTheme(e.target.value)}
                            className="mt-1 h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {PROJECT_THEMES.map((theme) => (
                              <option key={theme} value={theme}>
                                {theme}
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedTheme === "Custom Theme" && (
                          <Input
                            className="h-8 text-xs"
                            value={customTheme}
                            onChange={(e) => setCustomTheme(e.target.value)}
                            placeholder="Custom theme (e.g. 3D Product Reel)"
                          />
                        )}

                        <div>
                          <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Associate with Project
                          </label>
                          <select
                            value={selectedProjectId}
                            onChange={(e) => setSelectedProjectId(e.target.value)}
                            className="mt-1 h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title}
                              </option>
                            ))}
                            <option value="__new__">+ Create New Project for Theme</option>
                          </select>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <Button size="sm" variant="outline" onClick={() => setInviteModalTalent(null)}>
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white"
                            onClick={() => {
                              const finalTheme =
                                selectedTheme === "Custom Theme"
                                  ? customTheme.trim() || "Custom Project"
                                  : selectedTheme;
                              handleInvite(inviteModalTalent, finalTheme, selectedProjectId || null);
                            }}
                          >
                            Send Invitation
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
