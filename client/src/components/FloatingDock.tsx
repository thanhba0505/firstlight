'use client';

import type { FormEvent, MouseEvent as ReactMouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Plus, Star, Trash2, X } from 'lucide-react';
import type { BookmarkItem, MoodId } from '@/lib/types';

interface FloatingDockProps {
  mood: MoodId;
  motionPaused: boolean;
  bookmarks: BookmarkItem[];
  onAddBookmark: (bookmark: Omit<BookmarkItem, 'id' | 'sortOrder'>) => void;
  onRenameBookmark: (id: string) => void;
  onDeleteBookmark: (id: string) => void;
}

const ACCENT_SWATCHES = ['#fbbf24', '#38bdf8', '#34d399', '#f472b6', '#a5b4fc', '#fb923c'];

export function FloatingDock({
  mood,
  motionPaused,
  bookmarks,
  onAddBookmark,
  onRenameBookmark,
  onDeleteBookmark,
}: FloatingDockProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [contextItem, setContextItem] = useState<BookmarkItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [accentHex, setAccentHex] = useState('#fbbf24');
  const dockRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!contextItem && !addOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (dockRootRef.current && !dockRootRef.current.contains(e.target as Node)) {
        setContextItem(null);
        setAddOpen(false);
      }
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContextItem(null);
        setAddOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextItem, addOpen]);

  const isLight = mood === 'daylight';

  const handleContextMenu = (e: ReactMouseEvent<HTMLDivElement>, item: BookmarkItem) => {
    e.preventDefault();
    setAddOpen(false);
    setContextItem((prev) => (prev?.id === item.id ? null : item));
  };

  const handleAddSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanLabel = label.trim();
    const cleanUrl = url.trim();
    if (!cleanLabel || !cleanUrl) return;

    const normalizedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
    const glyph =
      cleanLabel
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 2)
        .toUpperCase() || 'LK';

    onAddBookmark({
      label: cleanLabel.slice(0, 32),
      glyph,
      url: normalizedUrl,
      accentHex,
    });
    setLabel('');
    setUrl('');
    setAddOpen(false);
  };

  const getScaleStyle = (idx: number): string => {
    if (motionPaused || hoveredIdx === null) return 'translateY(0) scale(1)';
    const dist = Math.abs(idx - hoveredIdx);
    if (dist === 0) return 'translateY(-8px) scale(1.14)';
    if (dist === 1) return 'translateY(-3px) scale(1.05)';
    return 'translateY(0) scale(1)';
  };

  return (
    <div ref={dockRootRef} className="relative z-30 flex flex-col items-center">
      {contextItem ? (
        <div
          className="fl-glass-elevated absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 w-56 rounded-2xl p-2 flex flex-col gap-1"
          role="menu"
          aria-label="Tùy chỉnh lối tắt"
        >
          <div
            className="flex items-center justify-between px-2.5 py-1 text-xs"
            style={{ color: 'var(--fl-text-muted)' }}
          >
            <span className="truncate font-medium">{contextItem.label}</span>
            <button
              type="button"
              onClick={() => setContextItem(null)}
              className="cursor-pointer hover:opacity-100 opacity-70"
              aria-label="Đóng menu"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <a
            href={contextItem.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setContextItem(null)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Mở trong tab mới</span>
          </a>
          <button
            type="button"
            onClick={() => {
              onRenameBookmark(contextItem.id);
              setContextItem(null);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 cursor-pointer text-left"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            <Star className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
            <span>Gắn / bỏ sao nổi bật</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onDeleteBookmark(contextItem.id);
              setContextItem(null);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-rose-500/15 text-rose-400 cursor-pointer text-left"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa lối tắt</span>
          </button>
        </div>
      ) : null}

      {addOpen ? (
        <form
          onSubmit={handleAddSubmit}
          className="fl-glass-elevated absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 w-72 rounded-2xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              Thêm lối tắt vào Dock
            </span>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="cursor-pointer opacity-70 hover:opacity-100"
              aria-label="Đóng biểu mẫu thêm lối tắt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Tên (vd: Claude, Docs...)"
            required
            className="px-3 py-2 rounded-xl text-xs border bg-transparent outline-none"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL (vd: claude.ai)"
            required
            className="px-3 py-2 rounded-xl text-xs border bg-transparent outline-none"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccentHex(hex)}
                  className="w-5 h-5 rounded-full cursor-pointer border-2"
                  style={{
                    background: hex,
                    borderColor: accentHex === hex ? '#ffffff' : 'transparent',
                  }}
                  aria-label={`Chọn màu ${hex}`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
              style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
            >
              Lưu
            </button>
          </div>
        </form>
      ) : null}

      <div
        onPointerLeave={() => setHoveredIdx(null)}
        className="fl-glass rounded-[26px] px-4 py-3 flex flex-wrap items-end justify-center gap-3 max-w-full overflow-visible"
      >
        {bookmarks.map((item, idx) => {
          const lightOverride = ['#f8fafc', '#cbd5e1', '#e2e8f0'].includes(
            item.accentHex.toLowerCase(),
          );
          const glyphColor = isLight && lightOverride ? '#0f172a' : item.accentHex;

          return (
            <div
              key={item.id}
              onPointerEnter={() => setHoveredIdx(idx)}
              onContextMenu={(e) => handleContextMenu(e, item)}
              style={{ transform: getScaleStyle(idx) }}
              className="dock-tile flex flex-col items-center gap-1.5 shrink-0"
            >
              <span
                role="tooltip"
                className="dock-tip fl-glass-elevated absolute bottom-full mb-2.5 left-1/2 z-50 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium"
                style={{ color: 'var(--fl-text-pri)' }}
              >
                {item.label}
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-2xl flex items-center justify-center border transition-all hover:border-[var(--fl-accent-ring)]"
                style={{
                  background: 'var(--fl-solid)',
                  borderColor: 'var(--fl-border)',
                }}
                title={`${item.label} · Chuột phải để tùy chỉnh`}
              >
                <span className="mono text-xs font-semibold" style={{ color: glyphColor }}>
                  {item.glyph}
                </span>
              </a>
              <span
                className="text-xs max-w-[64px] truncate"
                style={{ color: 'var(--fl-text-sec)' }}
              >
                {item.label}
              </span>
            </div>
          );
        })}

        <div
          onPointerEnter={() => setHoveredIdx(bookmarks.length)}
          style={{ transform: getScaleStyle(bookmarks.length) }}
          className="dock-tile flex flex-col items-center gap-1.5 shrink-0"
        >
          <span
            role="tooltip"
            className="dock-tip fl-glass-elevated absolute bottom-full mb-2.5 left-1/2 z-50 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            Thêm lối tắt
          </span>
          <button
            type="button"
            onClick={() => {
              setContextItem(null);
              setAddOpen((prev) => !prev);
            }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center border border-dashed cursor-pointer transition-all hover:border-[var(--fl-accent-ring)]"
            style={{
              background: 'transparent',
              borderColor: 'var(--fl-border)',
              color: 'var(--fl-text-sec)',
            }}
            aria-label="Thêm lối tắt mới"
          >
            <Plus className="w-4 h-4" />
          </button>
          <span className="text-xs" style={{ color: 'var(--fl-text-muted)' }}>
            Thêm
          </span>
        </div>
      </div>
    </div>
  );
}
