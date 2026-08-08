# DexVR pollers

Two small scripts, each run on a schedule by GitHub Actions (see `.github/workflows/`)
instead of a paid Cloud Functions setup — see the root README for why.

- `pollPlayerCounts.mjs` — every 30 min. Reads `games`, hits the (keyless) Steam Web API
  for each title's current concurrent players, updates each game doc with a rolling
  history array + 24h delta, and refreshes `stats/trend30d` for the home page chart.
- `pollNews.mjs` — hourly. Pulls RSS from UploadVR, Road to VR, and The Ghost Howls,
  tags each item via keyword rules (`lib/tagNews.mjs` — no LLM call), and upserts into
  `newsItems` (deduped by a hash of the article URL, so reruns are idempotent).

## Setup

Both need a Firebase service-account key with Firestore write access, provided via the
`FIREBASE_SERVICE_ACCOUNT` GitHub Actions repo secret (Settings → Secrets and variables →
Actions → New repository secret). To generate one:

1. Firebase Console → dexvr-app → Project Settings → Service Accounts
2. "Generate new private key" → downloads a JSON file
3. Paste the entire JSON file contents as the `FIREBASE_SERVICE_ACCOUNT` secret value

Never commit that file — `.gitignore` already excludes `*service-account*.json` /
`*firebase-adminsdk*.json` as a safety net.

## Local testing

```bash
cd pollers
npm install
FIREBASE_SERVICE_ACCOUNT="$(cat /path/to/your-key.json)" node pollPlayerCounts.mjs
FIREBASE_SERVICE_ACCOUNT="$(cat /path/to/your-key.json)" node pollNews.mjs
```

You can also trigger either workflow manually from the repo's Actions tab
(`workflow_dispatch`) once the secret is set.
