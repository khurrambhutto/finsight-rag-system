import { z } from 'zod';
import type { GenerationConfig } from './models';

const passage = z.object({ document_id: z.string(), page: z.number(), text: z.string(), section: z.string().nullable(), content_type: z.string(), score: z.number() });
const calculationInput = z.object({ label: z.string(), value: z.string(), unit: z.string(), page: z.number(), year: z.number().nullable() });
const calculation = z.union([
  z.object({ operation: z.string(), name: z.string(), formula: z.string(), inputs: z.array(calculationInput), result: z.string(), unit: z.string(), display: z.string() }),
  z.object({ error: z.string() }),
]);
const answer = z.object({ answer: z.string(), citations: z.array(passage), retrieved_passages: z.array(passage), model: z.string(), calculation: calculation.nullable().optional() });
export type Calculation = z.infer<typeof calculation>;
export type Answer = z.infer<typeof answer>;
export async function askQuestion({ question, documentId, generation }: { question: string; documentId: string; generation: GenerationConfig }): Promise<Answer> {
  const response = await fetch('/questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, document_id: documentId, generation }) });
  if (!response.ok) {
    const body: unknown = await response.json();
    const detail = z.object({ detail: z.string() }).safeParse(body);
    throw new Error(detail.success ? detail.data.detail : 'Could not answer the question.');
  }
  return answer.parse(await response.json());
}
