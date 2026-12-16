"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, Save, Send, Trash2, UserPlus, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export default function ManageCommunityDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const communityId = params?.id || "";

  const [community, setCommunity] = useState<any | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const [inviteEmail, setInviteEmail] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    setError(null);
    try {
      const [cRes, mRes, msgRes] = await Promise.all([
        fetch(`/api/communities/${communityId}`, { credentials: "include", cache: "no-store" }),
        fetch(`/api/communities/${communityId}/members`, { credentials: "include", cache: "no-store" }),
        fetch(`/api/communities/${communityId}/messages`, { credentials: "include", cache: "no-store" }),
      ]);
      if (!cRes.ok) {
        const j = await cRes.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Community not found.");
      }
      const cJson = await cRes.json();
      const c = cJson.data;
      setCommunity(c);
      setName(c.name ?? "");
      setCategory(c.category ?? "general");
      setDescription(c.description ?? "");
      setIsPublic(Boolean(c.is_public));

      if (mRes.ok) setMembers((await mRes.json())?.data ?? []);
      if (msgRes.ok) setMessages((await msgRes.json())?.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load community.");
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/communities/${communityId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, description, isPublic }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Could not update community.");
      setCommunity((prev: any) => ({ ...prev, ...json.data }));
      setNotice("Community details saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/communities/${communityId}/members`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Could not add member.");
      setInviteEmail("");
      setNotice("Member added to community.");
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member.");
    }
  };

  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setError(null);
    const res = await fetch(`/api/communities/${communityId}/messages`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newMessage.trim() }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error?.message ?? "Could not post discussion message.");
      return;
    }
    setNewMessage("");
    loadAll();
  };

  const handleDeleteCommunity = async () => {
    const res = await fetch(`/api/communities/${communityId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error?.message ?? "Could not delete community.");
      return;
    }
    router.push("/agency/communities");
  };

  return (
    <AppShell
      role="agency"
      title={community?.name ?? "Manage Community"}
      subtitle={community ? `${community.category} • ${members.length} members` : "Community settings, members & discussions"}
      actions={
        <div className="flex items-center gap-2">
          <Link href="/agency/communities">
            <Button size="sm" variant="outline">
              <ArrowLeft className="h-3.5 w-3.5" /> All Communities
            </Button>
          </Link>
          <Button size="sm" variant="outline" onClick={loadAll} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      }
    >
      {error && <ErrorState message={error} onRetry={loadAll} />}
      {notice && <SuccessBanner message={notice} />}

      {loading ? (
        <LoadingState rows={3} />
      ) : !community ? null : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Edit Community Details */}
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Community Settings</CardTitle>
              <Badge variant={isPublic ? "success" : "default"}>
                {isPublic ? "Public" : "Private"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleSaveDetails} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-700">Name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Category</label>
                  <Input value={category} onChange={(e) => setCategory(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Description</label>
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  Visible in public community directory
                </label>
                <Button type="submit" size="sm" disabled={saving}>
                  <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Changes"}
                </Button>
              </form>

              <div className="border-t border-slate-200 pt-4">
                {!confirmDelete ? (
                  <Button size="sm" variant="outline" onClick={() => setConfirmDelete(true)}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-600" /> Delete Community
                  </Button>
                ) : (
                  <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs">
                    <p className="font-semibold text-rose-800">Confirm permanent deletion?</p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setConfirmDelete(false)}>
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        className="bg-rose-600 hover:bg-rose-700 text-white"
                        onClick={handleDeleteCommunity}
                      >
                        Yes, Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Members & Discussions */}
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4" /> Members ({members.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <form onSubmit={handleAddMember} className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Add registered user by email..."
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                  <Button type="submit" size="sm">
                    <UserPlus className="h-3.5 w-3.5" /> Add
                  </Button>
                </form>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">
                          {m.users?.full_name || m.users?.email}
                        </span>
                        <span className="text-slate-500 ml-2">{m.users?.email}</span>
                      </div>
                      <Badge variant="blue">{m.member_role}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Community Discussions</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="h-52 overflow-y-auto space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">
                      No discussion posts yet. Start the conversation below!
                    </p>
                  ) : (
                    messages.map((msg) => (
                      <div key={msg.id} className="rounded-lg bg-white p-2.5 border border-slate-100">
                        <span className="font-semibold text-slate-900 text-xs">
                          {msg.users?.full_name || "Member"}:
                        </span>{" "}
                        <span className="text-slate-700 text-xs">{msg.content}</span>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handlePostMessage} className="flex gap-2">
                  <Input
                    placeholder="Post an announcement or discussion..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
