import { createDefaultSnapshot, DEFAULT_WIDGET_VISIBILITY } from './defaults';
import type { CacheMeta, StartpageSnapshot } from './types';

const STORAGE_KEY = 'firstlight:state:v1';
const CACHE_META_KEY = 'firstlight:cache-meta:v1';
const memoryFallback = new Map<string, string>();

export function safeStorageGet(key: string): string | null {
  if (typeof window === 'undefined') {
    return memoryFallback.get(key) ?? null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

export function safeStorageSet(key: string, value: string): void {
  memoryFallback.set(key, value);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Graceful fallback inside sandboxed iframes or strict privacy modes
  }
}

export function safeStorageRemove(key: string): void {
  memoryFallback.delete(key);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

export function loadLocalSnapshot(): StartpageSnapshot {
  const defaults = createDefaultSnapshot();
  const raw = safeStorageGet(STORAGE_KEY);
  if (!raw) return defaults;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return defaults;
    const data = parsed as Partial<StartpageSnapshot>;
    if (!Array.isArray(data.workspaces) || data.workspaces.length === 0) {
      return defaults;
    }

    return {
      ...defaults,
      ...data,
      widgetVisibility: {
        ...DEFAULT_WIDGET_VISIBILITY,
        ...(data.widgetVisibility ?? {}),
      },
      workspaces: data.workspaces,
    };
  } catch {
    return defaults;
  }
}

export function saveLocalSnapshot(snapshot: StartpageSnapshot): void {
  try {
    safeStorageSet(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore serialization errors
  }
}

export function clearLocalSnapshot(): void {
  safeStorageRemove(STORAGE_KEY);
  safeStorageRemove(CACHE_META_KEY);
}

export function loadCacheMeta(): CacheMeta {
  const raw = safeStorageGet(CACHE_META_KEY);
  if (!raw) return { userId: null, lastSyncedAt: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { userId: null, lastSyncedAt: null };
    }
    const meta = parsed as Partial<CacheMeta>;
    return {
      userId: typeof meta.userId === 'string' ? meta.userId : null,
      lastSyncedAt: typeof meta.lastSyncedAt === 'string' ? meta.lastSyncedAt : null,
    };
  } catch {
    return { userId: null, lastSyncedAt: null };
  }
}

export function saveCacheMeta(meta: CacheMeta): void {
  try {
    safeStorageSet(CACHE_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore serialization errors
  }
}
