import type { SessionUser, StartpageMeta, StartpageSnapshot, WeatherData } from './types';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:7101/api/v1').replace(
  /\/+$/,
  '',
);

interface ApiErrorPayload {
  message?: string | string[];
}

function extractApiError(payload: unknown, fallback: string): string {
  if (typeof payload !== 'object' || payload === null) return fallback;
  const msg = (payload as ApiErrorPayload).message;
  if (typeof msg === 'string' && msg.trim().length > 0) return msg;
  if (Array.isArray(msg) && typeof msg[0] === 'string') return msg[0];
  return fallback;
}

export async function loginWithCredentials(input: {
  username: string;
  password: string;
  rememberMe?: boolean;
}): Promise<{ authenticated: true; user: SessionUser }> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const body: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(extractApiError(body, 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'));
  }

  return body as { authenticated: true; user: SessionUser };
}

export async function registerAccount(input: {
  username: string;
  email?: string;
  password: string;
}): Promise<{ authenticated: true; user: SessionUser }> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const body: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(extractApiError(body, 'Đăng ký thất bại. Vui lòng thử lại.'));
  }

  return body as { authenticated: true; user: SessionUser };
}

export async function loginWithGoogle(
  credential: string,
): Promise<{ authenticated: true; user: SessionUser }> {
  const response = await fetch(`${API_BASE}/auth/google`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });

  const body: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(extractApiError(body, 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.'));
  }

  return body as { authenticated: true; user: SessionUser };
}

export async function fetchSession(): Promise<{
  authenticated: boolean;
  user: SessionUser | null;
}> {
  try {
    const response = await fetch(`${API_BASE}/auth/session`, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!response.ok) return { authenticated: false, user: null };
    return (await response.json()) as { authenticated: boolean; user: SessionUser | null };
  } catch {
    return { authenticated: false, user: null };
  }
}

export async function logoutSession(): Promise<void> {
  await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  }).catch(() => undefined);
}

export async function fetchStartpageMeta(): Promise<StartpageMeta | null> {
  try {
    const response = await fetch(`${API_BASE}/startpage/meta`, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!response.ok) return null;
    return (await response.json()) as StartpageMeta;
  } catch {
    return null;
  }
}

export async function fetchCloudStartpage(): Promise<StartpageSnapshot | null> {
  try {
    const response = await fetch(`${API_BASE}/startpage`, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!response.ok) return null;
    return (await response.json()) as StartpageSnapshot;
  } catch {
    return null;
  }
}

export async function syncCloudStartpage(
  snapshot: StartpageSnapshot,
): Promise<StartpageSnapshot | null> {
  try {
    const payload = {
      mood: snapshot.mood,
      autoCircadian: snapshot.autoCircadian,
      fxPreset: snapshot.fxPreset,
      motionPaused: snapshot.motionPaused,
      motionAmplitude: snapshot.motionAmplitude,
      blurPx: snapshot.blurPx,
      surfaceOpacity: snapshot.surfaceOpacity,
      searchEngine: snapshot.searchEngine,
      activeWorkspaceSlug: snapshot.activeWorkspaceSlug,
      scratchpad: snapshot.scratchpad,
      widgetVisibility: snapshot.widgetVisibility,
      workspaces: snapshot.workspaces,
    };

    const response = await fetch(`${API_BASE}/startpage/sync`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return null;
    return (await response.json()) as StartpageSnapshot;
  } catch {
    return null;
  }
}

export async function fetchWeather(lat = 10.8231, lon = 106.6297): Promise<WeatherData | null> {
  try {
    const response = await fetch(`${API_BASE}/weather?lat=${lat}&lon=${lon}`, {
      cache: 'no-store',
    });
    if (!response.ok) return null;
    return (await response.json()) as WeatherData;
  } catch {
    return null;
  }
}
