import React from "react";

export type BadgeTone = "success" | "warning" | "error" | "primary" | "neutral";

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  primary: "bg-primary-soft text-on-primary-container",
  neutral: "bg-surface-subtle border border-border text-muted-text",
};

export function StatusBadge({
  label,
  tone = "neutral",
  size = "md",
  className = "",
}: {
  label: string;
  tone?: BadgeTone;
  size?: "sm" | "md";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "px-2 py-0.5 text-label-sm"
      : "px-2.5 py-1 text-label-md";
  return (
    <span
      className={`inline-flex items-center rounded-full font-label whitespace-nowrap ${sizeClass} ${TONE_CLASSES[tone]} ${className}`}
    >
      {label}
    </span>
  );
}
