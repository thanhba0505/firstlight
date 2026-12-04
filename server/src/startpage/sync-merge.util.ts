import { DEFAULT_WIDGET_VISIBILITY, createDefaultWorkspaces } from './startpage-defaults';
import {
  ClockFormat,
  DashboardWidgetItem,
  DashboardWidgetType,
  FxPresetId,
  LocaleCode,
  MoodId,
  SearchBangItem,
  SearchEngineName,
  WeatherLocation,
  WidgetLinkItem,
  WidgetVisibility,
  WorkspaceSnapshot,
} from './startpage.types';

const VALID_MOODS = new Set<MoodId>(['dawn', 'daylight', 'dusk', 'midnight']);
const VALID_FX_PRESETS = new Set<FxPresetId>(['rays', 'firefly', 'constellation', 'aurora']);
const VALID_ENGINES = new Set<SearchEngineName>(['Google', 'Perplexity', 'GitHub', 'DuckDuckGo']);
const VALID_WIDGET_TYPES = new Set<DashboardWidgetType>(['focus', 'notes', 'links']);
const MAX_VISIBLE_WIDGETS = 10;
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

function sanitizeWeatherLocation(raw: unknown): WeatherLocation | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw !== 'object') return null;

  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 64) : '';
  const lat = typeof obj.lat === 'number' && Number.isFinite(obj.lat) ? obj.lat : Number.NaN;
  const lon = typeof obj.lon === 'number' && Number.isFinite(obj.lon) ? obj.lon : Number.NaN;
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  return {
    name,
    lat: Math.min(90, Math.max(-90, lat)),
    lon: Math.min(180, Math.max(-180, lon)),
  };
}

function sanitizeCustomBangs(raw: unknown): SearchBangItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const result: SearchBangItem[] = [];

  for (const item of raw.slice(0, 10)) {
    if (typeof item !== 'object' || item === null) continue;
    const obj = item as Record<string, unknown>;
    const rawCode = typeof obj.code === 'string' ? obj.code.trim().toLowerCase() : '';
    const cleanedBody = rawCode
      .replace(/^!+/, '')
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12);
    if (!cleanedBody) continue;
    const code = `!${cleanedBody}`;
    if (seen.has(code)) continue;
    seen.add(code);

    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 32) : cleanedBody;
    const urlTemplate = typeof obj.urlTemplate === 'string' ? sanitizeSafeUrl(obj.urlTemplate) : '';
    if (!name || !urlTemplate) continue;

    result.push({ code, name, urlTemplate });
  }

  return result;
}

function sanitizeWidgetLinkItems(raw: unknown): WidgetLinkItem[] {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set<string>();
  const items: WidgetLinkItem[] = [];

  for (const [idx, entry] of raw.slice(0, 20).entries()) {
    if (typeof entry !== 'object' || entry === null) continue;
    const obj = entry as Record<string, unknown>;
    const rawId = typeof obj.id === 'string' ? obj.id.trim().slice(0, 64) : '';
    const id = rawId && !seenIds.has(rawId) ? rawId : `link-${idx}`;
    seenIds.add(id);

    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 48) : '';
    const url = typeof obj.url === 'string' ? sanitizeSafeUrl(obj.url) : '';
    if (!name || !url) continue;

    const desc = typeof obj.desc === 'string' ? obj.desc.trim().slice(0, 96) : '';
    const accentHex =
      typeof obj.accentHex === 'string' ? sanitizeAccentHex(obj.accentHex) : '#38bdf8';

    items.push({
      id,
      name,
      ...(desc ? { desc } : {}),
      url,
      accentHex,
    });
  }

  return items;
}

function sanitizeWidgetItems(raw: unknown): DashboardWidgetItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seenIds = new Set<string>();
  const result: DashboardWidgetItem[] = [];
  let visibleCount = 0;

  for (const [idx, entry] of raw.slice(0, 20).entries()) {
    if (typeof entry !== 'object' || entry === null) continue;
    const obj = entry as Record<string, unknown>;
    const type = obj.type as DashboardWidgetType;
    if (!VALID_WIDGET_TYPES.has(type)) continue;

    const rawId = typeof obj.id === 'string' ? obj.id.trim().slice(0, 64) : '';
    const id = type === 'focus' || type === 'notes' ? type : rawId || `widget-${idx}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const requestedVisible = Boolean(obj.visible);
    const visible = requestedVisible && visibleCount < MAX_VISIBLE_WIDGETS;
    if (visible) visibleCount += 1;

    if (type === 'links') {
      const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 48) : 'Links';
      result.push({
        id,
        type,
        visible,
        title: title || 'Links',
        items: sanitizeWidgetLinkItems(obj.items),
      });
    } else {
      result.push({ id, type, visible });
    }
  }

  return result;
}

export function normalizeWidgetVisibility(input: unknown): WidgetVisibility {
  if (typeof input !== 'object' || input === null) {
    return { ...DEFAULT_WIDGET_VISIBILITY };
  }

  const record = input as Record<string, unknown>;
  const locale: LocaleCode | undefined =
    record.locale === 'en' || record.locale === 'vi' ? record.locale : undefined;
  const clockFormat: ClockFormat | undefined =
    record.clockFormat === '12h' || record.clockFormat === '24h' ? record.clockFormat : undefined;
  const showSeconds = typeof record.showSeconds === 'boolean' ? record.showSeconds : undefined;
  const showQuickBangs =
    typeof record.showQuickBangs === 'boolean' ? record.showQuickBangs : undefined;
  const openInNewTab = typeof record.openInNewTab === 'boolean' ? record.openInNewTab : undefined;
  const weatherLocation = sanitizeWeatherLocation(record.weatherLocation);
  const customBangs = sanitizeCustomBangs(record.customBangs);
  const widgetItems = sanitizeWidgetItems(record.widgetItems);

  const normalized: WidgetVisibility = {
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

  if (locale !== undefined) normalized.locale = locale;
  if (clockFormat !== undefined) normalized.clockFormat = clockFormat;
  if (showSeconds !== undefined) normalized.showSeconds = showSeconds;
  if (showQuickBangs !== undefined) normalized.showQuickBangs = showQuickBangs;
  if (openInNewTab !== undefined) normalized.openInNewTab = openInNewTab;
  if (weatherLocation !== undefined) normalized.weatherLocation = weatherLocation;
  if (customBangs !== undefined) normalized.customBangs = customBangs;
  if (widgetItems !== undefined) normalized.widgetItems = widgetItems;

  return normalized;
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
