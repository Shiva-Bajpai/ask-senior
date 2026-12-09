"use client";

import { useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(reducedMotionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function Flicker({ dur, begin = "0s" }: { dur: string; begin?: string }) {
  return (
    <>
      <animateTransform
        attributeName="transform"
        type="scale"
        values="1 1; 1.05 0.95; 0.96 1.06; 1.03 0.97; 1 1"
        keyTimes="0; 0.25; 0.5; 0.75; 1"
        dur={dur}
        begin={begin}
        repeatCount="indefinite"
        calcMode="spline"
        keySplines="0.45 0 0.55 1; 0.45 0 0.55 1; 0.45 0 0.55 1; 0.45 0 0.55 1"
      />
      <animateTransform
        attributeName="transform"
        type="skewX"
        values="0; -3; 2; -1.5; 0"
        keyTimes="0; 0.25; 0.5; 0.75; 1"
        dur={dur}
        begin={begin}
        repeatCount="indefinite"
        additive="sum"
        calcMode="spline"
        keySplines="0.45 0 0.55 1; 0.45 0 0.55 1; 0.45 0 0.55 1; 0.45 0 0.55 1"
      />
    </>
  );
}

export function Flame({ size = 18, animated = true }: { size?: number; animated?: boolean }) {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
  const animate = animated && !reduced;
  const id = `flame-${size}`;
  return (
    <svg width={size} height={size} viewBox="3 1.5 18 21" aria-hidden="true" className="shrink-0 overflow-visible drop-shadow-[0_1px_3px_rgb(249_115_22/0.35)]">
      <defs>
        <linearGradient id={`${id}-o`} x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id={`${id}-i`} x1="12" y1="11" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="1" stopColor="#fcd34d" />
        </linearGradient>
      </defs>
      <g transform="translate(12 21.6)">
        <g>
          {animate && <Flicker dur="1.8s" />}
          <path
            transform="translate(-12 -21.6)"
            fill={`url(#${id}-o)`}
            d="M12.4 2.2c.7 3.2-1.1 5.1-2.8 6.9C7.9 10.9 6 12.9 6 15.9 6 19.3 8.7 22 12 22s6-2.7 6-6.1c0-2.6-1.2-4.6-2.5-6.1-.2 1.5-.9 2.6-2.1 3.2.5-3.9-.7-7.1-1-8.8Z"
          />
        </g>
        <g>
          {animate && <Flicker dur="1.15s" begin="-0.4s" />}
          <path
            transform="translate(-12 -21.6)"
            fill={`url(#${id}-i)`}
            d="M12.1 12.4c.3 1.7-.6 2.7-1.4 3.6-.6.7-1.1 1.3-1.1 2.4 0 1.6 1.1 2.8 2.4 2.8s2.4-1.2 2.4-2.8c0-1.8-1.2-3.2-2.3-6Z"
          />
        </g>
      </g>
    </svg>
  );
}
