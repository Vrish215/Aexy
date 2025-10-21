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
import type { ConversationSummary } from '@/lib/types';
import { PartyPopper, Zap, MessageCircle, Mic, BookOpen, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';

interface ConversationSummaryProps {
  summary: ConversationSummary;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const PerformanceCard = ({ title, icon: Icon, score, suggestions }: { title: string, icon: React.ElementType, score: number, suggestions: string[] }) => (
    <div>
        <div className="flex items-center justify-between">
            <div className='flex items-center gap-2'>
                <Icon className="h-5 w-5 text-primary" />
                <h4 className="font-semibold">{title}</h4>
            </div>
            <Badge variant="secondary">{score}/100</Badge>
        </div>
        {suggestions.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground space-y-1">
                {suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                ))}
            </ul>
        )}
    </div>
);


export function ConversationSummaryCard({ summary, isOpen, onOpenChange }: ConversationSummaryProps) {
  const router = useRouter();

  const handleDone = () => {
    onOpenChange(false);
    router.push('/dashboard');
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl">
        <AlertDialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
              <PartyPopper className="h-6 w-6 text-primary" />
          </div>
          <AlertDialogTitle className="text-center font-headline text-2xl">Conversation Complete!</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Great job! Here's a summary of your performance.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 pt-4">
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Star className="h-5 w-5" />
                        Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">{summary.overallSummary}</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        Performance & Suggestions
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <PerformanceCard title="Fluency" icon={MessageCircle} score={summary.performance.fluency.score} suggestions={summary.performance.fluency.suggestions} />
                    <Separator />
                    <PerformanceCard title="Grammar" icon={BookOpen} score={summary.performance.grammar.score} suggestions={summary.performance.grammar.suggestions} />
                     <Separator />
                    <PerformanceCard title="Pronunciation" icon={Mic} score={summary.performance.pronunciation.score} suggestions={summary.performance.pronunciation.suggestions} />
                     <Separator />
                    <PerformanceCard title="Vocabulary" icon={BookOpen} score={summary.performance.vocabulary.score} suggestions={summary.performance.vocabulary.suggestions} />
                </CardContent>
            </Card>
        </div>
        
        <AlertDialogFooter className="mt-4">
          <AlertDialogAction onClick={handleDone} className="w-full sm:w-auto">
            Done
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
