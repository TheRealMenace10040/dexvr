export function fmtPlayers(n: number | null): string {
  if (n === null) return '—';
  return n.toLocaleString('en-US');
}

export function fmtDelta(pct: number | null): string {
  if (pct === null) return '';
  return `${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct).toFixed(1)}%`;
}

export function deltaColorVar(pct: number | null): string {
  if (pct === null) return 'var(--text-faint)';
  return pct >= 0 ? 'var(--mint)' : 'var(--amber)';
}

export function timeAgo(epochMs: number): string {
  const diffMs = Date.now() - epochMs;
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

/** Build an SVG polyline `points` string from a numeric series, normalized into a w x h box. */
export function sparklinePoints(hist: number[], w: number, h: number, pad = 2): string {
  if (hist.length === 0) return '';
  const min = Math.min(...hist);
  const max = Math.max(...hist);
  const range = max - min || 1;
  return hist
    .map((v, i) => {
      const x = hist.length === 1 ? 0 : (i / (hist.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - pad * 2) - pad;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/** Build both the polyline `points` and a closed-area `polygon` points string, for an area chart. */
export function areaChartPoints(hist: number[], w: number, h: number, top = 0) {
  if (hist.length === 0) return { line: '', area: '' };
  const min = Math.min(...hist);
  const max = Math.max(...hist);
  const range = max - min || 1;
  const linePts = hist.map((v, i) => {
    const x = hist.length === 1 ? 0 : (i / (hist.length - 1)) * w;
    const y = top + h - ((v - min) / range) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const areaPts = [`0,${top + h}`, ...linePts, `${w},${top + h}`];
  return { line: linePts.join(' '), area: areaPts.join(' ') };
}
