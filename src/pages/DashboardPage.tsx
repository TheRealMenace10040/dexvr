import { useMemo, useState } from 'react';
import type { GameWithStats } from '../types';
import { Card } from '../components/Card';
import { Sparkline } from '../components/Sparkline';
import { deltaColorVar, fmtDelta, fmtPlayers } from '../lib/format';

interface DashboardPageProps {
  games: GameWithStats[];
  modsTrackedCount: number;
  lastUpdated: number | null;
}

const FILTERS: Array<GameWithStats['category'] | 'All'> = ['All', 'Social', 'Shooter', 'Sim', 'Other'];

export function DashboardPage({ games, modsTrackedCount, lastUpdated }: DashboardPageProps) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');

  const filtered = useMemo(
    () => (filter === 'All' ? games : games.filter((g) => g.category === filter)),
    [games, filter],
  );

  const anyPolled = useMemo(() => games.some((g) => g.players !== null), [games]);
  const totalPlayers = useMemo(() => games.reduce((s, g) => s + (g.players ?? 0), 0), [games]);
  const biggestGainer = useMemo(
    () =>
      games.reduce<GameWithStats | null>((best, g) => {
        if (g.deltaPct === null) return best;
        if (!best || best.deltaPct === null || g.deltaPct > best.deltaPct) return g;
        return best;
      }, null),
    [games],
  );

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 32px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Player Count Dashboard</h1>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {lastUpdated ? `Updated ${Math.max(1, Math.round((Date.now() - lastUpdated) / 60000))} minutes ago` : 'Not polled yet'}
        </span>
      </div>
      <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28 }}>
        Concurrent players across tracked VR titles, refreshed every few minutes
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
            TOTAL CONCURRENT PLAYERS
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'ui-monospace, Consolas, monospace' }}>
            {anyPolled ? fmtPlayers(totalPlayers) : '—'}
          </div>
        </Card>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>TITLES TRACKED</div>
          <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'ui-monospace, Consolas, monospace' }}>{games.length}</div>
        </Card>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>BIGGEST GAINER</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{biggestGainer?.name ?? '—'}</div>
          {biggestGainer && (
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--amber)', marginTop: 4 }}>
              {fmtDelta(biggestGainer.deltaPct)} 24h
            </div>
          )}
        </Card>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>MODS TRACKED</div>
          <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'ui-monospace, Consolas, monospace' }}>
            {modsTrackedCount}
          </div>
        </Card>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {FILTERS.map((f) => (
          <div
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '7px 16px',
              borderRadius: 100,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === f ? 'var(--mint)' : 'var(--bg-card)',
              color: filter === f ? 'var(--mint-on)' : 'oklch(0.85 0.005 250)',
              border: '1px solid var(--border)',
            }}
          >
            {f}
          </div>
        ))}
      </div>

      <Card style={{ overflow: 'hidden' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '40px 2fr 1fr 1fr 100px',
            gap: 12,
            padding: '12px 20px',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.05em',
            color: 'var(--text-faint)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span>#</span>
          <span>GAME</span>
          <span>CURRENT PLAYERS</span>
          <span>24H CHANGE</span>
          <span>7D TREND</span>
        </div>
        {filtered.map((g) => (
          <div
            key={g.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '40px 2fr 1fr 1fr 100px',
              gap: 12,
              padding: '14px 20px',
              alignItems: 'center',
              borderBottom: '1px solid oklch(0.30 0.006 250 / 0.6)',
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--text-faint)' }}>{g.rank}</span>
            <span style={{ fontSize: 14, fontWeight: 700 }}>{g.name}</span>
            <span style={{ fontSize: 14, fontWeight: 700, fontFamily: 'ui-monospace, Consolas, monospace' }}>
              {fmtPlayers(g.players)}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: deltaColorVar(g.deltaPct) }}>{fmtDelta(g.deltaPct) || '—'}</span>
            {g.history.length > 1 ? (
              <Sparkline history={g.history} color={deltaColorVar(g.deltaPct)} />
            ) : (
              <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>no data</span>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            No titles in this category yet.
          </div>
        )}
      </Card>
    </div>
  );
}
