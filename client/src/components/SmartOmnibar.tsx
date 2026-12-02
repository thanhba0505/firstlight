'use client';

import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Command, Search, X } from 'lucide-react';
import { SEARCH_BANGS, SEARCH_ENGINES } from '@/lib/defaults';
import type { SearchEngineName } from '@/lib/types';

interface SmartOmnibarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  searchEngine: SearchEngineName;
  activeBang: string | null;
  onChangeEngine: (engine: SearchEngineName) => void;
  onChangeBang: (bang: string | null) => void;
  onOpenPalette: () => void;
  onNotify: (message: string) => void;
}

const ENGINE_LIST: SearchEngineName[] = ['Google', 'Perplexity', 'GitHub', 'DuckDuckGo'];
const QUICK_BANGS = ['!gh', '!ai', '!mdn', '!yt'];

export function SmartOmnibar({
  inputRef,
  searchEngine,
  activeBang,
  onChangeEngine,
  onChangeBang,
  onOpenPalette,
  onNotify,
}: SmartOmnibarProps) {
  const [query, setQuery] = useState('');
  const [engineOpen, setEngineOpen] = useState(false);
  const engineMenuRef = useRef<HTMLDivElement | null>(null);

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
    if (bangMatch && SEARCH_BANGS[bangMatch[1].toLowerCase()]) {
      onChangeBang(bangMatch[1].toLowerCase());
      setQuery('');
      return;
    }
    setQuery(value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && query === '' && activeBang) {
      onChangeBang(null);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    const bang = activeBang ? SEARCH_BANGS[activeBang] : null;
    const baseUrl = bang ? bang.urlTemplate : SEARCH_ENGINES[searchEngine].urlTemplate;
    const targetName = bang ? bang.name : searchEngine;

    window.open(`${baseUrl}${encodeURIComponent(trimmed)}`, '_blank', 'noopener,noreferrer');
    onNotify(`Đang tìm "${trimmed}" trên ${targetName}`);
    setQuery('');
    onChangeBang(null);
  };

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
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer border transition-colors"
            style={{
              background: 'var(--fl-pill-hover)',
              borderColor: 'var(--fl-border-soft)',
              color: 'var(--fl-text-pri)',
            }}
          >
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--fl-accent)' }} />
            <span>{searchEngine}</span>
            <ChevronDown
              className={`w-3 h-3 opacity-70 transition-transform ${engineOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {engineOpen ? (
            <div
              className="fl-glass-elevated absolute left-0 top-full mt-2 z-50 w-44 rounded-2xl p-1.5 flex flex-col gap-0.5"
              role="menu"
              aria-label="Chọn công cụ tìm kiếm"
            >
              {ENGINE_LIST.map((engine) => (
                <button
                  key={engine}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onChangeEngine(engine);
                    setEngineOpen(false);
                    onNotify(`Đã đổi công cụ tìm kiếm sang ${engine}`);
                  }}
                  className="text-left px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors hover:bg-white/10"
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

        {activeBang && SEARCH_BANGS[activeBang] ? (
          <span
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium shrink-0"
            style={{ background: 'var(--fl-accent-soft)', color: 'var(--fl-accent)' }}
          >
            <span className="mono">{activeBang}</span>
            <span>{SEARCH_BANGS[activeBang].name}</span>
            <button
              type="button"
              onClick={() => onChangeBang(null)}
              className="cursor-pointer opacity-80 hover:opacity-100"
              aria-label="Xóa bang tìm kiếm"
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
          placeholder="Tìm web, gõ !gh !ai !mdn hoặc nhấn ⌘K..."
          className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm"
          style={{ color: 'var(--fl-text-pri)' }}
          aria-label="Smart Omnibar"
        />

        <button
          type="button"
          onClick={onOpenPalette}
          className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl mono text-xs cursor-pointer border"
          style={{
            background: 'var(--fl-pill-hover)',
            borderColor: 'var(--fl-border-soft)',
            color: 'var(--fl-text-sec)',
          }}
          title="Mở Command Palette (⌘K)"
        >
          <Command className="w-3 h-3" />
          <span>K</span>
        </button>
      </form>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 text-xs">
        {QUICK_BANGS.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => {
              onChangeBang(code);
              inputRef.current?.focus();
            }}
            className="fl-glass-subtle px-2.5 py-1 rounded-full cursor-pointer transition-colors hover:opacity-90 flex items-center gap-1"
            style={{ color: 'var(--fl-text-sec)' }}
          >
            <span className="mono" style={{ color: 'var(--fl-accent)' }}>
              {code}
            </span>
            <span>{SEARCH_BANGS[code].name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
