"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LockPasswordIcon, Mail01Icon } from "@hugeicons/core-free-icons";
import { AuthHeading, FormError, PasswordField, SocialButtons, SubmitButton, TextField, rise, validateEmail } from "./fields";

type Errors = { email?: string; password?: string; form?: string };

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: Errors = { email: validateEmail(email), password: password ? undefined : "Enter your password." };
    setErrors(found);
    if (found.email || found.password) return;

    setPending(true);
    try {
      // Backend not wired yet: swap this for the real sign-in call.
      await new Promise((r) => setTimeout(r, 700));
      router.push("/home");
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-[380px]">
      <AuthHeading title="Welcome back">Sign in to pick up where you left off.</AuthHeading>

      <div className={rise} style={{ animationDelay: "80ms" }}>
        <SocialButtons disabled={pending} />

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <FormError>{errors.form}</FormError>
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
            error={errors.email}
          />
          <PasswordField
            label="Password"
            icon={LockPasswordIcon}
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            labelAction={
              <Link href="/forgot-password" className="text-[13px] text-accent-fg hover:underline">
                Forgot password?
              </Link>
            }
          />
          <SubmitButton pending={pending} pendingLabel="Signing in…">
            Sign in
          </SubmitButton>
        </form>
      </div>

      <p className="mt-8 text-[14.5px] text-fg-muted">
        New to Ask Senior?{" "}
        <Link href="/signup" className="font-medium text-accent-fg hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
