"use client";

import React, { createContext, useState, useEffect, type ReactNode } from 'react';
import { getAuth, onAuthStateChanged, signInAnonymously, type Auth, type User } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { Skeleton } from '../ui/skeleton';
import { app, auth, db } from '@/lib/firebase';
import { getUserProfile, type UserProfile } from '@/lib/auth';

interface FirebaseContextType {
  auth: Auth;
  db: Firestore;
  user: User | null;
  userId: string | null;
  userProfile: UserProfile | null;
  isAuthReady: boolean;
  isAuthenticated: boolean;
  isAnonymous: boolean;
}

export const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setUserId(firebaseUser.uid);

        // Fetch user profile from Firestore if authenticated (not anonymous)
        if (!firebaseUser.isAnonymous) {
          const profile = await getUserProfile(firebaseUser.uid);
          setUserProfile(profile);
        } else {
          setUserProfile(null);
        }
      } else {
        // Auto sign-in anonymously if no user
        try {
          await signInAnonymously(auth);
        } catch (error) {
          console.error("Anonymous sign-in failed:", error);
        }
      }
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  if (!isAuthReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="w-full max-w-md space-y-4 p-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
          <div className="flex gap-4">
            <Skeleton className="h-32 w-1/2" />
            <Skeleton className="h-32 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  const value = {
    auth,
    db,
    user,
    userId,
    userProfile,
    isAuthReady,
    isAuthenticated: user !== null && !user.isAnonymous,
    isAnonymous: user?.isAnonymous ?? false,
  };

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}
