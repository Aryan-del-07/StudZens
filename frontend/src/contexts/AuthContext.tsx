/**
 * AuthContext.tsx — Authentication Context with Firebase Auth & Firestore User Profiles
 */

/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin' | 'moderator';
  avatar?: string;
  profile?: {
    target_stream?: string;
    target_year?: number;
    city?: string;
    state?: string;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  loginWithApi: (email: string, password: string) => Promise<AuthUser>;
  googleLoginWithApi: () => Promise<AuthUser>;
  registerWithApi: (email: string, name: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapFirebaseAuthError(err: any): Error {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return new Error('Invalid email or password. Please check your credentials.');
    case 'auth/email-already-in-use':
      return new Error('An account with this email already exists.');
    case 'auth/weak-password':
      return new Error('Password should be at least 6 characters.');
    case 'auth/invalid-email':
      return new Error('Please enter a valid email address.');
    case 'auth/popup-closed-by-user':
      return new Error('Google sign-in was cancelled.');
    case 'auth/unauthorized-domain':
      return new Error('This domain is not authorized in Firebase Authentication settings.');
    default:
      return new Error(err?.message || 'Authentication failed. Please try again.');
  }
}

async function ensureUserDoc(fbUser: FirebaseUser, fallbackName?: string): Promise<AuthUser> {
  const name = fbUser.displayName || fallbackName || 'Student';
  const email = (fbUser.email || '').toLowerCase();
  const defaultProfile = {
    target_stream: '',
    target_year: 2026,
    city: '',
    state: '',
  };

  try {
    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        id: fbUser.uid,
        name: data.name || name,
        email: data.email || email,
        role: data.role === 'ADMIN' || data.role === 'admin' ? 'admin' : 'student',
        avatar: fbUser.photoURL || undefined,
        profile: data.profile || {},
      };
    }

    await setDoc(userRef, {
      email,
      name,
      role: 'STUDENT',
      profile: defaultProfile,
      created_at: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore user profile sync skipped:', err);
  }

  return {
    id: fbUser.uid,
    name,
    email,
    role: 'student',
    avatar: fbUser.photoURL || undefined,
    profile: defaultProfile,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => {
    return localStorage.getItem('stuzen_onboarding_done') === 'true';
  });

  const refreshUser = async () => {
    const current = auth.currentUser;
    if (!current) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const authUser = await ensureUserDoc(current);
      setUser(authUser);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      try {
        const authUser = await ensureUserDoc(fbUser);
        setUser(authUser);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const loginWithApi = async (email: string, password: string): Promise<AuthUser> => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const authUser = await ensureUserDoc(cred.user);
      setUser(authUser);
      return authUser;
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  };

  const googleLoginWithApi = async (): Promise<AuthUser> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const authUser = await ensureUserDoc(cred.user);
      setUser(authUser);
      return authUser;
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  };

  const registerWithApi = async (email: string, name: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      const authUser = await ensureUserDoc(cred.user, name.trim());
      setUser(authUser);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const completeOnboarding = () => {
    localStorage.setItem('stuzen_onboarding_done', 'true');
    setOnboardingDone(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        hasCompletedOnboarding: onboardingDone,
        loginWithApi,
        googleLoginWithApi,
        registerWithApi,
        logout,
        completeOnboarding,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
