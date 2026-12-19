"use client";
import { useState, useRef, useEffect, type ReactNode, type ButtonHTMLAttributes } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, PanelLeft, Plus, Search, Settings, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { resetDemoState } from "@/lib/demo/store";
import { Card } from "@/components/ui/card";
import "./workspace.css";

export function IconButton({ label, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" className="ws-icon" aria-label={label} title={label} {...props} />;
}
export function Drawer({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="ws-drawer"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="relative h-full">
        <div className="absolute right-2 top-4">
          <IconButton label="Close navigation" onClick={onClose}>
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Popover({
  trigger,
  children,
}: {
  trigger: (open: boolean, toggle: () => void) => ReactNode;
  children: ReactNode;
}) {
  const [open, set] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <div
      ref={ref}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          ref.current?.querySelector("button")?.focus();
        }
      }}
    >
      {trigger(open, () => set(!open))}
      {open && <div className="ws-popup">{children}</div>}
    </div>
  );
}
export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      {children}
    </label>
  );
}
export type Destination = { label: string; href: string; group?: string };
export function GlobalSearch({
  items,
  onSearch,
  loading,
}: {
  items: Destination[];
  onSearch?: () => void;
  loading?: boolean;
}) {
  const pathname = usePathname();
  const [query, set] = useState("");
  const [focused, focus] = useState(false);
  const term = query.trim().toLowerCase();
  const results = items.filter((i) => i.label.toLowerCase().includes(term)).slice(0, 10);
  return (
    <div
      className="ws-search"
      role="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) focus(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set("");
          e.currentTarget.querySelector("input")?.focus();
        }
      }}
    >
      <Search />
      <FormField label="Search workspace">
        <input
          type="search"
          value={query}
          onFocus={() => {
            focus(true);
            onSearch?.();
          }}
          onChange={(e) => {
            set(e.target.value);
            focus(true);
          }}
          placeholder="Search workspace…"
          onKeyDown={(e) => {
            if (e.key === "Enter" && term) e.currentTarget.closest("[role=search]")?.querySelector("a")?.click();
          }}
        />
      </FormField>
      {focused && term && (
        <div className="ws-popup">
          {results.length ? (
            results.map((i, k) => {
              const Target = i.href.split(/[?#]/)[0] === pathname ? "a" : Link;
              return (
                <Target key={k} href={i.href} onClick={() => set("")}>
                  {i.label}
                  <small>{i.group}</small>
                </Target>
              );
            })
          ) : (
            <p role="status">{loading ? "Searching workspace…" : "No matches in this workspace"}</p>
          )}
        </div>
      )}
    </div>
  );
}
export type HeaderData = {
  loading?: boolean;
  accountId?: string;
  onSearch?: () => void;
  name: string;
  avatar?: string;
  items: Destination[];
};
export function NotificationButton({ count, href }: { count: number; href: string }) {
  return (
    <Link className="ws-icon relative" aria-label={"Notifications, " + count + " unread"} href={href}>
      <Bell />
      {count > 0 && <b>{count}</b>}
    </Link>
  );
}
export function ProfileMenu({
  name,
  avatar,
  demo,
  logout,
  settings,
  role,
}: {
  name: string;
  avatar?: string;
  demo: boolean;
  logout: () => void;
  settings: string;
  role: string;
}) {
  return (
    <Popover
      trigger={(open, toggle) => (
        <button className="ws-profile" aria-label="Profile menu" aria-expanded={open} onClick={toggle}>
          {avatar ? <img src={avatar} alt="" /> : <strong>{name.slice(0, 2).toUpperCase()}</strong>}
          <span>
            {name}
            <small>{demo ? "Demo account" : role}</small>
          </span>
          <ChevronDown />
        </button>
      )}
    >
      <Link href={settings}>
        <Settings />
        Account settings
      </Link>
      <ThemeToggle />
      {demo && (
        <button
          onClick={() => {
            resetDemoState();
            location.reload();
          }}
        >
          Reset demo data
        </button>
      )}
      <button onClick={logout}>
        <LogOut />
        {demo ? "Exit demo" : "Sign out"}
      </button>
    </Popover>
  );
}
export function ApplicationHeader({
  data,
  role,
  menu,
  collapse,
  collapsed,
  count,
  demo,
  logout,
}: {
  data: HeaderData;
  role: "agency" | "freelancer";
  menu: () => void;
  collapse: () => void;
  collapsed: boolean;
  count: number;
  demo: boolean;
  logout: () => void;
}) {
  return (
    <header className="ws-header">
      <div className="lg:hidden">
        <IconButton label="Open navigation" onClick={menu}>
          <Menu />
        </IconButton>
      </div>
      <div className="hidden lg:block">
        <IconButton label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={collapse}>
          <PanelLeft />
        </IconButton>
      </div>
      <GlobalSearch items={data.items} onSearch={data.onSearch} loading={data.loading} />
      {role === "agency" && (
        <Link className="ws-primary" aria-label="New project" href="/agency/projects/new">
          <Plus />
          <span>New Project</span>
        </Link>
      )}
      <NotificationButton
        count={count}
        href={role === "agency" ? "/agency/notifications" : "/freelancer/dashboard#notifications"}
      />
      <ProfileMenu
        {...data}
        role={role === "agency" ? "Agency" : "Freelancer"}
        settings={"/" + role + "/profile"}
        demo={demo}
        logout={logout}
      />
    </header>
  );
}
export function PageHeader({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <div className="ws-intro">
      <div>
        {eyebrow && <small>{eyebrow}</small>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="ws-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
export function DashboardCard({
  children,
  ...props
}: Parameters<typeof SectionHeader>[0] & { children: ReactNode }) {
  return (
    <Card className="ws-card">
      <SectionHeader {...props} />
      {children}
    </Card>
  );
}
export function ProgressBar({ value, label }: { value: number; label: string }) {
  return <progress aria-label={label} max={100} value={value} />;
}
