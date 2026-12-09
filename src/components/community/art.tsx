import { useId } from "react";

export type RoomArtKind = "night" | "graph" | "grid" | "flag" | "panel" | "book" | "sunrise";

const PALETTE: Record<RoomArtKind, [string, string]> = {
  night: ["#6366f1", "#312e81"],
  graph: ["#34d399", "#0d9488"],
  grid: ["#38bdf8", "#0369a1"],
  flag: ["#fb923c", "#c2410c"],
  panel: ["#a78bfa", "#6d28d9"],
  book: ["#fbbf24", "#b45309"],
  sunrise: ["#fb7185", "#be123c"],
};

export const TRACK_ART: Record<string, RoomArtKind> = { DSA: "graph", Contests: "flag", Placements: "panel", Semester: "book" };

export function RoomArt({ art, size = 44 }: { art: RoomArtKind; size?: number }) {
  const id = useId();
  const [a, b] = PALETTE[art];
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className="shrink-0 drop-shadow-[0_2px_4px_rgb(15_23_42/0.25)]">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="0.25" cy="0.15" r="0.9">
          <stop offset="0" stopColor="white" stopOpacity="0.38" />
          <stop offset="0.6" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill={`url(#${id}g)`} />
      <rect width="44" height="44" rx="12" fill={`url(#${id}s)`} />
      <rect x="0.5" y="0.5" width="43" height="43" rx="11.5" fill="none" stroke="white" strokeOpacity="0.28" />

      {art === "night" && (
        <g>
          <path d="M26.5 9.5a13 13 0 1 0 8 22.8 10.6 10.6 0 0 1-8-22.8Z" fill="#fde68a" />
          <path d="m13 11 .9 2.1 2.1.9-2.1.9L13 17l-.9-2.1L10 14l2.1-.9Z" fill="white" />
          <circle cx="34" cy="13" r="1.4" fill="white" fillOpacity="0.9" />
          <circle cx="31" cy="35" r="1" fill="white" fillOpacity="0.7" />
        </g>
      )}
      {art === "graph" && (
        <g strokeLinecap="round">
          <path d="M22 12 12 31M22 12l10 19M12 31h20" stroke="white" strokeOpacity="0.65" strokeWidth="2" fill="none" />
          <circle cx="22" cy="12" r="5" fill="white" />
          <circle cx="12" cy="31" r="4.4" fill="#a7f3d0" />
          <circle cx="32" cy="31" r="4.4" fill="#a7f3d0" />
          <circle cx="22" cy="12" r="2" fill="#0d9488" />
        </g>
      )}
      {art === "grid" && (
        <g>
          {[0, 1, 2].flatMap((r) =>
            [0, 1, 2].map((c) => {
              const on = (r === 0 && c === 0) || (r === 1 && c <= 1) || (r === 2 && c >= 1);
              return <rect key={`${r}${c}`} x={10 + c * 8.5} y={10 + r * 8.5} width="7" height="7" rx="2" fill="white" fillOpacity={on ? 0.95 : 0.28} />;
            }),
          )}
          <path d="M13.5 13.5v8.5h8.5v8.5h8.5" stroke="#0369a1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
      {art === "flag" && (
        <g>
          <path d="M14 34V10" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14 11.5c5-2.6 8 2.6 14 0v12c-6 2.6-9-2.6-14 0Z" fill="white" />
          <path d="M20 12.7v11.4M26 13v11.4" stroke="#c2410c" strokeOpacity="0.22" strokeWidth="2.6" />
          <circle cx="14" cy="34" r="2.2" fill="#fed7aa" />
        </g>
      )}
      {art === "panel" && (
        <g>
          <path d="M9 11.5a3.5 3.5 0 0 1 3.5-3.5h14A3.5 3.5 0 0 1 30 11.5v7a3.5 3.5 0 0 1-3.5 3.5H18l-5 4v-4a3.5 3.5 0 0 1-4-3.5Z" fill="white" />
          <path d="M14 13h12M14 17h7" stroke="#6d28d9" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M33 19.5h1.5a3.5 3.5 0 0 1 3.5 3.5v6a3.5 3.5 0 0 1-3.5 3.5V36l-4.5-3.5H22a3.5 3.5 0 0 1-3-1.7" fill="#ddd6fe" fillOpacity="0.9" />
        </g>
      )}
      {art === "book" && (
        <g>
          <path d="M22 13c-3-2.2-7-2.6-11.5-1.8v19.6c4.500-.8 8.500-.4 11.500 1.8Z" fill="white" />
          <path d="M22 13c3-2.2 7-2.6 11.500-1.8v19.600c-4.500-.8-8.500-.4-11.500 1.800Z" fill="#fef3c7" />
          <path d="M14 16.500c2-.2 4 0 6 .8M14 21c2-.2 4 0 6 .8M24 17.300c2-.8 4-1 6-.8M24 21.800c2-.8 4-1 6-.8" stroke="#b45309" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M22 13v20" stroke="#b45309" strokeOpacity="0.3" strokeWidth="1.2" />
        </g>
      )}
      {art === "sunrise" && (
        <g>
          <path d="M8 31h28" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 31a9 9 0 0 1 18 0Z" fill="#fde68a" />
          <path d="M22 13.500v3.500M10.500 19l2.500 2.200M33.500 19 31 21.200M6 27h3M35 27h3" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 36h20" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export type ChapterArtKind = "heap" | "bigo" | "arrays" | "hash" | "pointers" | "bsearch" | "linked" | "stack" | "tree";

const CHAPTER_PALETTE: Record<ChapterArtKind, [string, string]> = {
  heap: ["#f87171", "#b91c1c"],
  bigo: ["#818cf8", "#4338ca"],
  arrays: ["#38bdf8", "#0369a1"],
  hash: ["#f472b6", "#be185d"],
  pointers: ["#a78bfa", "#6d28d9"],
  bsearch: ["#34d399", "#047857"],
  linked: ["#fbbf24", "#b45309"],
  stack: ["#fb923c", "#c2410c"],
  tree: ["#2dd4bf", "#0f766e"],
};

export function ChapterArt({ art, size = 52, muted = false }: { art: ChapterArtKind; size?: number; muted?: boolean }) {
  const id = useId();
  const [a, b] = muted ? ["#64748b", "#334155"] : CHAPTER_PALETTE[art];
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className="shrink-0 drop-shadow-[0_2px_4px_rgb(15_23_42/0.22)]">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="0.25" cy="0.15" r="0.9">
          <stop offset="0" stopColor="white" stopOpacity="0.38" />
          <stop offset="0.6" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill={`url(#${id}g)`} />
      <rect width="44" height="44" rx="12" fill={`url(#${id}s)`} />
      <rect x="0.5" y="0.5" width="43" height="43" rx="11.5" fill="none" stroke="white" strokeOpacity="0.28" />

      {art === "bigo" && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 9v25h25" stroke="white" strokeOpacity="0.45" strokeWidth="1.6" />
          <path d="M11 32c7 0 11-3 14-9s5-12 9-14" stroke="white" strokeWidth="2.8" />
          <circle cx="34" cy="9.5" r="3" fill="white" stroke="none" />
          <path d="M11 28c6 0 12-1 18-3" stroke="white" strokeOpacity="0.4" strokeWidth="2" />
        </g>
      )}
      {art === "arrays" && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={7 + i * 8.2} y="15" width="7" height="14" rx="2" fill="white" fillOpacity={i === 1 ? 1 : 0.42} />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={9.2 + i * 8.2} y="32" width="2.6" height="2.6" rx="1.3" fill="white" fillOpacity="0.6" />
          ))}
          <path d="M22 9.5l-3 3.6h6z" fill="#e0f2fe" />
        </g>
      )}
      {art === "hash" && (
        <g strokeLinecap="round" fill="none">
          <path d="M17.5 10l-3.2 24M28.5 10l-3.2 24M9 18h26M8 27h26" stroke="white" strokeWidth="2.8" />
          <circle cx="22" cy="22.5" r="2.2" fill="#fbcfe8" stroke="none" />
        </g>
      )}
      {art === "pointers" && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={6.5 + i * 6.2} y="25" width="5" height="9" rx="1.8" fill="white" fillOpacity={i === 0 || i === 4 ? 1 : 0.38} stroke="none" />
          ))}
          <path d="M9 14.5l2.6 3 2.6-3" stroke="white" strokeWidth="2.2" />
          <path d="M30 14.5l2.6 3 2.6-3" stroke="#ddd6fe" strokeWidth="2.2" />
          <path d="M15.5 11.5c4.2-2.4 8.8-2.4 13 0" stroke="white" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="2 2.6" />
        </g>
      )}
      {art === "bsearch" && (
        <g>
          {[7, 12.5, 18, 23.5, 29].map((h, i) => (
            <rect key={i} x={8 + i * 5.6} y={34 - h} width="4" height={h} rx="1.6" fill="white" fillOpacity={i === 2 ? 1 : 0.4} />
          ))}
          <path d="M22.8 8v28" stroke="#d1fae5" strokeWidth="1.4" strokeDasharray="2.2 2.4" strokeLinecap="round" />
        </g>
      )}
      {art === "linked" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M15.6 22h3.2M27 22h3.2" stroke="white" strokeWidth="2.4" fill="none" />
          <path d="M18.2 19.4l2.6 2.6-2.6 2.6M29.6 19.4l2.6 2.6-2.6 2.6" stroke="white" strokeWidth="1.8" fill="none" />
          <rect x="5.5" y="17" width="10.5" height="10" rx="3" fill="white" />
          <rect x="16.5" y="17" width="10.5" height="10" rx="3" fill="white" fillOpacity="0.7" />
          <rect x="28" y="17" width="10.5" height="10" rx="3" fill="white" fillOpacity="0.45" />
        </g>
      )}
      {art === "stack" && (
        <g>
          <rect x="9" y="10" width="26" height="7.5" rx="3.2" fill="white" fillOpacity="0.4" />
          <rect x="9" y="19.5" width="26" height="7.5" rx="3.2" fill="white" fillOpacity="0.7" />
          <rect x="9" y="29" width="26" height="7.5" rx="3.2" fill="white" />
          <path d="M22 4.5v3.6M20.2 6.6L22 8.4l1.8-1.8" stroke="#ffedd5" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
      {art === "heap" && (
        <g strokeLinecap="round">
          <path d="M22 13l-8 10M22 13l8 10M14 23l-5 10M14 23l5 10M30 23l-5 10M30 23l5 10" stroke="white" strokeOpacity="0.55" strokeWidth="1.8" fill="none" />
          <circle cx="22" cy="11" r="4.6" fill="white" />
          <circle cx="14" cy="23" r="3.6" fill="white" fillOpacity="0.8" />
          <circle cx="30" cy="23" r="3.6" fill="white" fillOpacity="0.8" />
          {[9, 19, 25, 35].map((x) => (
            <circle key={x} cx={x} cy="34" r="2.6" fill="white" fillOpacity="0.5" />
          ))}
        </g>
      )}
      {art === "tree" && (
        <g strokeLinecap="round">
          <path d="M22 13l-9 11M22 13l9 11M13 24l-5 11M13 24l5 11" stroke="white" strokeOpacity="0.65" strokeWidth="2" fill="none" />
          <circle cx="22" cy="11" r="4.4" fill="white" />
          <circle cx="13" cy="24" r="3.8" fill="white" fillOpacity="0.85" />
          <circle cx="31" cy="24" r="3.8" fill="#ccfbf1" />
          <circle cx="8" cy="35" r="3" fill="white" fillOpacity="0.6" />
          <circle cx="18" cy="35" r="3" fill="white" fillOpacity="0.6" />
        </g>
      )}
    </svg>
  );
}

export function StreakArt({ size = 44 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className="shrink-0 drop-shadow-[0_2px_4px_rgb(15_23_42/0.22)]">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="0.25" cy="0.15" r="0.9">
          <stop offset="0" stopColor="white" stopOpacity="0.4" />
          <stop offset="0.6" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill={`url(#${id}g)`} />
      <rect width="44" height="44" rx="12" fill={`url(#${id}s)`} />
      <rect x="0.5" y="0.5" width="43" height="43" rx="11.5" fill="none" stroke="white" strokeOpacity="0.3" />
      <path d="M22.4 7.5c.9 5.2 8.1 7.6 8.1 15.2a8.5 8.5 0 0 1-17 0c0-3.4 1.8-5.4 3.4-7 .5 2.2 1.6 3.4 3 3.8-.6-4.2.6-8.2 2.5-12Z" fill="white" />
      <path d="M22 24c2.8 2.3 4 4.2 4 6.2a4 4 0 0 1-8 0c0-2 1.2-3.9 4-6.2Z" fill="#fdba74" />
    </svg>
  );
}
