'use client';

import type { FormEvent, KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useState } from 'react';
import { Check, ExternalLink, Pencil, Plus, X } from 'lucide-react';
import type { FirstlightDict } from '@/lib/i18n';
import type { FocusTaskItem, WidgetVisibility } from '@/lib/types';

interface AmbientWidgetsGridProps {
  visibility: WidgetVisibility;
  motionPaused: boolean;
  openInNewTab: boolean;
  tasks: FocusTaskItem[];
  scratchpad: string;
  syncStatus: 'local' | 'syncing' | 'synced';
  dict: FirstlightDict;
  onToggleTask: (taskId: string) => void;
  onAddTask: (text: string) => void;
  onUpdateTask: (taskId: string, text: string) => void;
  onClearDoneTasks: () => void;
  onDeleteTask: (taskId: string) => void;
  onChangeScratchpad: (value: string) => void;
}

export function AmbientWidgetsGrid({
  visibility,
  motionPaused,
  openInNewTab,
  tasks,
  scratchpad,
  syncStatus,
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

  const ecoLinks = [
    {
      name: 'Git Pulse',
      desc: dict.widgets.ecoLinks.gitPulse,
      accent: '#38bdf8',
      url: process.env.NEXT_PUBLIC_GITPULSE_URL ?? 'http://localhost:6100',
    },
    {
      name: 'Wonderlab',
      desc: dict.widgets.ecoLinks.wonderlab,
      accent: '#34d399',
      url: process.env.NEXT_PUBLIC_WONDERLAB_URL ?? 'http://localhost:4100',
    },
    {
      name: 'Central Gateway',
      desc: dict.widgets.ecoLinks.gateway,
      accent: '#fbbf24',
      url: process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:5100',
    },
  ];

  const handleCardPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (motionPaused) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    card.style.setProperty('--spot-x', `${relX}px`);
    card.style.setProperty('--spot-y', `${relY}px`);
    card.style.setProperty('--spot-op', '1');

    if (visibility.tilt) {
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
  const visibleCount = [visibility.focus, visibility.notes, visibility.eco].filter(Boolean).length;
  if (visibleCount === 0) return null;

  return (
    <div className="relative z-10 w-full max-w-[1060px] grid grid-cols-1 md:grid-cols-3 gap-4">
      {visibility.focus ? (
        <article
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className="spotlight-card fl-glass rounded-[22px] p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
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

          <div className="flex flex-col gap-1.5 max-h-[152px] overflow-y-auto custom-scrollbar pr-1">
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
            className="mt-auto flex items-center gap-2 pt-2 border-t"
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
              className="w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer border"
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
      ) : null}

      {visibility.notes ? (
        <article
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className="spotlight-card fl-glass rounded-[22px] p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
              style={{ color: 'var(--fl-text-sec)' }}
            >
              {dict.widgets.notesTitle}
            </h2>
            <span
              className="text-xs whitespace-nowrap"
              style={{ color: syncStatus === 'syncing' ? 'var(--fl-sky)' : 'var(--fl-success)' }}
            >
              {syncStatus === 'syncing' ? dict.common.syncing : dict.common.saved}
            </span>
          </div>

          <textarea
            value={scratchpad}
            onChange={(e) => onChangeScratchpad(e.target.value)}
            placeholder={dict.widgets.notesPlaceholder}
            rows={6}
            className="w-full flex-1 resize-none bg-transparent border-0 outline-none text-xs leading-relaxed custom-scrollbar"
            style={{ color: 'var(--fl-text-pri)' }}
          />
        </article>
      ) : null}

      {visibility.eco ? (
        <article
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className="spotlight-card fl-glass rounded-[22px] p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2
              className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
              style={{ color: 'var(--fl-text-sec)' }}
            >
              {dict.widgets.ecoTitle}
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            {ecoLinks.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target={openInNewTab ? '_blank' : '_self'}
                rel={openInNewTab ? 'noopener noreferrer' : undefined}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors hover:opacity-95"
                style={{
                  background: 'var(--fl-pill-hover)',
                  borderColor: 'var(--fl-border-soft)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: item.accent }}
                  />
                  <div className="min-w-0">
                    <div
                      className="text-xs font-medium truncate"
                      style={{ color: 'var(--fl-text-pri)' }}
                    >
                      {item.name}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--fl-text-muted)' }}>
                      {item.desc}
                    </div>
                  </div>
                </div>
                <ExternalLink
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: 'var(--fl-text-sec)' }}
                />
              </a>
            ))}
          </div>
        </article>
      ) : null}
    </div>
  );
}
