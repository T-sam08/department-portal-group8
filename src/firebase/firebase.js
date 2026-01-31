import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase configuration for Department Portal
const firebaseConfig = {
   apiKey: "AIzaSyCVbr6ONgPCgmZt0MmJ3hgH4G1_6Jv2GUE",
  authDomain: "department-portal-8c269.firebaseapp.com",
  projectId: "department-portal-8c269",
  storageBucket: "department-portal-8c269.firebasestorage.app",
  messagingSenderId: "121296782272",
  appId: "1:121296782272:web:e7a9a424a382a0cf93fe25"
};

// Initialize Firebase instance
const app = initializeApp(firebaseConfig);

// Initialize and export Authentication and Firestore services
export const auth = getAuth(app);
export const db = getFirestore(app);