"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import type { MemoryCategory } from "@/types/kws";

const CATEGORIES: { id: MemoryCategory; label: string; mobileLabel: string }[] =
  [
    { id: "products", label: "Products & Pricing", mobileLabel: "Products & Pricing" },
    { id: "company", label: "Company Knowledge", mobileLabel: "Company" },
    { id: "founder", label: "Founder Preferences", mobileLabel: "Founder Preferences" },
    { id: "sales", label: "Sales Knowledge", mobileLabel: "Sales" },
    { id: "problems", label: "Business Problem Library", mobileLabel: "Problem Library" },
    { id: "prospects", label: "Prospect Memory (Isolated)", mobileLabel: "Prospect Memory" },
    { id: "rules", label: "Rules & Permissions", mobileLabel: "Rules" },
  ];

export function KnowledgeMemoryWorkspace({
  initialCategory = "products",
}: {
  initialCategory?: MemoryCategory;
}) {
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const entries = useDemoStore((s) => s.knowledgeEntries);
  const addKnowledgeEntry = useDemoStore((s) => s.addKnowledgeEntry);
  const toggleKnowledgeStatus = useDemoStore((s) => s.toggleKnowledgeStatus);
  const deleteKnowledgeEntry = useDemoStore((s) => s.deleteKnowledgeEntry);

  const [activeCategory, setActiveCategory] =
    useState<MemoryCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState<MemoryCategory>("products");

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      const catMatch = q ? true : e.category === activeCategory;
      const queryMatch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.sourceLabel.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [entries, activeCategory, searchQuery]);

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    if (appMode === "connected") {
      const res = await fetch("/api/kws/knowledge/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: newTitle.trim(), text: newContent.trim() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        pushToast({
          title: "Knowledge publication failed",
          description: err?.error?.message ?? "Backend rejected publication.",
          tone: "error",
        });
        return;
      }
      pushToast({
        title: "Published to KWS backend",
        description: newTitle.trim(),
        tone: "success",
      });
      setNewTitle("");
      setNewContent("");
      setAddOpen(false);
      return;
    }

    addKnowledgeEntry({
      category: newCategory,
      title: newTitle.trim(),
      content: newContent.trim(),
      sourceLabel: "Mahin (Manual Entry)",
      format: "text",
    });
    setActiveCategory(newCategory);
    setNewTitle("");
    setNewContent("");
    setAddOpen(false);
    pushToast({
      title: "Memory saved",
      description: "Approved entry is now available to Billie.",
      tone: "success",
    });
  };

  const mobileHeader = (
    <header className="h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-md flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <Link
          href="/ai-employee"
          aria-label="Back to Billie Chat"
          className="w-10 h-10 rounded-button bg-surface-card border border-border flex items-center justify-center text-primary-text"
        >
          <MaterialIcon name="arrow_back" className="text-[20px]" />
        </Link>
        <h1 className="font-headline text-title-md text-primary-text">
          Knowledge &amp; Memory
        </h1>
      </div>
      <Link
        href="/ai-employee"
        className="px-3 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center"
      >
        Chat
      </Link>
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="ai-employee"
      breadcrumbs={[
        { label: "KWS Flow", href: "/today" },
        { label: "AI Employee", href: "/ai-employee" },
        { label: "Knowledge & Memory" },
      ]}
      mobileHeader={mobileHeader}
    >
      {/* Secondary AI Employee Sub-Navigation (Desktop) */}
      <div className="hidden lg:flex bg-surface-card/70 border-b border-border px-gutter-xl py-2.5 items-center justify-between gap-gutter-md">
        <nav
          aria-label="AI Employee sections"
          className="flex items-center gap-1 bg-surface-subtle p-1 rounded-card border border-border"
        >
          <Link
            href="/ai-employee"
            className="px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
          >
            <MaterialIcon name="chat" className="text-[16px]" />
            <span>Chat</span>
          </Link>
          <Link
            href="/ai-employee/knowledge"
            aria-current="page"
            className="px-4 py-1.5 rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"
          >
            <MaterialIcon name="psychology" className="text-[16px]" />
            <span>Knowledge &amp; Memory</span>
          </Link>
          <Link
            href="/ai-employee/voice"
            className="px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
          >
            <MaterialIcon name="record_voice_over" className="text-[16px]" />
            <span>Voice &amp; Behaviour</span>
          </Link>
          <Link
            href="/ai-employee/performance"
            className="px-4 py-1.5 rounded-button text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
          >
            <MaterialIcon name="insights" className="text-[16px]" />
            <span>Performance</span>
          </Link>
        </nav>

        <Link
          href="/ai-employee"
          className="inline-flex items-center gap-1.5 px-4 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-md"
        >
          <MaterialIcon name="chat" className="text-[16px]" />
          <span>Teach Billie in Chat</span>
        </Link>
      </div>

      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Desktop Header & Search */}
        <section className="hidden lg:flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-primary-text">
              Knowledge &amp; Long-Term Memory
            </h1>
            <p className="font-body text-body-md text-muted-text">
              Inspect, edit, and approve everything Billie remembers.
              Prospect-specific memory is isolated from general KWS knowledge.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <div className="relative flex items-center w-72">
              <MaterialIcon
                name="search"
                className="text-[18px] text-muted-text absolute left-3 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memory entries..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-button bg-surface-card border border-border text-body-sm text-primary-text placeholder:text-muted-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
            >
              Add Memory
            </button>
          </div>
        </section>

        {/* Mobile Search + Chips */}
        <div className="flex lg:hidden flex-col gap-gutter-md">
          <div className="relative flex items-center">
            <MaterialIcon
              name="search"
              className="text-[18px] text-muted-text absolute left-3 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Billie's memory..."
              className="w-full min-h-[44px] pl-9 pr-3 rounded-button bg-surface-card border border-border text-body-md text-primary-text placeholder:text-muted-text"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCategory(c.id)}
                className={
                  activeCategory === c.id
                    ? "px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-sm"
                    : "px-3 py-1 rounded-full bg-surface-card border border-border text-muted-text font-label text-label-sm"
                }
              >
                {c.mobileLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Memory Categories + Entries */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left: 7 Memory Categories (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-4 bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex-col gap-1">
            {CATEGORIES.map((cat) => {
              const count = entries.filter((e) => e.category === cat.id).length;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={
                    active
                      ? "text-left px-3 py-2.5 rounded-button bg-primary-soft text-primary font-label text-label-md flex items-center justify-between"
                      : "text-left px-3 py-2.5 rounded-button text-muted-text hover:bg-surface-subtle hover:text-primary-text font-body text-body-md flex items-center justify-between"
                  }
                >
                  <span>{cat.label}</span>
                  <span className="tabular-nums">{count}</span>
                </button>
              );
            })}
          </aside>

          {/* Right: Memory Entries */}
          <section className="lg:col-span-8 flex flex-col gap-gutter-md">
            {activeCategory === "prospects" ? (
              <div className="p-gutter-md rounded-card bg-primary-soft/60 border border-primary/30 flex items-center gap-gutter-sm">
                <MaterialIcon
                  name="lock"
                  className="text-[20px] text-primary"
                />
                <p className="font-body text-body-sm text-on-primary-container">
                  Prospect Memory is strictly scoped to each individual business
                  and never leaks into general KWS knowledge.
                </p>
              </div>
            ) : null}

            {filteredEntries.length === 0 ? (
              <div className="bg-surface-card border border-border rounded-card-lg p-gutter-lg text-center">
                <p className="font-title text-title-md text-primary-text">
                  No entries in this category
                </p>
                <p className="font-body text-body-sm text-muted-text mt-1">
                  Teach Billie in Chat (TXT, DOCX, text-based PDF, or plain
                  text) or add an approved entry above.
                </p>
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-title text-title-md text-primary-text">
                        {entry.title}
                      </h2>
                      <p className="font-body text-body-sm text-muted-text">
                        Source: {entry.sourceLabel} • Updated{" "}
                        {entry.updatedAtLabel} • Scope: {entry.scope}
                      </p>
                    </div>
                    <StatusBadge
                      label={entry.status}
                      tone={
                        entry.status === "Approved"
                          ? "success"
                          : entry.status === "Prospect-specific"
                            ? "primary"
                            : "warning"
                      }
                      size="sm"
                      className="shrink-0"
                    />
                  </div>
                  <p className="font-body text-body-sm lg:text-body-md text-primary-text">
                    {entry.content}
                  </p>
                  <div className="hidden lg:flex items-center justify-end gap-gutter-sm pt-2 border-t border-border">
                    <button
                      type="button"
                      onClick={() => toggleKnowledgeStatus(entry.id)}
                      className="font-label text-label-md text-muted-text hover:text-warning"
                    >
                      {entry.status === "Disabled" ? "Enable" : "Disable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteKnowledgeEntry(entry.id)}
                      className="font-label text-label-md text-muted-text hover:text-error"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      </main>

      {/* Add Memory / Knowledge Modal */}
      {addOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Memory"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <form
            onSubmit={handleAddMemory}
            className="w-full max-w-lg bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="font-headline text-headline-md text-primary-text">
                Add Approved Knowledge / Memory
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Category
              </span>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as MemoryCategory)
                }
                className="min-h-[40px] px-3 rounded-button border border-border text-body-md"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Title
              </span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. KWS Onboarding Timeline"
                className="min-h-[40px] px-3 rounded-button border border-border text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Approved Content
              </span>
              <textarea
                rows={4}
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Enter exact factual wording..."
                className="p-3 rounded-button border border-border text-body-md"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="px-4 min-h-[40px] rounded-button border border-border font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Save &amp; Approve
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
