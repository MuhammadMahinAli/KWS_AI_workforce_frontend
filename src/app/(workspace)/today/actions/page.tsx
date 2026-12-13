"use client";

import React from "react";
import Link from "next/link";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

export default function ActionCenterPage() {
  const appMode = useUiStore((s) => s.appMode);
  const openActionDrawer = useUiStore((s) => s.openActionDrawer);
  const actionItems = useDemoStore((s) => s.actionItems);
  const dismissActionItem = useDemoStore((s) => s.dismissActionItem);

  return (
    <WorkspaceShell
      activeNav="today"
      breadcrumbs={[
        { label: "KWS Flow", href: "/today" },
        { label: "Today", href: "/today" },
        { label: "Action Center" },
      ]}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary-text">
              Action Center
            </h1>
            <p className="font-body text-body-md text-muted-text">
              Pending approvals, demo requests, and knowledge questions awaiting
              founder review.
            </p>
          </div>
          <Link
            href="/today"
            className="px-4 min-h-[40px] rounded-button bg-surface-card border border-border font-label text-label-md text-primary-text inline-flex items-center gap-1.5"
          >
            <MaterialIcon name="arrow_back" className="text-[18px]" />
            Back to Today
          </Link>
        </div>

        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          {appMode === "connected" ? (
            <p className="font-body text-body-md text-muted-text">
              Connected Action Center aggregates live approvals from{" "}
              <code>GET /v1/billie/action-center</code>. Sign in on{" "}
              <Link href="/login" className="text-primary underline">
                /login
              </Link>{" "}
              when connected to a running KWS backend.
            </p>
          ) : actionItems.length === 0 ? (
            <div className="p-gutter-lg text-center flex flex-col items-center gap-2">
              <MaterialIcon
                name="task_alt"
                className="text-[32px] text-success"
              />
              <p className="font-title text-title-md text-primary-text">
                All action items reviewed
              </p>
              <p className="font-body text-body-sm text-muted-text">
                Billie will notify you here whenever a task requires approval.
              </p>
            </div>
          ) : (
            actionItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-card bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <h2 className="font-title text-title-md text-primary-text">
                      {item.title}
                    </h2>
                    <StatusBadge
                      label={item.badge}
                      tone={item.tone}
                      size="sm"
                    />
                  </div>
                  <p className="font-body text-body-sm text-muted-text">
                    {item.detailBody}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openActionDrawer(item)}
                    className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    onClick={() => dismissActionItem(item.id)}
                    className="px-3.5 min-h-[40px] rounded-button bg-surface-card border border-border font-label text-label-md text-muted-text hover:text-primary-text"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </WorkspaceShell>
  );
}
