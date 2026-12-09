"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Clock01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { PROBLEM_BY_ID, sectionProgress, sheetProgress, type Sheet } from "@/lib/practice/data";
import { practice, useSolved } from "@/lib/practice/store";
import { RoomArt } from "../community/art";
import { SenLive } from "../sen-live";
import { useShell } from "../shell/shell-context";
import { Icon } from "../ui";
import { DiffBadge } from "./controls";
import { SheetRoute } from "./rings";

export function SheetDetail({ sheet }: { sheet: Sheet }) {
  const solved = useSolved();
  const { askSenior } = useShell();
  const p = sheetProgress(sheet, solved);
  const sec = sectionProgress(sheet, solved);
  const [closed, setClosed] = useState<string[]>([]);
  const toggle = (t: string) => setClosed((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]));
  const complete = p.done === p.total;
  const nextTitle = p.next ? PROBLEM_BY_ID[p.next].title : null;
  const started = p.done > 0;

  const solvedMix = { Easy: 0, Medium: 0, Hard: 0 };
  sheet.sections.flatMap((s) => s.ids).forEach((id) => solved.has(id) && (solvedMix[PROBLEM_BY_ID[id].diff] += 1));

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link href="/practice/sheets" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-subtle transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> Sheets
      </Link>

      <section aria-label={sheet.title} className="relative mt-3 overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.28),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.2),transparent_70%)]" />
        <div className="relative grid gap-6 p-6 sm:p-7 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-8">
          <RoomArt art={sheet.art} size={76} />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-white/55">
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-medium text-white/80">{sheet.tag}</span>
              <span>by {sheet.by}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{p.total} problems</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums"><Icon icon={Clock01Icon} size={12} /> ~{p.hours}h</span>
            </p>
            <h1 className="mt-2 text-[30px] font-semibold leading-tight tracking-[-0.035em]">{sheet.title}</h1>
            <p className="mt-1.5 max-w-[52ch] text-[14px] leading-relaxed text-white/60">{sheet.blurb}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              {p.next ? (
                <Link href={`/practice/problems/${p.next}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                  {p.done ? "Continue" : "Start"} <Icon icon={ArrowRight01Icon} size={16} />
                </Link>
              ) : (
                <span className="inline-flex h-11 items-center gap-2 rounded-xl bg-success/20 px-5 text-[14px] font-semibold text-[#6ee7b7]">
                  <Icon icon={Tick02Icon} size={16} strokeWidth={2.6} /> Sheet completed
                </span>
              )}
              <button
                type="button"
                onClick={() => askSenior(complete ? `I finished the "${sheet.title}" sheet. What should I practise next?` : started ? `I'm ${p.done} of ${p.total} through the "${sheet.title}" sheet. Next up is "${nextTitle}". Give me a nudge on how to approach it, not the answer.` : `I'm about to start the "${sheet.title}" sheet. How should I work through it?`)}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 pl-3 pr-4 text-[13.5px] font-medium text-white ring-1 ring-white/15 transition-colors hover:bg-white/15"
              >
                <SenLive size={26} /> {complete ? "What's next?" : started ? "Ask Sen about the next one" : "How should I start?"}
              </button>
            </div>
          </div>
          <div className="hidden md:block">
            <SheetRoute sheet={sheet} solved={solved} />
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col gap-4">
          {sheet.sections.map((s, si) => {
            const part = sec.parts[si];
            const done = part.done === part.total;
            const isCurrent = !complete && si === sec.current;
            const isClosed = closed.includes(s.title);
            return (
              <section key={s.title} id={`sec-${si}`} aria-label={s.title} className="scroll-mt-6 overflow-hidden rounded-xl border border-line bg-panel">
                <button type="button" aria-expanded={!isClosed} onClick={() => toggle(s.title)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-subtle/40">
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums", done ? "bg-success text-white" : isCurrent ? "border-2 border-accent text-accent-fg" : "border border-line-strong text-fg-subtle")}>
                    {done ? <Icon icon={Tick02Icon} size={13} strokeWidth={3.2} /> : si + 1}
                  </span>
                  <h2 className="flex-1 text-[15px] font-semibold tracking-[-0.01em] text-fg">{s.title}</h2>
                  <span className={cn("text-[12.5px] tabular-nums", done ? "font-medium text-success" : "text-fg-subtle")}>{part.done} / {part.total}</span>
                  <Icon icon={ArrowRight01Icon} size={15} className={cn("text-fg-subtle transition-transform", !isClosed && "rotate-90")} />
                </button>
                {!isClosed && (
                  <ul className="divide-y divide-line border-t border-line">
                    {s.ids.map((id) => {
                      const pr = PROBLEM_BY_ID[id];
                      const on = solved.has(id);
                      const next = id === p.next;
                      return (
                        <li key={id} className={cn("group flex items-center gap-3 px-4 py-3 transition-colors", next ? "bg-accent-soft/40" : "hover:bg-subtle/40")}>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={on}
                            aria-label={`Mark ${pr.title} as ${on ? "not solved" : "solved"}`}
                            onClick={() => practice.toggle(id)}
                            className={cn("grid size-5 shrink-0 place-items-center rounded-md border transition-colors", on ? "border-success bg-success text-white" : "border-line-strong hover:border-fg-subtle")}
                          >
                            {on && <Icon icon={Tick02Icon} size={12} strokeWidth={3.2} />}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-2">
                              <Link href={`/practice/problems/${id}`} className={cn("truncate text-[14px] font-medium hover:text-accent-fg", on ? "text-fg-subtle" : "text-fg")}>{pr.title}</Link>
                              {next && <span className="shrink-0 rounded bg-accent px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.04em] text-on-accent">Up next</span>}
                            </p>
                            <p className="truncate text-[12.5px] text-fg-subtle">{pr.pattern}</p>
                          </div>
                          <DiffBadge d={pr.diff} />
                          <Link
                            href={`/practice/problems/${id}`}
                            className={cn(
                              "hidden h-8 items-center rounded-lg px-3 text-[12.5px] font-medium transition-[opacity,background-color] sm:inline-flex",
                              next ? "btn-primary font-semibold" : "border border-line text-fg-muted hover:bg-hover hover:text-fg",
                            )}
                          >
                            {on ? "Review" : "Solve"}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start" aria-label="Sheet overview">
          <section className="rounded-xl border border-line bg-panel p-4">
            <h2 className="text-[13.5px] font-semibold text-fg">Sections</h2>
            <ol className="mt-3 flex flex-col gap-0.5">
              {sheet.sections.map((s, i) => {
                const part = sec.parts[i];
                const done = part.done === part.total;
                return (
                  <li key={s.title}>
                    <a href={`#sec-${i}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors hover:bg-hover">
                      <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-full text-[10px] font-semibold tabular-nums", done ? "bg-success text-white" : "border border-line-strong text-fg-subtle")}>
                        {done ? <Icon icon={Tick02Icon} size={10} strokeWidth={3.2} /> : i + 1}
                      </span>
                      <span className={cn("min-w-0 flex-1 truncate", done ? "text-fg-subtle" : "text-fg-muted")}>{s.title}</span>
                      <span className="shrink-0 text-[12px] tabular-nums text-fg-subtle">{part.done}/{part.total}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-xl border border-line bg-panel p-4">
            <h2 className="text-[13.5px] font-semibold text-fg">Difficulty</h2>
            <dl className="mt-3 flex flex-col gap-3">
              {(["Easy", "Medium", "Hard"] as const).filter((d) => p.mix[d] > 0).map((d) => (
                <div key={d}>
                  <dt className="flex items-baseline justify-between text-[12.5px]">
                    <span className="flex items-center gap-1.5 text-fg-muted"><span className={cn("size-2 rounded-full", d === "Easy" ? "bg-success" : d === "Medium" ? "bg-streak" : "bg-danger")} />{d}</span>
                    <span className="tabular-nums text-fg-subtle">{solvedMix[d]} / {p.mix[d]}</span>
                  </dt>
                  <dd className="mt-1.5 h-1 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                    <div className={cn("h-full rounded-full", d === "Easy" ? "bg-success" : d === "Medium" ? "bg-streak" : "bg-danger")} style={{ width: `${(solvedMix[d] / p.mix[d]) * 100}%` }} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
