import type { Page } from '../App';

interface NavBarProps {
  page: Page;
  onNavigate: (page: Page) => void;
}

function NavLink({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <span
      onClick={onClick}
      style={{
        cursor: 'pointer',
        color: active ? 'var(--mint)' : 'var(--text-dim)',
      }}
    >
      {label}
    </span>
  );
}

export function NavBar({ page, onNavigate }: NavBarProps) {
  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'oklch(0.21 0.005 250 / 0.92)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 32px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
          onClick={() => onNavigate('home')}
        >
          <div style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--mint)' }} />
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>DexVR</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 14, fontWeight: 600 }}>
          <NavLink label="Home" active={page === 'home'} onClick={() => onNavigate('home')} />
          <NavLink label="Player Counts" active={page === 'dashboard'} onClick={() => onNavigate('dashboard')} />
          <NavLink label="News" active={page === 'article'} onClick={() => onNavigate('article')} />
          <span style={{ cursor: 'default', color: 'var(--text-muted)' }}>Mods</span>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.06em',
          color: 'var(--mint)',
          background: 'var(--mint-bg)',
          border: '1px solid var(--mint-border)',
          padding: '6px 12px',
          borderRadius: 100,
        }}
      >
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: 'var(--mint)',
            boxShadow: '0 0 0 3px oklch(0.75 0.15 165 / 0.25)',
          }}
        />
        LIVE TRACKING
      </div>
    </div>
  );
}
