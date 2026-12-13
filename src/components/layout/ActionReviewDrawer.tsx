"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useUiStore } from "@/stores/ui-store";
import { useDemoStore } from "@/stores/demo-store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function ActionReviewDrawer() {
  const router = useRouter();
  const item = useUiStore((s) => s.actionDrawerItem);
  const close = useUiStore((s) => s.closeActionDrawer);
  const pushToast = useUiStore((s) => s.pushToast);
  const dismissActionItem = useDemoStore((s) => s.dismissActionItem);

  if (!item) return null;

  const handleReviewAndOpen = () => {
    const target = item.href;
    close();
    router.push(target);
  };

  const handleDismiss = () => {
    dismissActionItem(item.id);
    pushToast({
      title: "Action item dismissed",
      description: item.title,
      tone: "info",
    });
    close();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Action Review"
      className="fixed inset-0 z-40 flex justify-end bg-primary-text/20 backdrop-blur-sm"
    >
      <div className="w-full max-w-md bg-surface-card min-h-screen border-l border-border p-gutter-lg flex flex-col justify-between shadow-xl">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
            <StatusBadge label={item.badge} tone={item.tone} />
            <button
              type="button"
              onClick={close}
              aria-label="Close review drawer"
              className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text hover:text-primary-text"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          </div>
          <h2 className="font-headline text-headline-md text-primary-text">
            {item.title}
          </h2>
          <p className="font-body text-body-md text-muted-text">
            {item.detailBody}
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm pt-gutter-md border-t border-border">
          <button
            type="button"
            onClick={handleReviewAndOpen}
            className="flex-1 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg hover:bg-deep-blue transition-colors duration-state-change"
          >
            Review &amp; Decide
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="px-4 min-h-[44px] rounded-button bg-surface-card border border-border text-primary-text font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
