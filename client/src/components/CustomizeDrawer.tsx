'use client';

import type { ChangeEvent, MouseEvent as ReactMouseEvent } from 'react';
import { useRef } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { FX_LABELS, FX_ORDER, MOOD_META, MOOD_ORDER } from '@/lib/defaults';
import type { FxPresetId, MoodId, StartpageSnapshot, WidgetVisibility } from '@/lib/types';

interface CustomizeDrawerProps {
  open: boolean;
  snapshot: StartpageSnapshot;
  onClose: () => void;
  onSelectMood: (mood: MoodId, event?: ReactMouseEvent<HTMLButtonElement>) => void;
  onToggleAutoCircadian: () => void;
  onSelectFxPreset: (preset: FxPresetId) => void;
  onToggleMotionPaused: () => void;
  onChangeMotionAmplitude: (value: number) => void;
  onChangeBlur: (value: number) => void;
  onChangeSurfaceOpacity: (value: number) => void;
  onChangeAudioVolume: (value: number) => void;
  onToggleWidget: (key: keyof WidgetVisibility) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onResetDefaults: () => void;
}

const WIDGET_LABELS: Array<{ key: keyof WidgetVisibility; label: string }> = [
  { key: 'tilt', label: 'Hiệu ứng nghiêng kính 3D' },
  { key: 'solar', label: 'Vòng cung Quỹ đạo Mặt Trời' },
  { key: 'capsule', label: 'Viên thuốc Pomodoro & Audio' },
  { key: 'focus', label: 'Thẻ Tiêu điểm hôm nay' },
  { key: 'notes', label: 'Thẻ Ghi chú nhanh' },
  { key: 'eco', label: 'Thẻ Hệ sinh thái Prism Hub' },
  { key: 'weather', label: 'Thời tiết góc trái trên' },
  { key: 'grain', label: 'Hạt phim nền (Film Grain)' },
];

export function CustomizeDrawer({
  open,
  snapshot,
  onClose,
  onSelectMood,
  onToggleAutoCircadian,
  onSelectFxPreset,
  onToggleMotionPaused,
  onChangeMotionAmplitude,
  onChangeBlur,
  onChangeSurfaceOpacity,
  onChangeAudioVolume,
  onToggleWidget,
  onExportJson,
  onImportJson,
  onResetDefaults,
}: CustomizeDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex justify-end p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tùy biến không gian Firstlight"
    >
      <aside className="fl-glass-elevated w-full max-w-[380px] h-full rounded-[26px] p-5 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              Tùy biến Firstlight
            </h2>
            <p className="text-xs" style={{ color: 'var(--fl-text-sec)' }}>
              Áp dụng tức thì · Lưu local & đồng bộ Cloud
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-sec)' }}
            aria-label="Đóng bảng tùy biến"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Circadian Themes */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--fl-text-muted)' }}
            >
              Nhịp sáng Circadian
            </h3>
            <button
              type="button"
              onClick={onToggleAutoCircadian}
              className="text-xs cursor-pointer"
              style={{ color: snapshot.autoCircadian ? 'var(--fl-accent)' : 'var(--fl-text-sec)' }}
            >
              Auto theo giờ: {snapshot.autoCircadian ? 'Bật' : 'Tắt'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {MOOD_ORDER.map((moodId) => {
              const meta = MOOD_META[moodId];
              const active = snapshot.mood === moodId;
              return (
                <button
                  key={moodId}
                  type="button"
                  onClick={(e) => onSelectMood(moodId, e)}
                  className="p-2.5 rounded-2xl border text-left cursor-pointer transition-all"
                  style={{
                    borderColor: active ? 'var(--fl-accent)' : 'var(--fl-border)',
                    background: active ? 'var(--fl-accent-soft)' : 'transparent',
                  }}
                >
                  <div
                    className="flex items-center justify-between text-xs font-medium"
                    style={{ color: 'var(--fl-text-pri)' }}
                  >
                    <span>{meta.label}</span>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: meta.accent }}
                    />
                  </div>
                  <div className="mono text-xs mt-0.5" style={{ color: 'var(--fl-text-muted)' }}>
                    {meta.window}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Mouse FX Presets & Amplitude */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--fl-text-muted)' }}
            >
              Hiệu ứng chuột & nền
            </h3>
            <button
              type="button"
              onClick={onToggleMotionPaused}
              className="text-xs cursor-pointer"
              style={{ color: snapshot.motionPaused ? 'var(--fl-text-muted)' : 'var(--fl-accent)' }}
            >
              {snapshot.motionPaused ? 'Đang tạm dừng' : 'Đang bật'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FX_ORDER.map((preset) => {
              const active = snapshot.fxPreset === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onSelectFxPreset(preset)}
                  className="p-2.5 rounded-2xl border text-left cursor-pointer transition-all"
                  style={{
                    borderColor: active ? 'var(--fl-accent)' : 'var(--fl-border)',
                    background: active ? 'var(--fl-accent-soft)' : 'transparent',
                  }}
                >
                  <div
                    className="text-xs font-medium"
                    style={{ color: active ? 'var(--fl-accent)' : 'var(--fl-text-pri)' }}
                  >
                    {FX_LABELS[preset].label}
                  </div>
                  <div
                    className="text-xs mt-0.5 line-clamp-1"
                    style={{ color: 'var(--fl-text-muted)' }}
                  >
                    {FX_LABELS[preset].desc}
                  </div>
                </button>
              );
            })}
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span style={{ color: 'var(--fl-text-sec)' }}>Biên độ chuyển động</span>
              <span className="mono" style={{ color: 'var(--fl-accent)' }}>
                {snapshot.motionAmplitude}%
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={150}
              value={snapshot.motionAmplitude}
              onChange={(e) => onChangeMotionAmplitude(Number(e.target.value))}
              className="fl-range"
            />
          </label>
        </section>

        {/* 3. Surface Glass & Audio */}
        <section className="flex flex-col gap-3">
          <h3
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--fl-text-muted)' }}
          >
            Kính mờ & Âm thanh
          </h3>
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span style={{ color: 'var(--fl-text-sec)' }}>Độ mờ kính (Blur)</span>
              <span className="mono" style={{ color: 'var(--fl-accent)' }}>
                {snapshot.blurPx}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={snapshot.blurPx}
              onChange={(e) => onChangeBlur(Number(e.target.value))}
              className="fl-range"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span style={{ color: 'var(--fl-text-sec)' }}>Độ đậm nền thẻ</span>
              <span className="mono" style={{ color: 'var(--fl-accent)' }}>
                {snapshot.surfaceOpacity}%
              </span>
            </div>
            <input
              type="range"
              min={35}
              max={95}
              value={snapshot.surfaceOpacity}
              onChange={(e) => onChangeSurfaceOpacity(Number(e.target.value))}
              className="fl-range"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span style={{ color: 'var(--fl-text-sec)' }}>Âm lượng Focus Audio</span>
              <span className="mono" style={{ color: 'var(--fl-accent)' }}>
                {snapshot.audioVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={snapshot.audioVolume}
              onChange={(e) => onChangeAudioVolume(Number(e.target.value))}
              className="fl-range"
            />
          </label>
        </section>

        {/* 4. Widget Visibility */}
        <section className="flex flex-col gap-2">
          <h3
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--fl-text-muted)' }}
          >
            Bật / Tắt tiện ích
          </h3>
          {WIDGET_LABELS.map(({ key, label }) => {
            const on = snapshot.widgetVisibility[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleWidget(key)}
                className="flex items-center justify-between py-1 text-xs cursor-pointer"
              >
                <span style={{ color: on ? 'var(--fl-text-pri)' : 'var(--fl-text-sec)' }}>
                  {label}
                </span>
                <span
                  className="w-10 h-5 rounded-full p-0.5 flex items-center transition-all border"
                  style={{
                    background: on ? 'var(--fl-accent)' : 'var(--fl-pill-hover)',
                    justifyContent: on ? 'flex-end' : 'flex-start',
                    borderColor: on ? 'transparent' : 'var(--fl-border)',
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full block"
                    style={{ background: on ? 'var(--fl-on-accent)' : '#cbd5e1' }}
                  />
                </span>
              </button>
            );
          })}
        </section>

        {/* 5. Portability */}
        <section
          className="pt-3 border-t flex flex-wrap gap-2 mt-auto"
          style={{ borderColor: 'var(--fl-border-soft)' }}
        >
          <button
            type="button"
            onClick={onExportJson}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs cursor-pointer"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs cursor-pointer"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={onResetDefaults}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs cursor-pointer text-rose-400"
            style={{ borderColor: 'var(--fl-border-soft)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại mặc định</span>
          </button>
        </section>
      </aside>
    </div>
  );
}
