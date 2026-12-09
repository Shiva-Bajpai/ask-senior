"use client";

import { useLayoutEffect } from "react";
import { applyDefaultTheme } from "@/lib/preferences";

/** Sets the starting theme for a part of the app, for people who never picked one. Renders nothing. */
export function AreaTheme({ mode }: { mode: "light" | "dark" }) {
  useLayoutEffect(() => applyDefaultTheme(mode), [mode]);
  return null;
}
