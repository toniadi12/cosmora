interface LinePoint {
  label: string;
  value: number;
}

interface LineChartProps {
  data: LinePoint[];
  height?: number;
}

export function LineChart({ data, height = 200 }: LineChartProps) {
  const width = 600;
  const padding = 24;
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const range = max - min || 1;

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = padding + (1 - (d.value - min) / range) * (height - padding * 2);
    return { x, y, ...d };
  });

  const path = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath = `${padding},${height - padding} ${path} ${width - padding},${height - padding}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
      <polygon points={areaPath} fill="var(--color-forest-dark)" opacity={0.06} />
      <polyline
        points={path}
        fill="none"
        stroke="var(--color-forest-dark)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={3.5} fill="var(--color-forest-dark)" />
          <text
            x={p.x}
            y={height - 6}
            textAnchor="middle"
            className="fill-text-tertiary text-[11px]"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
