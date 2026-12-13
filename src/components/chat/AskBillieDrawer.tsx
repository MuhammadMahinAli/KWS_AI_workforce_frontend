"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUiStore } from "@/stores/ui-store";
import { useDemoStore } from "@/stores/demo-store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export function AskBillieDrawer() {
  const router = useRouter();
  const open = useUiStore((s) => s.askBillieOpen);
  const initialPrompt = useUiStore((s) => s.askBillieInitialPrompt);
  const contextCallId = useUiStore((s) => s.askBillieContextCallId);
  const close = useUiStore((s) => s.closeAskBillie);
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const threads = useDemoStore((s) => s.threads);
  const activeThreadId = useDemoStore((s) => s.activeThreadId);
  const createThread = useDemoStore((s) => s.createThread);
  const sendDemoBillieMessage = useDemoStore((s) => s.sendDemoBillieMessage);
  const setActiveThreadId = useDemoStore((s) => s.setActiveThreadId);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  if (!open) return null;

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    if (appMode === "demo") {
      const targetThread = activeThread ?? createThread(text.slice(0, 40));
      sendDemoBillieMessage(targetThread.id, text);
      setActiveThreadId(targetThread.id);
      setInput("");
      close();
      router.push(`/ai-employee/chat/${targetThread.id}`);
      return;
    }

    setSending(true);
    try {
      const convRes = await fetch("/api/kws/billie/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: contextCallId ? `Call Review ${contextCallId}` : text.slice(0, 42),
        }),
      });
      if (!convRes.ok) {
        const err = await convRes.json().catch(() => null);
        pushToast({
          title: "Could not start Billie chat",
          description: err?.error?.message ?? "Backend conversation endpoint failed.",
          tone: "error",
        });
        return;
      }
      const created = await convRes.json();
      const convId = created.conversation?.id;
      if (convId) {
        await fetch(`/api/kws/billie/conversations/${convId}/stream`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: crypto.randomUUID(), message: text }),
        });
        setInput("");
        close();
        router.push(`/ai-employee/chat/${convId}`);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ask Billie"
      className="fixed inset-0 z-50 flex justify-end bg-primary-text/20 backdrop-blur-sm"
    >
      <div className="w-full max-w-md bg-surface-card min-h-screen border-l border-border p-gutter-md lg:p-gutter-lg flex flex-col justify-between shadow-xl">
        <div className="flex flex-col gap-gutter-md overflow-y-auto">
          <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
            <div className="flex items-center gap-gutter-sm">
              <MaterialIcon name="auto_awesome" className="text-[20px] text-primary" />
              <h2 className="font-headline text-headline-md text-primary-text">
                Ask Billie
              </h2>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close Ask Billie"
              className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text hover:text-primary-text"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          </div>

          <div className="self-end bg-primary text-on-primary px-4 py-2.5 rounded-card max-w-[85%] font-body text-body-md">
            {initialPrompt}
          </div>

          <div className="bg-surface-subtle border border-border rounded-card p-gutter-md flex flex-col gap-gutter-sm">
            <p className="font-body text-body-md text-primary-text">
              {appMode === "demo" ? (
                <>
                  I found <strong>4 interested clinics</strong> from this week’s
                  outreach (Demonstration Mode). Lumina Aesthetic Clinic and
                  DentalCare Mont Kiara are ready for demo scheduling.
                </>
              ) : (
                <>
                  Connected to Billie’s persistent founder workspace. Send a
                  command below to open or continue a live conversation thread.
                </>
              )}
            </p>
            <div className="p-3 rounded-button bg-surface-card border border-border flex items-center justify-between gap-2">
              <span className="font-title text-body-sm text-primary-text">
                Open full Billie workspace
              </span>
              <Link
                href="/ai-employee"
                onClick={close}
                className="px-3 py-1.5 rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Open Chat
              </Link>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-gutter-sm pt-gutter-md border-t border-border"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Billie or search history..."
            className="flex-1 min-h-[44px] px-3.5 rounded-button bg-surface-subtle border border-border text-body-md text-primary-text focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="Send message to Billie"
            className="w-11 h-11 rounded-button bg-primary text-on-primary flex items-center justify-center hover:bg-deep-blue disabled:opacity-60"
          >
            <MaterialIcon name="send" className="text-[20px]" />
          </button>
        </form>
      </div>
    </div>
  );
}
