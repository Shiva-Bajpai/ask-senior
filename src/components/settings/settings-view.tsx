"use client";

import {
  AiMagicIcon,
  DatabaseIcon,
  Delete02Icon,
  Download01Icon,
  Logout03Icon,
  Mortarboard02Icon,
  Notification01Icon,
  PaintBoardIcon,
  RefreshIcon,
  Route01Icon,
  SecurityCheckIcon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { learn } from "@/lib/learn/progress";
import { l2, useL2, type Minutes } from "@/lib/learn2/store";
import { setSidebar, useSidebarMode, useTheme, type SidebarMode, type ThemePref } from "@/lib/preferences";
import { settings, useSettings } from "@/lib/settings";
import { currentUser } from "@/lib/user";
import { COURSE } from "@/lib/learn/dsa";
import { Avatar, Icon } from "../ui";
import { Choice, Field, Group, Row, Section, Toggle, btnSecondary } from "./controls";
import { ExperienceSection } from "./experience";

const TABS: { id: string; label: string; icon: IconSvgElement }[] = [
  { id: "account", label: "Account", icon: UserCircleIcon },
  { id: "appearance", label: "Appearance", icon: PaintBoardIcon },
  { id: "learning", label: "Learning", icon: Mortarboard02Icon },
  { id: "sen", label: "Sen", icon: AiMagicIcon },
  { id: "notifications", label: "Notifications", icon: Notification01Icon },
  { id: "privacy", label: "Privacy", icon: SecurityCheckIcon },
  { id: "platform", label: "Platform view", icon: Route01Icon },
  { id: "data", label: "Data & account", icon: DatabaseIcon },
];

export function SettingsView() {
  const [tab, setTab] = useState("account");

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (TABS.some((t) => t.id === h)) setTab(h);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const go = (id: string) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">Settings</h1>
        <p className="mt-1 text-[14.5px] text-fg-muted">Your account, how Ask Senior looks and behaves, and how Sen works with you.</p>
      </header>

      <div className="mt-7 grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Settings sections" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:sticky lg:top-6 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0 lg:pb-0">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => go(t.id)}
                className={cn("flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 text-[14px] font-medium transition-colors", on ? "bg-active text-fg" : "text-fg-muted hover:bg-hover hover:text-fg")}
              >
                <Icon icon={t.icon} size={17} className={on ? "text-fg" : "text-fg-subtle"} />
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 max-w-[760px]">
          {tab === "account" && <AccountSection />}
          {tab === "appearance" && <AppearanceSection />}
          {tab === "learning" && <LearningSection />}
          {tab === "sen" && <SenSection />}
          {tab === "notifications" && <NotificationsSection />}
          {tab === "privacy" && <PrivacySection />}
          {tab === "platform" && <ExperienceSection />}
          {tab === "data" && <DataSection />}
        </div>
      </div>
    </div>
  );
}

function AccountSection() {
  const s = useSettings().account;
  return (
    <Section title="Account" description="How you appear to Sen, your cohort and your friends. Changes save as you type.">
      <Group>
        <div className="flex items-center gap-4">
          <Avatar initials={currentUser.initials} src={currentUser.avatar} size={56} />
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-fg">{s.name || currentUser.name}</p>
            <p className="text-[13px] text-fg-subtle">{currentUser.plan} plan</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" value={s.name} onChange={(v) => settings.set("account", { name: v })} />
          <Field label="Username" prefix="@" value={s.handle} onChange={(v) => settings.set("account", { handle: v.replace(/\s/g, "").toLowerCase() })} />
        </div>
        <Field label="Email" type="email" value={s.email} placeholder="name@college.edu" onChange={(v) => settings.set("account", { email: v })} />
        <Field label="About you" multiline value={s.bio} placeholder="A line for your profile: what you're preparing for." onChange={(v) => settings.set("account", { bio: v })} />
      </Group>

      <Group title="College">
        <Field label="Institute" value={COURSE.institute} readOnly />
        <Field label="Cohort" value={COURSE.cohort} readOnly />
        <p className="text-[13px] text-fg-subtle">Your college assigns these. Ask your mentor if something looks wrong.</p>
      </Group>

      <Group title="Sign in">
        <Row label="Password" hint="Change it with a link we email you.">
          <Link href="/forgot-password" className={btnSecondary}>Change password</Link>
        </Row>
      </Group>
    </Section>
  );
}

const THEME_OPTS: { id: ThemePref; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "system", label: "System" },
];
const SIDEBAR_OPTS: { id: SidebarMode; label: string }[] = [
  { id: "full", label: "Full" },
  { id: "icons", label: "Icons only" },
  { id: "hidden", label: "Hidden" },
];

function AppearanceSection() {
  const { pref, setPref } = useTheme();
  const sidebar = useSidebarMode();
  return (
    <Section title="Appearance" description="Make the workspace feel like yours.">
      <Group>
        <Row label="Theme" hint="System follows your device, day and night.">
          <Choice label="Theme" value={pref} onChange={setPref} options={THEME_OPTS} />
        </Row>
        <Row label="Sidebar" hint="Press the sidebar shortcut to cycle through these any time.">
          <Choice label="Sidebar" value={sidebar} onChange={setSidebar} options={SIDEBAR_OPTS} />
        </Row>
      </Group>
    </Section>
  );
}

const MINUTES: { id: Minutes; label: string }[] = [
  { id: 20, label: "20 min" },
  { id: 40, label: "40 min" },
  { id: 60, label: "60 min" },
  { id: 90, label: "90 min" },
];

function LearningSection() {
  const l = useSettings().learning;
  const profile = useL2().profile;
  return (
    <Section title="Learning" description="Set the rhythm. Sen plans every day around these.">
      <Group>
        <Row label="Daily time" hint={profile ? "How long you can give it each day. Your plan stretches or shrinks to fit." : "Set up your plan with Sen first, then you can tune this."}>
          {profile ? (
            <Choice label="Minutes per day" value={profile.minutes} onChange={(m) => l2.setMinutes(m)} options={MINUTES} />
          ) : (
            <Link href="/meet-sen" className={btnSecondary}>Plan with Sen</Link>
          )}
        </Row>
        <Row label="Study days per week" hint="Sen spaces recall and new lessons across these days.">
          <Choice label="Study days" value={l.weeklyTarget} onChange={(v) => settings.set("learning", { weeklyTarget: v })} options={[3, 5, 7].map((n) => ({ id: n, label: `${n} days` }))} />
        </Row>
        <Row label="Daily reminder" hint="A nudge at the time you usually study.">
          <input
            type="time"
            aria-label="Reminder time"
            value={l.reminderTime}
            onChange={(e) => settings.set("learning", { reminderTime: e.target.value })}
            className="h-9 rounded-xl border border-line bg-panel px-3 text-[14px] text-fg outline-none focus:border-accent"
          />
        </Row>
      </Group>
      <Group>
        <Row label="Practice language" hint="Where you get a choice, Sen starts you in this one.">
          <Choice
            label="Language"
            value={l.language}
            onChange={(v) => settings.set("learning", { language: v })}
            options={[
              { id: "python", label: "Python" },
              { id: "javascript", label: "JavaScript" },
              { id: "java", label: "Java" },
              { id: "cpp", label: "C++" },
            ]}
          />
        </Row>
        <Row label="Open the next lesson automatically" hint="When you finish a lesson, jump straight to the next one.">
          <Toggle label="Autoplay next lesson" checked={l.autoplayNext} onChange={(v) => settings.set("learning", { autoplayNext: v })} />
        </Row>
      </Group>
    </Section>
  );
}

function SenSection() {
  const s = useSettings().sen;
  return (
    <Section title="Sen" description="Your AI Senior. Decide how it talks to you and when it speaks up.">
      <Group>
        <Row label="Tone" hint="Gentle explains and encourages. Direct is short and to the point.">
          <Choice label="Tone" value={s.tone} onChange={(v) => settings.set("sen", { tone: v })} options={[{ id: "gentle", label: "Gentle" }, { id: "direct", label: "Direct" }]} />
        </Row>
        <Row label="Hints before answers" hint="Sen nudges you first and only shows the full answer if you ask.">
          <Toggle label="Hints before answers" checked={s.hintsFirst} onChange={(v) => settings.set("sen", { hintsFirst: v })} />
        </Row>
        <Row label="Speak up on its own" hint="Let Sen suggest a recall or flag a weak spot while you study.">
          <Toggle label="Proactive nudges" checked={s.nudges} onChange={(v) => settings.set("sen", { nudges: v })} />
        </Row>
        <Row label="Read answers aloud" hint="Sen speaks its replies when your device supports it.">
          <Toggle label="Read answers aloud" checked={s.readAloud} onChange={(v) => settings.set("sen", { readAloud: v })} />
        </Row>
      </Group>
    </Section>
  );
}

function NotificationsSection() {
  const n = useSettings().notify;
  const row = (key: "streak" | "contests" | "rooms" | "friends" | "news", label: string, hint: string) => (
    <Row label={label} hint={hint}>
      <Toggle label={label} checked={n[key]} onChange={(v) => settings.set("notify", { [key]: v })} />
    </Row>
  );
  return (
    <Section title="Notifications" description="Only what is worth your attention. Everything else stays out of your way.">
      <Group title="Tell me about">
        {row("streak", "Streak and daily goal", "A reminder when your streak is at risk.")}
        {row("contests", "Contests", "Before a contest you registered for starts.")}
        {row("rooms", "Study rooms", "When a room you joined goes live or a friend invites you.")}
        {row("friends", "Friend activity", "When friends finish a lesson or climb the leaderboard.")}
        {row("news", "Product news", "New features and what is new at your college.")}
      </Group>
      <Group title="How">
        <Row label="Email">
          <Toggle label="Email" checked={n.email} onChange={(v) => settings.set("notify", { email: v })} />
        </Row>
        <Row label="Push notifications">
          <Toggle label="Push notifications" checked={n.push} onChange={(v) => settings.set("notify", { push: v })} />
        </Row>
        <Row label="Quiet hours" hint="No notifications from 10 pm to 7 am.">
          <Toggle label="Quiet hours" checked={n.quiet} onChange={(v) => settings.set("notify", { quiet: v })} />
        </Row>
      </Group>
    </Section>
  );
}

function PrivacySection() {
  const p = useSettings().privacy;
  return (
    <Section title="Privacy" description="You decide who sees you and what they see.">
      <Group>
        <Row label="Who can see my profile" hint="Your streak, rating and badges follow this.">
          <Choice
            label="Profile visibility"
            value={p.visibility}
            onChange={(v) => settings.set("privacy", { visibility: v })}
            options={[
              { id: "college", label: "My college" },
              { id: "friends", label: "Friends" },
              { id: "private", label: "Only me" },
            ]}
          />
        </Row>
        <Row label="Show me on leaderboards" hint="Turn off to compete without being ranked publicly.">
          <Toggle label="Show me on leaderboards" checked={p.leaderboard} onChange={(v) => settings.set("privacy", { leaderboard: v })} />
        </Row>
        <Row label="Show when I'm studying" hint="Friends see a live dot while you are in a session or a room.">
          <Toggle label="Show when I'm studying" checked={p.studying} onChange={(v) => settings.set("privacy", { studying: v })} />
        </Row>
        <Row label="Show my activity heatmap" hint="The grid of days you studied on your profile.">
          <Toggle label="Show my activity heatmap" checked={p.activity} onChange={(v) => settings.set("privacy", { activity: v })} />
        </Row>
      </Group>
    </Section>
  );
}

function DataSection() {
  const [confirm, setConfirm] = useState<"progress" | "delete" | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const download = () => {
    const dump: Record<string, unknown> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("as-")) dump[k] = localStorage.getItem(k);
      }
    } catch {}
    const url = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data: dump }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "ask-senior-data.json";
    a.click();
    URL.revokeObjectURL(url);
    setNote("Your data was downloaded.");
  };

  return (
    <Section title="Data & account" description="Take your data with you, start fresh, or leave.">
      <Group>
        <Row label="Download my data" hint="Your settings and progress on this device, as a JSON file.">
          <button type="button" onClick={download} className={btnSecondary}>
            <Icon icon={Download01Icon} size={15} /> Download
          </button>
        </Row>
        <Row label="Reset settings" hint="Put every setting on this page back to its default.">
          <button type="button" onClick={() => (settings.reset(), setNote("Settings reset to defaults."))} className={btnSecondary}>
            <Icon icon={RefreshIcon} size={15} /> Reset
          </button>
        </Row>
        <Row label="Log out" hint="Sign out on this device.">
          <Link href="/login" className={btnSecondary}>
            <Icon icon={Logout03Icon} size={15} /> Log out
          </Link>
        </Row>
      </Group>

      <Group title="Demo tools">
        <Row label="Fast-forward a month" hint="Fills your knowledge map as if you studied for a month.">
          <button type="button" onClick={() => (l2.fastForward(), setNote("Fast-forwarded a month."))} className={btnSecondary}>Fast-forward</button>
        </Row>
        <Row label="Reset all learning progress" hint="Clears lessons, notes and your knowledge map. Cannot be undone.">
          {confirm === "progress" ? (
            <span className="inline-flex items-center gap-1.5">
              <button type="button" onClick={() => (learn.reset(), l2.reset(), setConfirm(null), setNote("Learning progress cleared."))} className="inline-flex h-9 items-center rounded-xl bg-danger px-3.5 text-[13.5px] font-semibold text-white">
                Yes, clear it
              </button>
              <button type="button" onClick={() => setConfirm(null)} className={btnSecondary}>Keep</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirm("progress")} className={btnSecondary}>Reset progress</button>
          )}
        </Row>
      </Group>

      <Group title="Danger zone">
        <Row label="Delete my account" hint="Removes your profile, progress and notes for good.">
          {confirm === "delete" ? (
            <span className="inline-flex items-center gap-1.5">
              <button type="button" onClick={() => (setConfirm(null), setNote("Account deletion isn't connected in this build yet, so nothing was deleted."))} className="inline-flex h-9 items-center rounded-xl bg-danger px-3.5 text-[13.5px] font-semibold text-white">
                Delete forever
              </button>
              <button type="button" onClick={() => setConfirm(null)} className={btnSecondary}>Cancel</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirm("delete")} className="inline-flex h-9 items-center gap-2 rounded-xl border border-danger/30 px-3.5 text-[13.5px] font-medium text-danger transition-colors hover:bg-danger/10">
              <Icon icon={Delete02Icon} size={15} /> Delete account
            </button>
          )}
        </Row>
      </Group>

      {note && <p role="status" className="text-[13px] text-fg-muted">{note}</p>}
    </Section>
  );
}
