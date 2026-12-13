import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "BriefSetu — AI-Powered Freelancer & Agency Collaboration",
  description: "Skill-based assessments, communities, structured project briefs, and project management.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
