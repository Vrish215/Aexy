'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Conversation } from "@/lib/types";
import { format, formatDistanceToNow } from 'date-fns';
import { Button } from "../ui/button";
import Link from "next/link";
import { MessageSquare } from "lucide-react";

interface ConversationHistoryCardProps {
    conversation: Conversation;
}

export function ConversationHistoryCard({ conversation }: ConversationHistoryCardProps) {
    const lastActivity = conversation.lastMessage?.timestamp
    ? formatDistanceToNow(
        typeof conversation.lastMessage.timestamp === 'string'
          ? new Date(conversation.lastMessage.timestamp)
          : conversation.lastMessage.timestamp.toDate(),
        { addSuffix: true }
      )
    : 'No activity yet';
    
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline text-xl">{conversation.scenarioTitle}</CardTitle>
                <CardDescription>{lastActivity}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-2">
                    <span className="font-medium text-foreground">{conversation.lastMessage.role === 'user' ? 'You' : 'AI'}:</span>{' '}
                    {conversation.lastMessage.content}
                </p>
            </CardContent>
            <CardFooter>
                 <Button asChild className="w-full" variant="secondary">
                    <Link href={`/conversation/${conversation.scenarioId}?continue=${conversation.id}`}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Continue Conversation
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
