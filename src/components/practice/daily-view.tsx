"use client";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { PROBLEM_BY_ID } from "@/lib/practice/data";
import { useSolved } from "@/lib/practice/store";
import { useNow } from "@/lib/use-now";
import { useUser } from "@/lib/use-user";
import { useShell } from "../shell/shell-context";
import { EmptyState } from "../empty-art";
import { StreakArt } from "../community/art";
import { SenLive } from "../sen-live";
import { Icon } from "../ui";
import { n2 } from "./rings";
import { StreakBadge } from "./streak-badge";
import type { ViewerBadge } from "./badge-viewer";

const BadgeViewer = dynamic(() => import("./badge-viewer").then((m) => m.BadgeViewer), { ssr: false });
import { DiffBadge } from "./controls";

const TODAY_ID = "three-sum";
const PAST_IDS = ["max-subarray", "valid-parentheses", "binary-search", "coin-change", "two-sum", "house-robber", "climbing-stairs"];
const MISSED_IDS = ["container-water", "rotated-search"];

/** Today's date, the month grid and the time left, all from the real clock. Sample history is laid out relative to today. */
function calendar(now: Date, fresh: boolean) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const day = now.getDate();
  const names = { weekday: now.toLocaleDateString("en-US", { weekday: "long" }), month: now.toLocaleDateString("en-US", { month: "long" }), monthShort: now.toLocaleDateString("en-US", { month: "short" }), year: y, day };
  const midnight = new Date(y, m, day + 1);
  const mins = Math.max(0, Math.round((midnight.getTime() - now.getTime()) / 60_000));
  const base = { offset: (new Date(y, m, 1).getDay() + 6) % 7, days: new Date(y, m + 1, 0).getDate() };
  const before = Array.from({ length: day - 1 }, (_, i) => i + 1);
  const missed: number[] = fresh ? [] : before.filter((d) => d === 3 || d === 6);
  const frozen: number[] = fresh ? [] : before.filter((d) => d === 12);
  const solved: number[] = fresh ? [] : before.filter((d) => !missed.includes(d) && !frozen.includes(d));
  const past = fresh ? [] : PAST_IDS.map((id, k) => ({ day: day - 1 - k, id })).filter((p) => p.day >= 1);
  const earlier = fresh ? [] : missed.filter((d) => d < day - 7).map((d, i) => ({ day: d, id: MISSED_IDS[i % MISSED_IDS.length] }));
  return { today: names, left: { hours: Math.floor(mins / 60), mins: mins % 60 }, month: { ...base, solved, frozen, missed }, past, earlier };
}

const BADGES = [
  { n: 7, name: "Ember", kind: "ember" as const },
  { n: 14, name: "Blaze", kind: "blaze" as const },
  { n: 30, name: "Comet", kind: "comet" as const },
  { n: 60, name: "Crown", kind: "crown" as const },
  { n: 100, name: "Diamond", kind: "diamond" as const },
];

function FlameMark({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12.3 2.3c.7 3.4 5.2 5 5.2 10a5.5 5.5 0 0 1-11 0c0-2.2 1.2-3.5 2.2-4.5.3 1.4 1 2.2 1.9 2.4-.4-2.8.4-5.3 1.7-7.9Z" />
    </svg>
  );
}

function SnowMark({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
      <path d="M9.6 4.8 12 6.6l2.4-1.8M9.6 19.2 12 17.4l2.4 1.8" />
    </svg>
  );
}

function StreakGauge({ streak, goal }: { streak: number; goal: number }) {
  const id = useId();
  const w = 148;
  const h = 100;
  const cx = w / 2;
  const cy = 76;
  const r = 62;
  const pct = Math.min(1, streak / goal);
  const len = Math.PI * r;
  const kx = cx - r * Math.cos(Math.PI * pct);
  const ky = cy - r * Math.sin(Math.PI * pct);
  return (
    <div className="relative shrink-0" style={{ width: w, height: h }} role="img" aria-label={`${streak} day streak, goal ${goal}`}>
      <svg viewBox={`0 0 ${w} ${h}`} className="size-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fbbf24" />
            <stop offset="1" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="var(--line-strong)" strokeOpacity="0.55" strokeWidth="11" strokeLinecap="round" />
        {pct > 0 && <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={`url(#${id})`} strokeWidth="11" strokeLinecap="round" strokeDasharray={n2(len)} strokeDashoffset={n2(len * (1 - pct))} className="transition-[stroke-dashoffset] duration-700" />}
        <circle cx={n2(kx)} cy={n2(ky)} r="6.5" fill="var(--panel)" stroke={pct > 0 ? "#ea580c" : "var(--line-strong)"} strokeWidth="3" />
        <text x={cx - r} y={cy + 25} textAnchor="middle" fontSize="10" fill="var(--fg-subtle)">0</text>
        <text x={cx + r} y={cy + 25} textAnchor="middle" fontSize="10" fill="var(--fg-subtle)">{goal}</text>
      </svg>
      <div className="absolute inset-x-0 bottom-3 text-center">
        <span className="block text-[34px] font-semibold leading-none tabular-nums tracking-[-0.05em] text-fg">{streak}</span>
        <span className="mt-1 block text-[11px] text-fg-subtle">day streak</span>
      </div>
    </div>
  );
}

function TimeRing({ left: LEFT }: { left: { hours: number; mins: number } }) {
  const N = 24;
  const lit = Math.ceil(LEFT.hours + LEFT.mins / 60);
  const size = 132;
  const mid = size / 2;
  return (
    <div className="relative size-[132px] shrink-0" role="img" aria-label={`${LEFT.hours} hours ${LEFT.mins} minutes left today`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full" aria-hidden="true">
        {Array.from({ length: N }, (_, i) => {
          const a = ((i * 360) / N - 90) * (Math.PI / 180);
          const on = i >= N - lit;
          return <line key={i} x1={n2(mid + 46 * Math.cos(a))} y1={n2(mid + 46 * Math.sin(a))} x2={n2(mid + 61 * Math.cos(a))} y2={n2(mid + 61 * Math.sin(a))} stroke={on ? "#fbbf24" : "white"} strokeOpacity={on ? 1 : 0.16} strokeWidth="4" strokeLinecap="round" />;
        })}
        <circle cx={mid} cy={mid} r="38" fill="white" fillOpacity="0.05" />
        <circle cx={mid} cy={mid} r="38" fill="none" stroke="white" strokeOpacity="0.1" />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="text-[19px] font-semibold leading-none tabular-nums tracking-[-0.03em]">{LEFT.hours}h {LEFT.mins}m</span>
        <span className="mt-1.5 text-[11.5px] text-white/50">left today</span>
      </div>
    </div>
  );
}

export function DailyView() {
  const solved = useSolved();
  const { askSenior } = useShell();
  const [view, setView] = useState<number | null>(null);
  const currentUser = useUser();
  const isNew = currentUser.isNew;
  // A new learner gets a gentle first question, an empty calendar and the first badge as the goal.
  const now = useNow();
  const cal = calendar(now, isNew);
  const TODAY = cal.today;
  const MONTH = cal.month;
  const PAST = cal.past;
  const EARLIER_MISSED = cal.earlier;
  const NEXT_BADGE = isNew ? 7 : 14;
  const todayId = isNew ? "two-sum" : TODAY_ID;
  const p = PROBLEM_BY_ID[todayId];
  const done = solved.has(todayId);
  const streak = currentUser.streak + (done ? 1 : 0);
  const keptDays = [...MONTH.solved, ...MONTH.frozen, ...(done ? [TODAY.day] : [])].sort((x, y) => x - y);
  const keptCount = keptDays.length;
  const badgeState = (n: number): "earned" | "next" | "locked" => (n <= streak ? "earned" : n === NEXT_BADGE ? "next" : "locked");
  const viewerBadges: ViewerBadge[] = BADGES.map((b) => {
    const st = badgeState(b.n);
    return { ...b, state: st, status: st === "earned" ? "Earned" : st === "next" ? `${Math.max(0, b.n - streak)} days to go` : "Locked", blurb: st === "earned" ? `You kept a ${b.n}-day streak. Nicely done.` : `This is how it will look once you earn it. Solve one question a day for ${b.n} days in a row to unlock it.` };
  });
  let longestRun = 0;
  let run = 0;
  keptDays.forEach((d, i) => {
    run = i > 0 && keptDays[i - 1] === d - 1 ? run + 1 : 1;
    longestRun = Math.max(longestRun, run);
  });

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">Daily question</h1>
        <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-fg-muted">One problem a day, picked for where you are right now. Solve it before midnight to keep your streak alive.</p>
      </header>

      <section aria-label="Today's question" className="relative mt-6 overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.28),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.2),transparent_70%)]" />
        <div className="relative grid md:grid-cols-[184px_minmax(0,1fr)_auto]">
          <div className="flex items-center gap-4 border-b border-dashed border-white/15 bg-white/[0.04] px-6 py-4 md:flex-col md:justify-center md:gap-1 md:border-b-0 md:border-r md:py-6 md:text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">{TODAY.weekday}</span>
            <span className="text-[44px] font-semibold leading-none tracking-[-0.05em] md:text-[68px]">{TODAY.day}</span>
            <span className="text-[13px] text-white/55">{TODAY.month} {TODAY.year}</span>
          </div>

          <div className="min-w-0 px-6 py-6 sm:px-7 md:self-center">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/50">
              {done ? "Completed today" : "Today's question"}
            </p>
            <h2 className="mt-1.5 text-[28px] font-semibold leading-tight tracking-[-0.035em]">{p.title}</h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12.5px]">
              <DiffBadge d={p.diff} />
              <span className="rounded-md bg-white/10 px-2 py-0.5 font-medium text-white/80">{p.topic}</span>
              <span className="text-white/45">~25 min</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="text-white/45">{p.acc}% acceptance</span>
              {!isNew && <><span aria-hidden="true" className="text-white/25">·</span><span className="text-white/45">1,284 solved today</span></>}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={`/practice/problems/${p.id}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                {done ? "Review solution" : "Solve now"} <Icon icon={ArrowRight01Icon} size={16} />
              </Link>
              <button type="button" onClick={() => askSenior(done ? `I solved today's daily question, "${p.title}". Can you show me another way to think about it?` : `Give me a small nudge for today's daily question, "${p.title}", without the full answer.`)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 pl-3 pr-4 text-[13.5px] font-medium text-white ring-1 ring-white/15 transition-colors hover:bg-white/15">
                <SenLive size={26} /> {done ? "Another way to see it" : "Need a nudge? Ask Sen"}
              </button>
            </div>
          </div>

          <div className="hidden self-center pr-8 md:block">
            <TimeRing left={cal.left} />
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">

        <div className="flex min-w-0 flex-col gap-4">
        <section aria-label="Previous questions" className="flex flex-1 flex-col overflow-hidden rounded-xl border border-line bg-panel">
          <div className="flex items-baseline justify-between border-b border-line px-4 py-3.5">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Previous questions</h2>
            <span className="text-[12.5px] tabular-nums text-fg-subtle">{PAST.filter((x) => MONTH.solved.includes(x.day)).length} solved{isNew ? "" : " · 1 freeze"}</span>
          </div>
          {PAST.length === 0 && (
            <div className="grid flex-1 place-items-center"><EmptyState art="daily" title="Your first question is today's" message="Solve it and it moves here, with every day after it." /></div>
          )}
          <ul>
            {PAST.map((x, i) => {
              const pr = PROBLEM_BY_ID[x.id];
              const frozen = MONTH.frozen.includes(x.day);
              const ok = MONTH.solved.includes(x.day) || (!frozen && solved.has(x.id));
              return (
                <li key={x.id} className={cn("group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-subtle/40", i > 0 && "border-t border-line")}>
                  <span className="flex h-[54px] w-12 shrink-0 flex-col overflow-hidden rounded-xl border border-line bg-subtle text-center" title={frozen ? "Freeze used" : ok ? "Solved" : "Missed"}>
                    <span className={cn("py-0.5 text-[8.5px] font-bold uppercase tracking-[0.14em] text-white", frozen ? "bg-accent" : ok ? "bg-success" : "bg-streak")}>{TODAY.monthShort}</span>
                    <span className="grid flex-1 place-items-center text-[19px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-fg">{x.day}</span>
                  </span>

                  <div className="min-w-0 flex-1">
                    <Link href={`/practice/problems/${pr.id}`} className="block truncate text-[14.5px] font-medium text-fg hover:text-accent-fg">{pr.title}</Link>
                    <p className="mt-0.5 truncate text-[12.5px] text-fg-subtle">{pr.topic.toLowerCase() === pr.pattern.toLowerCase() ? pr.topic : `${pr.topic} · ${pr.pattern}`}</p>
                  </div>

                  <span className="hidden w-[84px] shrink-0 justify-center sm:flex"><DiffBadge d={pr.diff} /></span>

                  <span className="flex w-[124px] shrink-0 justify-end whitespace-nowrap">
                    {frozen ? (
                      <span className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-semibold text-accent-fg"><SnowMark size={13} /> Freeze used</span>
                    ) : ok ? (
                      <Link href={`/practice/problems/${pr.id}`} className="inline-flex h-8 items-center rounded-lg px-2.5 text-[12.5px] font-semibold text-success transition-colors hover:bg-success/10">Solved</Link>
                    ) : (
                      <Link href={`/practice/problems/${pr.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-streak/40 bg-streak/10 px-3 text-[12.5px] font-semibold text-streak transition-colors hover:border-streak hover:bg-streak/15">
                        Catch up <Icon icon={ArrowRight01Icon} size={12} />
                      </Link>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          {EARLIER_MISSED.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-streak/[0.06] px-4 py-3">
            <p className="text-[13px] text-fg-muted"><span className="font-semibold text-fg">{EARLIER_MISSED.length} earlier days</span> were missed ({TODAY.monthShort} {EARLIER_MISSED.map((m) => m.day).reverse().join(`, ${TODAY.monthShort} `)}).</p>
            <Link href={`/practice/problems/${EARLIER_MISSED[0].id}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-streak/40 bg-streak/10 px-3 text-[12.5px] font-semibold text-streak transition-colors hover:border-streak hover:bg-streak/15">
              Catch up <Icon icon={ArrowRight01Icon} size={12} />
            </Link>
          </div>}
        </section>

          <section aria-label="Streak badges" className="rounded-xl border border-line bg-panel p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Streak badges</h2>
              <span className="text-[12.5px] tabular-nums text-fg-subtle">{BADGES.filter((b) => b.n <= streak).length} of {BADGES.length} earned</span>
            </div>
            <ul className="mt-4 grid grid-cols-5 gap-2">
              {BADGES.map((b, bi) => {
                const state = badgeState(b.n);
                return (
                  <li key={b.n}>
                    <button type="button" onClick={() => setView(bi)} aria-label={`View ${b.name} badge in 3D`} className="group flex w-full flex-col items-center rounded-xl px-1 py-1.5 text-center transition-colors hover:bg-subtle/60 focus-visible:bg-subtle/60">
                      <div className="relative grid place-items-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105">
                        {state === "earned" && <span aria-hidden="true" className="pointer-events-none absolute size-14 rounded-full bg-streak/30 blur-xl" />}
                        <StreakBadge kind={b.kind} state={state} size={62} />
                      </div>
                      <p className="mt-2 text-[12.5px] font-semibold text-fg">{b.name}</p>
                      <p className="text-[11px] tabular-nums text-fg-subtle">{b.n} days</p>
                      <p className={cn("mt-0.5 text-[11.5px] font-medium", state === "earned" ? "text-success" : state === "next" ? "text-streak" : "text-fg-subtle")}>
                        {state === "earned" ? "Earned" : state === "next" ? `${Math.max(0, b.n - streak)} to go` : "Locked"}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-4" aria-label="Streak">
          <section className="rounded-xl border border-line bg-panel p-4">
            <div className="flex items-center justify-between gap-4">
              <StreakGauge streak={streak} goal={NEXT_BADGE} />
              <dl className="flex flex-1 flex-col gap-3 border-l border-line pl-4 text-[12.5px]">
                <div><dt className="text-fg-subtle">Best streak</dt><dd className="mt-0.5 text-[18px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{currentUser.bestStreak}</dd></div>
                <div><dt className="text-fg-subtle">Freezes left</dt><dd className="mt-0.5 text-[18px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{currentUser.freezes}</dd></div>
              </dl>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-lg bg-subtle px-3 py-2.5">
              <StreakArt size={28} />
              <p className="min-w-0 text-[13px] leading-snug text-fg-muted">
                <span className="font-semibold text-fg">{Math.max(0, NEXT_BADGE - streak)} days</span> to your {NEXT_BADGE}-day badge
              </p>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5" aria-label="This week">
              {currentUser.week.map((d, i) => {
                const on = d.state === "done" || (d.state === "today" && done);
                return (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        "grid h-9 w-full max-w-[30px] place-items-center rounded-lg",
                        on ? "bg-gradient-to-b from-[#fbbf24] to-[#ea580c] text-white shadow-[0_2px_6px_-1px_rgb(234_88_12/0.5)]" : d.state === "frozen" ? "bg-accent-soft text-accent-fg ring-1 ring-inset ring-accent/30" : d.state === "none" ? "bg-subtle" : "border border-dashed border-streak/60",
                      )}
                    >
                      {on && <FlameMark size={16} />}
                      {d.state === "frozen" && <SnowMark size={15} />}
                    </span>
                    <span className={cn("text-[10.5px] font-medium", d.state === "today" ? "text-streak" : "text-fg-subtle")}>{d.day === "Today" ? "Now" : d.day[0]}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-panel p-4">
            <h2 className="whitespace-nowrap text-[15px] font-semibold leading-none tracking-[-0.02em] text-fg">
              {TODAY.month} <span className="font-medium text-fg-subtle">{TODAY.year}</span>
            </h2>
            <p className="mt-1.5 whitespace-nowrap text-[12px] tabular-nums text-fg-subtle">
              <span className="font-semibold text-fg">{keptCount}</span> kept · <span className="font-semibold text-fg">{MONTH.missed.length}</span> missed · best run <span className="font-semibold text-fg">{longestRun}</span>
            </p>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={i} className="pb-0.5 text-[10.5px] font-medium text-fg-subtle">{d}</span>
              ))}
              {Array.from({ length: MONTH.offset }, (_, i) => <span key={`o${i}`} />)}
              {Array.from({ length: MONTH.days }, (_, i) => {
                const n = i + 1;
                const isToday = n === TODAY.day;
                const frozen = MONTH.frozen.includes(n);
                const kept = MONTH.solved.includes(n) || frozen || (isToday && done);
                const missed = MONTH.missed.includes(n);
                const future = n > TODAY.day;
                return (
                  <span
                    key={n}
                    className={cn(
                      "grid h-7 place-items-center rounded-md text-[12px] tabular-nums transition-colors",
                      isToday && !kept && "bg-accent font-semibold text-on-accent",
                      kept && !frozen && "bg-streak/15 font-semibold text-streak",
                      frozen && "bg-accent-soft font-semibold text-accent-fg",
                      missed && "border border-dashed border-line-strong text-fg-subtle",
                      future && "text-fg-subtle/40",
                      !kept && !missed && !isToday && !future && "text-fg-muted",
                    )}
                  >
                    {frozen ? <SnowMark size={12} /> : n}
                  </span>
                );
              })}
            </div>

            <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] text-fg-subtle">
              <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-streak/30" /> Solved</li>
              <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-accent-soft ring-1 ring-inset ring-accent/40" /> Freeze</li>
              <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border border-dashed border-line-strong" /> Missed</li>
              <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-accent" /> Today</li>
            </ul>
          </section>
        </aside>
      </div>
      {view !== null && <BadgeViewer badges={viewerBadges} start={view} onClose={() => setView(null)} />}
    </div>
  );
}
