/** A tracked VR title. `steamAppId` is null for Quest-exclusive titles we can't get live counts for. */
export interface Game {
  id: string;
  name: string;
  category: 'Social' | 'Shooter' | 'Sim' | 'Other';
  steamAppId: number | null;
}

/** One polled player-count reading for a game at a point in time. */
export interface PlayerCountSnapshot {
  gameId: string;
  players: number;
  capturedAt: number; // epoch ms
}

/** A game joined with its latest snapshot + recent history, ready for display. */
export interface GameWithStats extends Game {
  rank: number;
  players: number | null; // null = no public data (Quest-exclusive etc.)
  deltaPct: number | null; // % change vs 24h ago
  history: number[]; // recent snapshots, oldest first, for sparklines
}

export type NewsTag = 'Breaking' | 'Modding' | 'Hardware' | 'Rumor' | 'Community';

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  tag: NewsTag;
  publishedAt: number; // epoch ms
  excerpt?: string;
  author?: string;
  body?: string[]; // paragraphs, for the article view
}

export interface ModEntry {
  name: string;
  game: string;
  growth: string;
}
