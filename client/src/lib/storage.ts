import { createDefaultSnapshot, DEFAULT_WIDGET_VISIBILITY } from './defaults';
import type { StartpageSnapshot } from './types';

const STORAGE_KEY = 'firstlight:state:v1';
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

export function safeSessionGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSessionSet(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors
  }
}

export function safeSessionRemove(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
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
