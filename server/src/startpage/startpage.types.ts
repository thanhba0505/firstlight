export type MoodId = 'dawn' | 'daylight' | 'dusk' | 'midnight';
export type FxPresetId = 'rays' | 'firefly' | 'constellation' | 'aurora';
export type SearchEngineName = 'Google' | 'Perplexity' | 'GitHub' | 'DuckDuckGo';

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
