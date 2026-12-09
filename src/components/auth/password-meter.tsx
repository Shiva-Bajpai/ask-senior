import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { PASSWORD_RULES, passwordScore } from "@/lib/password";

export function PasswordMeter({ password }: { password: string }) {
  const score = passwordScore(password);
  const tone = score === 3 ? "bg-success" : score === 2 ? "bg-streak" : "bg-danger";
  return (
    <div className="mt-3" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {PASSWORD_RULES.map((r, i) => (
          <span key={r.id} className={cn("h-1 flex-1 rounded-full transition-colors", password && i < score ? tone : "bg-line")} />
        ))}
      </div>
      <ul className="mt-2.5 space-y-1">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.id} className={cn("flex items-center gap-2 text-[12.5px] transition-colors", ok ? "text-success" : "text-fg-subtle")}>
              <span className={cn("grid size-3.5 place-items-center rounded-full", ok ? "bg-success text-panel" : "border border-line-strong")}>
                {ok && <Icon icon={Tick02Icon} size={10} strokeWidth={2.6} />}
              </span>
              {r.label}
              <span className="sr-only">{ok ? " (met)" : " (not met)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
