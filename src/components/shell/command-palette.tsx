"use client";

import { Moon02Icon, Search01Icon, SidebarLeft01Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { NAV } from "@/lib/nav";
import { cycleSidebar, useModKey, useSidebarMode, useTheme } from "@/lib/preferences";
import { Icon, Kbd } from "../ui";

type Command = {
  id: string;
  group: "Go to" | "Actions";
  label: string;
  hint?: string;
  icon: IconSvgElement;
  shortcut?: string;
  run: () => void;
};

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { resolved, setPref } = useTheme();
  const sidebarMode = useSidebarMode();
  const mod = useModKey();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    return () => returnFocus.current?.focus();
  }, []);

  const commands: Command[] = [
    ...NAV.flatMap((s) => [
      ...(s.children.length ? [] : [{ id: s.href, group: "Go to" as const, label: s.label, icon: s.icon, run: () => router.push(s.href) }]),
      ...s.children.map((c) => ({
        id: c.href,
        group: "Go to" as const,
        label: c.label,
        hint: s.label,
        icon: c.icon ?? s.icon,
        run: () => router.push(c.href),
      })),
    ]),
    {
      id: "theme",
      group: "Actions",
      label: resolved === "dark" ? "Switch to light theme" : "Switch to dark theme",
      icon: resolved === "dark" ? Sun03Icon : Moon02Icon,
      run: () => setPref(resolved === "dark" ? "light" : "dark"),
    },
    {
      id: "sidebar",
      group: "Actions",
      label: sidebarMode === "full" ? "Shrink sidebar to icons" : sidebarMode === "icons" ? "Hide sidebar" : "Show sidebar",
      icon: SidebarLeft01Icon,
      shortcut: `${mod}B`,
      run: cycleSidebar,
    },
  ];

  const q = query.trim().toLowerCase();
  const results = q
    ? commands.filter((c) => `${c.label} ${c.hint ?? ""}`.toLowerCase().includes(q))
    : commands;
  const active = Math.min(index, Math.max(results.length - 1, 0));

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    c.run();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((active + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((active - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[12vh]">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-scrim" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="relative w-full max-w-[580px] animate-pop overflow-hidden rounded-xl border border-line bg-elevated shadow-pop"
      >
        <div className="flex h-12 items-center gap-2.5 border-b border-line px-4">
          <Icon icon={Search01Icon} size={18} className="text-fg-subtle" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search pages and actions…"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            className="h-full flex-1 bg-transparent text-[14.5px] text-fg placeholder:text-fg-subtle focus-visible:outline-none"
          />
          <Kbd>Esc</Kbd>
        </div>

        <ul id={listId} role="listbox" aria-label="Results" className="thin-scroll max-h-[min(380px,55vh)] overflow-y-auto p-1.5">
          {results.length === 0 && (
            <li className="px-3 py-10 text-center text-[13.5px] text-fg-muted">
              No results for “{query.trim()}”
            </li>
          )}
          {results.map((c, i) => (
            <li key={c.id} role="presentation">
              {(i === 0 || results[i - 1].group !== c.group) && (
                <p role="presentation" className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-fg-subtle">
                  {c.group}
                </p>
              )}
              <div
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => i !== active && setIndex(i)}
                onClick={() => run(c)}
                className={cn(
                  "flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13.5px]",
                  i === active ? "bg-active text-fg" : "text-fg-muted",
                )}
              >
                <Icon icon={c.icon} size={17} className={i === active ? "text-fg" : "text-fg-subtle"} />
                <span className="truncate">{c.label}</span>
                {c.hint && <span className="truncate text-[12.5px] text-fg-subtle">in {c.hint}</span>}
                {c.shortcut && <Kbd className="ml-auto">{c.shortcut}</Kbd>}
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[12px] text-fg-subtle">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> to move
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd> to open
          </span>
        </div>
      </div>
    </div>
  );
}
