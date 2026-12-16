"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, CheckCircle2, Edit3, FolderKanban, Globe, Mail, MapPin, RefreshCw, Save, Users, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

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
  const [snapshot, setSnapshot] = useState<any>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const ap = ds.agencyProfile;
        setName(ap.name);
        setTagline(ap.tagline);
        setDescription(ap.description);
        setIndustry(ap.industry);
        setTeamSize(ap.teamSize);
        setLocation(ap.location);
        setWebsiteUrl(ap.websiteUrl);
        setContactEmail(ap.contactEmail);
        setProjects(ds.projects);
        setSnapshot(ap);
        setLoading(false);
        return;
      }

      const [meRes, projRes] = await Promise.all([
        fetch("/api/auth/me", { credentials: "include", cache: "no-store" }),
        fetch("/api/projects", { credentials: "include", cache: "no-store" }),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        const p = me?.data?.profile;
        setContactEmail(me?.data?.email ?? "");
        const loaded = {
          name: p?.company_name || me?.data?.fullName || "My Agency",
          tagline: p?.tagline || "",
          description: p?.description || "",
          industry: p?.industry || "",
          teamSize: p?.team_size || "",
          location: p?.location || "",
          websiteUrl: p?.website_url || "",
        };
        setName(loaded.name);
        setTagline(loaded.tagline);
        setDescription(loaded.description);
        setIndustry(loaded.industry);
        setTeamSize(loaded.teamSize);
        setLocation(loaded.location);
        setWebsiteUrl(loaded.websiteUrl);
        setSnapshot(loaded);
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

  const handleCancel = () => {
    if (snapshot) {
      setName(snapshot.name);
      setTagline(snapshot.tagline);
      setDescription(snapshot.description);
      setIndustry(snapshot.industry);
      setTeamSize(snapshot.teamSize);
      setLocation(snapshot.location);
      setWebsiteUrl(snapshot.websiteUrl);
    }
    setIsEditing(false);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.agencyProfile = {
          ...ds.agencyProfile,
          name,
          tagline,
          description,
          industry,
          teamSize,
          location,
          websiteUrl,
        };
        saveDemoState(ds);
        setSnapshot({ name, tagline, description, industry, teamSize, location, websiteUrl });
        setIsEditing(false);
        setSaved(true);
        return;
      }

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
      setSnapshot({ name, tagline, description, industry, teamSize, location, websiteUrl });
      setIsEditing(false);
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
      subtitle="Studio identity, specialization, contact details, and connected projects"
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadProfile} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          {!isEditing ? (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={handleCancel} disabled={saving}>
                <X className="h-3.5 w-3.5" /> Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save"}
              </Button>
            </>
          )}
        </div>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6 max-w-4xl">
          {saved && <SuccessBanner message="Agency profile updated and saved." />}
          {error && <ErrorState message={error} onRetry={loadProfile} />}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-3.5">
                <img
                  src="/briefsetu-logo.jpg"
                  alt={name || "Agency Logo"}
                  className="h-14 w-14 rounded-full object-cover border-2 border-indigo-500/40"
                />
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {name || "Your Agency"}
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </Badge>
                  </CardTitle>
                  <p className="text-xs text-slate-500">{tagline || "No specialization tagline set"}</p>
                </div>
              </div>
              {!isEditing && (
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit3 className="h-3.5 w-3.5" /> Edit Profile
                </Button>
              )}
            </CardHeader>

            {!isEditing ? (
              <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Services &amp; Specialization</p>
                  <p className="mt-1 text-slate-800">{industry || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Team Size</p>
                  <p className="mt-1 text-slate-800">{teamSize || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> Location
                  </p>
                  <p className="mt-1 text-slate-800">{location || "Remote"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5" /> Website
                  </p>
                  <p className="mt-1 text-slate-800">{websiteUrl || "Not specified"}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> Contact Email
                  </p>
                  <p className="mt-1 text-slate-800">{contactEmail || "Not specified"}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-semibold uppercase text-slate-400">About Agency</p>
                  <p className="mt-1 text-slate-700 leading-relaxed">
                    {description || "Click Edit to add your agency description and collaboration details."}
                  </p>
                </div>
              </CardContent>
            ) : (
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Agency Name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Tagline</label>
                  <Input value={tagline} onChange={(e) => setTagline(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Services / Specialization</label>
                  <Input value={industry} onChange={(e) => setIndustry(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Team Size</label>
                  <Input value={teamSize} onChange={(e) => setTeamSize(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Location</label>
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Website URL</label>
                  <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Description</label>
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
              </CardContent>
            )}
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
                <p className="text-sm text-slate-500">No projects linked yet.</p>
              ) : (
                projects.map((p) => (
                  <div key={p.id} className="rounded-lg border border-slate-200 p-4 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900 truncate">{p.title}</span>
                      <Badge variant="blue">{p.status}</Badge>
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
