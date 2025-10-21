'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Clock, Lock, Zap } from 'lucide-react';
import type { Scenario, Tier, User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { UpgradeModal } from './UpgradeModal';
import { useState } from 'react';

const tierRanks: Record<Tier, number> = {
  'FREE': 0,
  'STANDARD': 1,
  'PREMIUM': 2,
};

interface ScenarioCardProps {
  scenario: Scenario;
  user: User;
  limit: number;
  conversationsToday: number;
}

export function ScenarioCard({ scenario, user, limit, conversationsToday }: ScenarioCardProps) {
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  
  const userTierRank = tierRanks[user.tier];
  const requiredTierRank = scenario.requiredTier ? tierRanks[scenario.requiredTier] : 0;
  
  const isTierLocked = userTierRank < requiredTierRank;
  const isUsageLocked = conversationsToday >= limit;
  const isLocked = isTierLocked || isUsageLocked;

  const handleStartClick = (e: React.MouseEvent) => {
    if (isTierLocked) {
      e.preventDefault();
      setIsUpgradeModalOpen(true);
    }
  };

  const getLockMessage = () => {
    if (isUsageLocked && !isTierLocked) {
      return 'Limit Reached';
    }
    if (isTierLocked) {
      return `Requires ${scenario.requiredTier}`;
    }
    return 'Start Conversation';
  };

  return (
    <>
      <Card className="flex h-full flex-col overflow-hidden transition-all hover:shadow-lg">
        <div className="relative h-40 w-full">
          <Image
            src={scenario.image.src}
            alt={scenario.title}
            fill
            className="object-cover"
            data-ai-hint={scenario.image.hint}
          />
          {isTierLocked && (
             <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="gap-2 text-lg">
                <Lock className="h-4 w-4"/> {scenario.requiredTier}
              </Badge>
            </div>
          )}
        </div>
        <CardHeader>
          <CardTitle className="font-headline text-xl">{scenario.title}</CardTitle>
          <CardDescription>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
              <div className="flex items-center gap-1">
                <Zap className="h-4 w-4" />
                <span>{scenario.difficulty}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{scenario.duration}</span>
              </div>
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {scenario.initialPrompt}
          </p>
        </CardContent>
        <CardFooter>
          <Button
            asChild={!isLocked}
            className="w-full"
            disabled={isUsageLocked && !isTierLocked}
            onClick={handleStartClick}
            aria-disabled={isLocked}
          >
            {isLocked ? (
               <>
                <Lock className="mr-2 h-4 w-4" />
                <span>{getLockMessage()}</span>
               </>
            ) : (
              <Link href={`/conversation/${scenario.id}`}>
                Start Conversation
              </Link>
            )}
          </Button>
        </CardFooter>
      </Card>
      {isTierLocked && <UpgradeModal isOpen={isUpgradeModalOpen} onOpenChange={setIsUpgradeModalOpen} />}
    </>
  );
}
