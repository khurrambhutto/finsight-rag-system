import type { Report } from '../types';

export function reportName(report: Pick<Report, 'company' | 'year'>): string {
  return `${report.company} ${report.year}`;
}

export function pdfUrl(documentId: string, page?: number): string {
  const base = `/documents/${encodeURIComponent(documentId)}/file`;
  return page ? `${base}#page=${page}` : base;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function guessReportDetails(filename: string): { company?: string; year?: number } {
  const name = filename.replace(/\.pdf$/i, '').replace(/[-_.]+/g, ' ');
  const year = name.match(/\b(19|20)\d{2}\b/)?.[0];
  const company = name
    .replace(/\b(19|20)\d{2}\b/g, '')
    .replace(/\b(annual|report|10 ?k|10 ?q|form|financials?|statements?|fy)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { company: company || undefined, year: year ? Number(year) : undefined };
}
