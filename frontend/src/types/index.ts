import type { GenerationConfig } from '../services/models';
import type { Answer, Calculation } from '../services/questions';
import type { Report, Chunk, Extraction } from '../services/reports';

export type { GenerationConfig, Answer, Calculation, Report, Chunk, Extraction };

export type Passage = Answer['citations'][number];

export interface Entry {
  id: string;
  question: string;
  report: Report;
  state: 'loading' | 'done' | 'error';
  error?: string;
  answer?: string;
  citations: Passage[];
  retrieved: Passage[];
  model?: string;
  calculation?: Calculation | null;
}

export type Page = 'ask' | 'reports' | 'evaluation';
