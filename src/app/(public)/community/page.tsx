import Link from "next/link";
import { ArrowRight, MessageSquare, UsersRound, Award } from "lucide-react";
import { MarketingShell } from "../marketing-shell";

const communityFeatures = [
  {
    icon: UsersRound,
    title: "Agency communities",
    text: "Agencies can create communities around a discipline or area of work. Freelancers can discover agency communities from their workspace.",
  },
  {
    icon: MessageSquare,
    title: "Shared conversations",
    text: "Community spaces give members a place to exchange messages and stay connected around the work they do.",
  },
  {
    icon: Award,
    title: "Skill assessments",
    text: "Relevant assessments help freelancers demonstrate their skills and give agencies more context when reviewing talent.",
  },
];

export default function CommunityPage() {
  return (
    <MarketingShell>
      <section className="mk-sub-hero">
        <div className="mk-container mk-enter">
          <div className="mk-overline">
            <span /> Community
          </div>
          <h1>
            Work better <em>with your peers.</em>
          </h1>
          <p>
            Discover how agency communities connect freelancers, conversations, and skill assessments in the
            workspace.
          </p>
        </div>
      </section>
      <section className="mk-container mk-section">
        <div className="mk-section-intro">
          <h2>Inside a community</h2>
          <p>Community spaces bring people and relevant opportunities together.</p>
        </div>
        <div className="mk-community-grid">
          {communityFeatures.map(({ icon: Icon, title, text }) => (
            <article className="mk-community-card" key={title}>
              <div className="mk-detail-icon">
                <Icon size={24} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mk-band">
        <div className="mk-container mk-band-inner">
          <div>
            <h2>Explore from your workspace.</h2>
            <p>Sign in to access communities available to your account.</p>
          </div>
          <Link href="/login" className="mk-button">
            Sign in <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
