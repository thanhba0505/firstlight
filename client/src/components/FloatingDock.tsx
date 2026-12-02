'use client';

import type { DragEvent, FormEvent, MouseEvent as ReactMouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import type { FirstlightDict } from '@/lib/i18n';
import type { BookmarkItem, MoodId } from '@/lib/types';

interface FloatingDockProps {
  mood: MoodId;
  motionPaused: boolean;
  bookmarks: BookmarkItem[];
  dict: FirstlightDict;
  onAddBookmark: (bookmark: Omit<BookmarkItem, 'id' | 'sortOrder'>) => void;
  onUpdateBookmark: (id: string, patch: Omit<BookmarkItem, 'id' | 'sortOrder'>) => void;
  onReorderBookmarks: (fromIndex: number, toIndex: number) => void;
  onToggleStarBookmark: (id: string) => void;
  onDeleteBookmark: (id: string) => void;
}

const ACCENT_SWATCHES = ['#fbbf24', '#38bdf8', '#34d399', '#f472b6', '#a5b4fc', '#fb923c'];

export function FloatingDock({
  mood,
  motionPaused,
  bookmarks,
  dict,
  onAddBookmark,
  onUpdateBookmark,
  onReorderBookmarks,
  onToggleStarBookmark,
  onDeleteBookmark,
}: FloatingDockProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [contextItem, setContextItem] = useState<BookmarkItem | null>(null);
  const [formMode, setFormMode] = useState<'closed' | 'add' | 'edit'>('closed');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [glyph, setGlyph] = useState('');
  const [accentHex, setAccentHex] = useState('#fbbf24');
  const dockRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!contextItem && formMode === 'closed') return;

    const handlePointerDown = (e: PointerEvent) => {
      if (dockRootRef.current && !dockRootRef.current.contains(e.target as Node)) {
        setContextItem(null);
        setFormMode('closed');
      }
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContextItem(null);
        setFormMode('closed');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextItem, formMode]);

  const isLight = mood === 'daylight';

  const openAddForm = () => {
    setContextItem(null);
    if (formMode === 'add') {
      setFormMode('closed');
      return;
    }
    setEditingId(null);
    setLabel('');
    setUrl('');
    setGlyph('');
    setAccentHex('#fbbf24');
    setFormMode('add');
  };

  const openEditForm = (item: BookmarkItem) => {
    setContextItem(null);
    setEditingId(item.id);
    setLabel(item.label);
    setUrl(item.url);
    setGlyph(item.glyph);
    setAccentHex(item.accentHex);
    setFormMode('edit');
  };

  const handleContextMenu = (e: ReactMouseEvent<HTMLDivElement>, item: BookmarkItem) => {
    e.preventDefault();
    setFormMode('closed');
    setContextItem((prev) => (prev?.id === item.id ? null : item));
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanLabel = label.trim();
    const cleanUrl = url.trim();
    if (!cleanLabel || !cleanUrl) return;

    const normalizedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
    const resolvedGlyph =
      glyph
        .trim()
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 3)
        .toUpperCase() ||
      cleanLabel
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 2)
        .toUpperCase() ||
      'LK';

    const payload = {
      label: cleanLabel.slice(0, 32),
      glyph: resolvedGlyph,
      url: normalizedUrl,
      accentHex,
    };

    if (formMode === 'edit' && editingId) {
      onUpdateBookmark(editingId, payload);
    } else {
      onAddBookmark(payload);
    }

    setLabel('');
    setUrl('');
    setGlyph('');
    setEditingId(null);
    setFormMode('closed');
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, index: number) => {
    setDragIdx(index);
    setContextItem(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIdx !== index) setDragOverIdx(index);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, toIndex: number) => {
    e.preventDefault();
    const fromIndex = dragIdx ?? Number.parseInt(e.dataTransfer.getData('text/plain'), 10);
    setDragIdx(null);
    setDragOverIdx(null);
    if (Number.isFinite(fromIndex) && fromIndex !== toIndex) {
      onReorderBookmarks(fromIndex, toIndex);
    }
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setDragOverIdx(null);
  };

  const getScaleStyle = (idx: number): string => {
    if (motionPaused || hoveredIdx === null || dragIdx !== null) return 'translateY(0) scale(1)';
    const dist = Math.abs(idx - hoveredIdx);
    if (dist === 0) return 'translateY(-8px) scale(1.14)';
    if (dist === 1) return 'translateY(-3px) scale(1.05)';
    return 'translateY(0) scale(1)';
  };

  const contextIndex = contextItem ? bookmarks.findIndex((b) => b.id === contextItem.id) : -1;

  return (
    <div ref={dockRootRef} className="relative z-30 flex flex-col items-center">
      {contextItem ? (
        <div
          className="fl-glass-elevated absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 w-56 rounded-2xl p-2 flex flex-col gap-1"
          role="menu"
          aria-label={dict.dock.contextAria}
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
              aria-label={dict.common.close}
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
            <span>{dict.dock.openNewTab}</span>
          </a>
          <button
            type="button"
            onClick={() => openEditForm(contextItem)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 cursor-pointer text-left"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            <Pencil className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
            <span>{dict.dock.editBookmark}</span>
          </button>
          {contextIndex > 0 ? (
            <button
              type="button"
              onClick={() => {
                onReorderBookmarks(contextIndex, contextIndex - 1);
                setContextItem(null);
              }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 cursor-pointer text-left"
              style={{ color: 'var(--fl-text-pri)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{dict.dock.moveLeft}</span>
            </button>
          ) : null}
          {contextIndex >= 0 && contextIndex < bookmarks.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                onReorderBookmarks(contextIndex, contextIndex + 1);
                setContextItem(null);
              }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 cursor-pointer text-left"
              style={{ color: 'var(--fl-text-pri)' }}
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{dict.dock.moveRight}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              onToggleStarBookmark(contextItem.id);
              setContextItem(null);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 cursor-pointer text-left"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            <Star className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
            <span>{dict.dock.toggleStar}</span>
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
            <span>{dict.dock.deleteBookmark}</span>
          </button>
        </div>
      ) : null}

      {formMode !== 'closed' ? (
        <form
          onSubmit={handleFormSubmit}
          className="fl-glass-elevated absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 w-72 rounded-2xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {formMode === 'edit' ? dict.dock.editTitle : dict.dock.addTitle}
            </span>
            <button
              type="button"
              onClick={() => setFormMode('closed')}
              className="cursor-pointer opacity-70 hover:opacity-100"
              aria-label={dict.common.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={dict.dock.namePlaceholder}
              required
              className="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs border bg-transparent outline-none"
              style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
            />
            <input
              type="text"
              value={glyph}
              onChange={(e) => setGlyph(e.target.value.slice(0, 3))}
              placeholder={dict.dock.glyphPlaceholder}
              maxLength={3}
              className="w-16 px-2.5 py-2 rounded-xl text-xs mono uppercase text-center border bg-transparent outline-none"
              style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
            />
          </div>

          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={dict.dock.urlPlaceholder}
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
                  aria-label={hex}
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
              style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
            >
              {dict.common.save}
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
          const isDropTarget = dragOverIdx === idx && dragIdx !== null && dragIdx !== idx;

          return (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              onPointerEnter={() => setHoveredIdx(idx)}
              onContextMenu={(e) => handleContextMenu(e, item)}
              style={{ transform: getScaleStyle(idx) }}
              className={`dock-tile flex flex-col items-center gap-1.5 shrink-0 ${dragIdx === idx ? 'opacity-45' : ''}`}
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
                  borderColor: isDropTarget ? 'var(--fl-accent)' : 'var(--fl-border)',
                  boxShadow: isDropTarget ? '0 0 0 2px var(--fl-accent-ring)' : 'none',
                }}
                title={`${item.label} · ${dict.dock.tileHint}`}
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
            {dict.dock.addTitle}
          </span>
          <button
            type="button"
            onClick={openAddForm}
            className="w-12 h-12 rounded-2xl flex items-center justify-center border border-dashed cursor-pointer transition-all hover:border-[var(--fl-accent-ring)]"
            style={{
              background: 'transparent',
              borderColor: 'var(--fl-border)',
              color: 'var(--fl-text-sec)',
            }}
            aria-label={dict.dock.addTitle}
          >
            <Plus className="w-4 h-4" />
          </button>
          <span className="text-xs" style={{ color: 'var(--fl-text-muted)' }}>
            {dict.dock.addShort}
          </span>
        </div>
      </div>
    </div>
  );
}
