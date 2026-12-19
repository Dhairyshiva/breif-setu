import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  Compass,
  FileText,
  Layers3,
  MessageSquare,
  MessagesSquare,
  UsersRound,
} from "lucide-react";
import { MarketingShell } from "../marketing-shell";

const tools = [
  {
    id: "briefs",
    icon: FileText,
    title: "Project briefs",
    text: "Organize project details into a brief your team can review. AI can help structure initial notes while you confirm the scope and clarify missing information.",
    detail: "Requirements · Deliverables · Timeline",
  },
  {
    id: "discovery",
    icon: UsersRound,
    title: "Talent discovery",
    text: "Explore freelancer profiles, specialties, and assessment results to find people whose skills fit the work.",
    detail: "Profiles · Portfolios · Specialties",
  },
  {
    id: "assessments",
    icon: ClipboardCheck,
    title: "Skill assessments",
    text: "Freelancers can complete relevant assessments. Agencies can review results as one part of understanding a freelancer’s skills.",
    detail: "Assessment tracks · Results · Feedback",
  },
  {
    id: "progress",
    icon: Layers3,
    title: "Project progress",
    text: "Keep tasks and milestones visible throughout the project. Review progress and see what needs attention at each handoff.",
    detail: "Tasks · Milestones · Progress",
  },
  {
    id: "discussions",
    icon: MessageSquare,
    title: "Project discussions",
    text: "Keep questions, decisions, and updates alongside the work they concern through project conversations.",
    detail: "Messages · Updates · Context",
  },
  {
    id: "communities",
    icon: Compass,
    title: "Communities",
    text: "Explore agency communities and connect around shared disciplines. Community spaces bring members and conversations together.",
    detail: "Communities · Members · Conversations",
  },
];

export default function PlatformPage() {
  return (
    <MarketingShell>
      <section className="mk-sub-hero">
        <div className="mk-container mk-enter">
          <div className="mk-overline">
            <span /> Platform
          </div>
          <h1>
            The tools behind <em>the work.</em>
          </h1>
          <p>
            Brief Setu brings project planning, talent discovery, and collaboration into one workspace for agencies
            and freelancers.
          </p>
        </div>
      </section>
      <section className="mk-container mk-detail-list">
        {tools.map(({ icon: Icon, id, title, text, detail }, index) => (
          <article className="mk-detail-row" id={id} key={id}>
            <div className="mk-detail-number">0{index + 1}</div>
            <div>
              <div className="mk-detail-icon">
                <Icon size={24} />
              </div>
              <h2>{title}</h2>
            </div>
            <div>
              <p>{text}</p>
              <div className="mk-detail-tags">{detail}</div>
            </div>
          </article>
        ))}
      </section>
      <section className="mk-container mk-assistant-feature" id="ai-chat">
        <span className="mk-assistant-feature-icon">
          <MessagesSquare size={26} />
        </span>
        <div>
          <div className="mk-feature-kicker">AI feature</div>
          <h3>AI chat assistant</h3>
          <p>
            Chat support is part of the Brief Setu feature set. Use it to explore ideas and clarify project
            requirements.
          </p>
        </div>
      </section>
      <section className="mk-band">
        <div className="mk-container mk-band-inner">
          <div>
            <h2>See the workflow.</h2>
            <p>Follow a project from initial notes through collaboration.</p>
          </div>
          <Link href="/how-it-works" className="mk-button">
            How it works <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
