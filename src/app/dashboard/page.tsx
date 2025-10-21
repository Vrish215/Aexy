'use client';

import { getScenarios, getTierLimit } from '@/lib/data';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ScenarioCard } from '@/components/dashboard/ScenarioCard';
import { Logo } from '@/components/logo';
import { useEffect, useState } from 'react';
import type { Scenario, User, DailyUsage } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user: authUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [usageLimit, setUsageLimit] = useState(0);
  const [conversationsToday, setConversationsToday] = useState(0);
  
  // Fetch today's usage
  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyUsageDocRef = useMemoFirebase(() => {
      if (!firestore || !authUser?.uid) return null;
      return doc(firestore, 'users', authUser.uid, 'daily_usage', today);
  }, [firestore, authUser?.uid, today]);
  const { data: dailyUsage, isLoading: dailyUsageLoading } = useDoc<DailyUsage>(dailyUsageDocRef);

  useEffect(() => {
    if (!isUserLoading && !authUser) {
      router.push('/');
    }
  }, [authUser, isUserLoading, router]);

  useEffect(() => {
    async function loadUserData() {
      if (authUser && firestore) {
        const userRef = doc(firestore, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const fetchedUser = userSnap.data() as User;
          setUser(fetchedUser);
          setUsageLimit(getTierLimit(fetchedUser.tier));
        } else {
          // This case might happen if the user doc isn't created yet
          // Or if there's a race condition.
          // For now, we can wait for it to be created.
          // A more robust solution could involve a retry mechanism.
        }
      }
    }
    
    if (authUser && firestore) {
      loadUserData();
    }
  }, [authUser, firestore, router]);
  
  useEffect(() => {
      const fetchedScenarios = getScenarios();
      fetchedScenarios.then(setScenarios);
  }, []);

  useEffect(() => {
      if (dailyUsage) {
          setConversationsToday(dailyUsage.conversationsCount);
      } else {
          setConversationsToday(0);
      }
  }, [dailyUsage]);
  
  const isLoading = isUserLoading || !user || dailyUsageLoading;

  if (isLoading) {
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
        <DashboardHeader user={user} limit={usageLimit} conversationsToday={conversationsToday} />
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center">
          <h1 className="font-headline text-2xl font-semibold md:text-3xl">Daily Practice</h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {scenarios.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} user={user} limit={usageLimit} conversationsToday={conversationsToday} />
          ))}
        </div>
      </main>
    </div>
  );
}
