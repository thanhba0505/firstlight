'use client';

import type { ChangeEvent, FormEvent, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';
import { ChevronDown, Download, LocateFixed, Plus, RotateCcw, Upload, X } from 'lucide-react';
import {
  DEFAULT_QUICK_BANGS,
  FX_ORDER,
  MAX_VISIBLE_WIDGETS,
  MOOD_META,
  MOOD_ORDER,
  PRESET_WEATHER_CITIES,
} from '@/lib/defaults';
import type { FirstlightDict } from '@/lib/i18n';
import type {
  ClockFormat,
  DashboardWidgetItem,
  FxPresetId,
  LocaleCode,
  MoodId,
  SearchBangItem,
  StartpageSnapshot,
  WeatherLocation,
  WidgetLinkItem,
  WidgetVisibility,
} from '@/lib/types';
import { WidgetManagerSection } from './WidgetManagerSection';

type DisplayToggleKey = 'tilt' | 'solar' | 'weather' | 'grain';

interface CustomizeDrawerProps {
  open: boolean;
  snapshot: StartpageSnapshot;
  widgets: DashboardWidgetItem[];
  locale: LocaleCode;
  dict: FirstlightDict;
  locatingGps: boolean;
  onClose: () => void;
  onChangeLocale: (locale: LocaleCode) => void;
  onSelectMood: (mood: MoodId, event?: ReactMouseEvent<HTMLButtonElement>) => void;
  onToggleAutoCircadian: () => void;
  onChangeClockFormat: (format: ClockFormat) => void;
  onToggleShowSeconds: () => void;
  onSelectWeatherLocation: (location: WeatherLocation | null) => void;
  onDetectGpsLocation: () => void;
  onSelectFxPreset: (preset: FxPresetId) => void;
  onToggleMotionPaused: () => void;
  onChangeMotionAmplitude: (value: number) => void;
  onChangeBlur: (value: number) => void;
  onChangeSurfaceOpacity: (value: number) => void;
  onToggleDisplayOption: (key: DisplayToggleKey) => void;
  onToggleWidgetItem: (widgetId: string) => void;
  onReorderWidgets: (fromIndex: number, toIndex: number) => void;
  onCreateLinkWidget: (title: string, items: WidgetLinkItem[]) => void;
  onUpdateLinkWidget: (widgetId: string, title: string, items: WidgetLinkItem[]) => void;
  onDeleteLinkWidget: (widgetId: string) => void;
  onToggleQuickBangs: () => void;
  onToggleOpenInNewTab: () => void;
  onAddCustomBang: (bang: SearchBangItem) => void;
  onRemoveCustomBang: (code: string) => void;
  onResetCustomBangs: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onResetDefaults: () => void;
}

interface AccordionSectionProps {
  title: string;
  badge?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

function AccordionSection({ title, badge, defaultOpen = false, children }: AccordionSectionProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  return (
    <section
      className="rounded-2xl border overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'var(--fl-border-soft)' }}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/[0.03] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <h3
            className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
            style={{ color: expanded ? 'var(--fl-text-pri)' : 'var(--fl-text-sec)' }}
          >
            {title}
          </h3>
          {badge ? (
            <span
              className="mono text-xs px-1.5 py-0.5 rounded-md whitespace-nowrap"
              style={{ background: 'var(--fl-pill-hover)', color: 'var(--fl-accent)' }}
            >
              {badge}
            </span>
          ) : null}
        </div>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          style={{ color: 'var(--fl-text-muted)' }}
        />
      </button>

      {expanded ? (
        <div
          className="px-3.5 pb-3.5 pt-2.5 border-t flex flex-col gap-3"
          style={{ borderColor: 'var(--fl-border-soft)' }}
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}

interface SwitchRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function SwitchRow({ label, checked, onToggle }: SwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex items-center justify-between py-0.5 text-xs cursor-pointer"
    >
      <span style={{ color: checked ? 'var(--fl-text-pri)' : 'var(--fl-text-sec)' }}>{label}</span>
      <span
        className="w-10 h-5 rounded-full p-0.5 flex items-center transition-all border shrink-0"
        style={{
          background: checked ? 'var(--fl-accent)' : 'var(--fl-pill-hover)',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          borderColor: checked ? 'transparent' : 'var(--fl-border)',
        }}
      >
        <span
          className="w-3.5 h-3.5 rounded-full block"
          style={{ background: checked ? 'var(--fl-on-accent)' : '#cbd5e1' }}
        />
      </span>
    </button>
  );
}

export function CustomizeDrawer({
  open,
  snapshot,
  widgets,
  locale,
  dict,
  locatingGps,
  onClose,
  onChangeLocale,
  onSelectMood,
  onToggleAutoCircadian,
  onChangeClockFormat,
  onToggleShowSeconds,
  onSelectWeatherLocation,
  onDetectGpsLocation,
  onSelectFxPreset,
  onToggleMotionPaused,
  onChangeMotionAmplitude,
  onChangeBlur,
  onChangeSurfaceOpacity,
  onToggleDisplayOption,
  onToggleWidgetItem,
  onReorderWidgets,
  onCreateLinkWidget,
  onUpdateLinkWidget,
  onDeleteLinkWidget,
  onToggleQuickBangs,
  onToggleOpenInNewTab,
  onAddCustomBang,
  onRemoveCustomBang,
  onResetCustomBangs,
  onExportJson,
  onImportJson,
  onResetDefaults,
}: CustomizeDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [bangCode, setBangCode] = useState('');
  const [bangName, setBangName] = useState('');
  const [bangUrl, setBangUrl] = useState('');

  if (!open) return null;

  const clockFormat: ClockFormat = snapshot.widgetVisibility.clockFormat ?? '24h';
  const showSeconds = Boolean(snapshot.widgetVisibility.showSeconds);
  const showQuickBangs = snapshot.widgetVisibility.showQuickBangs !== false;
  const openInNewTab = Boolean(snapshot.widgetVisibility.openInNewTab);
  const activeLocation = snapshot.widgetVisibility.weatherLocation ?? null;
  const activeBangs =
    snapshot.widgetVisibility.customBangs && snapshot.widgetVisibility.customBangs.length > 0
      ? snapshot.widgetVisibility.customBangs
      : DEFAULT_QUICK_BANGS;

  const visibleWidgetCount = widgets.filter((w) => w.visible).length;

  const displayOptions: Array<{ key: DisplayToggleKey; label: string }> = [
    { key: 'solar', label: dict.customize.widgetLabels.solar },
    { key: 'weather', label: dict.customize.widgetLabels.weather },
    { key: 'tilt', label: dict.customize.widgetLabels.tilt },
    { key: 'grain', label: dict.customize.widgetLabels.grain },
  ];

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

  const handleCitySelect = (value: string) => {
    if (!value) {
      onSelectWeatherLocation(null);
      return;
    }
    const found = PRESET_WEATHER_CITIES.find((c) => c.name === value);
    if (found) onSelectWeatherLocation(found);
  };

  const handleAddBangSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanBody = bangCode
      .trim()
      .toLowerCase()
      .replace(/^!+/, '')
      .replace(/[^a-z0-9]/g, '');
    const cleanName = bangName.trim();
    const cleanUrl = bangUrl.trim();
    if (!cleanBody || !cleanName || !cleanUrl) return;
    const normalizedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
    onAddCustomBang({
      code: `!${cleanBody.slice(0, 10)}`,
      name: cleanName.slice(0, 24),
      urlTemplate: normalizedUrl,
    });
    setBangCode('');
    setBangName('');
    setBangUrl('');
  };

  const selectedCityValue =
    activeLocation && PRESET_WEATHER_CITIES.some((c) => c.name === activeLocation.name)
      ? activeLocation.name
      : '';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex justify-end p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.customize.title}
    >
      <aside className="fl-glass-elevated w-full max-w-[400px] h-full rounded-[26px] p-5 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
            {dict.customize.title}
          </h2>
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

        {/* 1. Theme & Language (Frequently used — Open by default) */}
        <AccordionSection title={dict.customize.circadian} defaultOpen>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs whitespace-nowrap" style={{ color: 'var(--fl-text-sec)' }}>
              {dict.customize.language}
            </span>
            <div
              className="grid grid-cols-2 p-0.5 rounded-xl border text-xs"
              style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border-soft)' }}
            >
              <button
                type="button"
                onClick={() => onChangeLocale('vi')}
                className="px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-all"
                style={{
                  background: locale === 'vi' ? 'var(--fl-accent)' : 'transparent',
                  color: locale === 'vi' ? 'var(--fl-on-accent)' : 'var(--fl-text-sec)',
                }}
              >
                Tiếng Việt
              </button>
              <button
                type="button"
                onClick={() => onChangeLocale('en')}
                className="px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-all"
                style={{
                  background: locale === 'en' ? 'var(--fl-accent)' : 'transparent',
                  color: locale === 'en' ? 'var(--fl-on-accent)' : 'var(--fl-text-sec)',
                }}
              >
                English
              </button>
            </div>
          </div>

          <SwitchRow
            label={dict.customize.autoByTime}
            checked={snapshot.autoCircadian}
            onToggle={onToggleAutoCircadian}
          />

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
                    <span>{dict.moods[moodId].label}</span>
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
        </AccordionSection>

        {/* 2. Widgets (Dedicated group with drag-and-drop + dynamic link widgets — Open by default) */}
        <AccordionSection
          title={dict.customize.widgetsSection}
          badge={`${visibleWidgetCount}/${MAX_VISIBLE_WIDGETS}`}
          defaultOpen
        >
          <WidgetManagerSection
            widgets={widgets}
            dict={dict}
            onToggleWidgetItem={onToggleWidgetItem}
            onReorderWidgets={onReorderWidgets}
            onCreateLinkWidget={onCreateLinkWidget}
            onUpdateLinkWidget={onUpdateLinkWidget}
            onDeleteLinkWidget={onDeleteLinkWidget}
          />
        </AccordionSection>

        {/* 3. Clock & Weather (Collapsed by default) */}
        <AccordionSection title={dict.customize.clockAndWeather}>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--fl-text-sec)' }}>{dict.customize.clockFormat}</span>
            <div
              className="grid grid-cols-2 p-0.5 rounded-xl border"
              style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border-soft)' }}
            >
              {(['24h', '12h'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onChangeClockFormat(fmt)}
                  className="px-2.5 py-1 rounded-lg mono font-medium cursor-pointer transition-all"
                  style={{
                    background: clockFormat === fmt ? 'var(--fl-accent)' : 'transparent',
                    color: clockFormat === fmt ? 'var(--fl-on-accent)' : 'var(--fl-text-sec)',
                  }}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <SwitchRow
            label={dict.customize.showSeconds}
            checked={showSeconds}
            onToggle={onToggleShowSeconds}
          />

          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: 'var(--fl-text-sec)' }}>{dict.customize.weatherCity}</span>
              <button
                type="button"
                onClick={onDetectGpsLocation}
                disabled={locatingGps}
                className="inline-flex items-center gap-1 cursor-pointer hover:underline disabled:opacity-60 whitespace-nowrap"
                style={{ color: 'var(--fl-accent)' }}
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>{locatingGps ? dict.customize.detectingGps : dict.customize.detectGps}</span>
              </button>
            </div>
            <select
              value={selectedCityValue}
              onChange={(e) => handleCitySelect(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none cursor-pointer"
              style={{
                background: 'var(--fl-solid)',
                borderColor: 'var(--fl-border)',
                color: 'var(--fl-text-pri)',
              }}
              aria-label={dict.customize.weatherCity}
            >
              <option value="">
                {activeLocation && !selectedCityValue
                  ? `GPS (${activeLocation.name})`
                  : dict.customize.defaultCity}
              </option>
              {PRESET_WEATHER_CITIES.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </AccordionSection>

        {/* 4. Search & Quick Bangs (Collapsed by default) */}
        <AccordionSection title={dict.customize.searchSection}>
          <SwitchRow
            label={dict.customize.widgetLabels.openInNewTab}
            checked={openInNewTab}
            onToggle={onToggleOpenInNewTab}
          />
          <SwitchRow
            label={dict.customize.widgetLabels.quickBangs}
            checked={showQuickBangs}
            onToggle={onToggleQuickBangs}
          />

          <div
            className="pt-2 border-t flex flex-col gap-2"
            style={{ borderColor: 'var(--fl-border-soft)' }}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span style={{ color: 'var(--fl-text-sec)' }}>{dict.customize.bangsSection}</span>
              <button
                type="button"
                onClick={onResetCustomBangs}
                className="text-xs cursor-pointer hover:underline whitespace-nowrap"
                style={{ color: 'var(--fl-text-muted)' }}
              >
                {dict.customize.resetBangs}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeBangs.map((item) => (
                <span
                  key={item.code}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs"
                  style={{
                    background: 'var(--fl-pill-hover)',
                    borderColor: 'var(--fl-border-soft)',
                    color: 'var(--fl-text-pri)',
                  }}
                >
                  <span className="mono" style={{ color: 'var(--fl-accent)' }}>
                    {item.code}
                  </span>
                  <span>{item.name}</span>
                  {activeBangs.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => onRemoveCustomBang(item.code)}
                      className="opacity-65 hover:opacity-100 cursor-pointer"
                      aria-label={`${dict.common.delete} ${item.code}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  ) : null}
                </span>
              ))}
            </div>

            <form onSubmit={handleAddBangSubmit} className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={bangCode}
                  onChange={(e) => setBangCode(e.target.value)}
                  placeholder={dict.customize.bangCodePlaceholder}
                  className="w-24 px-2.5 py-1.5 rounded-xl border text-xs mono bg-transparent outline-none"
                  style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
                />
                <input
                  type="text"
                  value={bangName}
                  onChange={(e) => setBangName(e.target.value)}
                  placeholder={dict.customize.bangNamePlaceholder}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={bangUrl}
                  onChange={(e) => setBangUrl(e.target.value)}
                  placeholder={dict.customize.bangUrlPlaceholder}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer flex items-center gap-1 shrink-0"
                  style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{dict.common.add}</span>
                </button>
              </div>
            </form>
          </div>
        </AccordionSection>

        {/* 5. Display, Motion & Glass Effects (Collapsed by default) */}
        <AccordionSection title={dict.customize.displayEffectsSection}>
          <div className="flex flex-col gap-1.5">
            {displayOptions.map(({ key, label }) => (
              <SwitchRow
                key={key}
                label={label}
                checked={Boolean(snapshot.widgetVisibility[key as keyof WidgetVisibility])}
                onToggle={() => onToggleDisplayOption(key)}
              />
            ))}
          </div>

          <div
            className="pt-2 border-t flex flex-col gap-2.5"
            style={{ borderColor: 'var(--fl-border-soft)' }}
          >
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--fl-text-sec)' }}>{dict.customize.motionSection}</span>
              <button
                type="button"
                onClick={onToggleMotionPaused}
                className="text-xs cursor-pointer"
                style={{
                  color: snapshot.motionPaused ? 'var(--fl-text-muted)' : 'var(--fl-accent)',
                }}
              >
                {snapshot.motionPaused ? dict.customize.motionPaused : dict.customize.motionActive}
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
                      {dict.fx[preset].label}
                    </div>
                    <div
                      className="text-xs mt-0.5 line-clamp-1"
                      style={{ color: 'var(--fl-text-muted)' }}
                    >
                      {dict.fx[preset].desc}
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'var(--fl-text-sec)' }}>
                  {dict.customize.motionAmplitude}
                </span>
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
          </div>

          <div
            className="pt-2 border-t flex flex-col gap-2.5"
            style={{ borderColor: 'var(--fl-border-soft)' }}
          >
            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'var(--fl-text-sec)' }}>{dict.customize.blurLabel}</span>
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
                <span style={{ color: 'var(--fl-text-sec)' }}>{dict.customize.opacityLabel}</span>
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
          </div>
        </AccordionSection>

        {/* 6. Backup & Reset (Least used — Collapsed by default) */}
        <AccordionSection title={dict.customize.backupSection}>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs cursor-pointer"
              style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{dict.customize.exportJson}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs cursor-pointer"
              style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-pri)' }}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{dict.customize.importJson}</span>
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
              <span>{dict.customize.resetDefaults}</span>
            </button>
          </div>
        </AccordionSection>
      </aside>
    </div>
  );
}
