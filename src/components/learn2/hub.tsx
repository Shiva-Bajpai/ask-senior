"use client";

import { ArrowRight01Icon, Idea01Icon, PlayIcon, Quiz01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ALL_LESSONS } from "@/lib/learn/dsa";
import { CONCEPTS } from "@/lib/learn2/graph";
import { nextLesson } from "@/lib/learn2/roadmap";
import { l2, shakyConcepts, useL2 } from "@/lib/learn2/store";
import { currentUser } from "@/lib/user";
import { Icon } from "../ui";
import { useShell } from "../shell/shell-context";
import { Composer } from "./composer";
import { SenOrb } from "./sen-orb";
import "./learn2.css";

const ORDER = ALL_LESSONS.map((l) => l.slug);

function useHubData() {
  const state = useL2();
  const router = useRouter();
  const { askSenior } = useShell();
  const name = state.profile?.name ?? currentUser.name.split(" ")[0];
  const onboarded = !!state.profile;
  const upNext = nextLesson(state.done, state.mastery, ORDER);
  const lesson = ALL_LESSONS.find((l) => l.slug === upNext);
  const shaky = shakyConcepts(state.mastery, 1)[0];
  const greet = useSyncExternalStore(
    () => () => {},
    () => {
      const h = new Date().getHours();
      return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    },
    () => "Hello",
  );

  const go = (text: string) => {
    const t = text.toLowerCase();
    const hit = CONCEPTS.find((c) => c.lesson && t.includes(c.label.toLowerCase().split(" ")[0]));
    if (hit?.lesson) router.push(`/learn/session/${hit.lesson}`);
    else if (/today|next|what should/.test(t) && upNext) router.push(`/learn/session/${upNext}`);
    else askSenior(text);
  };

  return { state, router, askSenior, name, onboarded, lesson, shaky, greet, go };
}

/** "Let Sen get to know you" (until onboarded) and the big "What are we learning?" prompt. */
export function HubHero() {
  const { router, askSenior, name, onboarded, lesson, greet, go } = useHubData();
  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Ask Sen" className="l2-brand relative overflow-hidden rounded-3xl border border-line bg-panel p-5 sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 size-[360px] rounded-full bg-[radial-gradient(closest-side,rgb(0_163_255/0.13),transparent)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 size-[300px] rounded-full bg-[radial-gradient(closest-side,rgb(56_189_248/0.1),transparent)]" />
        <div className="relative">
          <div className="flex items-center gap-4">
            <SenOrb size={54} />
            <div className="min-w-0">
              <p className="text-[14px] text-fg-muted">
                {greet}, {name}
              </p>
              <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">
                <span className="l2-ai-text">What are we learning?</span>
              </h1>
            </div>
          </div>
          <Composer
            size="lg"
            beam
            chipsBelow
            className="mt-5 w-full text-left"
            onSubmit={go}
            placeholder={lesson && onboarded ? `Pick up with “${lesson.title}”, or ask anything…` : "Teach me two pointers, or ask anything…"}
            chips={[
              { label: lesson ? `Continue: ${lesson.title}` : "Start a session", primary: true, icon: PlayIcon, onPick: () => lesson && router.push(`/learn/session/${lesson.slug}`) },
              { label: "Teach me two pointers", icon: Idea01Icon, onPick: () => go("Teach me two pointers") },
              { label: "Quiz me on what I learned", icon: Quiz01Icon, onPick: () => askSenior("Quiz me on what I learned this week") },
            ]}
          />
        </div>
      </section>

    </div>
  );
}

/** Shown in the side rail until Sen has met you: a light card, not a banner that pushes the day down. */
export function OnboardCard() {
  const { onboarded } = useHubData();
  if (onboarded) return null;
  return (
    <section aria-label="Let Sen get to know you" className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center gap-3">
        <SenOrb size={40} />
        <div className="min-w-0">
          <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Let Sen get to know you</h2>
          <p className="text-[12.5px] text-fg-subtle">Two minutes, and the plan fits you.</p>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">Tap what you already know on a map, and Sen builds your day around it.</p>
      <div className="mt-3.5 flex flex-col gap-2">
        <Link href="/meet-sen" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-accent-soft text-[13.5px] font-semibold text-accent-fg transition-colors hover:bg-accent hover:text-white">
          Meet Sen <Icon icon={ArrowRight01Icon} size={15} />
        </Link>
        <button type="button" onClick={() => l2.fastForward()} className="h-9 rounded-xl text-[12.5px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
          Or try a demo with a month of progress
        </button>
      </div>
    </section>
  );
}
