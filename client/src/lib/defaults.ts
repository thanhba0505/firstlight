import type {
  DashboardWidgetItem,
  FxPresetId,
  MoodId,
  SearchBangItem,
  SearchEngineName,
  StartpageSnapshot,
  WeatherLocation,
  WidgetVisibility,
  WorkspaceItem,
} from './types';

export const MAX_VISIBLE_WIDGETS = 10;
export const MAX_TOTAL_WIDGETS = 20;

export const WIDGET_ACCENT_SWATCHES = [
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#a78bfa',
  '#f97316',
];

export interface MoodMeta {
  id: MoodId;
  label: string;
  window: string;
  sampleTime: string;
  greeting: string;
  description: string;
  previewBg: string;
  cardBg: string;
  border: string;
  textPri: string;
  textSec: string;
  accent: string;
  swatches: [string, string, string];
}

export const MOOD_ORDER: MoodId[] = ['dawn', 'daylight', 'dusk', 'midnight'];

export const MOOD_META: Record<MoodId, MoodMeta> = {
  dawn: {
    id: 'dawn',
    label: 'Dawn',
    window: '05:00 – 08:30',
    sampleTime: '06:15',
    greeting: 'Chào bình minh mới',
    description: 'Midnight Slate sâu kết hợp quầng hổ phách bình minh & tia sáng bay theo con trỏ.',
    previewBg: 'linear-gradient(155deg,#2a2016 0%,#0e1626 42%,#070c14 100%)',
    cardBg: 'rgba(19,28,43,0.78)',
    border: 'rgba(255,255,255,0.13)',
    textPri: '#f8fafc',
    textSec: '#94a3b8',
    accent: '#fbbf24',
    swatches: ['#0B111B', '#F59E0B', '#38BDF8'],
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    window: '08:30 – 17:00',
    sampleTime: '10:42',
    greeting: 'Tập trung nhẹ nhàng buổi sáng',
    description: 'Vịnh ngọc lam trầm mát mắt cho ban ngày, sắc nét mà không gây chói.',
    previewBg: 'linear-gradient(155deg,#163035 0%,#10252a 52%,#0b1b1f 100%)',
    cardBg: 'rgba(21,47,53,0.82)',
    border: 'rgba(153,246,228,0.15)',
    textPri: '#f0fdfa',
    textSec: '#99c2c6',
    accent: '#2dd4bf',
    swatches: ['#10252A', '#2DD4BF', '#FCD34D'],
  },
  dusk: {
    id: 'dusk',
    label: 'Golden Dusk',
    window: '17:00 – 19:30',
    sampleTime: '18:10',
    greeting: 'Chiều dịu lại rồi — tổng kết ngày thôi',
    description:
      'Chàm tím hoàng hôn cùng ánh cam đất ấm áp, cực thư giãn cho giờ chốt việc cuối ngày.',
    previewBg: 'linear-gradient(155deg,#431d19 0%,#1e1530 46%,#0b0b16 100%)',
    cardBg: 'rgba(28,24,46,0.78)',
    border: 'rgba(255,255,255,0.13)',
    textPri: '#faf5ff',
    textSec: '#b4a8c7',
    accent: '#fb923c',
    swatches: ['#141123', '#FB923C', '#C084FC'],
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    window: '19:30 – 05:00',
    sampleTime: '23:20',
    greeting: 'Không gian dịu mắt cho đêm muộn',
    description:
      'Obsidian tối tĩnh lặng với ánh trăng xanh lam nhạt, giảm độ chói tối đa khi làm đêm.',
    previewBg: 'linear-gradient(155deg,#111c2d 0%,#060910 52%,#04060a 100%)',
    cardBg: 'rgba(15,22,36,0.80)',
    border: 'rgba(255,255,255,0.10)',
    textPri: '#e2e8f0',
    textSec: '#7c8ea6',
    accent: '#7dd3fc',
    swatches: ['#060910', '#7DD3FC', '#64748B'],
  },
};

export const FX_ORDER: FxPresetId[] = ['rays', 'firefly', 'constellation', 'aurora'];

export const FX_LABELS: Record<FxPresetId, { label: string; desc: string }> = {
  rays: { label: 'Dawn Rays', desc: 'Tia sáng sao băng & sao 4 cánh' },
  firefly: { label: 'Firefly', desc: 'Đom đóm quầng sáng mềm' },
  constellation: { label: 'Constellation', desc: 'Mạng lưới chòm sao' },
  aurora: { label: 'Aurora', desc: 'Dải lụa cực quang' },
};

export const SEARCH_ENGINES: Record<
  SearchEngineName,
  { name: SearchEngineName; urlTemplate: string }
> = {
  Google: { name: 'Google', urlTemplate: 'https://www.google.com/search?q=' },
  Perplexity: { name: 'Perplexity', urlTemplate: 'https://www.perplexity.ai/search?q=' },
  GitHub: { name: 'GitHub', urlTemplate: 'https://github.com/search?q=' },
  DuckDuckGo: { name: 'DuckDuckGo', urlTemplate: 'https://duckduckgo.com/?q=' },
};

export const SEARCH_BANGS: Record<string, { code: string; name: string; urlTemplate: string }> = {
  '!gh': { code: '!gh', name: 'GitHub', urlTemplate: 'https://github.com/search?q=' },
  '!yt': {
    code: '!yt',
    name: 'YouTube',
    urlTemplate: 'https://www.youtube.com/results?search_query=',
  },
  '!mdn': {
    code: '!mdn',
    name: 'MDN Docs',
    urlTemplate: 'https://developer.mozilla.org/en-US/search?q=',
  },
  '!ai': { code: '!ai', name: 'Perplexity', urlTemplate: 'https://www.perplexity.ai/search?q=' },
  '!g': { code: '!g', name: 'Google', urlTemplate: 'https://www.google.com/search?q=' },
  '!ddg': { code: '!ddg', name: 'DuckDuckGo', urlTemplate: 'https://duckduckgo.com/?q=' },
};

export const DEFAULT_QUICK_BANGS: SearchBangItem[] = [
  { code: '!gh', name: 'GitHub', urlTemplate: 'https://github.com/search?q=' },
  { code: '!ai', name: 'Perplexity', urlTemplate: 'https://www.perplexity.ai/search?q=' },
  { code: '!mdn', name: 'MDN Docs', urlTemplate: 'https://developer.mozilla.org/en-US/search?q=' },
  { code: '!yt', name: 'YouTube', urlTemplate: 'https://www.youtube.com/results?search_query=' },
];

export const PRESET_WEATHER_CITIES: WeatherLocation[] = [
  { name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297 },
  { name: 'Hà Nội', lat: 21.0285, lon: 105.8542 },
  { name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { name: 'San Francisco', lat: 37.7749, lon: -122.4194 },
  { name: 'London', lat: 51.5072, lon: -0.1276 },
];

export const DEFAULT_WIDGET_VISIBILITY: WidgetVisibility = {
  solar: true,
  tilt: true,
  focus: true,
  notes: true,
  eco: true,
  grain: true,
  weather: true,
  locale: 'vi',
  clockFormat: '24h',
  showSeconds: false,
  showQuickBangs: true,
  openInNewTab: false,
  weatherLocation: null,
};

export function resolveCircadianMood(date: Date = new Date()): MoodId {
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins >= 300 && mins < 510) return 'dawn';
  if (mins >= 510 && mins < 1020) return 'daylight';
  if (mins >= 1020 && mins < 1170) return 'dusk';
  return 'midnight';
}

export function createDefaultPrismHubWidget(visible = true): DashboardWidgetItem {
  const gitpulseUrl = process.env.NEXT_PUBLIC_GITPULSE_URL ?? 'http://localhost:6100';
  const wonderlabUrl = process.env.NEXT_PUBLIC_WONDERLAB_URL ?? 'http://localhost:4100';
  const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:5100';

  return {
    id: 'prism-hub',
    type: 'links',
    visible,
    title: 'Prism Hub',
    items: [
      {
        id: 'prism-git-pulse',
        name: 'Git Pulse',
        desc: 'PR & Standup',
        url: gitpulseUrl,
        accentHex: '#38bdf8',
      },
      {
        id: 'prism-wonderlab',
        name: 'Wonderlab',
        desc: 'Interactive Science Lab',
        url: wonderlabUrl,
        accentHex: '#34d399',
      },
      {
        id: 'prism-gateway',
        name: 'Central Gateway',
        desc: 'Account & IAM',
        url: gatewayUrl,
        accentHex: '#fbbf24',
      },
    ],
  };
}

export function createDefaultWidgetItems(visibility?: {
  focus?: boolean;
  notes?: boolean;
  eco?: boolean;
}): DashboardWidgetItem[] {
  return [
    { id: 'focus', type: 'focus', visible: visibility?.focus ?? true },
    { id: 'notes', type: 'notes', visible: visibility?.notes ?? true },
    createDefaultPrismHubWidget(visibility?.eco ?? true),
  ];
}

export function resolveWidgetItems(visibility: WidgetVisibility): DashboardWidgetItem[] {
  const raw = visibility.widgetItems;
  if (!Array.isArray(raw) || raw.length === 0) {
    return createDefaultWidgetItems(visibility);
  }

  const result: DashboardWidgetItem[] = [];
  const seenIds = new Set<string>();
  let visibleCount = 0;

  for (const item of raw.slice(0, MAX_TOTAL_WIDGETS)) {
    if (!item || typeof item.id !== 'string' || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    const visible = Boolean(item.visible) && visibleCount < MAX_VISIBLE_WIDGETS;
    if (visible) visibleCount += 1;
    result.push({
      ...item,
      visible,
      items: item.type === 'links' ? (item.items ?? []) : undefined,
    });
  }

  if (!seenIds.has('focus')) {
    const visible = Boolean(visibility.focus) && visibleCount < MAX_VISIBLE_WIDGETS;
    if (visible) visibleCount += 1;
    result.unshift({ id: 'focus', type: 'focus', visible });
  }
  if (!seenIds.has('notes')) {
    const visible = Boolean(visibility.notes) && visibleCount < MAX_VISIBLE_WIDGETS;
    if (visible) visibleCount += 1;
    result.splice(1, 0, { id: 'notes', type: 'notes', visible });
  }

  return result;
}

export function createDefaultWorkspaces(): WorkspaceItem[] {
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
          text: 'Hoàn thiện việc quan trọng nhất trong ngày',
          isDone: false,
          sortOrder: 1,
        },
        { id: 'task-3', text: 'Lưu ghi chú nhanh vào Scratchpad', isDone: false, sortOrder: 2 },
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
    searchEngine: 'Google',
    activeWorkspaceSlug: 'main',
    scratchpad: '• Phím tắt: F tìm kiếm · T đổi giao diện · E đổi hiệu ứng · ⌘, tùy biến',
    widgetVisibility: { ...DEFAULT_WIDGET_VISIBILITY },
    workspaces: createDefaultWorkspaces(),
    updatedAt: new Date().toISOString(),
  };
}
