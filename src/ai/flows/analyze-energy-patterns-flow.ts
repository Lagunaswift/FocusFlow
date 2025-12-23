
'use server';
/**
 * @fileOverview An AI flow for analyzing energy log patterns.
 *
 * - analyzeEnergyPatterns - A function that uses an LLM to process energy logs and find trends.
 * - EnergyLogInput - The input type for the flow.
 * - EnergyLogOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { EnergyLog } from '@/lib/types';

const EnergyLogInputSchema = z.object({
  logs: z.array(
      z.object({
        timestamp: z.string().describe("The ISO date string of the log entry."),
        energy: z.number().describe("Energy level from 0-10."),
        mood: z.number().describe("Mood level from 0-10."),
        stress: z.number().describe("Stress level from 0-10."),
        focus: z.number().describe("Focus level from 0-10."),
      })
    ).describe('An array of the user\'s energy logs.'),
});
export type EnergyLogInput = z.infer<typeof EnergyLogInputSchema>;


const EnergyLogOutputSchema = z.object({
  insight: z
    .string()
    .describe('A single, concise, and empathetic insight based on the provided logs. Frame it as an observation, not a command. Example: "It looks like your energy is often highest in the morning." or "I notice that when stress is high, focus tends to be lower."'),
});
export type EnergyLogOutput = z.infer<typeof EnergyLogOutputSchema>;


const prompt = ai.definePrompt({
  name: 'energyPatternPrompt',
  input: { schema: z.object({ logData: z.string() }) }, // The prompt now expects a string
  output: { schema: EnergyLogOutputSchema },
  prompt: `You are an empathetic wellness assistant. Your goal is to analyze a user's self-reported energy, mood, stress, and focus logs to find a helpful pattern.

Analyze the following JSON data of the user's logs. Identify one clear correlation or pattern. For example, does energy dip in the afternoon? Is mood higher on certain days? Is there a relationship between stress and focus?

Based on your analysis, provide a single, concise, and friendly insight. Phrase it as a gentle observation. Do not give advice or commands.

If there are not enough logs to find a pattern, the insight should be an encouraging message to keep logging.

Logs:
{{{logData}}}
`,
});

const analyzeEnergyPatternsFlow = ai.defineFlow(
  {
    name: 'analyzeEnergyPatternsFlow',
    inputSchema: EnergyLogInputSchema,
    outputSchema: EnergyLogOutputSchema,
  },
  async (input) => {
    // Manually stringify the logs before passing them to the prompt.
    const logData = JSON.stringify(input.logs, null, 2);
    const { output } = await prompt({ logData });
    return output!;
  }
);

export async function analyzeEnergyPatterns(input: EnergyLogInput): Promise<EnergyLogOutput> {
  return analyzeEnergyPatternsFlow(input);
}
