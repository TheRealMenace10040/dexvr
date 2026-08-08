import type { GameWithStats, ModEntry, NewsItem } from '../types';
import { Card, PlaceholderMedia, SectionLabel, TrendingBadge } from '../components/Card';
import { PlayerCountList } from '../components/PlayerCountList';
import { TrendChart } from '../components/TrendChart';
import { timeAgo } from '../lib/format';

interface HomePageProps {
  games: GameWithStats[];
  headline: NewsItem | null;
  breakingNews: NewsItem[];
  hardwareNews: NewsItem[];
  mods: ModEntry[];
  trend30d: number[];
  onOpenArticle: (id: string) => void;
  onOpenDashboard: () => void;
}

export function HomePage({
  games,
  headline,
  breakingNews,
  hardwareNews,
  mods,
  trend30d,
  onOpenArticle,
  onOpenDashboard,
}: HomePageProps) {
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 32px 80px' }}>
      {/* HERO */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 28, marginBottom: 56 }}>
        {headline ? (
          <div style={{ cursor: 'pointer' }} onClick={() => onOpenArticle(headline.id)}>
            <div style={{ marginBottom: 20 }}>
              <PlaceholderMedia label="headline photo — VR mod scene" height={380} />
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
              <TrendingBadge />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {headline.tag} · {timeAgo(headline.publishedAt)}
              </span>
            </div>
            <h1 style={{ fontSize: 38, lineHeight: 1.15, fontWeight: 800, letterSpacing: '-0.01em', marginBottom: 12 }}>
              {headline.title}
            </h1>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--text-dim)', maxWidth: 640 }}>{headline.excerpt}</p>
          </div>
        ) : (
          <Card style={{ padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>Welcome to DexVR</h1>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-dim)' }}>
              Player counts are live. News hasn't synced yet — the poller runs on a schedule, so check back shortly.
            </p>
          </Card>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card style={{ padding: 20 }}>
            <SectionLabel>TOP PLAYER COUNTS RIGHT NOW</SectionLabel>
            <PlayerCountList games={games.slice(0, 5)} />
            <div style={{ textAlign: 'right', marginTop: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 600, cursor: 'pointer' }} onClick={onOpenDashboard}>
                Full leaderboard →
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* BREAKING NEWS */}
      <div style={{ marginBottom: 56 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Breaking</h2>
        </div>
        {breakingNews.length === 0 && (
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>No news yet — check back after the next sync.</div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {breakingNews.map((n) => (
            <Card key={n.id} style={{ display: 'flex', gap: 14, padding: 16 }} onClick={() => onOpenArticle(n.id)}>
              <div style={{ width: 88, height: 64, flexShrink: 0 }}>
                <PlaceholderMedia label="" height={64} />
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5 }}>
                  {n.tag} · {timeAgo(n.publishedAt)}
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35 }}>{n.title}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* CHART */}
      <Card style={{ padding: 24, marginBottom: 56 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Concurrent VR Players, Tracked Titles</h2>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Last 30 days</span>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
          Aggregate across the top {games.length} tracked VR games and mod communities
        </div>
        {trend30d.length > 1 ? (
          <>
            <TrendChart series={trend30d} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-faint)', marginTop: 4 }}>
              <span>30 days ago</span>
              <span>today</span>
            </div>
          </>
        ) : (
          <div style={{ fontSize: 14, color: 'var(--text-muted)', padding: '32px 0', textAlign: 'center' }}>
            Trend builds up over time as the poller runs — check back soon.
          </div>
        )}
      </Card>

      {/* MODS + HARDWARE */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>Mods Gaining Traction</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mods.map((m) => (
              <Card key={m.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>for {m.game}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--amber)' }}>{m.growth}</div>
              </Card>
            ))}
          </div>
        </div>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>Hardware</h2>
          {hardwareNews.length === 0 && (
            <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12 }}>Nothing tagged yet.</div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {hardwareNews.map((h) => (
              <Card key={h.id} style={{ padding: '14px 16px' }} onClick={() => onOpenArticle(h.id)}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5 }}>
                  {timeAgo(h.publishedAt)}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35 }}>{h.title}</div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
