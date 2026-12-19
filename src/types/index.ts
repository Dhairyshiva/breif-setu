export type UserRole = "freelancer" | "agency";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  title?: string;
}

export interface FreelancerProfile {
  id: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  hourlyRate: number;
  availability: "available" | "limited" | "booked";
  skills: { name: string; level: "Beginner" | "Intermediate" | "Expert"; verified?: boolean }[];
  portfolio: { id: string; title: string; summary: string; tag: string; url?: string }[];
  completedProjects: number;
  avgScore: number;
}

export interface AgencyProfile {
  id: string;
  name: string;
  tagline: string;
  description: string;
  location: string;
  website: string;
  verified: boolean;
  specialties: string[];
  activeProjectsCount: number;
  communityCount: number;
}

export interface Community {
  id: string;
  name: string;
  agencyName: string;
  description: string;
  memberCount: number;
  openAssessments: number;
  tags: string[];
  joined?: boolean;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex?: number;
}

export interface Assessment {
  id: string;
  title: string;
  agencyName: string;
  communityName: string;
  durationMinutes: number;
  difficulty: "Intermediate" | "Advanced";
  skills: string[];
  questions: AssessmentQuestion[];
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  candidateName: string;
  score: number;
  percentile: number;
  status: "passed" | "review" | "needs_improvement";
  feedback: string;
  completedAt: string;
}

export interface ProjectBrief {
  overview: string;
  objectives: string[];
  deliverables: string[];
  timeline: string;
  missingFields: string[];
}

export interface TaskItem {
  id: string;
  title: string;
  assignee: string;
  dueDate: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
}

export interface Project {
  updatedAt?: string;
  freelancerName?: string;
  id: string;
  title: string;
  agencyName: string;
  status: "active" | "draft" | "completed";
  progress: number;
  dueDate: string;
  brief: ProjectBrief;
  tasks: TaskItem[];
}

export interface MissingInfoNotification {
  id: string;
  projectId: string;
  projectTitle: string;
  field: string;
  severity: "high" | "medium";
  message: string;
  resolved: boolean;
}

export interface MessageThread {
  id: string;
  participantName: string;
  participantRole: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  messages: { id: string; sender: "me" | "them"; text: string; time: string }[];
}
