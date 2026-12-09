"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LockPasswordIcon, Mail01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { passwordError } from "@/lib/password";
import { AuthHeading, FormError, PasswordField, SocialButtons, SubmitButton, TextField, rise, validateEmail } from "./fields";
import { PasswordMeter } from "./password-meter";

type Errors = { name?: string; email?: string; password?: string; terms?: string; form?: string };

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: Errors = {
      name: name.trim() ? undefined : "Enter your name.",
      email: validateEmail(email),
      password: passwordError(password),
      terms: terms ? undefined : "Please accept the Terms and Privacy Policy to continue.",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setPending(true);
    try {
      // Backend not wired yet: swap this for the real sign-up call.
      await new Promise((r) => setTimeout(r, 700));
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-[380px]">
      <AuthHeading title="Create your account">Start learning with Sen in under a minute.</AuthHeading>

      <div className={rise} style={{ animationDelay: "80ms" }}>
        <SocialButtons disabled={pending} />

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <FormError>{errors.form}</FormError>
          <TextField
            label="Full name"
            icon={UserIcon}
            name="name"
            autoComplete="name"
            autoFocus
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />
          <TextField
            label="Email"
            icon={Mail01Icon}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <PasswordField
            label="Password"
            icon={LockPasswordIcon}
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            below={<PasswordMeter password={password} />}
          />

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] leading-snug text-fg-muted">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                aria-invalid={!!errors.terms}
                className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
              />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-medium text-fg underline-offset-2 hover:underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-medium text-fg underline-offset-2 hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.terms && <p className="mt-1.5 text-[13px] text-danger">{errors.terms}</p>}
          </div>

          <SubmitButton pending={pending} pendingLabel="Creating account…">
            Create account
          </SubmitButton>
        </form>
      </div>

      <p className="mt-8 text-[14.5px] text-fg-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent-fg hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
