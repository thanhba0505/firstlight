'use client';

import type { MouseEvent } from 'react';
import { CloudSun, Pause, Play, SlidersHorizontal, Sparkles, UserRound } from 'lucide-react';
import type { FirstlightDict } from '@/lib/i18n';
import { getWeatherConditionLabel } from '@/lib/i18n';
import type { FxPresetId, LocaleCode, MoodId, SessionUser, WeatherData } from '@/lib/types';

interface TopAmbientBarProps {
  mood: MoodId;
  fxPreset: FxPresetId;
  motionPaused: boolean;
  showWeather: boolean;
  weather: WeatherData | null;
  weatherCityName: string | null;
  locale: LocaleCode;
  dict: FirstlightDict;
  user: SessionUser | null;
  syncStatus: 'local' | 'syncing' | 'synced';
  onCycleMood: (event: MouseEvent<HTMLButtonElement>) => void;
  onToggleMotion: () => void;
  onCycleFxPreset: () => void;
  onToggleLocale: () => void;
  onOpenGallery: () => void;
  onOpenCustomize: () => void;
  onOpenAccount: () => void;
}

export function TopAmbientBar({
  mood,
  fxPreset,
  motionPaused,
  showWeather,
  weather,
  weatherCityName,
  locale,
  dict,
  user,
  syncStatus,
  onCycleMood,
  onToggleMotion,
  onCycleFxPreset,
  onToggleLocale,
  onOpenGallery,
  onOpenCustomize,
  onOpenAccount,
}: TopAmbientBarProps) {
  const weatherLabel = weather
    ? getWeatherConditionLabel(weather.weatherCode, locale)
    : dict.topBar.weatherDefault;

  return (
    <header className="relative z-20 w-full flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onCycleMood}
          className="flex items-center gap-2 text-left cursor-pointer"
          title={dict.topBar.cycleMoodTitle}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            style={{ color: 'var(--fl-accent)' }}
          >
            <path
              d="M12 3V5.5M5.6 6.6L7.4 8.4M18.4 6.6L16.6 8.4M7 15.5C7 12.74 9.24 10.5 12 10.5C14.76 10.5 17 12.74 17 15.5M3 16.5H21M6.5 20H17.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="text-[15px] font-semibold tracking-tight"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            Firstlight
          </span>
        </button>

        {showWeather ? (
          <button
            type="button"
            onClick={onOpenCustomize}
            className="hidden sm:flex items-center gap-2 pl-4 border-l text-xs cursor-pointer hover:opacity-90 transition"
            style={{ borderColor: 'var(--fl-border)' }}
            title={dict.customize.weatherCity}
          >
            <CloudSun className="w-4 h-4 shrink-0" style={{ color: 'var(--fl-accent)' }} />
            <span className="mono font-medium" style={{ color: 'var(--fl-text-pri)' }}>
              {weather ? `${weather.temperatureC}°C` : '24°C'}
            </span>
            <span style={{ color: 'var(--fl-text-sec)' }}>{weatherLabel}</span>
            {weatherCityName ? (
              <span className="hidden lg:inline" style={{ color: 'var(--fl-text-muted)' }}>
                · {weatherCityName}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onToggleMotion}
          className="fl-glass-subtle w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:opacity-90 transition"
          title={motionPaused ? dict.topBar.resumeMotion : dict.topBar.pauseMotion}
          aria-label={motionPaused ? dict.topBar.resumeMotion : dict.topBar.pauseMotion}
        >
          {motionPaused ? (
            <Play className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
          ) : (
            <Pause className="w-3.5 h-3.5" style={{ color: 'var(--fl-text-sec)' }} />
          )}
        </button>

        <button
          type="button"
          onClick={onCycleFxPreset}
          className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
          title={dict.topBar.cycleFxTitle}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
          <span style={{ color: 'var(--fl-text-pri)' }}>{dict.fx[fxPreset].label}</span>
          <span className="mono hidden xl:inline" style={{ color: 'var(--fl-text-muted)' }}>
            E
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenGallery}
          className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
          title={dict.topBar.themesTitle}
        >
          <span className="flex -space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-900" />
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 border border-slate-900" />
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 border border-slate-900" />
            <span className="w-2.5 h-2.5 rounded-full bg-sky-300 border border-slate-900" />
          </span>
          <span className="hidden md:inline" style={{ color: 'var(--fl-text-pri)' }}>
            {dict.topBar.themes}
          </span>
        </button>

        <button
          type="button"
          onClick={onCycleMood}
          className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
          title={dict.topBar.cycleMoodTitle}
        >
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--fl-accent)' }} />
          <span style={{ color: 'var(--fl-text-pri)' }}>{dict.moods[mood].label}</span>
          <span className="mono hidden md:inline" style={{ color: 'var(--fl-text-muted)' }}>
            T
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLocale}
          className="fl-glass-subtle rounded-full px-2.5 py-1.5 mono text-xs font-medium cursor-pointer hover:opacity-90 transition uppercase"
          style={{ color: 'var(--fl-text-pri)' }}
          title={dict.topBar.toggleLanguageTitle}
          aria-label={dict.topBar.toggleLanguageTitle}
        >
          {locale}
        </button>

        <button
          type="button"
          onClick={onOpenCustomize}
          className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
          title={dict.topBar.customizeTitle}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
          <span className="hidden sm:inline" style={{ color: 'var(--fl-text-pri)' }}>
            {dict.topBar.customize}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAccount}
          className="fl-glass-subtle w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:opacity-90 transition"
          title={
            user
              ? `${user.username} (${syncStatus === 'syncing' ? dict.common.syncing : dict.common.synced})`
              : dict.topBar.accountTitleGuest
          }
          aria-label={dict.topBar.accountLabel}
        >
          <UserRound
            className="w-4 h-4"
            style={{ color: user ? 'var(--fl-accent)' : 'var(--fl-text-pri)' }}
          />
        </button>
      </div>
    </header>
  );
}
