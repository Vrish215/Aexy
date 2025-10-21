'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import type { ConversationSummary } from '@/lib/types';
import { PartyPopper } from 'lucide-react';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '../ui/chart';
import { useRouter } from 'next/navigation';

interface ConversationSummaryProps {
  summary: ConversationSummary;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConversationSummaryCard({ summary, isOpen, onOpenChange }: ConversationSummaryProps) {
  const router = useRouter();
  const chartData = [
    { name: 'Fluency', score: summary.summary.fluency },
    { name: 'Grammar', score: summary.summary.grammar },
    { name: 'Pronunciation', score: summary.summary.pronunciation },
    { name: 'Vocabulary', score: summary.summary.vocabulary },
  ];

  const chartConfig = {
    score: {
      label: "Score",
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig

  const handleDone = () => {
    onOpenChange(false);
    router.push('/');
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
              <PartyPopper className="h-6 w-6 text-primary" />
          </div>
          <AlertDialogTitle className="text-center font-headline text-2xl">Conversation Complete!</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Great job! Here's a summary of your performance.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="h-64 w-full pt-4">
          <ChartContainer config={chartConfig} className='h-full w-full'>
              <BarChart data={chartData} accessibilityLayer>
                 <CartesianGrid vertical={false} />
                <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickMargin={10} />
                <ChartTooltipContent />
                <Bar dataKey="score" fill="var(--color-score)" radius={4} />
              </BarChart>
          </ChartContainer>
        </div>

        <AlertDialogFooter>
          <AlertDialogAction onClick={handleDone}>
            Done
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
