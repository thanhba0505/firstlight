export type MoodId = 'dawn' | 'daylight' | 'dusk' | 'midnight';
export type FxPresetId = 'rays' | 'firefly' | 'constellation' | 'aurora';
export type SearchEngineName = 'Google' | 'Perplexity' | 'GitHub' | 'DuckDuckGo';
export type LocaleCode = 'vi' | 'en';
export type ClockFormat = '24h' | '12h';

export interface WeatherLocation {
  name: string;
  lat: number;
  lon: number;
}

export interface SearchBangItem {
  code: string;
  name: string;
  urlTemplate: string;
}

export type DashboardWidgetType = 'focus' | 'notes' | 'links';

export interface WidgetLinkItem {
  id: string;
  name: string;
  desc?: string;
  url: string;
  accentHex?: string;
}

export interface DashboardWidgetItem {
  id: string;
  type: DashboardWidgetType;
  visible: boolean;
  title?: string;
  items?: WidgetLinkItem[];
}

export interface WidgetVisibility {
  solar: boolean;
  tilt: boolean;
  focus: boolean;
  notes: boolean;
  eco: boolean;
  grain: boolean;
  weather: boolean;
  locale?: LocaleCode;
  clockFormat?: ClockFormat;
  showSeconds?: boolean;
  showQuickBangs?: boolean;
  openInNewTab?: boolean;
  weatherLocation?: WeatherLocation | null;
  customBangs?: SearchBangItem[];
  widgetItems?: DashboardWidgetItem[];
}

export interface StartpageMeta {
  revision: number;
  updatedAt: string | null;
}

export interface BookmarkItem {
  id: string;
  label: string;
  glyph: string;
  url: string;
  accentHex: string;
  sortOrder: number;
}

export interface FocusTaskItem {
  id: string;
  text: string;
  isDone: boolean;
  sortOrder: number;
}

export interface WorkspaceItem {
  slug: string;
  name: string;
  sortOrder: number;
  bookmarks: BookmarkItem[];
  focusTasks: FocusTaskItem[];
}

export interface StartpageSnapshot {
  schemaVersion: number;
  revision: number;
  mood: MoodId;
  autoCircadian: boolean;
  fxPreset: FxPresetId;
  motionPaused: boolean;
  motionAmplitude: number;
  blurPx: number;
  surfaceOpacity: number;
  searchEngine: SearchEngineName;
  activeWorkspaceSlug: string;
  scratchpad: string;
  widgetVisibility: WidgetVisibility;
  workspaces: WorkspaceItem[];
  updatedAt: string;
}

export interface CacheMeta {
  userId: string | null;
  lastSyncedAt: string | null;
}

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: string;
  avatarUrl: string | null;
}

export interface WeatherData {
  temperatureC: number;
  weatherCode: number;
  conditionLabel: string;
  sunriseMinutes?: number;
  sunsetMinutes?: number;
  cached: boolean;
  fetchedAt: string;
}
