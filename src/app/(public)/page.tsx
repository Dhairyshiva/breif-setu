import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  FileText,
  Layers,
  Menu,
  MessageCircle,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function LandingPage() {
  return (
    <main className="landing-v2">
      <header className="lv-header">
        <div className="lv-container lv-nav">
          <Link className="lv-logo" aria-label="Brief Setu home" href="/">
            <img src="/briefsetu-logo.jpg" alt="" width={42} height={42} />
            <span>Brief Setu</span>
          </Link>

          <nav className="lv-desktop-nav" aria-label="Main navigation">
            <a href="#platform">Platform</a>
            <a href="#how-it-works">How it works</a>
            <a href="#community">Community</a>
          </nav>

          <div className="lv-nav-actions">
            <div className="lv-theme">
              <ThemeToggle />
            </div>
            <Link className="lv-signin" href="/login">
              Sign in
            </Link>
            <Link className="lv-button lv-button-small" href="/register">
              Get started <ArrowUpRight size={15} />
            </Link>

            <details className="lv-mobile-menu">
              <summary aria-label="Open navigation">
                <Menu size={21} />
              </summary>
              <nav aria-label="Mobile navigation">
                <a href="#platform">Platform</a>
                <a href="#how-it-works">How it works</a>
                <a href="#community">Community</a>
                <Link className="lv-mobile-signin" href="/login">
                  Sign in
                </Link>
                <ThemeToggle />
              </nav>
            </details>
          </div>
        </div>
      </header>

      <section className="lv-hero">
        <div className="lv-container lv-hero-grid">
          <div className="lv-hero-copy">
            <div className="lv-eyebrow">
              <Sparkles size={15} /> AI-assisted collaboration
            </div>
            <h1>
              From rough ideas to <span>clear projects.</span>
            </h1>
            <p>
              Brief Setu helps agencies and freelancers turn client notes into structured briefs,
              find the right talent, and keep work moving together.
            </p>
            <div className="lv-hero-actions">
              <Link className="lv-button" href="/register">
                Get started <ArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="lv-button lv-button-secondary">
                See how it works <ArrowDownRight size={17} />
              </a>
            </div>
            <div className="lv-audience">
              <span className="lv-audience-dot" /> Built for agencies and freelancers
            </div>
          </div>

          <div className="lv-preview-wrap" aria-label="Illustrative project brief preview">
            <svg
              className="lv-contours"
              viewBox="0 0 520 500"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="contour-ink" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#8ef3cf" stopOpacity=".55" />
                  <stop offset="1" stopColor="#54bca8" stopOpacity=".06" />
                </linearGradient>
              </defs>
              <path d="M 190 -40 C 90 70, 470 95, 380 230 S 210 360, 360 540" />
              <path d="M 202 -40 C 102 70, 475 95, 390 230 S 222 360, 372 540" />
              <path d="M 214 -40 C 114 70, 480 95, 400 230 S 234 360, 384 540" />
              <path d="M 226 -40 C 126 70, 485 95, 410 230 S 246 360, 396 540" />
              <path d="M 238 -40 C 138 70, 490 95, 420 230 S 258 360, 408 540" />
              <path d="M 250 -40 C 150 70, 495 95, 430 230 S 270 360, 420 540" />
              <path d="M 262 -40 C 162 70, 500 95, 440 230 S 282 360, 432 540" />
              <path d="M 274 -40 C 174 70, 505 95, 450 230 S 294 360, 444 540" />
              <path d="M 286 -40 C 186 70, 510 95, 460 230 S 306 360, 456 540" />
              <path d="M 298 -40 C 198 70, 515 95, 470 230 S 318 360, 468 540" />
              <path d="M 310 -40 C 210 70, 520 95, 480 230 S 330 360, 480 540" />
              <path d="M 322 -40 C 222 70, 525 95, 490 230 S 342 360, 492 540" />
              <path d="M 334 -40 C 234 70, 530 95, 500 230 S 354 360, 504 540" />
              <path d="M 346 -40 C 246 70, 535 95, 510 230 S 366 360, 516 540" />
              <path d="M 358 -40 C 258 70, 540 95, 520 230 S 378 360, 528 540" />
              <path d="M 370 -40 C 270 70, 545 95, 530 230 S 390 360, 540 540" />
              <path d="M 382 -40 C 282 70, 550 95, 540 230 S 402 360, 552 540" />
              <path d="M 394 -40 C 294 70, 555 95, 550 230 S 414 360, 564 540" />
            </svg>
            <div className="lv-preview-caption" aria-hidden="true">
              <span /> BRIEF WORKSPACE / 01
            </div>
            <div className="lv-preview">
              <div className="lv-preview-top">
                <div className="lv-preview-icon">
                  <FileText size={19} />
                </div>
                <div>
                  <strong>Project brief</strong>
                  <small>Workspace preview</small>
                </div>
                <span className="lv-status">
                  <span /> Draft
                </span>
              </div>
              <div className="lv-preview-body">
                <div className="lv-preview-label">PROJECT OVERVIEW</div>
                <h2>Brand identity refresh</h2>
                <p>A visual identity and brand guidelines for a new product launch.</p>
                <div className="lv-preview-divider" />
                <div className="lv-preview-label">DELIVERABLES</div>
                <div className="lv-check-row">
                  <CheckCircle2 size={17} /> Logo and visual identity
                </div>
                <div className="lv-check-row">
                  <CheckCircle2 size={17} /> Brand guidelines
                </div>
                <div className="lv-preview-divider" />
                <div className="lv-preview-progress">
                  <span>Brief completeness</span>
                  <strong>85%</strong>
                </div>
                <div className="lv-progress-track">
                  <span />
                </div>
              </div>
            </div>
            <div className="lv-preview-note">
              <span>
                <Check size={15} />
              </span>{" "}
              Scope organized
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="lv-section lv-container">
        <div className="lv-section-heading">
          <div className="lv-kicker">The platform</div>
          <h2>Everything your project needs</h2>
          <p>From the first brief to the final milestone, keep the essentials in one workspace.</p>
        </div>
        <div className="lv-features">
          <article className="lv-feature">
            <div className="lv-feature-icon">
              <FileText size={22} />
            </div>
            <h3>Structured briefs</h3>
            <p>
              Turn rough notes into a clear scope with deliverables, timelines, and missing
              information highlighted.
            </p>
          </article>
          <article className="lv-feature">
            <div className="lv-feature-icon">
              <UsersRound size={22} />
            </div>
            <h3>Talent discovery</h3>
            <p>
              Explore freelancer profiles, portfolios, and skill assessments to find the right fit.
            </p>
          </article>
          <article className="lv-feature">
            <div className="lv-feature-icon">
              <Layers size={22} />
            </div>
            <h3>Project tracking</h3>
            <p>Keep milestones and project progress visible to everyone involved.</p>
          </article>
          <article className="lv-feature">
            <div className="lv-feature-icon">
              <MessageCircle size={22} />
            </div>
            <h3>Project conversations</h3>
            <p>Keep discussions connected to the work so important context stays easy to find.</p>
          </article>
        </div>
      </section>

      <section id="how-it-works" className="lv-steps-section">
        <div className="lv-container lv-section">
          <div className="lv-section-heading">
            <div className="lv-kicker">How it works</div>
            <h2>Three steps to a clearer project</h2>
          </div>
          <div className="lv-steps">
            <article>
              <span>01</span>
              <h3>Add your notes</h3>
              <p>Start with the client requirements you already have.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Review the brief</h3>
              <p>Check the proposed scope and fill in any missing details.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Collaborate</h3>
              <p>Find talent and follow progress in your workspace.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="community" className="lv-container lv-section">
        <div className="lv-section-heading">
          <div className="lv-kicker">Community</div>
          <h2>Choose your workspace</h2>
        </div>
        <div className="lv-roles">
          <Link className="lv-role" href="/agency/communities">
            <span className="lv-feature-icon">
              <BriefcaseBusiness size={22} />
            </span>
            <div>
              <h3>For agencies</h3>
              <p>Discover freelancers and manage project briefs.</p>
            </div>
            <ArrowUpRight size={20} />
          </Link>
          <Link className="lv-role" href="/freelancer/dashboard">
            <span className="lv-feature-icon">
              <UsersRound size={22} />
            </span>
            <div>
              <h3>For freelancers</h3>
              <p>Explore your workspace and collaborate on projects.</p>
            </div>
            <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>

      <footer className="lv-footer">
        <div className="lv-container">
          Brief Setu <span>Project collaboration workspace</span>
        </div>
      </footer>
    </main>
  );
}
