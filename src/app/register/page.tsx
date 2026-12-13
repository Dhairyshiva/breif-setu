"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Layers, Building2, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = params.get("role") === "agency" ? "agency" : "freelancer";

  const [role, setRole] = useState<"freelancer" | "agency">(initialRole);
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [headline, setHeadline] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          fullName,
          role,
          ...(role === "agency" ? { companyName: companyName || fullName } : { headline }),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.error?.message ?? "Registration failed.");
        return;
      }

      if (json?.data?.emailConfirmationRequired) {
        setNotice("Account created! Please confirm your email, then sign in.");
        return;
      }

      router.push(role === "agency" ? "/dashboard/agency" : "/dashboard/freelancer");
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader
        title="Create your BRIEFSETU account"
        description="Choose your role to get the tailored workspace."
      />
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}
          {notice && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              {notice}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("freelancer")}
              className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                role === "freelancer"
                  ? "border-slate-900 bg-slate-900/5"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <UserCheck className="h-4 w-4 text-slate-900" />
              <span className="text-sm font-semibold text-slate-900">Freelancer</span>
              <span className="text-xs text-slate-500">Verify skills &amp; deliver</span>
            </button>

            <button
              type="button"
              onClick={() => setRole("agency")}
              className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                role === "agency"
                  ? "border-slate-900 bg-slate-900/5"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <Building2 className="h-4 w-4 text-slate-900" />
              <span className="text-sm font-semibold text-slate-900">Agency</span>
              <span className="text-xs text-slate-500">Structure briefs &amp; hire</span>
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Full name</label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Sharma"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {role === "agency" ? (
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Agency / Company name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Digital Studio"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Professional headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Video Editor & Motion Designer"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating account..." : `Create ${role} account`}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-slate-900 hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link href="/" className="mb-6 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
          <Layers className="h-4 w-4" />
        </span>
        <span className="text-xl font-bold text-slate-900">BRIEFSETU</span>
      </Link>
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
