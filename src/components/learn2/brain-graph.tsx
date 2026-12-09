"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Add01Icon, Maximize01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "../ui";
import { cn } from "@/lib/cn";
import { currentUser } from "@/lib/user";
import { EDGES, LEVEL_LABEL, PLACED, PLACED_BY_ID, SX, SY, VIEW, levelOf } from "@/lib/learn2/graph";
import "./learn2.css";

type Props = {
  mastery: Record<string, number>;
  /** Only these concepts are drawn (onboarding grows the map; courses show a slice). null = all. */
  visible?: Set<string> | null;
  /** The concept Sen is working on right now: gets a ripple and flowing connections. */
  active?: string | null;
  /** Bumped each time `active` should ripple again, even if it is the same concept. */
  pulseKey?: number;
  /** Ordered concept ids of the roadmap, drawn as a bright path. */
  path?: string[];
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** Label policy: lit = only concepts with progress (calm), all = everything, hover = on hover only. */
  labels?: "all" | "lit" | "hover" | "focus";
  initials?: string;
  /** Profile photo shown at the centre. */
  avatar?: string;
  drift?: boolean;
  className?: string;
  /** Prefix for aria-label of the whole picture. */
  title?: string;
  /** Wheel/pinch zoom, drag to pan, +/- and reset controls. */
  zoomable?: boolean;
  /** Extra controls rendered next to the zoom buttons (e.g. an expand button). */
  extra?: React.ReactNode;
  /** Small "YOU" tag under the centre. Useful when the map is still empty. */
  youLabel?: boolean;
  /** Enlarges nodes and labels, for screens where the map is the thing you tap. */
  scale?: number;
  /** Makes label text bigger without making the nodes bigger. */
  labelScale?: number;
  /** Tuck the zoom controls into a small, quiet toolbar in the bottom corner so they never cover nodes. */
  compactControls?: boolean;
  /** With `zoomable`: show the +/−/reset buttons. Off keeps pinch, ctrl-scroll, drag and double-tap, with no buttons on screen. */
  controls?: boolean;
  /** Lift the zoom controls up into the row above the graph (needs a header row there). */
  controlsUp?: boolean;
  /** Hide long cross-map links until they matter (they are always hidden while the map is tappable). */
  calmEdges?: boolean;
};

const R = { unseen: 6.5, spark: 8, learning: 9.5, strong: 11.5 };

function curve(ax: number, ay: number, bx: number, by: number, seed: number) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(18, len * 0.12) * (seed % 2 ? 1 : -1);
  return `M${ax} ${ay} Q${mx - (dy / len) * bend} ${my + (dx / len) * bend} ${bx} ${by}`;
}

export function BrainGraph({ mastery, visible = null, active = null, pulseKey = 0, path, selected = null, onSelect, labels = "lit", avatar = currentUser.avatar, drift = true, className, title = "Your knowledge map", zoomable = false, extra, youLabel = false, scale = 1, calmEdges = false, compactControls = false, labelScale = 1, controlsUp = false, controls = true }: Props) {
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<string | null>(null);
  const focus = hover ?? selected;
  const [vb, setVb] = useState({ x: VIEW.x, y: VIEW.y, w: VIEW.w, h: VIEW.h });
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; moved: boolean } | null>(null);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<number | null>(null);
  const zoom = VIEW.w / vb.w;

  const zoomTo = (factor: number, fx = 0.5, fy = 0.5) =>
    setVb((v) => {
      const z = Math.min(5, Math.max(1, (VIEW.w / v.w) * factor));
      const w = VIEW.w / z;
      const h = VIEW.h / z;
      const cx = v.x + v.w * fx;
      const cy = v.y + v.h * fy;
      const x = Math.min(VIEW.x + VIEW.w - w, Math.max(VIEW.x, cx - w * fx));
      const y = Math.min(VIEW.y + VIEW.h - h, Math.max(VIEW.y, cy - h * fy));
      return { x, y, w, h };
    });
  const reset = () => setVb({ x: VIEW.x, y: VIEW.y, w: VIEW.w, h: VIEW.h });

  useEffect(() => {
    const el = box.current;
    if (!zoomable || !el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return; // plain scroll keeps scrolling the page; pinch/ctrl+scroll zooms
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomTo(e.deltaY < 0 ? 1.18 : 1 / 1.18, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomable]);

  const nodes = useMemo(() => PLACED.filter((p) => !visible || visible.has(p.id)), [visible]);
  const shown = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes]);
  const edges = useMemo(() => EDGES.filter((e) => shown.has(e.from) && shown.has(e.to)), [shown]);
  const roots = nodes.filter((n) => n.depth <= 1 && n.needs.length <= 1 && (n.depth === 0 || n.needs.every((id) => PLACED_BY_ID[id].depth === 0)));
  const neighbours = useMemo(() => {
    const set = new Set<string>();
    if (!focus) return set;
    set.add(focus);
    EDGES.forEach((e) => {
      if (e.from === focus) set.add(e.to);
      if (e.to === focus) set.add(e.from);
    });
    return set;
  }, [focus]);

  const [photoOk, setPhotoOk] = useState(true);
  const ambient = nodes.length <= 3;
  const [calm, setCalm] = useState(true); // true until we know the visitor is fine with motion
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCalm(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);

  const onPath = useMemo(() => new Set(path ?? []), [path]);

  const activeEdges = useMemo(() => new Set(active ? EDGES.filter((e) => e.from === active || e.to === active).map((e) => `${e.from}>${e.to}`) : []), [active]);
  const lit = (id: string) => (mastery[id] ?? 0) >= 0.05;
  const hovered = hover ? PLACED_BY_ID[hover] : null;

  return (
    <div ref={box} className={cn("relative select-none", zoomable && "touch-none", zoomable && !compactControls && !controlsUp && "overflow-hidden", className)} style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
      <svg
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        className={cn("absolute inset-0 size-full", zoomable ? cn(controlsUp && "overflow-hidden", zoom > 1.01 ? "cursor-grab active:cursor-grabbing" : "") : "overflow-visible")}
        role="group"
        aria-label={title}
        onPointerDown={(e) => {
          if (!zoomable) return;
          touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (touches.current.size === 2) {
            // two fingers: this is a pinch, not a drag
            const [a, b] = [...touches.current.values()];
            pinch.current = Math.hypot(a.x - b.x, a.y - b.y);
            drag.current = null;
            return;
          }
          if (zoom <= 1.01) return;
          drag.current = { px: e.clientX, py: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (touches.current.size === 2 && pinch.current && box.current) {
            const [a, b] = [...touches.current.values()];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            const r = box.current.getBoundingClientRect();
            zoomTo(dist / pinch.current, ((a.x + b.x) / 2 - r.left) / r.width, ((a.y + b.y) / 2 - r.top) / r.height);
            pinch.current = dist;
            return;
          }
          const d = drag.current;
          if (!d || !box.current) return;
          const dx = e.clientX - d.px;
          const dy = e.clientY - d.py;
          if (!d.moved && Math.hypot(dx, dy) < 4) return;
          d.moved = true;
          d.px = e.clientX;
          d.py = e.clientY;
          const r = box.current.getBoundingClientRect();
          setVb((v) => ({
            ...v,
            x: Math.min(VIEW.x + VIEW.w - v.w, Math.max(VIEW.x, v.x - (dx * v.w) / r.width)),
            y: Math.min(VIEW.y + VIEW.h - v.h, Math.max(VIEW.y, v.y - (dy * v.h) / r.height)),
          }));
        }}
        onPointerUp={(e) => {
          touches.current.delete(e.pointerId);
          if (touches.current.size < 2) pinch.current = null;
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerCancel={(e) => {
          touches.current.delete(e.pointerId);
          pinch.current = null;
          drag.current = null;
        }}
        onPointerLeave={(e) => {
          touches.current.delete(e.pointerId);
          if (touches.current.size < 2) pinch.current = null;
          drag.current = null;
        }}
        onDoubleClick={() => zoomable && (zoom > 1.01 ? reset() : zoomTo(2.2))}
      >
        <defs>
          <radialGradient id={`${uid}-aura`}>
            <stop offset="0" stopColor="#ffc46b" stopOpacity="0.34" />
            <stop offset="0.5" stopColor="#ffb25a" stopOpacity="0.09" />
            <stop offset="1" stopColor="#ffb25a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-ring`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff6e0" />
            <stop offset="0.45" stopColor="#f6b84f" />
            <stop offset="1" stopColor="#fff1cf" />
          </linearGradient>
          <clipPath id={`${uid}-face`}>
            <circle r="24" />
          </clipPath>
          <linearGradient id={`${uid}-orbit`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#00a3ff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#c06cf0" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`${uid}-strong`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4ade80" />
            <stop offset="0.55" stopColor="#10b981" />
            <stop offset="1" stopColor="#0d9488" />
          </linearGradient>
          <radialGradient id={`${uid}-gloss2`} cx="0.3" cy="0.22" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0" stopColor="#10b981" stopOpacity="0.5" />
            <stop offset="1" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* orbits */}
        <g fill="none" stroke={`url(#${uid}-orbit)`} strokeLinecap="round" aria-hidden="true">
          {[110, 214, 318].map((r, i) => (
            <ellipse key={r} cx="0" cy="0" rx={r * 1.3} ry={r * 0.84} strokeOpacity={0.8 - i * 0.16} strokeDasharray="1.5 7" strokeWidth="1.6" />
          ))}
        </g>

        {/* ambient satellites: only while the map is still empty, so the first screen feels alive */}
        {ambient && !calm && (
          <g aria-hidden="true">
            {[
              { r: 110, dur: 26, from: 20, size: 4.6, c: "#38bdf8" },
              { r: 214, dur: 42, from: 200, size: 3.8, c: "#6d7cff" },
              { r: 318, dur: 64, from: 120, size: 4.2, c: "#c06cf0" },
              { r: 214, dur: 42, from: 20, size: 2.8, c: "#00a3ff" },
            ].map((o, i) => {
              const rx = o.r * SX;
              const ry = o.r * SY;
              return (
                <g key={i}>
                  <circle r={o.size * 2.8} fill={o.c} opacity="0.16" />
                  <circle r={o.size} fill={o.c} opacity="0.95" />
                  <animateMotion dur={`${o.dur}s`} begin={`-${(o.from / 360) * o.dur}s`} repeatCount="indefinite" path={`M${rx} 0 A${rx} ${ry} 0 1 1 ${-rx} 0 A${rx} ${ry} 0 1 1 ${rx} 0`} />
                </g>
              );
            })}
          </g>
        )}

        {/* rays from you to the first concepts */}
        <g aria-hidden="true">
          {roots.map((n) => (
            <line key={n.id} x1="0" y1="0" x2={n.x} y2={n.y} stroke={lit(n.id) ? "var(--accent)" : "var(--map-edge)"} strokeOpacity={lit(n.id) ? 0.8 : 0.7} strokeWidth="1.5" strokeDasharray={lit(n.id) ? undefined : "2 5"} strokeLinecap="round" />
          ))}
        </g>

        {/* connections */}
        <g fill="none" strokeLinecap="round" aria-hidden="true">
          {edges.map((e, i) => {
            const a = PLACED_BY_ID[e.from];
            const b = PLACED_BY_ID[e.to];
            const key = `${e.from}>${e.to}`;
            const both = lit(e.from) && lit(e.to);
            const hot = activeEdges.has(key);
            const dim = focus ? !(neighbours.has(e.from) && neighbours.has(e.to)) : false;
            // while the map is something you tap, long cross-map links stay hidden until they matter
            if ((!!onSelect || calmEdges) && !focus && !both && !hot && Math.hypot(a.x - b.x, a.y - b.y) > 250) return null;
            return (
              <g key={key} className="l2-node" style={{ opacity: dim ? 0.12 : 1 }}>
                <path
                  d={curve(a.x, a.y, b.x, b.y, i)}
                  stroke={hot ? "#6d7cff" : both ? "var(--accent)" : "color-mix(in oklab, var(--map-edge) 55%, var(--map-node))"}
                  strokeOpacity={hot ? 1 : both ? 0.85 : onSelect && !focus ? 0.55 : 0.85}
                  strokeWidth={hot ? 2.2 : both ? 1.8 : 1.3}
                  className={cn(hot && "l2-flow")}
                  strokeDasharray={hot ? undefined : both ? undefined : "2 4"}
                />
              </g>
            );
          })}
        </g>

        {/* roadmap route: the order Sen will take you through the map */}
        {path && path.length > 1 && (
          <g fill="none" strokeLinecap="round" aria-hidden="true">
            {path.slice(1).map((id, i) => {
              const a = PLACED_BY_ID[path[i]];
              const b = PLACED_BY_ID[id];
              if (!a || !b || !shown.has(a.id) || !shown.has(b.id)) return null;
              return <path key={`${a.id}>${b.id}`} d={curve(a.x, a.y, b.x, b.y, i + 1)} stroke="var(--accent)" strokeOpacity="0.85" strokeWidth="2.2" className="l2-flow" />;
            })}
          </g>
        )}

        {/* you: the centre of the map, with your own face */}
        <g aria-hidden="true" transform={youLabel ? "scale(1.35)" : undefined}>
          <circle r="96" fill={`url(#${uid}-aura)`} className="l2-sun-ray" />
          {!calm && <circle r="27" fill="none" stroke="#f6b84f" strokeWidth="1.3" className="l2-pulse" />}
          {!calm && <circle r="27" fill="none" stroke="#f6b84f" strokeWidth="1.1" className="l2-pulse" style={{ animationDelay: "-1.8s" }} />}
          <circle r="35" fill="none" stroke="#f6b84f" strokeOpacity="0.28" strokeWidth="1" />
          <circle r="24" fill="var(--panel)" />
          {photoOk ? (
            <image href={avatar} x="-24" y="-24" width="48" height="48" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}-face)`} onError={() => setPhotoOk(false)} />
          ) : (
            <g fill="var(--fg-muted)" clipPath={`url(#${uid}-face)`}>
              <circle cy="-6" r="8" />
              <ellipse cy="20" rx="15" ry="13" />
            </g>
          )}
          <circle r="27.6" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="2.6" />
          <circle r="25.2" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="1" />
          {youLabel && (
            <g transform="translate(0 49)">
              <rect x="-17" y="-9" width="34" height="18" rx="9" fill="var(--panel)" stroke="#f6b84f" strokeOpacity="0.55" />
              <text y="3.6" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--fg)" style={{ letterSpacing: "0.05em" }}>YOU</text>
            </g>
          )}
        </g>

        {/* concepts */}
        {nodes.map((n, i) => {
          const m = mastery[n.id] ?? 0;
          const lv = levelOf(m);
          const r = R[lv] * scale;
          const dim = focus ? !neighbours.has(n.id) : false;
          const isActive = active === n.id;
          const isSel = selected === n.id;
          const showLabel = labels === "all" || (labels === "focus" && (lv === "spark" || lv === "learning" || isActive)) || (labels === "lit" && (lv !== "unseen" || isSel || hover === n.id || isActive)) || hover === n.id || isSel;
          const circ = 2 * Math.PI * (r + 4);
          const interactive = !!onSelect;
          return (
            <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
              <g className="l2-appear" style={{ animationDelay: visible ? "0ms" : `${(i % 8) * 40}ms` }}>
              <g
                className={cn("l2-node", drift && "l2-float", interactive && "l2-pick cursor-pointer outline-none")}
                style={{ opacity: dim ? 0.32 : 1, ["--fx" as string]: `${((i * 7) % 5) - 2}px`, ["--fy" as string]: `${((i * 3) % 5) - 3}px`, animationDelay: `${-(i * 0.9)}s`, animationDuration: `${6 + (i % 5)}s` }}
                role={interactive ? "button" : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={`${n.label}: ${LEVEL_LABEL[lv]}${m ? `, ${Math.round(m * 100)} percent` : ""}`}
                aria-pressed={interactive ? isSel : undefined}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover((h) => (h === n.id ? null : h))}
                onClick={() => !drag.current?.moved && onSelect?.(n.id)}
                onKeyDown={(e) => {
                  if (interactive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelect?.(n.id);
                  }
                }}
              >
                {/* hit area */}
                <circle r={22 * scale} fill="transparent" />
                {lv === "strong" && <circle r={r + 12} fill={`url(#${uid}-glow)`} />}
                {isActive && <circle key={pulseKey} r={r + 2} fill="none" stroke="#6d7cff" strokeWidth="2" className="l2-ripple" />}
                {onPath.has(n.id) && lv === "unseen" && <circle r={r + 5} fill="none" stroke="var(--accent)" strokeOpacity="0.55" strokeWidth="1.5" />}
                {interactive && !isSel && <circle r={r + 6} fill="none" stroke="var(--accent)" strokeOpacity="0.7" strokeWidth="1.5" className="l2-ring" />}
                {isSel && <circle r={r + 7} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 3" />}
                <circle
                  r={r}
                  fill={lv === "strong" ? `url(#${uid}-strong)` : lv === "unseen" ? "var(--panel)" : "var(--accent-soft)"}
                  stroke={lv === "unseen" ? "var(--map-node)" : lv === "strong" ? "transparent" : "var(--accent)"}
                  strokeWidth={lv === "unseen" ? 1.5 : 1.6}
                  strokeDasharray={lv === "unseen" ? "2 3" : undefined}
                />
                {(lv === "spark" || lv === "learning") && (
                  <circle
                    r={r + 4}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray={`${circ * Math.min(1, m)} ${circ}`}
                    transform="rotate(-90)"
                    opacity="0.85"
                  />
                )}
                {lv === "strong" && (
                  <>
                    <circle r={r + 4} fill="none" stroke={`url(#${uid}-strong)`} strokeWidth="2" opacity="0.9" />
                    <circle r={r} fill={`url(#${uid}-gloss2)`} />
                    <path d="M-4 0.4 L-1.2 3.4 L4.2 -3" transform={`scale(${r / 11.5})`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
                {showLabel && (
                  <text
                    y={r + 14 + 4 * labelScale}
                    textAnchor="middle"
                    fontSize={12.5 * labelScale}
                    fontWeight={lv === "strong" ? 600 : 500}
                    fill={lv === "unseen" ? "var(--map-node)" : "var(--fg)"}
                    stroke="var(--panel)"
                    strokeWidth={3.5 * labelScale}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                    style={{ pointerEvents: "none" }}
                  >
                    {n.label}
                  </text>
                )}
              </g>
              </g>
            </g>
          );
        })}
      </svg>

      {zoomable && controls && (
        <div className={cn("absolute z-20 flex items-center backdrop-blur", compactControls ? "-top-[27px] right-3 gap-0 rounded-md border border-line/70 bg-elevated/80 p-px [&_button]:size-5 [&_button]:rounded [&_svg]:size-3" : cn("gap-0 rounded-lg border border-line bg-panel/90 p-0.5", controlsUp ? "-top-[31px] right-0" : "right-1 top-1"))}>
          <ZoomBtn label="Zoom in" onClick={() => zoomTo(1.5)}>
            <Icon icon={Add01Icon} size={13} />
          </ZoomBtn>
          <ZoomBtn label="Zoom out" onClick={() => zoomTo(1 / 1.5)}>
            <Icon icon={MinusSignIcon} size={13} />
          </ZoomBtn>
          <ZoomBtn label="Reset view" onClick={reset}>
            <Icon icon={Maximize01Icon} size={13} />
          </ZoomBtn>
          {extra}
        </div>
      )}

      {hovered && !selected && labels !== "all" && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 w-[200px] -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-elevated px-3 py-2 shadow-pop animate-pop"
          style={{
            left: `${((hovered.x - vb.x) / vb.w) * 100}%`,
            top: `calc(${((hovered.y - vb.y) / vb.h) * 100}% - 18px)`,
          }}
        >
          <p className="text-[12.5px] font-semibold text-fg">{hovered.label}</p>
          <p className="text-[11.5px] text-fg-subtle">
            {LEVEL_LABEL[levelOf(mastery[hovered.id])]}
            {(mastery[hovered.id] ?? 0) >= 0.05 && ` · ${Math.round((mastery[hovered.id] ?? 0) * 100)}%`}
          </p>
          <p className="mt-1 text-[12px] leading-snug text-fg-muted">{hovered.blurb}</p>
        </div>
      )}
    </div>
  );
}

export function GraphLegend({ className }: { className?: string }) {
  const items = [
    { label: "Not met yet", node: <span className="size-2.5 rounded-full border border-dashed border-line-strong bg-panel" /> },
    { label: "Learning", node: <span className="size-2.5 rounded-full border-2 border-accent bg-accent-soft" /> },
    {
      label: "Solid",
      node: (
        <span className="grid size-3 place-items-center rounded-full bg-gradient-to-br from-[#4ade80] via-[#10b981] to-[#0d9488] shadow-[0_0_0_2px_var(--panel),0_0_0_3.5px_#10b981]">
          <svg viewBox="0 0 12 12" className="size-2" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.3 5 8.8 9.6 3.4" /></svg>
        </span>
      ),
    },
  ];
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-fg-subtle", className)} aria-label="Legend">
      <li className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full border-[2.5px] border-[#f6b84f] bg-panel shadow-[0_0_8px_rgb(246_184_79/0.55)]" /> You
      </li>
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          {i.node}
          {i.label}
        </li>
      ))}
    </ul>
  );
}

export function ZoomBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-6 place-items-center rounded-md text-fg-muted transition-colors hover:bg-hover hover:text-fg">
      {children}
    </button>
  );
}
