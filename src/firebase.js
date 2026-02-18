// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 👇 เอาโค้ดของคุณมาวางทับตรงนี้
const firebaseConfig = {
  apiKey: "AIzaSyDqc7Us-XRqLhGE6-IPiS-6VBJlXhMuh9E",
  authDomain: "my-react-shop-1bc5c.firebaseapp.com",
  projectId: "my-react-shop-1bc5c",
  storageBucket: "my-react-shop-1bc5c.firebasestorage.app",
  messagingSenderId: "962706510595",
  appId: "1:962706510595:web:6d36d9fe27c04e952acf36"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);