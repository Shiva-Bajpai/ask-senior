"use client";

import { useSyncExternalStore } from "react";

export type ThemePref = "light" | "dark" | "system";

const THEME_KEY = "as-theme";
const SIDEBAR_KEY = "as-sidebar";

function subscribeHtml(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-theme-pref", "data-sidebar"],
  });
  return () => observer.disconnect();
}

const noopSubscribe = () => () => {};

export function applyTheme(pref: ThemePref) {
  const root = document.documentElement;
  const dark =
    pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  root.setAttribute("data-theme-switching", "");
  root.dataset.themePref = pref;
  root.dataset.theme = dark ? "dark" : "light";
  root.style.colorScheme = dark ? "dark" : "light";
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {}
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.removeAttribute("data-theme-switching")),
  );
}

/**
 * The theme a screen starts in when the learner has never picked one: light inside the product, dark on login and
 * onboarding. A saved choice always wins. Nothing is saved here, so the default stays a default.
 */
export function applyDefaultTheme(mode: "light" | "dark") {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") return;
  } catch {}
  const root = document.documentElement;
  if (root.dataset.theme === mode && root.dataset.themePref === mode) return;
  root.setAttribute("data-theme-switching", "");
  root.dataset.themePref = mode;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute("data-theme-switching")));
}

export function useTheme() {
  const pref = useSyncExternalStore(
    subscribeHtml,
    () => (document.documentElement.dataset.themePref as ThemePref | undefined) ?? "system",
    () => "system" as ThemePref,
  );
  const resolved = useSyncExternalStore(
    subscribeHtml,
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light" as const,
  );
  return { pref, resolved, setPref: applyTheme };
}

export type SidebarMode = "full" | "icons" | "hidden";

const modeOf = (): SidebarMode => {
  const v = document.documentElement.dataset.sidebar;
  return v === "collapsed" ? "icons" : v === "hidden" ? "hidden" : "full";
};

/** Read the current sidebar mode outside React. */
export const getSidebarMode = modeOf;

/** `persist: false` is for temporary states (like interview focus) that must not overwrite the learner's saved choice. */
export function setSidebar(mode: SidebarMode, persist = true) {
  const root = document.documentElement;
  if (mode === "icons") root.dataset.sidebar = "collapsed";
  else if (mode === "hidden") root.dataset.sidebar = "hidden";
  else delete root.dataset.sidebar;
  if (!persist) return;
  try {
    localStorage.setItem(SIDEBAR_KEY, mode === "icons" ? "collapsed" : mode === "hidden" ? "hidden" : "expanded");
  } catch {}
}

/** The sidebar's own button: full <-> icons, and bring it back if it was hidden. */
export function toggleSidebar() {
  setSidebar(modeOf() === "full" ? "icons" : "full");
}

/** The keyboard shortcut: full -> icons only -> gone -> full. */
export function cycleSidebar() {
  const m = modeOf();
  setSidebar(m === "full" ? "icons" : m === "icons" ? "hidden" : "full");
}

export function useSidebarMode(): SidebarMode {
  return useSyncExternalStore(subscribeHtml, modeOf, () => "full" as SidebarMode);
}

export function useSidebarCollapsed() {
  return useSidebarMode() === "icons";
}

export function useModKey() {
  return useSyncExternalStore(
    noopSubscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl "),
    () => "⌘",
  );
}
