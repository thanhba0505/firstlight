'use client';

import type { FormEvent, KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useState } from 'react';
import { Check, ExternalLink, Pencil, Plus, X } from 'lucide-react';
import { MAX_VISIBLE_WIDGETS } from '@/lib/defaults';
import type { FirstlightDict } from '@/lib/i18n';
import type { DashboardWidgetItem, FocusTaskItem } from '@/lib/types';

interface AmbientWidgetsGridProps {
  widgets: DashboardWidgetItem[];
  enableTilt: boolean;
  motionPaused: boolean;
  openInNewTab: boolean;
  tasks: FocusTaskItem[];
  scratchpad: string;
  dict: FirstlightDict;
  onToggleTask: (taskId: string) => void;
  onAddTask: (text: string) => void;
  onUpdateTask: (taskId: string, text: string) => void;
  onClearDoneTasks: () => void;
  onDeleteTask: (taskId: string) => void;
  onChangeScratchpad: (value: string) => void;
}

function getGridClassName(count: number): string {
  if (count === 1) return 'max-w-[440px] grid-cols-1';
  if (count === 2) return 'max-w-[820px] grid-cols-1 sm:grid-cols-2';
  if (count === 3) return 'max-w-[1080px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  return 'max-w-[1280px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
}

export function AmbientWidgetsGrid({
  widgets,
  enableTilt,
  motionPaused,
  openInNewTab,
  tasks,
  scratchpad,
  dict,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onClearDoneTasks,
  onDeleteTask,
  onChangeScratchpad,
}: AmbientWidgetsGridProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState('');

  const visibleWidgets = widgets.filter((w) => w.visible).slice(0, MAX_VISIBLE_WIDGETS);
  if (visibleWidgets.length === 0) return null;

  const handleCardPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (motionPaused) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    card.style.setProperty('--spot-x', `${relX}px`);
    card.style.setProperty('--spot-y', `${relY}px`);
    card.style.setProperty('--spot-op', '1');

    if (enableTilt) {
      const rx = (relY / rect.height - 0.5) * -2.6;
      const ry = (relX / rect.width - 0.5) * 2.6;
      card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--lift-y', '-3px');
    }
  };

  const handleCardPointerLeave = (e: ReactPointerEvent<HTMLElement>) => {
    const card = e.currentTarget;
    card.style.setProperty('--spot-op', '0');
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    card.style.setProperty('--lift-y', '0px');
  };

  const handleTaskSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onAddTask(trimmed);
    setNewTaskText('');
  };

  const startEditingTask = (task: FocusTaskItem) => {
    setEditingTaskId(task.id);
    setEditingTaskText(task.text);
  };

  const commitTaskEdit = () => {
    if (!editingTaskId) return;
    const trimmed = editingTaskText.trim();
    if (trimmed) {
      onUpdateTask(editingTaskId, trimmed);
    }
    setEditingTaskId(null);
    setEditingTaskText('');
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitTaskEdit();
    } else if (e.key === 'Escape') {
      setEditingTaskId(null);
      setEditingTaskText('');
    }
  };

  const completedCount = tasks.filter((t) => t.isDone).length;
  const cardBaseClass =
    'spotlight-card fl-glass rounded-[22px] p-5 h-[268px] flex flex-col gap-3 overflow-hidden';

  const renderWidget = (widget: DashboardWidgetItem) => {
    switch (widget.type) {
      case 'focus':
        return (
          <article
            key={widget.id}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={cardBaseClass}
          >
            <div className="flex items-center justify-between gap-2 shrink-0">
              <h2
                className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                style={{ color: 'var(--fl-text-sec)' }}
              >
                {dict.widgets.focusTitle}
              </h2>
              <div className="flex items-center gap-2 shrink-0">
                {completedCount > 0 ? (
                  <button
                    type="button"
                    onClick={onClearDoneTasks}
                    className="text-xs cursor-pointer hover:underline whitespace-nowrap"
                    style={{ color: 'var(--fl-text-muted)' }}
                  >
                    {dict.widgets.focusClearDone}
                  </button>
                ) : null}
                <span
                  className="mono text-xs whitespace-nowrap"
                  style={{ color: 'var(--fl-accent)' }}
                >
                  {completedCount} / {tasks.length}
                </span>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pr-1">
              {tasks.map((task) => {
                const isEditing = editingTaskId === task.id;
                return (
                  <div key={task.id} className="group flex items-center justify-between gap-2 py-1">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="w-[18px] h-[18px] shrink-0 rounded-[6px] flex items-center justify-center border transition-colors cursor-pointer"
                        style={{
                          background: task.isDone ? 'var(--fl-accent)' : 'transparent',
                          borderColor: task.isDone ? 'var(--fl-accent)' : 'var(--fl-border)',
                        }}
                        aria-label={task.text}
                      >
                        {task.isDone ? (
                          <Check className="w-3 h-3" style={{ color: 'var(--fl-on-accent)' }} />
                        ) : null}
                      </button>

                      {isEditing ? (
                        <input
                          type="text"
                          value={editingTaskText}
                          onChange={(e) => setEditingTaskText(e.target.value)}
                          onBlur={commitTaskEdit}
                          onKeyDown={handleEditKeyDown}
                          autoFocus
                          className="flex-1 min-w-0 bg-transparent border-b outline-none text-sm py-0.5"
                          style={{ color: 'var(--fl-text-pri)', borderColor: 'var(--fl-accent)' }}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          onDoubleClick={() => startEditingTask(task)}
                          className={`text-left text-sm truncate flex-1 min-w-0 cursor-pointer ${task.isDone ? 'line-through opacity-55' : ''}`}
                          style={{
                            color: task.isDone ? 'var(--fl-text-muted)' : 'var(--fl-text-pri)',
                          }}
                        >
                          {task.text}
                        </button>
                      )}
                    </div>

                    {!isEditing ? (
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditingTask(task)}
                          className="p-1 rounded hover:bg-white/10 cursor-pointer"
                          style={{ color: 'var(--fl-text-sec)' }}
                          aria-label={dict.widgets.focusEditAria}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1 rounded hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                          aria-label={dict.widgets.focusDeleteAria}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleTaskSubmit}
              className="shrink-0 flex items-center gap-2 pt-2 border-t"
              style={{ borderColor: 'var(--fl-border-soft)' }}
            >
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder={dict.widgets.focusPlaceholder}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-xs"
                style={{ color: 'var(--fl-text-pri)' }}
              />
              <button
                type="submit"
                className="w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer border shrink-0"
                style={{
                  background: 'var(--fl-pill-hover)',
                  borderColor: 'var(--fl-border-soft)',
                  color: 'var(--fl-accent)',
                }}
                aria-label={dict.widgets.focusAddAria}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </article>
        );

      case 'notes':
        return (
          <article
            key={widget.id}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={cardBaseClass}
          >
            <div className="flex items-center justify-between gap-2 shrink-0">
              <h2
                className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                style={{ color: 'var(--fl-text-sec)' }}
              >
                {dict.widgets.notesTitle}
              </h2>
            </div>

            <textarea
              value={scratchpad}
              onChange={(e) => onChangeScratchpad(e.target.value)}
              placeholder={dict.widgets.notesPlaceholder}
              className="w-full flex-1 min-h-0 resize-none bg-transparent border-0 outline-none text-xs leading-relaxed overflow-y-auto custom-scrollbar"
              style={{ color: 'var(--fl-text-pri)' }}
            />
          </article>
        );

      case 'links': {
        const items = widget.items ?? [];
        return (
          <article
            key={widget.id}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={cardBaseClass}
          >
            <div className="flex items-center justify-between gap-2 shrink-0">
              <h2
                className="text-xs font-semibold uppercase tracking-wider truncate"
                style={{ color: 'var(--fl-text-sec)' }}
              >
                {widget.title?.trim() || 'Links'}
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto custom-scrollbar pr-1">
              {items.length === 0 ? (
                <div
                  className="flex-1 flex items-center justify-center text-xs"
                  style={{ color: 'var(--fl-text-muted)' }}
                >
                  {dict.widgets.linksEmpty}
                </div>
              ) : (
                items.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target={openInNewTab ? '_blank' : '_self'}
                    rel={openInNewTab ? 'noopener noreferrer' : undefined}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors hover:opacity-95 shrink-0"
                    style={{
                      background: 'var(--fl-pill-hover)',
                      borderColor: 'var(--fl-border-soft)',
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: item.accentHex ?? '#38bdf8' }}
                      />
                      <div className="min-w-0">
                        <div
                          className="text-xs font-medium truncate"
                          style={{ color: 'var(--fl-text-pri)' }}
                        >
                          {item.name}
                        </div>
                        {item.desc ? (
                          <div
                            className="text-xs truncate"
                            style={{ color: 'var(--fl-text-muted)' }}
                          >
                            {item.desc}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: 'var(--fl-text-sec)' }}
                    />
                  </a>
                ))
              )}
            </div>
          </article>
        );
      }
    }
  };

  return (
    <div className={`relative z-10 w-full grid gap-4 ${getGridClassName(visibleWidgets.length)}`}>
      {visibleWidgets.map((widget) => renderWidget(widget))}
    </div>
  );
}
