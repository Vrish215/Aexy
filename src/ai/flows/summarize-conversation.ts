'use server';

/**
 * @fileOverview Summarizes a conversation and provides scores for fluency, grammar, pronunciation, and vocabulary.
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

const SummarizeConversationOutputSchema = z.object({
  summary: z.object({
    fluency: z.number().describe('A score representing the user fluency during the conversation.'),
    grammar: z.number().describe('A score representing the user grammar during the conversation.'),
    pronunciation: z.number().describe('A score representing the user pronunciation during the conversation.'),
    vocabulary: z.number().describe('A score representing the user vocabulary during the conversation.'),
  }).describe('Summary of the conversation, with scores for different aspects of the user performance.'),
});
export type SummarizeConversationOutput = z.infer<typeof SummarizeConversationOutputSchema>;

export async function summarizeConversation(input: SummarizeConversationInput): Promise<SummarizeConversationOutput> {
  return summarizeConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeConversationPrompt',
  input: {schema: SummarizeConversationInputSchema},
  output: {schema: SummarizeConversationOutputSchema},
  prompt: `You are an AI English tutor. Provide a summary of the conversation below, including scores (out of 100) for fluency, grammar, pronunciation, and vocabulary.\n\nConversation History:\n{{{conversationHistory}}}`,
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
