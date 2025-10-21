'use server';

/**
 * @fileOverview Summarizes a conversation and provides scores for fluency, grammar, pronunciation, and vocabulary, along with a text summary and suggestions.
 *
 * - summarizeConversation - A function that handles the conversation summarization process.
 * - SummarizeConversationInput - The input type for the summarizeConversation function.
 * - SummarizeConversationOutput - The return type for the summarizeConversation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeConversationInputSchema = z.object({
  conversationHistory: z.string().describe('The complete history of the conversation.'),
});
export type SummarizeConversationInput = z.infer<typeof SummarizeConversationInputSchema>;

const PerformanceMetricSchema = z.object({
    score: z.number().describe('A score representing the user\'s performance in this area (out of 100).'),
    suggestions: z.array(z.string()).describe('Specific suggestions for improvement in this area.'),
});

const SummarizeConversationOutputSchema = z.object({
  overallSummary: z.string().describe('A brief, engaging summary of the conversation topic and the user\'s performance.'),
  performance: z.object({
    fluency: PerformanceMetricSchema,
    grammar: PerformanceMetricSchema,
    pronunciation: PerformanceMetricSchema,
    vocabulary: PerformanceMetricSchema,
  }).describe('Detailed performance breakdown with scores and suggestions for different aspects of the user\'s performance.'),
});
export type SummarizeConversationOutput = z.infer<typeof SummarizeConversationOutputSchema>;

export async function summarizeConversation(input: SummarizeConversationInput): Promise<SummarizeConversationOutput> {
  return summarizeConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeConversationPrompt',
  input: {schema: SummarizeConversationInputSchema},
  output: {schema: SummarizeConversationOutputSchema},
  prompt: `You are an AI English tutor. Analyze the conversation history provided below.

Your task is to provide a comprehensive summary of the user's performance. The user is the one asking questions or responding to the initial prompts. The 'ai' is the tutor.

Your output must include:
1.  **overallSummary**: A short, encouraging paragraph summarizing the conversation and the user's overall performance.
2.  **performance**: An object containing detailed feedback for four areas:
    *   **fluency**: A score (0-100) and an array of specific, actionable suggestions to improve conversational flow.
    *   **grammar**: A score (0-100) and an array of suggestions, pointing out specific grammatical errors and how to correct them.
    *   **pronunciation**: A score (0-100) and an array of suggestions for improving pronunciation, based on the text (e.g., "words that might be tricky").
    *   **vocabulary**: A score (0-100) and an array of suggestions for using more diverse or appropriate vocabulary.

Conversation History:
{{{conversationHistory}}}`,
});

const summarizeConversationFlow = ai.defineFlow(
  {
    name: 'summarizeConversationFlow',
    inputSchema: SummarizeConversationInputSchema,
    outputSchema: SummarizeConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
