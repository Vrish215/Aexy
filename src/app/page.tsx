'use client';

import { getScenarios, getTierLimit } from '@/lib/data';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ScenarioCard } from '@/components/dashboard/ScenarioCard';
import { Logo } from '@/components/logo';
import { useEffect, useState } from 'react';
import type { Scenario, User, Conversation, Tier } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { collection, query, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ConversationHistoryCard } from '@/components/dashboard/ConversationHistoryCard';
import { Separator } from '@/components/ui/separator';

export default function DashboardPage() {
  const { user: authUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [usageLimit, setUsageLimit] = useState(0);

  const conversationsQuery = useMemoFirebase(() => {
    if (!firestore || !authUser?.uid) return null;
    return query(
      collection(firestore, 'users', authUser.uid, 'conversations'),
      orderBy('startedAt', 'desc'),
      limit(5)
    );
  }, [firestore, authUser?.uid]);

  const { data: conversations, isLoading: conversationsLoading } = useCollection<Conversation>(conversationsQuery);
  
  useEffect(() => {
    if (!isUserLoading && !authUser) {
      router.push('/login');
    }
  }, [authUser, isUserLoading, router]);

  useEffect(() => {
    async function loadData() {
      if (authUser && firestore) {
        const userRef = doc(firestore, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        
        let fetchedUser: User;
        if (userSnap.exists()) {
          fetchedUser = userSnap.data() as User;
        } else {
          // Determine tier based on email for new users
          let tier: Tier = 'FREE';
          if (authUser.email?.toLowerCase() === 'premium@test.com') {
            tier = 'PREMIUM';
          } else if (authUser.email?.toLowerCase() === 'standard@test.com') {
            tier = 'STANDARD';
          }

          // Create a default user profile if it doesn't exist
          fetchedUser = {
            id: authUser.uid,
            email: authUser.email,
            tier: tier,
            conversationsToday: 0,
            streak: 0,
            level: 'Beginner',
            avatar: PlaceHolderImages.find(img => img.id === 'user-avatar')?.imageUrl || '',
          };
          await setDoc(userRef, fetchedUser);
        }
        setUser(fetchedUser);
        setUsageLimit(getTierLimit(fetchedUser.tier));
      }

      const fetchedScenarios = await getScenarios();
      setScenarios(fetchedScenarios);
    }
    
    if (authUser && firestore) {
      loadData();
    }
  }, [authUser, firestore]);

  if (isUserLoading || !user) {
    return (
        <div className="flex min-h-screen w-full flex-col">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
                <Logo />
                <div className="ml-auto flex items-center gap-4">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-8" />
                </div>
            </header>
            <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                <div className="flex items-center">
                    <Skeleton className="h-8 w-48" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-80 w-full" />)}
                </div>
            </main>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <Logo />
        <DashboardHeader user={user} limit={usageLimit} />
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center">
          <h1 className="font-headline text-2xl font-semibold md:text-3xl">Daily Practice</h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {scenarios.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} user={user} limit={usageLimit} />
          ))}
        </div>

        {conversations && conversations.length > 0 && (
          <>
            <Separator className="my-4" />
            <div className="flex items-center">
              <h1 className="font-headline text-2xl font-semibold md:text-3xl">Recent Conversations</h1>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {conversations.map((convo) => (
                <ConversationHistoryCard key={convo.id} conversation={convo} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
