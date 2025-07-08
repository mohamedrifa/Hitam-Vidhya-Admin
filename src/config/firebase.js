// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_KEY,
    authDomain: "hitam-vidhya.firebaseapp.com",
    databaseURL: "https://hitam-vidhya-default-rtdb.firebaseio.com",
    projectId: "hitam-vidhya",
    storageBucket: "hitam-vidhya.firebasestorage.app",
    messagingSenderId: "874555013886",
    appId: "1:874555013886:web:3124aaff519b8bb24203af",
    measurementId: "G-GS2ZFH78JQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);


const auth = getAuth(app)

export { app, auth }