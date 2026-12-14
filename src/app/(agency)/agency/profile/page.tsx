"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, CheckCircle2, FolderKanban, Globe, Mail, MapPin, RefreshCw, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export default function AgencyProfilePage() {
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [location, setLocation] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, projRes] = await Promise.all([
        fetch("/api/auth/me", { credentials: "include", cache: "no-store" }),
        fetch("/api/projects", { credentials: "include", cache: "no-store" }),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        const p = me?.data?.profile;
        setContactEmail(me?.data?.email ?? "");
        if (p) {
          setName(p.company_name || me?.data?.fullName || "My Agency");
          setTagline(p.tagline || "");
          setDescription(p.description || "");
          setIndustry(p.industry || "");
          setTeamSize(p.team_size || "");
          setLocation(p.location || "");
          setWebsiteUrl(p.website_url || "");
        }
      }
      if (projRes.ok) {
        const pj = await projRes.json();
        setProjects(pj?.data ?? []);
      }
    } catch {
      setError("Failed to load agency profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/agencies/me", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: name,
          tagline,
          description,
          industry: industry || null,
          teamSize: teamSize || null,
          location: location || null,
          websiteUrl: websiteUrl || null,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Could not save agency profile.");
      }
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      role="agency"
      title="Agency Profile"
      subtitle="Manage your studio identity, services, contact details, and linked projects"
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadProfile} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6 max-w-4xl">
          {saved && <SuccessBanner message="Agency profile saved to Supabase." />}
          {error && <ErrorState message={error} onRetry={loadProfile} />}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {name || "Your Agency"}
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </Badge>
                  </CardTitle>
                  <p className="text-xs text-slate-500">{tagline || "Add a specialization tagline below"}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Agency Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Digital Studio" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Tagline</label>
                <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="AI-first product & design studio" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Specialization / Services</label>
                <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Web Apps, Video Production, UI/UX" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Team Size</label>
                <Input value={teamSize} onChange={(e) => setTeamSize(e.target.value)} placeholder="e.g. 10-25 members" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Location
                </label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Mumbai / Remote" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5" /> Website URL
                </label>
                <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://youragency.com" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> Contact Email
                </label>
                <Input value={contactEmail} disabled />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Description &amp; Collaboration Details</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your agency portfolio, services offered, and how you collaborate with freelancers..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4" /> Connected Projects ({projects.length})
              </CardTitle>
              <Link href="/agency/freelancers" className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> Manage Assignments →
              </Link>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {projects.length === 0 ? (
                <p className="text-sm text-slate-500">No projects linked yet. Create one from the dashboard.</p>
              ) : (
                projects.map((p) => (
                  <div key={p.id} className="rounded-lg border border-slate-200 p-4 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900 truncate">{p.title}</span>
                      <Badge variant={p.status === "in_progress" ? "blue" : "default"}>{p.status}</Badge>
                    </div>
                    <Link href={`/agency/projects/${p.id}/brief`} className="text-xs font-medium text-blue-600 hover:underline">
                      Open Structured Brief →
                    </Link>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
