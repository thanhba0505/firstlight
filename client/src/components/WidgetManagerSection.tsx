'use client';

import type { DragEvent } from 'react';
import { useState } from 'react';
import { GripVertical, Pencil, Plus, Trash2, X } from 'lucide-react';
import { MAX_TOTAL_WIDGETS, MAX_VISIBLE_WIDGETS, WIDGET_ACCENT_SWATCHES } from '@/lib/defaults';
import type { FirstlightDict } from '@/lib/i18n';
import type { DashboardWidgetItem, WidgetLinkItem } from '@/lib/types';

interface WidgetManagerSectionProps {
  widgets: DashboardWidgetItem[];
  dict: FirstlightDict;
  onToggleWidgetItem: (widgetId: string) => void;
  onReorderWidgets: (fromIndex: number, toIndex: number) => void;
  onCreateLinkWidget: (title: string, items: WidgetLinkItem[]) => void;
  onUpdateLinkWidget: (widgetId: string, title: string, items: WidgetLinkItem[]) => void;
  onDeleteLinkWidget: (widgetId: string) => void;
}

function normalizeLinkUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function WidgetManagerSection({
  widgets,
  dict,
  onToggleWidgetItem,
  onReorderWidgets,
  onCreateLinkWidget,
  onUpdateLinkWidget,
  onDeleteLinkWidget,
}: WidgetManagerSectionProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [editorMode, setEditorMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [widgetTitle, setWidgetTitle] = useState('');
  const [draftItems, setDraftItems] = useState<WidgetLinkItem[]>([]);
  const [linkName, setLinkName] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkAccent, setLinkAccent] = useState(WIDGET_ACCENT_SWATCHES[0]);

  const visibleCount = widgets.filter((w) => w.visible).length;

  const getWidgetLabel = (widget: DashboardWidgetItem): string => {
    if (widget.type === 'focus') return dict.widgets.focusTitle;
    if (widget.type === 'notes') return dict.widgets.notesTitle;
    return widget.title?.trim() || 'Links';
  };

  const resetLinkInputs = () => {
    setLinkName('');
    setLinkDesc('');
    setLinkUrl('');
    setLinkAccent(WIDGET_ACCENT_SWATCHES[0]);
  };

  const openCreateEditor = () => {
    setEditorMode('create');
    setEditingId(null);
    setWidgetTitle('');
    setDraftItems([]);
    resetLinkInputs();
  };

  const openEditEditor = (widget: DashboardWidgetItem) => {
    setEditorMode('edit');
    setEditingId(widget.id);
    setWidgetTitle(widget.title ?? '');
    setDraftItems(widget.items ? [...widget.items] : []);
    resetLinkInputs();
  };

  const closeEditor = () => {
    setEditorMode('closed');
    setEditingId(null);
    setWidgetTitle('');
    setDraftItems([]);
    resetLinkInputs();
  };

  const buildPendingLink = (): WidgetLinkItem | null => {
    const cleanName = linkName.trim();
    const cleanUrl = normalizeLinkUrl(linkUrl);
    if (!cleanName || !cleanUrl) return null;
    const cleanDesc = linkDesc.trim();
    return {
      id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 48),
      ...(cleanDesc ? { desc: cleanDesc.slice(0, 96) } : {}),
      url: cleanUrl,
      accentHex: linkAccent,
    };
  };

  const handleAddDraftLink = () => {
    const nextItem = buildPendingLink();
    if (!nextItem) return;
    setDraftItems((prev) => [...prev.slice(0, 19), nextItem]);
    resetLinkInputs();
  };

  const handleRemoveDraftLink = (linkId: string) => {
    setDraftItems((prev) => prev.filter((item) => item.id !== linkId));
  };

  const handleSaveWidget = () => {
    const cleanTitle = widgetTitle.trim();
    if (!cleanTitle) return;

    const pending = buildPendingLink();
    const finalItems = pending ? [...draftItems.slice(0, 19), pending] : draftItems;

    if (editorMode === 'edit' && editingId) {
      onUpdateLinkWidget(editingId, cleanTitle.slice(0, 48), finalItems);
    } else {
      onCreateLinkWidget(cleanTitle.slice(0, 48), finalItems);
    }
    closeEditor();
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, idx: number) => {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIdx !== idx) setDragOverIdx(idx);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, toIdx: number) => {
    e.preventDefault();
    const fromIdx = dragIdx ?? Number(e.dataTransfer.getData('text/plain'));
    setDragIdx(null);
    setDragOverIdx(null);
    if (Number.isInteger(fromIdx) && fromIdx >= 0 && fromIdx !== toIdx) {
      onReorderWidgets(fromIdx, toIdx);
    }
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setDragOverIdx(null);
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span style={{ color: 'var(--fl-text-muted)' }}>{dict.customize.widgetDragHint}</span>
        <span className="mono whitespace-nowrap" style={{ color: 'var(--fl-accent)' }}>
          {visibleCount}/{MAX_VISIBLE_WIDGETS}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {widgets.map((widget, idx) => {
          const isFixed = widget.type !== 'links';
          const isDropTarget = dragOverIdx === idx && dragIdx !== null && dragIdx !== idx;
          const label = getWidgetLabel(widget);

          return (
            <div
              key={widget.id}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition-all ${dragIdx === idx ? 'opacity-45' : ''}`}
              style={{
                background: 'var(--fl-pill-hover)',
                borderColor: isDropTarget ? 'var(--fl-accent)' : 'var(--fl-border-soft)',
                boxShadow: isDropTarget ? '0 0 0 2px var(--fl-accent-ring)' : 'none',
              }}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <GripVertical
                  className="w-3.5 h-3.5 shrink-0 cursor-grab active:cursor-grabbing"
                  style={{ color: 'var(--fl-text-muted)' }}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className="text-xs font-medium truncate"
                    style={{ color: widget.visible ? 'var(--fl-text-pri)' : 'var(--fl-text-sec)' }}
                  >
                    {label}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--fl-text-muted)' }}>
                    {isFixed
                      ? dict.customize.widgetFixedBadge
                      : dict.customize.widgetLinksCount(widget.items?.length ?? 0)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!isFixed ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditEditor(widget)}
                      className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                      style={{ color: 'var(--fl-text-sec)' }}
                      aria-label={`${dict.common.edit} ${label}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === widget.id) closeEditor();
                        onDeleteLinkWidget(widget.id);
                      }}
                      className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                      aria-label={`${dict.common.delete} ${label}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : null}

                <button
                  type="button"
                  role="switch"
                  aria-checked={widget.visible}
                  aria-label={label}
                  onClick={() => onToggleWidgetItem(widget.id)}
                  className="w-10 h-5 rounded-full p-0.5 flex items-center transition-all border cursor-pointer ml-0.5"
                  style={{
                    background: widget.visible ? 'var(--fl-accent)' : 'var(--fl-solid)',
                    justifyContent: widget.visible ? 'flex-end' : 'flex-start',
                    borderColor: widget.visible ? 'transparent' : 'var(--fl-border)',
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full block"
                    style={{ background: widget.visible ? 'var(--fl-on-accent)' : '#cbd5e1' }}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editorMode === 'closed' && widgets.length < MAX_TOTAL_WIDGETS ? (
        <button
          type="button"
          onClick={openCreateEditor}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer hover:opacity-90 transition"
          style={{
            background: 'var(--fl-accent-soft)',
            borderColor: 'var(--fl-border)',
            color: 'var(--fl-accent)',
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{dict.customize.widgetAddButton}</span>
        </button>
      ) : null}

      {editorMode !== 'closed' ? (
        <div
          className="rounded-2xl border p-3 flex flex-col gap-2.5"
          style={{ background: 'var(--fl-solid)', borderColor: 'var(--fl-border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {editorMode === 'edit'
                ? dict.customize.widgetEditTitle
                : dict.customize.widgetCreateTitle}
            </span>
            <button
              type="button"
              onClick={closeEditor}
              className="opacity-70 hover:opacity-100 cursor-pointer"
              aria-label={dict.common.close}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <input
            type="text"
            value={widgetTitle}
            onChange={(e) => setWidgetTitle(e.target.value)}
            placeholder={dict.customize.widgetNamePlaceholder}
            maxLength={48}
            className="w-full px-2.5 py-1.5 rounded-xl border text-xs bg-transparent outline-none"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
          />

          {draftItems.length > 0 ? (
            <div className="flex flex-col gap-1 max-h-[120px] overflow-y-auto custom-scrollbar pr-0.5">
              {draftItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border text-xs"
                  style={{
                    background: 'var(--fl-pill-hover)',
                    borderColor: 'var(--fl-border-soft)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: item.accentHex ?? '#38bdf8' }}
                    />
                    <span className="truncate font-medium" style={{ color: 'var(--fl-text-pri)' }}>
                      {item.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveDraftLink(item.id)}
                    className="opacity-65 hover:opacity-100 cursor-pointer shrink-0"
                    aria-label={`${dict.common.delete} ${item.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div
            className="pt-2 border-t flex flex-col gap-2"
            style={{ borderColor: 'var(--fl-border-soft)' }}
          >
            <div className="flex gap-1.5">
              <input
                type="text"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
                placeholder={dict.customize.widgetLinkNamePlaceholder}
                maxLength={48}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent outline-none"
                style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
              />
              <input
                type="text"
                value={linkDesc}
                onChange={(e) => setLinkDesc(e.target.value)}
                placeholder={dict.customize.widgetLinkDescPlaceholder}
                maxLength={96}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent outline-none"
                style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
              />
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder={dict.customize.widgetLinkUrlPlaceholder}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent outline-none"
                style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
              />
              <button
                type="button"
                onClick={handleAddDraftLink}
                className="px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer shrink-0 hover:opacity-90"
                style={{
                  background: 'var(--fl-pill-hover)',
                  borderColor: 'var(--fl-border)',
                  color: 'var(--fl-text-pri)',
                }}
              >
                + {dict.customize.widgetAddLink}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {WIDGET_ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setLinkAccent(hex)}
                    className="w-4 h-4 rounded-full cursor-pointer border-2"
                    style={{
                      background: hex,
                      borderColor: linkAccent === hex ? '#ffffff' : 'transparent',
                    }}
                    aria-label={hex}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-sec)' }}
                >
                  {dict.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleSaveWidget}
                  disabled={!widgetTitle.trim()}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-50"
                  style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
                >
                  {dict.common.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
