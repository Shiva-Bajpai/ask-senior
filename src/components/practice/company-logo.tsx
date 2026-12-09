import type { CSSProperties } from "react";
import { siGoogle, siMeta, siUber } from "simple-icons";

const hue = (n: string) => [...n].reduce((a, ch) => a + ch.charCodeAt(0) * 7, 0) % 360;

function Mark({ name }: { name: string }) {
  switch (name) {
    case "Google":
      return <path d={siGoogle.path} fill={`#${siGoogle.hex}`} />;
    case "Meta":
      return <path d={siMeta.path} fill={`#${siMeta.hex}`} />;
    case "Uber":
      return <path d={siUber.path} fill="#000" />;
    case "Amazon":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="9.6" r="3.1" stroke="#232F3E" strokeWidth="2.1" />
          <path d="M14.1 6.6v6.2" stroke="#232F3E" strokeWidth="2.1" />
          <path d="M4.6 15.6c4.3 3.1 10 3.1 14.6-.2" stroke="#FF9900" strokeWidth="1.8" />
          <path d="M17.2 14.1l2.3 1.3-.6 2.5" stroke="#FF9900" strokeWidth="1.8" />
        </g>
      );
    case "Microsoft":
      return (
        <g>
          <rect x="3.4" y="3.4" width="8.1" height="8.1" fill="#F25022" />
          <rect x="12.5" y="3.4" width="8.1" height="8.1" fill="#7FBA00" />
          <rect x="3.4" y="12.5" width="8.1" height="8.1" fill="#00A4EF" />
          <rect x="12.5" y="12.5" width="8.1" height="8.1" fill="#FFB900" />
        </g>
      );
    case "Adobe":
      return <path d="M12 5.2 19.4 19.2h-4.1L12 12.5l-3.3 6.7H4.6Z" fill="#fff" />;
    case "Flipkart":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.6 9.2h10.8l-.9 9.6H7.5Z" fill="#FFE11B" />
          <path d="M9.4 9.2V8a2.6 2.6 0 0 1 5.2 0v1.2" stroke="#fff" strokeWidth="1.7" />
          <path d="M13.3 11.6c-.9-.4-2.2-.2-2.2 1.1v3.2M9.9 13.4h3.1" stroke="#2874F0" strokeWidth="1.5" />
        </g>
      );
    default:
      return null;
  }
}

const KNOWN = ["Google", "Meta", "Uber", "Amazon", "Microsoft", "Adobe", "Flipkart"];
const FILL: Record<string, string> = { Adobe: "#EB1000", Flipkart: "#2874F0" };

export function CompanyLogo({ name, size = 24, ring = true }: { name: string; size?: number; ring?: boolean }) {
  const known = KNOWN.includes(name);
  return (
    <span
      title={name}
      style={{ width: size, height: size, backgroundColor: known ? (FILL[name] ?? "#ffffff") : undefined, "--h": hue(name), fontSize: size * 0.42 } as CSSProperties}
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${known ? "" : "pin-tile font-bold"} ${ring ? "ring-2 ring-panel" : "shadow-[inset_0_0_0_1px_var(--line)]"}`}
    >
      {known ? (
        <svg viewBox="0 0 24 24" width={size * 0.66} height={size * 0.66} aria-label={name} role="img">
          <Mark name={name} />
        </svg>
      ) : (
        name[0]
      )}
    </span>
  );
}
