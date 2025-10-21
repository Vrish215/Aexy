'use client';

import { provideRealTimeFeedback } from '@/ai/flows/provide-real-time-feedback';
import { summarizeConversation } from '@/ai/flows/summarize-conversation';
import { ConversationHeader } from '@/components/conversation/ConversationHeader';
import { ChatInput } from '@/components/conversation/ChatInput';
import { MessageBubble } from '@/components/conversation/MessageBubble';
import { TypingIndicator } from '@/components/conversation/TypingIndicator';
import { getScenarioById } from '@/lib/data';
import type { Message, Scenario, User, ConversationSummary } from '@/lib/types';
import { useEffect, useRef, useState, useTransition } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ConversationSummaryCard } from '@/components/conversation/ConversationSummary';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore } from '@/firebase';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useRouter, useParams } from 'next/navigation';
import { collection, doc, serverTimestamp, getDoc, runTransaction, increment } from 'firebase/firestore';
import { format, subDays, isSameDay } from 'date-fns';

export default function ConversationPage() {
  const params = useParams();
  const scenarioIdParam = params.scenarioId as string;
  
  const { user: authUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [summary, setSummary] = useState<ConversationSummary | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const { toast } = useToast();
  const bottomRef = useRef<HTMLDivElement>(null);

  const aiAvatar = PlaceHolderImages.find(img => img.id === 'ai-avatar')?.imageUrl || '';

  useEffect(() => {
     if (!isUserLoading && !authUser) {
      router.push('/');
    }
  }, [authUser, isUserLoading, router]);
  
  useEffect(() => {
    if (!scenarioIdParam) return;

    const scenarioId = parseInt(scenarioIdParam, 10);
    if (isNaN(scenarioId)) {
      router.push('/dashboard');
      return;
    }
    
    async function loadInitialData() {
      if (!firestore || !authUser) return;

      const [fetchedScenario, userSnap] = await Promise.all([
        getScenarioById(scenarioId),
        getDoc(doc(firestore, 'users', authUser.uid))
      ]);
      
      if (fetchedScenario && userSnap.exists()) {
        const fetchedUser = userSnap.data() as User;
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
        
        // Create conversation in Firestore
        const convoCollection = collection(firestore, 'users', authUser.uid, 'conversations');
        const convoPromise = addDocumentNonBlocking(convoCollection, {
          userId: authUser.uid,
          scenarioId: fetchedScenario.id,
          scenarioTitle: fetchedScenario.title,
          startedAt: serverTimestamp(),
          status: 'active',
          lastMessage: {
            role: 'ai',
            content: fetchedScenario.initialPrompt,
            timestamp: serverTimestamp(),
          },
        });
        
        convoPromise.then(docRef => {
            if(docRef) setConversationId(docRef.id);
        });
        
      } else {
         router.push('/dashboard');
      }
    }

    if (firestore && authUser) {
        loadInitialData();
    }
  }, [scenarioIdParam, aiAvatar, firestore, authUser, router]);
  
  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiTyping]);

  const handleSendMessage = (content: string) => {
    if (!user || !firestore || !authUser || !conversationId || !scenario) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      avatar: user.avatar,
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setIsAiTyping(true);

    const messagesCollection = collection(firestore, 'users', authUser.uid, 'conversations', conversationId, 'messages');
    addDocumentNonBlocking(messagesCollection, {
        role: 'user',
        content: content,
        createdAt: serverTimestamp(),
    });

    startTransition(async () => {
      try {
        const conversationHistory = [...messages, userMessage]
          .map(m => `${m.role}: ${m.content}`)
          .join('\n');

        const feedback = await provideRealTimeFeedback({
          message: content,
          conversationHistory,
          scenarioTitle: scenario.title,
        });

        const aiMessage: Message = {
          id: `ai-${Date.now()}`,
          role: 'ai',
          content: feedback.ai_response,
          timestamp: new Date().toISOString(),
          feedback: {
            grammar: feedback.grammar,
          },
          avatar: aiAvatar,
        };
        
        setMessages((prev) => [...prev, aiMessage]);

        addDocumentNonBlocking(messagesCollection, {
            role: 'ai',
            content: feedback.ai_response,
            feedback: {
                grammar: feedback.grammar,
            },
            createdAt: serverTimestamp(),
        });
        
        // Update conversation document with last message
        const convoDoc = doc(firestore, 'users', authUser.uid, 'conversations', conversationId);
        updateDocumentNonBlocking(convoDoc, {
            'lastMessage.role': 'ai',
            'lastMessage.content': feedback.ai_response,
            'lastMessage.timestamp': serverTimestamp(),
        });

      } catch (error) {
        console.error('AI feedback error:', error);
        const errorMessage: Message = {
          id: `err-${Date.now()}`,
          role: 'ai',
          content: "I'm having trouble connecting right now. Please try sending your message again.",
          timestamp: new Date().toISOString(),
          avatar: aiAvatar,
        };
        setMessages((prev) => [...prev, errorMessage]);
        toast({
          variant: 'destructive',
          title: 'Uh oh! AI connection issue.',
          description: 'There was a problem reaching the AI. Please try again.',
        });
      } finally {
        setIsAiTyping(false);
      }
    });
  };

  const handleEndConversation = () => {
     if (!firestore || !authUser || !conversationId) return;
     
     const convoDocRef = doc(firestore, 'users', authUser.uid, 'conversations', conversationId);

     startTransition(async () => {
        try {
            const conversationHistory = messages.map(m => `${m.role}: ${m.content}`).join('\n');
            const result = await summarizeConversation({ conversationHistory });
            setSummary(result);
            
            // --- Update Conversation with summary ---
            updateDocumentNonBlocking(convoDocRef, {
              status: 'ended',
              endedAt: serverTimestamp(),
              summary: result,
           });

            // --- Daily Usage and Streak Logic ---
            const today = new Date();
            const todayStr = format(today, 'yyyy-MM-dd');
            const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd');
            
            const userDocRef = doc(firestore, 'users', authUser.uid);
            const dailyUsageDocRef = doc(firestore, 'users', authUser.uid, 'daily_usage', todayStr);

            await runTransaction(firestore, async (transaction) => {
              const [userDoc, dailyUsageDoc] = await Promise.all([
                  transaction.get(userDocRef),
                  transaction.get(dailyUsageDocRef)
              ]);

              if (!userDoc.exists()) {
                  throw "User document does not exist!";
              }
              const userData = userDoc.data() as User;

              // 1. Update Daily Usage
              if (!dailyUsageDoc.exists()) {
                transaction.set(dailyUsageDocRef, { 
                  date: todayStr,
                  userId: authUser.uid,
                  conversationsCount: 1 
                });
              } else {
                transaction.update(dailyUsageDocRef, { 
                  conversationsCount: increment(1) 
                });
              }

              // 2. Update Streak
              const lastActiveDate = userData.lastActiveDate;
              let newStreak = userData.streak;

              if (lastActiveDate) {
                  if(lastActiveDate === yesterdayStr) {
                      newStreak += 1; // It's a new consecutive day
                  } else if (lastActiveDate !== todayStr) {
                      newStreak = 1; // It's not today or yesterday, reset streak
                  }
                  // If lastActiveDate is today, do nothing to the streak
              } else {
                  newStreak = 1; // First activity
              }
              
              transaction.update(userDocRef, {
                  streak: newStreak,
                  lastActiveDate: todayStr,
              });

            });

        } catch (error) {
            console.error('AI summary or usage/streak update error:', error);
            toast({
                variant: 'destructive',
                title: 'Could not generate summary or update stats.',
                description: 'There was an error saving your progress.',
            });
        }
    });
  };
  
  if (isUserLoading || !scenario || !user) {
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
        <ScrollArea className="h-full">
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
        <ConversationSummaryCard summary={summary} isOpen={!!summary} onOpenChange={() => { setSummary(null); router.push('/dashboard') }} />
      )}
    </div>
  );
}
