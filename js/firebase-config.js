// Firebase Configuration & Initialization (Modular SDK v10)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// Placeholders - User must replace these values with their Firebase Project Config
export const firebaseConfig = {
  apiKey: "AIzaSyBQw8GRjE1V47IczvZ8EeqUPi8DjYZmumA",
  authDomain: "raja-portfolio-d2f14.firebaseapp.com",
  databaseURL: "https://raja-portfolio-d2f14-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "raja-portfolio-d2f14",
  storageBucket: "raja-portfolio-d2f14.firebasestorage.app",
  messagingSenderId: "79874833335",
  appId: "1:79874833335:web:1bc072024272acfe750632",
  measurementId: "G-CSZ8D6CJ6V"
};

// Check if Firebase credentials have been configured
export const isFirebaseConfigured = () => {
  return firebaseConfig.apiKey !== "YOUR_API_KEY" && 
         firebaseConfig.databaseURL !== "YOUR_DATABASE_URL";
};

let app, auth, db;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getDatabase(app);
} catch (error) {
  console.warn("Firebase Initialization warning:", error.message);
}

export { app, auth, db };
