import { createDefaultSnapshot, DEFAULT_WIDGET_VISIBILITY } from './defaults';
import type { CacheMeta, SessionUser, StartpageSnapshot, WeatherData } from './types';

const STORAGE_KEY = 'firstlight:state:v1';
const CACHE_META_KEY = 'firstlight:cache-meta:v1';
const CACHED_USER_KEY = 'firstlight:user-cache:v1';
const CACHED_WEATHER_KEY = 'firstlight:weather-cache:v1';
const WEATHER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const WEATHER_COORD_TOLERANCE = 0.05;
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
  safeStorageRemove(CACHED_USER_KEY);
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

export function loadCachedUser(): SessionUser | null {
  const raw = safeStorageGet(CACHED_USER_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Partial<SessionUser>;
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.username !== 'string' ||
      typeof candidate.email !== 'string' ||
      typeof candidate.role !== 'string'
    ) {
      return null;
    }
    return {
      id: candidate.id,
      username: candidate.username,
      email: candidate.email,
      role: candidate.role,
      avatarUrl: typeof candidate.avatarUrl === 'string' ? candidate.avatarUrl : null,
    };
  } catch {
    return null;
  }
}

export function saveCachedUser(user: SessionUser | null): void {
  if (!user) {
    safeStorageRemove(CACHED_USER_KEY);
    return;
  }
  try {
    safeStorageSet(CACHED_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore serialization errors
  }
}

interface CachedWeatherRecord {
  lat: number;
  lon: number;
  savedAt: number;
  data: WeatherData;
}

export function loadCachedWeather(lat: number, lon: number): WeatherData | null {
  const raw = safeStorageGet(CACHED_WEATHER_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed as Partial<CachedWeatherRecord>;
    if (
      typeof record.lat !== 'number' ||
      typeof record.lon !== 'number' ||
      typeof record.savedAt !== 'number' ||
      typeof record.data !== 'object' ||
      record.data === null
    ) {
      return null;
    }
    if (Date.now() - record.savedAt > WEATHER_CACHE_TTL_MS) return null;
    if (
      Math.abs(record.lat - lat) > WEATHER_COORD_TOLERANCE ||
      Math.abs(record.lon - lon) > WEATHER_COORD_TOLERANCE
    ) {
      return null;
    }
    const candidate = record.data as Partial<WeatherData>;
    if (typeof candidate.temperatureC !== 'number' || typeof candidate.weatherCode !== 'number') {
      return null;
    }
    return {
      temperatureC: candidate.temperatureC,
      weatherCode: candidate.weatherCode,
      conditionLabel: typeof candidate.conditionLabel === 'string' ? candidate.conditionLabel : '',
      sunriseMinutes:
        typeof candidate.sunriseMinutes === 'number' ? candidate.sunriseMinutes : undefined,
      sunsetMinutes:
        typeof candidate.sunsetMinutes === 'number' ? candidate.sunsetMinutes : undefined,
      cached: true,
      fetchedAt: typeof candidate.fetchedAt === 'string' ? candidate.fetchedAt : '',
    };
  } catch {
    return null;
  }
}

export function saveCachedWeather(lat: number, lon: number, data: WeatherData): void {
  try {
    const record: CachedWeatherRecord = {
      lat,
      lon,
      savedAt: Date.now(),
      data,
    };
    safeStorageSet(CACHED_WEATHER_KEY, JSON.stringify(record));
  } catch {
    // Ignore serialization errors
  }
}
