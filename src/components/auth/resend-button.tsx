"use client";

import { useEffect, useState } from "react";

/** Inline "resend" link with a cooldown, so the button can't be spammed. */
export function ResendButton({ onResend, cooldown = 30 }: { onResend: () => Promise<void>; cooldown?: number }) {
  const [left, setLeft] = useState(cooldown);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  async function click() {
    setBusy(true);
    try {
      await onResend();
      setLeft(cooldown);
    } finally {
      setBusy(false);
    }
  }

  if (left > 0) {
    return (
      <span className="text-fg-subtle" aria-live="polite">
        resend in {left}s
      </span>
    );
  }
  return (
    <button type="button" onClick={click} disabled={busy} className="font-medium text-accent-fg hover:underline disabled:opacity-60">
      {busy ? "sending…" : "resend the email"}
    </button>
  );
}
