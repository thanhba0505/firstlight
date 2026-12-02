import { safeSessionGet, safeSessionRemove, safeSessionSet } from './storage';
import type { SessionUser, StartpageSnapshot, WeatherData } from './types';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:7101/api/v1').replace(
  /\/+$/,
  '',
);
const GATEWAY_URL = (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:5100').replace(
  /\/+$/,
  '',
);
const GATEWAY_CLIENT_ID = process.env.NEXT_PUBLIC_GATEWAY_CLIENT_ID ?? 'firstlight';

const PKCE_VERIFIER_KEY = 'firstlight_pkce_verifier';
const PKCE_STATE_KEY = 'firstlight_pkce_state';

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function createPkcePair(): Promise<{ verifier: string; challenge: string; state: string }> {
  const randomBytes = new Uint8Array(32);
  const stateBytes = new Uint8Array(16);
  crypto.getRandomValues(randomBytes);
  crypto.getRandomValues(stateBytes);

  const verifier = base64UrlEncode(randomBytes);
  const state = base64UrlEncode(stateBytes);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = base64UrlEncode(new Uint8Array(digest));

  return { verifier, challenge, state };
}

export async function startGatewaySsoLogin(): Promise<void> {
  const { verifier, challenge, state } = await createPkcePair();
  safeSessionSet(PKCE_VERIFIER_KEY, verifier);
  safeSessionSet(PKCE_STATE_KEY, state);

  const redirectUri = `${window.location.origin}/auth/callback`;
  const params = new URLSearchParams({
    client_id: GATEWAY_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  });

  window.location.href = `${GATEWAY_URL}/auth/oauth/authorize?${params.toString()}`;
}

export async function completeGatewaySsoCallback(
  code: string,
  returnedState: string,
): Promise<{ authenticated: true; user: SessionUser }> {
  const expectedState = safeSessionGet(PKCE_STATE_KEY);
  const codeVerifier = safeSessionGet(PKCE_VERIFIER_KEY);
  safeSessionRemove(PKCE_STATE_KEY);
  safeSessionRemove(PKCE_VERIFIER_KEY);

  if (!expectedState || expectedState !== returnedState || !codeVerifier) {
    throw new Error('Phiên xác thực PKCE không hợp lệ hoặc đã hết hạn.');
  }

  const redirectUri = `${window.location.origin}/auth/callback`;
  const response = await fetch(`${API_BASE}/auth/sso/callback`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, codeVerifier, redirectUri }),
  });

  if (!response.ok) {
    throw new Error('Central Gateway từ chối mã đăng nhập. Vui lòng thử lại.');
  }

  return (await response.json()) as { authenticated: true; user: SessionUser };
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
      audioVolume: snapshot.audioVolume,
      searchEngine: snapshot.searchEngine,
      zenIntention: snapshot.zenIntention,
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
