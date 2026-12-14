"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { clearDemoSession, setDemoSession } from "@/lib/demo/store";
import type { UserRole } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("freelancer");
  const [email, setEmail] = useState("aarav@nexuswork.io");
  const [password, setPassword] = useState("••••••••");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      router.push(userRole === "freelancer" ? "/freelancer/dashboard" : "/agency/dashboard");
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
          <Link href="/" className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white font-semibold">
            B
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
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : `Sign in as ${role === "freelancer" ? "Freelancer" : "Agency"}`}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium text-blue-600 hover:underline">
              Create one
            </Link>
          </p>

          <div className="mt-6 border-t border-slate-200 pt-5 space-y-2.5">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
              Explore Demo (No real email or info required)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setDemoSession("agency");
                  router.push("/agency/dashboard");
                }}
              >
                Demo Agency
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setDemoSession("freelancer");
                  router.push("/freelancer/dashboard");
                }}
              >
                Demo Freelancer
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
