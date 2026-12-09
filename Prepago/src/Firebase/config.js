import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDL3ccd4D9sLGH8XSJcY2Tm5MZuwz0sQl8",
  authDomain: "prepago-72fe1.firebaseapp.com",
  projectId: "prepago-72fe1",
  storageBucket: "prepago-72fe1.firebasestorage.app",
  messagingSenderId: "885797906766",
  appId: "1:885797906766:web:1a150b3b6f2e329ef1561f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;