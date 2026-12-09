import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDp4ffVdZd1Wp9OXofpKry8jrSY4XnXFaQ",
  authDomain: "bombillo-shop.firebaseapp.com",
  projectId: "bombillo-shop",
  storageBucket: "bombillo-shop.firebasestorage.app",
  messagingSenderId: "510124318429",
  appId: "1:510124318429:web:0495f7e1969911a3788534"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export default db;