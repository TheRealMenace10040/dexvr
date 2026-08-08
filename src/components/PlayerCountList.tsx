import type { GameWithStats } from '../types';
import { deltaColorVar, fmtDelta, fmtPlayers } from '../lib/format';

interface PlayerCountListProps {
  games: GameWithStats[];
  showDelta?: boolean;
  showRank?: boolean;
}

/** Compact leaderboard rows, used in the Home sidebar and the Article page's "Live player counts" card. */
export function PlayerCountList({ games, showDelta = true, showRank = true }: PlayerCountListProps) {
  return (
    <div>
      {games.map((g) => (
        <div
          key={g.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '9px 0',
            borderBottom: '1px solid oklch(0.30 0.006 250 / 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {showRank && <span style={{ fontSize: 13, color: 'var(--text-faint)', width: 16 }}>{g.rank}</span>}
            <span style={{ fontSize: 14, fontWeight: 600 }}>{g.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700, fontFamily: 'ui-monospace, Consolas, monospace' }}>
              {fmtPlayers(g.players)}
            </span>
            {showDelta && (
              <span style={{ fontSize: 12, fontWeight: 700, color: deltaColorVar(g.deltaPct) }}>
                {fmtDelta(g.deltaPct)}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
