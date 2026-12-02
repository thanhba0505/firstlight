'use client';

import type { MouseEvent as ReactMouseEvent } from 'react';
import { X } from 'lucide-react';
import { MOOD_META, MOOD_ORDER } from '@/lib/defaults';
import type { FirstlightDict } from '@/lib/i18n';
import type { MoodId } from '@/lib/types';

interface ThemeGalleryModalProps {
  open: boolean;
  activeMood: MoodId;
  dict: FirstlightDict;
  onClose: () => void;
  onPickMood: (mood: MoodId, event: ReactMouseEvent<HTMLButtonElement>) => void;
}

export function ThemeGalleryModal({
  open,
  activeMood,
  dict,
  onClose,
  onPickMood,
}: ThemeGalleryModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.gallery.title}
    >
      <div className="fl-glass-elevated w-full max-w-[920px] max-h-[90vh] rounded-[28px] p-6 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {dict.gallery.title}
            </h2>
            <p className="text-xs" style={{ color: 'var(--fl-text-sec)' }}>
              {dict.gallery.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-sec)' }}
            aria-label={dict.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MOOD_ORDER.map((moodId, idx) => {
            const m = MOOD_META[moodId];
            const text = dict.moods[moodId];
            const active = activeMood === moodId;
            return (
              <button
                key={moodId}
                type="button"
                onClick={(e) => {
                  onClose();
                  onPickMood(moodId, e);
                }}
                className="text-left rounded-[22px] p-4 border flex flex-col gap-3 cursor-pointer transition-transform hover:scale-[1.012]"
                style={{
                  background: m.previewBg,
                  borderColor: active ? m.accent : m.border,
                  boxShadow: active ? `0 0 0 2px ${m.accent}` : 'none',
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className="font-semibold flex items-center gap-2"
                    style={{ color: m.textPri }}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ background: m.accent }} />0
                    {idx + 1} · {text.label}
                  </span>
                  <span
                    className="mono px-2.5 py-0.5 rounded-full border whitespace-nowrap"
                    style={{ background: m.cardBg, borderColor: m.border, color: m.accent }}
                  >
                    {active ? dict.common.inUse : ''}
                    {m.window}
                  </span>
                </div>

                <div
                  className="rounded-2xl p-3.5 border flex flex-col items-center gap-2.5"
                  style={{ borderColor: m.border, background: 'rgba(0,0,0,0.06)' }}
                >
                  <div className="text-center">
                    <div className="mono text-3xl font-light" style={{ color: m.textPri }}>
                      {m.sampleTime}
                    </div>
                    <div className="text-xs" style={{ color: m.textSec }}>
                      {text.greeting}
                    </div>
                  </div>
                  <div
                    className="w-full max-w-[240px] rounded-xl px-3 py-1.5 border flex justify-between text-xs"
                    style={{ background: m.cardBg, borderColor: m.border, color: m.textSec }}
                  >
                    <span>{dict.gallery.samplePlaceholder}</span>
                    <span className="mono" style={{ color: m.accent }}>
                      ⌘K
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: m.textSec }}>
                  {text.description}
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    {m.swatches.map((swatch) => (
                      <span
                        key={swatch}
                        className="w-3.5 h-3.5 rounded-full border"
                        style={{ background: swatch, borderColor: m.border }}
                      />
                    ))}
                    <span className="mono ml-1" style={{ color: m.textSec }}>
                      {m.swatches.join(' · ')}
                    </span>
                  </div>
                  <span className="font-medium whitespace-nowrap" style={{ color: m.accent }}>
                    {dict.common.apply}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
