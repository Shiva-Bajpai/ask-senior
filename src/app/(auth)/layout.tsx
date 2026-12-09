import Link from "next/link";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { AreaTheme } from "@/components/auth/area-theme";
import { ThemeSwitch } from "@/components/auth/theme-switch";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh bg-panel text-fg lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <AreaTheme mode="dark" />
      <div className="flex min-h-dvh flex-col px-6 sm:px-10">
        <header className="flex h-20 items-center justify-between">
          <Link href="/" className="inline-flex items-center rounded-md">
                        <span className="text-[18px] font-semibold tracking-[-0.03em]">Ask Senior</span>
          </Link>
          <ThemeSwitch />
        </header>
        <main className="flex flex-1 items-center justify-center py-8">{children}</main>
        <footer className="py-6 text-center text-[12.5px] text-fg-subtle">
          © Ask Senior
        </footer>
      </div>
      <AuthShowcase />
    </div>
  );
}
