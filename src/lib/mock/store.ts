import { createSeedDatabase, type DemoDatabase } from './seedData';

const STORAGE_KEY = 'assetflow-demo-db-v1';

let memoryFallback: DemoDatabase | null = null;

export function loadDemoDb(): DemoDatabase {
  if (typeof window === 'undefined') {
    if (!memoryFallback) {
      memoryFallback = createSeedDatabase();
    }
    return memoryFallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDatabase;
      if (parsed && Array.isArray(parsed.assets) && Array.isArray(parsed.employees)) {
        return parsed;
      }
    }
  } catch {
    // Fall through to re-seed cleanly if localStorage is corrupted or unavailable.
  }

  const seeded = createSeedDatabase();
  saveDemoDb(seeded);
  return seeded;
}

export function saveDemoDb(db: DemoDatabase): void {
  if (typeof window === 'undefined') {
    memoryFallback = db;
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    memoryFallback = db;
  }
}

export function resetDemoDb(): DemoDatabase {
  const seeded = createSeedDatabase();
  saveDemoDb(seeded);
  return seeded;
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function delay(minMs = 120, maxMs = 280): Promise<void> {
  const ms = minMs + Math.floor(Math.random() * (maxMs - minMs));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
