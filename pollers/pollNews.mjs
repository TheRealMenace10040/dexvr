// Pulls VR news from a handful of RSS feeds and writes new items into
// `newsItems`, tagged via rule-based keyword matching (no LLM, no API cost).
// Writes are upserts keyed by a hash of the article URL, so re-running this
// on a schedule is naturally idempotent — no separate "have we seen this
// before" query needed.
import { createHash } from 'node:crypto';
import Parser from 'rss-parser';
import { getDb } from './lib/firebaseAdmin.mjs';
import { tagNews } from './lib/tagNews.mjs';

const FEEDS = [
  { source: 'UploadVR', url: 'https://www.uploadvr.com/feed/' },
  { source: 'Road to VR', url: 'https://roadtovr.com/feed/' },
  { source: 'The Ghost Howls', url: 'https://skarredghost.com/feed/' },
];

const MAX_ITEMS_PER_FEED = 12;
const MAX_AGE_DAYS = 14;

function idFor(url) {
  return createHash('sha1').update(url).digest('hex').slice(0, 20);
}

function stripHtml(html) {
  if (!html) return undefined;
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 400);
}

async function main() {
  const db = getDb();
  const parser = new Parser({ headers: { 'User-Agent': 'DexVR/1.0 (+news poller)' } });
  const cutoff = Date.now() - MAX_AGE_DAYS * 24 * 3600_000;

  let written = 0;
  let skippedOld = 0;
  let failed = 0;

  for (const feed of FEEDS) {
    let parsed;
    try {
      parsed = await parser.parseURL(feed.url);
    } catch (err) {
      console.error(`Failed to fetch/parse ${feed.source} (${feed.url}):`, err.message);
      failed++;
      continue;
    }

    const items = (parsed.items || []).slice(0, MAX_ITEMS_PER_FEED);
    const batch = db.batch();
    let batchCount = 0;

    for (const item of items) {
      if (!item.link || !item.title) continue;
      const publishedAt = item.isoDate ? new Date(item.isoDate).getTime() : Date.now();
      if (publishedAt < cutoff) {
        skippedOld++;
        continue;
      }

      const excerpt = stripHtml(item.contentSnippet || item.content || item.summary);
      const tag = tagNews({ title: item.title, excerpt, categories: item.categories });

      const docRef = db.collection('newsItems').doc(idFor(item.link));
      batch.set(
        docRef,
        {
          title: item.title,
          url: item.link,
          source: feed.source,
          tag,
          publishedAt,
          excerpt: excerpt || null,
          author: item.creator || item.author || null,
        },
        { merge: true },
      );
      batchCount++;
    }

    if (batchCount > 0) {
      await batch.commit();
      written += batchCount;
    }
    console.log(`${feed.source}: upserted ${batchCount} item(s)`);
  }

  console.log(`pollNews: ${written} items upserted, ${skippedOld} skipped (too old), ${failed} feed(s) failed.`);
}

main().catch((err) => {
  console.error('pollNews failed:', err);
  process.exit(1);
});
