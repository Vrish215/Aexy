'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing real-time feedback on grammar and pronunciation.
 *
 * - provideRealTimeFeedback - A function that processes user messages and returns AI-generated feedback.
 * - RealTimeFeedbackInput - The input type for the provideRealTimeFeedback function.
 * - RealTimeFeedbackOutput - The return type for the provideRealTimeFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RealTimeFeedbackInputSchema = z.object({
  message: z.string().describe('The user message to be evaluated.'),
  conversationHistory: z.string().describe('The history of the conversation so far.'),
  scenarioTitle: z.string().describe('The title of the conversation scenario for context.'),
});
export type RealTimeFeedbackInput = z.infer<typeof RealTimeFeedbackInputSchema>;

const RealTimeFeedbackOutputSchema = z.object({
  grammar: z.object({
    score: z.number().describe('The grammar score for the message.'),
    issues: z.array(z.string()).describe('The list of grammar issues found in the message.'),
  }).describe('Grammar feedback for the message.'),
  pronunciation: z.object({
    score: z.number().describe('The pronunciation score for the message.'),
    issues: z.array(z.string()).describe('The list of pronunciation issues found in the message.'),
  }).describe('Pronunciation feedback for the message.'),
  ai_response: z.string().describe('The AI response to the message'),
});
export type RealTimeFeedbackOutput = z.infer<typeof RealTimeFeedbackOutputSchema>;

export async function provideRealTimeFeedback(input: RealTimeFeedbackInput): Promise<RealTimeFeedbackOutput> {
  return provideRealTimeFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realTimeFeedbackPrompt',
  input: {schema: RealTimeFeedbackInputSchema},
  output: {schema: RealTimeFeedbackOutputSchema},
  prompt: `You are an AI English tutor providing real-time feedback to a student.
  You are currently in a conversation scenario titled: "{{{scenarioTitle}}}".
  Your response should be appropriate for this scenario (e.g., formal for a job interview, casual for a friendly chat).

  Evaluate the student's message for grammar and pronunciation, and provide an appropriate AI response to continue the conversation naturally.

  Message: {{{message}}}
  Conversation History: {{{conversationHistory}}}

  Your feedback should be structured as follows:
  - grammar: A grammar score (0-100) and a list of specific grammar issues.
  - pronunciation: A pronunciation score (0-100) and a list of specific pronunciation issues.
  - ai_response: The AI response to the message, continuing the conversation.
  `,
});

const provideRealTimeFeedbackFlow = ai.defineFlow(
  {
    name: 'provideRealTimeFeedbackFlow',
    inputSchema: RealTimeFeedbackInputSchema,
    outputSchema: RealTimeFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
