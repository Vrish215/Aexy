'use client';

import { getScenarios, getUser, getTierLimit } from '@/lib/data';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ScenarioCard } from '@/components/dashboard/ScenarioCard';
import { Logo } from '@/components/logo';
import { useEffect, useState, useTransition } from 'react';
import type { Scenario, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { UserCog } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [limit, setLimit] = useState(0);
  const [isPending, startTransition] = useTransition();

  const fetchUserData = (userId: string) => {
    startTransition(async () => {
      const fetchedUser = await getUser(userId);
      if (fetchedUser) {
        setUser(fetchedUser);
        setLimit(getTierLimit(fetchedUser.tier));
      }
    });
  };

  useEffect(() => {
    async function loadScenarios() {
        const fetchedScenarios = await getScenarios();
        setScenarios(fetchedScenarios);
    }
    
    loadScenarios();
    fetchUserData('1'); // Load free user by default
  }, []);

  if (!user) {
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
        <DashboardHeader user={user} limit={limit} />
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card className="bg-muted/40">
          <CardContent className="flex flex-wrap items-center justify-center gap-4 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <UserCog className="h-5 w-5" />
              <span>Test User Tier:</span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant={user.tier === 'FREE' ? 'default' : 'outline'} onClick={() => fetchUserData('1')} disabled={isPending}>Free</Button>
              <Button size="sm" variant={user.tier === 'STANDARD' ? 'default' : 'outline'} onClick={() => fetchUserData('3')} disabled={isPending}>Standard</Button>
              <Button size="sm" variant={user.tier === 'PREMIUM' ? 'default' : 'outline'} onClick={() => fetchUserData('2')} disabled={isPending}>Premium</Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center">
          <h1 className="font-headline text-2xl font-semibold md:text-3xl">Daily Practice</h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {scenarios.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} user={user} limit={limit} />
          ))}
        </div>
      </main>
    </div>
  );
}
