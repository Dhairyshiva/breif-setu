"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun } from "lucide-react";
import { BriefBrand } from "@/components/shared/BriefBrand";
import { BrandLoading } from "@/components/shared/BrandLoading";
import "./marketing.css";
import "../brand-loading.css";

const links = [
  { label: "Platform", href: "/platform" },
  { label: "Services", href: "/services" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Community", href: "/community" },
];

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem("briefsetu-theme");
    setDark(saved === "dark");
  }, []);
  function toggleTheme() {
    setDark((value) => {
      window.localStorage.setItem("briefsetu-marketing-theme", value ? "light" : "dark");
      window.localStorage.setItem("briefsetu-theme", value ? "light" : "dark");
      window.localStorage.setItem("briefsetu-palette-theme", value ? "light" : "dark");
      return !value;
    });
  }
  return (
    <div className="mk-site" data-marketing-theme={dark ? "dark" : "light"}>
      {pathname === "/" && <BrandLoading opening />}
      <a className="mk-skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="mk-header">
        <div className="mk-container mk-header-inner">
          <BriefBrand />
          <nav className="mk-nav" aria-label="Main navigation">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mk-header-actions">
            <button
              className="mk-theme"
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              <span>{dark ? "Light mode" : "Dark mode"}</span>
            </button>
            <Link href="/login" className="mk-signin">
              Sign in
            </Link>
            <Link href="/register" className="mk-button mk-button-small">
              Get started <ArrowUpRight size={16} />
            </Link>
            <details className="mk-menu">
              <summary aria-label="Open menu">
                <Menu size={21} />
              </summary>
              <nav aria-label="Mobile navigation">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
                    aria-current={pathname === link.href ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link href="/login" onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}>
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
                >
                  Get started
                </Link>
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="mk-footer">
        <div className="mk-container mk-footer-inner">
          <div>
            <BriefBrand />
            <p>Project collaboration for agencies and freelancers.</p>
          </div>
          <nav aria-label="Footer navigation">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Account navigation">
            <Link href="/login">Sign in</Link>
            <Link href="/register">Get started</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
