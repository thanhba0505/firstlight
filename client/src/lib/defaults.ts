import type {
  FxPresetId,
  MoodId,
  SearchEngineName,
  StartpageSnapshot,
  WidgetVisibility,
  WorkspaceItem,
} from './types';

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
    description: 'Giấy Alabaster ấm ban ngày, thẻ kính trắng mờ sắc nét & gợn nước ánh hổ phách.',
    previewBg: 'linear-gradient(155deg,#fef3c7 0%,#f6f4ef 48%,#e0f2fe 100%)',
    cardBg: 'rgba(255,255,255,0.86)',
    border: 'rgba(15,23,42,0.11)',
    textPri: '#0f172a',
    textSec: '#475569',
    accent: '#d97706',
    swatches: ['#F6F4EF', '#D97706', '#0284C7'],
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

export const DEFAULT_WIDGET_VISIBILITY: WidgetVisibility = {
  solar: true,
  tilt: true,
  capsule: true,
  focus: true,
  notes: true,
  eco: true,
  grain: true,
  weather: true,
};

export function resolveCircadianMood(date: Date = new Date()): MoodId {
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins >= 300 && mins < 510) return 'dawn';
  if (mins >= 510 && mins < 1020) return 'daylight';
  if (mins >= 1020 && mins < 1170) return 'dusk';
  return 'midnight';
}

export function createDefaultWorkspaces(): WorkspaceItem[] {
  const wonderlabUrl = process.env.NEXT_PUBLIC_WONDERLAB_URL ?? 'http://localhost:4100';
  const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:5100';
  const gitpulseUrl = process.env.NEXT_PUBLIC_GITPULSE_URL ?? 'http://localhost:6100';

  return [
    {
      slug: 'dev',
      name: 'Dev',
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
          url: gitpulseUrl,
          accentHex: '#38bdf8',
          sortOrder: 1,
        },
        {
          id: 'wl',
          label: 'Wonderlab',
          glyph: 'WL',
          url: wonderlabUrl,
          accentHex: '#34d399',
          sortOrder: 2,
        },
        {
          id: 'gw',
          label: 'Gateway',
          glyph: 'GW',
          url: gatewayUrl,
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
          id: 'ln',
          label: 'Linear',
          glyph: 'LN',
          url: 'https://linear.app',
          accentHex: '#a5b4fc',
          sortOrder: 6,
        },
      ],
      focusTasks: [
        { id: 'dev-t1', text: 'Review open PRs trên Git Pulse', isDone: true, sortOrder: 0 },
        {
          id: 'dev-t2',
          text: 'Thử giữ chuột tạo xoáy & thả bung tia sáng',
          isDone: false,
          sortOrder: 1,
        },
        { id: 'dev-t3', text: 'Bật Focus Audio + Pomodoro 25 phút', isDone: false, sortOrder: 2 },
      ],
    },
    {
      slug: 'work',
      name: 'Work',
      sortOrder: 1,
      bookmarks: [
        {
          id: 'gm',
          label: 'Gmail',
          glyph: 'GM',
          url: 'https://mail.google.com',
          accentHex: '#fb7185',
          sortOrder: 0,
        },
        {
          id: 'sl',
          label: 'Slack',
          glyph: 'SL',
          url: 'https://slack.com',
          accentHex: '#34d399',
          sortOrder: 1,
        },
        {
          id: 'cal',
          label: 'Calendar',
          glyph: 'CL',
          url: 'https://calendar.google.com',
          accentHex: '#38bdf8',
          sortOrder: 2,
        },
        {
          id: 'pb',
          label: 'Parabol',
          glyph: 'PB',
          url: 'https://parabol.co',
          accentHex: '#c084fc',
          sortOrder: 3,
        },
        {
          id: 'nt',
          label: 'Notion',
          glyph: 'NT',
          url: 'https://notion.so',
          accentHex: '#fbbf24',
          sortOrder: 4,
        },
      ],
      focusTasks: [
        { id: 'work-t1', text: 'Gửi Daily Standup lúc 09:00', isDone: true, sortOrder: 0 },
        { id: 'work-t2', text: 'Đồng bộ sprint review chiều thứ Tư', isDone: false, sortOrder: 1 },
      ],
    },
    {
      slug: 'personal',
      name: 'Personal',
      sortOrder: 2,
      bookmarks: [
        {
          id: 'yt',
          label: 'YouTube',
          glyph: 'YT',
          url: 'https://youtube.com',
          accentHex: '#f87171',
          sortOrder: 0,
        },
        {
          id: 'sp',
          label: 'Spotify',
          glyph: 'SP',
          url: 'https://open.spotify.com',
          accentHex: '#4ade80',
          sortOrder: 1,
        },
        {
          id: 'ph',
          label: 'Photos',
          glyph: 'PH',
          url: 'https://photos.google.com',
          accentHex: '#fbbf24',
          sortOrder: 2,
        },
        {
          id: 'mp',
          label: 'Maps',
          glyph: 'MP',
          url: 'https://maps.google.com',
          accentHex: '#38bdf8',
          sortOrder: 3,
        },
      ],
      focusTasks: [
        { id: 'per-t1', text: 'Chạy bộ 5km lúc 17:30', isDone: false, sortOrder: 0 },
        { id: 'per-t2', text: 'Đọc 20 trang sách buổi tối', isDone: false, sortOrder: 1 },
      ],
    },
    {
      slug: 'reading',
      name: 'Reading',
      sortOrder: 3,
      bookmarks: [
        {
          id: 'hn',
          label: 'Hacker News',
          glyph: 'HN',
          url: 'https://news.ycombinator.com',
          accentHex: '#fb923c',
          sortOrder: 0,
        },
        {
          id: 'mdn',
          label: 'MDN Docs',
          glyph: 'MD',
          url: 'https://developer.mozilla.org',
          accentHex: '#38bdf8',
          sortOrder: 1,
        },
        {
          id: 'webdev',
          label: 'web.dev',
          glyph: 'WD',
          url: 'https://web.dev',
          accentHex: '#34d399',
          sortOrder: 2,
        },
        {
          id: 'ar',
          label: 'Are.na',
          glyph: 'AR',
          url: 'https://are.na',
          accentHex: '#e2e8f0',
          sortOrder: 3,
        },
      ],
      focusTasks: [
        { id: 'read-t1', text: 'Đọc spec CSS Anchor Positioning', isDone: true, sortOrder: 0 },
        {
          id: 'read-t2',
          text: 'Lưu 3 bài về OKLCH & View Transitions',
          isDone: false,
          sortOrder: 1,
        },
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
    audioVolume: 45,
    searchEngine: 'Google',
    zenIntention: 'Giữ nhịp chậm rãi, hoàn thành một việc quan trọng nhất.',
    activeWorkspaceSlug: 'dev',
    scratchpad:
      '• Bấm giữ chuột để tụ xoáy ánh sáng, thả ra để bung tỏa\n• Phím tắt: 1–4 đổi Workspace · E đổi FX · T đổi Theme · Z Zen Mode · ⌘K tìm nhanh',
    widgetVisibility: { ...DEFAULT_WIDGET_VISIBILITY },
    workspaces: createDefaultWorkspaces(),
    updatedAt: new Date().toISOString(),
  };
}
