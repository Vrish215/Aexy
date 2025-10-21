'use client';

import { provideRealTimeFeedback } from '@/ai/flows/provide-real-time-feedback';
import { summarizeConversation } from '@/ai/flows/summarize-conversation';
import { ConversationHeader } from '@/components/conversation/ConversationHeader';
import { ChatInput } from '@/components/conversation/ChatInput';
import { MessageBubble } from '@/components/conversation/MessageBubble';
import { TypingIndicator } from '@/components/conversation/TypingIndicator';
import { getScenarioById, getUser } from '@/lib/data';
import type { Message, Scenario, User, ConversationSummary } from '@/lib/types';
import { useEffect, useRef, useState, useTransition, use } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ConversationSummaryCard } from '@/components/conversation/ConversationSummary';
import { Skeleton } from '@/components/ui/skeleton';

// NOTE: This is a hack to get around the fact that the user is not really logged in
// In a real app, you would get the user from a session or context
const MOCK_USER_ID_FOR_CONVERSATION = '1';


export default function ConversationPage({ params }: { params: { scenarioId: string } }) {
  const { scenarioId: scenarioIdParam } = params;
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [summary, setSummary] = useState<ConversationSummary | null>(null);
  const [isPending, startTransition] = useTransition();

  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const aiAvatar = PlaceHolderImages.find(img => img.id === 'ai-avatar')?.imageUrl || '';

  useEffect(() => {
    const scenarioId = parseInt(scenarioIdParam, 10);
    if (isNaN(scenarioId)) {
      // Handle invalid ID
      return;
    }
    
    async function loadInitialData() {
      const [fetchedScenario, fetchedUser] = await Promise.all([
        getScenarioById(scenarioId),
        getUser(MOCK_USER_ID_FOR_CONVERSATION) 
      ]);
      
      if (fetchedScenario && fetchedUser) {
        setScenario(fetchedScenario);
        setUser(fetchedUser);
        const initialMessage: Message = {
          id: `ai-init-${Date.now()}`,
          role: 'ai',
          content: fetchedScenario.initialPrompt,
          timestamp: new Date().toISOString(),
          avatar: aiAvatar,
        };
        setMessages([initialMessage]);
      }
    }

    loadInitialData();
  }, [scenarioIdParam, aiAvatar]);
  
  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiTyping]);

  const handleSendMessage = (content: string) => {
    if (!user) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      avatar: user.avatar,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsAiTyping(true);

    startTransition(async () => {
      try {
        const conversationHistory = [...messages, userMessage]
          .map(m => `${m.role}: ${m.content}`)
          .join('\n');

        // Simulate network delay for a better UX
        await new Promise(resolve => setTimeout(resolve, 1500));

        const feedback = await provideRealTimeFeedback({
          message: content,
          conversationHistory,
        });

        const aiMessage: Message = {
          id: `ai-${Date.now()}`,
          role: 'ai',
          content: feedback.ai_response,
          timestamp: new Date().toISOString(),
          feedback: {
            grammar: feedback.grammar,
            pronunciation: feedback.pronunciation,
          },
          avatar: aiAvatar,
        };
        setMessages((prev) => [...prev, aiMessage]);
      } catch (error) {
        console.error('AI feedback error:', error);
        toast({
          variant: 'destructive',
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with the AI. Please try again.',
        });
      } finally {
        setIsAiTyping(false);
      }
    });
  };

  const handleEndConversation = () => {
     startTransition(async () => {
        try {
            const conversationHistory = messages.map(m => `${m.role}: ${m.content}`).join('\n');
            const result = await summarizeConversation({ conversationHistory });
            setSummary(result);
        } catch (error) {
            console.error('AI summary error:', error);
            toast({
                variant: 'destructive',
                title: 'Could not generate summary.',
                description: 'There was an error generating the conversation summary.',
            });
        }
    });
  };
  
  if (!scenario || !user) {
    return (
      <div className="flex flex-col h-screen">
        <header className="flex items-center h-16 px-4 border-b shrink-0 md:px-6">
            <Skeleton className="h-8 w-24" />
        </header>
        <div className="flex-1 p-4 space-y-4">
            <Skeleton className="h-16 w-3/4" />
            <Skeleton className="h-16 w-3/4 ml-auto" />
            <Skeleton className="h-16 w-2/3" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-muted/20">
      <ConversationHeader scenarioTitle={scenario.title} onEndConversation={handleEndConversation} />

      <main className="flex-1 overflow-y-auto">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="container mx-auto max-w-3xl py-6 px-4">
            <div className="space-y-6">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {isAiTyping && <TypingIndicator avatar={aiAvatar} />}
              <div ref={bottomRef} />
            </div>
          </div>
        </ScrollArea>
      </main>

      <footer className="border-t bg-background">
        <div className="container mx-auto max-w-3xl py-3 px-4">
          <ChatInput onSendMessage={handleSendMessage} disabled={isAiTyping || isPending} />
        </div>
      </footer>
      
      {summary && (
        <ConversationSummaryCard summary={summary} isOpen={!!summary} onOpenChange={() => setSummary(null)} />
      )}
    </div>
  );
}
