'use client';

import { useAuth } from '@/firebase';
import { Logo } from '@/components/logo';
import { GoogleAuthProvider } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { Tier, User } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleAuthSuccess = async (userCredential: any) => {
    if (!firestore) return;
    const loggedInUser = userCredential.user;
    const userRef = doc(firestore, 'users', loggedInUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      let tier: Tier = 'FREE';
      if (loggedInUser.email?.toLowerCase() === 'premium@test.com') {
        tier = 'PREMIUM';
      } else if (loggedInUser.email?.toLowerCase() === 'standard@test.com') {
        tier = 'STANDARD';
      }
      
      const newUser: User = {
        id: loggedInUser.uid,
        email: loggedInUser.email,
        tier: tier,
        conversationsToday: 0,
        streak: 0,
        level: 'Beginner',
        avatar: PlaceHolderImages.find(img => img.id === 'user-avatar')?.imageUrl || '',
      };
      await setDoc(userRef, newUser);
    }
    router.push('/dashboard');
  }

  const handleSignIn = async () => {
    if (!auth) return;
    setIsSigningIn(true);
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await handleAuthSuccess(userCredential);
    } catch (e: any) {
      if (e.code === 'auth/user-not-found') {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          await handleAuthSuccess(userCredential);
        } catch (e2: any) {
          setError(e2.message);
        }
      } else {
          setError(e.message);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setIsSigningIn(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      await handleAuthSuccess(userCredential);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsSigningIn(false);
    }
  };

  if (isUserLoading || user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="text-2xl font-semibold leading-none tracking-tight text-center">Welcome Back</h3>
            <p className="text-sm text-muted-foreground text-center">Sign in or create an account to continue</p>
          </div>
          <div className="p-6 pt-0 space-y-4">
             <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSigningIn} />
             </div>
             <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSigningIn} />
             </div>
             {error && <p className="text-sm text-destructive">{error}</p>}
            <Button onClick={handleSignIn} className="w-full" disabled={isSigningIn}>
              {isSigningIn ? 'Signing In...' : 'Sign In with Email'}
            </Button>
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                    </span>
                </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSigningIn}>
                Google
            </Button>
          </div>
        </div>
        <div className="mt-4 rounded-lg border bg-card p-4 text-sm text-card-foreground">
            <h4 className="font-semibold mb-2">Test Accounts (any password):</h4>
            <ul className="list-disc pl-5 text-muted-foreground space-y-1">
                <li><span className="font-medium text-foreground">Free Tier:</span> user@test.com</li>
                <li><span className="font-medium text-foreground">Standard Tier:</span> standard@test.com</li>
                <li><span className="font-medium text-foreground">Premium Tier:</span> premium@test.com</li>
            </ul>
        </div>
      </div>
    </div>
  );
}
