"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MapPin, Plus, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState, ErrorState, SuccessBanner } from "@/components/shared/StatusState";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { api } from "@/lib/api";
import { generateMonogramAvatar } from "@/lib/avatar";
import type { FreelancerProfile } from "@/types";

export default function FreelancerProfilePage() {
  const [profile, setProfile] = useState<FreelancerProfile | null>(null);
  const [newSkill, setNewSkill] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getFreelancerProfile().then(setProfile);
  }, []);

  if (!profile) {
    return (
      <AppShell role="freelancer" title="My Profile & Skills">
        <LoadingState rows={3} />
      </AppShell>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const availMap: Record<string, "available" | "busy" | "unavailable"> = {
        available: "available",
        limited: "busy",
        booked: "unavailable",
      };
      const mappedAvailability = availMap[profile.availability] ?? "available";

      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.freelancerProfile = {
          ...ds.freelancerProfile,
          name: profile.name,
          headline: profile.headline,
          bio: profile.bio,
          location: profile.location,
          hourlyRate: profile.hourlyRate,
          portfolioUrl: profile.portfolio[0]?.summary || "",
          availability: mappedAvailability,
          skills: profile.skills.map((s) => s.name),
        };
        saveDemoState(ds);
        setSaved(true);
        return;
      }

      const res = await fetch("/api/freelancers/me", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profile.name,
          portfolioUrl: profile.portfolio[0]?.summary || null,
          headline: profile.headline,
          bio: profile.bio,
          skills: profile.skills.map((s) => s.name),
          hourlyRate: profile.hourlyRate,
          availabilityStatus: mappedAvailability,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Failed to save profile changes.");
      }
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    setProfile({
      ...profile,
      skills: [...profile.skills, { name: newSkill.trim(), level: "Intermediate", verified: false }],
    });
    setNewSkill("");
  };

  const removeSkill = (name: string) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter((s) => s.name !== name),
    });
  };

  return (
    <AppShell
      role="freelancer"
      title="My Profile & Skills"
      subtitle="Edit your hourly rate, city, availability, and skills visible to clients"
      actions={
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      }
    >
      <div className="space-y-6 max-w-4xl">
        {error && <ErrorState message={error} />}
        {saved && <SuccessBanner message="Profile saved." />}

        {/* Summary Header Card */}
        <Card>
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={generateMonogramAvatar(profile.name, "freelancer")}
                alt={profile.name}
                className="h-16 w-16 shrink-0 rounded-full object-cover shadow-sm"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-stone-900">{profile.name}</h2>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" /> {profile.availability}
                  </Badge>
                </div>
                <p className="text-sm text-stone-600">{profile.headline}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                  <MapPin className="h-3.5 w-3.5" /> {profile.location} •{" "}
                  <span className="font-semibold text-stone-900">₹{profile.hourlyRate}/hr</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Editable Details */}
        <Card>
          <CardHeader>
            <CardTitle>Personal &amp; Rate Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Full Name</label>
                <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">City / Location</label>
                <Input
                  placeholder="e.g. Bengaluru, India"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Hourly Charge (INR ₹ / hr)</label>
                <Input
                  type="number"
                  min={5}
                  value={profile.hourlyRate}
                  onChange={(e) => setProfile({ ...profile, hourlyRate: Number(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Availability</label>
                <select
                  value={profile.availability}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      availability: e.target.value as FreelancerProfile["availability"],
                    })
                  }
                  className="flex h-9 w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="available">Available now</option>
                  <option value="limited">Limited availability</option>
                  <option value="booked">Currently booked</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">Professional Headline</label>
              <Input
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm mb-4">
                Portfolio link
                <Input
                  placeholder="https://…"
                  type="url"
                  value={profile.portfolio[0]?.summary ?? ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      portfolio: [{ id: "link", title: "Portfolio", tag: "Portfolio", summary: e.target.value }],
                    })
                  }
                />
              </label>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">About / Bio</label>
              <Textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        {/* Editable Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Skills &amp; Specialties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 max-w-md">
              <Input
                placeholder="Add a skill (e.g. Video Editing, Logo Design)..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
              />
              <Button type="button" variant="outline" size="md" onClick={addSkill}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-800"
                >
                  {s.name}
                  <button
                    type="button"
                    onClick={() => removeSkill(s.name)}
                    className="text-stone-400 hover:text-rose-600 cursor-pointer"
                    aria-label={`Remove ${s.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
