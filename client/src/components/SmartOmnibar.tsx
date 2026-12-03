'use client';

import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { SEARCH_BANGS, SEARCH_ENGINES } from '@/lib/defaults';
import type { FirstlightDict } from '@/lib/i18n';
import { openDestinationUrl, resolveBangHomeUrl, tryParseDirectUrl } from '@/lib/navigation';
import type { SearchBangItem, SearchEngineName } from '@/lib/types';

interface SmartOmnibarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  searchEngine: SearchEngineName;
  activeBang: string | null;
  quickBangs: SearchBangItem[];
  showQuickBangs: boolean;
  openInNewTab: boolean;
  dict: FirstlightDict;
  onChangeEngine: (engine: SearchEngineName) => void;
  onChangeBang: (bang: string | null) => void;
  onNotify: (message: string) => void;
}

const ENGINE_LIST: SearchEngineName[] = ['Google', 'Perplexity', 'GitHub', 'DuckDuckGo'];

export function SmartOmnibar({
  inputRef,
  searchEngine,
  activeBang,
  quickBangs,
  showQuickBangs,
  openInNewTab,
  dict,
  onChangeEngine,
  onChangeBang,
  onNotify,
}: SmartOmnibarProps) {
  const [query, setQuery] = useState('');
  const [engineOpen, setEngineOpen] = useState(false);
  const engineMenuRef = useRef<HTMLDivElement | null>(null);
  const invertTabRef = useRef(false);

  const bangMap = useMemo(() => {
    const map: Record<string, SearchBangItem> = { ...SEARCH_BANGS };
    for (const item of quickBangs) {
      map[item.code.toLowerCase()] = item;
    }
    return map;
  }, [quickBangs]);

  useEffect(() => {
    if (!engineOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (engineMenuRef.current && !engineMenuRef.current.contains(e.target as Node)) {
        setEngineOpen(false);
      }
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setEngineOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [engineOpen]);

  const handleInputChange = (value: string) => {
    const bangMatch = value.match(/^(!\w+)\s$/);
    if (bangMatch && bangMap[bangMatch[1].toLowerCase()]) {
      onChangeBang(bangMatch[1].toLowerCase());
      setQuery('');
      return;
    }
    setQuery(value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && query === '' && activeBang) {
      onChangeBang(null);
      return;
    }
    if (e.key === 'Enter') {
      invertTabRef.current = e.metaKey || e.ctrlKey;
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    const shouldOpenNewTab = invertTabRef.current ? !openInNewTab : openInNewTab;
    invertTabRef.current = false;

    let bang = activeBang ? bangMap[activeBang] : null;
    let searchText = trimmed;

    // Support typing "!gh" or "!gh react" directly without pressing Space first
    if (!bang && trimmed.startsWith('!')) {
      const inlineMatch = trimmed.match(/^(!\w+)(?:\s+(.*))?$/);
      const matchedBang = inlineMatch ? bangMap[inlineMatch[1].toLowerCase()] : null;
      if (matchedBang) {
        bang = matchedBang;
        searchText = (inlineMatch?.[2] ?? '').trim();
      }
    }

    // Pressing Enter with an active bang and empty query navigates straight to that site
    if (bang && !searchText) {
      const homeUrl = resolveBangHomeUrl(bang.urlTemplate);
      onNotify(dict.omnibar.openingUrlToast(bang.name));
      setQuery('');
      onChangeBang(null);
      openDestinationUrl(homeUrl, shouldOpenNewTab);
      return;
    }

    if (!searchText) return;

    const directUrl = !bang ? tryParseDirectUrl(searchText) : null;
    if (directUrl) {
      const host = new URL(directUrl).hostname;
      onNotify(dict.omnibar.openingUrlToast(host));
      setQuery('');
      openDestinationUrl(directUrl, shouldOpenNewTab);
      return;
    }

    const baseUrl = bang ? bang.urlTemplate : SEARCH_ENGINES[searchEngine].urlTemplate;
    const targetName = bang ? bang.name : searchEngine;
    const destination = `${baseUrl}${encodeURIComponent(searchText)}`;

    onNotify(dict.omnibar.searchingToast(searchText, targetName));
    setQuery('');
    onChangeBang(null);
    openDestinationUrl(destination, shouldOpenNewTab);
  };

  const activeBangObj = activeBang ? bangMap[activeBang] : null;

  return (
    <div className="relative z-30 w-full max-w-[660px] flex flex-col gap-2.5">
      <form
        onSubmit={handleSubmit}
        className="omnibar-wrap fl-glass relative z-30 rounded-[20px] px-3.5 py-2.5 flex items-center gap-2.5 transition-all"
      >
        <div ref={engineMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setEngineOpen((prev) => !prev)}
            aria-expanded={engineOpen}
            aria-haspopup="menu"
            className="w-[136px] flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer border transition-colors"
            style={{
              background: 'var(--fl-pill-hover)',
              borderColor: 'var(--fl-border-soft)',
              color: 'var(--fl-text-pri)',
            }}
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--fl-accent)' }} />
              <span className="truncate">{searchEngine}</span>
            </span>
            <ChevronDown
              className={`w-3 h-3 shrink-0 opacity-70 transition-transform ${engineOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {engineOpen ? (
            <div
              className="fl-glass-elevated absolute left-0 top-full mt-2 z-50 w-[136px] rounded-2xl p-1.5 flex flex-col gap-0.5"
              role="menu"
              aria-label={dict.omnibar.selectEngineAria}
            >
              {ENGINE_LIST.map((engine) => (
                <button
                  key={engine}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onChangeEngine(engine);
                    setEngineOpen(false);
                    onNotify(dict.omnibar.engineChangedToast(engine));
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors hover:bg-white/10"
                  style={{
                    background: engine === searchEngine ? 'var(--fl-accent-soft)' : 'transparent',
                    color: engine === searchEngine ? 'var(--fl-accent)' : 'var(--fl-text-pri)',
                  }}
                >
                  {engine}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {activeBangObj ? (
          <span
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium shrink-0"
            style={{ background: 'var(--fl-accent-soft)', color: 'var(--fl-accent)' }}
          >
            <span className="mono">{activeBangObj.code}</span>
            <span>{activeBangObj.name}</span>
            <button
              type="button"
              onClick={() => onChangeBang(null)}
              className="cursor-pointer opacity-80 hover:opacity-100"
              aria-label={dict.omnibar.removeBangAria}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ) : null}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={dict.omnibar.placeholder}
          className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm"
          style={{ color: 'var(--fl-text-pri)' }}
          aria-label="Smart Omnibar"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.focus()}
          className="shrink-0 flex items-center justify-center min-w-[28px] h-7 px-2 rounded-xl mono text-xs font-medium cursor-pointer border"
          style={{
            background: 'var(--fl-pill-hover)',
            borderColor: 'var(--fl-border-soft)',
            color: 'var(--fl-text-sec)',
          }}
          title={dict.omnibar.focusShortcutTitle}
          aria-label={dict.omnibar.focusShortcutTitle}
        >
          F
        </button>
      </form>

      {showQuickBangs && quickBangs.length > 0 ? (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 text-xs">
          {quickBangs.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                onChangeBang(item.code.toLowerCase());
                inputRef.current?.focus();
              }}
              className="fl-glass-subtle px-2.5 py-1 rounded-full cursor-pointer transition-colors hover:opacity-90 flex items-center gap-1"
              style={{ color: 'var(--fl-text-sec)' }}
            >
              <span className="mono" style={{ color: 'var(--fl-accent)' }}>
                {item.code}
              </span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
