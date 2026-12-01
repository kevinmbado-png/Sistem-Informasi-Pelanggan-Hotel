import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAwz80-bZmCG2D-SDNF5u3Ykc_jmBo6ELY",
  authDomain: "pelangganhotel.firebaseapp.com",
  projectId: "pelangganhotel",
  storageBucket: "pelangganhotel.firebasestorage.app",
  messagingSenderId: "1059873532720",
  appId: "1:1059873532720:web:904371dd4bafa373f7b6f5"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);