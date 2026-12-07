import { useQuery } from "@tanstack/react-query";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { FirebaseError } from "firebase/app";
import { auth, db } from "./firebase";
import { ApiError } from "./api";
import type { UserOut } from "./types";

export const ME_KEY = ["auth", "me"] as const;

let initialAuthState: Promise<User | null> | undefined;

function getInitialUser(): Promise<User | null> {
  initialAuthState ??= new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    }, (error) => {
      unsubscribe();
      initialAuthState = undefined;
      console.error("Could not restore the Firebase sign-in state.", error);
      reject(error);
    });
  });
  return initialAuthState;
}

export async function ensureUserProfile(user: User, details?: { name?: string; phone?: string | null }): Promise<UserOut> {
  const profileRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(profileRef);
  const previous = snapshot.exists() ? snapshot.data() : undefined;
  const now = new Date().toISOString();
  const profile: UserOut & { created_at: string; updated_at: string } = {
    user_id: user.uid,
    email: user.email ?? previous?.email ?? "",
    name: details?.name?.trim() || previous?.name || user.displayName || user.email?.split("@")[0] || "Shopper",
    picture: previous?.picture ?? user.photoURL,
    phone: details?.phone ?? previous?.phone ?? user.phoneNumber,
    role: previous?.role === "admin" ? "admin" : "customer",
    created_at: previous?.created_at ?? now,
    updated_at: now,
  };
  await setDoc(profileRef, profile, { merge: true });

  return {
    user_id: profile.user_id,
    email: profile.email,
    name: profile.name,
    picture: profile.picture,
    phone: profile.phone,
    role: profile.role,
  };
}

export async function loginWithEmail(email: string, password: string): Promise<UserOut> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return ensureUserProfile(credential.user);
}

export async function registerWithEmail(input: {
  name: string;
  email: string;
  password: string;
  phone: string | null;
}): Promise<UserOut> {
  const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
  await updateProfile(credential.user, { displayName: input.name.trim() });
  return ensureUserProfile(credential.user, { name: input.name, phone: input.phone });
}

export async function loginWithGoogle(): Promise<UserOut> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const credential = await signInWithPopup(auth, provider);
  return ensureUserProfile(credential.user);
}

export async function logoutFromFirebase(): Promise<void> {
  await signOut(auth);
}

async function loadCurrentProfile(): Promise<UserOut | null> {
  const user = auth.currentUser ?? await getInitialUser();
  return user ? ensureUserProfile(user) : null;
}

export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: loadCurrentProfile,
    retry: false,
    staleTime: 60_000,
  });
}

export function errorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof FirebaseError) {
    const messages: Record<string, string> = {
      "auth/email-already-in-use": "An account already uses this email. Please log in instead.",
      "auth/invalid-credential": "The email or password is incorrect.",
      "auth/invalid-email": "Enter a valid email address.",
      "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase Authentication.",
      "auth/popup-closed-by-user": "The Google sign-in window was closed before finishing.",
      "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow popups and try again.",
      "auth/unauthorized-domain": "Add this website's domain to Firebase Authentication's authorized domains.",
      "auth/user-disabled": "This account has been disabled.",
      "auth/user-not-found": "No account uses this email yet. Create an account first.",
      "auth/weak-password": "Choose a password with at least 6 characters.",
      "auth/network-request-failed": "Firebase could not be reached. Check your internet connection and try again.",
      "auth/api-key-not-valid-please-pass-a-valid-api-key": "Firebase rejected this app's API key. Copy the current Web API key from Firebase Project settings and check its Google Cloud API restrictions.",
      "permission-denied": "Firebase denied access. Publish the provided Firestore security rules, then try again.",
    };
    return messages[error.code] ?? error.message ?? fallback;
  }

  if (error instanceof ApiError) {
    const body = error.body as { detail?: unknown } | null;
    if (typeof body?.detail === "string") return body.detail;
    if (Array.isArray(body?.detail)) {
      const first = body.detail[0] as { msg?: string; loc?: string[] } | undefined;
      if (first?.msg) return `${first.loc?.slice(-1)[0] ?? "field"}: ${first.msg}`;
    }
  }

  return fallback;
}
