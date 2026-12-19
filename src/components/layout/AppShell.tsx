"use client";

import { ApplicationHeader, Drawer, PageHeader, type HeaderData } from "@/components/shared/Workspace";
import React, { Suspense, useEffect, useState } from "react";
import { AiBriefAssistant } from "@/components/shared/AiBriefAssistant";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  Building2,
  CheckSquare,
  Compass,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";
import { agencyDestinations } from "@/lib/agency-search";
import { clearDemoSession, getDemoRole, loadDemoState, type DemoRole } from "@/lib/demo/store";
import { BriefMark } from "@/components/shared/BriefBrand";
import { generateMonogramAvatar } from "@/lib/avatar";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FREELANCER_NAV: NavItem[] = [
  { label: "Dashboard", href: "/freelancer/dashboard", icon: LayoutDashboard },
  { label: "My Profile & Skills", href: "/freelancer/profile", icon: User },
  { label: "Skill Assessments", href: "/freelancer/assessments", icon: Award },
  { label: "Notifications", href: "/freelancer/dashboard#notifications", icon: Bell },
  { label: "Communities", href: "/freelancer/communities", icon: Building2 },
  { label: "Find Clients", href: "/freelancer/discover", icon: Compass },
  { label: "Project & AI Brief", href: "/freelancer/dashboard#projects", icon: FolderKanban },
  { label: "Assignments", href: "/freelancer/dashboard#projects", icon: CheckSquare },
  { label: "Messages", href: "/freelancer/messages", icon: MessageSquare },
];

const AGENCY_NAV: NavItem[] = [
  { label: "Communities", href: "/agency/communities", icon: Building2 },
  { label: "Dashboard", href: "/agency/dashboard", icon: LayoutDashboard },
  { label: "Assessments", href: "/agency/assessments", icon: Award },
  { label: "Projects", href: "/agency/projects", icon: FolderKanban },
  { label: "AI Brief Editor", href: "/agency/briefs", icon: Sparkles },
  { label: "Freelancers", href: "/agency/discover", icon: Users },
  { label: "Messages", href: "/agency/messages", icon: MessageSquare },
  { label: "Notifications", href: "/agency/notifications", icon: Bell },
  { label: "Settings", href: "/agency/profile", icon: User },
];

function ApplicationSidebar({ navItems, onNavigate }: { navItems: NavItem[]; onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active =
          pathname.startsWith("/agency/projects/") && pathname.endsWith("/brief")
            ? item.href === "/agency/briefs"
            : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
            title={item.label}
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all whitespace-nowrap",
              active ? "nav-selected" : "text-slate-300 hover:bg-[#15243a] hover:text-white",
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", active ? "text-cyan-300" : "text-slate-500")} />
            <span>{item.label}</span>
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
  dashboard,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle?: string;
  dashboard?: HeaderData;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [collapsed, collapse] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [demoRole, setDemoRole] = useState<DemoRole | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profile, setProfile] = useState<HeaderData>({
    name: role === "agency" ? "Agency" : "Freelancer",
    items: [],
  });
  const [results, setResults] = useState<HeaderData["items"] | null>(null);
  const [searchError, setSearchError] = useState(false);
  const [searching, setSearching] = useState(false);
  async function searchRecords() {
    if (role !== "agency" || dashboard || results || searching) return;
    setSearching(true);
    setSearchError(false);
    try {
      setResults(await agencyDestinations());
    } catch {
      setSearchError(true);
    } finally {
      setSearching(false);
    }
  }
  useEffect(() => {
    collapse(localStorage.getItem("briefsetu-sidebar") === "compact");
    try {
      const key = `briefsetu_welcomed_${role}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        setShowWelcome(true);
        const timer = window.setTimeout(() => setShowWelcome(false), 850);
        return () => window.clearTimeout(timer);
      }
    } catch {
      /* Storage may be unavailable. */
    }
  }, [role]);
  const toggleSidebar = () => {
    localStorage.setItem("briefsetu-sidebar", collapsed ? "expanded" : "compact");
    collapse(!collapsed);
  };

  const path = usePathname();
  const navItems = role === "freelancer" ? FREELANCER_NAV : AGENCY_NAV;

  useEffect(() => {
    const activeDemo = getDemoRole();
    setDemoRole(activeDemo);
    if (activeDemo) {
      const ds = loadDemoState();
      setUnreadCount(ds.notifications.filter((n) => !n.read).length);
      const demoName = role === "agency" ? ds.agencyProfile.name : ds.freelancerProfile.name;
      const demoAvatar =
        role === "agency"
          ? ds.agencyProfile.logoUrl && !ds.agencyProfile.logoUrl.includes("briefsetu-logo")
            ? ds.agencyProfile.logoUrl
            : generateMonogramAvatar(demoName, "agency")
          : generateMonogramAvatar(demoName, "freelancer");
      setProfile({ name: demoName, avatar: demoAvatar, items: [] });
      return;
    }
    fetch("/api/notifications?events&unread", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (typeof j?.data?.unreadCount === "number") {
          setUnreadCount(j.data.unreadCount);
        }
      })
      .catch(() => null);

    if (path !== "/agency/dashboard") {
      fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (j?.data) {
            const loadedName = j.data.profile?.company_name || j.data.fullName || role;
            const rawAvatar = j.data.avatarUrl;
            const resolvedAvatar =
              rawAvatar && !rawAvatar.includes("briefsetu-logo")
                ? rawAvatar
                : generateMonogramAvatar(loadedName, role === "agency" ? "agency" : "freelancer");
            setProfile({
              accountId: j.data.id,
              name: loadedName,
              avatar: resolvedAvatar,
              items: [],
            });
          }
        })
        .catch(() => null);
    }
  }, [role, path]);

  useEffect(() => {
    function refresh() {
      if (getDemoRole()) {
        setUnreadCount(loadDemoState().notifications.filter((n) => !n.read).length);
        return;
      }
      fetch("/api/notifications?events&unread", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => setUnreadCount(j.data?.unreadCount ?? 0))
        .catch(() => null);
    }
    window.addEventListener("inbox-change", refresh);
    const timer = setInterval(refresh, 30000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("inbox-change", refresh);
    };
  }, []);
  const handleSignOut = async () => {
    if (!demoRole && !(await fetch("/api/auth/logout", { method: "POST" }).catch(() => null))?.ok) {
      setLogoutError(true);
      return;
    }
    sessionStorage.removeItem("briefsetu_global_ai_chat_v1");
    sessionStorage.removeItem("briefsetu_welcomed_agency");
    sessionStorage.removeItem("briefsetu_welcomed_freelancer");
    for (const key of Object.keys(sessionStorage))
      if (key.startsWith("briefsetu_chat:")) sessionStorage.removeItem(key);
    clearDemoSession();

    router.push("/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="ws-sidebar flex h-full overflow-y-auto flex-col justify-between bg-[#0b1322] px-3 py-6">
      <div>
        <Link href="/" className="ws-brand mb-5 flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2.5">
            <BriefMark className="h-9 w-9 text-[#6cdbca]" />
            <span className="text-lg font-bold tracking-tight text-white">Brief Setu</span>
          </div>
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[.12em] text-cyan-300">
              {role === "freelancer" ? "Freelancer" : "Client / Agency"}
            </span>
          </div>
        </Link>

        <Suspense fallback={<div className="space-y-1 px-3 py-2 text-xs text-slate-400">Loading...</div>}>
          <ApplicationSidebar navItems={navItems} onNavigate={() => setMobileOpen(false)} />
        </Suspense>
      </div>

      <div className="border-t border-slate-800 pt-4 px-2 space-y-2">
        <div className="rounded-xl border border-slate-800/80 bg-[#111d31]/60 px-3 py-2 text-[11px] text-slate-400">
          Role:{" "}
          <span className="font-semibold text-cyan-300">
            {role === "agency" ? "Agency Account" : "Freelancer Account"}
          </span>
        </div>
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
    <div
      data-overview={!!dashboard}
      data-collapsed={collapsed}
      data-area={path.split("/")[2]}
      data-editor={path.endsWith("/brief")}
      className="workspace-shell flex min-h-screen bg-[#070b14] text-slate-100"
    >
      {showWelcome && (
        <div className="ws-welcome-overlay" role="status" aria-label="Entering workspace">
          <div className="ws-welcome-card">
            <BriefMark className="h-14 w-14 text-[#6cdbca]" />
            <p className="text-base font-semibold tracking-tight text-white">
              {role === "agency" ? "Welcome to your Agency Workspace" : "Welcome to your Freelancer Workspace"}
            </p>
            <span className="text-xs text-cyan-300/90">Preparing your briefs &amp; activity…</span>
          </div>
        </div>
      )}
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-slate-800 bg-[#0b1322] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <Drawer label="Workspace navigation" onClose={() => setMobileOpen(false)}>
          {sidebarContent}
        </Drawer>
      )}
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <ApplicationHeader
          role={role}
          data={{
            ...(dashboard ?? profile),
            items: [...navItems, ...(dashboard?.items ?? results ?? [])],
            onSearch: searchRecords,
            loading: searching,
          }}
          collapse={toggleSidebar}
          collapsed={collapsed}
          menu={() => setMobileOpen(true)}
          count={unreadCount}
          demo={!!demoRole}
          logout={handleSignOut}
        />
        {searchError && <p role="alert">Workspace records unavailable. Focus search to retry.</p>}
        {logoutError && <p role="alert">Sign out failed. Please try again.</p>}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-9 animate-fade-up">
          {!dashboard && (
            <div className="ws-page">
              <PageHeader
                title={title}
                description={subtitle}
                eyebrow={demoRole ? "Demo workspace · Sample data" : undefined}
              >
                {actions && <div className="ws-controls">{actions}</div>}
              </PageHeader>
            </div>
          )}
          {children}
        </main>
        {role === "agency" && !demoRole && !dashboard && profile.accountId && (
          <AiBriefAssistant
            key={profile.accountId + path}
            accountId={profile.accountId}
            projectId={path.match(/^\/agency\/projects\/([^/]+)/)?.[1]}
          />
        )}
      </div>
    </div>
  );
}
