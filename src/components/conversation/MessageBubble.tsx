import { Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { Bot, CheckCircle, User, XCircle } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const timestamp = format(parseISO(message.timestamp), 'h:mm a');

  const FeedbackSection = ({ title, score, issues }: { title: string, score: number, issues: string[] }) => {
    const hasIssues = issues.length > 0;
    return (
      <div className="mt-2 text-sm">
        <div className="flex items-center gap-2 font-semibold">
          {hasIssues ? <XCircle className="h-4 w-4 text-destructive" /> : <CheckCircle className="h-4 w-4 text-green-500" />}
          <span>{title}: {score}/100</span>
        </div>
        {hasIssues && (
          <ul className="list-disc pl-5 mt-1 text-muted-foreground">
            {issues.map((issue, index) => (
              <li key={index}>{issue}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex items-end gap-3', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.avatar} alt="AI Avatar" />
          <AvatarFallback><Bot /></AvatarFallback>
        </Avatar>
      )}
      <div className={cn('max-w-md rounded-lg p-3', isUser ? 'bg-primary text-primary-foreground' : 'bg-card border')}>
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
        {!isUser && message.feedback && (
          <Accordion type="single" collapsible className="w-full mt-2 -mb-2">
            <AccordionItem value="item-1" className="border-b-0">
              <AccordionTrigger className="py-2 text-xs hover:no-underline [&[data-state=open]>svg]:text-accent-foreground text-foreground/70 hover:text-foreground">
                View Feedback
              </AccordionTrigger>
              <AccordionContent className="pt-2">
                <div className="space-y-2 border-t pt-3">
                  <FeedbackSection title="Grammar" score={message.feedback.grammar.score} issues={message.feedback.grammar.issues} />
                  <FeedbackSection title="Pronunciation" score={message.feedback.pronunciation.score} issues={message.feedback.pronunciation.issues} />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
        <p className={cn('mt-2 text-xs', isUser ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
          {timestamp}
        </p>
      </div>
      {isUser && (
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.avatar} alt="User Avatar" />
          <AvatarFallback><User /></AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
