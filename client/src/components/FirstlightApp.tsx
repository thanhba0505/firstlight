'use client';

import type { MouseEvent as ReactMouseEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchCloudStartpage,
  fetchSession,
  fetchWeather,
  logoutSession,
  startGatewaySsoLogin,
  syncCloudStartpage,
} from '@/lib/api';
import {
  createDefaultSnapshot,
  FX_LABELS,
  FX_ORDER,
  MOOD_META,
  MOOD_ORDER,
  resolveCircadianMood,
} from '@/lib/defaults';
import { loadLocalSnapshot, saveLocalSnapshot } from '@/lib/storage';
import type {
  BookmarkItem,
  FxPresetId,
  MoodId,
  SearchEngineName,
  SessionUser,
  StartpageSnapshot,
  WeatherData,
  WidgetVisibility,
} from '@/lib/types';
import { AmbientWidgetsGrid } from './AmbientWidgetsGrid';
import { CommandPalette } from './CommandPalette';
import { CustomizeDrawer } from './CustomizeDrawer';
import { FloatingDock } from './FloatingDock';
import { FocusAudioCapsule } from './FocusAudioCapsule';
import { HorizonLightField } from './HorizonLightField';
import { SmartOmnibar } from './SmartOmnibar';
import { SolarClockHero } from './SolarClockHero';
import { ThemeGalleryModal } from './ThemeGalleryModal';
import { TopAmbientBar } from './TopAmbientBar';

export function FirstlightApp() {
  const [snapshot, setSnapshot] = useState<StartpageSnapshot>(() => createDefaultSnapshot());
  const [hydrated, setHydrated] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [activeBang, setActiveBang] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const omnibarRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const isAuthenticatedRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  // Instant local-first hydration (< 100ms), then background session + weather + cloud sync
  useEffect(() => {
    const local = loadLocalSnapshot();
    const effectiveMood = local.autoCircadian ? resolveCircadianMood() : local.mood;
    setSnapshot({ ...local, mood: effectiveMood });
    setHydrated(true);

    let cancelled = false;
    void fetchWeather().then((data) => {
      if (!cancelled && data) setWeather(data);
    });

    void fetchSession().then(async (session) => {
      if (cancelled) return;
      if (session.authenticated && session.user) {
        setUser(session.user);
        isAuthenticatedRef.current = true;
        setSyncStatus('syncing');
        const cloud = await fetchCloudStartpage();
        if (cancelled) return;
        if (cloud && cloud.workspaces.length > 0) {
          const nextMood = cloud.autoCircadian ? resolveCircadianMood() : cloud.mood;
          const merged = { ...cloud, mood: nextMood };
          setSnapshot(merged);
          saveLocalSnapshot(merged);
        }
        setSyncStatus('synced');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync CSS custom properties & HTML data-mood attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-mood', snapshot.mood);
    document.documentElement.style.setProperty('--fl-blur', `${snapshot.blurPx}px`);
    document.documentElement.style.setProperty(
      '--fl-surface-alpha',
      String(snapshot.surfaceOpacity / 100),
    );
  }, [snapshot.mood, snapshot.blurPx, snapshot.surfaceOpacity]);

  const commitSnapshot = useCallback((updater: (prev: StartpageSnapshot) => StartpageSnapshot) => {
    setSnapshot((prev) => {
      const next: StartpageSnapshot = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      saveLocalSnapshot(next);

      if (isAuthenticatedRef.current) {
        setSyncStatus('syncing');
        if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = window.setTimeout(() => {
          void syncCloudStartpage(next).then((saved) => {
            if (saved) setSyncStatus('synced');
          });
        }, 650);
      }

      return next;
    });
  }, []);

  const applyMoodWithReveal = useCallback(
    (nextMood: MoodId, event?: ReactMouseEvent<HTMLButtonElement>) => {
      const update = () => {
        commitSnapshot((prev) => ({ ...prev, mood: nextMood, autoCircadian: false }));
      };

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (typeof document.startViewTransition === 'function' && !reduced) {
        try {
          const x = event?.clientX ?? window.innerWidth - 160;
          const y = event?.clientY ?? 36;
          const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
          );
          document.documentElement.style.setProperty('--vt-x', `${x}px`);
          document.documentElement.style.setProperty('--vt-y', `${y}px`);
          document.documentElement.style.setProperty('--vt-r', `${radius}px`);
          document.startViewTransition(update);
          return;
        } catch {
          update();
          return;
        }
      }

      update();
    },
    [commitSnapshot],
  );

  const handleCycleMood = useCallback(
    (event?: ReactMouseEvent<HTMLButtonElement>) => {
      const idx = MOOD_ORDER.indexOf(snapshot.mood);
      const next = MOOD_ORDER[(idx + 1) % MOOD_ORDER.length];
      applyMoodWithReveal(next, event);
      showToast(`Nhịp sáng: ${MOOD_META[next].label}`);
    },
    [snapshot.mood, applyMoodWithReveal, showToast],
  );

  const handleCycleFxPreset = useCallback(() => {
    const idx = FX_ORDER.indexOf(snapshot.fxPreset);
    const next = FX_ORDER[(idx + 1) % FX_ORDER.length];
    commitSnapshot((prev) => ({ ...prev, fxPreset: next }));
    showToast(`Hiệu ứng chuột: ${FX_LABELS[next].label}`);
  }, [snapshot.fxPreset, commitSnapshot, showToast]);

  const handleToggleMotion = useCallback(() => {
    commitSnapshot((prev) => {
      const nextPaused = !prev.motionPaused;
      showToast(nextPaused ? 'Đã tạm dừng hiệu ứng nền & chuột' : 'Đã bật lại Horizon Light Field');
      return { ...prev, motionPaused: nextPaused };
    });
  }, [commitSnapshot, showToast]);

  const handleSelectWorkspace = useCallback(
    (slug: string) => {
      commitSnapshot((prev) => ({ ...prev, activeWorkspaceSlug: slug }));
    },
    [commitSnapshot],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const editing =
        activeEl?.tagName === 'INPUT' ||
        activeEl?.tagName === 'TEXTAREA' ||
        Boolean(activeEl?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setDrawerOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setDrawerOpen(false);
        setGalleryOpen(false);
        return;
      }
      if (editing || paletteOpen || galleryOpen || drawerOpen) return;

      const numericIdx = Number.parseInt(e.key, 10) - 1;
      if (numericIdx >= 0 && numericIdx < snapshot.workspaces.length) {
        handleSelectWorkspace(snapshot.workspaces[numericIdx].slug);
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'z') {
        setZenMode((prev) => !prev);
      } else if (lower === 'm') {
        handleToggleMotion();
      } else if (lower === 'e') {
        handleCycleFxPreset();
      } else if (lower === 't') {
        handleCycleMood();
      } else if (e.key === '/') {
        e.preventDefault();
        omnibarRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    drawerOpen,
    galleryOpen,
    paletteOpen,
    snapshot.workspaces,
    handleCycleFxPreset,
    handleCycleMood,
    handleSelectWorkspace,
    handleToggleMotion,
  ]);

  const activeWorkspace =
    snapshot.workspaces.find((ws) => ws.slug === snapshot.activeWorkspaceSlug) ??
    snapshot.workspaces[0];

  const handleToggleTask = (taskId: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== activeWorkspace.slug
          ? ws
          : {
              ...ws,
              focusTasks: ws.focusTasks.map((t) =>
                t.id === taskId ? { ...t, isDone: !t.isDone } : t,
              ),
            },
      ),
    }));
  };

  const handleAddTask = (text: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== activeWorkspace.slug
          ? ws
          : {
              ...ws,
              focusTasks: [
                ...ws.focusTasks,
                {
                  id: `task-${Date.now()}`,
                  text,
                  isDone: false,
                  sortOrder: ws.focusTasks.length,
                },
              ],
            },
      ),
    }));
    showToast('Đã thêm tiêu điểm mới');
  };

  const handleDeleteTask = (taskId: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== activeWorkspace.slug
          ? ws
          : {
              ...ws,
              focusTasks: ws.focusTasks.filter((t) => t.id !== taskId),
            },
      ),
    }));
  };

  const handleAddBookmark = (item: Omit<BookmarkItem, 'id' | 'sortOrder'>) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== activeWorkspace.slug
          ? ws
          : {
              ...ws,
              bookmarks: [
                ...ws.bookmarks,
                {
                  ...item,
                  id: `bm-${Date.now()}`,
                  sortOrder: ws.bookmarks.length,
                },
              ],
            },
      ),
    }));
    showToast(`Đã thêm "${item.label}" vào Dock`);
  };

  const handleRenameBookmark = (id: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== activeWorkspace.slug
          ? ws
          : {
              ...ws,
              bookmarks: ws.bookmarks.map((bm) =>
                bm.id !== id
                  ? bm
                  : {
                      ...bm,
                      label: bm.label.endsWith(' ★') ? bm.label.replace(' ★', '') : `${bm.label} ★`,
                    },
              ),
            },
      ),
    }));
  };

  const handleDeleteBookmark = (id: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== activeWorkspace.slug
          ? ws
          : {
              ...ws,
              bookmarks: ws.bookmarks.filter((bm) => bm.id !== id),
            },
      ),
    }));
    showToast('Đã xóa lối tắt khỏi Dock');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `firstlight-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu Firstlight JSON');
  };

  const handleImportJson = (raw: string) => {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        !('workspaces' in parsed) ||
        !Array.isArray((parsed as { workspaces: unknown }).workspaces)
      ) {
        showToast('Tệp JSON không đúng định dạng Firstlight');
        return;
      }
      const imported = parsed as Partial<StartpageSnapshot>;
      commitSnapshot((prev) => ({
        ...prev,
        ...imported,
        widgetVisibility: {
          ...prev.widgetVisibility,
          ...(imported.widgetVisibility ?? {}),
        },
        workspaces: imported.workspaces ?? prev.workspaces,
      }));
      showToast('Đã khôi phục cấu hình Firstlight từ JSON');
    } catch {
      showToast('Không thể đọc tệp JSON');
    }
  };

  const handleSignIn = () => {
    void startGatewaySsoLogin();
  };

  const handleSignOut = () => {
    void logoutSession().then(() => {
      setUser(null);
      isAuthenticatedRef.current = false;
      setSyncStatus('local');
      showToast('Đã chuyển về Guest Mode (dữ liệu vẫn lưu cục bộ)');
    });
  };

  return (
    <div className={zenMode ? 'zen-active' : ''}>
      <HorizonLightField
        mood={snapshot.mood}
        fxPreset={snapshot.fxPreset}
        motionPaused={snapshot.motionPaused}
        motionAmplitude={snapshot.motionAmplitude}
        showGrain={snapshot.widgetVisibility.grain}
      />

      <main
        className={`relative z-10 min-h-[100dvh] w-full flex flex-col justify-between px-5 sm:px-10 py-6 max-w-[1440px] mx-auto gap-6 transition-opacity duration-200 ${hydrated ? 'opacity-100' : 'opacity-95'}`}
      >
        <TopAmbientBar
          mood={snapshot.mood}
          fxPreset={snapshot.fxPreset}
          motionPaused={snapshot.motionPaused}
          zenMode={zenMode}
          showWeather={snapshot.widgetVisibility.weather}
          weather={weather}
          workspaces={snapshot.workspaces}
          activeWorkspaceSlug={activeWorkspace.slug}
          user={user}
          syncStatus={syncStatus}
          onCycleMood={handleCycleMood}
          onSelectWorkspace={handleSelectWorkspace}
          onToggleMotion={handleToggleMotion}
          onCycleFxPreset={handleCycleFxPreset}
          onOpenGallery={() => setGalleryOpen(true)}
          onToggleZen={() => setZenMode((prev) => !prev)}
          onOpenCustomize={() => setDrawerOpen(true)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        <section className="w-full flex flex-col items-center gap-6 my-auto py-2">
          <SolarClockHero
            mood={snapshot.mood}
            showSolarArc={snapshot.widgetVisibility.solar}
            zenMode={zenMode}
            zenIntention={snapshot.zenIntention}
            username={user?.username ?? null}
            onChangeZenIntention={(val) =>
              commitSnapshot((prev) => ({ ...prev, zenIntention: val }))
            }
          />

          <SmartOmnibar
            inputRef={omnibarRef}
            searchEngine={snapshot.searchEngine}
            activeBang={activeBang}
            onChangeEngine={(engine: SearchEngineName) =>
              commitSnapshot((prev) => ({ ...prev, searchEngine: engine }))
            }
            onChangeBang={setActiveBang}
            onOpenPalette={() => setPaletteOpen(true)}
            onNotify={showToast}
          />

          {!zenMode ? (
            <AmbientWidgetsGrid
              visibility={snapshot.widgetVisibility}
              motionPaused={snapshot.motionPaused}
              tasks={activeWorkspace.focusTasks}
              scratchpad={snapshot.scratchpad}
              user={user}
              syncStatus={syncStatus}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onChangeScratchpad={(val) => commitSnapshot((prev) => ({ ...prev, scratchpad: val }))}
              onSignIn={handleSignIn}
            />
          ) : null}
        </section>

        <footer className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="hidden lg:block text-xs" style={{ color: 'var(--fl-text-muted)' }}>
            Giữ chuột để tụ xoáy · Thả để bung sáng · Phím <span className="mono">E</span> đổi FX
          </div>

          {!zenMode ? (
            <FloatingDock
              mood={snapshot.mood}
              motionPaused={snapshot.motionPaused}
              bookmarks={activeWorkspace.bookmarks}
              onAddBookmark={handleAddBookmark}
              onRenameBookmark={handleRenameBookmark}
              onDeleteBookmark={handleDeleteBookmark}
            />
          ) : (
            <div />
          )}

          <FocusAudioCapsule
            visible={snapshot.widgetVisibility.capsule}
            audioVolume={snapshot.audioVolume}
            onNotify={showToast}
          />
        </footer>
      </main>

      <CustomizeDrawer
        open={drawerOpen}
        snapshot={snapshot}
        onClose={() => setDrawerOpen(false)}
        onSelectMood={(mood, evt) => applyMoodWithReveal(mood, evt)}
        onToggleAutoCircadian={() =>
          commitSnapshot((prev) => {
            const nextAuto = !prev.autoCircadian;
            return {
              ...prev,
              autoCircadian: nextAuto,
              mood: nextAuto ? resolveCircadianMood() : prev.mood,
            };
          })
        }
        onSelectFxPreset={(preset: FxPresetId) => {
          commitSnapshot((prev) => ({ ...prev, fxPreset: preset }));
          showToast(`Hiệu ứng chuột: ${FX_LABELS[preset].label}`);
        }}
        onToggleMotionPaused={handleToggleMotion}
        onChangeMotionAmplitude={(val) =>
          commitSnapshot((prev) => ({ ...prev, motionAmplitude: val }))
        }
        onChangeBlur={(val) => commitSnapshot((prev) => ({ ...prev, blurPx: val }))}
        onChangeSurfaceOpacity={(val) =>
          commitSnapshot((prev) => ({ ...prev, surfaceOpacity: val }))
        }
        onChangeAudioVolume={(val) => commitSnapshot((prev) => ({ ...prev, audioVolume: val }))}
        onToggleWidget={(key: keyof WidgetVisibility) =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: {
              ...prev.widgetVisibility,
              [key]: !prev.widgetVisibility[key],
            },
          }))
        }
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onResetDefaults={() => {
          commitSnapshot(() => createDefaultSnapshot());
          showToast('Đã đặt lại cấu hình Firstlight mặc định');
        }}
      />

      <CommandPalette
        open={paletteOpen}
        bookmarks={activeWorkspace.bookmarks}
        motionPaused={snapshot.motionPaused}
        zenMode={zenMode}
        onClose={() => setPaletteOpen(false)}
        onActivateBang={(code) => {
          setActiveBang(code);
          omnibarRef.current?.focus();
        }}
        onCycleFxPreset={handleCycleFxPreset}
        onOpenGallery={() => setGalleryOpen(true)}
        onToggleMotion={handleToggleMotion}
        onToggleZen={() => setZenMode((prev) => !prev)}
        onOpenCustomize={() => setDrawerOpen(true)}
      />

      <ThemeGalleryModal
        open={galleryOpen}
        activeMood={snapshot.mood}
        onClose={() => setGalleryOpen(false)}
        onPickMood={(mood, evt) => {
          applyMoodWithReveal(mood, evt);
          showToast(`Đã chuyển sang theme ${MOOD_META[mood].label}`);
        }}
      />

      {toastMsg ? (
        <div
          className="fl-glass-elevated fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-medium pointer-events-none"
          style={{ color: 'var(--fl-text-pri)' }}
          role="status"
          aria-live="polite"
        >
          {toastMsg}
        </div>
      ) : null}
    </div>
  );
}
