# DexVR

A dashboard for tracking the VR games space: live concurrent player counts across
tracked SteamVR titles, plus aggregated VR news and mod-scene activity — built to
surface trends over time, not just one-off headlines.

## Stack

- **Frontend**: Vite + React + TypeScript, deployed to Firebase Hosting. Reads Firestore
  directly (read-only) via the client SDK, live-updating via `onSnapshot`.
- **Data**: Firebase Firestore, free **Spark plan** (no billing account, no card on file —
  see "Cost" below).
- **Pollers**: two scheduled **GitHub Actions** workflows (not Cloud Functions — see
  [`pollers/README.md`](pollers/README.md)) write into Firestore using a service-account key.
  - `pollPlayerCounts` (every ~30 min): Steam Web API (`GetNumberOfCurrentPlayers`, no key
    needed) for every title in `games`.
  - `pollNews` (hourly): RSS from UploadVR, Road to VR, and The Ghost Howls, tagged into
    Breaking/Modding/Hardware/Rumor/Community via keyword rules — no LLM call.

## Cost

This project is designed so it **cannot incur a bill**:
- Firestore + Hosting run on Firebase's free Spark plan — no credit card is attached to
  the Firebase project at all, so there's nothing for Google to charge.
- The scheduled pollers run as GitHub Actions on a public repo, which gives unlimited
  free Actions minutes.
- No LLM API calls (news tagging is rule-based) and no Steam API key (that endpoint is
  public).

Player-count tracking currently covers SteamVR titles only — Quest-exclusive
standalone-only titles have no public concurrent-player API, so they aren't tracked
rather than showing a guessed number.

## Local development

```bash
npm install
npm run dev
```

See [`pollers/README.md`](pollers/README.md) for running the poller scripts locally
(needs a service-account key — never committed).

## Deploy

```bash
npm run build
firebase deploy --only hosting,firestore:rules
```
