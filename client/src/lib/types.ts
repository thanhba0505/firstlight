export type MoodId = 'dawn' | 'daylight' | 'dusk' | 'midnight';
export type FxPresetId = 'rays' | 'firefly' | 'constellation' | 'aurora';
export type SearchEngineName = 'Google' | 'Perplexity' | 'GitHub' | 'DuckDuckGo';
export type SoundscapeId = 'rain' | 'wind' | 'brown' | null;

export interface WidgetVisibility {
  solar: boolean;
  tilt: boolean;
  capsule: boolean;
  focus: boolean;
  notes: boolean;
  eco: boolean;
  grain: boolean;
  weather: boolean;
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
  audioVolume: number;
  searchEngine: SearchEngineName;
  zenIntention: string;
  activeWorkspaceSlug: string;
  scratchpad: string;
  widgetVisibility: WidgetVisibility;
  workspaces: WorkspaceItem[];
  updatedAt: string;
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
  cached: boolean;
  fetchedAt: string;
}
