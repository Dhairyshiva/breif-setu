import type { MissingInfoRecord, PlatformNotification, ReviewHistoryEntry } from "@/lib/workflow/models";

export type DemoRole = "agency" | "freelancer";

export interface DemoState {
  agencyProfile: {
    name: string;
    tagline: string;
    description: string;
    industry: string;
    teamSize: string;
    location: string;
    websiteUrl: string;
    contactEmail: string;
    logoUrl?: string;
  };
  freelancerProfile: {
    name: string;
    headline: string;
    bio: string;
    location: string;
    hourlyRate: number;
    availability: "available" | "busy" | "unavailable";
    experienceYears: number;
    portfolioUrl: string;
    skills: string[];
  };
  projects: Array<{
    id: string;
    title: string;
    agencyName: string;
    status: string;
    dueDate: string;
    overview: string;
    objectives: string[];
    deliverables: string[];
    acceptanceCriteria: string[];
    missingFields: string[];
  }>;
  assignments: Array<{
    id: string;
    projectId: string;
    projectTitle: string;
    title: string;
    description: string;
    assigneeName: string;
    responsibilities: string[];
    requiredSkills: string[];
    deliverables: string[];
    submissionInstructions: string;
    evaluationCriteria: string;
    deadline: string;
    priority: "low" | "medium" | "high" | "urgent";
    lifecycleStatus:
      | "draft"
      | "published"
      | "pending_acceptance"
      | "accepted"
      | "in_progress"
      | "submitted"
      | "under_review"
      | "revision_required"
      | "approved"
      | "completed";
    reviewComments?: string;
    reviewedBy?: string;
    reviewedAt?: string;
    reviewHistory: ReviewHistoryEntry[];
  }>;
  assessments: Array<{
    id: string;
    title: string;
    projectId: string;
    difficulty: "beginner" | "intermediate" | "advanced";
    passingScore: number;
    timeLimitMinutes: number;
    questions: Array<{
      id: string;
      type: "mcq" | "short_answer" | "practical";
      prompt: string;
      options?: string[];
      correctAnswer?: string;
      points: number;
    }>;
  }>;
  missingInfo: MissingInfoRecord[];
  notifications: PlatformNotification[];
  messages: Array<{
    id: string;
    projectId: string;
    senderRole: "agency" | "freelancer";
    senderName: string;
    text: string;
    time: string;
  }>;
}

const DEMO_STORAGE_KEY = "briefsetu_demo_state_v1";
const DEMO_ROLE_COOKIE = "briefsetu_demo_role";

export function createInitialDemoState(): DemoState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    agencyProfile: {
      name: "Demo Studio (Northstar)",
      tagline: "Sample AI-First Product & Creative Studio",
      description:
        "Isolated demo agency showcasing structured brief creation, skill-verified hiring, and assignment reviews.",
      industry: "SaaS & Digital Media",
      teamSize: "12 members (Demo)",
      location: "Remote / Demo",
      websiteUrl: "https://demo.briefsetu.local",
      contactEmail: "breifsetu@gmail.com",
      logoUrl: "/briefsetu-logo.jpg",
    },
    freelancerProfile: {
      name: "Demo Freelancer (Aarav)",
      headline: "Full-Stack Next.js & Product Design Specialist",
      bio: "Isolated demo freelancer profile exploring assigned briefs, skill assessments, and collaboration.",
      location: "Bengaluru (Demo)",
      hourlyRate: 70,
      availability: "available",
      experienceYears: 6,
      portfolioUrl: "https://demo-portfolio.briefsetu.local",
      skills: ["Next.js", "TypeScript", "Tailwind CSS", "UI/UX Design"],
    },
    projects: [
      {
        id: "demo-proj-1",
        title: "Product Launch Campaign & Web Portal (Demo)",
        agencyName: "Demo Studio (Northstar)",
        status: "in_progress",
        dueDate: "2026-12-30",
        overview:
          "Build a conversion-ready launch portal with structured milestone tracking and 30s promo video handoff.",
        objectives: [
          "Ship responsive Next.js landing page with <1.5s LCP",
          "Deliver 1080x1920 vertical launch video with captions",
        ],
        deliverables: [
          "Responsive Next.js web build",
          "1080x1920 MP4 launch reel + source file",
        ],
        acceptanceCriteria: [
          "Zero TypeScript/build errors",
          "Matches agency brand guidelines across mobile & desktop",
        ],
        missingFields: ["Target SLA response time", "Brand font license confirmation"],
      },
    ],
    assignments: [
      {
        id: "demo-task-1",
        projectId: "demo-proj-1",
        projectTitle: "Product Launch Campaign & Web Portal (Demo)",
        title: "Interactive AI Brief Viewer Component",
        description:
          "Implement the structured brief viewer with missing-field warnings and approval status badge.",
        assigneeName: "Demo Freelancer (Aarav)",
        responsibilities: [
          "Render all 15 brief fields clearly",
          "Highlight missing requirements before handoff",
        ],
        requiredSkills: ["Next.js", "TypeScript", "Tailwind CSS"],
        deliverables: ["BriefViewer.tsx + responsive preview"],
        submissionInstructions: "Submit PR link and live preview URL before marking Under Review.",
        evaluationCriteria: "Clean component hierarchy, high-contrast Liquid Glass readability, zero build errors.",
        deadline: "2026-12-22",
        priority: "high",
        lifecycleStatus: "under_review",
        reviewComments: "Initial draft looks clean; please confirm mobile table spacing.",
        reviewedBy: "Demo Agency Lead",
        reviewedAt: today,
        reviewHistory: [
          {
            id: "rev-demo-1",
            status: "under_review",
            reviewerId: "demo-agency",
            reviewerName: "Demo Agency Lead",
            reviewedAt: today,
            comments: "Marked for review to verify missing SLA field and responsive alignment.",
            missingItems: ["Target SLA response time"],
          },
        ],
      },
    ],
    assessments: [
      {
        id: "demo-asm-1",
        title: "Next.js & Structured Brief Architecture (Demo)",
        projectId: "demo-proj-1",
        difficulty: "intermediate",
        passingScore: 75,
        timeLimitMinutes: 15,
        questions: [
          {
            id: "dq1",
            type: "mcq",
            prompt: "When an agency writes 'Need it soon', how should a zero-hallucination brief system mark the deadline?",
            options: [
              "Mark as unclear and ask a clarification question",
              "Guess 7 days from today automatically",
              "Hide the deadline field",
            ],
            correctAnswer: "Mark as unclear and ask a clarification question",
            points: 50,
          },
          {
            id: "dq2",
            type: "short_answer",
            prompt: "Describe how you verify deliverables against acceptance criteria before submitting for review.",
            points: 50,
          },
        ],
      },
    ],
    missingInfo: [
      {
        id: "demo-mi-1",
        projectId: "demo-proj-1",
        projectTitle: "Product Launch Campaign & Web Portal (Demo)",
        assignmentId: "demo-task-1",
        assignmentTitle: "Interactive AI Brief Viewer Component",
        field: "Target SLA response time",
        tier: "mandatory",
        whyRequired: "Required so the freelancer knows expected turnaround for revision requests.",
        owner: "Agency",
        status: "open",
        identifiedAt: today,
      },
      {
        id: "demo-mi-2",
        projectId: "demo-proj-1",
        projectTitle: "Product Launch Campaign & Web Portal (Demo)",
        field: "Brand font license confirmation",
        tier: "recommended",
        whyRequired: "Avoids licensing issues when exporting final web and video assets.",
        owner: "Agency",
        status: "open",
        identifiedAt: today,
      },
    ],
    notifications: [
      {
        id: "demo-notif-1",
        type: "assignment_invite",
        title: "New Project Assignment Invitation (Demo)",
        description:
          "Demo Studio (Northstar) invited you to 'Interactive AI Brief Viewer Component' due 2026-12-22.",
        projectId: "demo-proj-1",
        assignmentId: "demo-task-1",
        requiresResponse: true,
        responseStatus: "pending_response",
        createdAt: "10 mins ago",
        read: false,
      },
      {
        id: "demo-notif-2",
        type: "review_submitted",
        title: "Assignment Marked for Review (Demo)",
        description: "Demo Agency Lead marked 'Interactive AI Brief Viewer Component' for review.",
        projectId: "demo-proj-1",
        assignmentId: "demo-task-1",
        requiresResponse: false,
        responseStatus: "info",
        createdAt: "1 hour ago",
        read: false,
      },
    ],
    messages: [
      {
        id: "demo-m1",
        projectId: "demo-proj-1",
        senderRole: "agency",
        senderName: "Demo Studio (Northstar)",
        text: "Welcome to the Demo Workspace! Try editing the brief, marking assignments for review, or accepting invitations.",
        time: "10:00 AM",
      },
    ],
  };
}

export function getDemoRole(): DemoRole | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)briefsetu_demo_role=(agency|freelancer)/);
  return (match?.[1] as DemoRole) ?? null;
}

export function setDemoSession(role: DemoRole) {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_ROLE_COOKIE}=${role}; path=/; max-age=86400; SameSite=Lax`;
  if (!localStorage.getItem(DEMO_STORAGE_KEY)) {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(createInitialDemoState()));
  }
}

export function clearDemoSession() {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_ROLE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export function loadDemoState(): DemoState {
  if (typeof window === "undefined") return createInitialDemoState();
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialDemoState();
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as DemoState;
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: DemoState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoState(): DemoState {
  const fresh = createInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}
