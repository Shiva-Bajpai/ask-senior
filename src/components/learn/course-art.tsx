// Cover art for the DSA bootcamp: a binary search tree, one search path traced down to its target.
// Mostly currentColor so it follows the theme; the traced path is the accent blue and the node it finds is green.
const R = 22;
const NODES = [
  { v: 8, x: 180, y: 50 },
  { v: 3, x: 98, y: 120 },
  { v: 10, x: 262, y: 120 },
  { v: 1, x: 56, y: 190 },
  { v: 6, x: 140, y: 190 },
  { v: 9, x: 220, y: 190 },
  { v: 14, x: 304, y: 190 },
];
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
const PATH_EDGES = new Set(["0-2", "2-5"]);
const PATH_NODES = new Set([0, 2, 5]);

const edge = (a: number, b: number) => {
  const p = NODES[a];
  const c = NODES[b];
  const y1 = p.y + R;
  const y2 = c.y - R;
  const m = (y1 + y2) / 2;
  return `M${p.x} ${y1}C${p.x} ${m} ${c.x} ${m} ${c.x} ${y2}`;
};

export function CourseArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 236" className={className} aria-hidden="true" fill="none">
      <text x="12" y="20" fontSize="11" fill="var(--accent)" fillOpacity="0.9" fontFamily="var(--font-geist-mono)">
        search(9)
      </text>

      {EDGES.map(([a, b]) => {
        const on = PATH_EDGES.has(`${a}-${b}`);
        return <path key={`${a}-${b}`} d={edge(a, b)} stroke={on ? "var(--accent)" : "currentColor"} strokeOpacity={on ? 0.95 : 0.18} strokeWidth={on ? 2.4 : 1.5} strokeLinecap="round" />;
      })}

      <circle cx={NODES[5].x} cy={NODES[5].y} r={R + 7} stroke="#34d399" strokeOpacity="0.85" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" />

      {NODES.map((n, i) => {
        const on = PATH_NODES.has(i);
        const hit = i === 5;
        const tone = hit ? "#34d399" : on ? "var(--accent)" : "currentColor";
        return (
          <g key={n.v}>
            <circle cx={n.x} cy={n.y} r={R} fill="var(--panel)" />
            <circle cx={n.x} cy={n.y} r={R} fill={tone} fillOpacity={hit ? 0.2 : on ? 0.14 : 0.03} stroke={tone} strokeOpacity={on ? 0.95 : 0.22} strokeWidth={on ? 2.2 : 1.5} />
            <text x={n.x} y={n.y + 5.5} textAnchor="middle" fontSize="16" fontWeight="600" fill="currentColor" fillOpacity={on ? 1 : 0.55}>
              {n.v}
            </text>
          </g>
        );
      })}

      <text x="220" y="232" textAnchor="middle" fontSize="11" fill="#34d399" fillOpacity="0.95" fontFamily="var(--font-geist-mono)">
        found in 3 steps
      </text>
    </svg>
  );
}
