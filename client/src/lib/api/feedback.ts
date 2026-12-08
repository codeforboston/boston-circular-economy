/**
 * Feedback reports: a report about a listing or about the tool.
 * Intake only — the server stores the report and sends nothing anywhere.
 * @module api/feedback
 */

import { API_BASE, fetchJSON } from './client';

export type FeedbackKind = 'provider' | 'tool';

export interface CreateFeedbackInput {
  kind: FeedbackKind;
  location_id?: number;
  source_page?: string;
  category: string;
  message: string;
  contact_email?: string;
  /** Reference code from a failed request (S8.3), if the user has
   * one. The server logs it with the intake; it is not stored. */
  request_id?: string;
}

export interface FeedbackRecord {
  id: number;
  kind: FeedbackKind;
  status: string;
  created_at: string;
}

/**
 * Sends a feedback report to the server.
 * @category Client
 * @param input - The kind of report, its category and message, plus the
 * listing id for a provider report or the page for a tool report.
 * @returns A promise that resolves to the stored report's id and status.
 */
export async function submitFeedback(input: CreateFeedbackInput): Promise<FeedbackRecord> {
  const raw = await fetchJSON<{ data: FeedbackRecord }>(`${API_BASE}/feedback`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return raw.data;
}
