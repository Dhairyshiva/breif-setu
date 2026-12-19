import type { MissingInfoRecord, PlatformNotification, ReviewHistoryEntry } from "@/lib/workflow/models";
import { generateMonogramAvatar } from "@/lib/avatar";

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
  communities?: Array<{
    id: string;
    name: string;
    category: string;
    description: string;
    is_public: boolean;
    unreadCount?: number;
    members: Array<{ id: string; name: string; role: string; email: string }>;
  }>;
  communityMessages?: Array<{
    id: string;
    communityId: string;
    senderName: string;
    senderRole: "agency" | "freelancer";
    content: string;
    isAnnouncement?: boolean;
    attachmentName?: string;
    attachmentUrl?: string;
    attachmentMime?: string;
    createdAt: string;
  }>;
  assessmentSubmissions?: Array<{
    id: string;
    assessmentId: string;
    assessmentTitle: string;
    freelancerName: string;
    freelancerEmail: string;
    skillsEvaluated: string[];
    status: "invited" | "not_started" | "in_progress" | "submitted" | "under_review" | "passed" | "not_passed";
    submittedAt?: string;
    timeTakenMinutes?: number;
    score?: number;
    aiFeedback?: string;
    reviewerComments?: string;
    submissionText?: string;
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
      logoUrl: generateMonogramAvatar("Demo Studio (Northstar)", "agency"),
    },
    freelancerProfile: {
      name: "Demo Freelancer (Aarav)",
      headline: "Full-Stack Next.js & Product Design Specialist",
      bio: "Isolated demo freelancer profile exploring assigned briefs, skill assessments, and collaboration.",
      location: "Bengaluru (Demo)",
      hourlyRate: 1500,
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
    const parsed: DemoState = raw ? JSON.parse(raw) : createInitialDemoState();
    const initialized = parsed.communities && parsed.communityMessages && parsed.assessmentSubmissions;
    if (!parsed.communities) {
      parsed.communities = [
        {
          id: "demo-com-1",
          name: "Video & Motion Creators Guild",
          category: "video",
          description: "Short-form reels, Premiere Pro editors, and brand storytelling specialists.",
          is_public: true,
          unreadCount: 2,
          members: [
            { id: "m1", name: "Demo Studio (Admin)", role: "Agency Admin", email: "breifsetu@gmail.com" },
            { id: "m2", name: "Aarav Mehta", role: "Video & Full-Stack Specialist", email: "aarav@demo.local" },
            { id: "m3", name: "Rohan Verma", role: "Motion & Reels Editor", email: "rohan@demo.local" },
          ],
        },
        {
          id: "demo-com-2",
          name: "UI/UX & Product Design Hub",
          category: "design",
          description: "Design systems, Figma prototypes, and SaaS landing page specialists.",
          is_public: true,
          unreadCount: 0,
          members: [
            { id: "m1", name: "Demo Studio (Admin)", role: "Agency Admin", email: "breifsetu@gmail.com" },
            { id: "m4", name: "Priya Sharma", role: "Senior UI/UX Designer", email: "priya@demo.local" },
          ],
        },
      ];
    }
    if (!parsed.communityMessages) {
      parsed.communityMessages = [
        {
          id: "cm-1",
          communityId: "demo-com-1",
          senderName: "Demo Studio (Northstar)",
          senderRole: "agency",
          content: "Welcome to the Video & Motion Creators Guild! Please complete our Reels Editing Assessment before picking up Q1 client briefs.",
          isAnnouncement: true,
          createdAt: new Date(Date.now() - 3600_000 * 3).toISOString(),
        },
        {
          id: "cm-2",
          communityId: "demo-com-1",
          senderName: "Rohan Verma",
          senderRole: "freelancer",
          content: "Excited to be here! I just uploaded my Premiere Pro color-grading sample.",
          createdAt: new Date(Date.now() - 3600_000).toISOString(),
        },
      ];
    }
    if (!parsed.assessmentSubmissions) {
      parsed.assessmentSubmissions = [
        {
          id: "sub-1",
          assessmentId: "demo-asm-1",
          assessmentTitle: "Next.js & AI Brief Practical Assessment",
          freelancerName: "Aarav Mehta",
          freelancerEmail: "aarav@demo.local",
          skillsEvaluated: ["Next.js", "TypeScript", "API Integration"],
          status: "submitted",
          submittedAt: new Date().toISOString(),
          timeTakenMinutes: 38,
          score: 88,
          aiFeedback: "Strong structured brief parsing and clean TypeScript error handling. Recommend verifying edge-case timeout retries.",
          reviewerComments: "",
          submissionText: "Implemented structured brief validator with Zod + fallback deterministic parser and documented acceptance criteria.",
        },
        {
          id: "sub-2",
          assessmentId: "demo-asm-1",
          assessmentTitle: "Next.js & AI Brief Practical Assessment",
          freelancerName: "Priya Sharma",
          freelancerEmail: "priya@demo.local",
          skillsEvaluated: ["Next.js", "UI/UX Systems"],
          status: "passed",
          submittedAt: new Date(Date.now() - 86400_000).toISOString(),
          timeTakenMinutes: 42,
          score: 94,
          aiFeedback: "Excellent responsive hierarchy and accessible form states.",
          reviewerComments: "Approved for immediate client project assignment.",
          submissionText: "Delivered responsive two-panel brief editor layout with full light/dark theme contrast.",
        },
      ];
    }
    if (!initialized) saveDemoState(parsed);
    return parsed;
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
