import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

/**
 * Lazily initializes the Admin SDK from a service-account JSON string in
 * FIREBASE_SERVICE_ACCOUNT (a GitHub Actions repo secret — see .github/workflows/).
 * Never commit that key; it's read from the environment only.
 */
export function getDb() {
  if (getApps().length === 0) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT env var is not set.');
    }
    const serviceAccount = JSON.parse(raw);
    initializeApp({ credential: cert(serviceAccount) });
  }
  return getFirestore();
}
