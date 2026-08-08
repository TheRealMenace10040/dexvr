import type { CSSProperties, ReactNode } from 'react';

export function Card({ children, style, onClick }: { children: ReactNode; style?: CSSProperties; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 14 }}>
      {children}
    </div>
  );
}

export function TrendingBadge() {
  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: '0.06em',
        color: 'var(--amber-on)',
        background: 'var(--amber)',
        padding: '4px 10px',
        borderRadius: 3,
      }}
    >
      TRENDING
    </span>
  );
}

export function PlaceholderMedia({ label, height }: { label: string; height: number }) {
  return (
    <div className="placeholder-media" style={{ height }}>
      [ {label} ]
    </div>
  );
}
