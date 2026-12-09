"use client";

import { ArrowUp02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SenLive } from "../sen-live";
import { useShell } from "../shell/shell-context";
import { Icon, SenMark } from "../ui";

/**
 * "Build your own" card: describe what you want and send it to Sen. Sen's replies are canned for now,
 * so sending opens the Sen panel with the request.
 */
export function SenBuilder({ label, title, blurb, placeholder, ideas, steps, prompt, alt }: {
  label: string;
  title: string;
  blurb: string;
  placeholder: string;
  ideas: string[];
  /** Short status lines Sen cycles through in the card after you send. */
  steps: string[];
  prompt: (request: string) => string;
  alt?: { href: string; label: string };
}) {
  const { askSenior } = useShell();
  const [text, setText] = useState("");
  const [step, setStep] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const send = (t: string) => {
    const v = t.trim();
    if (!v || step !== null) return;
    askSenior(prompt(v));
    setText("");
    setStep(0);
    timers.current.forEach(clearTimeout);
    timers.current = [
      ...steps.slice(1).map((_, i) => window.setTimeout(() => setStep(i + 1), 900 * (i + 1))),
      window.setTimeout(() => setStep(null), 900 * steps.length),
    ];
  };
  return (
    <section aria-label={label} className="rounded-2xl border border-dashed border-line-strong p-5">
      <div className="flex items-center gap-3">
        <SenLive size={36} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-fg">{title}</h2>
          <p className="text-[13px] text-fg-muted">{blurb}</p>
        </div>
        {alt && <Link href={alt.href} className="hidden shrink-0 text-[13px] font-medium text-accent-fg hover:underline sm:inline">{alt.label}</Link>}
      </div>
      {step !== null ? (
        <div className="mt-4 flex h-[46px] items-center gap-2.5 rounded-xl bg-subtle px-3.5" role="status" aria-live="polite">
          <SenMark size={24} thinking />
          <span key={step} className="sen-shimmer animate-fade text-[13.5px] font-medium">{steps[step]}…</span>
        </div>
      ) : (
      <form
        className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-panel py-1.5 pl-3.5 pr-1.5 focus-within:border-accent"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label={label}
          placeholder={placeholder}
          className="h-8 min-w-0 flex-1 bg-transparent text-[14px] text-fg outline-none placeholder:text-fg-subtle"
        />
        <button type="submit" disabled={!text.trim()} aria-label="Send to Sen" className="btn-primary grid size-8 shrink-0 place-items-center rounded-full">
          <Icon icon={ArrowUp02Icon} size={16} />
        </button>
      </form>
      )}
      <ul className="mt-3 flex flex-wrap gap-2">
        {ideas.map((i) => (
          <li key={i}>
            <button type="button" onClick={() => send(i)} className="rounded-lg bg-subtle px-2.5 py-1 text-[12px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
              {i}
            </button>
          </li>
        ))}
      </ul>
      {alt && <Link href={alt.href} className="mt-3 inline-block text-[13px] font-medium text-accent-fg hover:underline sm:hidden">{alt.label}</Link>}
    </section>
  );
}
