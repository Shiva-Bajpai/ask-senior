"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NAV, isActive } from "@/lib/nav";
import { useSenContext } from "@/lib/learn/sen-bridge";
import { applyTheme, cycleSidebar } from "@/lib/preferences";
import { AreaTheme } from "../auth/area-theme";
import { Icon } from "../ui";
import { CommandPalette } from "./command-palette";
import { ShellContext } from "./shell-context";
import { SeniorPanel } from "./senior-panel";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
}

export function AppShell({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [seniorOpen, setSeniorOpen] = useState(false);
  const [seniorRequest, setSeniorRequest] = useState<{ id: number; text: string } | null>(null);
  const closeSenior = useCallback(() => setSeniorOpen(false), []);
  const router = useRouter();
  const lessonOpen = useSenContext() !== null;

  useEffect(() => {
    let gPressedAt = 0;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod && !e.altKey && !isTyping(e.target)) {
        const key = e.key.toLowerCase();
        if (Date.now() - gPressedAt < 900) {
          gPressedAt = 0;
          const target = NAV.find((n) => n.key === key);
          if (target) {
            e.preventDefault();
            router.push(target.landing);
            return;
          }
        }
        if (key === "g") {
          gPressedAt = Date.now();
          return;
        }
      }
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setSeniorOpen((o) => !o);
      } else if (mod && (e.key === "\\" || (e.key.toLowerCase() === "b" && !e.shiftKey && !e.altKey && !isTyping(e.target)))) {
        // ⌘B (and the old ⌘\): full -> icons -> hidden. Inside the notebook editor ⌘B stays "bold".
        e.preventDefault();
        cycleSidebar();
      }
    };
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      if (document.documentElement.dataset.themePref === "system") applyTheme("system");
    };
    window.addEventListener("keydown", onKey);
    scheme.addEventListener("change", onScheme);
    return () => {
      window.removeEventListener("keydown", onKey);
      scheme.removeEventListener("change", onScheme);
    };
  }, [router]);

  const ctx = useMemo(
    () => ({
      openPalette: () => setPaletteOpen(true),
      seniorOpen,
      toggleSenior: () => setSeniorOpen((o) => !o),
      askSenior: (text: string) => {
        setSeniorRequest({ id: Date.now(), text });
        setSeniorOpen(true);
      },
    }),
    [seniorOpen],
  );

  return (
    <ShellContext value={ctx}>
      <AreaTheme mode="light" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-panel focus:px-3 focus:py-2 focus:text-[13.5px] focus:shadow-pop"
      >
        Skip to content
      </a>
      <div className="flex h-dvh bg-panel lg:bg-canvas">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-panel lg:rounded-xl lg:shadow-panel">
            <Topbar />
            <main id="main" tabIndex={-1} className={cn(
                "thin-scroll relative flex-1 overflow-y-auto pb-20 outline-none transition-[padding] duration-200 lg:pb-0",
                lessonOpen && seniorOpen && "lg:pr-[436px]",
              )}
            >
              {children}
            </main>
          </div>
        </div>
        <MobileTabBar />
      </div>
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
      {seniorOpen && <SeniorPanel onClose={closeSenior} request={seniorRequest} />}
    </ShellContext>
  );
}

function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV.map((s) => {
          const on = isActive(pathname, s.href);
          return (
            <li key={s.id}>
              <Link
                href={s.landing}
                aria-current={on ? "page" : undefined}
                data-active={on}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  on ? "text-fg" : "text-fg-subtle",
                )}
              >
                <Icon icon={s.icon} size={21} strokeWidth={on ? 1.8 : 1.6} draw className={on ? "text-accent" : undefined} />
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
