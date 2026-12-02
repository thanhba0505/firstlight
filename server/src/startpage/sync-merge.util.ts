import { DEFAULT_WIDGET_VISIBILITY, createDefaultWorkspaces } from './startpage-defaults';
import {
  FxPresetId,
  MoodId,
  SearchEngineName,
  WidgetVisibility,
  WorkspaceSnapshot,
} from './startpage.types';

const VALID_MOODS = new Set<MoodId>(['dawn', 'daylight', 'dusk', 'midnight']);
const VALID_FX_PRESETS = new Set<FxPresetId>(['rays', 'firefly', 'constellation', 'aurora']);
const VALID_ENGINES = new Set<SearchEngineName>(['Google', 'Perplexity', 'GitHub', 'DuckDuckGo']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeMood(input: string): MoodId {
  return VALID_MOODS.has(input as MoodId) ? (input as MoodId) : 'dawn';
}

export function sanitizeFxPreset(input: string): FxPresetId {
  return VALID_FX_PRESETS.has(input as FxPresetId) ? (input as FxPresetId) : 'rays';
}

export function sanitizeSearchEngine(input: string): SearchEngineName {
  return VALID_ENGINES.has(input as SearchEngineName) ? (input as SearchEngineName) : 'Google';
}

export function sanitizeSafeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'https://example.com';

  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return 'https://example.com';
  }
  return 'https://example.com';
}

export function sanitizeAccentHex(rawHex: string): string {
  return HEX_COLOR_RE.test(rawHex.trim()) ? rawHex.trim() : '#f59e0b';
}

export function normalizeWidgetVisibility(input: unknown): WidgetVisibility {
  if (typeof input !== 'object' || input === null) {
    return { ...DEFAULT_WIDGET_VISIBILITY };
  }

  const record = input as Record<string, unknown>;
  return {
    solar: typeof record.solar === 'boolean' ? record.solar : DEFAULT_WIDGET_VISIBILITY.solar,
    tilt: typeof record.tilt === 'boolean' ? record.tilt : DEFAULT_WIDGET_VISIBILITY.tilt,
    capsule:
      typeof record.capsule === 'boolean' ? record.capsule : DEFAULT_WIDGET_VISIBILITY.capsule,
    focus: typeof record.focus === 'boolean' ? record.focus : DEFAULT_WIDGET_VISIBILITY.focus,
    notes: typeof record.notes === 'boolean' ? record.notes : DEFAULT_WIDGET_VISIBILITY.notes,
    eco: typeof record.eco === 'boolean' ? record.eco : DEFAULT_WIDGET_VISIBILITY.eco,
    grain: typeof record.grain === 'boolean' ? record.grain : DEFAULT_WIDGET_VISIBILITY.grain,
    weather:
      typeof record.weather === 'boolean' ? record.weather : DEFAULT_WIDGET_VISIBILITY.weather,
  };
}

export function normalizeWorkspaces(workspaces: WorkspaceSnapshot[]): WorkspaceSnapshot[] {
  if (workspaces.length === 0) {
    return createDefaultWorkspaces();
  }

  const seenSlugs = new Set<string>();
  const normalized: WorkspaceSnapshot[] = [];

  for (const [wsIndex, workspace] of workspaces.slice(0, 8).entries()) {
    const cleanSlug = workspace.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '')
      .slice(0, 32);
    if (!cleanSlug || seenSlugs.has(cleanSlug)) continue;
    seenSlugs.add(cleanSlug);

    normalized.push({
      slug: cleanSlug,
      name: workspace.name.trim().slice(0, 32) || cleanSlug,
      sortOrder: wsIndex,
      bookmarks: workspace.bookmarks.slice(0, 24).map((bookmark, bmIndex) => ({
        id: bookmark.id || `${cleanSlug}-bm-${bmIndex}`,
        label: bookmark.label.trim().slice(0, 40) || 'Link',
        glyph: bookmark.glyph.trim().slice(0, 3).toUpperCase() || 'LK',
        url: sanitizeSafeUrl(bookmark.url),
        accentHex: sanitizeAccentHex(bookmark.accentHex),
        sortOrder: bmIndex,
      })),
      focusTasks: workspace.focusTasks
        .slice(0, 30)
        .map((task, taskIndex) => ({
          id: task.id || `${cleanSlug}-task-${taskIndex}`,
          text: task.text.trim().slice(0, 200),
          isDone: Boolean(task.isDone),
          sortOrder: taskIndex,
        }))
        .filter((task) => task.text.length > 0),
    });
  }

  return normalized.length > 0 ? normalized : createDefaultWorkspaces();
}

export function resolveNextRevision(currentRevision: number | null): number {
  if (currentRevision === null || currentRevision < 1) return 1;
  return currentRevision + 1;
}
