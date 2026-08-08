import { useMemo, useState } from 'react';
import { NavBar } from './components/NavBar';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { ArticlePage } from './pages/ArticlePage';
import { useGames, useMods, useNews, useTrend30d } from './lib/data';

export type Page = 'home' | 'dashboard' | 'article';

function App() {
  const [page, setPage] = useState<Page>('home');
  const [articleId, setArticleId] = useState<string | null>(null);

  const { games, lastUpdated } = useGames();
  const { news } = useNews();
  const { mods } = useMods();
  const { trend } = useTrend30d();

  const headline = news[0] ?? null;
  const breakingNews = useMemo(() => news.slice(1, 5), [news]);
  const hardwareNews = useMemo(() => news.filter((n) => n.tag === 'Hardware').slice(0, 3), [news]);

  const openArticle = (id: string) => {
    setArticleId(id);
    setPage('article');
  };

  const currentArticle = news.find((n) => n.id === articleId) ?? headline;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <NavBar page={page} onNavigate={setPage} />

      {page === 'home' && (
        <HomePage
          games={games}
          headline={headline}
          breakingNews={breakingNews}
          hardwareNews={hardwareNews}
          mods={mods}
          trend30d={trend}
          onOpenArticle={openArticle}
          onOpenDashboard={() => setPage('dashboard')}
        />
      )}

      {page === 'dashboard' && (
        <DashboardPage games={games} modsTrackedCount={mods.length} lastUpdated={lastUpdated} />
      )}

      {page === 'article' &&
        (currentArticle ? (
          <ArticlePage article={currentArticle} games={games} moreNews={news} onOpenArticle={openArticle} />
        ) : (
          <div style={{ maxWidth: 640, margin: '0 auto', padding: '80px 32px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No article to show yet — news syncs on a schedule, check back shortly.
          </div>
        ))}

      <div
        style={{
          borderTop: '1px solid var(--border)',
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: 1280,
          margin: '0 auto',
        }}
      >
        <span style={{ fontSize: 13, color: 'var(--text-faint)' }}>DexVR · Player counts &amp; VR news tracker</span>
        <span style={{ fontSize: 13, color: 'var(--text-faint)' }}>Data refreshes automatically</span>
      </div>
    </div>
  );
}

export default App;
