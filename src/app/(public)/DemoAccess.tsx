"use client";

import { useState } from "react";
import { clearDemoSession, setDemoSession, type DemoRole } from "@/lib/demo/store";
import { requestedWorkspace, workspaceDestination } from "@/lib/workspace-navigation";
import { Button } from "@/components/ui/button";

const REAL_DEMO_CREDS: Record<DemoRole, { email?: string; password?: string }> = {
  agency: {
    email:
      process.env.NEXT_PUBLIC_DEMO_AGENCY_EMAIL2 ||
      process.env.NEXT_PUBLIC_DEMO_AGENCY_EMAIL_2 ||
      process.env.NEXT_PUBLIC_DEMO_AGENCY_EMAIL ||
      "breifsetu@gmail.com",
    password:
      process.env.NEXT_PUBLIC_DEMO_AGENCY_PASSWORD2 ||
      process.env.NEXT_PUBLIC_DEMO_AGENCY_PASSWORD_2 ||
      process.env.NEXT_PUBLIC_DEMO_AGENCY_PASSWORD ||
      "breifsetu123",
  },
  freelancer: {
    email:
      process.env.NEXT_PUBLIC_DEMO_FREELANCER_EMAIL1 ||
      process.env.NEXT_PUBLIC_DEMO_FREELANCER_EMAIL_1 ||
      process.env.NEXT_PUBLIC_DEMO_FREELANCER_EMAIL ||
      "byterunner9@gmail.com",
    password:
      process.env.NEXT_PUBLIC_DEMO_FREELANCER_PASSWORD1 ||
      process.env.NEXT_PUBLIC_DEMO_FREELANCER_PASSWORD_1 ||
      process.env.NEXT_PUBLIC_DEMO_FREELANCER_PASSWORD ||
      "byterunner9",
  },
};

export function DemoAccess({ landing = false }: { landing?: boolean }) {
  const [loadingRole, setLoadingRole] = useState<DemoRole | null>(null);

  async function start(role: DemoRole) {
    setLoadingRole(role);
    const creds = REAL_DEMO_CREDS[role];
    if (creds.email && creds.password) {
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
        /* Fall back to isolated demo session if real auth is unavailable. */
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
