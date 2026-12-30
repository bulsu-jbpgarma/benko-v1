import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth } from 'firebase/auth'
import { initializeApp } from 'firebase/app'

const firebaseConfig = {
  // Firebase web config is public; environment variables override these values
  // for preview and production deployments.
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCDZD5DboUMxCRsuHJH62jE3kT31V6WhPw',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'benko-4e0f0.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'benko-4e0f0',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'benko-4e0f0.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '782939012249',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:782939012249:web:922931389d8dec894c8c08',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-TJ6HWW2S3Q',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

export const analytics = typeof window !== 'undefined'
  ? isSupported().then((supported) => supported ? getAnalytics(app) : null)
  : Promise.resolve(null)

export default app
