"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import { useAppMode } from "@/providers/AppProviders";
import {
  KNOWLEDGE_ATTACHMENT_MAX_BYTES,
  KNOWLEDGE_FILENAME_REGEX,
} from "@/lib/validation/schemas";
import type { BillieTask } from "@/types/kws";
import { ConnectedTaskCard } from "./ConnectedTaskCard";
import { connectedRequest, displayThread, streamTurn, threadPath, type ThreadSummary, type Turn } from "./connected-chat";

export type AiSection = "chat" | "voice" | "performance";

export function AiEmployeeWorkspace({
  initialSection = "chat",
  initialThreadId,
  openVoiceModal = false,
}: {
  initialSection?: AiSection;
  initialThreadId?: string;
  openVoiceModal?: boolean;
}) {
  const appMode = useAppMode();
  const connected = appMode === "connected";
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const threads = useDemoStore((s) => s.threads);
  const activeThreadId = useDemoStore((s) => s.activeThreadId);
  const setActiveThreadId = useDemoStore((s) => s.setActiveThreadId);
  const createThread = useDemoStore((s) => s.createThread);
  const renameThread = useDemoStore((s) => s.renameThread);
  const archiveThread = useDemoStore((s) => s.archiveThread);
  const deleteThread = useDemoStore((s) => s.deleteThread);
  const sendDemoBillieMessage = useDemoStore((s) => s.sendDemoBillieMessage);
  const decideDemoTask = useDemoStore((s) => s.decideDemoTask);

  const [section, setSection] = useState<AiSection>(initialSection);
  const [selectedId, setSelectedId] = useState<string | "empty">(
    initialThreadId ?? (connected ? "empty" : activeThreadId ?? "thread-discovery"),
  );
  const [historyCollapsed, setHistoryCollapsed] = useState(false);
  const [contextPanelOpen, setContextPanelOpen] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(openVoiceModal);
  const [showArchived, setShowArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [composerText, setComposerText] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [delta, setDelta] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const currentSend = useRef<AbortController | null>(null);
  const retry = useRef<{ id: string; input: string; key: string } | null>(null);
  useEffect(() => () => currentSend.current?.abort(), []);

  const search = searchQuery.trim().slice(0, 80);
  const recent = useQuery({
    queryKey: ["billie", "threads", search, showArchived], enabled: connected && section === "chat",
    queryFn: async ({ signal }) => {
      const response = search || showArchived
        ? await connectedRequest<{ conversations: ThreadSummary[] }>(threadPath + "/search", "POST", { query: search, archived: showArchived }, signal)
        : await connectedRequest<{ conversations: ThreadSummary[] }>(threadPath, "GET", undefined, signal);
      return response.conversations.map(thread => displayThread(thread));
    },
  });
  const history = useQuery({
    queryKey: ["billie", "history", selectedId], enabled: connected && section === "chat" && selectedId !== "empty",
    queryFn: async ({ signal }) => {
      const response = await connectedRequest<{ data: ThreadSummary & { tasks: BillieTask[] } }>(
        `${threadPath}/${encodeURIComponent(selectedId)}`, "GET", undefined, signal);
      return displayThread(response.data, response.data.tasks);
    },
  });
  async function refreshThread(id: string) {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["billie", "threads"] }),
      queryClient.invalidateQueries({ queryKey: ["billie", "history", id] }),
    ]);
  }

  function showError(title: string, error: unknown) {
    pushToast({ title, description: error instanceof Error ? error.message : "Try again.", tone: "error" });
  }

  // Attachment preview state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingAttachment, setPendingAttachment] = useState<{
    filename: string;
    format: "txt" | "docx" | "pdf" | "csv";
    extractedText: string;
    contentBase64?: string;
  } | null>(null);

  // Voice simulation state
  const [voiceScenario, setVoiceScenario] = useState<
    "pricing" | "services" | "demo"
  >("pricing");
  const [voiceTranscript, setVoiceTranscript] = useState<
    { role: string; text: string }[]
  >([]);
  const [voiceRunning, setVoiceRunning] = useState(false);
  const [voiceSelection, setVoiceSelection] = useState(
    "Billie — Warm Malaysian English",
  );
  const [voiceLanguages, setVoiceLanguages] = useState(
    "English, Bahasa Melayu",
  );
  const [autoHandoff, setAutoHandoff] = useState(true);

  const visibleThreads = useMemo(() => {
    if (connected) return recent.data ?? [];
    const q = searchQuery.trim().toLowerCase();
    return threads.filter(
      (t) =>
        t.archived === showArchived &&
        (!q ||
          t.title.toLowerCase().includes(q) ||
          t.tasks.some((tk) => tk.message.toLowerCase().includes(q))),
    );
  }, [connected, recent.data, threads, showArchived, searchQuery]);

  const activeThread =
    selectedId === "empty"
      ? null
      : connected ? history.data ?? null : threads.find((t) => t.id === selectedId) ?? null;

  const handleSelectThread = (id: string | "empty") => {
    if (currentSend.current || reviewing) return;
    setSection("chat");
    setSelectedId(id);
    if (connected) {
      window.history.replaceState(null, "", id === "empty" ? "/ai-employee" : `/ai-employee/chat/${encodeURIComponent(id)}`);
    } else if (id !== "empty") setActiveThreadId(id);
  };

  const handleNewChat = () => {
    if (currentSend.current || reviewing) return;
    if (appMode === "demo") {
      const t = createThread("New conversation");
      setSelectedId("empty");
      setActiveThreadId(t.id);
      setSection("chat");
      return;
    }
    setComposerText("");
    setPendingAttachment(null);
    handleSelectThread("empty");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "csv") {
      if (file.size > 12000) {
        pushToast({
          title: "CSV exceeds 12,000 byte limit",
          description: "Upload a smaller UTF-8 CSV (up to 25 data rows).",
          tone: "error",
        });
        return;
      }
      const text = await file.text();
      setPendingAttachment({
        filename: file.name,
        format: "csv",
        extractedText: text,
      });
      if (!composerText.trim()) setComposerText("Import this CSV");
      return;
    }

    if (!KNOWLEDGE_FILENAME_REGEX.test(file.name)) {
      pushToast({
        title: "Unsupported filename or format",
        description:
          "Allowed: letters, digits, spaces, underscores, hyphens ending in .txt, .docx, or .pdf.",
        tone: "error",
      });
      return;
    }

    if (file.size > KNOWLEDGE_ATTACHMENT_MAX_BYTES) {
      pushToast({
        title: "File exceeds 30 KiB limit",
        description:
          "KWS backend limits TXT, DOCX, and text-based PDF uploads to 30 KiB.",
        tone: "error",
      });
      return;
    }

    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i] ?? 0);
    }
    const contentBase64 = btoa(binary);
    const previewText =
      ext === "txt"
        ? await file.text()
        : `[${ext?.toUpperCase()} document staged: ${file.name} (${file.size} bytes) — server extracts embedded text on submission.]`;

    setPendingAttachment({
      filename: file.name,
      format: (ext as "txt" | "docx" | "pdf") ?? "txt",
      extractedText: previewText.slice(0, 8000),
      contentBase64,
    });
    if (!composerText.trim()) {
      setComposerText(`Teach Billie from this file: ${file.name.replace(/\.[^.]+$/, "")}`);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (currentSend.current || activeThread?.archived || (connected && selectedId !== "empty" && !activeThread)) return;
    const text = composerText.trim();
    if (!text && !pendingAttachment) return;

    const msgText =
      text ||
      (pendingAttachment?.format === "csv"
        ? "Import this CSV"
        : `Teach Billie from this file: ${pendingAttachment?.filename}`);

    if (appMode === "demo") {
      const target =
        activeThread ?? createThread(msgText.slice(0, 42));
      sendDemoBillieMessage(
        target.id,
        msgText,
        pendingAttachment
          ? {
              filename: pendingAttachment.filename,
              format: pendingAttachment.format,
              extractedText: pendingAttachment.extractedText,
            }
          : undefined,
      );
      setSelectedId(target.id);
      setActiveThreadId(target.id);
      setComposerText("");
      setPendingAttachment(null);
      return;
    }

    const controller = new AbortController();
    currentSend.current = controller;
    setSending(true);
    let threadId = activeThread?.id;
    try {
      if (!threadId) {
        const { conversation } = await connectedRequest<{ conversation: ThreadSummary }>(
          threadPath, "POST", { title: msgText.slice(0, 42) }, controller.signal);
        threadId = conversation.id;
        queryClient.setQueryData(["billie", "history", threadId], displayThread(conversation));
        setSelectedId(threadId);
        window.history.replaceState(null, "", `/ai-employee/chat/${encodeURIComponent(threadId)}`);
      }
      const attachment: Turn["attachment"] = pendingAttachment?.format === "csv"
        ? { filename: pendingAttachment.filename, text: pendingAttachment.extractedText }
        : pendingAttachment?.contentBase64
          ? { filename: pendingAttachment.filename, contentBase64: pendingAttachment.contentBase64 }
          : undefined;
      const input = JSON.stringify({ message: msgText, attachment });
      const prior = retry.current;
      const key = prior?.id === threadId && prior.input === input ? prior.key : crypto.randomUUID();
      retry.current = { id: threadId, input, key };
      const task = await streamTurn(threadId, { key, message: msgText, attachment },
        text => setDelta(current => current + text), controller.signal);
      queryClient.setQueryData<ReturnType<typeof displayThread>>(["billie", "history", threadId], current => current && ({
        ...current, tasks: [...current.tasks.filter(item => item.id !== task.id), task].sort((a, b) => a.sequence - b.sequence),
      }));
      retry.current = null;
      setComposerText("");
      setPendingAttachment(null);
    } catch (error) {
      if (!controller.signal.aborted) showError("Billie command error", error);
    } finally {
      setDelta("");
      if (threadId) await refreshThread(threadId);
      currentSend.current = null;
      setSending(false);
    }
  };

  const handleTaskDecision = async (
    task: BillieTask,
    decision: "approve" | "reject",
  ) => {
    if (task.status !== "awaiting_approval") return;
    if (appMode === "demo") {
      decideDemoTask(task.id, decision);
      pushToast({
        title:
          decision === "approve"
            ? "Approved & recorded"
            : "Proposal rejected",
        description:
          decision === "approve"
            ? "Billie updated workspace state from your explicit approval."
            : "No changes were saved.",
        tone: decision === "approve" ? "success" : "info",
      });
      return;
    }
    if (reviewing || sending || activeThread?.archived || !["propose_memory", "propose_knowledge"].includes(task.card.tool)) return;
    setReviewing(true);
    try {
      await connectedRequest<{ task: BillieTask }>(`/api/kws/billie/tasks/${encodeURIComponent(task.id)}/decision`, "POST", { decision });
    } catch (error) {
      showError("Review could not be saved", error);
    } finally {
      await refreshThread(task.conversationId);
      setReviewing(false);
    }
  };

  async function updateThread(id: string, change: { title?: string; archived?: boolean } | "delete") {
    if (!connected) {
      if (change === "delete") deleteThread(id);
      else if (change.title) renameThread(id, change.title);
      else if (change.archived !== undefined) archiveThread(id, change.archived);
      return true;
    }
    if (sending || reviewing) return false;
    try {
      await connectedRequest(`${threadPath}/${encodeURIComponent(id)}`, change === "delete" ? "DELETE" : "PATCH",
        change === "delete" ? undefined : change);
      if (change === "delete" && selectedId === id) handleSelectThread("empty");
      await refreshThread(id);
      return true;
    } catch (error) {
      showError("Conversation could not be updated", error);
      return false;
    }
  }

  const handleStartVoiceTest = async () => {
    setVoiceRunning(true);
    try {
      const res = await fetch("/api/kws/voice/simulations/inbound", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: voiceScenario,
          key: crypto.randomUUID(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        pushToast({
          title: "Voice test unavailable",
          description: data?.error?.message ?? "Simulation failed.",
          tone: "error",
        });
        return;
      }
      const msgs = data?.simulation?.messages ?? [];
      setVoiceTranscript(msgs);
      pushToast({
        title: "Sandbox voice test completed",
        description: "Browser simulation ran safely with no external calls.",
        tone: "success",
      });
    } finally {
      setVoiceRunning(false);
    }
  };

  const mobileHeader = (
    <header className="h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-md flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => setMobileHistoryOpen(true)}
          aria-label="Open chat history"
          className="w-10 h-10 rounded-button bg-surface-card border border-border flex items-center justify-center text-primary-text"
        >
          <MaterialIcon name="menu" className="text-[20px]" />
        </button>
        <div className="flex items-center gap-2">
          <img
            src="/images/billie-avatar.svg"
            alt="Billie"
            className="w-8 h-8 rounded-full object-cover border border-primary-container"
          />
          <div>
            <h1 className="font-headline text-title-md text-primary-text leading-tight">
              Billie
            </h1>
            <p className="font-body text-label-sm text-muted-text">
              {connected ? "AI Consultant" : "AI Consultant • Available"}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <Link
          href="/ai-employee/knowledge"
          aria-label="Knowledge and Memory"
          className="w-10 h-10 rounded-button bg-surface-card border border-border flex items-center justify-center text-muted-text"
        >
          <MaterialIcon name="psychology" className="text-[20px]" />
        </Link>
        <button
          type="button"
          onClick={handleNewChat}
          aria-label="New conversation"
          className="w-10 h-10 rounded-button bg-primary text-on-primary flex items-center justify-center"
        >
          <MaterialIcon name="edit_square" className="text-[20px]" />
        </button>
      </div>
    </header>
  );

  const groupedThreads = {
    Pinned: visibleThreads.filter((t) => t.pinned),
    Today: visibleThreads.filter((t) => !t.pinned && t.groupLabel === "Today"),
    Yesterday: visibleThreads.filter(
      (t) => !t.pinned && t.groupLabel === "Yesterday",
    ),
    Earlier: visibleThreads.filter((t) => !t.pinned && t.groupLabel === "Earlier"),
  };
  const composerDisabled = sending || Boolean(activeThread?.archived) ||
    (connected && selectedId !== "empty" && !activeThread);

  return (
    <WorkspaceShell
      activeNav="ai-employee"
      breadcrumbs={[
        { label: "KWS Flow", href: "/today" },
        { label: "AI Employee — Billie" },
      ]}
      mobileHeader={mobileHeader}
      hideFloatingAskBillie
    >
      {/* Secondary AI Employee Sub-Navigation (Desktop) */}
      <div className="hidden lg:flex bg-surface-card/70 border-b border-border px-gutter-xl py-2.5 items-center justify-between gap-gutter-md">
        <nav
          aria-label="AI Employee sections"
          className="flex items-center gap-1 bg-surface-subtle p-1 rounded-card border border-border"
        >
          <button
            type="button"
            onClick={() => setSection("chat")}
            className={
              section === "chat"
                ? "px-4 py-1.5 rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"
                : "px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
            }
          >
            <MaterialIcon name="chat" className="text-[16px]" />
            <span>Chat</span>
          </button>
          <Link
            href="/ai-employee/knowledge"
            className="px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
          >
            <MaterialIcon name="psychology" className="text-[16px]" />
            <span>Knowledge &amp; Memory</span>
          </Link>
          <button
            type="button"
            onClick={() => setSection("voice")}
            className={
              section === "voice"
                ? "px-4 py-1.5 rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"
                : "px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
            }
          >
            <MaterialIcon name="record_voice_over" className="text-[16px]" />
            <span>Voice &amp; Behaviour</span>
          </button>
          <button
            type="button"
            onClick={() => setSection("performance")}
            className={
              section === "performance"
                ? "px-4 py-1.5 rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"
                : "px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
            }
          >
            <MaterialIcon name="insights" className="text-[16px]" />
            <span>Performance</span>
            {!connected ? <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
              3
            </span> : null}
          </button>
        </nav>

        <div className="flex items-center gap-gutter-sm">
          {!connected ? <button
            type="button"
            onClick={() => setContextPanelOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-button bg-surface-card border border-border text-primary-text hover:border-primary font-label text-label-md"
          >
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span>Active Tasks (2)</span>
          </button> : null}
          <button
            type="button"
            onClick={() => setVoiceModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[36px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-md shadow-sm"
          >
            <MaterialIcon name="mic" className="text-[16px]" />
            <span>Test Voice</span>
          </button>
        </div>
      </div>

      {/* SECTION: CHAT WORKSPACE */}
      {section === "chat" ? (
        <div className="flex-1 flex min-w-0 pb-16 lg:pb-0">
          {/* Desktop Collapsible Conversation History Panel */}
          {!historyCollapsed ? (
            <aside
              aria-label="Conversation history"
              className="hidden lg:flex w-[272px] shrink-0 bg-surface-card/85 border-r border-border flex-col justify-between p-gutter-md gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleNewChat}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md hover:bg-deep-blue transition-colors duration-state-change"
                  >
                    <MaterialIcon name="add" className="text-[18px]" />
                    <span>New conversation</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryCollapsed(true)}
                    aria-label="Collapse conversation history"
                    className="w-10 h-10 rounded-button border border-border bg-surface-subtle text-muted-text hover:text-primary-text flex items-center justify-center"
                  >
                    <MaterialIcon
                      name="left_panel_close"
                      className="text-[18px]"
                    />
                  </button>
                </div>

                <div className="relative flex items-center">
                  <MaterialIcon
                    name="search"
                    className="text-[16px] text-muted-text absolute left-3 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full min-h-[36px] pl-8 pr-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text placeholder:text-muted-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-gutter-md pt-1">
                  {connected && recent.isError ? <p role="alert" className="font-body text-body-sm text-muted-text">{recent.error.message}</p> : null}
                  {(["Pinned", "Today", "Yesterday", "Earlier"] as const).map((group) => {
                    const list = groupedThreads[group];
                    if (list.length === 0) return null;
                    return (
                      <div key={group} className="flex flex-col gap-1">
                        <span className="px-2 font-label text-label-sm text-muted-text uppercase tracking-wider">
                          {group}
                        </span>
                        {list.map((t) => {
                          const isActive = t.id === selectedId;
                          return (
                            <div key={t.id} className="group flex items-center gap-1">
                              {renamingId === t.id ? (
                                <form
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    if (await updateThread(t.id, { title: renameValue.trim() || t.title })) setRenamingId(null);
                                  }}
                                  className="flex-1 flex gap-1"
                                >
                                  <input
                                    type="text"
                                    value={renameValue}
                                    onChange={(e) =>
                                      setRenameValue(e.target.value)
                                    }
                                    className="flex-1 min-h-[32px] px-2 rounded-sm border border-primary text-body-sm"
                                    autoFocus
                                  />
                                </form>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleSelectThread(t.id)}
                                  className={
                                    isActive
                                      ? "flex-1 min-w-0 text-left px-3 py-2 rounded-button bg-primary-soft text-primary font-label text-label-md flex items-center justify-between gap-2"
                                      : "flex-1 min-w-0 text-left px-3 py-2 rounded-button text-primary-text hover:bg-surface-subtle font-body text-body-sm flex items-center justify-between gap-2"
                                  }
                                >
                                  <span className="truncate">{t.title}</span>
                                  {t.pinned ? (
                                    <MaterialIcon
                                      name="push_pin"
                                      className="text-[14px] shrink-0"
                                    />
                                  ) : t.hasPendingApproval ? (
                                    <span
                                      className="w-2 h-2 rounded-full bg-warning shrink-0"
                                      title="Awaiting approval"
                                    />
                                  ) : null}
                                </button>
                              )}
                              <div className="hidden group-hover:flex items-center">
                                <button
                                  type="button"
                                  aria-label={`Rename ${t.title}`}
                                  onClick={() => {
                                    setRenamingId(t.id);
                                    setRenameValue(t.title);
                                  }}
                                  className="p-1 text-muted-text hover:text-primary"
                                >
                                  <MaterialIcon name="edit" className="text-[14px]" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${t.title}`}
                                  onClick={() => setDeleteConfirmId(t.id)}
                                  className="p-1 text-muted-text hover:text-error"
                                >
                                  <MaterialIcon name="delete" className="text-[14px]" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-gutter-sm border-t border-border flex items-center justify-between text-body-sm text-muted-text">
                <span className="font-body text-body-sm text-muted-text">
                  {showArchived ? "Archived Chats" : "Shared Billie History"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowArchived((v) => !v)}
                  title={
                    showArchived ? "Show active chats" : "Manage archived chats"
                  }
                  aria-label="Toggle archived chats"
                  className="text-muted-text hover:text-primary-text"
                >
                  <MaterialIcon name="inventory_2" className="text-[18px]" />
                </button>
              </div>
            </aside>
          ) : null}

          {/* Central Conversational Workspace */}
          <section className="flex-1 min-w-0 flex flex-col justify-between p-gutter-md lg:p-gutter-lg gap-gutter-md max-w-[920px] w-full mx-auto">
            {/* Desktop Chat Header */}
            <div className="hidden lg:flex bg-surface-card border border-border rounded-card-lg px-gutter-md py-3 shadow-sm items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                {historyCollapsed ? (
                  <button
                    type="button"
                    onClick={() => setHistoryCollapsed(false)}
                    aria-label="Show conversation history"
                    className="w-9 h-9 rounded-button border border-border bg-surface-subtle text-muted-text hover:text-primary-text flex items-center justify-center"
                  >
                    <MaterialIcon
                      name="left_panel_open"
                      className="text-[18px]"
                    />
                  </button>
                ) : null}
                <div className="relative shrink-0">
                  <img
                    src="/images/billie-avatar.svg"
                    alt="Billie"
                    className="w-11 h-11 rounded-full object-cover border-2 border-primary-container"
                  />
                  <span
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success ring-2 ring-surface-card"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-headline text-title-lg text-primary-text">
                      Billie
                    </h1>
                    {!connected ? <StatusBadge label="Available" tone="success" size="sm" /> : null}
                  </div>
                  <p className="font-body text-body-sm text-muted-text">
                    AI Business Solution Consultant • English &amp; Bahasa Melayu
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm">
                {!connected ? <StatusBadge
                  label="KL Aesthetic Campaign Running"
                  tone="primary"
                  size="sm"
                /> : null}
                {activeThread ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateThread(activeThread.id, { archived: !activeThread.archived })
                    }
                    aria-label={
                      activeThread.archived ? "Restore chat" : "Archive chat"
                    }
                    className="w-9 h-9 rounded-button border border-border bg-surface-subtle text-muted-text hover:text-primary-text flex items-center justify-center"
                  >
                    <MaterialIcon name="archive" className="text-[18px]" />
                  </button>
                ) : null}
                {!connected ? <button
                  type="button"
                  onClick={() => setContextPanelOpen((v) => !v)}
                  aria-label="Toggle task and prospect context"
                  className="w-9 h-9 rounded-button border border-border bg-surface-subtle text-muted-text hover:text-primary-text flex items-center justify-center"
                >
                  <MaterialIcon name="dock_to_left" className="text-[18px]" />
                </button> : null}
              </div>
            </div>

            {/* Thread Empty State vs Active Thread Tasks */}
            {connected && selectedId !== "empty" && !activeThread ? (
              <p role={history.isError ? "alert" : "status"} className="font-body text-body-md text-primary-text">
                {history.error?.message ?? "Loading conversation…"}
              </p>
            ) : !activeThread || activeThread.tasks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-8 gap-gutter-lg text-center">
                <img
                  src="/images/billie-avatar.svg"
                  alt="Billie"
                  className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-cover border-2 border-primary-container shadow-sm"
                />
                <div className="max-w-xl flex flex-col gap-2">
                  <h2 className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text text-balance">
                    Good morning, Mahin. What would you like me to work on today?
                  </h2>
                  <p className="font-body text-body-md text-muted-text text-pretty">
                    Ask me to discover Malaysian SMEs, research businesses,
                    launch an authorized calling campaign, review calls, or
                    remember new KWS knowledge.
                  </p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-sm max-w-2xl w-full">
                  {(connected ? [
                    { icon: "psychology_alt", label: "Teach Billie", command: "Teach Billie ", thread: "" },
                    { icon: "chat", label: "Save a preference", command: "Remember ", thread: "" },
                  ] : [
                    {
                      icon: "travel_explore",
                      label: "Find new businesses.",
                      thread: "thread-discovery",
                    },
                    {
                      icon: "fact_check",
                      label: "Research potential clients.",
                      thread: "thread-discovery",
                    },
                    {
                      icon: "campaign",
                      label: "Start a calling campaign.",
                      thread: "thread-campaign",
                    },
                    {
                      icon: "thumb_up",
                      label: "Review interested prospects.",
                      thread: "thread-call-analysis",
                    },
                    {
                      icon: "psychology_alt",
                      label: "Teach Billie something new.",
                      thread: "thread-memory",
                    },
                    {
                      icon: "analytics",
                      label: "Analyze today's calls.",
                      thread: "thread-call-analysis",
                    },
                  ]).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => "command" in item ? setComposerText(String(item.command)) : handleSelectThread(item.thread)}
                      className="p-gutter-md rounded-card bg-surface-card border border-border hover:border-primary text-left shadow-sm flex items-center gap-gutter-sm transition-colors duration-state-change"
                    >
                      <MaterialIcon
                        name={item.icon}
                        className="text-[20px] text-primary"
                      />
                      <span className="font-label text-label-lg text-primary-text">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-gutter-md">
                {activeThread.tasks.map((task) => (
                  <React.Fragment key={task.id}>
                    {/* User Prompt */}
                    <div className="flex justify-end">
                      <div className="max-w-[85%] lg:max-w-xl bg-primary text-on-primary rounded-card-lg px-gutter-md py-2.5 lg:py-3 shadow-sm">
                        <p className="font-body text-body-md">{task.message}</p>
                      </div>
                    </div>

                    {/* Billie Response */}
                    <div className="flex items-start gap-gutter-sm">
                      <img
                        src="/images/billie-avatar.svg"
                        alt="Billie"
                        className="hidden lg:block w-9 h-9 rounded-full object-cover border border-primary-container shrink-0 mt-1"
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-gutter-sm">
                        <p className="font-body text-body-md text-primary-text">
                          {task.reply}
                        </p>

                        {connected ? (
                          <ConnectedTaskCard task={task} disabled={sending || reviewing || activeThread.archived} onDecision={handleTaskDecision} />
                        ) : null}
                        {/* Structured Card: Discover Businesses */}
                        {!connected && task.card.tool === "discover_businesses" ? (
                          <>
                            <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-2 border-b border-border">
                                <div>
                                  <h2 className="font-headline text-title-md text-primary-text">
                                    {(task.card.title as string) ||
                                      "Business Discovery Results"}
                                  </h2>
                                  <p className="font-body text-body-sm text-muted-text tabular-nums">
                                    {(task.card.summary as string) || ""}
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={
                                      task.status !== "awaiting_approval"
                                    }
                                    onClick={() =>
                                      handleTaskDecision(task, "approve")
                                    }
                                    className="px-3 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
                                  >
                                    {task.status === "completed"
                                      ? "Imported"
                                      : "Import All (Eligible)"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSelectThread("thread-campaign")
                                    }
                                    className="px-3 min-h-[36px] rounded-button bg-surface-subtle border border-border text-primary font-label text-label-md"
                                  >
                                    Prepare Campaign
                                  </button>
                                </div>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                  <thead>
                                    <tr className="border-b border-border text-muted-text font-label text-label-sm">
                                      <th className="py-2 pr-3">Business</th>
                                      <th className="py-2 pr-3">Area</th>
                                      <th className="py-2 pr-3">Eligibility</th>
                                      <th className="py-2 text-right">Action</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border text-body-sm">
                                    {(
                                      (task.card.rows as {
                                        id: string;
                                        businessName: string;
                                        area: string;
                                        eligibility: string;
                                        duplicate: boolean;
                                        prospectId?: string;
                                      }[]) ?? []
                                    ).map((row) => (
                                      <tr key={row.id}>
                                        <td className="py-2.5 pr-3 font-title text-primary-text">
                                          {row.businessName}
                                        </td>
                                        <td className="py-2.5 pr-3 text-muted-text">
                                          {row.area}
                                        </td>
                                        <td className="py-2.5 pr-3">
                                          <StatusBadge
                                            label={row.eligibility}
                                            tone={
                                              row.duplicate
                                                ? "warning"
                                                : "success"
                                            }
                                            size="sm"
                                          />
                                        </td>
                                        <td className="py-2.5 text-right">
                                          <Link
                                            href={`/prospects/${
                                              row.prospectId ?? "pros-lumina"
                                            }`}
                                            className="font-label text-label-md text-primary hover:underline"
                                          >
                                            Open Profile
                                          </Link>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </article>

                            {task.card.researchBrief ? (
                              <article className="hidden lg:flex bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex-col gap-gutter-sm">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="font-headline text-title-md text-primary-text">
                                    Research Brief •{" "}
                                    {
                                      (
                                        task.card.researchBrief as {
                                          businessName: string;
                                        }
                                      ).businessName
                                    }
                                  </h3>
                                  <StatusBadge
                                    label="Verified Sources"
                                    tone="primary"
                                    size="sm"
                                  />
                                </div>
                                <div className="grid grid-cols-3 gap-gutter-sm">
                                  <div className="p-3 rounded-card bg-surface-subtle border border-border">
                                    <StatusBadge
                                      label="Observed Fact"
                                      tone="success"
                                      size="sm"
                                    />
                                    <p className="font-body text-body-sm text-primary-text mt-1.5">
                                      {
                                        (
                                          task.card.researchBrief as {
                                            observedFact: string;
                                          }
                                        ).observedFact
                                      }
                                    </p>
                                  </div>
                                  <div className="p-3 rounded-card bg-surface-subtle border border-border">
                                    <StatusBadge
                                      label="AI Hypothesis"
                                      tone="warning"
                                      size="sm"
                                    />
                                    <p className="font-body text-body-sm text-primary-text mt-1.5">
                                      {
                                        (
                                          task.card.researchBrief as {
                                            aiHypothesis: string;
                                          }
                                        ).aiHypothesis
                                      }
                                    </p>
                                  </div>
                                  <div className="p-3 rounded-card bg-surface-subtle border border-border">
                                    <StatusBadge
                                      label="Relevant KWS Solution"
                                      tone="primary"
                                      size="sm"
                                    />
                                    <p className="font-body text-body-sm text-primary-text mt-1.5">
                                      {
                                        (
                                          task.card.researchBrief as {
                                            relevantSolution: string;
                                          }
                                        ).relevantSolution
                                      }
                                    </p>
                                  </div>
                                </div>
                              </article>
                            ) : null}
                          </>
                        ) : null}

                        {/* Structured Card: Campaign Strategy / Authorization */}
                        {!connected && task.card.tool === "prepare_strategy" ? (
                          <>
                            <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <MaterialIcon
                                    name="assignment"
                                    className="text-[20px] text-primary"
                                  />
                                  <h2 className="font-headline text-title-md text-primary-text">
                                    {task.card.taskTitle as string}
                                  </h2>
                                </div>
                                <StatusBadge
                                  label={
                                    task.status === "completed"
                                      ? "Approved"
                                      : task.status === "cancelled"
                                        ? "Rejected"
                                        : "Awaiting Approval"
                                  }
                                  tone={
                                    task.status === "completed"
                                      ? "success"
                                      : task.status === "cancelled"
                                        ? "error"
                                        : "warning"
                                  }
                                  size="sm"
                                />
                              </div>
                              <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-sm text-body-sm">
                                <div className="p-2.5 rounded-card bg-surface-subtle border border-border">
                                  <span className="text-muted-text text-label-sm">
                                    Eligible Prospects
                                  </span>
                                  <p className="font-title text-primary-text tabular-nums">
                                    {task.card.eligibleCount as string}
                                  </p>
                                </div>
                                <div className="p-2.5 rounded-card bg-surface-subtle border border-border">
                                  <span className="text-muted-text text-label-sm">
                                    Schedule Window
                                  </span>
                                  <p className="font-title text-primary-text tabular-nums">
                                    {task.card.scheduleWindow as string}
                                  </p>
                                </div>
                                <div className="p-2.5 rounded-card bg-surface-subtle border border-border">
                                  <span className="text-muted-text text-label-sm">
                                    Estimated Cost
                                  </span>
                                  <p className="font-title text-primary-text tabular-nums">
                                    {task.card.estimatedCost as string}
                                  </p>
                                </div>
                              </div>
                            </article>

                            <article className="bg-surface-card border border-primary/40 rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                              <div className="flex items-center gap-2">
                                <MaterialIcon
                                  name="verified_user"
                                  className="text-[20px] text-warning"
                                />
                                <h3 className="font-headline text-title-md text-primary-text">
                                  Authorization Required Before Placing Calls
                                </h3>
                              </div>
                              <p className="font-body text-body-sm text-muted-text">
                                {task.card.disclosureNote as string}
                              </p>
                              <div className="flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-border">
                                <button
                                  type="button"
                                  disabled={task.status !== "awaiting_approval"}
                                  onClick={() =>
                                    handleTaskDecision(task, "approve")
                                  }
                                  className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
                                >
                                  {task.status === "completed"
                                    ? "Approved"
                                    : "Approve & Start"}
                                </button>
                                <Link
                                  href="/calls/campaigns/new"
                                  className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border text-primary-text font-label text-label-md inline-flex items-center"
                                >
                                  Open Campaign Wizard
                                </Link>
                                <button
                                  type="button"
                                  disabled={task.status !== "awaiting_approval"}
                                  onClick={() =>
                                    handleTaskDecision(task, "reject")
                                  }
                                  className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border text-muted-text font-label text-label-md disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            </article>
                          </>
                        ) : null}

                        {/* Structured Card: Proposed Memory Update */}
                        {!connected && task.card.tool === "propose_memory" ? (
                          <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                            <div className="flex items-center justify-between gap-2">
                              <h2 className="font-headline text-title-md text-primary-text">
                                Proposed Memory Update
                              </h2>
                              <StatusBadge
                                label={task.card.topic as string}
                                tone="primary"
                                size="sm"
                              />
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-sm">
                              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                                <span className="font-label text-label-sm text-muted-text">
                                  Existing Memory
                                </span>
                                <p className="font-body text-body-sm text-muted-text mt-1">
                                  {task.card.previous as string}
                                </p>
                              </div>
                              <div className="p-3 rounded-card bg-primary-soft/50 border border-primary/30">
                                <span className="font-label text-label-sm text-on-primary-container">
                                  Proposed Addition
                                </span>
                                <p className="font-body text-body-sm text-primary-text mt-1">
                                  {task.card.proposed as string}
                                </p>
                              </div>
                            </div>
                            <p className="font-body text-body-sm text-muted-text">
                              {task.card.sourceNote as string}
                            </p>
                            <div className="flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-border">
                              <button
                                type="button"
                                disabled={task.status !== "awaiting_approval"}
                                onClick={() =>
                                  handleTaskDecision(task, "approve")
                                }
                                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
                              >
                                {task.status === "completed"
                                  ? "Saved to Memory"
                                  : "Approve & Remember"}
                              </button>
                              <button
                                type="button"
                                disabled={task.status !== "awaiting_approval"}
                                onClick={() =>
                                  handleTaskDecision(task, "reject")
                                }
                                className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border text-muted-text font-label text-label-md disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </div>
                          </article>
                        ) : null}

                        {/* Structured Card: Proposed Knowledge Document (TXT/DOCX/PDF) */}
                        {!connected && task.card.tool === "propose_knowledge" ? (
                          <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                            <div className="flex items-center justify-between gap-2">
                              <h2 className="font-headline text-title-md text-primary-text">
                                Proposed Knowledge Publication
                              </h2>
                              <StatusBadge
                                label={`${(task.card.format as string)?.toUpperCase() || "TEXT"} • ${task.card.filename as string}`}
                                tone="primary"
                                size="sm"
                              />
                            </div>
                            <pre className="p-3 rounded-card bg-surface-subtle border border-border font-body text-body-sm text-primary-text whitespace-pre-wrap max-h-48 overflow-y-auto">
                              {task.card.extractedText as string}
                            </pre>
                            <div className="flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-border">
                              <button
                                type="button"
                                disabled={task.status !== "awaiting_approval"}
                                onClick={() =>
                                  handleTaskDecision(task, "approve")
                                }
                                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
                              >
                                {task.status === "completed"
                                  ? "Published"
                                  : "Approve & Publish Knowledge"}
                              </button>
                              <button
                                type="button"
                                disabled={task.status !== "awaiting_approval"}
                                onClick={() =>
                                  handleTaskDecision(task, "reject")
                                }
                                className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border text-muted-text font-label text-label-md disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </div>
                          </article>
                        ) : null}

                        {/* Structured Card: Call Analysis */}
                        {!connected && task.card.tool === "analyze_call" ? (
                          <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                            <div className="flex items-center justify-between">
                              <h2 className="font-headline text-title-md text-primary-text">
                                {task.card.title as string}
                              </h2>
                              <Link
                                href={`/calls/history/${
                                  (task.card.attemptId as string) ??
                                  "call-dentalcare-02"
                                }`}
                                className="font-label text-label-md text-primary hover:underline"
                              >
                                Open Full Call Report
                              </Link>
                            </div>
                            <p className="font-body text-body-md text-primary-text">
                              {task.card.excerpt as string}
                            </p>
                            <div className="flex items-center gap-gutter-sm pt-2 border-t border-border">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectThread("thread-memory")
                                }
                                className="px-3.5 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-md"
                              >
                                Teach Billie From This Call
                              </button>
                            </div>
                          </article>
                        ) : null}
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            )}

            {delta ? <p role="status" className="whitespace-pre-wrap break-words font-body text-body-md text-primary-text">{delta}</p> : null}

            {/* Desktop Rich Message Composer */}
            <form
              onSubmit={handleSend}
              className="hidden lg:flex bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex-col gap-gutter-sm"
            >
              {pendingAttachment ? (
                <div className="px-3 py-2 rounded-button bg-primary-soft border border-primary/25 flex items-center justify-between text-body-sm">
                  <span className="font-label text-on-primary-container">
                    Attached: {pendingAttachment.filename} (
                    {pendingAttachment.format.toUpperCase()})
                  </span>
                  <button
                    type="button"
                    disabled={composerDisabled}
                    onClick={() => setPendingAttachment(null)}
                    className="text-muted-text hover:text-error"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
              <textarea
                rows={2}
                disabled={composerDisabled}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask Billie to find businesses, research a prospect, start a campaign, or remember something..."
                className="w-full bg-transparent border-0 text-body-md text-primary-text placeholder:text-muted-text focus:ring-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-button resize-none"
              />
              <div className="flex items-center justify-between gap-gutter-sm pt-2 border-t border-border">
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.docx,.pdf,.csv"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    disabled={composerDisabled}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Attach file"
                    className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-button bg-surface-subtle border border-border text-muted-text hover:text-primary-text font-label text-label-sm"
                  >
                    <MaterialIcon
                      name="attach_file"
                      className="text-[16px] text-primary"
                    />
                    <span>File</span>
                  </button>
                  {!connected ? <button
                    type="button"
                    onClick={() =>
                      setComposerText("Research https://luminaclinic.my")
                    }
                    aria-label="Add website URL"
                    className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-button bg-surface-subtle border border-border text-muted-text hover:text-primary-text font-label text-label-sm"
                  >
                    <MaterialIcon
                      name="language"
                      className="text-[16px] text-primary"
                    />
                    <span>URL</span>
                  </button> : null}
                  <button
                    type="button"
                    onClick={() => setVoiceModalOpen(true)}
                    aria-label="Voice conversation mode"
                    className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-button bg-primary-soft text-on-primary-container font-label text-label-sm"
                  >
                    <MaterialIcon name="graphic_eq" className="text-[16px]" />
                    <span>Voice Mode</span>
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={composerDisabled}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md hover:bg-deep-blue disabled:opacity-60"
                >
                  <span>{sending ? "Sending..." : "Send"}</span>
                  <MaterialIcon name="send" className="text-[16px]" />
                </button>
              </div>
            </form>
          </section>

          {/* Optional Contextual / Active Tasks Panel */}
          {!connected && contextPanelOpen ? (
            <aside
              aria-label="Active tasks and context"
              className="hidden lg:flex w-[300px] shrink-0 bg-surface-card border-l border-border p-gutter-md flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <h2 className="font-headline text-title-md text-primary-text">
                  Active Tasks &amp; Context
                </h2>
                <button
                  type="button"
                  onClick={() => setContextPanelOpen(false)}
                  aria-label="Close context panel"
                  className="w-8 h-8 rounded-button border border-border flex items-center justify-center text-muted-text"
                >
                  <MaterialIcon name="close" className="text-[18px]" />
                </button>
              </div>
              <Link
                href="/calls/campaigns/camp-kl-aesthetic"
                className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1 hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-primary-text">
                    KL Aesthetic Outreach
                  </span>
                  <StatusBadge label="In progress" tone="success" size="sm" />
                </div>
                <p className="font-body text-body-sm text-muted-text tabular-nums">
                  24 / 36 prospects • RM 42.00 est.
                </p>
              </Link>
              <button
                type="button"
                onClick={() => handleSelectThread("thread-campaign")}
                className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1 text-left hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-primary-text">
                    KL Dental Discovery
                  </span>
                  <StatusBadge
                    label="Awaiting approval"
                    tone="warning"
                    size="sm"
                  />
                </div>
                <p className="font-body text-body-sm text-muted-text">
                  16 eligible clinics ready for campaign authorization.
                </p>
              </button>
            </aside>
          ) : null}
        </div>
      ) : null}

      {/* SECTION: VOICE & BEHAVIOUR */}
      {section === "voice" ? (
        <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1100px] w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-headline text-headline-lg text-primary-text">
                Voice &amp; Behaviour
              </h1>
              <p className="font-body text-body-md text-muted-text">
                Configure Billie&apos;s consultative tone, bilingual delivery, and
                transparency guardrails.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSection("chat")}
              className="px-4 min-h-[40px] rounded-button bg-surface-card border border-border font-label text-label-md text-primary-text"
            >
              Back to Chat
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <article className="lg:col-span-7 bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-primary-text">
                Voice &amp; Personality
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-primary-text">
                    Voice selection
                  </span>
                  <select
                    value={voiceSelection}
                    onChange={(e) => setVoiceSelection(e.target.value)}
                    className="min-h-[44px] px-3 rounded-button border border-border text-body-md"
                  >
                    <option>Billie — Warm Malaysian English</option>
                    <option>Billie — Bilingual EN / BM</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-primary-text">
                    Languages
                  </span>
                  <input
                    type="text"
                    value={voiceLanguages}
                    onChange={(e) => setVoiceLanguages(e.target.value)}
                    className="min-h-[44px] px-3 rounded-button border border-border text-body-md"
                  />
                </label>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setVoiceModalOpen(true)}
                  className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
                >
                  Open Safe Voice Test
                </button>
              </div>
            </article>
            <article className="lg:col-span-5 bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-primary-text">
                Transparency &amp; Handoff
              </h2>
              <label className="flex items-center justify-between gap-2 p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-body text-body-md text-primary-text">
                  Disclose AI identity at call start
                </span>
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="w-4 h-4 rounded-sm text-primary"
                />
              </label>
              <label className="flex items-center justify-between gap-2 p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-body text-body-md text-primary-text">
                  Auto-handoff when prospect asks for founder
                </span>
                <input
                  type="checkbox"
                  checked={autoHandoff}
                  onChange={(e) => setAutoHandoff(e.target.checked)}
                  className="w-4 h-4 rounded-sm text-primary"
                />
              </label>
            </article>
          </div>
        </main>
      ) : null}

      {/* SECTION: PERFORMANCE */}
      {section === "performance" ? (
        <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1100px] w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-headline text-headline-lg text-primary-text">
                Billie Performance &amp; Learning
              </h1>
              <p className="font-body text-body-md text-muted-text">
                Review call outcomes, objection trends, and lessons pending your
                approval.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSection("chat")}
              className="px-4 min-h-[40px] rounded-button bg-surface-card border border-border font-label text-label-md text-primary-text"
            >
              Back to Chat
            </button>
          </div>
          {connected ? (
            <p className="font-body text-body-md text-muted-text">Connected performance and lesson reviews are unavailable on this screen.</p>
          ) : <article className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary-text">
              Suggested Improvements from Recent Calls (3)
            </h2>
            <div className="p-gutter-md rounded-card bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="max-w-2xl">
                <StatusBadge
                  label="Proposed Lesson • From DentalCare Bangsar call"
                  tone="warning"
                  size="sm"
                />
                <p className="font-title text-title-md text-primary-text mt-1">
                  Clarify that KWS AI Receptionist assists existing front-desk
                  staff rather than replacing them
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: "Lesson approved",
                      description: "Added to Knowledge & Memory review queue.",
                      tone: "success",
                    })
                  }
                  className="px-3.5 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
                >
                  Approve
                </button>
              </div>
            </div>
          </article>}
        </main>
      ) : null}

      {/* Mobile Fixed Message Composer */}
      {section === "chat" ? (
        <form
          onSubmit={handleSend}
          className="lg:hidden fixed bottom-[72px] inset-x-0 bg-surface-card/95 backdrop-blur-md border-t border-border px-gutter-md py-2.5 flex flex-wrap items-center gap-2 z-30"
        >
          {connected && pendingAttachment ? (
            <div className="w-full flex items-center justify-between gap-2 font-body text-body-sm text-primary-text">
              <span className="truncate">Attached: {pendingAttachment.filename}</span>
              <button type="button" disabled={composerDisabled} onClick={() => setPendingAttachment(null)}>Remove</button>
            </div>
          ) : null}
          <button
            type="button"
            disabled={composerDisabled}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach file or URL"
            className="w-10 h-10 rounded-button bg-surface-subtle border border-border flex items-center justify-center text-muted-text shrink-0"
          >
            <MaterialIcon name="add" className="text-[20px]" />
          </button>
          <input
            type="text"
            disabled={composerDisabled}
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder="Ask Billie..."
            className="flex-1 min-h-[40px] px-3 rounded-button bg-surface-subtle border border-border text-body-md text-primary-text placeholder:text-muted-text"
          />
          <button
            type="button"
            onClick={() => setVoiceModalOpen(true)}
            aria-label="Voice input"
            className="w-10 h-10 rounded-button bg-surface-subtle border border-border flex items-center justify-center text-primary shrink-0"
          >
            <MaterialIcon name="mic" className="text-[20px]" />
          </button>
          <button
            type="submit"
            disabled={composerDisabled}
            aria-label="Send message"
            className="w-10 h-10 rounded-button bg-primary text-on-primary flex items-center justify-center shrink-0"
          >
            <MaterialIcon name="send" className="text-[20px]" />
          </button>
        </form>
      ) : null}

      {/* Mobile Conversation History Sheet */}
      {mobileHistoryOpen ? (
        <div className="lg:hidden fixed inset-0 z-50 bg-surface-card flex flex-col justify-between p-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="font-headline text-headline-md-mobile text-primary-text">
                Conversations
              </h2>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Close history"
                className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {(connected ? visibleThreads : threads).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    handleSelectThread(t.id);
                    setMobileHistoryOpen(false);
                  }}
                  className={
                    t.id === selectedId
                      ? "p-3 rounded-button bg-primary-soft text-primary text-left font-label text-label-md"
                      : "p-3 rounded-button bg-surface-subtle text-primary-text text-left font-body text-body-md"
                  }
                >
                  {t.title}
                </button>
              ))}
            </div>
          </div>
          <Link
            href="/ai-employee/knowledge"
            onClick={() => setMobileHistoryOpen(false)}
            className="w-full min-h-[44px] rounded-button bg-surface-subtle border border-border flex items-center justify-center font-label text-label-md text-primary-text"
          >
            Open Knowledge &amp; Memory
          </Link>
        </div>
      ) : null}

      {/* Safe Browser Test Billie Voice Modal */}
      {voiceModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Test Billie Voice"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-xl bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
              <div>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Test Billie Voice (Safe Simulation)
                </h2>
                <p className="font-body text-body-sm text-muted-text">
                  Browser-only voice simulation. Never contacts real businesses.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVoiceModalOpen(false)}
                aria-label="Close test"
                className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Simulated scenario
              </span>
              <select
                value={voiceScenario}
                onChange={(e) =>
                  setVoiceScenario(
                    e.target.value as "pricing" | "services" | "demo",
                  )
                }
                className="min-h-[44px] px-3 rounded-button border border-border text-body-md"
              >
                <option value="pricing">
                  Dental clinic manager (asks about staff replacement &amp; pricing)
                </option>
                <option value="services">
                  Aesthetic clinic owner (asks about KWS services)
                </option>
                <option value="demo">
                  Booking inquiry (asks to schedule Thursday demo)
                </option>
              </select>
            </label>

            {voiceTranscript.length > 0 ? (
              <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-2 max-h-48 overflow-y-auto text-body-sm">
                {voiceTranscript.map((m, i) => (
                  <p key={i}>
                    <strong className="text-primary">
                      {m.role === "assistant" ? "Billie" : "Caller"}:
                    </strong>{" "}
                    {m.text}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="flex items-center justify-between pt-gutter-sm border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setVoiceModalOpen(false);
                  handleSelectThread("thread-memory");
                }}
                className="px-4 min-h-[44px] rounded-button border border-border font-label text-label-md text-primary-text"
              >
                Teach Billie from result
              </button>
              <button
                type="button"
                disabled={voiceRunning}
                onClick={handleStartVoiceTest}
                className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
              >
                {voiceRunning ? "Simulating..." : "Start Voice Test"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Delete Thread Confirmation Modal */}
      {deleteConfirmId ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete conversation"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary-text">
              Delete conversation?
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              This removes the chat thread and pending tasks. Previously approved
              memory or knowledge changes survive.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 min-h-[40px] rounded-button border border-border font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await updateThread(deleteConfirmId, "delete")) {
                    setDeleteConfirmId(null);
                    if (!connected) setSelectedId("empty");
                  }
                }}
                className="px-4 min-h-[40px] rounded-button bg-error text-on-error font-label text-label-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
