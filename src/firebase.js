import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyD7H0_cwJyDEEuXzPNUqFP4UJs6J4t274A",
    authDomain: "crypto-dev-511b6.firebaseapp.com",
    projectId: "crypto-dev-511b6",
    storageBucket: "crypto-dev-511b6.firebasestorage.app",
    messagingSenderId: "997202430585",
    appId: "1:997202430585:web:b5ce7819e979dd4d29e2a8"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Inisialisasi layanan yang akan dipakai
export const db = getFirestore(app);
export const storage = getStorage(app);
