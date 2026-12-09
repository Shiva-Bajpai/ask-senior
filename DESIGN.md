# Ask Senior Design System

Every agent and every contributor follows this file. Read it before you change or add any UI.

**The three rules above all others**

1. **Reuse before you create.** Look in `src/components/ui.tsx`, `src/components/card.tsx`, `src/components/settings/controls.tsx` and the global classes in `src/app/globals.css` first. If a pattern exists, use it.
2. **Tokens, not values.** Colors, radii, shadows and motion come from the tokens below. No hard-coded hex for UI chrome.
3. **If this file and the code disagree, ask.** Do not silently invent a new pattern. If you add a real new pattern, document it here in the same change.

---

## 1. Principles

- **Calm.** One main idea per screen. Quiet surfaces, one accent color, generous space.
- **Sen is the guide.** The AI mentor (Sen) is present and warm, never gimmicky. Sen's output is never faked as if it were real AI when it is not.
- **Hierarchy through size, weight and space, not decoration.** Do not reach for borders, shadows or color to separate things when spacing and a soft fill will do.
- **Works in light and dark.** Every screen is checked in both themes.
- **Fast to scan.** Short labels, sentence case, numbers in `tabular-nums`.

## 2. Hard rules (learned from review, do not break)

| Do | Don't |
|---|---|
| Blue (`accent`) surfaces carry **white** text and icons | Dark/black text or icons on a blue background |
| Primary actions use `.btn-primary` | Black buttons (`bg-fg text-panel`) or a one-off blue |
| Separate content with space and soft fills (`bg-subtle`) | Harsh divider lines, `divide-y`, thick borders |
| Flat cards with a 1px `border-line` | Drop shadows on cards, panels and chips |
| Category icons get their own icon color inside a neutral tile | Tinted background blobs behind icons when only the icon color was asked for |
| Plain, simple illustrations in `currentColor` (neutral line-art) | Colorful or busy illustrations, gradients in artwork |
| Keep shapes consistent per component type (see Radius) | Mixing pill and square versions of the same control in one view |
| A new user sees an honest empty state | Fake data that implies history (pins, contests from unlinked platforms, streaks) |

Legacy exceptions that exist in code today and are **not** a pattern to copy: the dark hero cards in Study rooms and Practice, `bg-[#0f172a]` hero surfaces.

## 3. Design tokens

All tokens live in `src/app/globals.css` and are exposed to Tailwind v4 through `@theme inline`. Use the Tailwind names.

### Color (semantic)

| Token (Tailwind) | Use |
|---|---|
| `bg-canvas` | Page background |
| `bg-panel` | Cards, panels, inputs (white in light, near-black in dark) |
| `bg-elevated` | Popovers, menus, floating panels |
| `bg-subtle` | Soft fills: stat tiles, input trays, chips, tracks |
| `bg-hover` / `bg-active` | Hover and selected row states |
| `border-line` / `border-line-strong` | Default borders / emphasized borders |
| `text-fg` | Primary text |
| `text-fg-muted` | Secondary text, descriptions |
| `text-fg-subtle` | Captions, hints, inactive icons |
| `accent` (`#00a3ff` light, `#1aadff` dark) | The one brand color: progress, selection, links, highlights |
| `accent-soft` | Tinted backgrounds for selected or informational states |
| `accent-fg` | Blue text on light surfaces (links, "You are here", eyebrow labels) |
| `accent-solid` | Deep blue where white text must read comfortably |
| `on-accent` | Text/icons on `accent` surfaces. It is **white**. |
| `success` | Done, verified, positive deltas, live |
| `danger` | Destructive actions, errors |
| `streak` | The streak flame only |

**Domain tints.** Course/stage icons may use a single icon color: blue `#0a84e0`, purple `#8b5cf6`, orange `#f97316`. Icon color only, inside a neutral `border-line bg-subtle` tile. Brand logos (LeetCode, Codeforces, CodeChef) use their own colors via `simple-icons`.

**Tier colors** (`--tier-*`) belong to the rating/badge system only.

### Typography

Font: Geist (`font-sans`), Geist Mono (`font-mono`) for code, complexity notation and indices. Base is 14px / 1.45.

| Role | Classes |
|---|---|
| Page title | `text-[28px] sm:text-[32px] font-semibold tracking-[-0.035em] leading-tight` |
| Hero title | `text-[32px] sm:text-[40px] font-semibold tracking-[-0.04em]` |
| Section heading | `text-[19px] font-semibold tracking-[-0.025em]` |
| Card title | `text-[14.5px]–[15px] font-semibold tracking-[-0.01em]` |
| Body | `text-[14px]–[14.5px] text-fg-muted leading-relaxed` |
| Label / row title | `text-[14px] font-medium text-fg` |
| Secondary | `text-[13px]–[13.5px] text-fg-muted` |
| Caption | `text-[12px]–[12.5px] text-fg-subtle` |
| Eyebrow | `text-[12px] font-semibold uppercase tracking-[0.07em]` (`text-accent-fg` or `text-fg-subtle`) |
| KPI number | `text-[26px]–[34px] font-semibold leading-none tabular-nums tracking-[-0.04em]`, unit in `text-fg-subtle` |

Max line length for prose: `max-w-[52ch]`–`[62ch]`.

### Radius

| Radius | Use |
|---|---|
| `rounded-md` | Menu items, tiny chips |
| `rounded-lg` | Small buttons (h-8/9), small inputs, tags |
| `rounded-xl` | Standard buttons (h-10+), inputs, tiles, segmented controls |
| `rounded-2xl` | Cards, stat tiles, grouped settings |
| `rounded-3xl` | Page-level panels, dialogs, hero surfaces |
| `rounded-full` | Avatars, status dots, count pills, round icon buttons |

### Spacing

Use the Tailwind scale. Page padding `px-4 sm:px-6 lg:px-8`. Card padding `p-4` (rail/compact) or `p-5 sm:p-6` (main). Gaps between cards `gap-3`/`gap-4`/`gap-5`. Vertical rhythm between page sections `mt-7`–`mt-10`.

### Elevation

Flat by default. Cards: `border border-line bg-panel`, no shadow. The only shadows are `shadow-pop` on floating layers (`popoverPanel`, tooltips) and the focus ring. Do not add `shadow-raised` or custom shadows to cards.

### Motion

Short and purposeful. Use `animate-pop` (140ms) for things that appear, `animate-fade` (160ms), `l2-rise` for content entering. Hover/press: `transition-colors`, `active:scale-[0.97]`–`[0.99]`. Always respect reduced motion: wrap custom animation in `@media (prefers-reduced-motion: reduce)` and disable it.

### Beam ring

A slow brand-blue gradient light that circles a round button (`.l2-beam-ring` in `globals.css`, enabled on the Composer with `beam`). Used only on the Home prompt's send button, which is the normal `.btn-primary` blue circle with a white arrow. The ring sits on a wrapper so the button's own shine is not affected. Brand blues only. It keeps moving even when the button is disabled (an empty prompt), and stops only for reduced motion.

### Layers (z-index)

Popover/menu `z-50` · dialog `z-[55]` · focus mode `z-[60]` · mobile sheet `z-[65]` · floating assistant box `z-[70]`.

## 4. Iconography

- Use `Icon` from `src/components/ui.tsx` with `@hugeicons/core-free-icons`. Never inline a raw icon library elsewhere.
- Sizes: 12–14 inside chips and small buttons, 15–16 inside buttons, 17–18 in nav/tiles. Default stroke 1.6, `strokeWidth={3}` for ticks.
- Icons inherit `currentColor`. Inactive icons use `text-fg-subtle`.
- Check the export exists: `grep -w IconName node_modules/@hugeicons/core-free-icons/dist/types/index.d.ts`.
- Custom SVG art (illustrations, graphs) uses `currentColor` and CSS variables, never hard-coded colors, so it follows the theme.

## 5. Components

### Buttons

| Type | Classes | When |
|---|---|---|
| **Primary** | `btn-primary` + layout classes (`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold`) | The one main action in a view |
| **Secondary** | `inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg` (`btnSecondary` in `settings/controls.tsx`) | Alternatives |
| **Small** | `smallButton` in `card.tsx` | Inline, in dense rows |
| **Ghost** | `text-fg-muted hover:bg-hover hover:text-fg`, no border | Toolbars, quiet actions |
| **Danger** | `bg-danger text-white` for confirm, `border-danger/30 text-danger hover:bg-danger/10` to start | Destructive, always two-step |
| **Icon** | `iconButton` in `ui.tsx` | Icon-only, always with `aria-label` |

Rules: one primary per view or card. Heights: `h-8` dense, `h-9` default, `h-10` prominent, `h-11`–`h-12` hero/full-width. Primary is a lit blue gradient with white text and a soft hover shine. `.btn-tactile` and `.l2-chip-primary` are the same style under older names; new code uses `btn-primary`. A disabled primary fades automatically.

### Cards and panels

- Standard card: `rounded-2xl border border-line bg-panel p-5`. Use `Card` (`card.tsx`) when it has a title, subtitle and action.
- Page-level panel: `rounded-3xl`.
- Soft nested block: `rounded-2xl bg-subtle p-4`, no border.
- Stat tile: `rounded-2xl border border-line p-4` with a number, label and a one-line caption.

### Rows, lists, groups (settings pattern)

Use `Section`, `Group`, `Row`, `Toggle`, `Choice`, `Field` from `src/components/settings/controls.tsx`. A `Row` is label and hint on the left, control on the right. Groups are separated by space, not lines.

### Segmented / choice

`Choice` (`settings/controls.tsx`): `rounded-xl bg-subtle p-1`, active option `bg-panel text-fg`. Use for 2–5 mutually exclusive options. Mark with `role="radiogroup"` / `role="radio"`.

### Toggle

`Toggle`: `role="switch"`, 40×24, blue when on, white knob.

### Inputs

`Field`: `rounded-xl border border-line bg-panel`, `focus-within:border-accent`, label above in `text-[13px] font-medium text-fg-muted`. Read-only fields use `bg-subtle`.

### Chips and badges

- Status/info chip: `rounded-lg bg-subtle px-2.5 py-1 text-[12px] font-medium text-fg-muted`.
- Count pill: `rounded-full bg-subtle px-2 py-0.5 text-[12px] tabular-nums`.
- Accent chip: `bg-accent-soft text-accent-fg`.
- Success chip: `bg-success/10 text-success`.
- Pills (`rounded-full`) are for counts and live states. Do not make buttons pill-shaped unless they are the chip primary in the Sen composer.

### Progress

Track `h-1.5 rounded-full bg-accent/15`, fill `bg-accent`. Segmented progress (lessons) uses one segment per item with `gap-1`. Success progress uses `success`. Always give meaning in text next to it ("3 of 6 lessons").

### Menus, popovers, dialogs

- Popover/menu: `popoverPanel` + `menuItem` from `ui.tsx` (`rounded-xl border bg-elevated shadow-pop animate-pop`). Close on Escape and outside click (`usePopover`).
- Dialog: `fixed inset-0 z-[55]`, scrim `bg-scrim`, panel `rounded-3xl border border-line bg-elevated p-6 animate-pop`, `role="dialog" aria-modal`.
- Tooltip: `Tip` in `ui.tsx`.

### Avatars, logos

`Avatar` (initials with optional photo), `LogoMark` for the product mark, `VerifiedBadge` for verified handles.

### Empty states

Never show fake history. Say what will appear and how to start it, with one action: "Pin pages you open often. Use + on any page." / "Link your accounts and their upcoming rounds show up here."

Larger empty areas (friends, activity, rooms, previous questions, Sen's notes, profile cards) use `EmptyState` / `EmptyArt` from `src/components/empty-art.tsx`: a 120×88 line-art illustration in `currentColor` with one accent detail, a short title, one sentence, and at most one action. Kinds: `friends`, `activity`, `rooms`, `daily`, `noticed`, `chart`, `radar`, `clock`, `certificate`, `missing`, and one for each page that is not open yet (`contests`, `icpc`, `billing`, `help`, `admin`; Ratings reuses `chart`). Pages that are not built use `PagePlaceholder`: art, a short headline, what will be there and no boxed card. Add new kinds on the same grid and list them on `/design`.

### New platform view

When Settings, Platform view is **New**, every screen starts from zero: no streak, solved problems, quiz scores, friends, feed, badges, rating or mastery. Use `useIsNew()` (`src/lib/home-state.ts`) in components and `readHomeState()` in stores, and keep New data in its own storage slot so switching views never overwrites the others. Do not show a "Previewing as…" banner for New.

### Contests

Built in `src/components/compete/`. Patterns that are new and reusable:

- **Register CTA.** One call to action for every round: `btn-primary` "Register", then a solid green `bg-success text-white` "Registered" with a tick. Do not invent a second style for rounds on other platforms.
- **Host logos.** Ask Senior, LeetCode, Codeforces and CodeChef are shown by their logo tile (`HostMark`), never by a colored pill. `HOST_COLOR` is only for the small filter dots.
- **Contest calendar.** A month calendar in the sidebar. A day with a round is tinted in that platform's color (a small count if there are two), today has an accent outline, and tapping a day lists its rounds right below with logo, time, length and a badge once registered. Arrows move between months and past rounds show too.
- **Digits.** Days, hours, minutes and seconds as `bg-subtle` tiles (`Digits`). Use for any countdown.
- **Time split.** One bar cut into minutes per problem, plus a slider per problem. Sen suggests the split; the learner owns it.
- **Preview clock.** `?clock=live` or `?clock=results` on a contest URL previews a round that is under way or finished. `?mode=virtual` replays a past round.
- **Sen in a rated round** coaches pace only. Hints are on only in virtual rounds, for a 5 minute penalty.

### ICPC Arena

Offline coding events that Ask Senior runs with colleges and clubs, as practice for ICPC (`src/components/compete/arena-*.tsx`). Learners apply, the organisers approve them in the admin panel, and the page changes with their status:

- **Not applied:** public details only (when, seats, format) and one primary "Apply".
- **Pending:** "Your application is with the organisers": a vertical timeline (Applied with the time, Organisers review with a pulsing amber dot, Approved, Event day), your submitted details, "Prepare with Sen while you wait" and Withdraw, beside the envelope-and-clock illustration. The venue and check-in details stay locked.
- **Approved:** "You're in", a pass with a code, a countdown, the venue, what to bring and the organiser contact. On the day the schedule highlights **Now** for check-in and the contest.
- **Declined:** a short, kind message and a way to other events.
- **Past:** official results, a standings table (rank, participant, program, solved, penalty) with your row highlighted.

Every event page also has an at-a-glance strip (date, start, format, city), Add to calendar (downloads an .ics file), Share (copies the link), Open in Maps once approved, and a short Questions list. Host logos are images in `public/arena/` (`HostTile`); swap a file for the real logo and it shows everywhere.

Locked details always say why ("Shared once you are approved") with a lock icon. Status uses `StatusChip` (amber waiting, green with the badge-check "You're in", red not this time). Preview any state with `?as=none|pending|approved|declined` and `?stage=checkin|contest|results` on an event URL. Approval itself is not connected yet, so a real application stays pending until the admin panel exists.

### AI interview

Mock interviews with Sen, in Practice (`/practice/ai-interview`, `src/components/interview/`, data in `src/lib/interview/`). One page. The landing is calm: one "Create interview" button, three how-it-works steps and past interviews (honest empty state). Never put the whole form on the landing. Stages: **Create** (a one-question-per-screen wizard with a progress bar: role, level and company, job description (skippable), skills Sen will judge, focus, length and style, then a review) → **Prep** (Sen reads the JD with a scan and highlights, shows its thinking step by step, then the plan with a time split) → **Waiting room** (Sen joins, ready checklist, 3-2-1) → **Room** (full screen, `z-[60]`, sidebar hidden). Two characters share a panel, like a call: **Dev**, the interviewer (`DevMark`, a flat head in one solid warm coral with character: a raised curious brow, a confident smirk with a dimple, glasses with a glint, rosy cheeks and a pencil behind his ear (he takes notes); head only; his brows lift when he listens and bounce when he talks; `tone` prop for seafoam, indigo, teal or amber; head only), with a `tone` prop for seafoam, indigo, teal or amber; head and shoulders at small sizes; `tone` prop for seafoam, indigo or amber; head and shoulders at small sizes; no mouth movement; `tone` prop for sun, seafoam, indigo or amber); his own male Cartesia voice), and **Sen**, the learner's coach on their side (the cloud, a female voice) who takes the notes. Sen opens ("as you know me"), introduces Dev, Dev greets by name and asks how you are feeling, then runs the questions; the tile of whoever speaks lights up and subtitles fill in word by word. The mic opens by itself on your turn, and Dev reacts to what you actually said with a tailored follow-up. At the end Dev hands back to Sen. No live notes or checklist are shown, as a real interviewer keeps those private. Never use the browser voice → **Judging** → **Scorecard** (score ring, skill radar against the bar for the level, strengths and gaps, answer patterns, "Dev's take" as the interviewer and "Sen's note" as the coach, every question reviewed with the key terms Sen heard, what you covered and missed, and a stronger answer, and what Sen made: a 6 day plan, notebook notes, a reminder to interview again).

Patterns: `iv-stage` rings around Sen for speaking, listening and thinking; `iv-bars` voice bars; `iv-rise`, `iv-mark`, `iv-grow`, `iv-pop` entrances (all disabled for reduced motion, in `interview.css`). Past scores are kept in `localStorage` (`senior.interviews.v1`). Questions and scoring are a prepared set with a keyword-and-structure check, and the UI says so; `scoreAnswer` and `buildReport` are where a live model plugs in.

### Knowledge graph

Use `BrainGraph` (`src/components/learn2/brain-graph.tsx`). Add `zoomable` wherever it is shown; zoom controls are `+`, `−` and reset. `controlsUp` lifts the controls into the heading row when the header has free space on the right.

## 6. Sen (the AI mentor)

- Components: `SenOrb` (`learn2/sen-orb.tsx`, states `idle | thinking | searching | speaking | cheer`), `SenLive` (`sen-live.tsx`, animated with presence dot), `SenMark` (static mark).
- Use the Sen logo for anything that is Sen speaking (messages, "Ask Sen", status). Use normal icons for everything else.
- Voice: warm, brief, concrete. One idea at a time. Hint before answer. Never guilt a learner for missing days. Celebrate then let go.
- Sen's replies in the UI are currently canned (`replyFor` in `shell/senior-panel.tsx`). Do not present them as live AI output. When real AI is wired, it replaces that function.
- Inline Sen surfaces (Ask Sen box): draggable, resizable, soft fills, no divider lines, white text on blue user bubbles, an "Add to notes" action on every Sen reply.

## 7. Layout

- Page container: `mx-auto w-full max-w-[1120px]–[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8`. Settings use a 210px sub-nav plus a `max-w-[760px]` content column.
- Main + rail: `grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]`.
- Mobile first. Nothing scrolls horizontally at 375px unless it is an intentional chip row (`overflow-x-auto`, hidden scrollbar, edge fade).
- Sidebar has three modes (full, icons, hidden). Anything in the sidebar must work in the collapsed state (`collapsed:` variant).
- Learner stages (New, Active, Away, Done) change what Home shows. Design every new Home element for all four. See Settings > Platform view.

## 8. Content and copy

- Sentence case everywhere ("Start session with Sen", not "Start Session With Sen").
- Short. Say what it does. No filler ("Please", "Simply").
- Numbers: `tabular-nums`, units in a quieter color.
- Honest and specific: "Opens week 3" not "Coming soon".
- UI language is English. Keep jargon to what a first-year CS student knows, or explain it.

## 9. Accessibility

- Visible focus on everything (`:focus-visible` outline is global).
- Real elements: `button` for actions, `a`/`Link` for navigation. Icon-only controls have `aria-label`.
- Roles: `role="switch"` for toggles, `radiogroup`/`radio` for choices, `role="dialog" aria-modal` for dialogs, `aria-live="polite"` for status text.
- Touch targets at least 32px (prefer 40px for primary mobile actions).
- Contrast: body text on `panel` meets AA. White on `#00a3ff` is weak, so large blue surfaces use `.btn-primary` / `accent-solid`, and small blue text on light uses `accent-fg`.
- Respect `prefers-reduced-motion`.
- Do not rely on color alone for state: pair color with an icon or text.

## 10. Code conventions

- Next.js 16 (App Router). **Read `node_modules/next/dist/docs/` before writing Next code** (see `AGENTS.md`).
- Tailwind v4 utilities with the tokens above. Merge classes with `cn` from `@/lib/cn`.
- Client components start with `"use client"`. Pages that export `metadata` stay server components and render a client view.
- Persisted UI state uses `useSyncExternalStore` stores (`lib/preferences.ts`, `lib/home-state.ts`, `lib/pins.ts`, `lib/settings.ts`) with `localStorage` wrapped in try/catch, and a stable server snapshot.
- Shared global styles go in `src/app/globals.css`. A class needed on every route (like `.btn-primary`) must live there, not in a feature stylesheet, because feature CSS only loads on routes that import it.
- No new dependencies without asking.
- Verify before you say it is done: `npx tsc --noEmit -p .` and `npx eslint <changed files>`. Check light and dark.

## 11. Agent checklist (before you finish a UI change)

- [ ] Reused an existing component or class where one exists.
- [ ] Only tokens for color, radius, shadow, motion.
- [ ] White text/icons on blue. No black buttons. No gradients except `.btn-primary`.
- [ ] No harsh dividers, no card shadows.
- [ ] Works at 375px and desktop, in light and dark.
- [ ] Keyboard and screen-reader basics (focus, labels, roles).
- [ ] Honest empty state for new users, no invented history.
- [ ] Copy is short, sentence case, specific.
- [ ] `tsc` and `eslint` pass on what you touched.
- [ ] If you introduced a new pattern, you documented it here.

## 12. Known debt

- `.btn-tactile` and `.l2-chip-primary` are aliases of `.btn-primary`. Migrate call sites over time.
- Dark hero cards in Study rooms and Practice predate these rules.
- Many Settings values (notifications, privacy, Sen tone) are stored locally but not yet read by the rest of the app.
- Sen replies are canned until a real model is connected.
- There is one onboarding flow, `components/onboarding/onboarding.tsx`, served at `/onboarding` and `/meet-sen`. The older variants were removed (they are in git history).
