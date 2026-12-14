import Link from "next/link";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Sparkles, UserRound, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function LandingPage() {
  return (
    <main className="landing-page relative min-h-screen overflow-hidden bg-[#070B14] text-slate-50 selection:bg-teal-500/30 selection:text-teal-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-ambient absolute -left-24 -top-32 h-96 w-96 rounded-full bg-teal-500/15 blur-[120px]" />
        <div className="animate-ambient absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <header className="relative z-40 mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Brief Setu home">
          <img src="/briefsetu-logo.jpg" alt="Brief Setu" className="h-10 w-10 rounded-xl border border-white/10 object-cover" />
          <span className="text-sm font-bold tracking-tight text-white">Brief Setu</span>
        </Link>
        <nav className="hidden items-center gap-7 text-xs font-medium text-slate-300 md:flex" aria-label="Main navigation">
          <a href="#platform" className="transition-colors hover:text-white">Platform</a>
          <a href="#how-it-works" className="transition-colors hover:text-white">How it works</a>
          <a href="#community" className="transition-colors hover:text-white">Community</a>
        </nav>
        <div className="flex items-center gap-2.5">
          <ThemeToggle className="px-2 sm:px-3" />
          <Link href="/login"><Button variant="ghost" size="sm" className="text-slate-200 hover:bg-white/10 hover:text-white">Sign in</Button></Link>
          <Link href="/register"><Button size="sm" className="border border-white/15 bg-gradient-to-r from-teal-500 to-indigo-500 text-white shadow-sm hover:opacity-95">Get started</Button></Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="animate-fade-up max-w-2xl">
          <Badge className="mb-5 border-white/15 bg-white/10 px-3 py-1.5 text-teal-200 backdrop-blur-md"><Sparkles className="h-3.5 w-3.5 text-teal-300" /> Ai drafts, Human decide.</Badge>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-[-.055em] text-white sm:text-5xl lg:text-[56px]">
            <span className="block">Bridging Ideas.</span>
            <span className="hero-gradient-text block bg-gradient-to-r from-teal-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent">Connecting Talent.</span>
            <span className="block">Creating Clarity.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-[17px]">
            Transform unstructured client notes into clear, actionable AI project briefs—and connect clients &amp; agencies with vetted freelancers in a fluid Liquid Glass workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/agency/discover"><Button size="lg" className="h-12 bg-gradient-to-r from-teal-500 to-indigo-600 px-5 text-white shadow-lg shadow-teal-500/20 transition-transform hover:-translate-y-0.5">Hire a Freelancer <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/agency/projects/new"><Button variant="outline" size="lg" className="h-12 border-white/20 bg-white/5 px-5 text-white backdrop-blur hover:bg-white/10">Generate AI Brief</Button></Link>
            <Link href="/freelancer/dashboard"><Button variant="ghost" size="lg" className="h-12 text-slate-300 hover:bg-white/10 hover:text-white">Freelancer View</Button></Link>
          </div>
        </div>

        <div className="liquid-glass relative mx-auto w-full max-w-[580px] overflow-hidden rounded-3xl p-5 sm:p-8">
          <div className="pointer-events-none absolute inset-0 opacity-[.12]" style={{ backgroundImage: "linear-gradient(to right, rgba(255,255,255,.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.2) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          <div className="relative z-10 flex flex-col items-center">
            <svg viewBox="0 0 420 175" className="mb-4 w-full max-w-md" fill="none" aria-label="A bridge representing collaboration between clients and freelancers">
              <defs><linearGradient id="bridgeGrad" x1="24" y1="130" x2="396" y2="130" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#2DD4BF" /><stop offset="50%" stopColor="#38BDF8" /><stop offset="100%" stopColor="#818CF8" /></linearGradient></defs>
              <line x1="24" y1="132" x2="396" y2="132" stroke="url(#bridgeGrad)" strokeWidth="3" strokeLinecap="round" />
              <line x1="125" y1="42" x2="125" y2="146" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" /><line x1="295" y1="42" x2="295" y2="146" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
              <path d="M24 132 Q 75 95 125 44 Q 210 112 295 44 Q 345 95 396 132" stroke="url(#bridgeGrad)" strokeWidth="2.8" />
              <line x1="75" y1="95" x2="75" y2="132" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" /><line x1="165" y1="74" x2="165" y2="132" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" /><line x1="210" y1="78" x2="210" y2="132" stroke="rgba(255,255,255,0.38)" strokeWidth="1.8" /><line x1="255" y1="74" x2="255" y2="132" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" /><line x1="345" y1="95" x2="345" y2="132" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
              <circle cx="24" cy="132" r="7" fill="#2DD4BF" className="animate-pulse-soft" /><circle cx="210" cy="78" r="6" fill="#38BDF8" className="animate-pulse-soft" /><circle cx="396" cy="132" r="7" fill="#818CF8" className="animate-pulse-soft" />
            </svg>
            <div className="grid w-full grid-cols-3 gap-2.5 text-center sm:gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-3 backdrop-blur transition-colors hover:bg-white/10"><p className="text-[10px] font-bold uppercase tracking-wider text-teal-300 sm:text-[11px]">Clients</p><p className="mt-1 text-[11px] font-medium text-slate-200 sm:text-xs">Ideas &amp; Scope</p></div>
              <div className="rounded-2xl border border-teal-400/30 bg-teal-500/15 p-3 backdrop-blur"><p className="text-[10px] font-bold uppercase tracking-wider text-teal-200 sm:text-[11px]">Brief Setu</p><p className="mt-1 text-[11px] font-medium text-white sm:text-xs">AI Clarity</p></div>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-3 backdrop-blur transition-colors hover:bg-white/10"><p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 sm:text-[11px]">Freelancers</p><p className="mt-1 text-[11px] font-medium text-slate-200 sm:text-xs">Execution</p></div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Choose your workspace" className="relative z-10 mx-auto -mt-8 grid max-w-7xl gap-4 px-4 pb-20 sm:px-6 md:grid-cols-2 lg:px-8">
        <Link href="/freelancer/dashboard" className="workspace-choice-dark group flex min-h-40 items-center justify-between gap-5 rounded-3xl border border-blue-300/20 bg-gradient-to-br from-[#142d4d] to-[#0d1a2d] p-6 shadow-xl shadow-blue-950/20 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-blue-950/35 sm:p-8">
          <div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-cyan-300"><UserRound className="h-5 w-5" /></span><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-cyan-300">Freelancer</p><h2 className="mt-1 text-xl font-semibold tracking-tight text-white">Freelancer View</h2></div></div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan-300" />
        </Link>
        <Link href="/agency/discover" className="workspace-choice-dark group flex min-h-40 items-center justify-between gap-5 rounded-3xl border border-blue-300/20 bg-gradient-to-br from-[#142d4d] to-[#0d1a2d] p-6 shadow-xl shadow-blue-950/20 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-blue-950/35 sm:p-8">
          <div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-cyan-300"><BriefcaseBusiness className="h-5 w-5" /></span><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-cyan-300">Client / Agency</p><h2 className="mt-1 text-xl font-semibold tracking-tight text-white">Hire a Freelancer</h2></div></div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan-300" />
        </Link>
      </section>

      <section id="platform" className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div id="how-it-works" className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.16em] text-teal-300"><Zap className="h-3.5 w-3.5" /> Platform Architecture</div><h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Built for Real Collaboration</h2></div>
          <p className="text-sm text-slate-400">From rough client notes to verified delivery.</p>
        </div>
        <div id="community" className="grid gap-4 md:grid-cols-6 md:grid-rows-2">
          <article className="liquid-glass flex flex-col justify-between rounded-3xl p-6 transition-colors hover:border-teal-400/40 md:col-span-3 md:row-span-2 sm:p-7">
            <div><span className="inline-flex rounded-lg border border-teal-400/20 bg-teal-500/15 px-2.5 py-1 text-[11px] font-semibold text-teal-200">01 • AI Brief Engine</span><h3 className="mt-4 text-xl font-semibold text-white">Turn messy notes into structured scopes</h3><p className="mt-2 text-sm leading-6 text-slate-300">Drop call transcripts or bullet points. Brief Setu extracts deliverables, timelines, and flags missing info before work starts.</p></div>
            <div className="brief-score-panel mt-6 space-y-3 rounded-2xl border border-white/10 bg-[#050a13]/70 p-4 text-xs"><div className="flex items-center justify-between text-slate-200"><span className="font-medium">Brief Clarity Score</span><span className="font-semibold text-teal-300">94%</span></div><div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"><div className="h-full w-[94%] rounded-full bg-gradient-to-r from-teal-400 to-cyan-400" /></div><div className="grid grid-cols-1 gap-2 pt-1 text-[11px] sm:grid-cols-2"><div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-teal-200">✓ Scope &amp; Deliverables</div><div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-cyan-200">✓ Timeline &amp; Milestones</div></div></div>
          </article>
          <article className="talent-photo-card liquid-glass relative flex min-h-52 flex-col justify-between overflow-hidden rounded-3xl p-6 md:col-span-3">
            <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-700 hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-r from-[#09101f]/95 via-[#09101f]/85 to-[#09101f]/35" />
            <div className="relative"><span className="inline-flex rounded-lg border border-indigo-400/20 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-200">02 • Talent Matching</span><p className="mt-3 text-[11px] text-slate-300">UI/UX • Video • Web • Logos</p><h3 className="mt-3 text-lg font-semibold text-white">Find vetted specialists by craft</h3><p className="mt-1 text-sm leading-5 text-slate-300">Filter freelancers by exact work type, portfolio, rate, and verified assessment score.</p></div>
          </article>
          <article className="liquid-glass flex min-h-36 flex-col justify-center rounded-3xl p-5 transition-colors hover:border-teal-400/40 md:col-span-2"><span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">03 • Live Progress</span><h3 className="mt-2 text-base font-semibold text-white">Phase Bar Reports</h3><p className="mt-1 text-sm text-slate-300">Track design, build &amp; QA milestones in real time.</p></article>
          <article className="talent-photo-card liquid-glass relative flex min-h-36 flex-col justify-between overflow-hidden rounded-3xl p-5 md:col-span-1"><img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" /><div className="absolute inset-0 bg-[#09101f]/75" /><div className="relative flex h-full flex-col justify-between"><span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">04 • Chat</span><div><h3 className="text-base font-semibold text-white">Direct</h3><p className="mt-1 text-xs text-slate-300">Project-linked messaging.</p></div></div></article>
        </div>
      </section>
    </main>
  );
}
