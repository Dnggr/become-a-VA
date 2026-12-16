import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth'
import {
  connectFirestoreEmulator,
  doc,
  getDoc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore'
import type { AuthApi } from './auth'
import { cleanProgress, displayName, newProgress } from './progressModel'
import type { ProgressStore } from './progressStore'

const env = import.meta.env
const useEmulators = env.VITE_USE_EMULATORS === 'true'

export function initFirebase(): { auth: Auth; db: Firestore } {
  const app = initializeApp(
    useEmulators
      ? { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-shift-ready', appId: 'demo-app' }
      : {
          apiKey: env.VITE_FIREBASE_API_KEY,
          authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: env.VITE_FIREBASE_PROJECT_ID,
          appId: env.VITE_FIREBASE_APP_ID,
        },
  )
  const auth = getAuth(app)
  // Offline cache: the app keeps working on a dropping connection and syncs later.
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
  if (useEmulators) {
    connectAuthEmulator(auth, 'http://localhost:9199', { disableWarnings: true })
    connectFirestoreEmulator(db, 'localhost', 8180)
  }
  return { auth, db }
}

// Popup everywhere: Firebase's redirect flow breaks on non-Firebase hosts (like Vercel)
// in browsers that block third-party storage.
export function firebaseAuthApi(auth: Auth): AuthApi {
  return {
    watch: (onChange) =>
      onAuthStateChanged(auth, (u) =>
        onChange(u ? { uid: u.uid, name: displayName(u.displayName, u.email ?? ''), email: u.email ?? '' } : null),
      ),
    signIn: async () => {
      await signInWithPopup(auth, new GoogleAuthProvider())
    },
    signOut: () => signOut(auth),
  }
}

export function firestoreStore(db: Firestore): ProgressStore {
  const ref = (uid: string) => doc(db, 'users', uid)
  return {
    async ensure(user) {
      const snap = await getDoc(ref(user.uid))
      if (snap.exists()) await updateDoc(ref(user.uid), { lastActive: serverTimestamp() })
      else await setDoc(ref(user.uid), { ...newProgress(user), createdAt: serverTimestamp(), lastActive: serverTimestamp() })
    },
    watch(user, onChange) {
      return onSnapshot(ref(user.uid), (snap) => onChange(cleanProgress(snap.data(), user)))
    },
    async saveTicket(uid, ticketId, record) {
      // One field at a time, never the whole document.
      await updateDoc(ref(uid), { [`tickets.${ticketId}`]: record, lastActive: serverTimestamp() })
    },
    async saveName(uid, name) {
      await updateDoc(ref(uid), { name, lastActive: serverTimestamp() })
    },
  }
}
