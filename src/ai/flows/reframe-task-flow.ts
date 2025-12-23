'use server';
/**
 * @fileOverview An AI flow for reframing a task into a more approachable one.
 *
 * - reframeTask - A function that uses an LLM to suggest alternative task titles.
 * - ReframeTaskInput - The input type for the flow.
 * - ReframeTaskOutput - The return type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReframeTaskInputSchema = z.object({
  taskTitle: z.string().describe('The title of the task to reframe.'),
});
export type ReframeTaskInput = z.infer<typeof ReframeTaskInputSchema>;

const ReframeTaskOutputSchema = z.object({
    suggestions: z.array(z.string()).describe('A list of 3-5 alternative, more positive, or less intimidating ways to phrase the task title. The suggestions should be actionable and break down the task if possible.')
});
export type ReframeTaskOutput = z.infer<typeof ReframeTaskOutputSchema>;


const prompt = ai.definePrompt({
  name: 'reframeTaskPrompt',
  input: { schema: ReframeTaskInputSchema },
  output: { schema: ReframeTaskOutputSchema },
  prompt: `You are a supportive executive function coach specializing in ADHD. Your goal is to help users reframe tasks that feel overwhelming or aversive.

Analyze the following task title. Generate a list of 3-5 alternative titles. These new titles should be more approachable, less intimidating, and framed in a positive or neutral way. Where possible, break the task down into a smaller first step.

Example:
Task Title: "Clean the entire house"
Suggestions:
- "Spend 15 minutes tidying up the living room"
- "Clear one surface in the kitchen"
- "Put away 5 things that are out of place"
- "Start a load of laundry"

Task Title:
{{{taskTitle}}}
`,
});

const reframeTaskFlow = ai.defineFlow(
  {
    name: 'reframeTaskFlow',
    inputSchema: ReframeTaskInputSchema,
    outputSchema: ReframeTaskOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function reframeTask(input: ReframeTaskInput): Promise<ReframeTaskOutput> {
  return reframeTaskFlow(input);
}
