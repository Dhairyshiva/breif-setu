"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Building2, Camera, CheckCircle2, Edit3, FolderKanban, Globe, Mail, MapPin, RefreshCw, Save, Trash2, Users, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import { generateMonogramAvatar } from "@/lib/avatar";

export default function AgencyProfilePage() {
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [location, setLocation] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [logoUrl, setLogoUrl] = useState<string>(() => generateMonogramAvatar("Northstar Studio", "agency"));
  const [logoZoom, setLogoZoom] = useState<number>(1);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoMsg, setLogoMsg] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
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
        const resolvedLogo =
          ap.logoUrl && !ap.logoUrl.includes("briefsetu-logo")
            ? ap.logoUrl
            : generateMonogramAvatar(ap.name || "Northstar Studio", "agency");
        setLogoUrl(resolvedLogo);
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
        const loadedName = p?.company_name || me?.data?.fullName || "My Agency";
        const rawAvatar = me?.data?.avatarUrl;
        setLogoUrl(
          rawAvatar && !rawAvatar.includes("briefsetu-logo")
            ? rawAvatar
            : generateMonogramAvatar(loadedName, "agency"),
        );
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

  const handleLogoUpload = async (file: File) => {
    setError(null);
    setLogoMsg(null);
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WebP, GIF, or SVG).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Logo image must be 5 MB or smaller.");
      return;
    }
    setUploadingLogo(true);
    try {
      if (getDemoRole()) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || "/briefsetu-logo.jpg");
          const ds = loadDemoState();
          ds.agencyProfile = { ...ds.agencyProfile, logoUrl: dataUrl };
          saveDemoState(ds);
          setLogoUrl(dataUrl);
          setLogoMsg("Agency logo updated in demo workspace.");
          setUploadingLogo(false);
        };
        reader.readAsDataURL(file);
        return;
      }

      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/agencies/logo", {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Logo upload failed.");
      }
      setLogoUrl(json?.data?.avatarUrl || "/briefsetu-logo.jpg");
      setLogoMsg("Agency logo uploaded and saved across your workspace.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload agency logo.");
    } finally {
      if (!getDemoRole()) setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    setError(null);
    setLogoMsg(null);
    setUploadingLogo(true);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.agencyProfile = { ...ds.agencyProfile, logoUrl: "/briefsetu-logo.jpg" };
        saveDemoState(ds);
        setLogoUrl("/briefsetu-logo.jpg");
        setLogoMsg("Reverted to default BriefSetu emblem.");
        return;
      }
      const res = await fetch("/api/agencies/logo", {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json?.error?.message ?? "Could not remove logo.");
      }
      setLogoUrl("/briefsetu-logo.jpg");
      setLogoMsg("Custom agency logo removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove agency logo.");
    } finally {
      setUploadingLogo(false);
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
          {logoMsg && <SuccessBanner message={logoMsg} />}
          {error && <ErrorState message={error} onRetry={loadProfile} />}

          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative group shrink-0">
                  <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-indigo-500/40 bg-slate-900">
                    <img
                      src={logoUrl || "/briefsetu-logo.jpg"}
                      alt={name || "Agency Logo"}
                      style={{ transform: `scale(${logoZoom})` }}
                      className="h-full w-full object-cover transition-transform"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={uploadingLogo}
                    title="Upload or change agency logo"
                    className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleLogoUpload(f);
                      e.target.value = "";
                    }}
                  />
                </div>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {name || "Your Agency"}
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </Badge>
                  </CardTitle>
                  <p className="text-xs text-slate-500">{tagline || "No specialization tagline set"}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={uploadingLogo}
                      className="h-7 px-2.5 text-xs"
                    >
                      <Camera className="h-3 w-3" /> {uploadingLogo ? "Uploading..." : "Change Logo"}
                    </Button>
                    {logoUrl && logoUrl !== "/briefsetu-logo.jpg" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleRemoveLogo}
                        disabled={uploadingLogo}
                        className="h-7 px-2.5 text-xs text-rose-500 border-rose-500/30 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </Button>
                    )}
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      Crop zoom
                      <input
                        type="range"
                        min={1}
                        max={1.8}
                        step={0.1}
                        value={logoZoom}
                        onChange={(e) => setLogoZoom(Number(e.target.value))}
                        className="w-16 accent-indigo-500"
                      />
                    </label>
                  </div>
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
            <CardHeader className="flex flex-row flex-wrap gap-2 items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4" /> Connected Projects ({projects.length})
              </CardTitle>
              <Link href="/agency/freelancers" className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> Manage Assignments →
              </Link>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {projects.length === 0 ? (
                <p className="text-sm text-slate-500">No projects linked yet.</p>
              ) : (
                projects.map((p) => (
                  <div key={p.id} className="min-w-0 rounded-lg border border-slate-200 p-4 flex flex-col justify-between gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-semibold text-sm text-slate-900">{p.title}</span>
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
