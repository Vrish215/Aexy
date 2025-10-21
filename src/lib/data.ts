import { PlaceHolderImages } from './placeholder-images';
import type { Scenario, Tier, User } from './types';

const users: User[] = [
  {
    id: '1',
    email: 'free@test.com',
    tier: 'FREE',
    conversationsToday: 2,
    streak: 7,
    level: 'Intermediate',
    avatar: PlaceHolderImages.find(img => img.id === 'user-avatar')?.imageUrl || '',
  },
  {
    id: '2',
    email: 'premium@test.com',
    tier: 'PREMIUM',
    conversationsToday: 50,
    streak: 100,
    level: 'Advanced',
    avatar: PlaceHolderImages.find(img => img.id === 'user-avatar')?.imageUrl || '',
  },
  {
    id: '3',
    email: 'standard@test.com',
    tier: 'STANDARD',
    conversationsToday: 10,
    streak: 30,
    level: 'Intermediate',
    avatar: PlaceHolderImages.find(img => img.id === 'user-avatar')?.imageUrl || '',
  }
];

const scenarios: Scenario[] = [
  {
    id: 1,
    title: 'Job Interview Practice',
    difficulty: 'Intermediate',
    duration: '10 min',
    isPremium: false,
    initialPrompt: 'Hi! I\'m your interviewer today. Please, tell me a little bit about yourself.',
    image: {
      src: PlaceHolderImages.find(img => img.id === 'job-interview')?.imageUrl || '',
      hint: PlaceHolderImages.find(img => img.id === 'job-interview')?.imageHint || '',
    }
  },
  {
    id: 2,
    title: 'Restaurant Ordering',
    difficulty: 'Beginner',
    duration: '5 min',
    isPremium: false,
    initialPrompt: 'Welcome to our restaurant! What would you like to order?',
    image: {
      src: PlaceHolderImages.find(img => img.id === 'restaurant-ordering')?.imageUrl || '',
      hint: PlaceHolderImages.find(img => img.id === 'restaurant-ordering')?.imageHint || '',
    }
  },
  {
    id: 3,
    title: 'Business Negotiation',
    difficulty: 'Advanced',
    duration: '15 min',
    isPremium: true,
    initialPrompt: 'Thank you for meeting with me. Let\'s discuss the terms of our potential partnership.',
    image: {
      src: PlaceHolderImages.find(img => img.id === 'business-negotiation')?.imageUrl || '',
      hint: PlaceHolderImages.find(img => img.id === 'business-negotiation')?.imageHint || '',
    }
  },
    {
    id: 4,
    title: 'First Date',
    difficulty: 'Beginner',
    duration: '10 min',
    isPremium: false,
    initialPrompt: 'Hi, it\'s great to finally meet you in person! How has your day been so far?',
     image: {
      src: PlaceHolderImages.find(img => img.id === 'first-date')?.imageUrl || '',
      hint: PlaceHolderImages.find(img => img.id === 'first-date')?.imageHint || '',
    }
  },
  {
    id: 5,
    title: 'Doctor\'s Appointment',
    difficulty: 'Intermediate',
    duration: '10 min',
    isPremium: true,
    initialPrompt: 'Good morning. I\'m Dr. Smith. What seems to be the problem today?',
    image: {
      src: PlaceHolderImages.find(img => img.id === 'doctor-appointment')?.imageUrl || '',
      hint: PlaceHolderImages.find(img => img.id === 'doctor-appointment')?.imageHint || '',
    }
  },
    {
    id: 6,
    title: 'Travel Planning',
    difficulty: 'Intermediate',
    duration: '15 min',
    isPremium: false,
    initialPrompt: 'So, we need to plan our trip to Italy. I was thinking we could start in Rome. What do you think?',
    image: {
      src: PlaceHolderImages.find(img => img.id === 'travel-planning')?.imageUrl || '',
      hint: PlaceHolderImages.find(img => img.id === 'travel-planning')?.imageHint || '',
    }
  },
];

const tierLimits: Record<Tier, number> = {
  FREE: 3,
  STANDARD: 15,
  PREMIUM: 999, // Effectively unlimited
};

// Simulate API calls
export const getUser = async (id: string): Promise<User | undefined> => {
  return new Promise(resolve => setTimeout(() => resolve(users.find(u => u.id === id)), 50));
}

export const getScenarios = async (): Promise<Scenario[]> => {
  return new Promise(resolve => setTimeout(() => resolve(scenarios), 50));
}

export const getScenarioById = async (id: number): Promise<Scenario | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(scenarios.find(s => s.id === id)), 50));
}

export const getTierLimit = (tier: Tier): number => {
  return tierLimits[tier];
}
