"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const COLLABORATORS = [
  { id: "1", name: "Aarav Mehta", project: "AI Client Onboarding Portal", status: "Active", score: "94%" },
  { id: "2", name: "Maya Lin", project: "Design System Audit", status: "Active", score: "88%" },
];

export default function AgencyFreelancersPage() {
  return (
    <AppShell role="agency" title="Freelancer Management" subtitle="Active collaborators across your agency sprints">
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Freelancer</th>
                <th className="px-5 py-3">Current Project</th>
                <th className="px-5 py-3">Assessment</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COLLABORATORS.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-medium text-slate-900">{c.name}</td>
                  <td className="px-5 py-3.5 text-slate-600">{c.project}</td>
                  <td className="px-5 py-3.5 text-slate-600">{c.score}</td>
                  <td className="px-5 py-3.5"><Badge variant="success">{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
