"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLogo from '@/components/app-logo';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20c0-1.341-0.138-2.65-0.389-3.917z" />
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
    <path fill="#1976D2" d="M43.611,20.083H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C44.372,35.988,48,30.455,48,24C48,22.659,47.862,21.34,47.611,20.083z" />
  </svg>
);

export default function LoginPage() {
  const { user, loading, gapiInitialized, signIn } = useAuth();
  const router = useRouter();
  const firebaseNotConfigured = !process.env.NEXT_PUBLIC_FIREBASE_API_KEY || !process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleSignIn = async () => {
    if (firebaseNotConfigured) return;
    try {
      await signIn();
    } catch (error) {
      console.error("Sign in failed", error);
    }
  };

  const isSigningIn = loading || (user && !gapiInitialized);


  return (
    <div className="flex items-center justify-center min-h-screen bg-secondary">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AppLogo />
          </div>
          <CardTitle className="text-2xl">Welcome to Video Diary Pro</CardTitle>
          <CardDescription>Sign in to continue to your diary</CardDescription>
        </CardHeader>
        <CardContent>
          {firebaseNotConfigured ? (
            <Alert variant="destructive">
              <AlertTitle>Configuration Error</AlertTitle>
              <AlertDescription>
                Firebase or Google Client ID is not configured. Please add the necessary credentials to your <code>.env.local</code> file.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <Button 
                onClick={handleSignIn} 
                className="w-full" 
                disabled={isSigningIn || !gapiInitialized}
              >
                {isSigningIn ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <GoogleIcon className="mr-2 h-5 w-5" />
                )}
                {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
              </Button>
              {!gapiInitialized && !isSigningIn && (
                <div className="text-center text-sm text-muted-foreground mt-4 flex items-center justify-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Initializing...</span>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
