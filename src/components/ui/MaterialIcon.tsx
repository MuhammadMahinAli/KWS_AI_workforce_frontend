import React from "react";

export function MaterialIcon({
  name,
  filled = false,
  className = "text-[20px]",
}: {
  name: string;
  filled?: boolean;
  className?: string;
}) {
  const hasDisplayOverride =
    className.includes("hidden") ||
    className.includes("flex") ||
    className.includes("block");
  return (
    <span
      className={`material-symbols-outlined ${hasDisplayOverride ? "" : "inline-block"} ${filled ? "material-symbols-filled" : ""} ${className}`}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
