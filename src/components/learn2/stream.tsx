"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Rich } from "../learn/blocks";
import "./learn2.css";

const q = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(q);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export const useReducedMotion = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(q).matches,
    () => true,
  );

/** Close any half-typed **bold** or `code` so partial text never flashes stray markers. */
function closeMarks(s: string) {
  let out = s;
  if ((out.match(/\*\*/g)?.length ?? 0) % 2) out += "**";
  if ((out.match(/`/g)?.length ?? 0) % 2) out += "`";
  return out;
}

/** Streams text in word by word like a model answering. Calls onDone once, and `onTick` as it grows (to keep the scroll pinned). */
export function StreamText({ text, instant = false, onDone, onTick, speed = 22 }: { text: string; instant?: boolean; onDone?: () => void; onTick?: () => void; speed?: number }) {
  const reduced = useReducedMotion();
  const skip = instant || reduced;
  const words = useMemo(() => text.split(/(\s+)/), [text]);
  const [n, setN] = useState(skip ? words.length : 0);
  const done = useRef(skip);
  const cb = useRef({ onDone, onTick });
  useEffect(() => {
    cb.current = { onDone, onTick };
  });

  useEffect(() => {
    if (skip) {
      if (!done.current) {
        done.current = true;
        cb.current.onDone?.();
      }
      return;
    }
    const total = words.length;
    const id = setInterval(() => {
      setN((c) => {
        const next = Math.min(total, c + 2);
        if (next >= total) {
          clearInterval(id);
          if (!done.current) {
            done.current = true;
            queueMicrotask(() => cb.current.onDone?.());
          }
        }
        return next;
      });
      cb.current.onTick?.();
    }, speed);
    return () => clearInterval(id);
  }, [skip, speed, words]);

  // run once on mount for instant text so parents learn it is complete
  useEffect(() => {
    if (skip && done.current) cb.current.onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = words.slice(0, n).join("");
  const finished = n >= words.length;
  return (
    <>
      {shown.split("\n\n").map((para, i, arr) => (
        <p key={i} className={i > 0 ? "mt-3" : undefined}>
          <Rich text={closeMarks(para)} />
          {!finished && i === arr.length - 1 && <span className="l2-stream-caret" aria-hidden="true" />}
        </p>
      ))}
    </>
  );
}

export type ThinkKind = "thinking" | "searching" | "writing" | "checking";

/** Works out what kind of work a status phrase describes, so it gets its own animation. */
export function kindOf(text: string): ThinkKind {
  const t = text.toLowerCase();
  if (/search|dig|look|find|scan|pull|read|map|hunt/.test(t)) return "searching";
  if (/writ|draft|word|put it|phras|compos|explain|sketch/.test(t)) return "writing";
  if (/check|note|verif|updat|compar|grad|mark/.test(t)) return "checking";
  return "thinking";
}

function Indicator({ kind }: { kind: ThinkKind }) {
  if (kind === "searching") return <span className="l2-radar" aria-hidden="true" />;
  if (kind === "writing")
    return (
      <span className="l2-pen" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
    );
  if (kind === "checking") return <span className="l2-checkring" aria-hidden="true" />;
  return (
    <span className="l2-dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

/** Cycles through short "what Sen is doing" phrases. Each phrase animates according to the kind of work it describes. */
export function Thinking({ steps, onKind }: { steps: string[]; onKind?: (k: ThinkKind) => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (steps.length < 2) return;
    const id = setInterval(() => setI((c) => Math.min(c + 1, steps.length - 1)), 850);
    return () => clearInterval(id);
  }, [steps]);
  const kind = kindOf(steps[i]);
  useEffect(() => {
    onKind?.(kind);
  }, [kind, onKind]);
  return (
    <div role="status" aria-label={`${steps[i]}…`}>
      <div className="flex items-center gap-2.5">
        <Indicator kind={kind} />
        <p key={i} className="sen-shimmer l2-rise text-[14px] font-medium">
          {steps[i]}…
        </p>
      </div>
      {kind === "writing" && (
        <div className="mt-3 flex max-w-[420px] flex-col gap-2" aria-hidden="true">
          <span className="l2-draft l2-shimmer-line w-full" />
          <span className="l2-draft l2-shimmer-line w-4/5" style={{ animationDelay: "0.25s" }} />
        </div>
      )}
    </div>
  );
}
