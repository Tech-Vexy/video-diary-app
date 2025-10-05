
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, appInitialized } from '@/lib/firebase';
import type { AuthContextType, AuthUser } from '@/lib/types';
import { useToast } from './use-toast';
import Script from 'next/script';

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [gapiInitialized, setGapiInitialized] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  
  const initializeGapiClient = useCallback(async () => {
    if (gapiInitialized || !window.gapi || !appInitialized) return;
    try {
        if (!GOOGLE_CLIENT_ID || !GOOGLE_API_KEY) {
            console.error("Missing Google API credentials in .env.local");
            toast({ variant: 'destructive', title: 'Configuration Error', description: 'Google API credentials are not configured.' });
            return;
        }

        await new Promise<void>((resolve, reject) => {
            window.gapi.load('client:auth2', {
              callback: resolve,
              onerror: () => reject(new Error('Failed to load GAPI client.')),
              timeout: 5000, 
              ontimeout: () => reject(new Error('GAPI client load timed out.')),
            });
        });

        await window.gapi.client.init({
          apiKey: GOOGLE_API_KEY,
          clientId: GOOGLE_CLIENT_ID,
          discoveryDocs: DISCOVERY_DOCS,
          scope: SCOPES,
        });
        
        setGapiInitialized(true);

    } catch (error: any) {
      console.error('Error initializing GAPI client', error.message || error);
      toast({ variant: 'destructive', title: 'Initialization Error', description: 'Could not initialize Google services.' });
    }
  }, [toast, gapiInitialized]);

  useEffect(() => {
    if (scriptLoaded && appInitialized) {
      initializeGapiClient();
    }
  }, [scriptLoaded, initializeGapiClient]);
  
  useEffect(() => {
    if (!appInitialized) {
      setLoading(false);
      if (pathname.startsWith('/dashboard')) {
        router.push('/login');
      }
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (!gapiInitialized) {
          await initializeGapiClient();
        }
        setUser(firebaseUser);
      } else {
        setUser(null);
      }
      setLoading(false);
      if (!firebaseUser && pathname.startsWith('/dashboard')) {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [router, pathname, gapiInitialized, initializeGapiClient]);
  

  const signIn = async () => {
    if (!appInitialized) {
        toast({ variant: 'destructive', title: 'Configuration Error', description: 'Firebase is not configured. Please add credentials to .env.local.' });
        return;
    }
    if (!gapiInitialized) {
        toast({ variant: 'destructive', title: 'Google Services not ready', description: 'Please wait a moment and try again.' });
        return;
    }

    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.addScope(SCOPES);
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: SCOPES,
        callback: '', 
      });
      tokenClient.requestAccessToken({ prompt: '' });

      router.push('/dashboard');
    } catch (error) {
      console.error("Authentication error:", error);
      toast({ variant: 'destructive', title: 'Sign-in Failed', description: 'Could not sign you in with Google.' });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    if (!appInitialized) return;
    try {
      await firebaseSignOut(auth);
      if (window.gapi && window.gapi.auth2) {
        const auth2 = window.gapi.auth2.getAuthInstance();
        if (auth2 != null) {
          await auth2.signOut();
        }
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
      <Script src="https://apis.google.com/js/api.js" onLoad={() => setScriptLoaded(true)} async defer />
      <Script src="https://accounts.google.com/gsi/client" async defer />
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
