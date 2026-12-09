import { SEN_STATES } from "@/components/sen-states";
import { SenLive } from "@/components/sen-live";

export const metadata = { title: "Sen states" };

export default function Page() {
  return (
    <div className="min-h-screen bg-canvas p-8 sm:p-12">
      <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-fg">Sen, in every state</h1>
      <p className="mt-1 text-[14px] text-fg-muted">What Sen looks like depending on what it is doing.</p>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {SEN_STATES.map((s) => (
          <li key={s.id} className="flex flex-col items-center rounded-2xl border border-line bg-panel p-5 text-center">
            <div className="grid h-[150px] place-items-center">
              <SenLive state={s.id} size={116} />
            </div>
            <p className="mt-2 text-[15px] font-semibold text-fg">{s.label}</p>
            <p className="mt-1 text-[12.5px] leading-snug text-fg-muted">{s.hint}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex items-end gap-5 rounded-2xl border border-line bg-panel p-5">
        {SEN_STATES.map((s) => (
          <SenLive key={s.id} state={s.id} size={36} />
        ))}
        <span className="ml-2 text-[12.5px] text-fg-subtle">Same states at chat size</span>
      </div>
    </div>
  );
}
