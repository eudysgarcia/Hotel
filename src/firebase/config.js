import {initializeApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC4Kk5E-mVvpRdpozOTmoH451-iK6OblHE",
  authDomain: "test2-dd72c.firebaseapp.com",
  projectId: "test2-dd72c",
  storageBucket: "test2-dd72c.firebasestorage.app",
  messagingSenderId: "74188116626",
  appId: "1:74188116626:web:6d596f678064fecbcacc4b",
  measurementId: "G-235Q9RLC9E"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);