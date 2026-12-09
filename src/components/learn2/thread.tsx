"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SenOrb } from "./sen-orb";
import { StreamText, Thinking, type ThinkKind } from "./stream";
import "./learn2.css";

/** One Sen turn: the orb, a brief "thinking" beat, then the words streaming in. Children (widgets) appear once the words are done. */
export function SenBubble({
  text,
  steps = ["Thinking"],
  delay = 650,
  instant = false,
  onDone,
  onTick,
  mood,
  children,
  className,
}: {
  text?: string;
  steps?: string[];
  delay?: number;
  instant?: boolean;
  onDone?: () => void;
  onTick?: () => void;
  /** "cheer": Sen is pleased, so the orb hops and throws confetti. */
  mood?: "cheer";
  children?: ReactNode;
  className?: string;
}) {
  const [phase, setPhase] = useState<"think" | "say" | "done">(instant || delay === 0 ? "say" : "think");

  // each status phrase gets about 0.8s on screen so you can see what Sen is up to
  const think = Math.max(delay, steps.length > 1 ? Math.min(steps.length, 3) * 800 : delay);

  useEffect(() => {
    if (phase !== "think") return;
    const id = setTimeout(() => setPhase("say"), think);
    return () => clearTimeout(id);
  }, [phase, think]);

  const [kind, setKind] = useState<ThinkKind>("thinking");

  const finish = () => {
    setPhase("done");
    onDone?.();
  };

  return (
    <div className={cn("l2-rise flex gap-3", className)}>
      <div className="pt-0.5">
        <SenOrb size={32} state={phase === "think" ? (kind === "searching" ? "searching" : "thinking") : mood === "cheer" ? "cheer" : phase === "say" ? "speaking" : "idle"} />
      </div>
      <div className="min-w-0 flex-1">
        {phase === "think" ? (
          <div className="pt-1.5">
            <Thinking steps={steps} onKind={setKind} />
          </div>
        ) : (
          <>
            {text && (
              <div className="text-[15.5px] leading-[1.7] text-fg">
                <StreamText text={text} instant={instant} onDone={finish} onTick={onTick} />
              </div>
            )}
            {!text && phase === "say" && <Done onDone={finish} />}
            {(phase === "done" || !text) && children && <div className="l2-rise mt-3">{children}</div>}
          </>
        )}
      </div>
    </div>
  );
}

function Done({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export function YouBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("l2-rise flex justify-end", className)}>
      <div className="max-w-[88%] rounded-2xl rounded-br-md bg-subtle px-4 py-2.5 text-[15px] leading-relaxed text-fg ring-1 ring-line">{children}</div>
    </div>
  );
}
