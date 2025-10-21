import type { SummarizeConversationOutput } from "@/ai/flows/summarize-conversation";

export type Tier = 'FREE' | 'STANDARD' | 'PREMIUM';

export interface User {
  id: string;
  email: string;
  tier: Tier;
  conversationsToday: number;
  streak: number;
  level: string;
  avatar: string;
}

export interface Scenario {
  id: number;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  isPremium: boolean;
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
  timestamp: string;
  feedback?: {
    grammar: {
      score: number;
      issues: string[];
    };
    pronunciation: {
      score: number;
      issues: string[];
    };
  };
  avatar: string;
}

export type ConversationSummary = SummarizeConversationOutput;
