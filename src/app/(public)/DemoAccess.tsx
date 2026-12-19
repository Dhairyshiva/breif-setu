"use client";

import { useState } from "react";
import { clearDemoSession, setDemoSession, type DemoRole } from "@/lib/demo/store";
import { requestedWorkspace, workspaceDestination } from "@/lib/workspace-navigation";
import { Button } from "@/components/ui/button";

const REAL_DEMO_CREDS: Record<DemoRole, Array<{ email?: string; password?: string }>> = {
  agency: [
    {
      email: process.env.NEXT_PUBLIC_DEMO_AGENCY_EMAIL2 || process.env.NEXT_PUBLIC_DEMO_AGENCY_EMAIL_2,
      password: process.env.NEXT_PUBLIC_DEMO_AGENCY_PASSWORD2 || process.env.NEXT_PUBLIC_DEMO_AGENCY_PASSWORD_2,
    },
    {
      email: process.env.NEXT_PUBLIC_DEMO_AGENCY_EMAIL,
      password: process.env.NEXT_PUBLIC_DEMO_AGENCY_PASSWORD,
    },
    {
      email: "breifsetu@gmail.com",
      password: "breifsetu123",
    },
  ],
  freelancer: [
    {
      email: process.env.NEXT_PUBLIC_DEMO_FREELANCER_EMAIL1 || process.env.NEXT_PUBLIC_DEMO_FREELANCER_EMAIL_1,
      password: process.env.NEXT_PUBLIC_DEMO_FREELANCER_PASSWORD1 || process.env.NEXT_PUBLIC_DEMO_FREELANCER_PASSWORD_1,
    },
    {
      email: process.env.NEXT_PUBLIC_DEMO_FREELANCER_EMAIL,
      password: process.env.NEXT_PUBLIC_DEMO_FREELANCER_PASSWORD,
    },
    {
      email: "byterunner9@gmail.com",
      password: "byterunner9",
    },
  ],
};

export function DemoAccess({ landing = false }: { landing?: boolean }) {
  const [loadingRole, setLoadingRole] = useState<DemoRole | null>(null);

  async function start(role: DemoRole) {
    setLoadingRole(role);
    const seen = new Set<string>();
    for (const creds of REAL_DEMO_CREDS[role]) {
      if (!creds.email || !creds.password) continue;
      const key = `${creds.email}:${creds.password}`;
      if (seen.has(key)) continue;
      seen.add(key);
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: creds.email, password: creds.password }),
        });
        if (res.ok) {
          clearDemoSession();
          window.location.assign(workspaceDestination(requestedWorkspace(location.search), role));
          return;
        }
      } catch {
        /* Try next candidate or fall back to isolated demo session. */
      }
    }
    setDemoSession(role);
    window.location.assign(workspaceDestination(requestedWorkspace(location.search), role));
  }

  return (
    <section aria-label="Explore demo" className={landing ? "lv-demo" : "my-4 space-y-2 text-center"}>
      <p className="text-xs font-medium">Try a demo without signing up</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loadingRole !== null}
          onClick={() => start("agency")}
        >
          {loadingRole === "agency" ? "Opening..." : "Demo Agency"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loadingRole !== null}
          onClick={() => start("freelancer")}
        >
          {loadingRole === "freelancer" ? "Opening..." : "Demo Freelancer"}
        </Button>
      </div>
    </section>
  );
}
