// עוטף את Firebase בממשק קטן שהאפליקציה משתמשת בו. נבנה אל fb.js, ראו README.
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, setDoc, deleteDoc, getDoc, getDocs, onSnapshot } from 'firebase/firestore';

// הגדרות ציבוריות של פרויקט אינטרנט. ההגנה על הנתונים היא בכללי Firestore.
const app = initializeApp({
  apiKey: 'AIzaSyB_mQo0ujpAZIc0a6KyqM47KnMdQilQ9eA',
  authDomain: 'galgal-hamazal.firebaseapp.com',
  projectId: 'galgal-hamazal',
  storageBucket: 'galgal-hamazal.firebasestorage.app',
  messagingSenderId: '1079842657702',
  appId: '1:1079842657702:web:8ae98d691387fb5be4ab67',
});
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const snap = s => ({ id: s.id, exists: s.exists(), data: () => s.data() });

export const fb = {
  login: () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return signInWithPopup(auth, p); },
  logout: () => signOut(auth),
  onUser: f => onAuthStateChanged(auth, f),
  // חשבון מאושר: מופיע ב-members, או חשבון הניהול שרשאי לקרוא את כל הרשימה
  async allowed(u) {
    const key = 'gm-ok', mail = (u.email || '').toLowerCase();
    try {
      const ok = (await getDoc(doc(db, 'members', mail))).exists() || await getDocs(collection(db, 'members')).then(() => true, e => { if (e.code === 'permission-denied') return false; throw e; });
      try { ok ? localStorage.setItem(key, mail) : localStorage.removeItem(key); } catch {}
      return ok;
    } catch { try { return localStorage.getItem(key) === mail; } catch { return false; } } // אין רשת
  },
  doc: p => ({ set: d => setDoc(doc(db, p), d), delete: () => deleteDoc(doc(db, p)), onSnapshot: (f, e) => onSnapshot(doc(db, p), s => f(snap(s)), e) }),
  collection: p => ({ onSnapshot: (f, e) => onSnapshot(collection(db, p), s => f({ docs: s.docs.map(snap) }), e) }),
};
