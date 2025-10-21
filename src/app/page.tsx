'use client';

import { useAuth } from '@/firebase';
import { Logo } from '@/components/logo';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, UserCredential } from 'firebase/auth';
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

  const handleAuthSuccess = async (userCredential: UserCredential) => {
    if (!firestore) return;
    const loggedInUser = userCredential.user;
    const userRef = doc(firestore, 'users', loggedInUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      // Determine tier based on email used for sign-up
      let tier: Tier = 'FREE';
      if (email.toLowerCase() === 'premium@test.com') {
        tier = 'PREMIUM';
      } else if (email.toLowerCase() === 'standard@test.com') {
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
    const lowerCaseEmail = email.toLowerCase();

    try {
      const userCredential = await signInWithEmailAndPassword(auth, lowerCaseEmail, password);
      await handleAuthSuccess(userCredential);
    } catch (e: any) {
      if (e.code === 'auth/user-not-found') {
        // If user does not exist, create a new account
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, lowerCaseEmail, password);
          await handleAuthSuccess(userCredential);
        } catch (e2: any) {
           setError(`An unexpected error occurred during sign-up: ${e2.message}`);
        }
      } else if (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') {
          setError('Invalid email or password. Please try again.');
      }
      else {
          setError(`An unexpected error occurred: ${e.message}`);
      }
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
            <h3 className="text-2xl font-semibold leading-none tracking-tight text-center">Welcome</h3>
            <p className="text-sm text-muted-foreground text-center">Sign in or create a test account</p>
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
              {isSigningIn ? 'Signing In...' : 'Sign In / Sign Up'}
            </Button>
          </div>
        </div>
        <div className="mt-4 rounded-lg border bg-card p-4 text-sm text-card-foreground">
            <h4 className="font-semibold mb-2">Use password <span className="font-mono text-primary">"password"</span> for any account.</h4>
            <p className="text-xs text-muted-foreground mb-2">If the account doesn't exist, it will be created for you.</p>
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
