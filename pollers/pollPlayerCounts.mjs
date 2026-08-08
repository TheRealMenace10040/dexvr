// Polls the Steam Web API (no key required) for current concurrent players on
// every tracked title, then updates each `games/{id}` doc with a rolling
// history array (used for sparklines + 24h delta) and refreshes the
// `stats/trend30d` aggregate used by the home page chart.
import { getDb } from './lib/firebaseAdmin.mjs';

const HISTORY_CAP = 336; // ~7 days of samples at a 30-min poll cadence
const SAMPLES_PER_24H = 48; // 24h / 30min
const TREND_MIN_GAP_MS = 60 * 60 * 1000; // sample the aggregate trend at most hourly
const TREND_CAP = 24 * 30; // 30 days of hourly points

async function fetchPlayerCount(appId) {
  const res = await fetch(
    `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`,
  );
  if (!res.ok) throw new Error(`Steam API HTTP ${res.status} for appid ${appId}`);
  const json = await res.json();
  if (json?.response?.result !== 1) return null;
  return json.response.player_count;
}

async function main() {
  const db = getDb();
  const gamesSnap = await db.collection('games').get();
  const now = Date.now();
  const batch = db.batch();
  let totalPlayers = 0;
  let ok = 0;
  let failed = 0;
  let skipped = 0;

  for (const doc of gamesSnap.docs) {
    const game = doc.data();
    if (!game.steamAppId) {
      skipped++; // e.g. a future Quest-exclusive entry with no public data source
      continue;
    }

    let players;
    try {
      players = await fetchPlayerCount(game.steamAppId);
    } catch (err) {
      console.error(`Failed to fetch ${doc.id}:`, err.message);
      failed++;
      continue;
    }
    if (players === null) {
      failed++;
      continue;
    }
    ok++;
    totalPlayers += players;

    const history = Array.isArray(game.history) ? game.history.slice() : [];
    history.push(players);
    while (history.length > HISTORY_CAP) history.shift();

    let deltaPct = null;
    if (history.length > SAMPLES_PER_24H) {
      const past = history[history.length - 1 - SAMPLES_PER_24H];
      if (past > 0) deltaPct = ((players - past) / past) * 100;
    }

    batch.update(doc.ref, {
      latestPlayers: players,
      deltaPct24h: deltaPct,
      history,
      lastPolledAt: now,
    });
  }

  await batch.commit();
  console.log(
    `pollPlayerCounts: ${ok} ok, ${failed} failed, ${skipped} skipped (no Steam ID). Total concurrent players: ${totalPlayers}`,
  );

  const trendRef = db.collection('stats').doc('trend30d');
  const trendDoc = await trendRef.get();
  const points = trendDoc.exists && Array.isArray(trendDoc.data().points) ? trendDoc.data().points.slice() : [];
  const last = points[points.length - 1];
  if (!last || now - last.t > TREND_MIN_GAP_MS) {
    points.push({ t: now, total: totalPlayers });
    while (points.length > TREND_CAP) points.shift();
    await trendRef.set({ points, updatedAt: now });
    console.log(`pollPlayerCounts: appended trend point (${points.length} total).`);
  }
}

main().catch((err) => {
  console.error('pollPlayerCounts failed:', err);
  process.exit(1);
});
