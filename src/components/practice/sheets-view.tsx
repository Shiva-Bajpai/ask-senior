"use client";

import { ArrowRight01Icon, Clock01Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useId, useState } from "react";
import { PROBLEM_BY_ID, SHEETS, sectionProgress, sheetProgress, type Sheet } from "@/lib/practice/data";
import { useSolved } from "@/lib/practice/store";
import { RoomArt } from "../community/art";
import { Segmented } from "../community/shared";
import { Icon } from "../ui";
import { SenBuilder } from "./sen-builder";
import { DiffBadge, Dropdown } from "./controls";
import { SheetRoute, n2 } from "./rings";

const RECOMMENDED = "placement-essentials";

function BuildWithSen() {
  return (
    <SenBuilder
      label="Build your own sheet"
      title="Build your own sheet"
      blurb="Tell Sen what to practise and for how long. Sen picks the problems and puts them in order."
      placeholder="e.g. Two pointers and sliding window, one week"
      ideas={["Arrays and strings in 2 weeks", "Placement prep, 30 problems", "Only medium graph problems"]}
      steps={["Reading the problem list", "Picking what fits", "Putting them in order"]}
      prompt={(r) => `Build me a practice sheet: ${r}. Pick problems from the list and put them in the order I should solve them.`}
      alt={{ href: "/practice/problems", label: "Or pick problems yourself" }}
    />
  );
}

type Filter = "all" | "progress" | "new" | "done";
type Kind = "all" | Sheet["tag"];

function MiniRing({ pct, complete }: { pct: number; complete: boolean }) {
  const id = useId();
  const r = 23;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-[60px] shrink-0" role="img" aria-label={`${pct}% complete`}>
      <svg viewBox="0 0 60 60" className="size-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={complete ? "#34d399" : "#00a3ff"} />
            <stop offset="1" stopColor={complete ? "#10b981" : "#8b7bff"} />
          </linearGradient>
        </defs>
        <circle cx="30" cy="30" r={r} fill="none" stroke="var(--subtle)" strokeWidth="6" />
        {pct > 0 && <circle cx="30" cy="30" r={r} fill="none" stroke={`url(#${id})`} strokeWidth="6" strokeLinecap="round" strokeDasharray={n2(c)} strokeDashoffset={n2(c * (1 - pct / 100))} className="transition-[stroke-dashoffset] duration-700" />}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[14px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{pct}<span className="ml-px mt-0.5 text-[9px] font-medium text-fg-subtle">%</span></span>
    </div>
  );
}

export function SheetsView() {
  const solved = useSolved();
  const [filter, setFilter] = useState<Filter>("all");
  const [kind, setKind] = useState<Kind>("all");

  const data = SHEETS.map((s) => ({ s, p: sheetProgress(s, solved) }));
  const shown = data.filter(({ s, p }) => {
    if (kind !== "all" && s.tag !== kind) return false;
    if (filter === "progress") return p.done > 0 && p.done < p.total;
    if (filter === "new") return p.done === 0;
    if (filter === "done") return p.done === p.total;
    return true;
  });
  const hero = [...data].filter(({ p }) => p.done > 0 && p.done < p.total).sort((a, b) => b.p.pct - a.p.pct)[0];
  const count = (f: Filter) => data.filter(({ p }) => (f === "progress" ? p.done > 0 && p.done < p.total : f === "new" ? p.done === 0 : p.done === p.total)).length;
  const heroSec = hero ? sectionProgress(hero.s, solved) : null;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">Sheets</h1>
        <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-fg-muted">Hand-picked problem lists with an order to follow. Pick one for your goal and work through it a section at a time.</p>
      </header>

      {hero && heroSec && (
        <section aria-label="Continue" className="relative mt-6 overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.28),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.2),transparent_70%)]" />
          <div className="relative grid gap-6 p-6 sm:p-7 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-8">
            <RoomArt art={hero.s.art} size={76} />
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/50">Continue where you left off</p>
              <h2 className="mt-1.5 truncate text-[28px] font-semibold leading-tight tracking-[-0.035em]">{hero.s.title}</h2>
              <p className="mt-1 text-[13.5px] text-white/60">
                Section {heroSec.current + 1} of {heroSec.parts.length} · <span className="text-white/85">{heroSec.parts[heroSec.current].title}</span>
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href={`/practice/sheets/${hero.s.slug}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                  Continue <Icon icon={ArrowRight01Icon} size={16} />
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              <SheetRoute sheet={hero.s} solved={solved} />
            </div>
          </div>
        </section>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">All sheets</h2>
          <span className="text-[12.5px] tabular-nums text-fg-subtle">{shown.length}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Filter sheets"
            value={filter}
            onChange={setFilter}
            options={[
              { id: "all", label: "All" },
              { id: "progress", label: "In progress", count: count("progress") },
              { id: "new", label: "Not started", count: count("new") },
              { id: "done", label: "Completed", count: count("done") },
            ]}
          />
          <Dropdown label="Type" value={kind} onChange={setKind} width={180} options={[{ id: "all", label: "All" }, { id: "Placements", label: "Placements" }, { id: "Topic", label: "Topic" }]} />
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
          <p className="text-[14.5px] font-medium text-fg">No sheets here</p>
          <p className="mx-auto mt-1 max-w-[40ch] text-[13px] text-fg-muted">Nothing matches this filter yet. Try another view.</p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {shown.map(({ s, p }) => {
            const complete = p.done === p.total;
            const inProgress = p.done > 0 && !complete;
            return (
              <li key={s.slug}>
                <Link href={`/practice/sheets/${s.slug}`} className="group grid items-center gap-4 rounded-2xl border border-line bg-panel p-5 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-raised sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-5">
                  <RoomArt art={s.art} size={56} />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-fg">{s.title}</h3>
                      {s.slug === RECOMMENDED && (
                        <span className="inline-flex h-5 items-center gap-1 rounded-full bg-accent-soft px-2 text-[11px] font-semibold text-accent-fg">
                          <Icon icon={SparklesIcon} size={10} /> For your goal
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[12.5px] text-fg-subtle">
                      <span className="rounded-md bg-subtle px-1.5 py-px font-medium text-fg-muted">{s.tag}</span>
                      <span>by {s.by}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{p.total} problems</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums"><Icon icon={Clock01Icon} size={12} /> ~{p.hours}h</span>
                    </p>
                    <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-fg-muted">{s.blurb}</p>
                    {inProgress && p.next && (
                      <p className="mt-2.5 flex items-center gap-2 text-[12.5px] text-fg-subtle">
                        Next
                        <span className="font-medium text-fg">{PROBLEM_BY_ID[p.next].title}</span>
                        <DiffBadge d={PROBLEM_BY_ID[p.next].diff} />
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    <MiniRing pct={p.pct} complete={complete} />
                    <Icon icon={ArrowRight01Icon} size={16} className="text-fg-subtle transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-fg sm:hidden" />
                  </div>
                </Link>
              </li>
            );
          })}

          {filter === "all" && kind === "all" && (
            <li>
              <BuildWithSen />
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
