'use server';
/**
 * @fileOverview An AI flow for converting unstructured brain dump text into a structured task.
 *
 * - convertBrainDumpToTask - A function that uses an LLM to process text and suggest a task structure.
 * - BrainDumpInput - The input type for the flow.
 * - BrainDumpOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BrainDumpInputSchema = z.object({
  content: z.string().describe('The unstructured text from the brain dump area.'),
});
export type BrainDumpInput = z.infer<typeof BrainDumpInputSchema>;

const BrainDumpOutputSchema = z.object({
  title: z
    .string()
    .describe('A concise, action-oriented title for the main task.'),
  subTasks: z
    .array(z.string())
    .describe('A list of specific, actionable sub-tasks derived from the text.'),
});
export type BrainDumpOutput = z.infer<typeof BrainDumpOutputSchema>;


const prompt = ai.definePrompt({
  name: 'brainDumpPrompt',
  input: { schema: BrainDumpInputSchema },
  output: { schema: BrainDumpOutputSchema },
  prompt: `You are an executive function assistant for a user with ADHD. Your goal is to take their unstructured "brain dump" text and convert it into a clear, actionable task with specific sub-tasks.

Analyze the following text. Create a concise, action-oriented title for the main task. Then, break the text down into a list of smaller, concrete sub-tasks. If the text is a single item, create a title and leave the sub-tasks array empty.

Keep the tone helpful and encouraging.

Brain Dump Text:
{{{content}}}
`,
});

const convertBrainDumpToTaskFlow = ai.defineFlow(
  {
    name: 'convertBrainDumpToTaskFlow',
    inputSchema: BrainDumpInputSchema,
    outputSchema: BrainDumpOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function convertBrainDumpToTask(input: BrainDumpInput): Promise<BrainDumpOutput> {
  return convertBrainDumpToTaskFlow(input);
}
