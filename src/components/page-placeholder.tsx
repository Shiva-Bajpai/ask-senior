import Link from "next/link";
import { cn } from "@/lib/cn";
import { resolveRoute } from "@/lib/nav";
import { EmptyArt, type ArtKind } from "./empty-art";

type Plan = { art: ArtKind; headline: string; body: string; items: { title: string; text: string }[] };

// What each page that is not open yet will hold. Honest and specific, no dates we cannot keep.
const PLANS: Record<string, Plan> = {
  "/compete/contests": {
    art: "contests",
    headline: "Contests are being built",
    body: "Rated rounds, a live scoreboard and virtual contests you can take any time.",
    items: [
      { title: "Upcoming and live", text: "Every round from your linked platforms in one calendar, with reminders." },
      { title: "Virtual contests", text: "Replay an old round under the same clock and see where you would have ranked." },
      { title: "After the round", text: "Sen walks through the problems you missed and what to practise next." },
    ],
  },
  "/me/billing": {
    art: "billing",
    headline: "Billing is being built",
    body: "Your plan, invoices and payment methods will live here.",
    items: [
      { title: "Your plan", text: "What you have, what renews and when." },
      { title: "Invoices", text: "Download a receipt for any payment." },
      { title: "Payment methods", text: "Add, replace or remove a card without contacting anyone." },
    ],
  },
  "/help": {
    art: "help",
    headline: "Help is being built",
    body: "Guides, a way to reach us and a place to report problems.",
    items: [
      { title: "Guides", text: "Short how-tos for rooms, quizzes, sheets and your roadmap." },
      { title: "Contact", text: "Write to the team and get a reply in the app." },
      { title: "Report an issue", text: "Tell us what broke, with the page you were on attached." },
    ],
  },
  "/admin": {
    art: "admin",
    headline: "Admin is being built",
    body: "Staff tools for content, cohorts and users. Only staff will see this page.",
    items: [
      { title: "Content", text: "Edit lessons, quizzes and sheets without a release." },
      { title: "Cohorts", text: "Manage bootcamp batches, mentors and schedules." },
      { title: "Users", text: "Look up an account and help with access." },
    ],
  },
};

export function PagePlaceholder({ href }: { href: string }) {
  const { section, title, description } = resolveRoute(href);
  const tabs = section?.children ?? [];
  const plan = PLANS[href];

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">{title}</h1>
        <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-fg-muted">{description}</p>
        {tabs.length > 0 && (
          <nav aria-label={`${section?.label} sections`} className="-mx-1 mt-4 flex gap-1 overflow-x-auto lg:hidden">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.href === href ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  t.href === href ? "bg-active text-fg" : "text-fg-muted hover:bg-hover",
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <div className="mx-auto mt-10 flex max-w-[760px] flex-col items-center text-center sm:mt-14">
        <EmptyArt kind={plan?.art ?? "rooms"} size={220} />
        <span className="mt-5 inline-flex h-6 items-center rounded-full bg-accent-soft px-2.5 text-[12px] font-semibold text-accent-fg">In the works</span>
        <h2 className="mt-3 text-[24px] font-semibold tracking-[-0.03em] text-fg">{plan?.headline ?? `${title} is being built`}</h2>
        <p className="mt-1.5 max-w-[48ch] text-[14.5px] leading-relaxed text-fg-muted">{plan?.body ?? "Navigation, theming and the app shell are in place. This page's content lands here."}</p>

        {plan && (
          <ul className="mt-9 grid w-full gap-3 text-left sm:grid-cols-3">
            {plan.items.map((it) => (
              <li key={it.title} className="rounded-2xl bg-subtle p-4">
                <p className="text-[14px] font-semibold tracking-[-0.01em] text-fg">{it.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{it.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
