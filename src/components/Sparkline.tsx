import { sparklinePoints } from '../lib/format';

interface SparklineProps {
  history: number[];
  color: string;
  width?: number;
  height?: number;
}

export function Sparkline({ history, color, width = 100, height = 32 }: SparklineProps) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width, height, display: 'block' }}>
      <polyline points={sparklinePoints(history, width, height)} fill="none" stroke={color} strokeWidth={2} />
    </svg>
  );
}
