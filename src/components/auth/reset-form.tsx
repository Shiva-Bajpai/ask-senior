"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { LockPasswordIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { passwordError } from "@/lib/password";
import { AuthHeading, FormError, PasswordField, SubmitButton, rise } from "./fields";
import { PasswordMeter } from "./password-meter";
import { StatusIcon } from "./status-icon";

type Errors = { password?: string; confirm?: string; form?: string };

export function ResetForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: Errors = {
      password: passwordError(password),
      confirm: confirm === password ? undefined : "Passwords don't match.",
    };
    if (!confirm) found.confirm = "Re-enter your new password.";
    setErrors(found);
    if (found.password || found.confirm) return;

    setPending(true);
    try {
      // Backend not wired yet: swap this for the real reset call (token comes from the emailed link).
      await new Promise((r) => setTimeout(r, 700));
      setDone(true);
    } catch {
      setErrors({ form: "This link may have expired. Request a new one and try again." });
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="w-full max-w-[380px]">
        <StatusIcon icon={Tick02Icon} tone="success" />
        <AuthHeading title="Password updated">You can now sign in with your new password.</AuthHeading>
        <Link
          href="/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-xl text-[15px] font-semibold transition-colors btn-primary"
        >
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[380px]">
      <AuthHeading title="Set a new password">Choose a strong password you haven&apos;t used before.</AuthHeading>
      <form onSubmit={onSubmit} noValidate className={`space-y-5 ${rise}`} style={{ animationDelay: "80ms" }}>
        <FormError>{errors.form}</FormError>
        <PasswordField
          label="New password"
          icon={LockPasswordIcon}
          name="password"
          autoComplete="new-password"
          autoFocus
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          below={<PasswordMeter password={password} />}
        />
        <PasswordField
          label="Confirm password"
          icon={LockPasswordIcon}
          name="confirm"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <SubmitButton pending={pending} pendingLabel="Updating…">
          Update password
        </SubmitButton>
      </form>
    </div>
  );
}
