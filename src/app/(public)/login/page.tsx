"use client";
import { DemoAccess } from "../DemoAccess";

import { requestedWorkspace, workspaceDestination, workspaceRole } from "@/lib/workspace-navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BriefMark } from "@/components/shared/BriefBrand";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { clearDemoSession } from "@/lib/demo/store";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { UserRole } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("freelancer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const route = requestedWorkspace(location.search);
    setRole(route ? workspaceRole(route) : params.get("role") === "agency" ? "agency" : "freelancer");
    const errors: Record<string, string> = {
      configuration: "Supabase is not configured.",
      profile: "Your profile could not be initialized. Check database permissions.",
      missing_oauth_code: "Google sign-in was cancelled or returned no code.",
      oauth_failed: "Google sign-in failed. Please restart sign-in.",
      oauth_exception: "Sign-in service unavailable.",
      provider: "Google sign-in is disabled in Supabase.",
    };
    if (params.has("error")) setError(errors[params.get("error")!] ?? "Sign-in failed.");
  }, []);
  const handleGoogleSignIn = async () => {
    setError(null);
    setOauthLoading(true);
    try {
      const settings = await fetch("/api/auth/providers", { cache: "no-store" });
      if (!settings.ok) throw Error("Cannot check sign-in providers. Check Supabase configuration.");
      if (!(await settings.json()).google)
        throw Error(
          "Google sign-in is disabled in Supabase. Use email or ask the project owner to enable Google.",
        );
      const supabase = createBrowserSupabaseClient();

      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?role=${role}`,
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setOauthLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google OAuth is not configured yet in Supabase.");
      setOauthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "Invalid email or password.");
        return;
      }
      clearDemoSession();
      const userRole = json?.data?.user?.role ?? role;
      router.push(workspaceDestination(requestedWorkspace(location.search), userRole));
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page relative flex min-h-screen items-center justify-center px-4 py-12">
      <ThemeToggle className="absolute right-4 top-4 sm:right-8 sm:top-8" />
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link
            href="/"
            aria-label="Brief Setu home"
            className="mx-auto mb-3 inline-flex items-center justify-center rounded-xl transition-transform hover:scale-105"
          >
            <BriefMark className="h-11 w-11 text-[#087d79]" />
          </Link>
          <CardTitle className="text-xl">Welcome to BriefSetu</CardTitle>
          <CardDescription>Sign in as a Freelancer or Client / Agency</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            {(["freelancer", "agency"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  role === r ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {r === "freelancer" ? "Freelancer" : "Client / Agency"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Email</label>
              <Input
                type="email"
                placeholder="breifsetu@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
              <Input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading || oauthLoading}>
              {loading ? "Signing in..." : `Sign in as ${role === "freelancer" ? "Freelancer" : "Agency"}`}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-medium uppercase text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={oauthLoading || loading}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {oauthLoading ? "Redirecting to Google..." : "Continue with Google (Gmail)"}
          </Button>

          <p className="mt-5 text-center text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href={"/register?role=" + role} className="font-medium text-blue-600 hover:underline">
              Create one
            </Link>
          </p>

          <DemoAccess />
        </CardContent>
      </Card>
    </div>
  );
}
