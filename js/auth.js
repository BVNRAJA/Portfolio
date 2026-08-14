// Firebase Authentication Helper Functions
import { auth, isFirebaseConfigured } from './firebase-config.js';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// Login function using Firebase Authentication
export async function loginAdmin(email, password) {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase credentials are not configured yet. Please update js/firebase-config.js with your project details.");
  }
  
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    let friendlyMessage = "Failed to log in. Please check your credentials.";
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
      friendlyMessage = "Invalid email address or password.";
    } else if (error.code === 'auth/too-many-requests') {
      friendlyMessage = "Access temporarily disabled due to too many failed attempts. Try again later.";
    } else if (error.message) {
      friendlyMessage = error.message;
    }
    throw new Error(friendlyMessage);
  }
}

// Logout function
export async function logoutAdmin() {
  if (!auth) return;
  try {
    await signOut(auth);
    window.location.href = "login.html";
  } catch (error) {
    console.error("Logout Error:", error);
    alert("Error logging out. Please try again.");
  }
}

// Route Guard for Admin Panel
export function requireAdminAuth(onSuccess) {
  if (!isFirebaseConfigured()) {
    console.warn("Firebase not configured. Admin access restricted.");
    window.location.href = "login.html?error=unconfigured";
    return;
  }

  onAuthStateChanged(auth, (user) => {
    if (user) {
      if (typeof onSuccess === 'function') onSuccess(user);
    } else {
      window.location.href = "login.html";
    }
  });
}

// Route Guard for Login Page (Redirect to admin if already authenticated)
export function redirectIfAuthenticated() {
  if (!isFirebaseConfigured() || !auth) return;
  
  onAuthStateChanged(auth, (user) => {
    if (user) {
      window.location.href = "admin.html";
    }
  });
}
