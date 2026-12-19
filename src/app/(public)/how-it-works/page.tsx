"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { MarketingShell } from "../marketing-shell";

const paths = {
  agency: [
    ["Create a project", "Add the client requirements and project details to start a brief."],
    [
      "Review the scope",
      "Check the structured brief, clarify missing information, and approve the details when ready.",
    ],
    ["Find a freelancer", "Explore profiles and assessment results to identify a suitable collaborator."],
    ["Follow delivery", "Use project tasks and conversations to review progress and keep everyone informed."],
  ],
  freelancer: [
    ["Set up your profile", "Add your specialties and portfolio so agencies can understand your experience."],
    ["Show your skills", "Complete relevant skill assessments to share evidence of your craft."],
    ["Explore opportunities", "Discover agencies and their communities, and review project details when invited."],
    ["Collaborate on work", "Refer to the brief, follow your tasks, and use project messages to discuss updates."],
  ],
};

export default function WorkflowPage() {
  const [role, setRole] = useState<keyof typeof paths>("agency");
  return (
    <MarketingShell>
      <section className="mk-sub-hero">
        <div className="mk-container mk-enter">
          <div className="mk-overline">
            <span /> How it works
          </div>
          <h1>
            From first brief <em>to handoff.</em>
          </h1>
          <p>See how the workspace supports each side of a project.</p>
        </div>
      </section>
      <section className="mk-container mk-section">
        <div className="mk-workflow-head">
          <h2>Choose your perspective</h2>
          <div className="mk-segment" aria-label="Workflow perspective">
            <button type="button" aria-pressed={role === "agency"} onClick={() => setRole("agency")}>
              Agency
            </button>
            <button type="button" aria-pressed={role === "freelancer"} onClick={() => setRole("freelancer")}>
              Freelancer
            </button>
          </div>
        </div>
        <div className="mk-workflow" key={role}>
          {paths[role].map(([title, text], index) => (
            <article className="mk-step" key={title}>
              <span>0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mk-band">
        <div className="mk-container mk-band-inner">
          <div>
            <h2>Start your workspace.</h2>
            <p>Create an account to get started with your role.</p>
          </div>
          <Link href="/register" className="mk-button">
            Get started <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
