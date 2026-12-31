'use client';

import { handleMockApiRequest } from '@/lib/mock/mockApi';

/**
 * Frontend-only demo adapter: intercepts all `/api/...` calls and resolves them
 * against the in-memory / localStorage-backed mock database with realistic async delays.
 */
export async function apiFetch(input: RequestInfo, init?: RequestInit): Promise<Response> {
  const url = typeof input === 'string' ? input : input.url;
  if (url.startsWith('/api/') || url.includes('/api/')) {
    return handleMockApiRequest(input, init);
  }
  return fetch(input, init);
}
