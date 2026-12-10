// src/context/AppContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, query, where, onSnapshot, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

// 1. Create the Context (The "Data Center")
const AppContext = createContext();

// 2. Create a custom hook so any file can easily access the data
export const useApp = () => useContext(AppContext);

const EMULATOR_STATE_KEY = '__DNA_FIREBASE_EMULATORS_CONNECTED__';

export let functions = null;

const initFirebaseSync = () => {
  try {
    const useEmulator = import.meta.env.VITE_USE_EMULATOR === 'true';
    const config = useEmulator
      ? {
          apiKey: 'demo-api-key',
          authDomain: '127.0.0.1',
          projectId: 'demo-dna-test',
          storageBucket: 'demo-dna-test.appspot.com',
          messagingSenderId: '000000000000',
          appId: import.meta.env.VITE_EMULATOR_APP_ID || 'demo-dna-app',
        }
      : {
          apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
          authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
          storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId: import.meta.env.VITE_FIREBASE_APP_ID
        };
    if (config.apiKey) {
      const app = getApps().length > 0 ? getApp() : initializeApp(config);
      const auth = getAuth(app);
      const db = getFirestore(app);
      const functionsInstance = getFunctions(app);
      const storageInstance = getStorage(app);

      if (useEmulator && !globalThis[EMULATOR_STATE_KEY]) {
        connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
        connectFirestoreEmulator(db, '127.0.0.1', 8080);
        connectFunctionsEmulator(functionsInstance, '127.0.0.1', 5001);
        connectStorageEmulator(storageInstance, '127.0.0.1', 9199);
        globalThis[EMULATOR_STATE_KEY] = true;
      }

      functions = functionsInstance;

      return {
        app,
        auth,
        db,
        functions: functionsInstance,
        storage: storageInstance,
        appId: config.appId,
        isFirebaseActive: true,
        firebaseInitDone: true,
      };
    }
  } catch (e) {
    console.error("Firebase init error", e);
  }
  return {
    app: null,
    auth: null,
    db: null,
    functions: null,
    storage: null,
    appId: null,
    isFirebaseActive: false,
    firebaseInitDone: true,
  };
};

// 3. Create the Provider (The wrapper that holds the state)
export const AppProvider = ({ children }) => {
  const [firebase] = useState(initFirebaseSync);
  const [players, setPlayers] = useState([]);
  const [playerPiiById, setPlayerPiiById] = useState({});
  const [news, setNews] = useState([]);
  const [scouts, setScouts] = useState([]);
  const [dbStatus, setDbStatus] = useState("OFFLINE");
  const [authUser, setAuthUser] = useState(() => firebase.auth?.currentUser || null);

  const [authRole, setAuthRole] = useState(() => sessionStorage.getItem('dna_auth_role') || null);
  const [recruiterData, setRecruiterData] = useState(() => JSON.parse(sessionStorage.getItem('dna_recruiter_data')) || null);
  const [familyData, setFamilyData] = useState(() => JSON.parse(sessionStorage.getItem('dna_family_data')) || null);

  // Track live Firebase Auth state
  useEffect(() => {
    const { auth, isFirebaseActive } = firebase;
    if (!isFirebaseActive || !auth) return undefined;
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u || null);
    });
    return () => unsub();
  }, [firebase]);

  // Live Sync Public Collections (players, news)
  useEffect(() => {
    const { db, appId, isFirebaseActive } = firebase;
    if (!isFirebaseActive || !db) return;
    
    setDbStatus("CONNECTING...");
    const unsubPlayers = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'players'),
      snap => {
        setPlayers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      err => {
        console.error("Players listener error:", err?.code, err?.message, err);
      }
    );
    const unsubNews = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'news'),
      snap => {
        setNews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setDbStatus("LIVE SYNC");
      },
      err => {
        console.error("News listener error:", err?.code, err?.message, err);
      }
    );

    return () => { unsubPlayers(); unsubNews(); };
  }, [firebase]);

  // Live Sync Admin-Only Recruiters List (never subscribe for guests, scouts, or families)
  useEffect(() => {
    const { db, appId, isFirebaseActive } = firebase;
    if (!isFirebaseActive || !db || authRole !== 'admin' || !authUser) {
      setScouts([]);
      return undefined;
    }

    const unsubScouts = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'recruiters'),
      snap => {
        setScouts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      err => {
        console.error("Scouts listener error:", err?.code, err?.message, err);
      }
    );

    return () => unsubScouts();
  }, [firebase, authRole, authUser]);

  // Live Sync Private Player PII (Admin: all docs; Owning Athlete/Parent: own doc only; Guests/Scouts: never)
  useEffect(() => {
    const { db, appId, isFirebaseActive } = firebase;
    if (!isFirebaseActive || !db || !authUser || !authRole) {
      setPlayerPiiById({});
      return undefined;
    }

    if (authRole === 'admin') {
      const unsubPii = onSnapshot(
        collection(db, 'artifacts', appId, 'private', 'data', 'playerPii'),
        snap => {
          const map = {};
          snap.docs.forEach(d => { map[d.id] = d.data(); });
          setPlayerPiiById(map);
        },
        err => {
          console.error("Admin playerPii listener error:", err?.code, err?.message, err);
        }
      );
      return () => unsubPii();
    }

    if (authRole === 'parent' || authRole === 'athlete') {
      const uid = authUser.uid;
      const matchedByUid = players.filter(
        p =>
          p.athleteUid === uid ||
          p.guardianUid === uid ||
          (familyData?.athleteId && p.id === familyData.athleteId)
      );

      if (matchedByUid.length > 0) {
        const unsubs = matchedByUid.map(p =>
          onSnapshot(
            doc(db, 'artifacts', appId, 'private', 'data', 'playerPii', p.id),
            snap => {
              setPlayerPiiById(prev => {
                if (!snap.exists()) {
                  if (!(p.id in prev)) return prev;
                  const next = { ...prev };
                  delete next[p.id];
                  return next;
                }
                return { ...prev, [p.id]: snap.data() };
              });
            },
            err => {
              console.error("Family playerPii doc error:", err?.code, err?.message, err);
            }
          )
        );
        return () => unsubs.forEach(u => u());
      }

      // Legacy fallback: only query playerPii when email is verified
      if (authUser.emailVerified && authUser.email) {
        const emailField = authRole === 'parent' ? 'guardianEmail' : 'athleteEmail';
        const q = query(
          collection(db, 'artifacts', appId, 'private', 'data', 'playerPii'),
          where(emailField, '==', authUser.email.toLowerCase())
        );
        const unsubQuery = onSnapshot(
          q,
          snap => {
            const map = {};
            snap.docs.forEach(d => { map[d.id] = d.data(); });
            setPlayerPiiById(map);
          },
          err => {
            console.error("Family playerPii query error:", err?.code, err?.message, err);
          }
        );
        return () => unsubQuery();
      }
    }

    setPlayerPiiById({});
    return undefined;
  }, [firebase, authRole, authUser, players, familyData?.athleteId]);

  // Bundle all the data and functions we want to share globally
  const value = {
    ...firebase,
    players, playerPiiById, news, scouts, dbStatus,
    authUser,
    authRole, setAuthRole,
    recruiterData, setRecruiterData,
    familyData, setFamilyData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};