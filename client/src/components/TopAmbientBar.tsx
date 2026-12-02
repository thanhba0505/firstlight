'use client';

import type { MouseEvent } from 'react';
import { CloudSun, LogIn, LogOut, Pause, Play, SlidersHorizontal, Sparkles } from 'lucide-react';
import { FX_LABELS, MOOD_META } from '@/lib/defaults';
import type { FxPresetId, MoodId, SessionUser, WeatherData, WorkspaceItem } from '@/lib/types';

interface TopAmbientBarProps {
  mood: MoodId;
  fxPreset: FxPresetId;
  motionPaused: boolean;
  zenMode: boolean;
  showWeather: boolean;
  weather: WeatherData | null;
  workspaces: WorkspaceItem[];
  activeWorkspaceSlug: string;
  user: SessionUser | null;
  syncStatus: 'local' | 'syncing' | 'synced';
  onCycleMood: (event: MouseEvent<HTMLButtonElement>) => void;
  onSelectWorkspace: (slug: string) => void;
  onToggleMotion: () => void;
  onCycleFxPreset: () => void;
  onOpenGallery: () => void;
  onToggleZen: () => void;
  onOpenCustomize: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function TopAmbientBar({
  mood,
  fxPreset,
  motionPaused,
  zenMode,
  showWeather,
  weather,
  workspaces,
  activeWorkspaceSlug,
  user,
  syncStatus,
  onCycleMood,
  onSelectWorkspace,
  onToggleMotion,
  onCycleFxPreset,
  onOpenGallery,
  onToggleZen,
  onOpenCustomize,
  onSignIn,
  onSignOut,
}: TopAmbientBarProps) {
  return (
    <header className="w-full flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onCycleMood}
          className="flex items-center gap-2 text-left cursor-pointer"
          title="Chuyển nhịp sáng tiếp theo (T)"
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

        {showWeather && !zenMode ? (
          <div
            className="hidden sm:flex items-center gap-2 pl-4 border-l text-xs"
            style={{ borderColor: 'var(--fl-border)' }}
          >
            <CloudSun className="w-4 h-4" style={{ color: 'var(--fl-accent)' }} />
            <span className="mono font-medium" style={{ color: 'var(--fl-text-pri)' }}>
              {weather ? `${weather.temperatureC}°C` : '24°C'}
            </span>
            <span style={{ color: 'var(--fl-text-sec)' }}>
              {weather ? weather.conditionLabel : 'Sương sớm'}
            </span>
          </div>
        ) : null}
      </div>

      {!zenMode ? (
        <nav className="fl-glass rounded-full p-1 flex items-center gap-1" aria-label="Workspaces">
          {workspaces.map((ws, index) => {
            const active = ws.slug === activeWorkspaceSlug;
            return (
              <button
                key={ws.slug}
                type="button"
                onClick={() => onSelectWorkspace(ws.slug)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all border"
                style={{
                  background: active ? 'var(--fl-accent-soft)' : 'transparent',
                  borderColor: active ? 'var(--fl-accent-ring)' : 'transparent',
                  color: active ? 'var(--fl-accent)' : 'var(--fl-text-sec)',
                }}
              >
                <span>{ws.name}</span>
                <span className="mono opacity-65">{index + 1}</span>
              </button>
            );
          })}
        </nav>
      ) : null}

      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onToggleMotion}
          className="fl-glass-subtle w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:opacity-90 transition"
          title="Tạm dừng / Bật hiệu ứng nền & chuột (M)"
          aria-label={motionPaused ? 'Bật hiệu ứng nền' : 'Tạm dừng hiệu ứng nền'}
        >
          {motionPaused ? (
            <Play className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
          ) : (
            <Pause className="w-3.5 h-3.5" style={{ color: 'var(--fl-text-sec)' }} />
          )}
        </button>

        {!zenMode ? (
          <>
            <button
              type="button"
              onClick={onCycleFxPreset}
              className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
              title="Đổi hiệu ứng chuột (E)"
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
              <span style={{ color: 'var(--fl-text-pri)' }}>{FX_LABELS[fxPreset].label}</span>
              <span className="mono hidden xl:inline" style={{ color: 'var(--fl-text-muted)' }}>
                E
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenGallery}
              className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
              title="So sánh 4 Circadian Themes"
            >
              <span className="flex -space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-900" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-100 border border-slate-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-orange-400 border border-slate-900" />
                <span className="w-2.5 h-2.5 rounded-full bg-sky-300 border border-slate-900" />
              </span>
              <span className="hidden md:inline" style={{ color: 'var(--fl-text-pri)' }}>
                4 Themes
              </span>
            </button>
          </>
        ) : null}

        <button
          type="button"
          onClick={onCycleMood}
          className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
          title="Chuyển nhịp sáng (T)"
        >
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--fl-accent)' }} />
          <span style={{ color: 'var(--fl-text-pri)' }}>{MOOD_META[mood].label}</span>
          <span className="mono hidden md:inline" style={{ color: 'var(--fl-text-muted)' }}>
            T
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleZen}
          className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
          title="Zen Mode (Z)"
        >
          <span style={{ color: 'var(--fl-text-pri)' }}>{zenMode ? 'Thoát Zen' : 'Zen'}</span>
        </button>

        {!zenMode ? (
          <button
            type="button"
            onClick={onOpenCustomize}
            className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
            title="Tùy biến không gian (⌘,)"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
            <span className="hidden sm:inline" style={{ color: 'var(--fl-text-pri)' }}>
              Tùy biến
            </span>
          </button>
        ) : null}

        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
            title={`Đăng xuất (${user.email}) · ${syncStatus === 'syncing' ? 'Đang đồng bộ' : 'Đã đồng bộ Cloud'}`}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{
                background: syncStatus === 'syncing' ? 'var(--fl-sky)' : 'var(--fl-success)',
              }}
            />
            <span className="max-w-[90px] truncate" style={{ color: 'var(--fl-text-pri)' }}>
              {user.username}
            </span>
            <LogOut className="w-3.5 h-3.5" style={{ color: 'var(--fl-text-sec)' }} />
          </button>
        ) : !zenMode ? (
          <button
            type="button"
            onClick={onSignIn}
            className="fl-glass-subtle rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition"
            title="Đăng nhập Central Gateway để đồng bộ Cloud"
          >
            <LogIn className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
            <span className="hidden lg:inline" style={{ color: 'var(--fl-text-pri)' }}>
              Sync SSO
            </span>
          </button>
        ) : null}
      </div>
    </header>
  );
}
