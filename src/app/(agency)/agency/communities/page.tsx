"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, RefreshCw, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole } from "@/lib/demo/store";

interface CommunityRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  is_public: boolean;
  created_at: string;
}

export default function AgencyCommunitiesPage() {
  const router = useRouter();
  const [communities, setCommunities] = useState<CommunityRow[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("engineering");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCommunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/communities", { credentials: "include", cache: "no-store" });
      if (!res.ok) {
        if (getDemoRole()) {
          setCommunities([
            {
              id: "demo-com-1",
              slug: "demo-guild",
              name: "Northstar Design & Frontend Guild (Demo)",
              description: "Sample talent community in Demo Mode.",
              category: "design",
              is_public: true,
              created_at: new Date().toISOString(),
            },
          ]);
          return;
        }
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Sign in to view and manage communities.");
      }
      const json = await res.json();
      setCommunities(json?.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load communities.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCommunities();
  }, [loadCommunities]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || creating) return;
    setCreating(true);
    setError(null);
    setNotice(null);

    try {
      if (getDemoRole()) {
        const demoId = `demo-com-${Date.now()}`;
        setNotice(`Created "${name.trim()}" in Demo Mode.`);
        router.push(`/agency/communities/${demoId}`);
        return;
      }

      const res = await fetch("/api/communities", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: category.trim() || "general",
          description: description.trim(),
          isPublic: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Failed to create community.");
      }

      const created = json.data;
      setName("");
      setDescription("");
      setNotice(`Community "${created.name}" created! Redirecting to management page...`);
      router.push(`/agency/communities/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create community.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <AppShell
      role="agency"
      title="Manage Community"
      subtitle="Create communities, manage members, and host talent discussions"
      actions={
        <Button size="sm" variant="outline" onClick={loadCommunities} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      }
    >
      <div className="space-y-6">
        {notice && <SuccessBanner message={notice} />}
        {error && <ErrorState message={error} onRetry={loadCommunities} />}

        <Card>
          <CardHeader>
            <CardTitle>Create a New Community</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Community name (e.g. AI Design Engineers)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={3}
                  required
                />
                <Input
                  placeholder="Category (e.g. engineering, design, video)"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
                <Button type="submit" disabled={creating || !name.trim()}>
                  <Plus className="h-4 w-4" />
                  {creating ? "Creating..." : "Create Community"}
                </Button>
              </div>
              <Textarea
                rows={2}
                placeholder="Describe community goals, required skills, and collaboration rules..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </form>
          </CardContent>
        </Card>

        {loading ? (
          <LoadingState rows={3} />
        ) : communities.length === 0 ? (
          <EmptyState
            title="No communities yet"
            description="Create your first community above to invite and collaborate with freelancers."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {communities.map((c) => (
              <Card key={c.id} className="flex flex-col justify-between">
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div>
                    <CardTitle>{c.name}</CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">/{c.slug}</p>
                  </div>
                  <Badge variant="blue">{c.category}</Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-slate-600">
                    {c.description || "No description provided yet."}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Users className="h-3.5 w-3.5" /> {c.is_public ? "Public" : "Private"}
                    </span>
                    <Link href={`/agency/communities/${c.id}`}>
                      <Button size="sm" variant="outline">
                        Manage Community <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
