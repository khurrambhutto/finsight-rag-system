import { z } from 'zod';

const summary = z.object({
  questions: z.number(),
  errors: z.number(),
  evidence_retrieval_rate: z.number().nullable(),
  answer_accuracy: z.number().nullable(),
  citation_support_rate: z.number().nullable(),
  median_latency_seconds: z.number().nullable(),
  mean_latency_seconds: z.number().nullable(),
  judged_automatically: z.number(),
});
const config = z.object({
  run_id: z.string(),
  created_at: z.string(),
  split: z.string(),
  question_ids: z.array(z.string()).optional(),
  retrieval: z.string(),
  embedding_model: z.string(),
  reranker: z.string().nullable(),
  answer_model: z.string(),
  judge_model: z.string(),
  calculator: z.boolean().optional(),
});
const retrieved = z.object({ page: z.number(), section: z.string().nullable(), content_type: z.string(), text: z.string() });
const result = z.object({
  question_id: z.string(),
  company: z.string(),
  question_type: z.string(),
  question: z.string(),
  expected_answer: z.string(),
  expected_evidence_pages: z.array(z.number()),
  generated_answer: z.string(),
  retrieved_pages: z.array(z.number()),
  cited_pages: z.array(z.number()),
  retrieved_passages: z.array(retrieved),
  evidence_retrieved: z.boolean(),
  answer_correct: z.boolean().nullable(),
  citation_supported: z.boolean(),
  latency_seconds: z.number(),
  judged_by: z.string(),
  judge_reason: z.string(),
  error: z.string().nullable(),
  note: z.string().default(''),
});
const runSummary = z.object({ config, summary });
const run = runSummary.extend({ results: z.array(result) });

export type RunSummary = z.infer<typeof runSummary>;
export type Run = z.infer<typeof run>;
export type RunResult = z.infer<typeof result>;

export async function getRuns(): Promise<RunSummary[]> {
  const response = await fetch('/evaluations');
  if (!response.ok) throw new Error('Could not load evaluation runs.');
  return z.array(runSummary).parse(await response.json());
}

export async function getRun(id: string): Promise<Run> {
  const response = await fetch(`/evaluations/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error('Could not load this run.');
  return run.parse(await response.json());
}

export async function saveNote(runId: string, questionId: string, note: string): Promise<void> {
  const response = await fetch(`/evaluations/${encodeURIComponent(runId)}/notes`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question_id: questionId, note }),
  });
  if (!response.ok) throw new Error('Could not save the note.');
}

export const RETRIEVAL_LABELS: Record<string, string> = {
  dense: 'Dense',
  hybrid: 'Dense + keyword',
  hybrid_rerank: 'Dense + keyword + rerank',
};

export function percent(value: number | null): string {
  return value === null ? 'n/a' : `${Math.round(value * 100)}%`;
}
