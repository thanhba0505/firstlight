'use client';

import type { MouseEvent as ReactMouseEvent } from 'react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  fetchCloudStartpage,
  fetchSession,
  fetchStartpageMeta,
  fetchWeather,
  logoutSession,
  syncCloudStartpage,
} from '@/lib/api';
import {
  createDefaultSnapshot,
  DEFAULT_QUICK_BANGS,
  FX_ORDER,
  MAX_TOTAL_WIDGETS,
  MAX_VISIBLE_WIDGETS,
  MOOD_ORDER,
  resolveCircadianMood,
  resolveWidgetItems,
} from '@/lib/defaults';
import { getDict } from '@/lib/i18n';
import {
  clearLocalSnapshot,
  loadCachedUser,
  loadCachedWeather,
  loadCacheMeta,
  loadLocalSnapshot,
  saveCachedUser,
  saveCachedWeather,
  saveCacheMeta,
  saveLocalSnapshot,
} from '@/lib/storage';
import type {
  BookmarkItem,
  ClockFormat,
  DashboardWidgetItem,
  FxPresetId,
  LocaleCode,
  MoodId,
  SearchBangItem,
  SearchEngineName,
  SessionUser,
  StartpageSnapshot,
  WeatherData,
  WeatherLocation,
  WidgetLinkItem,
} from '@/lib/types';
import { AccountDrawer } from './AccountDrawer';
import { AmbientWidgetsGrid } from './AmbientWidgetsGrid';
import { CustomizeDrawer } from './CustomizeDrawer';
import { FloatingDock } from './FloatingDock';
import { HorizonLightField } from './HorizonLightField';
import { SmartOmnibar } from './SmartOmnibar';
import { SolarClockHero } from './SolarClockHero';
import { ThemeGalleryModal } from './ThemeGalleryModal';
import { TopAmbientBar } from './TopAmbientBar';

const DEFAULT_LAT = 10.8231;
const DEFAULT_LON = 106.6297;
const DEFAULT_SUNRISE = 354;
const DEFAULT_SUNSET = 1058;

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function loadInitialSnapshot(): StartpageSnapshot {
  const local = loadLocalSnapshot();
  const effectiveMood = local.autoCircadian ? resolveCircadianMood() : local.mood;
  return { ...local, mood: effectiveMood };
}

export function FirstlightApp() {
  const [mounted, setMounted] = useState(false);

  // Defer rendering until client mount so SSR never paints default clock/settings/widgets
  useIsomorphicLayoutEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <FirstlightShell />;
}

function FirstlightShell() {
  const [snapshot, setSnapshot] = useState<StartpageSnapshot>(() => loadInitialSnapshot());
  const [activeBang, setActiveBang] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(() => loadCachedUser());
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>(() => {
    const meta = loadCacheMeta();
    const cachedUser = loadCachedUser();
    return cachedUser && meta.userId === cachedUser.id && Boolean(meta.lastSyncedAt)
      ? 'synced'
      : 'local';
  });
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    () => loadCacheMeta().lastSyncedAt,
  );
  const [weather, setWeather] = useState<WeatherData | null>(() => {
    const loc = snapshot.widgetVisibility.weatherLocation;
    return loadCachedWeather(loc?.lat ?? DEFAULT_LAT, loc?.lon ?? DEFAULT_LON);
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const omnibarRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const userRef = useRef<SessionUser | null>(null);
  const snapshotRef = useRef<StartpageSnapshot>(snapshot);
  snapshotRef.current = snapshot;

  const locale: LocaleCode = snapshot.widgetVisibility.locale === 'en' ? 'en' : 'vi';
  const dict = useMemo(() => getDict(locale), [locale]);
  const dictRef = useRef(dict);
  dictRef.current = dict;

  const clockFormat: ClockFormat = snapshot.widgetVisibility.clockFormat ?? '24h';
  const showSeconds = Boolean(snapshot.widgetVisibility.showSeconds);
  const showQuickBangs = snapshot.widgetVisibility.showQuickBangs !== false;
  const openInNewTab = Boolean(snapshot.widgetVisibility.openInNewTab);
  const weatherLocation = snapshot.widgetVisibility.weatherLocation ?? null;
  const quickBangs: SearchBangItem[] = useMemo(
    () =>
      snapshot.widgetVisibility.customBangs && snapshot.widgetVisibility.customBangs.length > 0
        ? snapshot.widgetVisibility.customBangs
        : DEFAULT_QUICK_BANGS,
    [snapshot.widgetVisibility.customBangs],
  );
  const widgetItems: DashboardWidgetItem[] = useMemo(
    () => resolveWidgetItems(snapshot.widgetVisibility),
    [snapshot.widgetVisibility],
  );

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  // Background session check + lightweight revision check for multi-device sync
  useEffect(() => {
    const local = loadLocalSnapshot();
    const meta = loadCacheMeta();
    let cancelled = false;

    void fetchSession().then(async (session) => {
      if (cancelled) return;
      if (!session.authenticated || !session.user) {
        saveCachedUser(null);
        setUser(null);
        userRef.current = null;
        setSyncStatus('local');
        return;
      }

      saveCachedUser(session.user);
      setUser(session.user);
      userRef.current = session.user;

      const hasOwnCache = meta.userId === session.user.id && Boolean(meta.lastSyncedAt);
      if (hasOwnCache) {
        setSyncStatus('synced');
        // Lightweight background revision check: only pull full snapshot when another device has newer data
        const cloudMeta = await fetchStartpageMeta();
        if (cancelled || !cloudMeta || cloudMeta.revision <= local.revision) {
          return;
        }
      }

      setSyncStatus('syncing');
      const cloud = await fetchCloudStartpage();
      if (cancelled) return;
      const nowIso = new Date().toISOString();
      if (cloud && cloud.workspaces.length > 0) {
        const nextMood = cloud.autoCircadian ? resolveCircadianMood() : cloud.mood;
        const merged = { ...cloud, mood: nextMood };
        setSnapshot(merged);
        saveLocalSnapshot(merged);
      }
      saveCacheMeta({ userId: session.user.id, lastSyncedAt: nowIso });
      setLastSyncedAt(nowIso);
      setSyncStatus('synced');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch weather in background and persist cache for instant reload
  const weatherLat = weatherLocation?.lat ?? DEFAULT_LAT;
  const weatherLon = weatherLocation?.lon ?? DEFAULT_LON;
  useEffect(() => {
    let cancelled = false;
    void fetchWeather(weatherLat, weatherLon).then((data) => {
      if (!cancelled && data) {
        saveCachedWeather(weatherLat, weatherLon, data);
        setWeather(data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [weatherLat, weatherLon]);

  // Sync CSS custom properties, data-mood, and document language
  useEffect(() => {
    document.documentElement.setAttribute('data-mood', snapshot.mood);
    document.documentElement.lang = locale;
    document.documentElement.style.setProperty('--fl-blur', `${snapshot.blurPx}px`);
    document.documentElement.style.setProperty(
      '--fl-surface-alpha',
      String(snapshot.surfaceOpacity / 100),
    );
  }, [snapshot.mood, snapshot.blurPx, snapshot.surfaceOpacity, locale]);

  const commitSnapshot = useCallback((updater: (prev: StartpageSnapshot) => StartpageSnapshot) => {
    const next: StartpageSnapshot = {
      ...updater(snapshotRef.current),
      updatedAt: new Date().toISOString(),
    };
    snapshotRef.current = next;
    setSnapshot(next);
    saveLocalSnapshot(next);

    const activeUser = userRef.current;
    if (!activeUser) return;

    setSyncStatus('syncing');
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      void syncCloudStartpage(next).then((saved) => {
        if (!saved) {
          setSyncStatus('local');
          return;
        }
        const nowIso = new Date().toISOString();
        // Keep local revision aligned with server so background revision check stays accurate
        setSnapshot((current) => {
          const updated = { ...current, revision: saved.revision };
          snapshotRef.current = updated;
          saveLocalSnapshot(updated);
          return updated;
        });
        saveCacheMeta({ userId: activeUser.id, lastSyncedAt: nowIso });
        setLastSyncedAt(nowIso);
        setSyncStatus('synced');
      });
    }, 600);
  }, []);

  const applyMoodWithReveal = useCallback(
    (nextMood: MoodId, event?: ReactMouseEvent<HTMLButtonElement>, autoCircadian = false) => {
      const update = () => {
        commitSnapshot((prev) => ({ ...prev, mood: nextMood, autoCircadian }));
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
      if (snapshot.autoCircadian) {
        const first = MOOD_ORDER[0];
        applyMoodWithReveal(first, event, false);
        showToast(dictRef.current.toasts.moodChanged(dictRef.current.moods[first].label));
        return;
      }
      const idx = MOOD_ORDER.indexOf(snapshot.mood);
      if (idx === MOOD_ORDER.length - 1) {
        const resolved = resolveCircadianMood();
        applyMoodWithReveal(resolved, event, true);
        showToast(
          dictRef.current.toasts.moodChanged(`Auto (${dictRef.current.moods[resolved].label})`),
        );
        return;
      }
      const next = MOOD_ORDER[idx + 1];
      applyMoodWithReveal(next, event, false);
      showToast(dictRef.current.toasts.moodChanged(dictRef.current.moods[next].label));
    },
    [snapshot.autoCircadian, snapshot.mood, applyMoodWithReveal, showToast],
  );

  const handleCycleFxPreset = useCallback(() => {
    const idx = FX_ORDER.indexOf(snapshot.fxPreset);
    const next = FX_ORDER[(idx + 1) % FX_ORDER.length];
    commitSnapshot((prev) => ({ ...prev, fxPreset: next }));
    showToast(dictRef.current.toasts.fxChanged(dictRef.current.fx[next].label));
  }, [snapshot.fxPreset, commitSnapshot, showToast]);

  const handleToggleMotion = useCallback(() => {
    commitSnapshot((prev) => {
      const nextPaused = !prev.motionPaused;
      showToast(
        nextPaused ? dictRef.current.toasts.motionPaused : dictRef.current.toasts.motionResumed,
      );
      return { ...prev, motionPaused: nextPaused };
    });
  }, [commitSnapshot, showToast]);

  const handleChangeLocale = useCallback(
    (nextLocale: LocaleCode) => {
      commitSnapshot((prev) => ({
        ...prev,
        widgetVisibility: {
          ...prev.widgetVisibility,
          locale: nextLocale,
        },
      }));
      showToast(getDict(nextLocale).toasts.languageChanged);
    },
    [commitSnapshot, showToast],
  );

  const handleToggleLocale = useCallback(() => {
    handleChangeLocale(locale === 'vi' ? 'en' : 'vi');
  }, [locale, handleChangeLocale]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const editing =
        activeEl?.tagName === 'INPUT' ||
        activeEl?.tagName === 'TEXTAREA' ||
        activeEl?.tagName === 'SELECT' ||
        Boolean(activeEl?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setDrawerOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setAccountOpen(false);
        setGalleryOpen(false);
        return;
      }
      if (editing || galleryOpen || drawerOpen || accountOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const lower = e.key.toLowerCase();
      if (lower === 'm') {
        handleToggleMotion();
      } else if (lower === 'e') {
        handleCycleFxPreset();
      } else if (lower === 't') {
        handleCycleMood();
      } else if (lower === 'f' || e.key === '/') {
        e.preventDefault();
        omnibarRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    accountOpen,
    drawerOpen,
    galleryOpen,
    handleCycleFxPreset,
    handleCycleMood,
    handleToggleMotion,
  ]);

  const primarySpace =
    snapshot.workspaces.find((ws) => ws.slug === snapshot.activeWorkspaceSlug) ??
    snapshot.workspaces[0];

  const handleToggleTask = (taskId: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== primarySpace.slug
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
        ws.slug !== primarySpace.slug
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
    showToast(dict.toasts.taskAdded);
  };

  const handleUpdateTask = (taskId: string, text: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== primarySpace.slug
          ? ws
          : {
              ...ws,
              focusTasks: ws.focusTasks.map((t) => (t.id === taskId ? { ...t, text } : t)),
            },
      ),
    }));
  };

  const handleClearDoneTasks = () => {
    const doneCount = primarySpace.focusTasks.filter((t) => t.isDone).length;
    if (doneCount === 0) return;
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== primarySpace.slug
          ? ws
          : {
              ...ws,
              focusTasks: ws.focusTasks
                .filter((t) => !t.isDone)
                .map((t, idx) => ({ ...t, sortOrder: idx })),
            },
      ),
    }));
    showToast(dict.toasts.taskCleared(doneCount));
  };

  const handleDeleteTask = (taskId: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== primarySpace.slug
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
        ws.slug !== primarySpace.slug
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
    showToast(dict.toasts.bookmarkAdded(item.label));
  };

  const handleUpdateBookmark = (id: string, patch: Omit<BookmarkItem, 'id' | 'sortOrder'>) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== primarySpace.slug
          ? ws
          : {
              ...ws,
              bookmarks: ws.bookmarks.map((bm) => (bm.id === id ? { ...bm, ...patch } : bm)),
            },
      ),
    }));
    showToast(dict.toasts.bookmarkUpdated);
  };

  const handleReorderBookmarks = (fromIndex: number, toIndex: number) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => {
        if (ws.slug !== primarySpace.slug) return ws;
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= ws.bookmarks.length ||
          toIndex >= ws.bookmarks.length
        ) {
          return ws;
        }
        const nextBookmarks = [...ws.bookmarks];
        const [moved] = nextBookmarks.splice(fromIndex, 1);
        nextBookmarks.splice(toIndex, 0, moved);
        return {
          ...ws,
          bookmarks: nextBookmarks.map((bm, idx) => ({ ...bm, sortOrder: idx })),
        };
      }),
    }));
  };

  const handleToggleStarBookmark = (id: string) => {
    commitSnapshot((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.slug !== primarySpace.slug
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
        ws.slug !== primarySpace.slug
          ? ws
          : {
              ...ws,
              bookmarks: ws.bookmarks
                .filter((bm) => bm.id !== id)
                .map((bm, idx) => ({ ...bm, sortOrder: idx })),
            },
      ),
    }));
    showToast(dict.toasts.bookmarkDeleted);
  };

  const handleDetectGpsLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast(dict.toasts.gpsUnsupported);
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc: WeatherLocation = {
          name: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        };
        commitSnapshot((prev) => ({
          ...prev,
          widgetVisibility: {
            ...prev.widgetVisibility,
            weatherLocation: nextLoc,
          },
        }));
        setLocatingGps(false);
        showToast(dict.toasts.gpsSuccess);
      },
      () => {
        setLocatingGps(false);
        showToast(dict.toasts.gpsFailed);
      },
      { timeout: 8000, maximumAge: 600000 },
    );
  };

  const handleAddCustomBang = (bang: SearchBangItem) => {
    commitSnapshot((prev) => {
      const current =
        prev.widgetVisibility.customBangs && prev.widgetVisibility.customBangs.length > 0
          ? prev.widgetVisibility.customBangs
          : DEFAULT_QUICK_BANGS;
      const filtered = current.filter((b) => b.code.toLowerCase() !== bang.code.toLowerCase());
      return {
        ...prev,
        widgetVisibility: {
          ...prev.widgetVisibility,
          customBangs: [...filtered, bang].slice(0, 10),
        },
      };
    });
    showToast(dict.toasts.bangAdded(bang.code));
  };

  const handleRemoveCustomBang = (code: string) => {
    commitSnapshot((prev) => {
      const current =
        prev.widgetVisibility.customBangs && prev.widgetVisibility.customBangs.length > 0
          ? prev.widgetVisibility.customBangs
          : DEFAULT_QUICK_BANGS;
      const nextBangs = current.filter((b) => b.code !== code);
      return {
        ...prev,
        widgetVisibility: {
          ...prev.widgetVisibility,
          customBangs: nextBangs.length > 0 ? nextBangs : DEFAULT_QUICK_BANGS,
        },
      };
    });
  };

  const handleResetCustomBangs = () => {
    commitSnapshot((prev) => ({
      ...prev,
      widgetVisibility: {
        ...prev.widgetVisibility,
        customBangs: [...DEFAULT_QUICK_BANGS],
      },
    }));
    showToast(dict.toasts.bangReset);
  };

  const commitWidgetItems = useCallback(
    (updater: (prev: DashboardWidgetItem[]) => DashboardWidgetItem[]) => {
      commitSnapshot((prev) => {
        const current = resolveWidgetItems(prev.widgetVisibility);
        const nextItems = updater(current).slice(0, MAX_TOTAL_WIDGETS);
        const focusItem = nextItems.find((w) => w.type === 'focus');
        const notesItem = nextItems.find((w) => w.type === 'notes');
        const hasVisibleLinks = nextItems.some((w) => w.type === 'links' && w.visible);
        return {
          ...prev,
          widgetVisibility: {
            ...prev.widgetVisibility,
            focus: focusItem ? focusItem.visible : prev.widgetVisibility.focus,
            notes: notesItem ? notesItem.visible : prev.widgetVisibility.notes,
            eco: hasVisibleLinks,
            widgetItems: nextItems,
          },
        };
      });
    },
    [commitSnapshot],
  );

  const handleToggleWidgetItem = (widgetId: string) => {
    const target = widgetItems.find((w) => w.id === widgetId);
    if (!target) return;
    if (!target.visible) {
      const visibleCount = widgetItems.filter((w) => w.visible).length;
      if (visibleCount >= MAX_VISIBLE_WIDGETS) {
        showToast(dict.customize.widgetMaxVisibleToast(MAX_VISIBLE_WIDGETS));
        return;
      }
    }
    commitWidgetItems((prev) =>
      prev.map((w) => (w.id === widgetId ? { ...w, visible: !w.visible } : w)),
    );
  };

  const handleReorderWidgets = (fromIndex: number, toIndex: number) => {
    commitWidgetItems((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleCreateLinkWidget = (title: string, items: WidgetLinkItem[]) => {
    const visibleCount = widgetItems.filter((w) => w.visible).length;
    const canShow = visibleCount < MAX_VISIBLE_WIDGETS;
    const created: DashboardWidgetItem = {
      id: `links-${Date.now()}`,
      type: 'links',
      visible: canShow,
      title,
      items,
    };
    commitWidgetItems((prev) => [...prev, created]);
    if (!canShow) {
      showToast(dict.customize.widgetMaxVisibleToast(MAX_VISIBLE_WIDGETS));
    } else {
      showToast(dict.customize.widgetCreatedToast(title));
    }
  };

  const handleUpdateLinkWidget = (widgetId: string, title: string, items: WidgetLinkItem[]) => {
    commitWidgetItems((prev) =>
      prev.map((w) => (w.id === widgetId && w.type === 'links' ? { ...w, title, items } : w)),
    );
    showToast(dict.customize.widgetUpdatedToast);
  };

  const handleDeleteLinkWidget = (widgetId: string) => {
    commitWidgetItems((prev) => prev.filter((w) => w.id !== widgetId || w.type !== 'links'));
    showToast(dict.customize.widgetDeletedToast);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `firstlight-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(dict.toasts.exported);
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
        showToast(dict.toasts.invalidJson);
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
      showToast(dict.toasts.imported);
    } catch {
      showToast(dict.toasts.readJsonFailed);
    }
  };

  const handleAuthSuccess = async (loggedInUser: SessionUser) => {
    saveCachedUser(loggedInUser);
    setUser(loggedInUser);
    userRef.current = loggedInUser;
    setSyncStatus('syncing');
    showToast(dict.toasts.welcomeSyncing(loggedInUser.username));

    const cloud = await fetchCloudStartpage();
    const nowIso = new Date().toISOString();
    if (cloud && cloud.workspaces.length > 0) {
      const nextMood = cloud.autoCircadian ? resolveCircadianMood() : cloud.mood;
      const merged = { ...cloud, mood: nextMood };
      setSnapshot(merged);
      saveLocalSnapshot(merged);
    } else {
      const saved = await syncCloudStartpage(snapshot);
      if (saved) {
        setSnapshot((prev) => ({ ...prev, revision: saved.revision }));
        saveLocalSnapshot(saved);
      }
    }

    saveCacheMeta({ userId: loggedInUser.id, lastSyncedAt: nowIso });
    setLastSyncedAt(nowIso);
    setSyncStatus('synced');
    showToast(dict.toasts.synced);
  };

  const handleManualSync = async () => {
    const activeUser = userRef.current;
    if (!activeUser) return;
    setSyncStatus('syncing');
    const cloud = await fetchCloudStartpage();
    const nowIso = new Date().toISOString();
    if (cloud && cloud.workspaces.length > 0) {
      const nextMood = cloud.autoCircadian ? resolveCircadianMood() : cloud.mood;
      const merged = { ...cloud, mood: nextMood };
      setSnapshot(merged);
      saveLocalSnapshot(merged);
      saveCacheMeta({ userId: activeUser.id, lastSyncedAt: nowIso });
      setLastSyncedAt(nowIso);
      setSyncStatus('synced');
      showToast(dict.toasts.synced);
    } else {
      setSyncStatus('synced');
      showToast(dict.toasts.syncFailed);
    }
  };

  const handleSignOut = () => {
    void logoutSession().then(() => {
      setUser(null);
      userRef.current = null;
      setSyncStatus('local');
      setLastSyncedAt(null);
      clearLocalSnapshot();
      setSnapshot(createDefaultSnapshot());
      setAccountOpen(false);
      showToast(dict.toasts.signedOut);
    });
  };

  return (
    <div>
      <HorizonLightField
        mood={snapshot.mood}
        fxPreset={snapshot.fxPreset}
        motionPaused={snapshot.motionPaused}
        motionAmplitude={snapshot.motionAmplitude}
        showGrain={snapshot.widgetVisibility.grain}
      />

      <main className="fl-shell-reveal relative z-10 min-h-[100dvh] w-full flex flex-col justify-between px-5 sm:px-10 py-6 max-w-[1440px] mx-auto gap-6">
        <TopAmbientBar
          mood={snapshot.mood}
          autoCircadian={snapshot.autoCircadian}
          fxPreset={snapshot.fxPreset}
          motionPaused={snapshot.motionPaused}
          showWeather={snapshot.widgetVisibility.weather}
          weather={weather}
          weatherCityName={weatherLocation?.name ?? null}
          locale={locale}
          dict={dict}
          user={user}
          syncStatus={syncStatus}
          onCycleMood={handleCycleMood}
          onToggleMotion={handleToggleMotion}
          onCycleFxPreset={handleCycleFxPreset}
          onToggleLocale={handleToggleLocale}
          onOpenGallery={() => setGalleryOpen(true)}
          onOpenCustomize={() => setDrawerOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
        />

        <section className="w-full flex flex-col items-center gap-6 my-auto py-2">
          <SolarClockHero
            mood={snapshot.mood}
            showSolarArc={snapshot.widgetVisibility.solar}
            clockFormat={clockFormat}
            showSeconds={showSeconds}
            sunriseMinutes={weather?.sunriseMinutes ?? DEFAULT_SUNRISE}
            sunsetMinutes={weather?.sunsetMinutes ?? DEFAULT_SUNSET}
            username={user?.username ?? null}
            dict={dict}
          />

          <SmartOmnibar
            inputRef={omnibarRef}
            searchEngine={snapshot.searchEngine}
            activeBang={activeBang}
            quickBangs={quickBangs}
            showQuickBangs={showQuickBangs}
            openInNewTab={openInNewTab}
            dict={dict}
            onChangeEngine={(engine: SearchEngineName) =>
              commitSnapshot((prev) => ({ ...prev, searchEngine: engine }))
            }
            onChangeBang={setActiveBang}
            onNotify={showToast}
          />

          <AmbientWidgetsGrid
            widgets={widgetItems}
            enableTilt={snapshot.widgetVisibility.tilt}
            motionPaused={snapshot.motionPaused}
            openInNewTab={openInNewTab}
            tasks={primarySpace.focusTasks}
            scratchpad={snapshot.scratchpad}
            dict={dict}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onClearDoneTasks={handleClearDoneTasks}
            onDeleteTask={handleDeleteTask}
            onChangeScratchpad={(val) => commitSnapshot((prev) => ({ ...prev, scratchpad: val }))}
          />
        </section>

        <footer className="relative z-20 w-full flex items-center justify-center">
          <FloatingDock
            motionPaused={snapshot.motionPaused}
            bookmarks={primarySpace.bookmarks}
            openInNewTab={openInNewTab}
            dict={dict}
            onAddBookmark={handleAddBookmark}
            onUpdateBookmark={handleUpdateBookmark}
            onReorderBookmarks={handleReorderBookmarks}
            onToggleStarBookmark={handleToggleStarBookmark}
            onDeleteBookmark={handleDeleteBookmark}
          />
        </footer>
      </main>

      <AccountDrawer
        open={accountOpen}
        user={user}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        dict={dict}
        onClose={() => setAccountOpen(false)}
        onAuthSuccess={(u) => void handleAuthSuccess(u)}
        onManualSync={() => void handleManualSync()}
        onSignOut={handleSignOut}
      />

      <CustomizeDrawer
        open={drawerOpen}
        snapshot={snapshot}
        widgets={widgetItems}
        locale={locale}
        dict={dict}
        locatingGps={locatingGps}
        onClose={() => setDrawerOpen(false)}
        onChangeLocale={handleChangeLocale}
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
        onChangeClockFormat={(fmt) =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: { ...prev.widgetVisibility, clockFormat: fmt },
          }))
        }
        onToggleShowSeconds={() =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: {
              ...prev.widgetVisibility,
              showSeconds: !prev.widgetVisibility.showSeconds,
            },
          }))
        }
        onSelectWeatherLocation={(loc) =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: { ...prev.widgetVisibility, weatherLocation: loc },
          }))
        }
        onDetectGpsLocation={handleDetectGpsLocation}
        onSelectFxPreset={(preset: FxPresetId) => {
          commitSnapshot((prev) => ({ ...prev, fxPreset: preset }));
          showToast(dict.toasts.fxChanged(dict.fx[preset].label));
        }}
        onToggleMotionPaused={handleToggleMotion}
        onChangeMotionAmplitude={(val) =>
          commitSnapshot((prev) => ({ ...prev, motionAmplitude: val }))
        }
        onChangeBlur={(val) => commitSnapshot((prev) => ({ ...prev, blurPx: val }))}
        onChangeSurfaceOpacity={(val) =>
          commitSnapshot((prev) => ({ ...prev, surfaceOpacity: val }))
        }
        onToggleDisplayOption={(key) =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: {
              ...prev.widgetVisibility,
              [key]: !prev.widgetVisibility[key],
            },
          }))
        }
        onToggleWidgetItem={handleToggleWidgetItem}
        onReorderWidgets={handleReorderWidgets}
        onCreateLinkWidget={handleCreateLinkWidget}
        onUpdateLinkWidget={handleUpdateLinkWidget}
        onDeleteLinkWidget={handleDeleteLinkWidget}
        onToggleQuickBangs={() =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: {
              ...prev.widgetVisibility,
              showQuickBangs: prev.widgetVisibility.showQuickBangs === false,
            },
          }))
        }
        onToggleOpenInNewTab={() =>
          commitSnapshot((prev) => ({
            ...prev,
            widgetVisibility: {
              ...prev.widgetVisibility,
              openInNewTab: !prev.widgetVisibility.openInNewTab,
            },
          }))
        }
        onAddCustomBang={handleAddCustomBang}
        onRemoveCustomBang={handleRemoveCustomBang}
        onResetCustomBangs={handleResetCustomBangs}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onResetDefaults={() => {
          commitSnapshot(() => createDefaultSnapshot());
          showToast(dict.toasts.resetDone);
        }}
      />

      <ThemeGalleryModal
        open={galleryOpen}
        activeMood={snapshot.mood}
        dict={dict}
        onClose={() => setGalleryOpen(false)}
        onPickMood={(mood, evt) => {
          applyMoodWithReveal(mood, evt);
          showToast(dict.toasts.moodChanged(dict.moods[mood].label));
        }}
      />

      {toastMsg ? (
        <div
          className="fl-glass-elevated fixed top-[72px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-medium pointer-events-none whitespace-nowrap"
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
