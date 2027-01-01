'use server';

// Server Actions cases: wrapper tipis ke API VPS. Lampiran tidak lewat sini
// karena body Server Action dibatasi 1MB, lihat attachment-upload.tsx.
import { revalidatePath } from 'next/cache';
import type { AgencyCode, CaseStatus } from '@siren/shared/constants';
import { apiFetch } from '@/server/api';

export interface CaseActionResult {
  ok: boolean;
  error?: string;
}

async function postCase(caseId: string, path: string, payload: object): Promise<CaseActionResult> {
  const res = await apiFetch(`/api/v1/cases/${encodeURIComponent(caseId)}/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, error: body.error ?? `HTTP ${res.status}` };
  }
  revalidatePath('/dashboard/cases');
  revalidatePath(`/dashboard/cases/${caseId}`);
  return { ok: true };
}

export async function changeCaseStatus(
  caseId: string,
  toStatus: CaseStatus,
  note?: string,
): Promise<CaseActionResult> {
  return postCase(caseId, 'status', { toStatus, note });
}

export async function addCaseNote(caseId: string, body: string): Promise<CaseActionResult> {
  return postCase(caseId, 'updates', { body });
}

export async function handoffCase(
  caseId: string,
  toAgencyCode: AgencyCode,
  reason: string,
): Promise<CaseActionResult> {
  return postCase(caseId, 'handoff', { toAgencyCode, reason });
}
