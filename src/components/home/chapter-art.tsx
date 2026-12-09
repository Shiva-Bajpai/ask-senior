export function ChapterArt() {
  const cells = [1, 3, 4, 6, 9];
  return (
    <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
      <text x="20" y="26" fontSize="10" fill="white" fillOpacity="0.5" fontFamily="var(--font-geist-mono)">
        sum = 10 · target 10 ✓
      </text>
      {cells.map((v, i) => {
        const x = 20 + i * 37;
        const hot = i === 0 || i === cells.length - 1;
        return (
          <g key={v}>
            <rect
              x={x}
              y="40"
              width="32"
              height="32"
              rx="8"
              fill={hot ? "#00a3ff" : "white"}
              fillOpacity={hot ? 0.2 : 0.06}
              stroke={hot ? "#38bdf8" : "white"}
              strokeOpacity={hot ? 0.95 : 0.16}
            />
            <text x={x + 16} y="61" textAnchor="middle" fontSize="13" fontWeight="600" fill="white" fillOpacity={hot ? 1 : 0.7}>
              {v}
            </text>
          </g>
        );
      })}
      {[36, 184].map((x, i) => (
        <g key={x} stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${x} 96V80m0 0-5 6m5-6 5 6`} />
          <text x={x} y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#38bdf8" stroke="none">
            {i === 0 ? "L" : "R"}
          </text>
        </g>
      ))}
    </svg>
  );
}
