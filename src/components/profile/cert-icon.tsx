import { siCplusplus, siPython } from "simple-icons";

export type CertGlyph = "recursion" | "array" | "cpp" | "python" | "java";

const INK = "#e2e8f0";
const ACCENT = "#38bdf8";

function Glyph({ glyph }: { glyph: CertGlyph }) {
  const stroke = { stroke: INK, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (glyph) {
    case "recursion":
      return (
        <>
          <rect x="3" y="3" width="18" height="18" rx="4.5" {...stroke} />
          <rect x="7.5" y="7.5" width="9" height="9" rx="2.5" {...stroke} strokeOpacity="0.7" />
          <rect x="10.6" y="10.6" width="2.8" height="2.8" rx="1" fill={ACCENT} />
        </>
      );
    case "array":
      return (
        <>
          <rect x="2.5" y="13.5" width="5.2" height="7" rx="1.6" {...stroke} />
          <rect x="9.4" y="13.5" width="5.2" height="7" rx="1.6" fill={ACCENT} fillOpacity="0.22" stroke={ACCENT} strokeWidth="1.5" />
          <rect x="16.3" y="13.5" width="5.2" height="7" rx="1.6" {...stroke} />
          <path d="M10.2 3.6 9 9.6M15.2 3.6 14 9.6M7.8 5.8h9M7.4 8h9" {...stroke} strokeWidth="1.4" />
        </>
      );
    case "cpp":
      return <path d={siCplusplus.path} fill={INK} transform="translate(1.2 1.2) scale(.9)" />;
    case "python":
      return <path d={siPython.path} fill={INK} transform="translate(1.2 1.2) scale(.9)" />;
    case "java":
      return (
        <>
          <path d="M5.5 11h11v4.2a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4Z" {...stroke} />
          <path d="M16.5 12.2h1.2a2.3 2.3 0 0 1 0 4.6h-1.5" {...stroke} />
          <path d="M4.5 21.3h13" {...stroke} strokeOpacity="0.65" />
          <path d="M9 3.4c-1.1 1.1 1.1 2.2 0 3.6M12.8 3.4c-1.1 1.1 1.1 2.2 0 3.6" fill="none" stroke={ACCENT} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
  }
}

export function CertIcon({ glyph }: { glyph: CertGlyph }) {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center rounded-[10px] bg-gradient-to-b from-[#26324b] to-[#0f172a] shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(15_23_42/0.25)]">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <Glyph glyph={glyph} />
      </svg>
    </span>
  );
}
