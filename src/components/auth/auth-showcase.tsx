import Image from "next/image";
import { SenLive } from "@/components/sen-live";

const rise = "animate-[pop_600ms_cubic-bezier(0.2,0.8,0.2,1)_backwards] motion-reduce:animate-none";

/** Right-hand panel shared by every auth screen: a late-night study desk at full quality, with Sen's note hanging from the top edge. */
export function AuthShowcase() {
  return (
    <aside aria-hidden="true" className="relative m-3 hidden overflow-hidden rounded-[28px] bg-[#0b1220] text-white ring-1 ring-line lg:block">
      <Image src="/auth.png" alt="" fill priority quality={95} sizes="(min-width: 1024px) 55vw, 0px" className="object-cover object-[50%_70%]" />

      {/* hangs from two strings and sways a little */}
      <div className="absolute inset-x-0 top-0 flex justify-center px-8">
      <div className="relative w-[380px] max-w-full origin-top animate-hang-sway motion-reduce:animate-none">
        <span className="absolute left-[14%] top-0 h-[84px] w-px bg-white/55" />
        <span className="absolute right-[14%] top-0 h-[84px] w-px bg-white/55" />

        <div
          className={`mt-[84px] flex items-center gap-3.5 rounded-2xl bg-white/[0.14] p-3.5 pr-5 shadow-[0_16px_32px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/25 backdrop-blur-md ${rise}`}
          style={{ animationDelay: "300ms" }}
        >
          <SenLive mood="wave" size={46} />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold">Sen</p>
            <p className="text-[13px] leading-snug text-white/85">The desk is clear and the lamp is on. Let&apos;s pick up where you left off.</p>
          </div>
        </div>
      </div>
      </div>
    </aside>
  );
}
