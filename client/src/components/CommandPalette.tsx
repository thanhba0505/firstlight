'use client';

import type { KeyboardEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { SEARCH_BANGS } from '@/lib/defaults';
import type { BookmarkItem } from '@/lib/types';

interface PaletteCommand {
  id: string;
  group: string;
  badge: string;
  color: string;
  title: string;
  subtitle: string;
  hint: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  bookmarks: BookmarkItem[];
  motionPaused: boolean;
  zenMode: boolean;
  onClose: () => void;
  onActivateBang: (code: string) => void;
  onCycleFxPreset: () => void;
  onOpenGallery: () => void;
  onToggleMotion: () => void;
  onToggleZen: () => void;
  onOpenCustomize: () => void;
}

export function CommandPalette({
  open,
  bookmarks,
  motionPaused,
  zenMode,
  onClose,
  onActivateBang,
  onCycleFxPreset,
  onOpenGallery,
  onToggleMotion,
  onToggleZen,
  onOpenCustomize,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const commands = useMemo<PaletteCommand[]>(() => {
    const bookmarkCmds: PaletteCommand[] = bookmarks.map((bm) => ({
      id: `bm-${bm.id}`,
      group: 'Lối tắt & Bookmarks',
      badge: bm.glyph,
      color: bm.accentHex,
      title: bm.label,
      subtitle: bm.url,
      hint: '↵ Mở',
      run: () => window.open(bm.url, '_blank', 'noopener,noreferrer'),
    }));

    const bangCmds: PaletteCommand[] = Object.values(SEARCH_BANGS).map((b) => ({
      id: `bang-${b.code}`,
      group: 'Tìm nhanh (Search Bangs)',
      badge: b.code,
      color: '#fbbf24',
      title: `Tìm trên ${b.name}`,
      subtitle: `Kích hoạt chip ${b.code} trên Omnibar`,
      hint: 'Bang',
      run: () => onActivateBang(b.code),
    }));

    const quickCmds: PaletteCommand[] = [
      {
        id: 'cmd-fx',
        group: 'Hành động nhanh',
        badge: '✦',
        color: '#fbbf24',
        title: 'Đổi hiệu ứng chuột (Dawn Rays / Firefly / Constellation / Aurora)',
        subtitle: '5 trạng thái: Di · Đứng yên tụ · Giữ xoáy · Thả bung',
        hint: 'E',
        run: onCycleFxPreset,
      },
      {
        id: 'cmd-gallery',
        group: 'Hành động nhanh',
        badge: '4T',
        color: '#fbbf24',
        title: 'Mở Gallery so sánh 4 Themes',
        subtitle: 'Dawn · Daylight · Golden Dusk · Midnight',
        hint: 'View',
        run: onOpenGallery,
      },
      {
        id: 'cmd-motion',
        group: 'Hành động nhanh',
        badge: 'M',
        color: '#38bdf8',
        title: motionPaused ? 'Bật hiệu ứng nền & chuột' : 'Tạm dừng hiệu ứng nền & chuột',
        subtitle: 'Horizon Light Field v2',
        hint: 'M',
        run: onToggleMotion,
      },
      {
        id: 'cmd-zen',
        group: 'Hành động nhanh',
        badge: 'Z',
        color: '#94a3b8',
        title: zenMode ? 'Thoát Zen Mode' : 'Bật Zen Mode',
        subtitle: 'Thu gọn tiện ích, chỉ giữ đồng hồ & mục tiêu',
        hint: 'Z',
        run: onToggleZen,
      },
      {
        id: 'cmd-customize',
        group: 'Hành động nhanh',
        badge: '⌘,',
        color: '#34d399',
        title: 'Mở bảng Tùy biến không gian',
        subtitle: 'Độ mờ kính, biên độ FX, theme & JSON export',
        hint: '⌘,',
        run: onOpenCustomize,
      },
    ];

    return [...bookmarkCmds, ...bangCmds, ...quickCmds];
  }, [
    bookmarks,
    motionPaused,
    zenMode,
    onActivateBang,
    onCycleFxPreset,
    onOpenGallery,
    onToggleMotion,
    onToggleZen,
    onOpenCustomize,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.title.toLowerCase().includes(q) ||
        cmd.subtitle.toLowerCase().includes(q) ||
        cmd.badge.toLowerCase().includes(q),
    );
  }, [commands, query]);

  if (!open) return null;

  const safeIndex = activeIndex < filtered.length ? activeIndex : 0;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((safeIndex + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((safeIndex - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filtered[safeIndex];
      if (chosen) {
        onClose();
        chosen.run();
      }
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div className="fl-glass-elevated w-full max-w-[600px] rounded-[24px] overflow-hidden flex flex-col">
        <div
          className="px-4 py-3.5 border-b flex items-center gap-3"
          style={{ borderColor: 'var(--fl-border)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--fl-accent)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Tìm lối tắt, search bang hoặc lệnh nhanh..."
            className="flex-1 bg-transparent border-0 outline-none text-sm"
            style={{ color: 'var(--fl-text-pri)' }}
          />
          <span
            className="mono text-xs px-2 py-0.5 rounded-md"
            style={{ background: 'var(--fl-pill-hover)', color: 'var(--fl-text-muted)' }}
          >
            ESC
          </span>
        </div>

        <div className="p-2 max-h-[55vh] overflow-y-auto custom-scrollbar flex flex-col gap-0.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs" style={{ color: 'var(--fl-text-sec)' }}>
              Không tìm thấy kết quả phù hợp
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const showHeader = idx === 0 || filtered[idx - 1].group !== cmd.group;
              const selected = idx === safeIndex;
              return (
                <div key={cmd.id}>
                  {showHeader ? (
                    <div
                      className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--fl-text-muted)' }}
                    >
                      {cmd.group}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onClose();
                      cmd.run();
                    }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left cursor-pointer border transition-colors"
                    style={{
                      background: selected ? 'var(--fl-accent-soft)' : 'transparent',
                      borderColor: selected ? 'var(--fl-accent-ring)' : 'transparent',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 shrink-0 rounded-lg mono text-xs flex items-center justify-center border"
                        style={{
                          background: 'var(--fl-solid)',
                          borderColor: 'var(--fl-border-soft)',
                          color: cmd.color,
                        }}
                      >
                        {cmd.badge}
                      </span>
                      <div className="min-w-0">
                        <div
                          className="text-sm font-medium truncate"
                          style={{ color: 'var(--fl-text-pri)' }}
                        >
                          {cmd.title}
                        </div>
                        <div className="text-xs truncate" style={{ color: 'var(--fl-text-sec)' }}>
                          {cmd.subtitle}
                        </div>
                      </div>
                    </div>
                    <span
                      className="mono text-xs px-2 py-0.5 rounded-md shrink-0"
                      style={{
                        background: selected ? 'var(--fl-accent)' : 'var(--fl-pill-hover)',
                        color: selected ? 'var(--fl-on-accent)' : 'var(--fl-text-sec)',
                      }}
                    >
                      {cmd.hint}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
