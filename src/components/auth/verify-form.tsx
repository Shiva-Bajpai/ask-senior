"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { ArrowLeft01Icon, Loading03Icon, Mail01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { AuthHeading, FormError, rise } from "./fields";
import { ResendButton } from "./resend-button";
import { StatusIcon } from "./status-icon";

const LENGTH = 6;

export function VerifyForm() {
  const router = useRouter();
  const email = useSearchParams().get("email");
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  async function submit() {
    setPending(true);
    setError(undefined);
    try {
      // Backend not wired yet: swap this for the real verification call (any 6 digits pass for now).
      await new Promise((r) => setTimeout(r, 700));
      setVerified(true);
      setTimeout(() => router.push(`/onboarding?email=${encodeURIComponent(email ?? "")}`), 1200);
    } catch {
      setError("That code is incorrect or has expired. Try again.");
      setDigits(Array(LENGTH).fill(""));
      refs.current[0]?.focus();
    } finally {
      setPending(false);
    }
  }

  function fill(start: number, chars: string) {
    const next = [...digits];
    let i = start;
    for (const c of chars) {
      if (i >= LENGTH) break;
      next[i++] = c;
    }
    setDigits(next);
    setError(undefined);
    refs.current[Math.min(i, LENGTH - 1)]?.focus();
    if (next.every(Boolean)) submit();
  }

  function onKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      const next = [...digits];
      next[i - 1] = "";
      setDigits(next);
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < LENGTH - 1) refs.current[i + 1]?.focus();
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!text) return;
    e.preventDefault();
    fill(0, text);
  }

  async function resend() {
    // Backend not wired yet: swap this for the real "resend code" call.
    await new Promise((r) => setTimeout(r, 500));
  }

  if (verified) {
    return (
      <div className="w-full max-w-[380px]">
        <StatusIcon icon={Tick02Icon} tone="success" />
        <AuthHeading title="Email verified">Setting up your profile…</AuthHeading>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[380px]">
      <StatusIcon icon={Mail01Icon} />
      <AuthHeading title="Verify your email">
        We sent a 6-digit code to{" "}
        <span className="font-medium text-fg">{email ?? "your email"}</span>. Enter it below to finish setting up your account.
      </AuthHeading>

      <div className={rise} style={{ animationDelay: "80ms" }}>
        <FormError>{error}</FormError>
        <div role="group" aria-label="6-digit verification code" className={cn("flex gap-2.5", error && "mt-4")}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              autoFocus={i === 0}
              maxLength={1}
              disabled={pending}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={!!error}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                if (v) fill(i, v);
              }}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={onPaste}
              onFocus={(e) => e.currentTarget.select()}
              className={cn(
                "h-14 min-w-0 flex-1 rounded-xl border bg-panel text-center text-[22px] font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 disabled:opacity-60",
                error ? "border-danger" : "border-line hover:border-line-strong focus-visible:border-accent",
              )}
            />
          ))}
        </div>

        <p className="mt-5 flex items-center gap-2 text-[14px] text-fg-muted">
          {pending ? (
            <>
              <Icon icon={Loading03Icon} size={16} className="animate-spin" />
              Verifying…
            </>
          ) : (
            <>
              Didn&apos;t get a code? <ResendButton onResend={resend} />
            </>
          )}
        </p>
      </div>

      <Link href="/signup" className="mt-8 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-fg-muted transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={16} />
        Use a different email
      </Link>
    </div>
  );
}
