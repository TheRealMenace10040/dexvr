import { collection, doc, onSnapshot, orderBy, query, limit as fsLimit } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from './firebase';
import type { Game, GameWithStats, ModEntry, NewsItem, NewsTag } from '../types';

interface GameDoc extends Game {
  latestPlayers?: number;
  deltaPct24h?: number | null;
  history?: number[];
  lastPolledAt?: number;
}

function toGamesWithStats(docs: GameDoc[]): GameWithStats[] {
  const withStats = docs.map((g) => ({
    id: g.id,
    name: g.name,
    category: g.category,
    steamAppId: g.steamAppId,
    players: g.latestPlayers ?? null,
    deltaPct: g.deltaPct24h ?? null,
    history: g.history ?? [],
  }));
  // Games without a poll yet (players === null) sort to the bottom rather than
  // vanishing — Firestore's orderBy would silently drop docs missing the field,
  // which is why we sort client-side instead of querying with orderBy.
  withStats.sort((a, b) => (b.players ?? -1) - (a.players ?? -1));
  return withStats.map((g, i) => ({ ...g, rank: i + 1 }));
}

/** Live (onSnapshot) subscription to all tracked games, sorted by current player count. */
export function useGames() {
  const [games, setGames] = useState<GameWithStats[]>([]);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'games'),
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GameDoc, 'id'>) }));
        setGames(toGamesWithStats(docs));
        const polled = docs.map((g) => g.lastPolledAt).filter((t): t is number => typeof t === 'number');
        setLastUpdated(polled.length > 0 ? Math.max(...polled) : null);
        setLoading(false);
      },
      (err) => {
        console.error('useGames subscription failed:', err);
        setLoading(false);
      },
    );
    return unsub;
  }, []);

  return { games, lastUpdated, loading };
}

/** Live subscription to the aggregate 30-day concurrent-players trend. */
export function useTrend30d() {
  const [trend, setTrend] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'stats', 'trend30d'),
      (snap) => {
        const points = (snap.data()?.points as Array<{ t: number; total: number }> | undefined) ?? [];
        setTrend(points.map((p) => p.total));
        setLoading(false);
      },
      (err) => {
        console.error('useTrend30d subscription failed:', err);
        setLoading(false);
      },
    );
    return unsub;
  }, []);

  return { trend, loading };
}

interface NewsDoc {
  title: string;
  url: string;
  source: string;
  tag: NewsTag;
  publishedAt: number;
  excerpt?: string | null;
  author?: string | null;
}

/** Live subscription to the most recent news items, newest first. */
export function useNews(max = 30) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'newsItems'), orderBy('publishedAt', 'desc'), fsLimit(max));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: NewsItem[] = snap.docs.map((d) => {
          const data = d.data() as NewsDoc;
          return {
            id: d.id,
            title: data.title,
            url: data.url,
            source: data.source,
            tag: data.tag,
            publishedAt: data.publishedAt,
            excerpt: data.excerpt ?? undefined,
            author: data.author ?? undefined,
          };
        });
        setNews(items);
        setLoading(false);
      },
      (err) => {
        console.error('useNews subscription failed:', err);
        setLoading(false);
      },
    );
    return unsub;
  }, [max]);

  return { news, loading };
}

/** Live subscription to the (currently hand-curated) trending mods list. */
export function useMods() {
  const [mods, setMods] = useState<ModEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'mods'),
      (snap) => {
        setMods(snap.docs.map((d) => d.data() as ModEntry));
        setLoading(false);
      },
      (err) => {
        console.error('useMods subscription failed:', err);
        setLoading(false);
      },
    );
    return unsub;
  }, []);

  return { mods, loading };
}
