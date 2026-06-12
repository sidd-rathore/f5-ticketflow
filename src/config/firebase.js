// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyBZevJujBYPTN1Ohov1W7oZVNrEYerF2_8",
  authDomain: "f5-ticketflow.firebaseapp.com",
  projectId: "f5-ticketflow",
  storageBucket: "f5-ticketflow.firebasestorage.app",
  messagingSenderId: "20766680725",
  appId: "1:20766680725:web:027d17c480a86d05f35d9c",
  measurementId: "G-4HX9DSBQ3L"
};

const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);