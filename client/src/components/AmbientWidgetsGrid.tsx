'use client';

import type { FormEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useState } from 'react';
import { Check, ExternalLink, Plus, X } from 'lucide-react';
import type { FocusTaskItem, SessionUser, WidgetVisibility } from '@/lib/types';

interface AmbientWidgetsGridProps {
  visibility: WidgetVisibility;
  motionPaused: boolean;
  tasks: FocusTaskItem[];
  scratchpad: string;
  user: SessionUser | null;
  syncStatus: 'local' | 'syncing' | 'synced';
  onToggleTask: (taskId: string) => void;
  onAddTask: (text: string) => void;
  onDeleteTask: (taskId: string) => void;
  onChangeScratchpad: (value: string) => void;
  onSignIn: () => void;
}

const ECO_LINKS = [
  {
    name: 'Git Pulse',
    desc: 'PR & Standup Workspace',
    accent: '#38bdf8',
    url: process.env.NEXT_PUBLIC_GITPULSE_URL ?? 'http://localhost:6100',
  },
  {
    name: 'Wonderlab',
    desc: 'Interactive Science Lab',
    accent: '#34d399',
    url: process.env.NEXT_PUBLIC_WONDERLAB_URL ?? 'http://localhost:4100',
  },
  {
    name: 'Central Gateway',
    desc: 'OAuth2 SSO & IAM Hub',
    accent: '#fbbf24',
    url: process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:5100',
  },
];

export function AmbientWidgetsGrid({
  visibility,
  motionPaused,
  tasks,
  scratchpad,
  user,
  syncStatus,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onChangeScratchpad,
  onSignIn,
}: AmbientWidgetsGridProps) {
  const [newTaskText, setNewTaskText] = useState('');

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

  const completedCount = tasks.filter((t) => t.isDone).length;
  const visibleCount = [visibility.focus, visibility.notes, visibility.eco].filter(Boolean).length;
  if (visibleCount === 0) return null;

  return (
    <div className="w-full max-w-[1060px] grid grid-cols-1 md:grid-cols-3 gap-4">
      {visibility.focus ? (
        <article
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className="spotlight-card fl-glass rounded-[22px] p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between">
            <h2
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--fl-text-sec)' }}
            >
              Tiêu điểm hôm nay
            </h2>
            <span className="mono text-xs" style={{ color: 'var(--fl-accent)' }}>
              {completedCount} / {tasks.length}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 max-h-[152px] overflow-y-auto custom-scrollbar pr-1">
            {tasks.map((task) => (
              <div key={task.id} className="group flex items-center justify-between gap-2 py-1">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-center gap-2.5 text-left text-sm cursor-pointer min-w-0 flex-1"
                >
                  <span
                    className="w-[18px] h-[18px] shrink-0 rounded-[6px] flex items-center justify-center border transition-colors"
                    style={{
                      background: task.isDone ? 'var(--fl-accent)' : 'transparent',
                      borderColor: task.isDone ? 'var(--fl-accent)' : 'var(--fl-border)',
                    }}
                  >
                    {task.isDone ? (
                      <Check className="w-3 h-3" style={{ color: 'var(--fl-on-accent)' }} />
                    ) : null}
                  </span>
                  <span
                    className={`truncate ${task.isDone ? 'line-through opacity-55' : ''}`}
                    style={{ color: task.isDone ? 'var(--fl-text-muted)' : 'var(--fl-text-pri)' }}
                  >
                    {task.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-xs p-1 rounded hover:bg-rose-500/15 text-rose-400 cursor-pointer transition-opacity"
                  aria-label="Xóa tiêu điểm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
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
              placeholder="Thêm việc quan trọng..."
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
              aria-label="Thêm tiêu điểm"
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
          <div className="flex items-center justify-between">
            <h2
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--fl-text-sec)' }}
            >
              Ghi chú nhanh
            </h2>
            <span
              className="text-xs"
              style={{ color: syncStatus === 'syncing' ? 'var(--fl-sky)' : 'var(--fl-success)' }}
            >
              {syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Đã lưu'}
            </span>
          </div>

          <textarea
            value={scratchpad}
            onChange={(e) => onChangeScratchpad(e.target.value)}
            placeholder="Ý tưởng nhanh, đường dẫn hoặc ghi nhớ trong ngày..."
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
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--fl-text-sec)' }}
            >
              Prism Hub
            </h2>
            <span
              className="text-xs"
              style={{ color: user ? 'var(--fl-success)' : 'var(--fl-text-muted)' }}
            >
              {user ? 'Cloud Sync' : 'Guest Mode'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {ECO_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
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

          {!user ? (
            <button
              type="button"
              onClick={onSignIn}
              className="mt-auto text-xs font-medium py-1.5 rounded-xl border cursor-pointer transition-opacity hover:opacity-90"
              style={{
                background: 'var(--fl-accent-soft)',
                borderColor: 'var(--fl-accent-ring)',
                color: 'var(--fl-accent)',
              }}
            >
              Kết nối Central Gateway SSO
            </button>
          ) : null}
        </article>
      ) : null}
    </div>
  );
}
