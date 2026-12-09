export type DevState = "idle" | "speaking" | "listening" | "thinking" | "away";
export type DevTone = "sunset" | "seafoam" | "indigo" | "teal" | "amber";

const TONES: Record<DevTone, { mid: string; deep: string; ink: string }> = {
  sunset: { mid: "#ff8f7a", deep: "#e8604f", ink: "#3a1226" },
  seafoam: { mid: "#52dcae", deep: "#27a98a", ink: "#0d3f3d" },
  indigo: { mid: "#6b7bf5", deep: "#4553d6", ink: "#1c2170" },
  teal: { mid: "#38d3bb", deep: "#1c9aa6", ink: "#0c3446" },
  amber: { mid: "#ffab5c", deep: "#e8802e", ink: "#5a2410" },
};
/** The colour of everything that belongs to Dev: his rings, voice bars and name pill. */
export const DEV_COLOR = "#ef5f7f";

/**
 * Dev, the interviewer: one flat colour, but with character. A curious raised brow, a confident smirk with a dimple,
 * round glasses with a glint, rosy cheeks, and a pencil tucked behind his ear because he takes notes. Head only.
 * His brows lift when he listens and bounce when he talks; the smile never moves (a moving mouth never matches words).
 */
export function DevMark({ size = 120, state = "idle", tone = "sunset" }: { size?: number; state?: DevState; tone?: DevTone }) {
  const c = TONES[tone];
  const body = c.mid;
  return (
    <span className="dv" data-state={state} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="2 2 116 112" width={size} height={size} className="overflow-visible">
        <ellipse cx="60" cy="109" rx="30" ry="2.6" fill={c.mid} opacity="0.25" />
        <g className="dv-head">
          {/* the pencil behind his ear: he takes notes */}
          <g transform="rotate(24 100 62)">
            <rect x="96.5" y="16" width="7.5" height="48" rx="1.6" fill="#ffd23f" />
            <rect x="96.5" y="16" width="7.5" height="6.4" rx="1.6" fill="#ff8fa8" />
            <rect x="96.5" y="22.4" width="7.5" height="2.6" fill="#cfd3d9" />
            <path d="M98 27 V60 M102.5 27 V60" stroke="#e0ad10" strokeWidth="0.9" opacity="0.7" />
          </g>
          {/* ears */}
          <circle cx="17" cy="67" r="7.5" fill={body} />
          <circle cx="103" cy="67" r="7.5" fill={body} />
          <path d="M14.5 64.5 Q18.5 66 16.5 70.5" fill="none" stroke={c.deep} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <path d="M105.5 64.5 Q101.5 66 103.5 70.5" fill="none" stroke={c.deep} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          {/* a few curls of hair, then the head */}
          <circle cx="37" cy="24" r="11" fill={body} />
          <circle cx="60" cy="15" r="12" fill={body} />
          <circle cx="24" cy="38" r="9" fill={body} />
          <ellipse cx="60" cy="62" rx="42" ry="45" fill={body} />
          {/* rosy cheeks */}
          <ellipse cx="29" cy="77" rx="7" ry="4.6" fill={c.deep} opacity="0.32" />
          <ellipse cx="91" cy="77" rx="7" ry="4.6" fill={c.deep} opacity="0.32" />

          {/* brows: the left one is raised, curious; the right is level */}
          <path className="dv-brow" d="M31 43.5 Q41 36 54 42" fill="none" stroke={c.ink} strokeWidth="3.4" strokeLinecap="round" />
          <path className="dv-brow dv-brow-b" d="M67 45.5 Q78 43 89 46.5" fill="none" stroke={c.ink} strokeWidth="3.4" strokeLinecap="round" />

          {/* round glasses with a glint */}
          <circle cx="44" cy="58" r="12.5" fill="#fff" fillOpacity="0.28" stroke={c.ink} strokeWidth="2.4" />
          <circle cx="76" cy="58" r="12.5" fill="#fff" fillOpacity="0.28" stroke={c.ink} strokeWidth="2.4" />
          <path d="M56.5 56 Q60 52.5 63.5 56" fill="none" stroke={c.ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M35.5 53.5 Q38 50 42.5 49.2 M67.5 53.5 Q70 50 74.5 49.2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
          {/* pill eyes */}
          {[45, 77].map((cx) => (
            <g key={cx} className="dv-eye">
              <g className="dv-pupils">
                <ellipse cx={cx} cy="59" rx="2.5" ry="4" fill={c.ink} />
              </g>
            </g>
          ))}
          <g className="dv-closed" fill="none" stroke={c.ink} strokeWidth="2.6" strokeLinecap="round">
            <path d="M39.5 59 Q45 63.5 50.5 59" />
            <path d="M71.5 59 Q77 63.5 82.5 59" />
          </g>
          {/* nose, and a confident smirk with a dimple */}
          <path d="M60 64 Q65 66.5 62.5 71 L57.5 72" fill="none" stroke={c.ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M49 84 Q61 93 74 83.5" fill="none" stroke={c.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M77 80.5 Q78.6 83 76.6 85.2" fill="none" stroke={c.ink} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
}
