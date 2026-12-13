"use client";

import React, { useEffect } from "react";
import { useUiStore } from "@/stores/ui-store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const TONE_STYLES = {
  success: "bg-surface-card border-success/40 text-primary-text",
  info: "bg-surface-card border-primary/40 text-primary-text",
  warning: "bg-surface-card border-warning/40 text-primary-text",
  error: "bg-surface-card border-error/40 text-primary-text",
};

export function ToastHost() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      setTimeout(() => dismissToast(t.id), 4500),
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 lg:bottom-6 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`rounded-card border p-3.5 shadow-lg flex items-start justify-between gap-3 ${TONE_STYLES[t.tone]}`}
        >
          <div className="flex items-start gap-2.5">
            <MaterialIcon
              name={
                t.tone === "success"
                  ? "check_circle"
                  : t.tone === "error"
                    ? "error"
                    : t.tone === "warning"
                      ? "warning"
                      : "info"
              }
              className={`text-[20px] shrink-0 mt-0.5 ${
                t.tone === "success"
                  ? "text-success"
                  : t.tone === "error"
                    ? "text-error"
                    : t.tone === "warning"
                      ? "text-warning"
                      : "text-primary"
              }`}
            />
            <div>
              <p className="font-title text-title-md text-primary-text">{t.title}</p>
              {t.description ? (
                <p className="font-body text-body-sm text-muted-text mt-0.5">
                  {t.description}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-muted-text hover:text-primary-text p-1"
          >
            <MaterialIcon name="close" className="text-[18px]" />
          </button>
        </div>
      ))}
    </div>
  );
}
