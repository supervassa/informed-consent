import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyBHdnL4fDK_zeFeXSzmUWgOz6R2MUN8FHs",
    authDomain: "informedconsent-71578.firebaseapp.com",
    projectId: "informedconsent-71578",
    storageBucket: "informedconsent-71578.firebasestorage.app",
    messagingSenderId: "696348762080",
    appId: "1:696348762080:web:1d2725303cf59666701585"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Inisialisasi layanan yang akan dipakai
export const db = getFirestore(app);
export const storage = getStorage(app);
