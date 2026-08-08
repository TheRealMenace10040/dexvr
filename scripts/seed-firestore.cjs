// One-time/idempotent seed script for the `games` and `mods` collections.
// Uses the Firebase CLI's own logged-in OAuth session (run `firebase login` first)
// to write directly via the Firestore REST API — no service-account key needed
// for this local/manual step (the GitHub Actions pollers use their own key).
//
// Usage: node scripts/seed-firestore.js <projectId>

const path = require('path');
const fs = require('fs');

const FIREBASE_TOOLS_DIR = path.join(
  process.env.APPDATA || '',
  'npm',
  'node_modules',
  'firebase-tools',
);

const apiv2 = require(path.join(FIREBASE_TOOLS_DIR, 'lib/apiv2'));
const configstore = require(path.join(FIREBASE_TOOLS_DIR, 'lib/configstore')).configstore;

const projectId = process.argv[2];
if (!projectId) {
  console.error('Usage: node scripts/seed-firestore.js <projectId>');
  process.exit(1);
}

const tokens = configstore.get('tokens');
if (!tokens || !tokens.refresh_token) {
  console.error('No stored refresh token found — run `firebase login` first.');
  process.exit(1);
}
apiv2.setRefreshToken(tokens.refresh_token);

const client = new apiv2.Client({
  urlPrefix: 'https://firestore.googleapis.com',
  apiVersion: 'v1',
});

/** Convert a plain JS value into a Firestore REST API "Value" object. */
function toFirestoreValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') {
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (Array.isArray(v)) {
    return { arrayValue: { values: v.map(toFirestoreValue) } };
  }
  if (typeof v === 'object') {
    return { mapValue: { fields: toFirestoreFields(v) } };
  }
  throw new Error(`Unsupported value type: ${typeof v}`);
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, val] of Object.entries(obj)) {
    fields[k] = toFirestoreValue(val);
  }
  return fields;
}

async function upsert(collection, docId, data) {
  const base = `/projects/${projectId}/databases/(default)/documents/${collection}`;
  const url = `${base}/${encodeURIComponent(docId)}`;
  await client.patch(url, { fields: toFirestoreFields(data) });
  console.log(`  ${collection}/${docId}`);
}

async function main() {
  const games = JSON.parse(fs.readFileSync(path.join(__dirname, 'games-seed.json'), 'utf8'));
  console.log(`Seeding ${games.length} games...`);
  for (const g of games) {
    const { id, ...data } = g;
    await upsert('games', id, data);
  }

  const mods = [
    { name: 'Nomad Overhaul', game: 'Blade & Sorcery', growth: '+340% installs' },
    { name: 'Dungeon Crawl Expansion', game: 'Skyrim VR', growth: '+180% installs' },
    { name: 'Custom Avatar Pack Vol.3', game: 'VRChat', growth: '+95% downloads' },
    { name: 'Realistic Recoil Mod', game: 'Pavlov VR', growth: '+70% downloads' },
  ];
  console.log(`Seeding ${mods.length} placeholder mods...`);
  for (let i = 0; i < mods.length; i++) {
    await upsert('mods', `mod-${i + 1}`, mods[i]);
  }

  console.log('Done.');
}

main().catch((err) => {
  console.error('Seed failed:', err?.context?.body || err);
  process.exit(1);
});
