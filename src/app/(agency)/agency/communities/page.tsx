"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  FileText,
  Info,
  Megaphone,
  Paperclip,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from "@/components/shared/StatusState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getDemoRole, loadDemoState, saveDemoState } from "@/lib/demo/store";

interface CommunityRow {
  id: string;
  name: string;
  category: string;
  description: string;
  is_public: boolean;
  unreadCount?: number;
  memberCount?: number;
}

interface CommunityMember {
  id: string;
  name: string;
  role: string;
  email?: string;
}

interface CommunityMsg {
  id: string;
  senderName: string;
  senderRole: "agency" | "freelancer";
  content: string;
  isAnnouncement?: boolean;
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentMime?: string;
  createdAt: string;
}

export default function AgencyCommunitiesPage() {
  const [communities, setCommunities] = useState<CommunityRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Create community inline drawer
  useEffect(()=>{if(new URLSearchParams(location.search).has("create"))setShowCreate(true)},[]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("video");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  // Selected community data
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [messages, setMessages] = useState<CommunityMsg[]>([]);
  const [assessments, setAssessments] = useState<Array<{ id: string; title: string }>>([]);

  // Chat composer
  const [msgText, setMsgText] = useState("");
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<{
    name: string;
    url: string;
    mime: string;
  } | null>(null);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Right info panel
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [inviteValue, setInviteValue] = useState("");

  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCommunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const list = (ds.communities ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          description: c.description,
          is_public: c.is_public,
          unreadCount: c.unreadCount ?? 0,
          memberCount: c.members.length,
        }));
        setCommunities(list);
        setAssessments(ds.assessments.map((a) => ({ id: a.id, title: a.title })));
        if (list.length > 0 && !selectedId) {
          setSelectedId(list.find(c=>c.id===new URLSearchParams(location.search).get("id"))?.id??list[0].id);
        }
        return;
      }

      const [cRes, aRes] = await Promise.all([
        fetch("/api/communities", { credentials: "include", cache: "no-store" }),
        fetch("/api/assessments", { credentials: "include", cache: "no-store" }),
      ]);
      if (!cRes.ok) {
        const j = await cRes.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Sign in to view and manage communities.");
      }
      const cJson = await cRes.json();
      const rows: CommunityRow[] = cJson?.data ?? [];
      setCommunities(rows);
      if (rows.length > 0 && !selectedId) {
        setSelectedId(
          rows.find((row: CommunityRow) => row.id === new URLSearchParams(location.search).get("id"))?.id ??
            rows[0].id,
        );
      }
      if (aRes.ok) {
        const aJson = await aRes.json();
        setAssessments((aJson?.data ?? []).map((a: any) => ({ id: a.id, title: a.title })));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load communities.");
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  const loadSelectedDetails = useCallback(async (cid: string) => {
    if (!cid) return;
    if (getDemoRole()) {
      const ds = loadDemoState();
      const com = ds.communities?.find((c) => c.id === cid);
      if (com) {
        setEditName(com.name);
        setEditCategory(com.category);
        setEditDesc(com.description);
        setMembers(com.members);
        com.unreadCount = 0;
        saveDemoState(ds);
      }
      const msgs = (ds.communityMessages ?? []).filter((m) => m.communityId === cid);
      setMessages(msgs);
      return;
    }

    try {
      const [cRes, mRes, msgRes] = await Promise.all([
        fetch(`/api/communities/${cid}`, { credentials: "include", cache: "no-store" }),
        fetch(`/api/communities/${cid}/members`, { credentials: "include", cache: "no-store" }),
        fetch(`/api/communities/${cid}/messages`, { credentials: "include", cache: "no-store" }),
      ]);
      if (cRes.ok) {
        const c = (await cRes.json())?.data;
        if (c) {
          setEditName(c.name ?? "");
          setEditCategory(c.category ?? "general");
          setEditDesc(c.description ?? "");
        }
      }
      if (mRes.ok) {
        const mList = (await mRes.json())?.data ?? [];
        setMembers(
          mList.map((m: any) => ({
            id: m.user_id || m.id,
            name: m.users?.full_name || m.users?.email || "Member",
            role: m.role || "Member",
            email: m.users?.email,
          })),
        );
      }
      if (msgRes.ok) {
        const rawMsgs = (await msgRes.json())?.data ?? [];
        setMessages(
          rawMsgs.map((m: any) => ({
            id: m.id,
            senderName: m.users?.full_name || m.sender_name || "Member",
            senderRole: m.users?.role === "agency" ? "agency" : "freelancer",
            content: m.content,
            isAnnouncement: typeof m.content === "string" && m.content.startsWith("[ANNOUNCEMENT]"),
            createdAt: m.created_at,
            attachmentName: m.attachments?.[0]?.name,
            attachmentMime: m.attachments?.[0]?.mimeType,
            attachmentUrl: m.attachments?.[0]?.url,
          })),
        );
      }
    } catch {
      // Keep current state
    }
  }, []);

  useEffect(() => {
    loadCommunities();
  }, [loadCommunities]);

  useEffect(() => {
    if (selectedId) loadSelectedDetails(selectedId);
  }, [selectedId, loadSelectedDetails]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || creating) return;
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const created = {
          id: `demo-com-${Date.now()}`,
          name: newName.trim(),
          category: newCategory.trim() || "general",
          description: newDesc.trim() || "Agency talent community",
          is_public: true,
          unreadCount: 0,
          members: [
            {
              id: "m-admin",
              name: ds.agencyProfile.name,
              role: "Agency Admin",
              email: ds.agencyProfile.contactEmail,
            },
          ],
        };
        ds.communities = [created, ...(ds.communities ?? [])];
        saveDemoState(ds);
        setCommunities((prev) => [{ ...created, memberCount: created.members.length }, ...prev]);
        setSelectedId(created.id);
        setNewName("");
        setNewDesc("");
        setShowCreate(false);
        setNotice(`Community "${created.name}" created.`);
        return;
      }

      const res = await fetch("/api/communities", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          category: newCategory.trim() || "general",
          description: newDesc.trim(),
          isPublic: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Failed to create community.");
      const c = json.data;
      setCommunities((prev) => [c, ...prev]);
      setSelectedId(c.id);
      setNewName("");
      setNewDesc("");
      setShowCreate(false);
      setNotice(`Community "${c.name}" created.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create community.");
    } finally {
      setCreating(false);
    }
  };

  const handleAttachFile = (file: File) => {
    if (file.size > 3 * 1024 * 1024) {
      setError("Attachment must be 3 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPendingAttachment({
        name: file.name,
        url: String(reader.result || ""),
        mime: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async () => {
    if (!selectedId || (!msgText.trim() && !pendingAttachment) || sending) return;
    setSending(true);
    setError(null);
    const rawContent = isAnnouncement
      ? `[ANNOUNCEMENT] ${msgText.trim()}`
      : msgText.trim() || `Shared file: ${pendingAttachment?.name}`;

    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const newMsg = {
          id: `cm-${Date.now()}`,
          communityId: selectedId,
          senderName: ds.agencyProfile.name,
          senderRole: "agency" as const,
          content: msgText.trim() || `Shared ${pendingAttachment?.name}`,
          isAnnouncement,
          attachmentName: pendingAttachment?.name,
          attachmentUrl: pendingAttachment?.url,
          attachmentMime: pendingAttachment?.mime,
          createdAt: new Date().toISOString(),
        };
        ds.communityMessages = [...(ds.communityMessages ?? []), newMsg];
        saveDemoState(ds);
        setMessages((prev) => [...prev, newMsg]);
        setMsgText("");
        setPendingAttachment(null);
        setIsAnnouncement(false);
        return;
      }

      const res = await fetch(`/api/communities/${selectedId}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: rawContent,
          attachments: pendingAttachment
            ? [{ name: pendingAttachment.name, url: pendingAttachment.url, mimeType: pendingAttachment.mime }]
            : [],
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Failed to send message.");
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          senderName: "Agency Admin",
          senderRole: "agency",
          content: msgText.trim() || `Shared ${pendingAttachment?.name}`,
          isAnnouncement,
          attachmentName: pendingAttachment?.name,
          attachmentUrl: pendingAttachment?.url,
          attachmentMime: pendingAttachment?.mime,
          createdAt: new Date().toISOString(),
        },
      ]);
      setMsgText("");
      setPendingAttachment(null);
      setIsAnnouncement(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSavingSettings(true);
    setError(null);
    setNotice(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        ds.communities = (ds.communities ?? []).map((c) =>
          c.id === selectedId ? { ...c, name: editName, category: editCategory, description: editDesc } : c,
        );
        saveDemoState(ds);
        setCommunities((prev) =>
          prev.map((c) =>
            c.id === selectedId ? { ...c, name: editName, category: editCategory, description: editDesc } : c,
          ),
        );
        setNotice("Community settings saved.");
        return;
      }

      const res = await fetch(`/api/communities/${selectedId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          category: editCategory,
          description: editDesc,
          isPublic: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to update community settings.");
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === selectedId ? { ...c, name: editName, category: editCategory, description: editDesc } : c,
        ),
      );
      setNotice("Community settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !inviteValue.trim()) return;
    setError(null);
    setNotice(null);
    try {
      if (getDemoRole()) {
        const ds = loadDemoState();
        const newMem = {
          id: `m-${Date.now()}`,
          name: inviteValue.trim(),
          role: "Freelancer",
          email: inviteValue.includes("@")
            ? inviteValue.trim()
            : `${inviteValue.trim().toLowerCase().replace(/\s+/g, ".")}@demo.local`,
        };
        ds.communities = (ds.communities ?? []).map((c) =>
          c.id === selectedId ? { ...c, members: [...c.members, newMem] } : c,
        );
        saveDemoState(ds);
        setMembers((prev) => [...prev, newMem]);
        setInviteValue("");
        setNotice(`Added ${newMem.name} to the community.`);
        return;
      }

      const res = await fetch(`/api/communities/${selectedId}/members`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteValue.trim() }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error?.message ?? "Could not invite member.");
      }
      setInviteValue("");
      setNotice("Member invited.");
      loadSelectedDetails(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member.");
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedId) return;
    if (getDemoRole()) {
      const ds = loadDemoState();
      ds.communities = (ds.communities ?? []).map((c) =>
        c.id === selectedId ? { ...c, members: c.members.filter((m) => m.id !== memberId) } : c,
      );
      saveDemoState(ds);
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      return;
    }
    const removed = await fetch(`/api/communities/${selectedId}/members?userId=${memberId}`, {
      method: "DELETE",
      credentials: "include",
    }).catch(() => null);
    if (!removed?.ok) {
      setError("Could not remove this member.");
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  useEffect(() => {
    if (!selectedId || getDemoRole()) return;
    let active = true;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const res = await fetch("/api/communities/" + selectedId + "/messages", { cache: "no-store" }).catch(
        () => null,
      );
      if (!res?.ok) return;
      const json = await res.json();
      if (active)
        setMessages(
          json.data.map((m: any) => ({
            id: m.id,
            content: m.content,
            senderName: m.users?.full_name,
            senderRole: m.users?.role,
            createdAt: m.created_at,
            isAnnouncement: m.users?.role === "agency" && m.content.startsWith("[ANNOUNCEMENT]"),
            attachmentUrl: m.attachments?.[0]?.url,
            attachmentName: m.attachments?.[0]?.name,
            attachmentMime: m.attachments?.[0]?.mimeType,
          })),
        );
    }, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [selectedId]);
  const pinned = messages
    .slice()
    .reverse()
    .find((m) => m.isAnnouncement);
  const selectedCommunity = communities.find((c) => c.id === selectedId) ?? null;
  const filteredCommunities = communities.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <AppShell
      role="agency"
      title="Communities"
      subtitle="WhatsApp-style talent groups for messaging, announcements, file sharing, and skill assessments"
      actions={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadCommunities} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button size="sm" onClick={() => setShowCreate((v) => !v)}>
            <Plus className="h-3.5 w-3.5" /> New Community
          </Button>
        </div>
      }
    >
      {loading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-4">
          {notice && <SuccessBanner message={notice} />}
          {error && <ErrorState message={error} onRetry={loadCommunities} />}

          {showCreate && (
            <form
              onSubmit={handleCreateCommunity}
              className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-4 grid gap-3 sm:grid-cols-4 items-end"
            >
              <div>
                <label className="text-[11px] font-semibold uppercase text-slate-400">Community Name</label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Short-Form Video Editors"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase text-slate-400">Category</label>
                <Input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="video / design / engineering"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase text-slate-400">Description</label>
                <Input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Purpose and skills..."
                  className="mt-1"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={creating}>
                  {creating ? "Creating..." : "Create Group"}
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {/* 3-Pane WhatsApp-Group Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-700/50 bg-slate-900/50 overflow-hidden community-room min-h-[600px]">
            {/* LEFT: Community List */}
            <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-700/50 flex flex-col bg-slate-950/40">
              <div className="p-3 border-b border-slate-800/70">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search communities..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
                {filteredCommunities.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">No communities found.</p>
                ) : (
                  filteredCommunities.map((c) => {
                    const active = c.id === selectedId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedId(c.id)}
                        className={`w-full text-left px-3.5 py-3 transition-colors flex items-start justify-between gap-2 ${
                          active ? "bg-indigo-600/20 border-l-2 border-cyan-400" : "hover:bg-slate-800/40"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {c.memberCount ?? members.length} members • {c.category}
                          </p>
                        </div>
                        {(c.unreadCount ?? 0) > 0 && (
                          <span className="shrink-0 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                            {c.unreadCount}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* CENTER: Group Chat */}
            <div className={`${showInfoPanel ? "lg:col-span-6" : "lg:col-span-9"} flex flex-col bg-slate-950/20`}>
              {!selectedCommunity ? (
                <div className="flex-1 flex items-center justify-center p-8">
                  <EmptyState
                    title="Select or create a community"
                    description="Choose a talent group on the left to message members, post announcements, share files, or publish skill assessments."
                  />
                </div>
              ) : (
                <>
                  {/* Chat Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-slate-800/70 px-4 py-3 bg-slate-900/60">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{selectedCommunity.name}</h3>
                      <p className="text-[11px] text-slate-400 truncate">
                        {members.length} members • {selectedCommunity.description || "Talent group"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant={isAnnouncement ? "primary" : "outline"}
                        onClick={() => setIsAnnouncement((v) => !v)}
                        title="Send as Admin Announcement"
                      >
                        <Megaphone className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Announce</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowInfoPanel((v) => !v)}
                        title="Toggle Community Info"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Message Stream */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[430px]">
                    {pinned && (
                      <div className="sticky top-0 z-10 p-3 mb-3 rounded-xl bg-violet-100 text-violet-950 text-sm">
                        <strong>Latest announcement · </strong>
                        {pinned.content.replace(/^\[ANNOUNCEMENT\]\s*/, "")}
                      </div>
                    )}
                    {messages.length === 0 ? (
                      <p className="text-center text-xs text-slate-500 py-10">
                        No messages yet. Start the conversation or post an announcement below.
                      </p>
                    ) : (
                      messages.map((m) => {
                        const isAgency = m.senderRole === "agency";
                        return (
                          <div key={m.id} className={`flex flex-col ${isAgency ? "items-end" : "items-start"}`}>
                            <div
                              className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm ${
                                m.isAnnouncement
                                  ? "border border-amber-400/50 bg-amber-50 text-amber-950"
                                  : isAgency
                                    ? "bg-violet-100 text-violet-950"
                                    : "bg-stone-50 text-stone-900"
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-[11px] opacity-90">{m.senderName}</span>
                                {m.isAnnouncement && <Badge variant="warning">Announcement</Badge>}
                              </div>
                              <p className="whitespace-pre-wrap leading-relaxed">
                                {m.content.replace(/^\[ANNOUNCEMENT\]\s*/, "")}
                              </p>
                              {m.attachmentUrl && (
                                <div className="mt-2">
                                  {m.attachmentMime?.startsWith("image/") ? (
                                    <img
                                      src={m.attachmentUrl}
                                      alt={m.attachmentName || "Shared image"}
                                      className="max-h-44 rounded-lg border border-white/10 object-cover"
                                    />
                                  ) : (
                                    <a
                                      href={m.attachmentUrl}
                                      download={m.attachmentName}
                                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/50 px-2.5 py-1.5 text-[11px] text-cyan-300 hover:underline"
                                    >
                                      <FileText className="h-3.5 w-3.5" />
                                      {m.attachmentName || "Download file"}
                                    </a>
                                  )}
                                </div>
                              )}
                              <p className="mt-1 text-[10px] opacity-60 text-right">
                                {new Date(m.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Composer */}
                  <div className="border-t border-slate-800/70 p-3 bg-slate-900/60 space-y-2">
                    {pendingAttachment && (
                      <div className="flex items-center justify-between rounded-lg bg-slate-800/70 px-3 py-1.5 text-xs text-slate-200">
                        <span className="truncate">Attached: {pendingAttachment.name}</span>
                        <button
                          type="button"
                          onClick={() => setPendingAttachment(null)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="flex items-end gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleAttachFile(f);
                          e.target.value = "";
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        title="Share image or document"
                      >
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Textarea
                        rows={1}
                        value={msgText}
                        onChange={(e) => setMsgText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder={
                          isAnnouncement
                            ? "Write an admin announcement (Enter to send)..."
                            : "Type a message to the group (Enter to send, Shift+Enter for new line)..."
                        }
                        className="min-h-[38px] max-h-28 resize-none text-xs"
                      />
                      <Button size="sm" onClick={handleSendMessage} disabled={sending}>
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* RIGHT: Collapsible Info, Members, Assessments & Settings */}
            {showInfoPanel && selectedCommunity && (
              <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-700/50 bg-slate-950/40 p-4 space-y-5 overflow-y-auto max-h-[600px]">
                {/* Group Info & Settings */}
                <form onSubmit={handleSaveSettings} className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Community Settings
                  </p>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Community name"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    placeholder="Category"
                    className="h-8 text-xs"
                  />
                  <Textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description"
                    className="text-xs min-h-[56px]"
                  />
                  <Button type="submit" size="sm" variant="outline" className="w-full" disabled={savingSettings}>
                    <Save className="h-3.5 w-3.5" /> {savingSettings ? "Saving..." : "Save Settings"}
                  </Button>
                </form>

                {/* Members */}
                <div className="space-y-2.5 border-t border-slate-800 pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> Members ({members.length})
                    </p>
                  </div>
                  <form onSubmit={handleInviteMember} className="flex gap-1.5">
                    <Input
                      value={inviteValue}
                      onChange={(e) => setInviteValue(e.target.value)}
                      placeholder="Registered email"
                      className="h-8 text-xs"
                    />
                    <Button type="submit" size="sm">
                      <UserPlus className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-lg bg-slate-900/70 px-2.5 py-1.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-slate-200 truncate">{m.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{m.role}</p>
                        </div>
                        {!m.role.toLowerCase().includes("admin") && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(m.id)}
                            title="Remove member"
                            className="text-slate-400 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Published Assessments */}
                <div className="space-y-2.5 border-t border-slate-800 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5" /> Community Assessments
                  </p>
                  {assessments.length === 0 ? (
                    <p className="text-[11px] text-slate-500">No assessments published yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {assessments.slice(0, 3).map((a) => (
                        <Link
                          key={a.id}
                          href="/agency/assessments"
                          className="block rounded-lg bg-slate-900/70 px-2.5 py-2 text-xs text-slate-200 hover:bg-slate-800"
                        >
                          {a.title}
                        </Link>
                      ))}
                    </div>
                  )}
                  <Link href="/agency/assessments" className="block">
                    <Button size="sm" variant="outline" className="w-full">
                      <Award className="h-3.5 w-3.5" /> Publish / Review Assessments
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
