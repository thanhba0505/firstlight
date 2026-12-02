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
          id: 'gh',
          label: 'GitHub',
          glyph: 'GH',
          url: 'https://github.com',
          accentHex: '#f8fafc',
          sortOrder: 0,
        },
        {
          id: 'gp',
          label: 'Git Pulse',
          glyph: 'GP',
          url: 'https://git-pulse-app.vercel.app',
          accentHex: '#38bdf8',
          sortOrder: 1,
        },
        {
          id: 'wl',
          label: 'Wonderlab',
          glyph: 'WL',
          url: 'https://wonderlab.io.vn',
          accentHex: '#34d399',
          sortOrder: 2,
        },
        {
          id: 'gw',
          label: 'Gateway',
          glyph: 'GW',
          url: 'https://central-gateway-client.vercel.app',
          accentHex: '#fbbf24',
          sortOrder: 3,
        },
        {
          id: 'vc',
          label: 'Vercel',
          glyph: '▲',
          url: 'https://vercel.com',
          accentHex: '#cbd5e1',
          sortOrder: 4,
        },
        {
          id: 'fg',
          label: 'Figma',
          glyph: 'FG',
          url: 'https://figma.com',
          accentHex: '#f472b6',
          sortOrder: 5,
        },
        {
          id: 'gm',
          label: 'Gmail',
          glyph: 'GM',
          url: 'https://mail.google.com',
          accentHex: '#fb7185',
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
    scratchpad:
      '• Phím tắt: / tìm kiếm · ⌘K bảng lệnh · T đổi nhịp sáng · E đổi hiệu ứng · ⌘, tùy biến',
    widgetVisibility: { ...DEFAULT_WIDGET_VISIBILITY },
    workspaces: createDefaultWorkspaces(),
    updatedAt: new Date().toISOString(),
  };
}
