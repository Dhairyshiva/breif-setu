import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "BRIEFSETU — Structured Project Briefs & Verified Talent",
  description:
    "AI-powered platform connecting agencies and freelancers through structured project briefs, skill assessments, and verified communities.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
