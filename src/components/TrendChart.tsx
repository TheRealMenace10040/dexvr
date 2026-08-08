import { areaChartPoints } from '../lib/format';

interface TrendChartProps {
  series: number[];
  width?: number;
  height?: number;
}

/** The home page's 30-day aggregate concurrent-players area chart. */
export function TrendChart({ series, width = 640, height = 150 }: TrendChartProps) {
  const top = 20;
  const { line, area } = areaChartPoints(series, width, height, top);
  const viewH = height + top + 30;

  return (
    <svg viewBox={`0 0 ${width} ${viewH}`} style={{ width: '100%', height: 220, display: 'block' }}>
      <line x1={0} y1={50} x2={width} y2={50} stroke="var(--border)" strokeWidth={1} />
      <line x1={0} y1={100} x2={width} y2={100} stroke="var(--border)" strokeWidth={1} />
      <line x1={0} y1={150} x2={width} y2={150} stroke="var(--border)" strokeWidth={1} />
      <polygon points={area} fill="oklch(0.75 0.15 165 / 0.12)" />
      <polyline points={line} fill="none" stroke="var(--mint)" strokeWidth={2.5} />
    </svg>
  );
}
