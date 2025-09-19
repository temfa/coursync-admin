// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAd87HTrAbdUUgci5yErGNjG0A__DQZ2Ec",
  authDomain: "coursync-6a58d.firebaseapp.com",
  projectId: "coursync-6a58d",
  storageBucket: "coursync-6a58d.firebasestorage.app",
  messagingSenderId: "738519808048",
  appId: "1:738519808048:web:8c62807880c47ec97bd5f5",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
// export const storage = getStorage(app);

export default app;
