"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { siGithub } from "simple-icons";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  Loading03Icon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";

export const rise = "animate-[pop_500ms_cubic-bezier(0.2,0.8,0.2,1)_backwards] motion-reduce:animate-none";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Enter your email address.";
  if (!EMAIL_RE.test(email.trim())) return "That doesn't look like a valid email.";
}

const input =
  "h-12 w-full rounded-xl border bg-panel pl-11 pr-3.5 text-[15px] text-fg placeholder:text-fg-subtle transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15";
const inputState = (error?: string) =>
  error ? "border-danger" : "border-line hover:border-line-strong focus-visible:border-accent";

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={cn("mb-8", rise)}>
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.035em]">{title}</h1>
      {children && <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{children}</p>}
    </div>
  );
}

export function FormError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="flex items-center gap-2 rounded-lg bg-danger/10 px-3 py-2.5 text-[13.5px] text-danger">
      <Icon icon={AlertCircleIcon} size={16} />
      {children}
    </p>
  );
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  icon: IconSvgElement;
  error?: string;
  hint?: string;
  labelAction?: ReactNode;
};

export function TextField({ label, icon, error, hint, labelAction, id, ...props }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  const msg = error ? `${fid}-error` : hint ? `${fid}-hint` : undefined;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={fid} className="text-[13.5px] font-medium">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <Icon icon={icon} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-subtle" />
        <input id={fid} aria-invalid={!!error} aria-describedby={msg} className={cn(input, inputState(error))} {...props} />
      </div>
      {error ? (
        <p id={`${fid}-error`} className="mt-1.5 text-[13px] text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fid}-hint`} className="mt-1.5 text-[13px] text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordField({
  label,
  icon,
  error,
  hint,
  labelAction,
  id,
  below,
  ...props
}: Omit<FieldProps, "type"> & { below?: ReactNode }) {
  const auto = useId();
  const fid = id ?? auto;
  const [show, setShow] = useState(false);
  const msg = error ? `${fid}-error` : hint ? `${fid}-hint` : undefined;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={fid} className="text-[13.5px] font-medium">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <Icon icon={icon} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-subtle" />
        <input
          id={fid}
          type={show ? "text" : "password"}
          aria-invalid={!!error}
          aria-describedby={msg}
          className={cn(input, "pr-12", inputState(error))}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-hover hover:text-fg"
        >
          <Icon icon={show ? ViewOffIcon : ViewIcon} size={18} />
        </button>
      </div>
      {error ? (
        <p id={`${fid}-error`} className="mt-1.5 text-[13px] text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fid}-hint`} className="mt-1.5 text-[13px] text-fg-subtle">
          {hint}
        </p>
      ) : null}
      {below}
    </div>
  );
}

export function SubmitButton({ pending, children, pendingLabel }: { pending: boolean; children: ReactNode; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition-all active:scale-[0.99] disabled:opacity-70 btn-primary"
    >
      {pending && <Icon icon={Loading03Icon} size={18} className="animate-spin" />}
      {pending ? pendingLabel : children}
      {!pending && <Icon icon={ArrowRight01Icon} size={18} className="transition-transform group-hover:translate-x-0.5" />}
    </button>
  );
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4.01-3.1z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77z" />
    </svg>
  );
}

const social =
  "inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-line bg-panel text-[14px] font-medium transition-colors hover:border-line-strong hover:bg-hover disabled:opacity-60";

export function SocialButtons({ disabled }: { disabled?: boolean }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={disabled} className={social}>
          <GoogleIcon />
          Google
        </button>
        <button type="button" disabled={disabled} className={social}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 fill-current">
            <path d={siGithub.path} />
          </svg>
          GitHub
        </button>
      </div>
      <div className="my-7 flex items-center gap-3 text-[12px] text-fg-subtle">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}
