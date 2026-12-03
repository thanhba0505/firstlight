import {
  clampNumber,
  normalizeWidgetVisibility,
  normalizeWorkspaces,
  resolveNextRevision,
  sanitizeAccentHex,
  sanitizeFxPreset,
  sanitizeMood,
  sanitizeSafeUrl,
} from './sync-merge.util';

describe('sync-merge.util', () => {
  it('sanitizes bookmark URLs and blocks javascript: protocol injection', () => {
    expect(sanitizeSafeUrl('github.com/thanhba0505')).toBe('https://github.com/thanhba0505');
    expect(sanitizeSafeUrl('http://localhost:6100')).toBe('http://localhost:6100/');
    expect(sanitizeSafeUrl('javascript:alert(1)')).toBe('https://example.com');
    expect(sanitizeSafeUrl('data:text/html,evil')).toBe('https://example.com');
  });

  it('clamps numeric preferences and validates moods, presets, and colors', () => {
    expect(clampNumber(200, 30, 150)).toBe(150);
    expect(clampNumber(10, 30, 150)).toBe(30);
    expect(sanitizeMood('dusk')).toBe('dusk');
    expect(sanitizeMood('invalid')).toBe('dawn');
    expect(sanitizeFxPreset('aurora')).toBe('aurora');
    expect(sanitizeFxPreset('unknown')).toBe('rays');
    expect(sanitizeAccentHex('#38bdf8')).toBe('#38bdf8');
    expect(sanitizeAccentHex('red')).toBe('#f59e0b');
  });

  it('deduplicates workspace slugs and strips empty focus tasks', () => {
    const normalized = normalizeWorkspaces([
      {
        slug: 'Dev!',
        name: 'Development',
        sortOrder: 0,
        bookmarks: [
          {
            id: '1',
            label: 'GitHub',
            glyph: 'gh',
            url: 'github.com',
            accentHex: '#38bdf8',
            sortOrder: 0,
          },
        ],
        focusTasks: [
          { id: 't1', text: '  Ship Firstlight  ', isDone: false, sortOrder: 0 },
          { id: 't2', text: '   ', isDone: false, sortOrder: 1 },
        ],
      },
      {
        slug: 'dev',
        name: 'Duplicate',
        sortOrder: 1,
        bookmarks: [],
        focusTasks: [],
      },
    ]);

    expect(normalized).toHaveLength(1);
    expect(normalized[0].slug).toBe('dev');
    expect(normalized[0].bookmarks[0].glyph).toBe('GH');
    expect(normalized[0].focusTasks).toHaveLength(1);
    expect(normalized[0].focusTasks[0].text).toBe('Ship Firstlight');
  });

  it('fills missing widget visibility flags and increments revisions monotonically', () => {
    const vis = normalizeWidgetVisibility({
      solar: false,
      grain: false,
      locale: 'en',
      clockFormat: '12h',
      showSeconds: true,
      showQuickBangs: false,
      weatherLocation: { name: 'Hà Nội', lat: 21.0285, lon: 105.8542 },
      customBangs: [
        { code: 'gpt', name: 'ChatGPT', urlTemplate: 'chatgpt.com/?q=' },
        { code: '!gpt', name: 'Duplicate', urlTemplate: 'https://example.com' },
      ],
    });
    expect(vis.solar).toBe(false);
    expect(vis.grain).toBe(false);
    expect(vis.focus).toBe(true);
    expect(vis.locale).toBe('en');
    expect(vis.clockFormat).toBe('12h');
    expect(vis.showSeconds).toBe(true);
    expect(vis.showQuickBangs).toBe(false);
    expect(vis.weatherLocation?.name).toBe('Hà Nội');
    expect(vis.customBangs).toEqual([
      { code: '!gpt', name: 'ChatGPT', urlTemplate: 'https://chatgpt.com/?q=' },
    ]);
    expect(resolveNextRevision(null)).toBe(1);
    expect(resolveNextRevision(4)).toBe(5);
  });

  it('enforces max 10 visible widgetItems and sanitizes dynamic link URLs', () => {
    const rawItems = [
      { id: 'focus', type: 'focus', visible: true },
      { id: 'notes', type: 'notes', visible: true },
      ...Array.from({ length: 10 }, (_, idx) => ({
        id: `links-${idx}`,
        type: 'links',
        visible: true,
        title: `Group ${idx}`,
        items: [
          {
            id: `l-${idx}`,
            name: 'Unsafe',
            url: idx === 0 ? 'javascript:alert(1)' : 'notion.so',
            accentHex: '#38bdf8',
          },
        ],
      })),
    ];

    const vis = normalizeWidgetVisibility({ widgetItems: rawItems });
    expect(vis.widgetItems).toHaveLength(12);
    expect(vis.widgetItems?.filter((w) => w.visible)).toHaveLength(10);
    expect(vis.widgetItems?.[2]?.items?.[0]?.url).toBe('https://example.com');
    expect(vis.widgetItems?.[3]?.items?.[0]?.url).toBe('https://notion.so/');
  });
});
