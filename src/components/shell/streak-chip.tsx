"use client";

import { FireIcon, SnowIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { usePopover } from "@/lib/use-popover";
import { useUser } from "@/lib/use-user";
import { Flame } from "../flame";
import { Icon, popoverPanel } from "../ui";

const BADGE_DAYS = 7;

/** What a brand-new learner sees: not an empty counter, but how the streak starts and what the first reward is. */
function FreshStreak({ week, onGo }: { week: { day: string; state: string }[]; onGo: () => void }) {
  return (
    <div className="p-3.5">
      <div className="flex items-center gap-2.5">
        <span className="opacity-50 grayscale">
          <Flame size={24} animated={false} />
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold leading-tight tracking-[-0.01em] text-fg">Light your first flame</p>
          <p className="mt-0.5 text-[12px] leading-tight text-fg-muted">Finish one lesson or problem today.</p>
        </div>
      </div>

      <ol className="mt-3 grid grid-cols-7 gap-1" aria-label="This week">
        {week.map((d) => {
          const today = d.state === "today";
          return (
            <li key={d.day} className="flex flex-col items-center gap-1">
              <span className={cn("grid h-7 w-full place-items-center rounded-md", today ? "border border-dashed border-streak/70 bg-streak/[0.08] text-streak" : "bg-subtle")}>
                {today && <Icon icon={FireIcon} size={12} />}
              </span>
              <span className={cn("text-[10px] font-medium", today ? "text-fg" : "text-fg-subtle")}>{today ? "Today" : d.day[0]}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-fg">First badge: Ember</span>
          <span className="tabular-nums text-fg-subtle">0 / {BADGE_DAYS} days</span>
        </div>
        <div className="mt-1.5 flex gap-1" role="img" aria-label={`0 of ${BADGE_DAYS} days`}>
          {Array.from({ length: BADGE_DAYS }, (_, i) => (
            <span key={i} className="h-1 flex-1 rounded-full bg-fg/10" />
          ))}
        </div>
      </div>

      <Link href="/practice/daily" onClick={onGo} className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg text-[13px] font-semibold btn-primary">
        Start today&apos;s question
      </Link>
    </div>
  );
}

export function StreakChip() {
  const pop = usePopover();
  const u = useUser();
  const todayDone = u.week[u.week.length - 1].state !== "today";
  const fresh = u.streak === 0;

  return (
    <div {...pop.rootProps} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={fresh ? "No streak yet. Finish a session today to start one" : `${u.streak}-day streak${todayDone ? "" : ", today not done yet"}`}
        {...pop.triggerProps}
        className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-line bg-panel pl-1.5 pr-2.5 text-[13.5px] font-semibold tabular-nums text-fg shadow-raised transition-colors hover:border-line-strong hover:bg-subtle aria-expanded:border-line-strong aria-expanded:bg-subtle"
      >
        <span className={fresh ? "opacity-45 grayscale" : undefined}>
          <Flame size={21} animated={!fresh} />
        </span>
        <span className={fresh ? "text-fg-muted" : undefined}>{u.streak}</span>
      </button>

      {pop.open && (
        <div
          {...pop.panelProps}
          role="dialog"
          aria-label="Streak"
          className={cn(popoverPanel, "right-0 top-full mt-2 w-[290px] origin-top-right overflow-hidden p-0")}
        >
          {fresh ? (
            <FreshStreak week={u.week} onGo={() => pop.close(false)} />
          ) : (
            <>
          <div className="relative flex items-end justify-between px-4 pb-3 pt-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">Streak</p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <span className="text-[40px] font-semibold leading-none tabular-nums tracking-[-0.05em] text-fg">
                  {u.streak}
                </span>
                <span className="text-[13px] font-medium text-fg-muted">days</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 text-right">
              <Flame size={30} />
              <p className="text-[11px] text-fg-subtle">
                Best <span className="font-semibold text-fg-muted">{u.bestStreak}</span>
              </p>
            </div>
          </div>

          <ol className="grid grid-cols-7 gap-1.5 px-4 pb-4" aria-label="This week">
            {u.week.map((d) => (
              <li key={d.day} className="flex flex-col items-center gap-1.5">
                <span
                  title={d.state === "frozen" ? "Saved by a streak freeze" : d.state === "today" ? "Not done yet" : d.state === "none" ? "No activity" : "Done"}
                  className={cn(
                    "grid h-11 w-full place-items-end justify-items-center rounded-lg pb-1.5",
                    d.state === "done" &&
                      "bg-gradient-to-t from-streak to-[color-mix(in_oklab,var(--streak)_55%,transparent)] text-white",
                    d.state === "frozen" && "bg-accent-soft text-accent-fg",
                    d.state === "today" && "border border-dashed border-streak/60 text-streak",
                    d.state === "none" && "bg-subtle",
                  )}
                >
                  {d.state === "done" && <span aria-hidden="true" className="size-1.5 rounded-full bg-white/90" />}
                  {d.state === "frozen" && <Icon icon={SnowIcon} size={11} />}
                  {d.state === "today" && <Icon icon={FireIcon} size={11} />}
                </span>
                <span className={cn("text-[10px] font-medium", d.state === "today" ? "text-fg" : "text-fg-subtle")}>
                  {d.day === "Today" ? "Now" : d.day[0]}
                </span>
              </li>
            ))}
          </ol>

          <Link
            href="/me/profile"
            onClick={() => pop.close(false)}
            className="group flex items-center justify-between border-t border-line bg-subtle/60 px-4 py-2.5 text-[12px] text-fg-muted transition-colors hover:bg-subtle hover:text-fg"
          >
            <span>
              {fresh ? (
                <span className="font-medium text-fg">Finish one session to start your streak</span>
              ) : todayDone ? (
                <span className="font-medium text-fg">Today is safe</span>
              ) : (
                <>
                  <span className="font-semibold text-fg">{u.minutesToKeepStreak} min</span> to keep it alive
                </>
              )}
            </span>
            <span className="flex items-center gap-1 text-accent-fg">
              {Array.from({ length: u.freezes }, (_, i) => (
                <Icon key={i} icon={SnowIcon} size={12} />
              ))}
            </span>
          </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
