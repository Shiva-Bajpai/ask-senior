export type PinArtKind = "bootcamp" | "graph" | "night";

export function PinArt({ art, size = 20 }: { art: PinArtKind; size?: number }) {
  const id = `pin-${art}`;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className="shrink-0 drop-shadow-[0_1px_1px_rgb(15_23_42/0.12)]">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          {art === "bootcamp" && (
            <>
              <stop offset="0" stopColor="#38bdf8" />
              <stop offset="1" stopColor="#0072f5" />
            </>
          )}
          {art === "graph" && (
            <>
              <stop offset="0" stopColor="#34d399" />
              <stop offset="1" stopColor="#0d9488" />
            </>
          )}
          {art === "night" && (
            <>
              <stop offset="0" stopColor="#6366f1" />
              <stop offset="1" stopColor="#312e81" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect width="20" height="20" rx="5.5" fill={`url(#${id})`} />
      <rect x="0.5" y="0.5" width="19" height="19" rx="5" fill="none" stroke="white" strokeOpacity="0.22" />
      {art === "bootcamp" && (
        <g fill="white">
          <path d="M10 4.6 16.2 7.6 10 10.6 3.8 7.6Z" />
          <path d="M6.4 9.4v2.7c0 .9 1.6 1.9 3.6 1.9s3.6-1 3.6-1.9V9.4L10 11.2Z" fillOpacity="0.85" />
          <path d="M15.3 8.2v3.6" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="15.3" cy="12.4" r="0.9" fill="#fde68a" />
        </g>
      )}
      {art === "graph" && (
        <g stroke="white" strokeWidth="1.1" strokeLinecap="round">
          <path d="M10 5.6 6 13.4M10 5.6l4 7.8M6 13.4h8" strokeOpacity="0.7" />
          <circle cx="10" cy="5.6" r="2" fill="white" stroke="none" />
          <circle cx="6" cy="13.4" r="1.8" fill="#a7f3d0" stroke="none" />
          <circle cx="14" cy="13.4" r="1.8" fill="#a7f3d0" stroke="none" />
        </g>
      )}
      {art === "night" && (
        <g>
          <path d="M12.6 4.8a5.2 5.2 0 1 0 2.8 9.2 4.3 4.3 0 0 1-2.8-9.2Z" fill="#fde68a" />
          <path d="m6 5.2.35.9.9.35-.9.35L6 7.7l-.35-.9-.9-.35.9-.35Z" fill="white" />
          <circle cx="15.4" cy="6.2" r="0.7" fill="white" fillOpacity="0.85" />
        </g>
      )}
    </svg>
  );
}
