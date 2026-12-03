'use client';

import type { KeyboardEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import type { FirstlightDict } from '@/lib/i18n';
import { openDestinationUrl } from '@/lib/navigation';
import type { BookmarkItem, SearchBangItem } from '@/lib/types';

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
  quickBangs: SearchBangItem[];
  motionPaused: boolean;
  openInNewTab: boolean;
  dict: FirstlightDict;
  onClose: () => void;
  onActivateBang: (code: string) => void;
  onCycleFxPreset: () => void;
  onOpenGallery: () => void;
  onToggleMotion: () => void;
  onToggleLocale: () => void;
  onOpenCustomize: () => void;
  onOpenAccount: () => void;
}

export function CommandPalette({
  open,
  bookmarks,
  quickBangs,
  motionPaused,
  openInNewTab,
  dict,
  onClose,
  onActivateBang,
  onCycleFxPreset,
  onOpenGallery,
  onToggleMotion,
  onToggleLocale,
  onOpenCustomize,
  onOpenAccount,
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
      group: dict.palette.groupBookmarks,
      badge: bm.glyph,
      color: bm.accentHex,
      title: bm.label,
      subtitle: bm.url,
      hint: dict.palette.openHint,
      run: () => openDestinationUrl(bm.url, openInNewTab),
    }));

    const bangCmds: PaletteCommand[] = quickBangs.map((b) => ({
      id: `bang-${b.code}`,
      group: dict.palette.groupBangs,
      badge: b.code,
      color: '#fbbf24',
      title: dict.palette.searchOn(b.name),
      subtitle: dict.palette.bangSubtitle(b.code),
      hint: b.code,
      run: () => onActivateBang(b.code),
    }));

    const quickCmds: PaletteCommand[] = [
      {
        id: 'cmd-fx',
        group: dict.palette.groupActions,
        badge: '✦',
        color: '#fbbf24',
        title: dict.palette.actionFx,
        subtitle: dict.palette.actionFxSub,
        hint: 'E',
        run: onCycleFxPreset,
      },
      {
        id: 'cmd-gallery',
        group: dict.palette.groupActions,
        badge: '4T',
        color: '#fbbf24',
        title: dict.palette.actionThemes,
        subtitle: 'Dawn · Daylight · Golden Dusk · Midnight',
        hint: 'T',
        run: onOpenGallery,
      },
      {
        id: 'cmd-motion',
        group: dict.palette.groupActions,
        badge: 'M',
        color: '#38bdf8',
        title: motionPaused ? dict.palette.actionMotionOn : dict.palette.actionMotionOff,
        subtitle: 'Horizon Light Field',
        hint: 'M',
        run: onToggleMotion,
      },
      {
        id: 'cmd-lang',
        group: dict.palette.groupActions,
        badge: dict.locale.toUpperCase(),
        color: '#34d399',
        title: dict.palette.actionLanguage,
        subtitle: 'Tiếng Việt ↔ English',
        hint: 'VI/EN',
        run: onToggleLocale,
      },
      {
        id: 'cmd-account',
        group: dict.palette.groupActions,
        badge: 'AC',
        color: '#a78bfa',
        title: dict.palette.actionAccount,
        subtitle: dict.account.syncTitle,
        hint: 'User',
        run: onOpenAccount,
      },
      {
        id: 'cmd-customize',
        group: dict.palette.groupActions,
        badge: '⌘,',
        color: '#34d399',
        title: dict.palette.actionCustomize,
        subtitle: dict.customize.clockAndWeather,
        hint: '⌘,',
        run: onOpenCustomize,
      },
    ];

    return [...bookmarkCmds, ...bangCmds, ...quickCmds];
  }, [
    bookmarks,
    quickBangs,
    motionPaused,
    openInNewTab,
    dict,
    onActivateBang,
    onCycleFxPreset,
    onOpenGallery,
    onToggleMotion,
    onToggleLocale,
    onOpenCustomize,
    onOpenAccount,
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
            placeholder={dict.palette.placeholder}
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
              {dict.palette.empty}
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
