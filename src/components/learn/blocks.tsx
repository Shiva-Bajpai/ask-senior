"use client";

import { Copy01Icon, PlayIcon, Tick02Icon, YoutubeIcon } from "@hugeicons/core-free-icons";
import { Fragment, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Block } from "@/lib/learn/dsa";
import { learn, useLearn } from "@/lib/learn/progress";
import { Icon, SenMark } from "../ui";
import { useShell } from "../shell/shell-context";
import { ArrayViz, BigOViz, TwoPointerViz, WindowViz } from "./vizzes";

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <strong key={i} className="font-semibold text-fg">{p.slice(2, -2)}</strong>;
        if (p.startsWith("`")) return <code key={i} className="rounded-md bg-subtle px-1.5 py-0.5 font-mono text-[0.88em] text-accent-fg">{p.slice(1, -1)}</code>;
        if (p.startsWith("*")) return <em key={i}>{p.slice(1, -1)}</em>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

const KEYWORDS = /\b(def|for|in|while|if|else|return|range|len|set|max|sum|and|or|not|True|False)\b/g;

function Highlighted({ line }: { line: string }) {
  const [code, ...c] = line.split("#");
  const comment = c.length ? `#${c.join("#")}` : "";
  const pieces: ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(KEYWORDS)) {
    pieces.push(code.slice(last, m.index));
    pieces.push(<span key={m.index} className="text-tier-expert-fg">{m[0]}</span>);
    last = (m.index ?? 0) + m[0].length;
  }
  pieces.push(code.slice(last));
  return (
    <>
      {pieces}
      {comment && <span className="text-fg-subtle">{comment}</span>}
    </>
  );
}

export function CodeBlock({ lang, code, caption }: { lang: string; code: string; caption?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  };
  return (
    <figure className="my-5 overflow-hidden rounded-2xl border border-line bg-subtle/60">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-fg-subtle">{lang}</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[12px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
          <Icon icon={copied ? Tick02Icon : Copy01Icon} size={13} />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="thin-scroll overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-[1.7] text-fg">
        <code>
          {code.split("\n").map((l, i) => (
            <span key={i} className="block min-h-[1.7em]">
              <Highlighted line={l} />
            </span>
          ))}
        </code>
      </pre>
      {caption && <figcaption className="border-t border-line bg-panel px-4 py-2.5 text-[13px] text-fg-muted">{caption}</figcaption>}
    </figure>
  );
}

const TONES = {
  sen: { label: "Sen", ring: "border-accent/30 bg-accent-soft/60" },
  tip: { label: "Tip", ring: "border-success/30 bg-success/[0.07]" },
  warn: { label: "Watch out", ring: "border-streak/35 bg-streak/[0.08]" },
};

export function Callout({ tone, title, text }: { tone: "sen" | "tip" | "warn"; title: string; text: string }) {
  const t = TONES[tone];
  return (
    <aside className={cn("my-6 flex gap-3 rounded-2xl border p-4", t.ring)}>
      {tone === "sen" ? <SenMark size={26} /> : <span className={cn("mt-0.5 size-2 shrink-0 rounded-full", tone === "tip" ? "bg-success" : "bg-streak")} />}
      <div className="min-w-0 text-[14px] leading-relaxed text-fg-muted">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-fg">{tone === "sen" ? `Sen · ${title}` : `${t.label} · ${title}`}</p>
        <p className="mt-1"><Rich text={text} /></p>
      </div>
    </aside>
  );
}

export function Predict({ block }: { block: Extract<Block, { t: "predict" }> }) {
  const state = useLearn();
  const { askSenior } = useShell();
  const [picked, setPicked] = useState<number | null>(null);
  const solved = state.checks[block.id] === true;
  const wrong = picked !== null && picked !== block.answer && !solved;

  return (
    <section aria-label="Checkpoint" className="my-6 rounded-2xl border border-line bg-panel p-4 shadow-raised sm:p-5">
      <p className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-accent-fg">
        <span className="grid size-4 place-items-center rounded-full bg-accent-soft">
          <span className="size-1.5 rounded-full bg-accent" />
        </span>
        Predict first · {solved ? "+5 XP" : "5 XP"}
      </p>
      <p className="mt-2 text-[15px] font-medium leading-snug text-fg">{block.q}</p>
      <div role="radiogroup" aria-label={block.q} className="mt-3 grid gap-2 sm:grid-cols-2">
        {block.options.map((o, i) => {
          const isAnswer = i === block.answer;
          const isPick = picked === i || (solved && isAnswer);
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={isPick}
              disabled={solved}
              onClick={() => {
                setPicked(i);
                if (isAnswer) learn.check(block.id, true);
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[14px] transition-colors",
                solved && isAnswer && "border-success bg-success/10 text-fg",
                !solved && picked === i && !isAnswer && "animate-[nudge_300ms] border-danger/50 bg-danger/[0.06] text-fg",
                !isPick && "border-line text-fg-muted hover:border-line-strong hover:text-fg disabled:opacity-60 disabled:hover:border-line",
              )}
            >
              <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border text-[10.5px] font-semibold", solved && isAnswer ? "border-success bg-success text-white" : "border-line-strong text-fg-subtle")}>
                {solved && isAnswer ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> : "ABCD"[i]}
              </span>
              {o}
            </button>
          );
        })}
      </div>
      {wrong && (
        <p className="mt-3 animate-fade text-[13.5px] text-fg-muted">
          Not quite, have another look.{" "}
          <button type="button" onClick={() => askSenior(`Give me a hint: ${block.q}`)} className="font-medium text-accent-fg underline-offset-2 hover:underline">
            Ask Sen for a nudge
          </button>
        </p>
      )}
      {solved && (
        <p className="mt-3 animate-fade rounded-xl bg-subtle px-3.5 py-2.5 text-[13.5px] leading-relaxed text-fg-muted">
          <span className="font-semibold text-fg">Right. </span>
          {block.why}
        </p>
      )}
      <style>{`@keyframes nudge{20%{transform:translateX(-4px)}60%{transform:translateX(4px)}}`}</style>
    </section>
  );
}

export function VideoBlock({ block, id }: { block: Extract<Block, { t: "video" }>; id?: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure id={id} className="my-6 overflow-hidden rounded-2xl border border-line bg-panel shadow-raised">
      <div className="relative aspect-video bg-fg/90">
        {playing ? (
          <iframe
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/${block.id}?autoplay=1&rel=0`}
            title={block.title}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${block.title}`} className="group absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${block.id}/hqdefault.jpg`} alt="" className="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0f172a] shadow-pop transition-transform group-hover:scale-105">
              <Icon icon={PlayIcon} size={22} className="translate-x-0.5" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[14.5px] font-semibold leading-snug text-fg">{block.title}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-fg-subtle">
              <Icon icon={YoutubeIcon} size={14} /> {block.by} · {block.mins} min
            </p>
          </div>
        </div>
        <p className="mt-3 flex gap-2.5 rounded-xl bg-accent-soft/60 px-3 py-2.5 text-[13.5px] leading-relaxed text-fg-muted">
          <SenMark size={20} />
          <span>
            <span className="font-medium text-fg">How to watch it: </span>
            {block.watch}
          </span>
        </p>
      </figcaption>
    </figure>
  );
}

export function renderBlock(b: Block, i: number, videoId?: string) {
  switch (b.t) {
    case "p":
      return <p key={i} className="my-4 text-[16px] leading-[1.75] text-fg-muted"><Rich text={b.text} /></p>;
    case "callout":
      return <Callout key={i} {...b} />;
    case "code":
      return <CodeBlock key={i} {...b} />;
    case "viz":
      return b.kind === "bigo" ? <BigOViz key={i} /> : b.kind === "array" ? <ArrayViz key={i} /> : b.kind === "twoptr" ? <TwoPointerViz key={i} /> : <WindowViz key={i} />;
    case "predict":
      return <Predict key={i} block={b} />;
    case "video":
      return <VideoBlock key={i} block={b} id={videoId} />;
    default:
      return null;
  }
}
