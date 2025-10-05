"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { AuthContextType, AuthUser } from '@/lib/types';
import { gapi } from 'gapi-script';
import { useToast } from './use-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [gapiInitialized, setGapiInitialized] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const handleGapiLoad = () => {
      gapi.load('client:auth2', initializeGapiClient);
    };
    
    const initializeGapiClient = async () => {
      try {
        if (!GOOGLE_CLIENT_ID || !GOOGLE_API_KEY) {
            console.error("Missing Google API credentials in .env.local");
            toast({ variant: 'destructive', title: 'Configuration Error', description: 'Google API credentials are not configured.' });
            return;
        }

        await gapi.client.init({
          apiKey: GOOGLE_API_KEY,
          clientId: GOOGLE_CLIENT_ID,
          discoveryDocs: DISCOVERY_DOCS,
          scope: SCOPES,
        });
        setGapiInitialized(true);
      } catch (error) {
        console.error('Error initializing GAPI client', error);
        toast({ variant: 'destructive', title: 'Initialization Error', description: 'Could not initialize Google services.' });
      }
    };
    
    handleGapiLoad();
  }, [toast]);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      if (!user && pathname.startsWith('/dashboard')) {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [router, pathname]);
  

  const signIn = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.addScope(SCOPES);
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      const tokenClient = gapi.client.getToken();
      if (tokenClient) {
          // You might need to handle token refresh logic here
      }
      router.push('/dashboard');
    } catch (error) {
      console.error("Authentication error:", error);
      toast({ variant: 'destructive', title: 'Sign-in Failed', description: 'Could not sign you in with Google.' });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      const auth2 = gapi.auth2.getAuthInstance();
      if (auth2 != null) {
        await auth2.signOut();
      }
      setUser(null);
      router.push('/login');
    } catch (error) {
      console.error("Sign out error:", error);
      toast({ variant: 'destructive', title: 'Sign-out Failed' });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, gapiInitialized, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
