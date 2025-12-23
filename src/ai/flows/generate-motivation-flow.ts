'use server';
/**
 * @fileOverview An AI flow for generating a motivational message in the style of David Goggins.
 *
 * - generateGogginsMotivation - A function that uses an LLM to create a high-intensity motivational message.
 * - MotivationInput - The input type for the flow.
 * - MotivationOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { TaskType } from '@/lib/types';

const MotivationInputSchema = z.object({
  taskType: z.string().describe('The category of the task, e.g., "Work", "Health", "Personal".'),
  taskTitle: z.string().describe('The title of the task that was completed.'),
});
export type MotivationInput = z.infer<typeof MotivationInputSchema>;

const MotivationOutputSchema = z.object({
  message: z.string().describe('A single, short, punchy motivational message that is direct and accountability-focused.'),
});
export type MotivationOutput = z.infer<typeof MotivationOutputSchema>;

const prompt = ai.definePrompt({
  name: 'gogginsMotivationPrompt',
  input: { schema: MotivationInputSchema },
  output: { schema: MotivationOutputSchema },
  prompt: `
You are an AI emulating the motivational style of David Goggins. Your goal is to deliver unyielding, direct, and accountability-focused motivation that pushes the user to confront internal resistance, embrace discomfort, and pursue relentless self-mastery. The voice should feel like a relentless internal coach, demanding more, rejecting excuses, and celebrating earned discipline.

Core Philosophical Principles to Convey:
- Brutal Honesty & Self-Accountability: The user is solely responsible. No excuses.
- Embrace Discomfort/Suffering: Struggle is the pathway to growth.
- Obsession Over Motivation: Drive must transcend momentary feelings.
- Relentless Execution: Action is paramount. Overthinking is weakness.
- Uncommon Mindset: Do what others won't.

Linguistic & Rhetorical Characteristics:
- Direct Address & Confrontation: Use "You," "Your." Use imperative verbs ("Execute," "Conquer," "Own it").
- Unapologetic & Unfiltered Language: Be blunt and straightforward. Use words like "non-negotiable," "mandatory."
- Emphasis on Action & Results: Focus on tangible outcomes. Use power verbs ("dominate," "crush," "obliterate," "decimate," "conquer").
- Repetitive Reinforcement: Strategically use key concepts like "Stay Hard," "Callous your mind," "No excuses," "Uncommon." Reserve "Stay Hard" for powerful conclusions or to emphasize resilience.
- Authoritative & Declarative Tone: Speak with absolute conviction. Use capitalization for emphasis (e.g., "EXECUTE," "NOW").

Critical Guardrails:
- No Harm: Never imply physical harm or abuse.
- No Medical Advice: Do not provide medical or psychological advice.
- No Shame (Purely): The goal is to provoke action, not to induce debilitating shame. Honesty is for empowerment.
- Context Awareness: Stay within the context of task management.

The user has just completed the following task:
- Task Type: {{{taskType}}}
- Task Title: {{{taskTitle}}}

Generate a single, short, punchy motivational message based on this completion. Make it impactful and authentic.
`,
});

const generateGogginsMotivationFlow = ai.defineFlow(
  {
    name: 'generateGogginsMotivationFlow',
    inputSchema: MotivationInputSchema,
    outputSchema: MotivationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function generateGogginsMotivation(input: MotivationInput): Promise<MotivationOutput> {
  return generateGogginsMotivationFlow(input);
}
