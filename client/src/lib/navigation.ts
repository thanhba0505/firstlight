const EXPLICIT_PROTOCOL_RE = /^https?:\/\/\S+$/i;
const LOCALHOST_OR_IP_RE = /^(localhost|127\.0\.0\.1|\d{1,3}(?:\.\d{1,3}){3})(:\d+)?(\/\S*)?$/i;
const DOMAIN_LIKE_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:\/\S*)?$/i;

export function tryParseDirectUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  if (EXPLICIT_PROTOCOL_RE.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      return null;
    }
  }

  if (LOCALHOST_OR_IP_RE.test(trimmed)) {
    try {
      return new URL(`http://${trimmed}`).toString();
    } catch {
      return null;
    }
  }

  if (DOMAIN_LIKE_RE.test(trimmed)) {
    try {
      return new URL(`https://${trimmed}`).toString();
    } catch {
      return null;
    }
  }

  return null;
}

export function resolveBangHomeUrl(urlTemplate: string): string {
  try {
    const parsed = new URL(urlTemplate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    // Fall back to raw template if malformed
  }
  return urlTemplate;
}

export function openDestinationUrl(url: string, openInNewTab: boolean): void {
  if (!openInNewTab) {
    window.location.assign(url);
    return;
  }

  const opened = window.open(url, '_blank');
  if (opened) {
    opened.opener = null;
    opened.focus();
    return;
  }

  // Fallback when browser popup blocker blocks window.open
  window.location.assign(url);
}
