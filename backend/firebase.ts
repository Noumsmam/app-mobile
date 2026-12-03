import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable ${name} manquante dans backend/.env.`);
  }
  return value;
}

const firebaseConfig = {
  apiKey: requiredEnv('FIREBASE_API_KEY'),
  authDomain: requiredEnv('FIREBASE_AUTH_DOMAIN'),
  projectId: requiredEnv('FIREBASE_PROJECT_ID'),
  storageBucket: requiredEnv('FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: requiredEnv('FIREBASE_MESSAGING_SENDER_ID'),
  appId: requiredEnv('FIREBASE_APP_ID'),
  measurementId: process.env.FIREBASE_MEASUREMENT_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
