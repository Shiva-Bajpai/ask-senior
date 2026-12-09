"use client";

import { Add01Icon, ArrowRight01Icon, Cancel01Icon, Delete02Icon, Notification01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ThemeSwitch } from "@/components/auth/theme-switch";
import { smallButton } from "@/components/card";
import { EmptyArt, type ArtKind } from "@/components/empty-art";
import { BrainGraph, GraphLegend } from "@/components/learn2/brain-graph";
import { SenOrb } from "@/components/learn2/sen-orb";
import { SenLiveClassic } from "@/components/sen-classic";
import { SenCharacterGlassOrb } from "@/components/sen-glass-orb";
import { SenCharacterHeadphones } from "@/components/sen-headphones";
import { SenLive, type SenMood, type SenTone } from "@/components/sen-live";
import { SenCharacterOrb } from "@/components/sen-orb-aurora";
import { SEN_STATES } from "@/components/sen-states";
import { STAGES } from "@/components/settings/experience";
import { Choice, Field, Toggle, btnSecondary } from "@/components/settings/controls";
import { Avatar, Icon, Kbd, LogoMark, SenMark, VerifiedBadge, iconButton, menuItem } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ICONS } from "./icons";

const NAV = [
  ["principles", "Principles"],
  ["color", "Color"],
  ["type", "Type"],
  ["shape", "Shape & motion"],
  ["icons", "Icons"],
  ["sen", "Sen mascot"],
  ["buttons", "Buttons"],
  ["forms", "Forms"],
  ["surfaces", "Cards & chips"],
  ["overlays", "Menus & dialogs"],
  ["empty", "Empty states"],
  ["graph", "Knowledge graph"],
  ["layout", "Layout"],
  ["stages", "Learner stages"],
  ["voice", "Voice & a11y"],
] as const;

export function DesignSystem() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 py-3 sm:px-6">
          <Link href="/home" className="flex shrink-0 items-center gap-2 text-[14.5px] font-semibold tracking-[-0.02em]">
            <LogoMark size={24} /> Design system
          </Link>
          <nav aria-label="Sections" className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                {label}
              </a>
            ))}
          </nav>
          <ThemeSwitch />
        </div>
      </header>

      <main className="mx-auto flex max-w-[1180px] flex-col gap-16 px-4 py-10 sm:px-6 sm:py-14">
        <section>
          <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">Ask Senior</p>
          <h1 className="mt-2 max-w-[18ch] text-[40px] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-[52px]">One calm system for the whole product.</h1>
          <p className="mt-4 max-w-[62ch] text-[15.5px] leading-relaxed text-fg-muted">
            Every token, icon, mascot state and component we use, rendered live from the real code. Agents and contributors follow this page and <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[13px]">DESIGN.md</code>. Flip the theme at the top right to check both.
          </p>
        </section>

        <Principles />
        <Color />
        <Type />
        <Shape />
        <IconsBlock />
        <SenBlock />
        <Buttons />
        <Forms />
        <Surfaces />
        <Overlays />
        <EmptyBlock />
        <GraphBlock />
        <LayoutBlock />
        <Stages />
        <Voice />
      </main>
    </div>
  );
}

function Block({ id, title, desc, children }: { id: string; title: string; desc?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-[26px] font-semibold tracking-[-0.03em]">{title}</h2>
      {desc && <p className="mt-1.5 max-w-[66ch] text-[14.5px] leading-relaxed text-fg-muted">{desc}</p>}
      <div className="mt-6 flex flex-col gap-8">{children}</div>
    </section>
  );
}

function Sub({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">{title}</h3>
        {hint && <p className="text-[13px] text-fg-subtle">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

const Tile = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("rounded-2xl border border-line bg-panel p-5", className)}>{children}</div>;

/* ---------------------------------- principles --------------------------------- */

function Principles() {
  const dos = [
    ["White text and icons on blue", "Dark text on a blue surface"],
    ["Primary actions use .btn-primary", "Black buttons, or a one-off blue"],
    ["Space and soft fills to separate", "Harsh dividers and thick borders"],
    ["Flat cards, 1px border-line", "Drop shadows on cards and chips"],
    ["Icon color inside a neutral tile", "Tinted blobs behind category icons"],
    ["Simple line-art in currentColor", "Busy, colorful illustrations"],
    ["Honest empty states for new users", "Fake pins, streaks or contests"],
  ];
  return (
    <Block id="principles" title="Principles" desc="Calm, guided by Sen, hierarchy through size and space, and always checked in light and dark.">
      <div className="grid gap-3 md:grid-cols-2">
        <Tile>
          <h3 className="flex items-center gap-2 text-[14px] font-semibold text-success"><Icon icon={Tick02Icon} size={15} strokeWidth={3} /> Do</h3>
          <ul className="mt-3 flex flex-col gap-2.5 text-[14px] text-fg-muted">
            {dos.map(([d]) => <li key={d}>{d}</li>)}
          </ul>
        </Tile>
        <Tile>
          <h3 className="flex items-center gap-2 text-[14px] font-semibold text-danger"><Icon icon={Cancel01Icon} size={15} strokeWidth={3} /> Don&apos;t</h3>
          <ul className="mt-3 flex flex-col gap-2.5 text-[14px] text-fg-muted">
            {dos.map(([, n]) => <li key={n}>{n}</li>)}
          </ul>
        </Tile>
      </div>
    </Block>
  );
}

/* ------------------------------------ color ------------------------------------ */

function Swatch({ name, cls, note }: { name: string; cls: string; note: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className={cn("size-11 shrink-0 rounded-xl border border-line", cls)} />
      <span className="min-w-0">
        <span className="block truncate font-mono text-[12.5px] text-fg">{name}</span>
        <span className="block text-[12.5px] text-fg-subtle">{note}</span>
      </span>
    </li>
  );
}

function Color() {
  const surfaces: [string, string, string][] = [
    ["canvas", "bg-canvas", "Page background"],
    ["panel", "bg-panel", "Cards, inputs"],
    ["elevated", "bg-elevated", "Popovers, menus"],
    ["subtle", "bg-subtle", "Soft fills, trays"],
    ["hover", "bg-hover", "Hover row"],
    ["active", "bg-active", "Selected row"],
    ["line", "bg-line", "Default border"],
    ["line-strong", "bg-line-strong", "Emphasis border"],
  ];
  const text: [string, string, string][] = [
    ["fg", "bg-fg", "Primary text"],
    ["fg-muted", "bg-fg-muted", "Secondary text"],
    ["fg-subtle", "bg-fg-subtle", "Captions, hints"],
  ];
  const brand: [string, string, string][] = [
    ["accent", "bg-accent", "The brand color"],
    ["accent-hover", "bg-accent-hover", "Hover on accent"],
    ["accent-soft", "bg-accent-soft", "Tinted selected state"],
    ["accent-solid", "bg-accent-solid", "Deep blue, white text"],
    ["success", "bg-success", "Done, live, positive"],
    ["danger", "bg-danger", "Destructive, errors"],
    ["streak", "bg-streak", "The streak flame only"],
  ];
  const tints = [["Blue", "#0a84e0"], ["Purple", "#8b5cf6"], ["Orange", "#f97316"]];
  const tiers = ["pupil", "specialist", "expert", "master"];
  return (
    <Block id="color" title="Color" desc="Semantic tokens only. They swap automatically between light and dark. Never hard-code hex for UI chrome.">
      <div className="grid gap-x-8 gap-y-8 md:grid-cols-3">
        <Sub title="Surfaces and lines"><ul className="flex flex-col gap-3">{surfaces.map(([n, c, d]) => <Swatch key={n} name={n} cls={c} note={d} />)}</ul></Sub>
        <Sub title="Text"><ul className="flex flex-col gap-3">{text.map(([n, c, d]) => <Swatch key={n} name={n} cls={c} note={d} />)}</ul></Sub>
        <Sub title="Brand and status"><ul className="flex flex-col gap-3">{brand.map(([n, c, d]) => <Swatch key={n} name={n} cls={c} note={d} />)}</ul></Sub>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Sub title="On accent" hint="Blue surfaces always carry white.">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid h-11 place-items-center rounded-xl bg-accent-solid px-5 text-[14px] font-semibold text-on-accent">on-accent</span>
            <span className="grid size-11 place-items-center rounded-xl bg-accent text-on-accent"><Icon icon={ArrowRight01Icon} size={18} /></span>
            <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-[12.5px] font-medium text-accent-fg">accent-fg on accent-soft</span>
          </div>
        </Sub>
        <Sub title="Category icon tints" hint="Icon color only, in a neutral tile.">
          <div className="flex gap-3">
            {tints.map(([n, c]) => (
              <span key={n} title={n} className="grid size-11 place-items-center rounded-xl border border-line bg-subtle" style={{ color: c }}>
                <Icon icon={ICONS.CodeIcon} size={20} />
              </span>
            ))}
          </div>
        </Sub>
      </div>
      <Sub title="Tier colors" hint="Ratings and badges only.">
        <div className="flex flex-wrap gap-3">
          {tiers.map((t) => (
            <div key={t} className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2">
              <span className="size-5 rounded-full" style={{ background: `var(--tier-${t})` }} />
              <span className="text-[13px] capitalize text-fg-muted">{t}</span>
            </div>
          ))}
        </div>
      </Sub>
    </Block>
  );
}

/* ------------------------------------- type ------------------------------------ */

function Type() {
  const rows: [string, string, ReactNode][] = [
    ["Hero title", "40 / 52 semibold, -0.04em", <p key="a" className="text-[40px] font-semibold leading-[1.08] tracking-[-0.04em]">Data Structures</p>],
    ["Page title", "28–32 semibold, -0.035em", <p key="b" className="text-[30px] font-semibold leading-tight tracking-[-0.035em]">Study rooms</p>],
    ["Section heading", "19 semibold, -0.025em", <p key="c" className="text-[19px] font-semibold tracking-[-0.025em]">Live now</p>],
    ["Card title", "14.5–15 semibold", <p key="d" className="text-[15px] font-semibold tracking-[-0.01em]">Your week in rooms</p>],
    ["Body", "14–14.5 fg-muted", <p key="e" className="max-w-[52ch] text-[14.5px] leading-relaxed text-fg-muted">Shared focus sessions built around a chapter, a contest or an exam.</p>],
    ["Label", "14 medium fg", <p key="f" className="text-[14px] font-medium">Daily reminder</p>],
    ["Secondary", "13–13.5 fg-muted", <p key="g" className="text-[13.5px] text-fg-muted">A nudge at the time you usually study.</p>],
    ["Caption", "12–12.5 fg-subtle", <p key="h" className="text-[12.5px] text-fg-subtle">Mon to Sun</p>],
    ["Eyebrow", "12 uppercase, 0.07em", <p key="i" className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">Today with Sen</p>],
    ["KPI number", "26–34 tabular, -0.04em", <p key="j" className="text-[32px] font-semibold leading-none tabular-nums tracking-[-0.04em]">14.5<span className="ml-0.5 text-[16px] font-medium text-fg-subtle">h</span></p>],
    ["Mono", "Geist Mono, code and O(n)", <p key="k" className="font-mono text-[14px] text-fg-muted">O(n²) → O(n) · arr[0]</p>],
  ];
  return (
    <Block id="type" title="Type" desc="Geist for everything, Geist Mono for code, complexity and indices. Base size is 14px.">
      <Tile className="flex flex-col gap-6">
        {rows.map(([role, spec, sample]) => (
          <div key={role} className="grid gap-1.5 md:grid-cols-[180px_minmax(0,1fr)] md:items-baseline md:gap-6">
            <div>
              <p className="text-[13px] font-medium">{role}</p>
              <p className="text-[12px] text-fg-subtle">{spec}</p>
            </div>
            {sample}
          </div>
        ))}
      </Tile>
    </Block>
  );
}

/* ------------------------------- shape and motion ------------------------------ */

function Shape() {
  const [n, setN] = useState(0);
  const radii: [string, string, string][] = [
    ["rounded-md", "rounded-md", "Menu items"],
    ["rounded-lg", "rounded-lg", "Small buttons, tags"],
    ["rounded-xl", "rounded-xl", "Buttons, inputs"],
    ["rounded-2xl", "rounded-2xl", "Cards"],
    ["rounded-3xl", "rounded-3xl", "Panels, dialogs"],
    ["rounded-full", "rounded-full", "Avatars, dots"],
  ];
  return (
    <Block id="shape" title="Shape and motion" desc="Flat by default. Shadows only on floating layers. Motion is short and always honors reduced motion.">
      <Sub title="Radius">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {radii.map(([name, cls, use]) => (
            <div key={name} className="flex flex-col items-center gap-2 text-center">
              <span className={cn("size-16 border border-line-strong bg-subtle", cls)} />
              <span className="font-mono text-[12px]">{name}</span>
              <span className="text-[12px] text-fg-subtle">{use}</span>
            </div>
          ))}
        </div>
      </Sub>
      <Sub title="Elevation" hint="Cards are flat. Only floating layers get a shadow.">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-panel p-5 text-[13.5px]"><b className="font-medium">Card</b><span className="mt-1 block text-fg-subtle">border-line, no shadow</span></div>
          <div className="rounded-xl border border-line bg-elevated p-5 text-[13.5px] shadow-pop"><b className="font-medium">Popover</b><span className="mt-1 block text-fg-subtle">shadow-pop</span></div>
          <div className="rounded-2xl bg-subtle p-5 text-[13.5px]"><b className="font-medium">Soft block</b><span className="mt-1 block text-fg-subtle">bg-subtle, no border</span></div>
        </div>
      </Sub>
      <Sub title="Motion" hint="Click to replay.">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setN((x) => x + 1)} className={btnSecondary}>Replay</button>
          <span key={`p${n}`} className="animate-pop rounded-xl border border-line bg-panel px-4 py-2 text-[13px]">animate-pop · 140ms</span>
          <span key={`f${n}`} className="animate-fade rounded-xl border border-line bg-panel px-4 py-2 text-[13px]">animate-fade · 160ms</span>
          <span key={`r${n}`} className="l2-rise rounded-xl border border-line bg-panel px-4 py-2 text-[13px]">l2-rise · content entering</span>
        </div>
        <p className="mt-3 text-[12.5px] text-fg-subtle">Layers: popover z-50 · dialog z-[55] · focus mode z-[60] · mobile sheet z-[65] · Ask Sen box z-[70].</p>
      </Sub>
    </Block>
  );
}

/* ------------------------------------ icons ------------------------------------ */

function IconsBlock() {
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const all = useMemo(() => Object.keys(ICONS), []);
  const list = all.filter((n) => n.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Block id="icons" title="Icons" desc={`All ${all.length} icons the product uses, from @hugeicons/core-free-icons. Render with <Icon /> from ui.tsx, never inline. Click one to copy its name.`}>
      <div className="grid gap-4 md:grid-cols-3">
        <Tile>
          <p className="text-[13px] font-medium">Sizes</p>
          <div className="mt-3 flex items-end gap-4 text-fg">
            {[12, 14, 16, 18, 20].map((s) => (
              <span key={s} className="flex flex-col items-center gap-1.5">
                <Icon icon={ICONS.Notification01Icon} size={s} />
                <span className="text-[11.5px] text-fg-subtle">{s}</span>
              </span>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-fg-subtle">12–14 in chips, 15–16 in buttons, 17–18 in nav and tiles.</p>
        </Tile>
        <Tile>
          <p className="text-[13px] font-medium">Color</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-fg"><Icon icon={ICONS.Mortarboard02Icon} size={20} /></span>
            <span className="text-fg-muted"><Icon icon={ICONS.Mortarboard02Icon} size={20} /></span>
            <span className="text-fg-subtle"><Icon icon={ICONS.Mortarboard02Icon} size={20} /></span>
            <span className="text-accent-fg"><Icon icon={ICONS.Mortarboard02Icon} size={20} /></span>
            <span className="text-success"><Icon icon={ICONS.Mortarboard02Icon} size={20} /></span>
            <span className="text-danger"><Icon icon={ICONS.Mortarboard02Icon} size={20} /></span>
          </div>
          <p className="mt-3 text-[12.5px] text-fg-subtle">Icons inherit currentColor. Inactive icons are fg-subtle.</p>
        </Tile>
        <Tile>
          <p className="text-[13px] font-medium">In a tile</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-line bg-subtle text-[#0a84e0]"><Icon icon={ICONS.CodeIcon} size={20} /></span>
            <span className="grid size-10 place-items-center rounded-xl border border-line bg-subtle text-[#8b5cf6]"><Icon icon={ICONS.AiBrain01Icon} size={20} /></span>
            <span className="grid size-10 place-items-center rounded-xl border border-line bg-subtle text-[#f97316]"><Icon icon={ICONS.PenTool01Icon} size={20} /></span>
            <span className="grid size-10 place-items-center rounded-xl bg-accent-solid text-on-accent"><Icon icon={ICONS.PlayIcon} size={18} /></span>
          </div>
          <p className="mt-3 text-[12.5px] text-fg-subtle">Neutral tile with a colored icon. White icon on solid blue.</p>
        </Tile>
      </div>
      <div>
        <label className="relative block max-w-[360px]">
          <Icon icon={Search01Icon} size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search icons" aria-label="Search icons" className="h-10 w-full rounded-xl border border-line bg-panel pl-9 pr-3 text-[14px] outline-none placeholder:text-fg-subtle focus:border-accent" />
        </label>
        <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {list.map((name) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(name);
                  setCopied(name);
                  setTimeout(() => setCopied((c) => (c === name ? null : c)), 1200);
                }}
                title={name}
                className="flex h-[92px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-line bg-panel px-1 text-fg-muted transition-colors hover:bg-hover hover:text-fg"
              >
                <Icon icon={ICONS[name]} size={22} />
                <span className="w-full truncate text-center text-[10.5px] text-fg-subtle">{copied === name ? "Copied" : name.replace(/Icon$/, "")}</span>
              </button>
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="mt-4 text-[13.5px] text-fg-muted">No icon like that.</p>}
      </div>
    </Block>
  );
}

/* -------------------------------------- sen ------------------------------------ */

const MOODS: SenMood[] = ["focus", "excited", "wave", "happy"];
const TONES: SenTone[] = ["aurora", "ember", "mint", "ocean", "sunset", "pearl"];
const ORB_STATES = ["idle", "thinking", "searching", "speaking", "cheer"] as const;

function SenBlock() {
  return (
    <Block id="sen" title="Sen, the mascot" desc="Sen is your AI Senior. Anything Sen says or does uses the Sen mascot. Everything else uses normal icons. Sen is warm, brief and never fakes being a live model.">
      <Sub title="States" hint="SenLive state=… The same nine states at hero and chat size.">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SEN_STATES.map((s) => (
            <li key={s.id} className="flex flex-col items-center rounded-2xl border border-line bg-panel p-4 text-center">
              <div className="grid h-[120px] place-items-center"><SenLive state={s.id} size={92} /></div>
              <p className="mt-1 text-[14px] font-semibold">{s.label}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-fg-muted">{s.hint}</p>
              <div className="mt-3"><SenLive state={s.id} size={30} /></div>
            </li>
          ))}
        </ul>
      </Sub>

      <div className="grid gap-8 lg:grid-cols-2">
        <Sub title="Moods" hint="mood=… sets the face when no state is passed.">
          <Tile className="flex flex-wrap items-end gap-6">
            {MOODS.map((m) => (
              <div key={m} className="flex flex-col items-center gap-2">
                <SenLive mood={m} size={64} />
                <span className="text-[12.5px] text-fg-muted">{m}</span>
              </div>
            ))}
          </Tile>
        </Sub>
        <Sub title="Tones" hint="tone=… for special moments. Default is aurora.">
          <Tile className="flex flex-wrap items-end gap-5">
            {TONES.map((t) => (
              <div key={t} className="flex flex-col items-center gap-2">
                <SenLive tone={t} size={56} />
                <span className="text-[12.5px] text-fg-muted">{t}</span>
              </div>
            ))}
          </Tile>
        </Sub>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Sub title="Orb (inside chat and learning)" hint="SenOrb state=… from learn2/sen-orb.">
          <Tile className="flex flex-wrap items-end gap-6">
            {ORB_STATES.map((s) => (
              <div key={s} className="flex flex-col items-center gap-2">
                <SenOrb size={52} state={s} />
                <span className="text-[12.5px] text-fg-muted">{s}</span>
              </div>
            ))}
          </Tile>
        </Sub>
        <Sub title="Marks and sizes" hint="LogoMark is the product. SenMark is Sen, static.">
          <Tile className="flex flex-wrap items-end gap-6">
            <div className="flex flex-col items-center gap-2"><LogoMark size={40} /><span className="text-[12.5px] text-fg-muted">LogoMark</span></div>
            <div className="flex flex-col items-center gap-2"><SenMark size={40} /><span className="text-[12.5px] text-fg-muted">SenMark</span></div>
            {[20, 28, 36, 52].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2"><SenLive size={s} /><span className="text-[12.5px] text-fg-muted">{s}px</span></div>
            ))}
          </Tile>
        </Sub>
      </div>

      <Sub title="Where Sen speaks" hint="Chat bubbles, the Ask Sen box and the composer.">
        <Tile className="flex max-w-[520px] flex-col gap-3">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-accent-solid px-3.5 py-2 text-[13px] leading-relaxed text-on-accent">Explain two pointers simply</div>
          <div className="flex max-w-[96%] items-start gap-2">
            <SenOrb size={24} className="mt-0.5 shrink-0" />
            <div className="min-w-0 rounded-2xl rounded-tl-md bg-subtle px-3.5 py-2.5">
              <p className="text-[13px] leading-relaxed">Think of two fingers on a sorted list, one at each end. Move whichever finger makes the sum closer to the target.</p>
              <span className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-lg bg-panel px-2.5 text-[12px] font-medium text-fg-muted"><Icon icon={ICONS.NoteAddIcon} size={13} /> Add to notes</span>
            </div>
          </div>
          <div className="ml-8 flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-subtle px-3 py-2.5">
            {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-fg-subtle motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }} />)}
          </div>
        </Tile>
      </Sub>

      <Sub title="Legacy variants" hint="Kept for reference. Do not use in new work.">
        <Tile className="flex flex-wrap items-end gap-8">
          <div className="flex flex-col items-center gap-2"><SenLiveClassic size={56} /><span className="text-[12.5px] text-fg-muted">Classic</span></div>
          <div className="flex flex-col items-center gap-2"><SenCharacterGlassOrb size={56} run /><span className="text-[12.5px] text-fg-muted">Glass orb</span></div>
          <div className="flex flex-col items-center gap-2"><SenCharacterHeadphones size={56} run /><span className="text-[12.5px] text-fg-muted">Headphones</span></div>
          <div className="flex flex-col items-center gap-2"><SenCharacterOrb size={56} run /><span className="text-[12.5px] text-fg-muted">Aurora orb</span></div>
        </Tile>
      </Sub>
    </Block>
  );
}

/* ----------------------------------- buttons ----------------------------------- */

function Buttons() {
  const [noted, setNoted] = useState(false);
  const [on, setOn] = useState("a");
  return (
    <Block id="buttons" title="Buttons" desc="One primary per view. Primary is .btn-primary: lit blue, white text, a soft shine on hover. Everything else is quiet.">
      <Sub title="Primary" hint=".btn-primary">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold">Join</button>
          <button type="button" className="btn-primary inline-flex h-9 items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold"><Icon icon={Add01Icon} size={15} strokeWidth={2.2} /> Create room</button>
          <button type="button" className="btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold">Start lesson 1 <Icon icon={ArrowRight01Icon} size={15} /></button>
          <button type="button" className="btn-primary inline-flex h-12 items-center gap-2 rounded-xl px-6 text-[15px] font-semibold">Start session with Sen <Icon icon={ArrowRight01Icon} size={17} /></button>
          <button type="button" disabled className="btn-primary inline-flex h-10 items-center rounded-xl px-4 text-[14px] font-semibold">Disabled</button>
          <button type="button" className="btn-primary inline-flex h-10 items-center gap-2 rounded-full pl-3.5 pr-4 text-[13.5px] font-semibold"><Icon icon={ICONS.PlayIcon} size={15} /> Continue: Reading cost</button>
        </div>
        <p className="mt-2 text-[12.5px] text-fg-subtle">Heights: h-8 dense · h-9 default · h-10 prominent · h-11–12 hero or full width. The pill is only for the Sen composer chip.</p>
      </Sub>
      <Sub title="Secondary, small, ghost, danger, icon">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={btnSecondary}>Course map</button>
          <button type="button" className={smallButton}><Icon icon={Add01Icon} size={13} /> Link</button>
          <button type="button" className="inline-flex h-9 items-center rounded-xl px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">Ghost</button>
          <button type="button" className="inline-flex h-9 items-center gap-2 rounded-xl border border-danger/30 px-3.5 text-[13.5px] font-medium text-danger transition-colors hover:bg-danger/10"><Icon icon={Delete02Icon} size={15} /> Delete</button>
          <button type="button" className="inline-flex h-9 items-center rounded-xl bg-danger px-3.5 text-[13.5px] font-semibold text-white">Yes, delete</button>
          <button type="button" aria-label="Close" className={iconButton}><Icon icon={Cancel01Icon} size={16} /></button>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-success/10 px-2.5 text-[12.5px] font-semibold text-success">Registered</span>
        </div>
      </Sub>
      <Sub title="Stateful" hint="Notify me becomes Noted: a small pop, the tick draws itself.">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            aria-pressed={noted}
            onClick={() => setNoted((v) => !v)}
            className={cn("relative inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors", noted ? "noted-btn border-success/30 bg-success/10 text-success" : "notify-btn border-line text-fg hover:bg-hover")}
          >
            {noted ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} draw /> : <span className="bell inline-flex"><Icon icon={Notification01Icon} size={14} /></span>}
            {noted ? "Noted" : "Notify me"}
          </button>
          <Choice label="Segmented" value={on} onChange={setOn} options={[{ id: "a", label: "All" }, { id: "b", label: "Live" }, { id: "c", label: "Scheduled" }]} />
        </div>
      </Sub>
    </Block>
  );
}

/* ------------------------------------ forms ------------------------------------ */

function Forms() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [lang, setLang] = useState("python");
  const [name, setName] = useState("Shiva Bajpai");
  return (
    <Block id="forms" title="Forms" desc="Components in settings/controls.tsx. Labels above fields, hints under rows, no divider lines.">
      <div className="grid gap-4 md:grid-cols-2">
        <Tile className="flex flex-col gap-5">
          <Field label="Full name" value={name} onChange={setName} />
          <Field label="Username" prefix="@" value="shivabajpai" onChange={() => {}} />
          <Field label="Institute (read-only)" value="Elysium Institute of Technology" readOnly />
          <Field label="About you" multiline value="" onChange={() => {}} placeholder="A line for your profile" />
        </Tile>
        <Tile className="flex flex-col gap-5">
          {[
            ["Hints before answers", "Sen nudges first, and only shows the answer if you ask.", a, setA],
            ["Quiet hours", "No notifications from 10 pm to 7 am.", b, setB],
          ].map(([label, hint, v, set]) => (
            <div key={label as string} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[14px] font-medium">{label as string}</p>
                <p className="mt-0.5 text-[13px] text-fg-muted">{hint as string}</p>
              </div>
              <Toggle label={label as string} checked={v as boolean} onChange={set as (x: boolean) => void} />
            </div>
          ))}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-medium">Practice language</p>
              <p className="mt-0.5 text-[13px] text-fg-muted">Where you get a choice, Sen starts here.</p>
            </div>
            <Choice label="Language" value={lang} onChange={setLang} options={[{ id: "python", label: "Python" }, { id: "js", label: "JS" }, { id: "cpp", label: "C++" }]} />
          </div>
          <label className="flex items-center justify-between gap-4 text-[14px] font-medium">
            Daily reminder
            <input type="time" defaultValue="20:00" className="h-9 rounded-xl border border-line bg-panel px-3 text-[14px] outline-none focus:border-accent" />
          </label>
        </Tile>
      </div>
      <Sub title="Beam ring" hint="A brand-blue gradient light circles the round send button. Only on the Home prompt, via Composer beam. Class: .l2-beam-ring">
        <div className="flex max-w-[560px] items-center gap-2 rounded-[22px] border border-line-strong bg-panel p-2 pl-4">
          <span className="flex-1 text-[14.5px] text-fg-subtle">Teach me two pointers, or ask anything…</span>
          <span className="grid size-10 place-items-center rounded-full border border-line text-fg-muted"><Icon icon={ICONS.Mic01Icon} size={18} /></span>
          <span className="l2-beam-ring relative mr-1 inline-flex rounded-full"><button type="button" aria-label="Send" className="btn-primary grid size-10 place-items-center rounded-full"><Icon icon={ICONS.ArrowUp02Icon} size={20} strokeWidth={2.2} /></button></span>
        </div>
      </Sub>
    </Block>
  );
}

/* ------------------------------- cards, chips, etc ----------------------------- */

function Surfaces() {
  return (
    <Block id="surfaces" title="Cards, chips and progress" desc="Cards are flat with a 1px border. Soft fills separate things inside them.">
      <div className="grid gap-4 md:grid-cols-3">
        <Tile>
          <p className="text-[14.5px] font-semibold tracking-[-0.01em]">Card</p>
          <p className="mt-0.5 text-[12.5px] text-fg-subtle">Title, subtitle, content</p>
          <div className="mt-4 rounded-2xl bg-subtle p-4 text-[13.5px] text-fg-muted">A soft nested block. No border.</div>
        </Tile>
        <div className="rounded-2xl border border-line p-4">
          <p className="flex items-center gap-2 text-[13px] font-medium text-fg-muted"><span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent-fg"><Icon icon={ICONS.Idea01Icon} size={15} /></span> Concepts started</p>
          <p className="mt-4 text-[32px] font-semibold leading-none tabular-nums tracking-[-0.04em]">12<span className="ml-0.5 text-[16px] font-medium text-fg-subtle">/23</span></p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-accent/15"><div className="h-full w-1/2 rounded-full bg-accent" /></div>
          <p className="mt-2.5 text-[12px] text-fg-subtle">11 still to light up</p>
        </div>
        <Tile className="flex flex-col items-center justify-center text-center">
          <SenOrb size={40} />
          <p className="mt-3 text-[14.5px] font-medium">Nothing pinned yet</p>
          <p className="mt-1 text-[13px] text-fg-muted">Pin pages you open often. Use + on any page.</p>
        </Tile>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Sub title="Chips, badges, counts">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-subtle px-2.5 py-1 text-[12px] font-medium text-fg-muted">Assigned by your college</span>
            <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-[12px] font-medium text-accent-fg">New</span>
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-[12px] font-medium text-success">Live</span>
            <span className="rounded-full bg-subtle px-2 py-0.5 text-[12px] font-medium tabular-nums text-fg-muted">3</span>
            <span className="rounded-md bg-subtle px-1.5 py-0.5 text-[11.5px] font-medium text-fg-muted">DSA</span>
            <Kbd>⌘</Kbd><Kbd>K</Kbd>
            <VerifiedBadge size={18} />
          </div>
        </Sub>
        <Sub title="Avatars and logos">
          <div className="flex items-center gap-3">
            {[24, 32, 40, 56].map((s) => <Avatar key={s} initials="SB" size={s} />)}
            <LogoMark size={32} />
          </div>
        </Sub>
        <Sub title="Progress" hint="Always paired with text.">
          <div className="flex max-w-[420px] flex-col gap-4">
            <div>
              <div className="flex justify-between text-[12.5px] text-fg-muted"><span>2 of 6 released lessons</span><span className="font-semibold text-fg">33%</span></div>
              <div className="mt-2 flex gap-1">{[1, 1, 0, 0, 0, 0].map((d, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", d ? "bg-accent" : "bg-accent/15")} />)}</div>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-success/15"><div className="h-full w-3/4 rounded-full bg-success" /></div>
          </div>
        </Sub>
        <Sub title="List row (contest)">
          <div className="flex max-w-[420px] items-center gap-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border border-line bg-white"><svg width="20" height="20" viewBox="0 0 24 24"><rect x="3" y="11" width="4" height="9" fill="#318ce7" /><rect x="10" y="4" width="4" height="16" fill="#318ce7" /><rect x="17" y="8" width="4" height="12" fill="#318ce7" /></svg></span>
            <div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-medium">Codeforces Round 1021</p><p className="mt-0.5 text-[12px] text-fg-subtle">Fri, 8:05 pm · in 3 days</p></div>
            <button type="button" className="h-8 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted hover:text-fg">Register</button>
          </div>
        </Sub>
      </div>
    </Block>
  );
}

/* --------------------------------- overlays ------------------------------------ */

function Overlays() {
  return (
    <Block id="overlays" title="Menus, dialogs and tooltips" desc="Floating layers are the only things with a shadow. Close on Escape and outside click. Dialogs trap focus semantics with role=dialog.">
      <div className="grid gap-6 md:grid-cols-3">
        <Sub title="Menu">
          <div className="w-[230px] rounded-xl border border-line bg-elevated p-1.5 shadow-pop">
            {["Profile", "Settings", "Billing"].map((l) => <div key={l} className={menuItem}>{l}</div>)}
            <div role="separator" className="-mx-1.5 my-1.5 h-px bg-line" />
            <div className={cn(menuItem, "text-danger hover:text-danger")}>Log out</div>
          </div>
        </Sub>
        <Sub title="Tooltip">
          <span className="inline-flex items-center gap-2 rounded-md bg-fg px-2 py-1 text-[12px] font-medium text-panel shadow-pop">Home <Kbd className="border-0 bg-panel/20 text-panel">H</Kbd></span>
        </Sub>
        <Sub title="Dialog">
          <div className="rounded-3xl border border-line bg-elevated p-5">
            <SenMark size={32} />
            <p className="mt-2.5 text-[17px] font-semibold tracking-[-0.025em]">Let&apos;s set your pace</p>
            <p className="mt-0.5 text-[13px] text-fg-muted">Three taps. You can change any of it later.</p>
            <div className="mt-4 flex gap-2">
              <button type="button" className={btnSecondary}>Not now</button>
              <button type="button" className="btn-primary inline-flex h-9 flex-1 items-center justify-center rounded-xl px-4 text-[13.5px] font-semibold">Begin lesson 1.1</button>
            </div>
          </div>
        </Sub>
      </div>
    </Block>
  );
}

/* ----------------------------------- graph ------------------------------------- */

const DEMO_MASTERY: Record<string, number> = { "coding-basics": 0.9, "big-o": 0.85, "cost-reading": 0.8, "space-time": 0.7, arrays: 0.75, "two-pointers": 0.8, "sliding-window": 0.72, "prefix-sums": 0.2, "hash-maps": 0.15, recursion: 0.1 };

const EMPTY_ART: [ArtKind, string][] = [
  ["friends", "No friends, requests, suggestions"],
  ["activity", "No activity or timeline"],
  ["rooms", "No rooms or sessions"],
  ["daily", "No previous questions"],
  ["noticed", "Nothing Sen has noticed"],
  ["chart", "No rating or trend"],
  ["radar", "No topic scores"],
  ["clock", "No study pattern"],
  ["certificate", "No certificates"],
  ["missing", "Room or link not found"],
  ["contests", "Contests page, not open yet"],
  ["icpc", "ICPC Arena hero, no events in a city"],
  ["billing", "Billing page, not open yet"],
  ["help", "Help page, not open yet"],
  ["admin", "Admin page, not open yet"],
  ["waiting", "Application waiting for approval"],
  ["stepFind", "ICPC Arena step: find an event"],
  ["stepApply", "ICPC Arena step: apply"],
  ["stepApproved", "ICPC Arena step: get approved"],
  ["stepCompete", "ICPC Arena step: compete"],
];

function EmptyBlock() {
  return (
    <Block id="empty" title="Empty states" desc="A new learner never sees fake history. Each empty area gets a quiet line-art illustration, one line saying what will appear, and at most one action. Use EmptyState / EmptyArt from components/empty-art.tsx.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {EMPTY_ART.map(([kind, use]) => (
          <Tile key={kind}>
            <div className="flex flex-col items-center gap-2 py-3 text-center">
              <EmptyArt kind={kind} />
              <p className="text-[12.5px] font-medium text-fg">{kind}</p>
              <p className="text-[12px] text-fg-subtle">{use}</p>
            </div>
          </Tile>
        ))}
      </div>
    </Block>
  );
}

function GraphBlock() {
  return (
    <Block id="graph" title="Knowledge graph" desc="BrainGraph shows the concept map. Pass zoomable wherever it appears: + and − zoom, the hand resets, pinch and Ctrl-scroll also work.">
      <Tile>
        <div className="flex items-center justify-between gap-3 px-1"><GraphLegend /></div>
        <BrainGraph mastery={DEMO_MASTERY} labels="all" calmEdges zoomable controlsUp className="mt-2" />
      </Tile>
    </Block>
  );
}

/* ---------------------------------- layout ------------------------------------- */

function LayoutBlock() {
  return (
    <Block id="layout" title="Layout" desc="Mobile first. Nothing scrolls sideways at 375px unless it is an intentional chip row.">
      <div className="grid gap-6 md:grid-cols-2">
        <Sub title="Main and rail" hint="lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid h-[200px] grid-cols-[1fr_96px] gap-3">
            <div className="flex flex-col gap-3"><div className="h-14 rounded-2xl border border-line bg-panel" /><div className="flex-1 rounded-2xl border border-line bg-panel" /></div>
            <div className="flex flex-col gap-3"><div className="h-20 rounded-2xl border border-line bg-panel" /><div className="flex-1 rounded-2xl border border-line bg-panel" /></div>
          </div>
        </Sub>
        <Sub title="Settings" hint="210px sub-nav and a 760px column">
          <div className="grid h-[200px] grid-cols-[72px_1fr] gap-3">
            <div className="flex flex-col gap-2">{[0, 1, 2, 3, 4].map((i) => <div key={i} className={cn("h-7 rounded-lg", i === 0 ? "bg-active" : "bg-subtle")} />)}</div>
            <div className="flex flex-col gap-3"><div className="h-6 w-32 rounded-md bg-subtle" /><div className="flex-1 rounded-2xl border border-line bg-panel" /><div className="h-16 rounded-2xl border border-line bg-panel" /></div>
          </div>
        </Sub>
      </div>
      <Tile>
        <ul className="grid gap-3 text-[13.5px] text-fg-muted sm:grid-cols-2">
          <li><b className="font-medium text-fg">Container.</b> max-w-[1120–1240px], px-4 sm:px-6 lg:px-8, py-6 lg:py-8.</li>
          <li><b className="font-medium text-fg">Padding.</b> p-4 compact, p-5 sm:p-6 main. Gaps 3, 4, 5. Section rhythm mt-7 to mt-10.</li>
          <li><b className="font-medium text-fg">Sidebar.</b> Full, icons only, hidden. Everything must work collapsed.</li>
          <li><b className="font-medium text-fg">Pinned.</b> Max 3. Empty for new learners.</li>
        </ul>
      </Tile>
    </Block>
  );
}

/* ----------------------------------- stages ------------------------------------ */

function Stages() {
  return (
    <Block id="stages" title="Learner stages" desc="Home changes with where the learner is. Design every new Home element for all four. Preview them in Settings, Platform view.">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((s) => (
          <div key={s.id} className="flex flex-col rounded-2xl border border-line bg-panel p-4">
            <span className="grid size-9 place-items-center rounded-xl bg-subtle text-fg-muted"><Icon icon={s.icon} size={18} /></span>
            <p className="mt-3 text-[15px] font-semibold tracking-[-0.015em]">{s.name}</p>
            <p className="text-[12px] text-fg-subtle">{s.when}</p>
            <p className="mt-2 text-[13px] leading-snug text-fg-muted">{s.trigger}</p>
            <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Sen</p>
            <p className="mt-1 text-[13px] leading-snug text-fg-muted">{s.sen}</p>
            <p className="mt-3 text-[12.5px] text-fg-subtle">Success: <span className="text-fg">{s.success}</span></p>
          </div>
        ))}
      </div>
      <Link href="/me/settings#platform" className={cn(btnSecondary, "w-fit")}>Preview as each stage <Icon icon={ArrowRight01Icon} size={14} /></Link>
    </Block>
  );
}

/* ---------------------------------- voice, a11y -------------------------------- */

function Voice() {
  return (
    <Block id="voice" title="Voice and accessibility">
      <div className="grid gap-4 md:grid-cols-2">
        <Tile>
          <h3 className="text-[14.5px] font-semibold">Voice</h3>
          <ul className="mt-3 flex flex-col gap-2 text-[13.5px] leading-snug text-fg-muted">
            <li>Sentence case: &ldquo;Start session with Sen&rdquo;.</li>
            <li>Short and specific: &ldquo;Opens week 3&rdquo;, not &ldquo;Coming soon&rdquo;.</li>
            <li>Warm, never guilt-tripping. Celebrate, then let go.</li>
            <li>Hint before answer. One idea at a time.</li>
            <li>UI language is English.</li>
          </ul>
        </Tile>
        <Tile>
          <h3 className="text-[14.5px] font-semibold">Accessibility</h3>
          <ul className="mt-3 flex flex-col gap-2 text-[13.5px] leading-snug text-fg-muted">
            <li>Visible focus on everything. Real buttons and links.</li>
            <li>Icon-only controls have an aria-label.</li>
            <li>role=switch, radiogroup, dialog, and aria-live for status.</li>
            <li>Targets at least 32px. Respect reduced motion.</li>
            <li>Never use color alone to show state.</li>
          </ul>
        </Tile>
      </div>
      <p className="text-[13px] text-fg-subtle">The full rules and the agent checklist live in <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[12.5px]">DESIGN.md</code>.</p>
    </Block>
  );
}
