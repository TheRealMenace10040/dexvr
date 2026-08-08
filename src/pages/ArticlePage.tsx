import type { GameWithStats, NewsItem } from '../types';
import { Card, PlaceholderMedia, SectionLabel, TrendingBadge } from '../components/Card';
import { PlayerCountList } from '../components/PlayerCountList';
import { timeAgo } from '../lib/format';

interface ArticlePageProps {
  article: NewsItem;
  games: GameWithStats[];
  moreNews: NewsItem[];
  onOpenArticle: (id: string) => void;
}

export function ArticlePage({ article, games, moreNews, onOpenArticle }: ArticlePageProps) {
  const body = article.body ?? (article.excerpt ? [article.excerpt] : ['Full story coming soon.']);
  const others = moreNews.filter((n) => n.id !== article.id);

  return (
    <div
      style={{
        maxWidth: 1120,
        margin: '0 auto',
        padding: '40px 32px 80px',
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: 48,
      }}
    >
      <div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
          <TrendingBadge />
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {article.tag} · {timeAgo(article.publishedAt)}
            {article.author ? ` · by ${article.author}` : ''}
          </span>
        </div>
        <h1 style={{ fontSize: 40, lineHeight: 1.15, fontWeight: 800, letterSpacing: '-0.01em', marginBottom: 20 }}>
          {article.title}
        </h1>
        <div style={{ marginBottom: 24 }}>
          <PlaceholderMedia label="headline photo — VR mod scene" height={360} />
        </div>
        <div style={{ fontSize: 17, lineHeight: 1.75, color: 'oklch(0.88 0.005 250)', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Card style={{ padding: 20 }}>
          <SectionLabel>LIVE PLAYER COUNTS</SectionLabel>
          <PlayerCountList games={games.slice(0, 5)} showDelta={false} showRank={false} />
        </Card>
        <div>
          <SectionLabel>MORE NEWS</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {others.map((n) => (
              <div key={n.id} style={{ cursor: 'pointer' }} onClick={() => onOpenArticle(n.id)}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {n.tag} · {timeAgo(n.publishedAt)}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35 }}>{n.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
