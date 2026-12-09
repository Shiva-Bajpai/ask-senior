import { cn } from "@/lib/cn";

export function BeamLayer({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[max(200%,240px)] -translate-x-1/2 -translate-y-1/2 animate-[spin_7s_linear_infinite] motion-reduce:animate-none",
        "bg-[conic-gradient(from_0deg,transparent_0deg,transparent_170deg,#38bdf8_220deg,#00a3ff_260deg,#8b5cf6_300deg,#f472b6_335deg,transparent_360deg)]",
        className,
      )}
    />
  );
}
