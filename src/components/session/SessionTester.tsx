"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";
import type { SessionData } from "@/lib/types/common";

export interface SessionTesterProps {
  initialSession: SessionData | null;
}

export function SessionTester({ initialSession }: SessionTesterProps) {
  const router = useRouter();
  const [userLabel, setUserLabel] = useState(
    initialSession?.userLabel ?? "learner-1"
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleCreateSession(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userLabel }),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: { message: string };
      };

      if (!response.ok || !payload.ok) {
        setFeedback(payload.error?.message ?? "Could not create session.");
        return;
      }

      setFeedback("Session stored in Redis & signed cookie set.");
      router.refresh();
    } catch {
      setFeedback("Request failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleClearSession() {
    setBusy(true);
    setFeedback(null);
    try {
      await fetch("/api/session", { method: "DELETE" });
      setFeedback("Session cleared.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleCreateSession}
        className="flex flex-wrap items-center gap-2"
      >
        <input
          type="text"
          value={userLabel}
          onChange={(e) => setUserLabel(e.target.value)}
          placeholder="Session user label"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
          required
          maxLength={64}
        />
        <Button type="submit" disabled={busy}>
          Start Redis Session
        </Button>
        {initialSession ? (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={handleClearSession}
          >
            Clear Session
          </Button>
        ) : null}
      </form>

      {feedback ? (
        <p className="text-xs text-slate-600">{feedback}</p>
      ) : null}
    </div>
  );
}
