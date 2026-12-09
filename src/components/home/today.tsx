"use client";

import { AiMagicIcon, Clock01Icon, Flag02Icon, Settings02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { usePopover } from "@/lib/use-popover";
import { currentUser } from "@/lib/user";
import { useShell } from "../shell/shell-context";
import { ASSISTANT_NAME, Icon, SenMark, popoverPanel } from "../ui";
import { ChapterArt } from "./chapter-art";
import { HomeHeader, useDateLabel, useGreeting } from "./header";
import { goal, plan as seed, type PlanTask } from "./data";

export function ActiveToday({ rail, bare = false, main }: { rail: ReactNode; bare?: boolean; main?: ReactNode }) {
  const [tasks, setTasks] = useState(seed);
  const [goalMinutes, setGoalMinutes] = useState(goal.minutes);
  const greeting = useGreeting();
  const dateLabel = useDateLabel();

  const minutes = Math.min(
    goalMinutes,
    goal.doneBeforePlan + tasks.filter((t) => t.done).reduce((s, t) => s + t.minutes, 0),
  );
  const reached = minutes >= goalMinutes;
  const remaining = goalMinutes - minutes;
  const current = tasks.find((t) => !t.done);
  const toggle = (id: string) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  return (
    <>
      {!bare && (
        <HomeHeader
          eyebrow={dateLabel}
          title={`${greeting}, ${currentUser.name.split(" ")[0]}`}
          mood={reached ? "happy" : "focus"}
          status={<TodayStatus minutes={minutes} goalMinutes={goalMinutes} reached={reached} />}
          sen={
            reached ? (
              <>
                <span className="font-medium text-fg">Goal hit for today.</span> Anything more is a bonus, and 9 to 11 pm is
                when you&apos;re sharpest.
              </>
            ) : (
              <>
                You&apos;re <span className="font-medium text-fg">{remaining} minutes</span> from today&apos;s goal.
                {current &&
                  (current.minutes >= remaining ? (
                    <> Finishing your {current.label.toLowerCase()} gets you there.</>
                  ) : (
                    <> Start with your {current.label.toLowerCase()}, it takes about {current.minutes} min.</>
                  ))}
              </>
            )
          }
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {main ?? (
          <PlanCard
            tasks={tasks}
            currentId={current?.id}
            onToggle={toggle}
            reached={reached}
            remaining={remaining}
            goalMinutes={goalMinutes}
            onGoalChange={setGoalMinutes}
          />
        )}
        <aside aria-label="More for today" className="flex min-w-0 flex-col gap-4">
          {rail}
        </aside>
      </div>
    </>
  );
}

function GoalRing({ value, reached }: { value: number; reached: boolean }) {
  const size = 52;
  const stroke = 4;
  const r = (size - stroke) / 2 - 1;
  const c = 2 * Math.PI * r;
  const angle = value * 2 * Math.PI - Math.PI / 2;
  const kx = size / 2 + r * Math.cos(angle);
  const ky = size / 2 + r * Math.sin(angle);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id="goal-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={reached ? "#34d399" : "#7dd3fc"} />
            <stop offset="1" stopColor={reached ? "#059669" : "#0090e6"} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-fg/[0.07]" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#goal-arc)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        {!reached && value > 0.04 && (
          <circle
            cx={kx}
            cy={ky}
            r={3.4}
            strokeWidth={1.5}
            className="fill-white stroke-[#0090e6] drop-shadow-[0_1px_1px_rgb(0_0_0/0.2)] transition-all duration-700 ease-out"
          />
        )}
      </svg>
      <span className="absolute inset-0 grid place-items-center">
        {reached ? (
          <span className="grid size-6 place-items-center rounded-full bg-success text-white">
            <Icon icon={Tick02Icon} size={13} strokeWidth={2.6} />
          </span>
        ) : (
          <span className="text-[11.5px] font-semibold tabular-nums tracking-[-0.02em] text-fg">
            {Math.round(value * 100)}
            <span className="text-[9px] text-fg-subtle">%</span>
          </span>
        )}
      </span>
    </div>
  );
}

export function TodayStatus({
  minutes,
  goalMinutes,
  reached,
  label,
}: {
  minutes: number;
  goalMinutes: number;
  reached: boolean;
  label?: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-4 self-start rounded-2xl border border-line bg-panel py-2.5 pl-2.5 pr-4 md:self-auto">
      <div className="flex items-center gap-3">
        <GoalRing value={minutes / goalMinutes} reached={reached} />
        <div>
          <p className="text-[15px] font-semibold leading-tight tabular-nums text-fg">
            {minutes}
            <span className="font-normal text-fg-subtle"> / {goalMinutes} min</span>
          </p>
          <p className="text-[12px] text-fg-subtle">{reached ? "Daily goal done" : (label ?? "Daily goal")}</p>
        </div>
      </div>
    </div>
  );
}

const TIME_OPTIONS = [15, 30, 60, 120];

function AdjustPlan({ value, onChange }: { value: number; onChange: (m: number) => void }) {
  const pop = usePopover();
  return (
    <div {...pop.rootProps} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        {...pop.triggerProps}
        className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg aria-expanded:border-line-strong aria-expanded:bg-subtle aria-expanded:text-fg"
      >
        <Icon icon={Settings02Icon} size={13} />
        Adjust plan
      </button>
      {pop.open && (
        <div {...pop.panelProps} role="menu" aria-label="Adjust plan" className={cn(popoverPanel, "bottom-full right-0 mb-2 w-[264px] origin-bottom-right p-3")}>
          <p className="text-[12px] font-medium text-fg-subtle">Daily time</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {TIME_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                role="menuitemradio"
                aria-checked={m === value}
                onClick={() => {
                  onChange(m);
                  pop.close();
                }}
                className={cn(
                  "h-8 rounded-lg border text-[13px] font-medium tabular-nums transition-colors focus-visible:outline-offset-1",
                  m === value ? "border-transparent bg-fg text-panel" : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {m}m
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-snug text-fg-subtle">
            <span className="mt-px">
              <SenMark size={14} />
            </span>
            {ASSISTANT_NAME} rebuilds the rest of today around this.
          </p>
        </div>
      )}
    </div>
  );
}

function PlanCard({
  tasks,
  currentId,
  onToggle,
  reached,
  remaining,
  goalMinutes,
  onGoalChange,
}: {
  tasks: PlanTask[];
  currentId?: string;
  onToggle: (id: string) => void;
  reached: boolean;
  remaining: number;
  goalMinutes: number;
  onGoalChange: (m: number) => void;
}) {
  const done = tasks.filter((t) => t.done).length;
  const left = tasks.filter((t) => !t.done).reduce((s, t) => s + t.minutes, 0);

  const alreadyMet = goal.doneBeforePlan >= goalMinutes;
  let cumulative = goal.doneBeforePlan;
  let goalIndex = alreadyMet ? -1 : tasks.findIndex((t) => (cumulative += t.minutes) >= goalMinutes);
  if (!alreadyMet && goalIndex < 0) goalIndex = tasks.length;
  const hasBonus = alreadyMet || goalIndex < tasks.length;
  const showMarker = hasBonus && (alreadyMet || goalIndex < tasks.length - 1);

  const marker = (
    <li key="goal-marker" className="relative grid grid-cols-[22px_minmax(0,1fr)] gap-x-4">
      <span aria-hidden="true" className="absolute bottom-0 left-[10.5px] top-0 w-px bg-line" />
      <span aria-hidden="true" className="relative z-10 mt-2.5 grid size-[22px] place-items-center rounded-full bg-panel">
        <span className="grid size-full place-items-center rounded-full bg-accent-soft text-accent-fg">
          <Icon icon={Flag02Icon} size={12} />
        </span>
      </span>
      <div className="flex items-center gap-3 border-b border-line py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-fg">{alreadyMet ? "Your daily goal is already done" : "Your daily goal is done after this"}</p>
          <p className="mt-0.5 text-[12px] text-fg-subtle">Everything below is optional bonus.</p>
        </div>
        <span className="inline-flex h-6 shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase leading-none tracking-wider text-accent-fg">
          <Icon icon={AiMagicIcon} size={12} />
          Bonus
        </span>
      </div>
    </li>
  );

  return (
    <section aria-labelledby="plan-heading" className="rounded-2xl border border-line bg-panel">
      <header className="flex items-baseline justify-between gap-3 px-5 pb-1 pt-4 sm:px-6">
        <h2 id="plan-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-fg">
          Today&apos;s plan
        </h2>
        <p className="text-[12.5px] tabular-nums text-fg-subtle">
          {done === tasks.length ? "All done" : reached ? `Goal reached · ${left} min of bonus left` : `${remaining} min to your goal`}
        </p>
      </header>

      <ol className="px-5 pb-3 sm:px-6">
        {showMarker && alreadyMet && marker}
        {tasks.flatMap((t, i) => [
          <PlanRow
            key={t.id}
            task={t}
            current={t.id === currentId}
            first={i === 0}
            last={i === tasks.length - 1}
            bonus={hasBonus && i > goalIndex}
            onToggle={() => onToggle(t.id)}
          />,
          showMarker && !alreadyMet && i === goalIndex ? marker : null,
        ])}
      </ol>

      <footer className="flex items-center gap-2 border-t border-line px-5 py-3 text-[12.5px] text-fg-subtle sm:px-6">
        <SenMark size={16} />
        <span className="flex-1">Planned by {ASSISTANT_NAME} from your goal, pace and weak spots.</span>
        <AdjustPlan value={goalMinutes} onChange={onGoalChange} />
      </footer>
    </section>
  );
}

function StatusIcon({ task: t, current, onToggle }: { task: PlanTask; current: boolean; onToggle: () => void }) {
  const state = t.done ? "Done" : current ? "In progress" : "Not started";
  const r = 8.5;
  const c = 2 * Math.PI * r;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={t.done}
      aria-label={`${t.title}: ${state}. Completes automatically; press to mark it ${t.done ? "not done" : "done"} yourself.`}
      title={`${state}. Completes on its own when you finish. Click to mark it yourself.`}
      className="relative z-10 mt-[15px] grid size-[22px] place-items-center rounded-full bg-panel"
    >
      {t.done ? (
        <span className="grid size-[22px] place-items-center rounded-full bg-accent text-white">
          <Icon icon={Tick02Icon} size={12} strokeWidth={2.6} />
        </span>
      ) : current ? (
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r={r} fill="none" strokeWidth="2.5" className="stroke-accent/25" />
          <circle
            cx="11"
            cy="11"
            r={r}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - (t.progress ?? 8) / 100)}
            transform="rotate(-90 11 11)"
            className="stroke-accent"
          />
          <circle cx="11" cy="11" r="2.2" className="fill-accent" />
        </svg>
      ) : (
        <span className="size-[22px] rounded-full border-[1.5px] border-dashed border-line-strong" />
      )}
    </button>
  );
}

function PlanRow({
  task: t,
  current,
  first,
  last,
  bonus,
  onToggle,
}: {
  task: PlanTask;
  current: boolean;
  first: boolean;
  last: boolean;
  bonus: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="group relative grid grid-cols-[22px_minmax(0,1fr)] gap-x-4">
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-[10.5px] w-px bg-line",
          first ? "top-[26px]" : "top-0",
          last ? "h-[26px]" : "bottom-0",
          first && last && "hidden",
        )}
      />
      <StatusIcon task={t} current={current} onToggle={onToggle} />
      {current ? <CurrentTask task={t} /> : <CompactTask task={t} bonus={bonus} />}
    </li>
  );
}

function CompactTask({ task: t, bonus }: { task: PlanTask; bonus: boolean }) {
  return (
    <div className="relative flex min-w-0 items-center gap-3 border-b border-line py-3.5 group-last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span className={cn("truncate text-[14px] font-medium", t.done ? "text-fg-subtle line-through decoration-line-strong" : "text-fg")}>
            {t.title}
          </span>
          {bonus && !t.done && (
            <span className="shrink-0 rounded border border-line px-1 py-px text-[10px] font-semibold uppercase tracking-wide text-fg-subtle">Bonus</span>
          )}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-fg-subtle">
          <span>
            {t.label} · {t.meta}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Icon icon={Clock01Icon} size={12} />
            {t.minutes}m
          </span>
          {t.kind === "practice" && t.problems && (
            <span className="inline-flex gap-1" aria-label={t.problems.map((p) => `${p.name}, ${p.difficulty}`).join("; ")}>
              {t.problems.map((p) => (
                <span key={p.name} title={`${p.name} · ${p.difficulty}`} className={cn("size-1.5 rounded-full", DIFFICULTY_DOT[p.difficulty])} />
              ))}
            </span>
          )}
          {t.kind === "daily" && t.difficulty && (
            <span className="inline-flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", DIFFICULTY_DOT[t.difficulty])} />
              {t.difficulty}
            </span>
          )}
        </p>
        {!t.done && (
          <p className="mt-1 flex items-center gap-1.5 text-[12px] text-fg-subtle">
            <SenMark size={12} />
            <span className="truncate">{t.reason}</span>
          </p>
        )}
      </div>
      {!t.done && (
        <Link
          href={t.href}
          className="inline-flex h-7 shrink-0 items-center rounded-lg border border-line px-2.5 text-[12.5px] font-medium text-fg-muted transition-colors after:absolute after:inset-0 hover:border-line-strong hover:bg-subtle hover:text-fg"
        >
          {t.cta}
        </Link>
      )}
    </div>
  );
}

const DIFFICULTY_DOT = { Easy: "bg-success", Medium: "bg-streak", Hard: "bg-danger" } as const;

function CurrentTask({ task: t }: { task: PlanTask }) {
  const { toggleSenior } = useShell();
  const actions = (
    <>
        <Link
          href={t.href}
          className="inline-flex h-9 items-center rounded-lg px-4 text-[13.5px] font-medium transition-colors btn-primary"
        >
          {t.cta}
        </Link>
        <button
          type="button"
          onClick={toggleSenior}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-panel px-3 text-[13.5px] font-medium text-fg transition-colors hover:border-fg-subtle hover:bg-subtle"
        >
          <SenMark size={16} />
          Ask {ASSISTANT_NAME} about this
        </button>
    </>
  );
  return (
    <div className="animate-fade border-b border-line pb-5 pt-3 group-last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-accent-fg">Up next · {t.label}</p>
          <h3 className="mt-1 text-[18px] font-semibold leading-snug tracking-[-0.02em] text-fg">{t.title}</h3>
          <p className="mt-0.5 text-[13px] text-fg-subtle">{t.meta}</p>
          <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-snug text-fg-muted">
            <span className="mt-0.5">
              <SenMark size={13} />
            </span>
            {t.reason}
          </p>
        </div>
        <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[12px] font-medium tabular-nums text-fg-muted">
          <Icon icon={Clock01Icon} size={12} />
          {t.minutes} min
        </span>
      </div>

      <div className="mt-4">
        {t.kind === "chapter" && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative aspect-[11/6] w-full shrink-0 overflow-hidden rounded-xl bg-[#0f172a] sm:w-[220px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.08)_1px,transparent_0)] bg-[length:12px_12px]"
              />
              <div aria-hidden="true" className="absolute -right-10 -top-14 size-36 rounded-full bg-[#00a3ff]/20 blur-2xl" />
              <div className="relative h-full p-1">
                <ChapterArt />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] leading-relaxed text-fg-muted">{t.note}</p>
              <div className="mt-3 flex items-center gap-3">
                <div
                  className="flex h-4 flex-1 items-center justify-between"
                  role="img"
                  aria-label={`${t.progress}% of the chapter done`}
                >
                  {Array.from({ length: 40 }, (_, i) => (
                    <span
                      key={i}
                      className={cn("h-full w-[3px] rounded-full", i < Math.round(((t.progress ?? 0) / 100) * 40) ? "bg-accent" : "bg-fg/[0.14]")}
                    />
                  ))}
                </div>
                <span className="text-[12px] font-medium tabular-nums text-fg-muted">{t.progress}%</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">{actions}</div>
            </div>
          </div>
        )}

        {t.kind === "practice" && t.problems && (
          <ul className="grid gap-2 sm:grid-cols-2">
            {t.problems.map((p) => (
              <li key={p.name} className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2 text-[13px]">
                <span className={cn("size-1.5 shrink-0 rounded-full", DIFFICULTY_DOT[p.difficulty])} />
                <span className="min-w-0 flex-1 truncate text-fg">{p.name}</span>
                <span className="text-[11.5px] text-fg-subtle">{p.difficulty}</span>
              </li>
            ))}
          </ul>
        )}

        {t.kind === "daily" && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-fg">
              <span className={cn("size-1.5 rounded-full", DIFFICULTY_DOT[t.difficulty ?? "Medium"])} />
              {t.difficulty}
            </span>
            {t.tags?.map((tag) => (
              <span key={tag} className="rounded-md border border-line px-1.5 py-0.5 text-[12px] text-fg-muted">
                {tag}
              </span>
            ))}
            <span className="flex min-w-[160px] flex-1 items-center gap-2 text-[12px] text-fg-subtle">
              Solve rate
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-subtle">
                <span className="block h-full rounded-full bg-fg-subtle" style={{ width: `${t.solveRate}%` }} />
              </span>
              <span className="tabular-nums text-fg-muted">{t.solveRate}%</span>
            </span>
          </div>
        )}

        {t.kind === "revision" && <p className="text-[13.5px] leading-relaxed text-fg-muted">{t.note}</p>}
      </div>

      {t.kind !== "chapter" && <div className="mt-5 flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
