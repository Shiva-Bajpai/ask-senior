import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Empty-state illustrations. Plain line-art in currentColor (neutral) with one accent detail,
 * so they follow the theme. Same grid for all of them: 160 x 112. Built like tiny product UI: layered cards, skeleton lines, one accent.
 */

export type ArtKind = "friends" | "activity" | "rooms" | "daily" | "noticed" | "chart" | "radar" | "clock" | "certificate" | "missing" | "contests" | "icpc" | "billing" | "help" | "admin" | "waiting" | "stepFind" | "stepApply" | "stepApproved" | "stepCompete";

const LINE = "var(--line-strong)";
const ACCENT = "var(--accent)";
const SOFT = "var(--accent-soft)";
const gs = { stroke: LINE, strokeWidth: 1.25, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const g = { fill: "none", ...gs } as const;

function Frame({ children, size, label }: { children: ReactNode; size: number; label?: string }) {
  return (
    <svg viewBox="0 0 160 112" width={size} height={(size * 112) / 160} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="text-fg-subtle">
      {children}
    </svg>
  );
}

/** A flat card with a quiet offset underneath for depth. */
function Card({ x, y, w, h, r = 14, back = true }: { x: number; y: number; w: number; h: number; r?: number; back?: boolean }) {
  return (
    <>
      {back && <rect x={x + 4} y={y + 5} width={w} height={h} rx={r} fill="var(--subtle)" stroke="var(--line)" strokeWidth="1" />}
      <rect x={x} y={y} width={w} height={h} rx={r} fill="var(--panel)" {...gs} />
    </>
  );
}

const Bar = ({ x, y, w, o = 1, h = 5 }: { x: number; y: number; w: number; o?: number; h?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="var(--line)" opacity={o} />
);

function Person({ cx, cy, r = 10, dashed }: { cx: number; cy: number; r?: number; dashed?: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={dashed ? "none" : "var(--subtle)"} {...gs} strokeDasharray={dashed ? "2.5 3" : undefined} />
      {!dashed && (
        <>
          <circle cx={cx} cy={cy - r * 0.2} r={r * 0.3} fill="currentColor" opacity="0.45" />
          <path d={`M${cx - r * 0.55} ${cy + r * 0.62}c0-${r * 0.4} ${r * 0.25}-${r * 0.6} ${r * 0.55}-${r * 0.6}s${r * 0.55} ${r * 0.2} ${r * 0.55} ${r * 0.6}`} fill="currentColor" opacity="0.45" />
        </>
      )}
    </g>
  );
}

const Plus = ({ cx, cy, s = 3.5 }: { cx: number; cy: number; s?: number }) => <path d={`M${cx - s} ${cy}h${s * 2}M${cx} ${cy - s}v${s * 2}`} stroke="white" strokeWidth="1.8" strokeLinecap="round" />;

function Friends() {
  return (
    <>
      <Card x={20} y={24} w={112} h={72} />
      <Person cx={44} cy={46} />
      <Bar x={62} y={40} w={52} />
      <Bar x={62} y={51} w={30} o={0.6} />
      <line x1="30" y1="62" x2="122" y2="62" stroke="var(--line)" />
      <Person cx={44} cy={78} dashed />
      <Bar x={62} y={72} w={44} o={0.5} />
      <Bar x={62} y={83} w={24} o={0.3} />
      <rect x="92" y="12" width="52" height="22" rx="11" fill={ACCENT} />
      <Plus cx={105} cy={23} s={3.2} />
      <rect x="114" y="20.5" width="22" height="5" rx="2.5" fill="white" opacity="0.9" />
    </>
  );
}

function Activity() {
  return (
    <>
      <Card x={22} y={14} w={116} h={84} />
      <path d="M46 36v46" stroke={LINE} strokeWidth="1.25" strokeDasharray="2 3.5" strokeLinecap="round" />
      {[28, 52, 76].map((y, i) => (
        <g key={y}>
          {i === 0 ? (
            <>
              <circle cx="46" cy={y + 8} r="8" fill={SOFT} />
              <circle cx="46" cy={y + 8} r="3.6" fill={ACCENT} />
            </>
          ) : (
            <circle cx="46" cy={y + 8} r="4.2" fill="var(--panel)" {...gs} />
          )}
          <Bar x={62} y={y + 2} w={58 - i * 8} o={1 - i * 0.28} />
          <Bar x={62} y={y + 12} w={34 - i * 4} o={0.6 - i * 0.18} />
        </g>
      ))}
    </>
  );
}

function Rooms() {
  return (
    <>
      <Card x={20} y={18} w={116} h={76} />
      <circle cx="32" cy="31" r="2" fill="var(--line-strong)" />
      <circle cx="39" cy="31" r="2" fill="var(--line-strong)" />
      <circle cx="46" cy="31" r="2" fill="var(--line-strong)" />
      <rect x="96" y="25" width="30" height="13" rx="6.5" fill={SOFT} />
      <circle cx="105" cy="31.5" r="2.4" fill={ACCENT} />
      <Bar x={111} y={29} w={9} o={0.9} h={4} />
      <line x1="20" y1="44" x2="136" y2="44" stroke="var(--line)" />
      {[46, 68].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="68" r="12" fill="var(--panel)" />
          <Person cx={cx} cy={68} r={10.5} />
        </g>
      ))}
      <circle cx="90" cy="68" r="12" fill="var(--panel)" />
      <Person cx={90} cy={68} r={10.5} dashed />
      <Plus cx={90} cy={68} s={3} />
      <path d="M90 64.5v7M86.5 68h7" stroke={ACCENT} strokeWidth="1.6" strokeLinecap="round" />
      <Bar x={36} y={86} w={60} o={0.55} h={4} />
    </>
  );
}

function Daily() {
  return (
    <>
      <Card x={26} y={20} w={108} h={78} />
      <path d="M26 34a14 14 0 0 1 14-14h80a14 14 0 0 1 14 14v8H26Z" fill="var(--subtle)" />
      <path d="M26 42h108" stroke="var(--line-strong)" strokeWidth="1.25" />
      <rect x="50" y="12" width="6" height="16" rx="3" fill="var(--panel)" {...gs} />
      <rect x="104" y="12" width="6" height="16" rx="3" fill="var(--panel)" {...gs} />
      <Bar x={38} y={28} w={36} h={5} o={0.9} />
      {[0, 1, 2].flatMap((row) =>
        [0, 1, 2, 3, 4].map((col) => {
          const x = 38 + col * 19;
          const y = 52 + row * 15;
          const today = row === 1 && col === 2;
          return today ? (
            <g key={`${row}${col}`}>
              <rect x={x - 2} y={y - 2} width="16" height="13" rx="4.5" fill={SOFT} />
              <rect x={x} y={y} width="12" height="9" rx="3" fill={ACCENT} />
            </g>
          ) : (
            <rect key={`${row}${col}`} x={x} y={y} width="12" height="9" rx="3" fill="var(--line)" opacity={row === 2 || (row === 1 && col > 2) ? 0.5 : 0.9} />
          );
        }),
      )}
    </>
  );
}

function Noticed() {
  return (
    <>
      <rect x="28" y="24" width="104" height="58" rx="14" fill="var(--subtle)" stroke="var(--line)" transform="translate(4 5)" />
      <path d="M28 38a14 14 0 0 1 14-14h76a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14H64L46 98V82h-4a14 14 0 0 1-14-14Z" fill="var(--panel)" {...gs} />
      <Bar x={44} y={40} w={62} />
      <Bar x={44} y={52} w={78} o={0.6} />
      <Bar x={44} y={64} w={40} o={0.4} />
      <circle cx="132" cy="26" r="17" fill={SOFT} />
      <circle cx="132" cy="26" r="12" fill={ACCENT} />
      <path d="M132 18.5c.7 4.4 2.4 6.1 6.8 6.8-4.4.7-6.1 2.4-6.8 6.8-.7-4.4-2.4-6.1-6.8-6.8 4.4-.7 6.1-2.4 6.8-6.8Z" fill="white" />
    </>
  );
}

function Chart() {
  return (
    <>
      <Card x={20} y={14} w={120} h={84} />
      {[40, 58, 76].map((y) => (
        <path key={y} d={`M32 ${y}h96`} stroke="var(--line)" strokeDasharray="1 4" strokeLinecap="round" />
      ))}
      <Bar x={32} y={24} w={30} h={5} o={0.9} />
      <path d="M32 80c14 0 18-14 32-14s16 8 28-6 18-22 36-24" {...g} strokeDasharray="3 4" />
      <circle cx="128" cy="36" r="9" fill={SOFT} />
      <circle cx="128" cy="36" r="4" fill={ACCENT} />
    </>
  );
}

function Radar() {
  const hex = (r: number) => Array.from({ length: 6 }, (_, k) => `${(80 + r * Math.cos(((-90 + 60 * k) * Math.PI) / 180)).toFixed(1)} ${(56 + r * Math.sin(((-90 + 60 * k) * Math.PI) / 180)).toFixed(1)}`);
  const path = (r: number) => `M${hex(r).join("L")}Z`;
  return (
    <>
      <path d={path(44)} fill="var(--panel)" {...gs} />
      <path d={path(30)} {...g} stroke="var(--line)" />
      <path d={path(16)} {...g} stroke="var(--line)" />
      {hex(44).map((pt, i) => (
        <path key={i} d={`M80 56L${pt}`} stroke="var(--line)" />
      ))}
      <path d={`M${["80 38", "103 47", "98 74", "80 84", "58 70", "62 46"].join("L")}Z`} fill={SOFT} stroke={ACCENT} strokeWidth="1.25" strokeDasharray="3 3" strokeLinejoin="round" opacity="0.95" />
      <circle cx="80" cy="56" r="3.5" fill={ACCENT} />
    </>
  );
}

function Clock() {
  return (
    <>
      <circle cx="84" cy="61" r="40" fill="var(--subtle)" stroke="var(--line)" />
      <circle cx="80" cy="56" r="40" fill="var(--panel)" {...gs} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M80 20.5v${i % 3 === 0 ? 5 : 2.5}`} stroke={LINE} strokeWidth="1.25" strokeLinecap="round" transform={`rotate(${i * 30} 80 56)`} />
      ))}
      <path d="M80 16A40 40 0 0 1 120 56" fill="none" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" opacity="0.9" transform="translate(0 0) scale(1)" />
      <path d="M80 56V36" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <path d="M80 56l13 8" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" />
      <circle cx="80" cy="56" r="3" fill="var(--panel)" stroke={ACCENT} strokeWidth="1.6" />
    </>
  );
}

function Certificate() {
  return (
    <>
      <Card x={30} y={12} w={96} h={80} r={12} />
      <rect x="42" y="24" width="30" height="5" rx="2.5" fill="var(--line)" />
      <Bar x={42} y={36} w={64} o={0.7} />
      <Bar x={42} y={46} w={52} o={0.5} />
      <Bar x={42} y={56} w={58} o={0.35} />
      <path d="M96 96l-3 14 9-5 9 5-3-14Z" fill={SOFT} stroke={ACCENT} strokeWidth="1" strokeLinejoin="round" />
      <circle cx="102" cy="82" r="17" fill={SOFT} />
      <circle cx="102" cy="82" r="12.5" fill={ACCENT} />
      <path d="m96.5 82 4 4 7.5-8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** A room with empty, dashed seats and a question mark: the room or link could not be found. */
function Missing() {
  return (
    <>
      <rect x={24} y={22} width={116} height={74} rx={14} fill="var(--subtle)" stroke="var(--line)" strokeWidth="1" />
      <rect x={20} y={18} width={116} height={74} rx={14} fill="var(--panel)" {...gs} strokeDasharray="4 4" />
      <circle cx="32" cy="31" r="2" fill="var(--line-strong)" />
      <circle cx="39" cy="31" r="2" fill="var(--line-strong)" />
      <circle cx="46" cy="31" r="2" fill="var(--line-strong)" />
      <line x1="20" y1="44" x2="136" y2="44" stroke="var(--line)" strokeDasharray="3 4" />
      {[46, 78].map((cx) => (
        <Person key={cx} cx={cx} cy={68} r={10.5} dashed />
      ))}
      <Bar x={36} y={86} w={44} o={0.45} h={4} />
      <circle cx="118" cy="70" r="14" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" />
      <path d="M113.5 66.5a4.5 4.5 0 1 1 6.2 4.1c-1.2.6-1.7 1.3-1.7 2.4" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="118" cy="78" r="1.2" fill={ACCENT} />
    </>
  );
}

/** A podium with a trophy on the winner's step: contests and results. */
function Contests() {
  return (
    <>
      <rect x="26" y="68" width="34" height="28" rx="4" fill="var(--subtle)" {...gs} />
      <rect x="100" y="76" width="34" height="20" rx="4" fill="var(--subtle)" {...gs} />
      <rect x="63" y="54" width="34" height="42" rx="4" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" strokeLinejoin="round" />
      <text x="43" y="87" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg-muted)">2</text>
      <text x="117" y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg-muted)">3</text>
      <text x="80" y="82" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent-fg)">1</text>
      <line x1="14" y1="96" x2="146" y2="96" stroke={LINE} strokeWidth="1.25" strokeLinecap="round" />
      {/* the trophy */}
      <path d="M70 20h20v11c0 8-4.5 13-10 13s-10-5-10-13Z" fill={ACCENT} />
      <path d="M70 24h-5c0 6 2 10 7 11M90 24h5c0 6-2 10-7 11" fill="none" stroke={ACCENT} strokeWidth="1.75" strokeLinecap="round" />
      <rect x="78" y="44" width="4" height="5" fill={ACCENT} />
      <rect x="72" y="49" width="16" height="5" rx="2" fill={ACCENT} />
      <path d="M75 25c0 5 2 8 5 9" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      {/* confetti */}
      <path d="M30 28h7M33.500 24.500v7M128 34h6M131 31v6" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="44" cy="46" r="2" fill={ACCENT} opacity="0.6" />
      <circle cx="118" cy="52" r="2" fill="var(--streak)" opacity="0.7" />
      <circle cx="52" cy="22" r="1.5" fill="var(--line-strong)" />
      <circle cx="112" cy="20" r="1.5" fill="var(--line-strong)" />
    </>
  );
}

/** A team of three with a balloon, the ICPC way of marking a solved problem. */
function Icpc() {
  return (
    <>
      <Card x={20} y={34} w={116} h={60} />
      <Person cx={50} cy={64} r={11} />
      <Person cx={78} cy={64} r={11} />
      <Person cx={106} cy={64} r={11} />
      <Bar x={38} y={84} w={80} o={0.5} h={4} />
      <path d="M116 14c-8 0-13 6-13 13 0 7 6 12 13 12s13-5 13-12c0-7-5-13-13-13Z" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" />
      <path d="M116 39l-2.4 4h4.8Z" fill={ACCENT} />
      <path d="M116 43c-2 6 3 8 0 14" fill="none" stroke={LINE} strokeWidth="1.25" strokeLinecap="round" />
      <path d="M110 22c1-3 3.5-4.5 6-4.5" fill="none" stroke="var(--panel)" strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

/** A payment card beside a receipt: billing. */
function Billing() {
  return (
    <>
      <Card x={44} y={14} w={74} h={82} r={10} />
      <Bar x={54} y={28} w={36} h={4} o={0.8} />
      <Bar x={54} y={42} w={52} h={3.5} o={0.5} />
      <Bar x={54} y={52} w={44} h={3.5} o={0.5} />
      <Bar x={54} y={62} w={52} h={3.5} o={0.5} />
      <line x1="54" y1="74" x2="108" y2="74" stroke="var(--line)" strokeDasharray="3 3" />
      <Bar x={54} y={82} w={22} h={4} o={0.8} />
      <rect x="18" y="46" width="68" height="44" rx="10" fill="var(--panel)" {...gs} />
      <rect x="18" y="56" width="68" height="9" fill="var(--subtle)" stroke={LINE} strokeWidth="1" />
      <rect x="26" y="74" width="20" height="9" rx="2" fill={SOFT} stroke={ACCENT} strokeWidth="1.25" />
      <Bar x={54} y={77} w={22} h={3.5} o={0.6} />
    </>
  );
}

/** Two speech bubbles with a question mark: help and feedback. */
function Help() {
  return (
    <>
      <rect x="22" y="22" width="82" height="48" rx="14" fill="var(--panel)" {...gs} />
      <path d="M40 70l-6 12 18-12Z" fill="var(--panel)" {...gs} />
      <Bar x={36} y={38} w={52} o={0.7} />
      <Bar x={36} y={50} w={36} o={0.5} />
      <rect x="84" y="46" width="56" height="40" rx="13" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" />
      <path d="M126 86l5 10-15-10Z" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M107 61.5a5 5 0 1 1 6.9 4.6c-1.3.6-1.9 1.4-1.9 2.6" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="112" cy="75" r="1.3" fill={ACCENT} />
    </>
  );
}

/** A shield with a dial: staff tools. */
function Admin() {
  return (
    <>
      <Card x={18} y={26} w={64} h={58} r={12} />
      <Bar x={28} y={40} w={34} h={4} o={0.8} />
      <Bar x={28} y={52} w={44} h={3.5} o={0.5} />
      <Bar x={28} y={62} w={38} h={3.5} o={0.5} />
      <Bar x={28} y={72} w={44} h={3.5} o={0.5} />
      <path d="M112 14l26 9v21c0 17-11 28-26 34-15-6-26-17-26-34V23Z" fill="var(--panel)" stroke={ACCENT} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M112 24l17 6v14c0 11-7 19-17 24-10-5-17-13-17-24V30Z" fill={SOFT} />
      <rect x="104" y="46" width="16" height="13" rx="3" fill={ACCENT} />
      <path d="M107.5 46v-3.5a4.5 4.5 0 0 1 9 0V46" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="112" cy="52.5" r="1.6" fill="white" />
    </>
  );
}

/** An envelope with a clock: your application is with the organisers. */
function Waiting() {
  return (
    <>
      <rect x={34} y={42} width={100} height={60} rx={12} fill="var(--subtle)" stroke="var(--line)" strokeWidth="1" />
      <rect x={30} y={38} width={100} height={60} rx={12} fill="var(--panel)" {...gs} />
      <path d="M32 44l48 33 48-33" fill="none" {...gs} />
      <Bar x={44} y={86} w={34} h={4} o={0.55} />
      <circle cx="122" cy="34" r="17" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" />
      <path d="M122 25v10l6 4" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 22h8M24 18v8M146 66h7M149.500 62.500v7" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
    </>
  );
}

/** Step 1: a map with a pin. */
function StepFind() {
  return (
    <>
      <Card x={22} y={22} w={116} h={72} />
      <path d="M22 58h116M62 22v72M104 22v72" stroke="var(--line)" strokeWidth="1" />
      <path d="M32 80c18-4 22-22 40-20s24 16 44 6" fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="3 4" strokeLinecap="round" />
      <circle cx="44" cy="36" r="3.500" fill="var(--line-strong)" />
      <circle cx="122" cy="80" r="3.500" fill="var(--line-strong)" />
      <path d="M92 26c-9 0-15 6-15 14 0 10 15 24 15 24s15-14 15-24c0-8-6-14-15-14Z" fill={ACCENT} />
      <circle cx="92" cy="40" r="5" fill="white" />
    </>
  );
}

/** Step 2: a form with a check. */
function StepApply() {
  return (
    <>
      <Card x={42} y={12} w={74} h={88} r={12} />
      <Bar x={54} y={26} w={30} h={4} o={0.8} />
      <rect x="54" y="38" width="50" height="9" rx="4.500" fill="var(--subtle)" stroke="var(--line)" />
      <rect x="54" y="53" width="50" height="9" rx="4.500" fill="var(--subtle)" stroke="var(--line)" />
      <rect x="54" y="68" width="30" height="9" rx="4.500" fill="var(--subtle)" stroke="var(--line)" />
      <circle cx="112" cy="84" r="15" fill={ACCENT} />
      <path d="M105 84l5 5 9-10" fill="none" stroke="white" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** Step 3: an approved badge with a ribbon. */
function StepApproved() {
  return (
    <>
      <path d="M62 70l-8 28 18-9 8 12 6-28Z" fill="var(--subtle)" stroke={LINE} strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M98 70l8 28-18-9-8 12-6-28Z" fill="var(--panel)" stroke={LINE} strokeWidth="1.25" strokeLinejoin="round" />
      <circle cx="80" cy="46" r="32" fill="var(--panel)" {...gs} />
      <circle cx="80" cy="46" r="25" fill={SOFT} stroke={ACCENT} strokeWidth="1.5" />
      <path d="M68 47l9 9 16-18" fill="none" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 30h8M30 26v8M128 22h7M131.500 18.500v7M132 66h6M135 63v6" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
    </>
  );
}

/** Step 4: a laptop with a flag. */
function StepCompete() {
  return (
    <>
      <rect x="38" y="22" width="84" height="54" rx="8" fill="var(--panel)" {...gs} />
      <rect x="28" y="76" width="104" height="9" rx="4.500" fill="var(--subtle)" stroke={LINE} strokeWidth="1.25" />
      <Bar x={48} y={36} w={28} h={4} o={0.8} />
      <Bar x={54} y={46} w={40} h={3.500} o={0.5} />
      <Bar x={48} y={55} w={22} h={3.500} o={0.5} />
      <line x1="104" y1="30" x2="104" y2="58" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M104 30h13l-4 6 4 6h-13Z" fill={ACCENT} />
    </>
  );
}

const ART: Record<ArtKind, () => ReactNode> = { waiting: Waiting, stepFind: StepFind, stepApply: StepApply, stepApproved: StepApproved, stepCompete: StepCompete, contests: Contests, icpc: Icpc, billing: Billing, help: Help, admin: Admin, missing: Missing, friends: Friends, activity: Activity, rooms: Rooms, daily: Daily, noticed: Noticed, chart: Chart, radar: Radar, clock: Clock, certificate: Certificate };

export function EmptyArt({ kind, size = 148, label }: { kind: ArtKind; size?: number; label?: string }) {
  const Art = ART[kind];
  return (
    <Frame size={size} label={label}>
      <Art />
    </Frame>
  );
}

/** An illustration, one line that says what will appear, and at most one action. */
export function EmptyState({
  art,
  title,
  message,
  action,
  size = 136,
  className,
}: {
  art: ArtKind;
  title?: string;
  message: string;
  action?: ReactNode;
  size?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-4 py-8 text-center", className)}>
      <EmptyArt kind={art} size={size} />
      {title && <p className="mt-3 text-[14.5px] font-semibold tracking-[-0.01em] text-fg">{title}</p>}
      <p className={cn("max-w-[42ch] text-[13px] leading-relaxed text-fg-muted", title ? "mt-1" : "mt-3")}>{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
