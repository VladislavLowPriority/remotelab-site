import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { searchDocs } from '../../utils/docsSearch';

interface DocsSearchBoxProps {
  onSelectResult: (pageId: string, sectionId?: string) => void;
  placeholder?: string;
}

function highlightMatches(text: string, query: string): ReactNode {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return text;

  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="rounded px-0.5 font-semibold"
        style={{
          backgroundColor: 'var(--accent-soft)',
          color: 'var(--accent)',
        }}
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function DocsSearchBox({
  onSelectResult,
  placeholder = 'Поиск...',
}: DocsSearchBoxProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchDocs(query), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Global Ctrl+K / Cmd+K and '/' shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === '/' && !isEditing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Only focus if this instance is visible (offsetParent !== null)
        if (inputRef.current && inputRef.current.offsetParent !== null) {
          e.preventDefault();
          inputRef.current.focus();
          setOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Click outside to close
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const choose = (pageId: string, sectionId?: string) => {
    onSelectResult(pageId, sectionId);
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
  };

  const showPopover = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 w-4 h-4"
          style={{ color: 'var(--accent)' }}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              inputRef.current?.blur();
            } else if (e.key === 'ArrowDown' && results.length > 0) {
              e.preventDefault();
              setActiveIndex((prev) => (prev + 1) % results.length);
            } else if (e.key === 'ArrowUp' && results.length > 0) {
              e.preventDefault();
              setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
            } else if (e.key === 'Enter' && results[activeIndex]) {
              e.preventDefault();
              choose(results[activeIndex].pageId, results[activeIndex].sectionId);
            }
          }}
          placeholder={placeholder}
          aria-label="Поиск по документации"
          aria-expanded={showPopover}
          role="combobox"
          aria-autocomplete="list"
          className="w-full rounded-md border py-2 pl-9 pr-8 text-[0.84375rem] outline-none transition-colors"
          style={{
            backgroundColor: 'var(--panel-2)',
            borderColor: open ? 'var(--accent-line)' : 'var(--line-2)',
            color: 'var(--ink)',
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Очистить поиск"
            className="absolute right-2.5 p-0.5 rounded hover:bg-[var(--panel-3)] cursor-pointer"
            style={{ color: 'var(--ink-3)' }}
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {showPopover && (
        <div
          role="listbox"
          className="absolute right-0 left-0 xl:left-auto xl:w-[22.5rem] z-50 mt-2 max-h-[26.25rem] overflow-y-auto rounded-lg border shadow-lg"
          style={{
            backgroundColor: 'var(--panel)',
            borderColor: 'var(--line-2)',
          }}
        >
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm" style={{ color: 'var(--ink-3)' }}>
              Ничего не найдено по запросу «{query.trim()}».
            </div>
          ) : (
            <ul className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={`${item.pageId}#${item.sectionId ?? ''}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => choose(item.pageId, item.sectionId)}
                      className="w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <div className="text-[0.6875rem] font-medium" style={{ color: 'var(--ink-4)' }}>
                        {item.groupTitle ? `${item.groupTitle} / ` : ''}
                        <span style={{ color: 'var(--accent)' }}>{item.pageTitle}</span>
                      </div>
                      {item.sectionTitle && (
                        <div className="mt-0.5 text-[0.8125rem] font-semibold" style={{ color: 'var(--ink)' }}>
                          {highlightMatches(item.sectionTitle, query)}
                        </div>
                      )}
                      {item.snippet && (
                        <p
                          className="mt-0.5 text-xs leading-relaxed line-clamp-2"
                          style={{ color: 'var(--ink-3)' }}
                        >
                          {highlightMatches(item.snippet, query)}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
