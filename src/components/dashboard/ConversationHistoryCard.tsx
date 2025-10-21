'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Conversation } from "@/lib/types";
import { formatDistanceToNow } from 'date-fns';
import { Button } from "../ui/button";
import { BarChart3 } from "lucide-react";

interface ConversationHistoryCardProps {
    conversation: Conversation;
    onViewSummary: (conversation: Conversation) => void;
}

export function ConversationHistoryCard({ conversation, onViewSummary }: ConversationHistoryCardProps) {
    const activityDate = conversation.endedAt || conversation.startedAt;
    
    const lastActivity = formatDistanceToNow(
        typeof activityDate === 'string'
          ? new Date(activityDate)
          : activityDate.toDate(),
        { addSuffix: true }
    );
    
    const isEnded = conversation.status === 'ended' && conversation.summary;
    
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline text-xl">{conversation.scenarioTitle}</CardTitle>
                <CardDescription>{lastActivity}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                {isEnded ? (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                        {conversation.summary?.overallSummary}
                    </p>
                ) : (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                        <span className="font-medium text-foreground">{conversation.lastMessage.role === 'user' ? 'You' : 'AI'}:</span>{' '}
                        {conversation.lastMessage.content}
                    </p>
                )}
            </CardContent>
            <CardFooter>
                 <Button 
                    onClick={() => onViewSummary(conversation)} 
                    className="w-full" 
                    variant="secondary"
                    disabled={!isEnded}
                >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    {isEnded ? 'View Summary' : 'In Progress...'}
                </Button>
            </CardFooter>
        </Card>
    );
}
