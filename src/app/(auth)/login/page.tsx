"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUiStore } from "@/stores/ui-store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export default function LoginPage() {
  const router = useRouter();
  const appMode = useUiStore((s) => s.appMode);
  const [name, setName] = useState("Mahin");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, passcode }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error?.message ?? "Authentication failed.");
        return;
      }
      router.push("/today");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center p-gutter-md">
      <div className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-button bg-gradient-to-br from-primary to-deep-blue flex items-center justify-center text-on-primary shadow-sm">
            <MaterialIcon name="graphic_eq" className="text-[22px]" />
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-primary-text">
              KWS Flow
            </h1>
            <p className="font-body text-body-sm text-muted-text">
              AI Sales Workspace • Founder Sign-In
            </p>
          </div>
        </div>

        {appMode === "demo" ? (
          <div className="p-gutter-md rounded-card bg-primary-soft border border-primary/25 flex flex-col gap-2">
            <p className="font-title text-title-md text-on-primary-container">
              Demonstration Mode Active
            </p>
            <p className="font-body text-body-sm text-on-primary-container">
              The application is running in isolated Demonstration Mode with
              synthetic Malaysian SME data. No backend credentials are exposed or
              required.
            </p>
            <Link
              href="/today"
              className="mt-1 w-full min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center"
            >
              Enter Demonstration Workspace
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-sm text-muted-text">
              Sign in to start an authenticated server-side founder session.
              Backend owner credentials never leave the Next.js server.
            </p>

            {error ? (
              <div
                role="alert"
                className="p-3 rounded-button bg-error-container text-on-error-container font-body text-body-sm"
              >
                {error}
              </div>
            ) : null}

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Founder Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md text-primary-text"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Workspace Passcode
              </span>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
                placeholder="Enter server-configured founder passcode"
                className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md text-primary-text"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-lg hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
