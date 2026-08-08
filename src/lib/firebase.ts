import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Public web client config — safe to commit. Firebase restricts access via
// Firestore security rules (see firestore.rules), not by keeping this secret.
const firebaseConfig = {
  projectId: 'dexvr-app',
  appId: '1:1014232971573:web:a9df84c60c21cc2aa5347c',
  storageBucket: 'dexvr-app.firebasestorage.app',
  apiKey: 'AIzaSyDcwh9mxvRlX-340zB8lrqtlX3KwHH05U4',
  authDomain: 'dexvr-app.firebaseapp.com',
  messagingSenderId: '1014232971573',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
