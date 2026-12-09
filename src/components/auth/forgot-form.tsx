"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft01Icon, Mail01Icon, MailSend01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui";
import { AuthHeading, FormError, SubmitButton, TextField, rise, validateEmail } from "./fields";
import { ResendButton } from "./resend-button";
import { StatusIcon } from "./status-icon";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    // Backend not wired yet: swap this for the real "send reset link" call.
    await new Promise((r) => setTimeout(r, 700));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validateEmail(email);
    setError(found);
    if (found) return;
    setPending(true);
    setFormError(undefined);
    try {
      await send();
      setSent(true);
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const back = (
    <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-fg-muted transition-colors hover:text-fg">
      <Icon icon={ArrowLeft01Icon} size={16} />
      Back to sign in
    </Link>
  );

  if (sent) {
    return (
      <div className="w-full max-w-[380px]">
        <StatusIcon icon={MailSend01Icon} />
        <AuthHeading title="Check your inbox">
          If an account exists for <span className="font-medium text-fg">{email.trim()}</span>, we&apos;ve sent a link to reset your password. It
          expires in 30 minutes.
        </AuthHeading>
        <div className={rise} style={{ animationDelay: "80ms" }}>
          <p className="text-[14px] text-fg-muted">
            Didn&apos;t get it? Check your spam folder or{" "}
            <ResendButton onResend={send} />.
          </p>
        </div>
        {back}
      </div>
    );
  }

  return (
    <div className="w-full max-w-[380px]">
      <AuthHeading title="Forgot your password?">Enter the email you signed up with and we&apos;ll send you a link to reset it.</AuthHeading>
      <form onSubmit={onSubmit} noValidate className={`space-y-5 ${rise}`} style={{ animationDelay: "80ms" }}>
        <FormError>{formError}</FormError>
        <TextField
          label="Email"
          icon={Mail01Icon}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
        <SubmitButton pending={pending} pendingLabel="Sending link…">
          Send reset link
        </SubmitButton>
      </form>
      {back}
    </div>
  );
}
