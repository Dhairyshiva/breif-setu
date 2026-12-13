import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Layers,
  ShieldCheck,
  Users,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-6">
            <Badge tone="info" className="mb-4">
              Built for Agencies &amp; Verified Freelancers
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Turn messy client notes into clear briefs and verified execution.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              BRIEFSETU bridges the gap between agencies and freelancers. Convert
              incomplete instructions into 100%-ready project briefs with zero
              guesswork, and verify talent through rubric-driven skill
              assessments.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register?role=agency">
                <Button size="lg" variant="primary">
                  Start as an Agency
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register?role=freelancer">
                <Button size="lg" variant="outline">
                  Join as a Freelancer
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero-hallucination brief structuring
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Rubric-based skill verification
              </span>
            </div>
          </div>

          {/* Interactive-style Product Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Messy Agency Input
                </span>
                <Badge tone="warning">Readiness: 32%</Badge>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-700 italic">
                &ldquo;Need a 30 second Instagram video for our new product. Make
                it modern. We will share product photos. Need it soon.&rdquo;
              </div>

              <div className="my-4 flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <span className="h-px flex-1 bg-slate-200" />
                AI Project Structuring Agent
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">Deliverables</span>
                  <Badge tone="danger">Missing: Format &amp; Aspect Ratio</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">Deadline</span>
                  <Badge tone="warning">Unclear: &ldquo;soon&rdquo; not assumed</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">Budget</span>
                  <Badge tone="danger">Missing: Amount &amp; Currency</Badge>
                </div>
                <div className="mt-3 rounded-md bg-amber-50 p-2.5 text-xs text-amber-900 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    3 blocking clarification questions generated before brief can
                    be published to freelancers.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How BRIEFSETU works
          </h2>
          <p className="mt-2 text-slate-600">
            One shared workspace where clarity precedes execution.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              1. Structure &amp; Clarify Briefs
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Agencies paste rough notes. BRIEFSETU extracts confirmed facts,
              flags missing deadlines or budgets without inventing them, and
              guides clarification until 100% ready.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              2. Verify Practical Skills
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Agencies publish rubric-backed skill assessments. Freelancers
              complete practical tasks, receive transparent scorecards, and
              unlock approved communities.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              3. Assign &amp; Deliver Together
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Approved briefs are published to matched freelancers with
              shared task boards, acceptance criteria, and direct project
              messaging.
            </p>
          </div>
        </div>
      </section>

      {/* Dual Role Sections */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2">
          <div id="for-agencies" className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
            <Badge tone="neutral">For Agencies</Badge>
            <h3 className="mt-3 text-xl font-bold text-slate-900">
              Eliminate scope creep and unverified hires
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-slate-900 shrink-0 mt-0.5" />
                Create private or public skill communities with custom rubrics.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-slate-900 shrink-0 mt-0.5" />
                Convert messy client requests into 15-field approved briefs.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-slate-900 shrink-0 mt-0.5" />
                Review freelancer submissions with human-in-the-loop overrides.
              </li>
            </ul>
            <div className="mt-6">
              <Link href="/register?role=agency">
                <Button variant="primary">Create Agency Account</Button>
              </Link>
            </div>
          </div>

          <div id="for-freelancers" className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
            <Badge tone="info">For Freelancers</Badge>
            <h3 className="mt-3 text-xl font-bold text-slate-900">
              Prove your craft and work from unambiguous briefs
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                See exact assessment rubrics before starting any test.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                Receive structured feedback and join vetted agency communities.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                Accept projects with clear deliverables, budgets, and deadlines.
              </li>
            </ul>
            <div className="mt-6">
              <Link href="/register?role=freelancer">
                <Button variant="outline">Create Freelancer Account</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Layers className="h-4 w-4" />
            BRIEFSETU
          </div>
          <p>Structured Briefs &amp; Skill-Verified Collaboration Platform</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-slate-900">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-slate-900">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
