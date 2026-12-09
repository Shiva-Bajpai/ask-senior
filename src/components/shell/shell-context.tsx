"use client";

import { createContext, useContext } from "react";

export type ShellContextValue = {
  openPalette: () => void;
  seniorOpen: boolean;
  toggleSenior: () => void;
  askSenior: (prompt: string) => void;
};

export const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <AppShell>");
  return ctx;
}
