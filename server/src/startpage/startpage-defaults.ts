import { StartpageSnapshot, WidgetVisibility, WorkspaceSnapshot } from './startpage.types';

export const DEFAULT_WIDGET_VISIBILITY: WidgetVisibility = {
  solar: true,
  tilt: true,
  capsule: false,
  focus: true,
  notes: true,
  eco: true,
  grain: true,
  weather: true,
};

export function createDefaultWorkspaces(): WorkspaceSnapshot[] {
  return [
    {
      slug: 'main',
      name: 'Firstlight',
      sortOrder: 0,
      bookmarks: [
        {
          id: 'gg',
          label: 'Google',
          glyph: 'GG',
          url: 'https://www.google.com',
          accentHex: '#38bdf8',
          sortOrder: 0,
        },
        {
          id: 'yt',
          label: 'YouTube',
          glyph: 'YT',
          url: 'https://www.youtube.com',
          accentHex: '#fb7185',
          sortOrder: 1,
        },
        {
          id: 'gm',
          label: 'Gmail',
          glyph: 'GM',
          url: 'https://mail.google.com',
          accentHex: '#f97316',
          sortOrder: 2,
        },
        {
          id: 'ol',
          label: 'Outlook',
          glyph: 'OL',
          url: 'https://outlook.live.com',
          accentHex: '#60a5fa',
          sortOrder: 3,
        },
        {
          id: 'map',
          label: 'Google Maps',
          glyph: 'MAP',
          url: 'https://maps.google.com',
          accentHex: '#34d399',
          sortOrder: 4,
        },
        {
          id: 'gd',
          label: 'Google Dịch',
          glyph: 'GD',
          url: 'https://translate.google.com',
          accentHex: '#a78bfa',
          sortOrder: 5,
        },
        {
          id: 'gh',
          label: 'GitHub',
          glyph: 'GH',
          url: 'https://github.com',
          accentHex: '#f8fafc',
          sortOrder: 6,
        },
      ],
      focusTasks: [
        { id: 'task-1', text: 'Review open PRs trên Git Pulse', isDone: true, sortOrder: 0 },
        {
          id: 'task-2',
          text: 'Hoàn thiện công việc quan trọng nhất trong ngày',
          isDone: false,
          sortOrder: 1,
        },
        { id: 'task-3', text: 'Ghi chú ý tưởng mới vào Scratchpad', isDone: false, sortOrder: 2 },
      ],
    },
  ];
}

export function createDefaultSnapshot(): StartpageSnapshot {
  return {
    schemaVersion: 1,
    revision: 1,
    mood: 'dawn',
    autoCircadian: false,
    fxPreset: 'rays',
    motionPaused: false,
    motionAmplitude: 100,
    blurPx: 24,
    surfaceOpacity: 72,
    audioVolume: 0,
    searchEngine: 'Google',
    zenIntention: '',
    activeWorkspaceSlug: 'main',
    scratchpad: '• Phím tắt: F tìm kiếm · T đổi giao diện · E đổi hiệu ứng · ⌘, tùy biến',
    widgetVisibility: { ...DEFAULT_WIDGET_VISIBILITY },
    workspaces: createDefaultWorkspaces(),
    updatedAt: new Date().toISOString(),
  };
}
