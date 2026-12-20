const ROWS = [
  { y: 20, xs: [10, 54, 98, 142, 186, 230, 274, 318] },
  { y: 64, xs: [30, 74, 162, 206, 250, 294, 338] },
  { y: 108, xs: [50, 94, 182, 226, 270] },
];
const KEY = { width: 36, height: 36, rx: 8 };

export function KeyboardArt() {
  return (
    <svg className="lottie__fallback" viewBox="0 0 400 220">
      <g fill="#141823" stroke="#2A3142" strokeWidth="1.5">
        {ROWS.flatMap(({ y, xs }) => xs.map((x) => <rect key={`${x}-${y}`} x={x} y={y} {...KEY} />))}
        <rect x="90" y="152" width="220" height="36" rx="8" />
      </g>
      <g className="key-glow" fill="#B8F25B">
        <rect x="118" y="64" {...KEY} />
        <rect x="138" y="108" {...KEY} />
      </g>
      <g fill="#0B0D12" textAnchor="middle">
        <text x="136" y="88">A</text>
        <text x="156" y="132">N</text>
      </g>
    </svg>
  );
}
