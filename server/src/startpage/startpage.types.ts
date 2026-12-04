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
  capsule: boolean;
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

export interface StartpageMetaResponse {
  revision: number;
  updatedAt: string | null;
}

export interface BookmarkSnapshot {
  id: string;
  label: string;
  glyph: string;
  url: string;
  accentHex: string;
  sortOrder: number;
}

export interface FocusTaskSnapshot {
  id: string;
  text: string;
  isDone: boolean;
  sortOrder: number;
}

export interface WorkspaceSnapshot {
  slug: string;
  name: string;
  sortOrder: number;
  bookmarks: BookmarkSnapshot[];
  focusTasks: FocusTaskSnapshot[];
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
  audioVolume: number;
  searchEngine: SearchEngineName;
  zenIntention: string;
  activeWorkspaceSlug: string;
  scratchpad: string;
  widgetVisibility: WidgetVisibility;
  workspaces: WorkspaceSnapshot[];
  updatedAt: string;
}
