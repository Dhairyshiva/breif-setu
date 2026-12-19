import { getDemoRole, loadDemoState } from "@/lib/demo/store";
import type {
  AgencyProfile,
  Assessment,
  AssessmentResult,
  Community,
  FreelancerProfile,
  MessageThread,
  MissingInfoNotification,
  Project,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

async function request<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      credentials: "include",
      cache: "no-store",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
    if (!res.ok) {
      throw Error("Unable to load data. Check your account and connection.");
    }
    const json = await res.json();
    return (json?.data ?? json) as T;
  } catch (error) {
    if (getDemoRole()) return fallback;
    throw error;
  }
}

const DEMO_FREELANCER: FreelancerProfile = {
  id: "fl-1",
  name: "Aarav Mehta",
  headline: "Senior Product Designer & Design Systems Architect",
  bio: "8+ years crafting B2B SaaS interfaces, component libraries, and AI-assisted workflows for high-growth startups.",
  location: "Bengaluru, India",
  hourlyRate: 1500,
  availability: "available",
  completedProjects: 24,
  avgScore: 94,
  skills: [
    { name: "Design Systems", level: "Expert", verified: true },
    { name: "Next.js / React", level: "Expert", verified: true },
    { name: "Figma Prototyping", level: "Expert", verified: true },
    { name: "AI UX Patterns", level: "Intermediate" },
  ],
  portfolio: [
    {
      id: "p1",
      title: "FinOps Analytics Workspace",
      summary: "Redesigned multi-tenant billing dashboard, reducing onboarding time by 42%.",
      tag: "SaaS",
    },
    {
      id: "p2",
      title: "Pulse Design System",
      summary: "64 accessible React + Tailwind primitives adopted across 4 product squads.",
      tag: "Design System",
    },
  ],
};

const DEMO_AGENCIES: AgencyProfile[] = [
  {
    id: "ag-1",
    name: "Northstar Digital",
    tagline: "AI-first product studio for fintech & SaaS",
    description: "We partner with Series A–C teams to ship production web apps, design systems, and AI copilots.",
    location: "San Francisco / Remote",
    website: "https://northstardigital.example",
    verified: true,
    specialties: ["Product Design", "Next.js", "AI Workflows"],
    activeProjectsCount: 6,
    communityCount: 2,
  },
  {
    id: "ag-2",
    name: "Kinetix Labs",
    tagline: "Enterprise cloud & developer tooling studio",
    description: "Specialized in complex data-heavy interfaces, developer portals, and design engineering.",
    location: "London / Remote",
    website: "https://kinetixlabs.example",
    verified: true,
    specialties: ["TypeScript", "Design Engineering", "Data Viz"],
    activeProjectsCount: 4,
    communityCount: 1,
  },
];

const DEMO_COMMUNITIES: Community[] = [
  {
    id: "com-1",
    name: "Northstar Design & Frontend Guild",
    agencyName: "Northstar Digital",
    description: "Vetted product designers and React engineers collaborating on client sprints.",
    memberCount: 128,
    openAssessments: 2,
    tags: ["React", "Design Systems", "Figma"],
    joined: true,
  },
  {
    id: "com-2",
    name: "Kinetix AI Interface Collective",
    agencyName: "Kinetix Labs",
    description: "Specialists building agentic UIs, streaming interfaces, and enterprise dashboards.",
    memberCount: 74,
    openAssessments: 1,
    tags: ["Next.js", "AI UX", "TypeScript"],
    joined: false,
  },
];

const DEMO_ASSESSMENT: Assessment = {
  id: "asm-1",
  title: "Senior SaaS Frontend & Design Systems",
  agencyName: "Northstar Digital",
  communityName: "Northstar Design & Frontend Guild",
  durationMinutes: 15,
  difficulty: "Advanced",
  skills: ["React", "TypeScript", "Accessibility", "Design Systems"],
  questions: [
    {
      id: "q1",
      prompt:
        "Which pattern best prevents prop-drilling while keeping component APIs composable in a design system?",
      options: [
        "Compound components with React Context",
        "Global window variables",
        "Inline style overrides on every child",
        "Deeply nested boolean flags",
      ],
      correctIndex: 0,
    },
    {
      id: "q2",
      prompt: "When designing an AI project brief editor, how should missing required fields be surfaced?",
      options: [
        "Hide them until form submission fails",
        "Show inline contextual alerts with direct jump-to-field actions",
        "Log them only to the browser console",
        "Disable the entire page",
      ],
      correctIndex: 1,
    },
    {
      id: "q3",
      prompt: "What is the primary benefit of semantic design tokens over raw hex values?",
      options: [
        "Larger CSS bundle size",
        "Consistent theming and predictable contrast across states",
        "Eliminates the need for responsive layouts",
        "Forces fixed pixel widths",
      ],
      correctIndex: 1,
    },
  ],
};

const DEMO_RESULTS: AssessmentResult[] = [
  {
    id: "res-1",
    assessmentId: "asm-1",
    assessmentTitle: "Senior SaaS Frontend & Design Systems",
    candidateName: "Aarav Mehta",
    score: 94,
    percentile: 96,
    status: "passed",
    feedback: "Strong grasp of composable UI architecture and accessible state management.",
    completedAt: "2026-12-12",
  },
  {
    id: "res-2",
    assessmentId: "asm-1",
    assessmentTitle: "Senior SaaS Frontend & Design Systems",
    candidateName: "Maya Lin",
    score: 88,
    percentile: 89,
    status: "passed",
    feedback: "Clean component hierarchy; minor gaps in keyboard navigation edge cases.",
    completedAt: "2026-12-11",
  },
];

const DEMO_PROJECTS: Project[] = [
  {
    id: "proj-1",
    title: "AI Client Onboarding Portal",
    agencyName: "Northstar Digital",
    status: "active",
    progress: 65,
    dueDate: "2026-12-28",
    brief: {
      overview:
        "Build a self-serve onboarding portal where enterprise clients upload requirements and receive an AI-structured project brief.",
      objectives: [
        "Reduce manual scoping calls by 50%",
        "Surface missing scope details before sprint kickoff",
        "Provide real-time milestone visibility for both agency and client",
      ],
      deliverables: [
        "Responsive Next.js + Tailwind frontend",
        "Interactive AI Brief Viewer & Inline Editor",
        "Role-based workspace for Freelancers and Agency leads",
      ],
      timeline: "3-week sprint (Dec 10 – Dec 28, 2026)",
      missingFields: ["Target SLA response time", "Staging environment URL"],
    },
    tasks: [
      {
        id: "t1",
        title: "Finalize design tokens & AppShell",
        assignee: "Aarav Mehta",
        dueDate: "Dec 15",
        completed: true,
        priority: "high",
      },
      {
        id: "t2",
        title: "Implement AI Brief Viewer & Checklist",
        assignee: "Aarav Mehta",
        dueDate: "Dec 18",
        completed: false,
        priority: "high",
      },
      {
        id: "t3",
        title: "Connect missing-info notification banner",
        assignee: "Northstar Lead",
        dueDate: "Dec 20",
        completed: false,
        priority: "medium",
      },
    ],
  },
];

const DEMO_NOTIFICATIONS: MissingInfoNotification[] = [
  {
    id: "notif-1",
    projectId: "proj-1",
    projectTitle: "AI Client Onboarding Portal",
    field: "Target SLA response time",
    severity: "high",
    message: "AI brief detected no SLA target for client support tiers.",
    resolved: false,
  },
  {
    id: "notif-2",
    projectId: "proj-1",
    projectTitle: "AI Client Onboarding Portal",
    field: "Staging environment URL",
    severity: "medium",
    message: "Required before QA handoff to the freelancer squad.",
    resolved: false,
  },
];

const DEMO_THREADS: MessageThread[] = [
  {
    id: "msg-1",
    participantName: "Elena Vance (Northstar Digital)",
    participantRole: "Agency Lead",
    lastMessage: "The AI brief is updated—can you review the deliverables tab?",
    timestamp: "10:42 AM",
    unread: 1,
    messages: [
      { id: "m1", sender: "them", text: "Hi Aarav, welcome to the sprint!", time: "10:30 AM" },
      { id: "m2", sender: "me", text: "Thanks Elena! Checking the project workspace now.", time: "10:35 AM" },
      {
        id: "m3",
        sender: "them",
        text: "The AI brief is updated—can you review the deliverables tab?",
        time: "10:42 AM",
      },
    ],
  },
];

const SAMPLE_THREADS_KEY = "briefsetu_sample_threads_v1";

const DEFAULT_SAMPLE_THREADS: MessageThread[] = [
  {
    id: "sample-thread-1",
    participantName: "Aarav Mehta · Brand Identity & Web Portal",
    participantRole: "Product Designer & Frontend",
    lastMessage: "Shared the updated Figma prototype and responsive brief checklist.",
    timestamp: "10:45 AM",
    unread: 1,
    messages: [
      {
        id: "st1-m1",
        sender: "them",
        text: "Hi! I reviewed the Brand Identity & Web Portal brief and mapped out the key deliverables.",
        time: "10:12 AM",
      },
      {
        id: "st1-m2",
        sender: "me",
        text: "Great, can you confirm the timeline for the homepage hero and design tokens?",
        time: "10:28 AM",
      },
      {
        id: "st1-m3",
        sender: "them",
        text: "Shared the updated Figma prototype and responsive brief checklist.",
        time: "10:45 AM",
      },
    ],
  },
  {
    id: "sample-thread-2",
    participantName: "Rohan Kapoor · 30s Product Launch Reel",
    participantRole: "Video Editor & Motion Artist",
    lastMessage: "First cut in 1080x1920 with captions is ready for your review.",
    timestamp: "Yesterday",
    unread: 0,
    messages: [
      {
        id: "st2-m1",
        sender: "me",
        text: "Please keep the pacing tight around the 3-step workflow section.",
        time: "Yesterday",
      },
      {
        id: "st2-m2",
        sender: "them",
        text: "First cut in 1080x1920 with captions is ready for your review.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "sample-thread-3",
    participantName: "BriefSetu Studio · SaaS Dashboard Brief",
    participantRole: "Client / Agency Lead",
    lastMessage: "Milestone 1 approved — moving into component QA this week.",
    timestamp: "2d ago",
    unread: 0,
    messages: [
      {
        id: "st3-m1",
        sender: "them",
        text: "Milestone 1 approved — moving into component QA this week.",
        time: "2d ago",
      },
    ],
  },
];

export function loadSampleThreads(): MessageThread[] {
  if (typeof window === "undefined") return DEFAULT_SAMPLE_THREADS;
  try {
    const raw = window.localStorage.getItem(SAMPLE_THREADS_KEY);
    if (!raw) {
      window.localStorage.setItem(SAMPLE_THREADS_KEY, JSON.stringify(DEFAULT_SAMPLE_THREADS));
      return DEFAULT_SAMPLE_THREADS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SAMPLE_THREADS;
  } catch {
    return DEFAULT_SAMPLE_THREADS;
  }
}

export function saveSampleThreadMessage(threadId: string, text: string, time: string) {
  if (typeof window === "undefined") return;
  try {
    const list = loadSampleThreads();
    const updated = list.map((t) =>
      t.id === threadId
        ? {
            ...t,
            lastMessage: text,
            timestamp: time,
            messages: [...t.messages, { id: String(Date.now()), sender: "me" as const, text, time }],
          }
        : t,
    );
    window.localStorage.setItem(SAMPLE_THREADS_KEY, JSON.stringify(updated));
  } catch {
    /* Ignore storage quota errors. */
  }
}

export const api = {
  getFreelancerProfile: async (): Promise<FreelancerProfile> => {
    if (getDemoRole()) {
      const ds = loadDemoState();
      const fp = ds.freelancerProfile;
      const availRev: Record<string, FreelancerProfile["availability"]> = {
        available: "available",
        busy: "limited",
        unavailable: "booked",
      };
      return {
        ...DEMO_FREELANCER,
        id: "demo-freelancer",
        name: fp.name,
        headline: fp.headline,
        bio: fp.bio,
        location: fp.location,
        portfolio: fp.portfolioUrl
          ? [{ id: "site", title: "Portfolio", summary: fp.portfolioUrl, tag: "Portfolio" }]
          : [],
        hourlyRate: fp.hourlyRate,
        availability: availRev[fp.availability] ?? "available",
        skills: fp.skills.map((s) => ({ name: s, level: "Expert", verified: true })),
      };
    }
    const me = await request<any>("/api/auth/me", null);
    if (!me || me.role !== "freelancer" || !me.profile) throw Error("Profile unavailable");
    const p = me.profile;
    return {
      id: me.id,
      name: me.fullName || me.email || "Freelancer",
      headline: p.headline || "",
      bio: p.bio || "",
      location: p.location || "",
      hourlyRate: p.hourly_rate ?? 0,
      availability:
        p.availability_status === "busy"
          ? "limited"
          : p.availability_status === "unavailable"
            ? "booked"
            : "available",
      completedProjects: p.completed_projects ?? 0,
      avgScore: p.avg_score ?? 0,
      skills: Array.isArray(p.skills)
        ? p.skills.map((s: string) => ({
            name: s,
            level: "Intermediate",
            verified: p.verified_skills?.includes(s) ?? false,
          }))
        : [],
      portfolio: p.portfolio_url
        ? [{ id: "port-1", title: "Portfolio Link", summary: p.portfolio_url, tag: "Portfolio" }]
        : [],
    };
  },
  getAgencies: async (): Promise<AgencyProfile[]> => {
    if (getDemoRole()) return DEMO_AGENCIES;
    const rows = await request<any[]>("/api/agencies", []);
    if (!Array.isArray(rows) || rows.length === 0) return [];
    return rows.map((r) => ({
      id: r.user_id,
      name: r.company_name || r.users?.full_name || "Agency",
      tagline: r.tagline || "",
      description: r.description || "",
      location: r.location || "Remote",
      website: r.website_url || "",
      verified: false,
      specialties: r.industry ? [r.industry] : [],
      activeProjectsCount: 0,
      communityCount: 0,
    }));
  },
  getCommunities: async (): Promise<Community[]> => {
    const rows = await request<any[]>("/api/communities", []);
    if (!Array.isArray(rows) || rows.length === 0) return [];
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      agencyName: r.category || "Community",
      description: r.description || "",
      memberCount: r.memberCount ?? 0,
      openAssessments: 1,
      tags: [r.category || "general"],
      joined: false,
    }));
  },
  getAssessment: async (id: string): Promise<Assessment> => {
    if (id === "asm-1") {
      const list = await request<any[]>("/api/assessments", []);
      if (!Array.isArray(list) || list.length === 0) throw Error("Assessment unavailable");
      const a = list[0];
      return {
        id: a.id,
        title: a.title,
        agencyName: "BriefSetu Verified",
        communityName: (a.skill_tags ?? []).join(", ") || "Skill Track",
        durationMinutes: a.time_limit_minutes ?? 15,
        difficulty: a.difficulty ?? "Intermediate",
        skills: a.skill_tags ?? [],
        questions:
          Array.isArray(a.questions) && a.questions.length > 0
            ? a.questions.map((q: any) => ({
                id: q.id,
                prompt: q.prompt,
                options: Array.isArray(q.options) && q.options.length > 0 ? q.options : [],
                correctIndex: 0,
              }))
            : [],
      };
    }
    const a = await request<any>(`/api/assessments/${id}`, null);
    if (!a) throw Error("Assessment unavailable");
    return {
      id: a.id,
      title: a.title,
      agencyName: "BriefSetu Verified",
      communityName: (a.skill_tags ?? []).join(", ") || "Skill Track",
      durationMinutes: a.time_limit_minutes ?? 15,
      difficulty: a.difficulty ?? "Intermediate",
      skills: a.skill_tags ?? [],
      questions:
        Array.isArray(a.questions) && a.questions.length > 0
          ? a.questions.map((q: any) => ({
              id: q.id,
              prompt: q.prompt,
              options: Array.isArray(q.options) && q.options.length > 0 ? q.options : [],
              correctIndex: 0,
            }))
          : [],
    };
  },
  getAssessmentResults: async (): Promise<AssessmentResult[]> => {
    const list = await request<any[]>("/api/assessments", []);
    if (!Array.isArray(list) || list.length === 0) return [];
    const rows = await request<any[]>(`/api/assessments/${list[0].id}/results`, []);
    if (!Array.isArray(rows) || rows.length === 0) return [];
    return rows.map((r) => ({
      id: r.id,
      assessmentId: r.assessment_id,
      assessmentTitle: list[0].title,
      candidateName: "Verified Candidate",
      score: Number(r.score),
      percentile: Number(r.score),
      status: r.passed ? "passed" : "review",
      feedback: r.feedback?.summary || "Evaluated against rubric.",
      completedAt: (r.evaluated_at || "").slice(0, 10),
    }));
  },
  getProjects: async (): Promise<Project[]> => {
    if (getDemoRole()) {
      const ds = loadDemoState();
      return ds.projects.map((p) => ({
        id: p.id,
        title: p.title,
        agencyName: p.agencyName,
        status: p.status === "in_progress" ? "active" : (p.status as Project["status"]),
        progress: 60,
        dueDate: p.dueDate,
        brief: {
          overview: p.overview,
          objectives: p.objectives,
          deliverables: p.deliverables,
          timeline: p.dueDate,
          missingFields: p.missingFields,
        },
        tasks: ds.assignments
          .filter((a) => a.projectId === p.id)
          .map((a) => ({
            id: a.id,
            title: a.title,
            assignee: a.assigneeName,
            dueDate: a.deadline,
            completed: a.lifecycleStatus === "completed",
            priority: a.priority === "urgent" ? "high" : a.priority,
          })),
      }));
    }
    const rows = await request<any[]>("/api/projects", []);
    if (!Array.isArray(rows) || rows.length === 0) return [];
    return rows.map((r) => {
      const sd = r.project_briefs?.structured_data;
      return {
        id: r.id,
        title: r.title,
        agencyName: r.agency_name || "Agency Project",
        status: r.status === "in_progress" ? "active" : r.status,
        updatedAt: [r.updated_at, ...(r.tasks ?? []).map((t: any) => t.updated_at)].sort().at(-1),
        freelancerName: r.freelancer?.full_name,
        progress:
          r.status === "completed"
            ? 100
            : r.tasks?.length
              ? Math.round((100 * r.tasks.filter((t: any) => t.status === "done").length) / r.tasks.length)
              : 0,
        dueDate: r.deadline ? String(r.deadline).slice(0, 10) : "Not set",
        brief: {
          overview: sd?.projectDescription?.value || sd?.summary || r.project_briefs?.raw_prompt || "",
          objectives: sd?.objective?.value ? [sd.objective.value] : sd?.objectives || [],
          deliverables:
            sd?.deliverables?.value ||
            (Array.isArray(sd?.deliverables) ? sd.deliverables.map((d: any) => d.title ?? d) : []),
          timeline: sd?.editor?.deadline || sd?.deadline?.value || sd?.timelineMilestones?.[0]?.dueDate || "",
          missingFields: sd?.missingFields || [],
        },
        tasks: [],
      };
    });
  },
  getProject: async (id: string): Promise<Project> => {
    if (getDemoRole()) {
      const list = await api.getProjects();
      return list.find((p) => p.id === id) ?? list[0] ?? DEMO_PROJECTS[0];
    }
    if (id === "proj-1") {
      const list = await api.getProjects();
      if (list[0]) return api.getProject(list[0].id);
      throw Error("Project unavailable");
    }
    const r = await request<any>(`/api/projects/${id}`, null);
    if (!r) throw Error("Project unavailable");
    const sd = r.project_briefs?.structured_data;
    const tasks = await request<any[]>(`/api/projects/${id}/tasks`, []);
    return {
      id: r.id,
      title: r.title,
      agencyName: r.agency_name || "Agency Project",
      status: r.status === "in_progress" ? "active" : r.status,
      progress:
        r.status === "completed"
          ? 100
          : tasks.length
            ? Math.round((100 * tasks.filter((t) => t.status === "done").length) / tasks.length)
            : 0,
      dueDate: r.deadline ? String(r.deadline).slice(0, 10) : "Not set",
      brief: {
        overview: sd?.projectDescription?.value || sd?.summary || r.project_briefs?.raw_prompt || "",
        objectives: sd?.objective?.value ? [sd.objective.value] : sd?.objectives || [],
        deliverables:
          sd?.deliverables?.value ||
          (Array.isArray(sd?.deliverables) ? sd.deliverables.map((d: any) => d.title ?? d) : []),
        timeline: sd?.editor?.deadline || sd?.deadline?.value || sd?.timelineMilestones?.[0]?.dueDate || "",
        missingFields: sd?.missingFields || [],
      },
      tasks: Array.isArray(tasks)
        ? tasks.map((t) => ({
            id: t.id,
            title: t.title,
            assignee: t.assignee_id ? "Assigned Freelancer" : "Unassigned",
            dueDate: t.due_date ? String(t.due_date).slice(0, 10) : "Not set",
            completed: t.status === "done",
            priority: t.priority || "medium",
          }))
        : [],
    };
  },
  getMissingInfoNotifications: async (existingProjects?: Project[]): Promise<MissingInfoNotification[]> => {
    const projects = existingProjects ?? (await api.getProjects());
    const notifs: MissingInfoNotification[] = [];
    for (const p of projects) {
      for (const field of p.brief.missingFields ?? []) {
        notifs.push({
          id: `${p.id}-${field}`,
          projectId: p.id,
          projectTitle: p.title,
          field,
          severity: field === "budget" || field === "deadline" || field === "deliverables" ? "high" : "medium",
          message: `AI brief detected missing or unclear field: ${field}.`,
          resolved: false,
        });
      }
    }
    return notifs;
  },
  getMessageThreads: async (): Promise<MessageThread[]> => {
    const samples = loadSampleThreads();
    if (getDemoRole()) {
      const ds = loadDemoState();
      const demoThread: MessageThread = {
        id: ds.projects[0]?.id ?? "demo-proj-1",
        participantName: ds.projects[0]?.title ?? "Demo Project",
        participantRole: "Demo Workspace Thread",
        lastMessage: ds.messages[ds.messages.length - 1]?.text ?? "",
        timestamp: ds.messages[ds.messages.length - 1]?.time ?? "Now",
        unread: 0,
        messages: ds.messages.map((m) => ({
          id: m.id,
          sender: m.senderRole === getDemoRole() ? ("me" as const) : ("them" as const),
          text: m.text,
          time: m.time,
        })),
      };
      return [demoThread, ...samples];
    }
    try {
      const rows = await request<MessageThread[]>("/api/messages", []);
      return Array.isArray(rows) && rows.length > 0 ? [...rows, ...samples] : samples;
    } catch {
      return samples;
    }
  },
};
