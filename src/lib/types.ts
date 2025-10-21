'use client';

import type { SummarizeConversationOutput } from "@/ai/flows/summarize-conversation";
import type { Timestamp } from "firebase/firestore";

export type Tier = 'FREE' | 'STANDARD' | 'PREMIUM';

export interface User {
  id: string;
  email: string | null;
  tier: Tier;
  streak: number;
  level: string;
  avatar: string;
  lastActiveDate?: string; // YYYY-MM-DD
}

export interface DailyUsage {
    id: string;
    date: string; // YYYY-MM-DD
    conversationsCount: number;
}

export interface Scenario {
  id: number;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  isPremium: boolean;
  requiredTier?: Tier;
  initialPrompt: string;
  image: {
    src: string;
    hint: string;
  };
}

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string | Timestamp;
  feedback?: {
    grammar: {
      score: number;
      issues: string[];
    };
  };
  avatar: string;
}

export type ConversationSummary = SummarizeConversationOutput;

export interface Conversation {
    id: string;
    userId: string;
    scenarioId: number;
    scenarioTitle: string;
    startedAt: Timestamp;
    endedAt?: Timestamp;
    lastMessage: {
        role: 'user' | 'ai',
        content: string,
        timestamp: Timestamp | string,
    };
    summary?: ConversationSummary;
}
