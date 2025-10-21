'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowLeft, MoreVertical, LogOut } from 'lucide-react';
import Link from 'next/link';

interface ConversationHeaderProps {
  scenarioTitle: string;
  onEndConversation: () => void;
}

export function ConversationHeader({ scenarioTitle, onEndConversation }: ConversationHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 md:px-6">
      <Button variant="ghost" size="icon" asChild>
        <Link href="/">
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Back to Dashboard</span>
        </Link>
      </Button>
      <h2 className="font-headline text-lg font-semibold truncate">{scenarioTitle}</h2>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5" />
            <span className="sr-only">More options</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEndConversation}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>End Conversation</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
