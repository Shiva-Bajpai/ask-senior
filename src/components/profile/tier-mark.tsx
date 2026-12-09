import { SHAPES } from "./badges";
import { tint } from "./data";
import { RATING_TIERS, type RatingTier } from "./data";
import { SHAPE_FOR } from "./tier-ladder";

export function TierMark({ tier, size = 18, ghost = false }: { tier: RatingTier; size?: number; ghost?: boolean }) {
  const shape = SHAPES[SHAPE_FOR[RATING_TIERS.findIndex((t) => t.name === tier.name)]];
  const id = `tier-mark-${tier.name}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0 overflow-visible">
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
      {ghost ? (
        <>
          <path d={shape.outer} fill="none" strokeWidth="3.4" strokeDasharray="6 6" style={{ stroke: tier.color }} />
          <path d={shape.inner} style={{ fill: tint(tier.color, 14) }} />
        </>
      ) : (
        <>
          <path d={shape.outer} fill={`url(#${id}-rim)`} />
          <path d={shape.inner} fill={`url(#${id}-face)`} />
          <circle cx="32" cy="32" r="6" style={{ fill: tier.light }} />
        </>
      )}
    </svg>
  );
}
