import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  onAuthStateChanged, 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup,
  User 
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDocs, 
  collection, 
  query, 
  orderBy,
  serverTimestamp 
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAT_wVOgfyCYNTL1ZLR3XWt4oN6c-lIoLc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "scholarstreampro.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "scholarstreampro",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "scholarstreampro.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "209392187084",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:209392187084:web:169ae25c96ca8e0a5d3469",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-XG3TDNV5VE"
};

// Initialize Firebase only once
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Export initialized services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();

/**
 * Signs the user in using Google Popup
 */
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Auth Error:", error);
    throw error;
  }
};

/**
 * Log out function
 */
export const logOut = () => signOut(auth);

/**
 * Auth State Listener
 */
export const subscribeToAuth = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Save data to Firestore
 */
export const saveUserContent = async (uid: string, collectionName: string, data: any) => {
  try {
    const docId = data.id || Date.now().toString();
    const userDoc = doc(db, "users", uid, collectionName, docId);
    await setDoc(userDoc, {
      ...data,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.error("Firestore Save Error:", error);
  }
};

/**
 * Get data from Firestore
 */
export const getUserContent = async (uid: string, collectionName: string) => {
  try {
    const colRef = collection(db, "users", uid, collectionName);
    const q = query(colRef, orderBy("updatedAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Firestore Fetch Error:", error);
    return [];
  }
};