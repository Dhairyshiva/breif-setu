"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CheckSquare,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PlusCircle,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { clearDemoSession, getDemoRole, loadDemoState, resetDemoState, setDemoSession, type DemoRole } from "@/lib/demo/store";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FREELANCER_NAV: NavItem[] = [
  { label: "Dashboard", href: "/freelancer/dashboard", icon: LayoutDashboard },
  { label: "My Profile & Skills", href: "/freelancer/profile", icon: User },
  { label: "Skill Assessments", href: "/freelancer/assessments/asm-1", icon: Award },
  { label: "Find Clients", href: "/freelancer/discover", icon: Compass },
  { label: "Project & AI Brief", href: "/freelancer/projects/proj-1", icon: FolderKanban },
  { label: "Assignments", href: "/freelancer/projects/proj-1/tasks", icon: CheckSquare },
  { label: "Messages", href: "/freelancer/messages", icon: MessageSquare },
];

const AGENCY_NAV: NavItem[] = [
  { label: "Dashboard", href: "/agency/dashboard", icon: LayoutDashboard },
  { label: "Find Freelancers", href: "/agency/discover", icon: Users },
  { label: "Create Project", href: "/agency/projects/new", icon: PlusCircle },
  { label: "AI Brief Editor", href: "/agency/projects/proj-1/brief", icon: Sparkles },
  { label: "Assignments", href: "/agency/freelancers", icon: Briefcase },
  { label: "Collaborator Progress", href: "/agency/progress", icon: BarChart3 },
  { label: "Manage Community", href: "/agency/communities", icon: Building2 },
  { label: "Messages", href: "/agency/messages", icon: MessageSquare },
];

function SidebarNavLinks({
  navItems,
  onNavigate,
}: {
  navItems: NavItem[];
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-medium transition-all",
              active
                ? "bg-[#17375c] text-white shadow-sm shadow-blue-950/30"
                : "text-slate-300 hover:bg-[#15243a] hover:text-white"
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", active ? "text-cyan-300" : "text-slate-500")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({
  role,
  title,
  subtitle,
  actions,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [demoRole, setDemoRole] = useState<DemoRole | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const navItems = role === "freelancer" ? FREELANCER_NAV : AGENCY_NAV;

  useEffect(() => {
    const activeDemo = getDemoRole();
    setDemoRole(activeDemo);
    if (activeDemo) {
      const ds = loadDemoState();
      setUnreadCount(ds.notifications.filter((n) => !n.read).length);
      return;
    }
    fetch("/api/notifications", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (typeof j?.data?.unreadCount === "number") {
          setUnreadCount(j.data.unreadCount);
        }
      })
      .catch(() => null);
  }, []);

  const handleSignOut = async () => {
    clearDemoSession();
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.push("/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0b1322] px-3 py-6">
      <div>
        <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
          <img
            src="/briefsetu-logo.jpg"
            alt="Brief Setu"
            className="h-9 w-9 rounded-xl object-cover border border-slate-700"
          />
          <div>
            <span className="text-sm font-semibold tracking-tight text-white">Brief Setu</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[.12em] text-cyan-300">
              {role === "freelancer" ? "Freelancer" : "Client / Agency"}
            </span>
          </div>
        </Link>

        <Suspense fallback={<div className="space-y-1 px-3 py-2 text-xs text-slate-400">Loading...</div>}>
          <SidebarNavLinks navItems={navItems} onNavigate={() => setMobileOpen(false)} />
        </Suspense>
      </div>

      <div className="border-t border-slate-800 pt-4 px-2 space-y-2">
        <Link
          href={role === "freelancer" ? "/agency/dashboard" : "/freelancer/dashboard"}
          className="flex items-center justify-between rounded-xl border border-slate-700 bg-[#111d31] px-3 py-2.5 text-[11px] font-medium text-slate-300 hover:bg-[#19263a] transition-colors"
        >
          <span>Switch to {role === "freelancer" ? "Client / Agency" : "Freelancer"}</span>
          <span className="text-cyan-300">→</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="block w-full text-left px-3 py-1.5 text-[11px] text-slate-400 hover:text-white cursor-pointer"
        >
          {demoRole ? "Exit Demo" : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="workspace-shell flex min-h-screen bg-[#070b14] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-slate-800 bg-[#0b1322] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-64 max-w-[80vw] bg-[#0b1322] shadow-xl">
            <button
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#080f1d]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3 min-w-0">
              <button
                aria-label="Open navigation"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-700 bg-[#111d31] p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg sm:text-xl font-semibold tracking-[-.035em] text-slate-900">
                  {title}
                </h1>
                {subtitle && <p className="truncate text-xs sm:text-[13px] text-slate-400">{subtitle}</p>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {role === "agency" && (
                <Link
                  href="/agency/profile"
                  title="Agency Profile"
                  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-cyan-400/60 bg-slate-900 shadow-xs transition-transform hover:scale-105"
                >
                  <img
                    src="/briefsetu-logo.jpg"
                    alt="Agency Profile"
                    className="h-full w-full object-cover"
                  />
                </Link>
              )}
              <Link
                href={role === "agency" ? "/agency/progress" : "/freelancer/dashboard"}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#111d31] text-slate-200 hover:bg-slate-800"
                title={role === "agency" ? "Collaborator Progress" : "Notifications"}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <ThemeToggle className="px-2 sm:px-3" />
              {actions}
            </div>
          </div>
          {demoRole && (
            <div className="border-t border-amber-500/30 bg-amber-500/15 px-4 py-2 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Demo Mode ({demoRole.toUpperCase()})</strong> — Isolated sample data. Production records are not modified.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next: DemoRole = demoRole === "agency" ? "freelancer" : "agency";
                    setDemoSession(next);
                    router.push(next === "agency" ? "/agency/dashboard" : "/freelancer/dashboard");
                  }}
                  className="rounded border border-amber-400/40 px-2 py-0.5 font-medium hover:bg-amber-500/20 cursor-pointer"
                >
                  Switch to Demo {demoRole === "agency" ? "Freelancer" : "Agency"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoState();
                    window.location.reload();
                  }}
                  className="rounded border border-amber-400/40 px-2 py-0.5 font-medium hover:bg-amber-500/20 cursor-pointer"
                >
                  Reset Demo Data
                </button>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-9 animate-fade-up">
          {children}
        </main>
      </div>
    </div>
  );
}
