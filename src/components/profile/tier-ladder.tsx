import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/cn";
import { Icon } from "../ui";
import { SHAPES } from "./badges";
import { RATING_TIERS, tierFor, tint, type BadgeShape, type RatingTier } from "./data";

export const SHAPE_FOR: BadgeShape[] = ["arch", "hex", "shield", "seal"];
const NUMERALS = ["I", "II", "III", "IV"];
const TICKS = 26;
const fmt = (n: number) => n.toLocaleString("en-IN");

type State = "done" | "current" | "next" | "locked";

function Medal({ tier, index, state }: { tier: RatingTier; index: number; state: State }) {
  const shape = SHAPES[SHAPE_FOR[index]];
  const id = `ladder-${tier.name}`;
  const size = state === "current" ? 56 : 44;
  const filled = state === "done" || state === "current";

  return (
    <span className="relative grid place-items-center" style={{ width: 56, height: 56 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="overflow-visible">
        <defs>
          <linearGradient id={`${id}-rim`} x1="14" y1="4" x2="50" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: `color-mix(in oklab, ${tier.light} 78%, ${tier.color})` }} />
            <stop offset="1" style={{ stopColor: `color-mix(in oklab, ${tier.color} 55%, ${tier.deep})` }} />
          </linearGradient>
          <linearGradient id={`${id}-face`} x1="32" y1="8" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: `color-mix(in oklab, ${tier.deep} 86%, ${tier.color})` }} />
            <stop offset="1" style={{ stopColor: `color-mix(in oklab, ${tier.deep} 88%, black)` }} />
          </linearGradient>
        </defs>

        {filled ? (
          <>
            <path d={shape.outer} fill={`url(#${id}-rim)`} />
            <path d={shape.inner} fill={`url(#${id}-face)`} />
            <path d={shape.inner} fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="0.8" />
          </>
        ) : state === "next" ? (
          <>
            <path d={shape.outer} fill="none" strokeWidth="1.5" strokeDasharray="3 3.4" style={{ stroke: tier.color }} />
            <path d={shape.inner} style={{ fill: tint(tier.color, 9) }} />
          </>
        ) : (
          <>
            <path d={shape.outer} fill="none" strokeWidth="1.4" strokeDasharray="3 3.4" className="stroke-line-strong" />
            <path d={shape.inner} className="fill-subtle" />
          </>
        )}

        <text
          x="32"
          y="40"
          textAnchor="middle"
          fontSize="20"
          fontWeight="600"
          letterSpacing="-0.3"
          className={state === "locked" ? "fill-fg-subtle" : undefined}
          style={filled ? { fill: tier.light } : state === "next" ? { fill: tier.ink } : undefined}
        >
          {NUMERALS[index]}
        </text>
      </svg>

      {state === "done" && (
        <span
          className="absolute bottom-0 right-0 grid size-[17px] place-items-center rounded-full ring-[3px] ring-subtle"
          style={{ background: tier.color, color: tier.deep }}
        >
          <Icon icon={Tick02Icon} size={10} strokeWidth={3.2} />
          <span className="sr-only">Reached</span>
        </span>
      )}
    </span>
  );
}

function Meter({ from, to, fill }: { from: RatingTier; to: RatingTier; fill: number }) {
  const lit = Math.round(fill * TICKS);
  return (
    <span aria-hidden="true" className="absolute left-[calc(50%+36px)] right-[calc(-50%+36px)] top-[19px] flex h-[14px] items-center justify-between">
      {Array.from({ length: TICKS }, (_, i) => {
        const on = i < lit;
        const t = Math.round((i / (TICKS - 1)) * 100);
        return (
          <span
            key={i}
            className={cn("w-[2px] rounded-full", on ? "h-full" : fill > 0 ? "h-[10px] bg-fg/[0.14]" : "h-[8px] bg-fg/[0.09]")}
            style={on ? { background: `color-mix(in oklab, ${to.color} ${t}%, ${from.color})` } : undefined}
          />
        );
      })}
    </span>
  );
}

export function TierLadder({ rating }: { rating: number }) {
  const current = tierFor(rating);
  const currentIdx = RATING_TIERS.indexOf(current);
  const next = RATING_TIERS[currentIdx + 1];
  const pct = next ? (rating - current.from) / (next.from - current.from) : 1;

  return (
    <div className="mt-4 rounded-xl border border-line bg-subtle px-4 pb-4 pt-3.5">
      <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
        <span className="text-fg-muted">
          {next ? (
            <>
              <span className="font-semibold tabular-nums text-fg">{fmt(next.from - rating)} points</span> to reach{" "}
              <span className="font-semibold" style={{ color: next.ink }}>
                {next.name}
              </span>
            </>
          ) : (
            <span className="font-semibold text-fg">Top tier reached</span>
          )}
        </span>
        {next && <span className="font-semibold tabular-nums text-fg">{Math.round(pct * 100)}%</span>}
      </div>

      <div className="thin-scroll -mx-1 mt-4 overflow-x-auto px-1 pb-1">
        <ol className="grid min-w-[440px] grid-cols-4" aria-label="Rating tiers">
          {RATING_TIERS.map((tier, i) => {
            const state: State = i < currentIdx ? "done" : i === currentIdx ? "current" : i === currentIdx + 1 ? "next" : "locked";
            const nextTier = RATING_TIERS[i + 1];
            const fill = i < currentIdx ? 1 : i === currentIdx ? pct : 0;
            return (
              <li key={tier.name} className="relative flex flex-col items-center text-center" aria-current={state === "current" ? "step" : undefined}>
                {nextTier && <Meter from={tier} to={nextTier} fill={fill} />}
                <Medal tier={tier} index={i} state={state} />
                <span
                  className={cn("mt-2 text-[12.5px] font-semibold leading-tight", state === "locked" && "text-fg-subtle")}
                  style={state !== "locked" ? { color: tier.ink } : undefined}
                >
                  {tier.name}
                </span>
                <span className="mt-0.5 text-[11px] leading-tight tabular-nums text-fg-subtle">
                  {state === "current" ? (
                    <>
                      You · <span className="font-semibold text-fg">{fmt(rating)}</span>
                    </>
                  ) : state === "next" ? (
                    `${fmt(tier.from - rating)} to go`
                  ) : (
                    `${fmt(tier.from)}+`
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
