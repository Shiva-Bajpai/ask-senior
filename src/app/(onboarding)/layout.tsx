import Link from "next/link";
import { AreaTheme } from "@/components/auth/area-theme";
import { ThemeSwitch } from "@/components/auth/theme-switch";

export default function OnboardingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-clip bg-canvas text-fg">
      <AreaTheme mode="dark" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_38%,var(--accent)/0.16,transparent_70%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_65%)]"
        style={{ backgroundImage: "radial-gradient(var(--line-strong) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
      />
      <header className="relative z-10 flex h-20 items-center justify-between px-6 sm:px-10">
        <Link href="/" className="inline-flex items-center rounded-md">
                    <span className="text-[18px] font-semibold tracking-[-0.03em]">Ask Senior</span>
        </Link>
        <Link href="/home" className="text-[14px] font-medium text-fg-muted transition-colors hover:text-fg">
          Skip for now
        </Link>
      </header>
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 pb-16 pt-4 sm:px-8">{children}</main>
      <div className="fixed bottom-5 right-5 z-20 sm:bottom-6 sm:right-6">
        <ThemeSwitch />
      </div>
    </div>
  );
}
