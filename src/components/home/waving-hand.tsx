/**
 * A line-drawn hand that waves hello, then rests, over and over. Stroke only, so it follows the theme.
 * It is a small greeting gesture (a second and a half of wave, then still), so it keeps waving even with "reduce motion" on.
 */
export function WavingHand() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-2 inline-block h-[1em] w-[1em] align-[-0.12em] overflow-visible text-accent-fg">
      {/* motion marks that appear with the wave */}
      <g className="animate-hand-marks" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M21.5 2.2c1.5 1 2.3 2.4 2.3 4.2" />
        <path d="M19.2 0.2c2.5 1 3.9 3.1 4.2 5.6" />
      </g>
      <g className="origin-[42%_90%] animate-hand-wave" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
        <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" />
        <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" />
        <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
      </g>
    </svg>
  );
}
