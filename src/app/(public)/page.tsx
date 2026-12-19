import Link from "next/link";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Sparkles, UserRound } from "lucide-react";
import { MarketingShell } from "./marketing-shell";
import { BridgeVisual } from "./bridge-visual";
import { ServiceCards } from "./creative-services";
import { ProjectShowcase } from "./project-showcase";
import { workspaceLoginHref } from "@/lib/workspace-navigation";

const workflowSteps = [
  {
    number: "01",
    title: "Add your notes",
    text: "Start with the client requirements, rough ideas, or call notes you already have.",
  },
  {
    number: "02",
    title: "Review the brief",
    text: "Check the AI-structured scope, deliverables, and timeline, and fill in any missing details.",
  },
  {
    number: "03",
    title: "Collaborate",
    text: "Connect with the right freelancer and follow tasks, milestones, and messages in one workspace.",
  },
];

export default function LandingPage() {
  return (
    <MarketingShell>
      <section className="mk-hero">
        <div className="mk-container mk-hero-grid">
          <div className="mk-hero-copy mk-enter">
            <div className="mk-hero-badge">
              <Sparkles size={15} /> AI drafts, humans decide.
            </div>
            <h1>
              Bridging Ideas.
              <br />
              <em>Connecting Talent.</em>
              <br />
              Creating Clarity.
            </h1>
            <p>
              Turn unstructured client notes into clear, actionable project briefs. Connect with skilled freelancers and
              manage the work together in one workspace.
            </p>
            <div className="mk-hero-actions">
              <Link href={workspaceLoginHref("/agency/discover")} className="mk-button">
                Hire a freelancer <ArrowRight size={18} />
              </Link>
              <Link href={workspaceLoginHref("/agency/projects/new")} className="mk-button-secondary">
                Generate AI brief
              </Link>
              <Link href={workspaceLoginHref("/freelancer/dashboard")} className="mk-text-link">
                Freelancer view
              </Link>
            </div>
          </div>
          <div className="mk-showcase-wrap mk-enter mk-enter-later">
            <BridgeVisual />
          </div>
        </div>
      </section>

      <section className="mk-container mk-workspace-choices" aria-label="Choose your workspace">
        <Link href={workspaceLoginHref("/freelancer/dashboard")} className="mk-workspace-choice">
          <span className="mk-choice-icon">
            <UserRound size={23} />
          </span>
          <div>
            <div className="mk-choice-label">Freelancer</div>
            <h2>Freelancer view</h2>
            <p>Explore briefs, showcase your skills, and track your assignments.</p>
          </div>
          <ArrowUpRight className="mk-choice-arrow" size={19} />
        </Link>
        <Link href={workspaceLoginHref("/agency/discover")} className="mk-workspace-choice">
          <span className="mk-choice-icon">
            <BriefcaseBusiness size={23} />
          </span>
          <div>
            <div className="mk-choice-label">Client / Agency</div>
            <h2>Hire a freelancer</h2>
            <p>Find specialists, prepare a brief, and follow project progress.</p>
          </div>
          <ArrowUpRight className="mk-choice-arrow" size={19} />
        </Link>
      </section>

      <section className="mk-container mk-section">
        <div className="mk-section-intro">
          <div className="mk-overline">
            <span /> Creative services
          </div>
          <h2>What can we work on?</h2>
          <p>Explore the kinds of projects you can brief and collaborate on through Brief Setu.</p>
        </div>
        <ServiceCards />
        <Link href="/services" className="mk-text-link mk-section-link">
          Explore creative services <ArrowUpRight size={17} />
        </Link>
      </section>

      <section className="mk-container mk-section">
        <div className="mk-examples-layout">
          <div className="mk-section-intro">
            <div className="mk-overline">
              <span /> Project spotlight
            </div>
            <h2>See how briefs take shape</h2>
            <p>
              Browse sample project briefs with clear deliverables, timelines, and scope before you invite talent.
            </p>
            <Link href="/platform" className="mk-text-link mk-section-link">
              Explore the platform <ArrowUpRight size={17} />
            </Link>
          </div>
          <ProjectShowcase />
        </div>
      </section>

      <section className="mk-band">
        <div className="mk-container mk-section">
          <div className="mk-section-intro">
            <div className="mk-overline">
              <span /> How it works
            </div>
            <h2>Three steps to a clearer project</h2>
            <p>Move from rough client notes to structured delivery without losing context.</p>
          </div>
          <div className="mk-home-steps">
            {workflowSteps.map((step) => (
              <article key={step.number}>
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
          <Link href="/how-it-works" className="mk-text-link mk-section-link">
            See full workflow <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      <section className="mk-cta">
        <div className="mk-container mk-band-inner">
          <div>
            <h2>Have a project in mind?</h2>
            <p>Set up your workspace to start a brief.</p>
          </div>
          <Link href="/register" className="mk-button">
            Get started <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
