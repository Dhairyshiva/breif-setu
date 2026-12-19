import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BriefSetu — AI Project Briefs & Freelancer Collaboration",
  description:
    "Connect clients, agencies, and freelancers with AI-structured project briefs, clear checklists, and zero scope confusion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body className="antialiased bg-[#070B14] text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
