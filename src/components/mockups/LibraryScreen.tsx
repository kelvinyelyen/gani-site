import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import type { BookItem } from '../../data/books';
import type { Theme } from '../../lib/theme';
import { CloseIcon, MoonIcon, PlusIcon, SearchIcon, SlidersIcon, SunIcon } from '../Icons';

export type LibraryLayout = '2-col' | '3-col' | '4-col' | 'list';

interface LibraryScreenProps {
  books: BookItem[];
  activeBookId: string;
  theme: Theme;
  searchOpen: boolean;
  onToggleSearch: (open: boolean) => void;
  onToggleTheme: () => void;
  onSelectBook: (book: BookItem) => void;
}

const LAYOUT_OPTIONS: Array<{ id: LibraryLayout; label: string }> = [
  { id: '2-col', label: '2' },
  { id: '3-col', label: '3' },
  { id: '4-col', label: '4' },
  { id: 'list', label: 'List' },
];

export function LibraryScreen({
  books,
  activeBookId,
  theme,
  searchOpen,
  onToggleSearch,
  onToggleTheme,
  onSelectBook,
}: LibraryScreenProps) {
  const [layout, setLayout] = useState<LibraryLayout>('3-col');
  const [query, setQuery] = useState('');
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredBooks = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return books;
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(trimmed) ||
        book.author.toLowerCase().includes(trimmed) ||
        book.format.toLowerCase().includes(trimmed),
    );
  }, [books, query]);

  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        grid.querySelectorAll('.lib-card'),
        { opacity: 0.25, scale: 0.94, y: 10 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.36,
          stagger: { amount: 0.16, from: 'start' },
          ease: 'power2.out',
          clearProps: 'transform',
        },
      );
    }, gridRef);

    return () => ctx.revert();
  }, [layout, query]);

  const cycleLayout = () => {
    setLayout((prev) =>
      prev === '2-col'
        ? '3-col'
        : prev === '3-col'
          ? '4-col'
          : prev === '4-col'
            ? 'list'
            : '2-col',
    );
  };

  const handleBookClick = (book: BookItem) => {
    onSelectBook(book);
    setSelectedNotice(book.title);
    window.setTimeout(() => setSelectedNotice(null), 1600);
  };

  const gridClass =
    layout === '2-col'
      ? 'grid-cols-2 gap-x-3.5 gap-y-5'
      : layout === '4-col'
        ? 'grid-cols-4 gap-2'
        : 'grid-cols-3 gap-x-2.5 gap-y-4';

  return (
    <div className="relative flex h-full flex-col px-5 pt-2">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <h3 className="text-[24px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)]">
          Library
        </h3>

        <div className="liquid-glass flex items-center gap-0.5 rounded-full p-1">
          <button
            type="button"
            onClick={() => onToggleSearch(!searchOpen)}
            aria-label="Add or find book"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <PlusIcon className="h-[15px] w-[15px]" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            {theme === 'light' ? (
              <MoonIcon className="h-[14px] w-[14px]" />
            ) : (
              <SunIcon className="h-[14px] w-[14px]" />
            )}
          </button>
          <button
            type="button"
            onClick={cycleLayout}
            aria-label="Cycle library layout"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <SlidersIcon className="h-[14px] w-[14px]" />
          </button>
        </div>
      </div>

      {/* Interactive search overlay */}
      {searchOpen && (
        <div className="mt-3 flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--phone-surface)] px-3 py-1.5">
          <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, author, or format..."
            aria-label="Filter library books"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (query) {
                setQuery('');
              } else {
                onToggleSearch(false);
              }
            }}
            aria-label={query ? 'Clear search' : 'Close search'}
            className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <CloseIcon className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Subtle layout segmented control */}
      <div className="mt-3 flex items-center justify-between border-b border-[var(--hairline)] pb-2.5">
        <span className="text-[10.5px] font-medium text-[var(--muted)] tabular-nums">
          {filteredBooks.length} {filteredBooks.length === 1 ? 'volume' : 'volumes'}
        </span>

        <div className="inline-flex items-center gap-0.5 rounded-full bg-[var(--phone-surface)] p-0.5">
          {LAYOUT_OPTIONS.map((option) => {
            const active = layout === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setLayout(option.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--phone-bg)] text-[var(--ink)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Book feedback toast */}
      {selectedNotice && (
        <div
          role="status"
          className="liquid-glass absolute left-1/2 top-[116px] z-40 max-w-[230px] -translate-x-1/2 truncate rounded-full px-3.5 py-1.5 text-[10.5px] font-medium text-[var(--ink)]"
        >
          Opened in Reading: {selectedNotice}
        </div>
      )}

      {/* Scrollable cover grid */}
      <div className="no-scrollbar mt-3 flex-1 overflow-y-auto pb-28">
        {filteredBooks.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center text-center">
            <p className="text-[14px] font-medium text-[var(--ink)]">No matches</p>
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              Try searching for Camus, Achebe, or Marcus Aurelius.
            </p>
          </div>
        ) : layout === 'list' ? (
          <div ref={gridRef} className="divide-y divide-[var(--hairline)]">
            {filteredBooks.map((book) => {
              const isSelected = book.id === activeBookId;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => handleBookClick(book)}
                  className="lib-card flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition-colors hover:bg-black/[0.02] focus:outline-none dark:hover:bg-white/[0.03]"
                >
                  <div
                    className={`h-[44px] w-[29px] shrink-0 overflow-hidden rounded-[3px] bg-[var(--phone-surface)] ${
                      isSelected
                        ? 'ring-1.5 ring-[var(--ink)] ring-offset-1 ring-offset-[var(--phone-bg)]'
                        : ''
                    }`}
                  >
                    <img
                      src={book.cover}
                      alt={book.title}
                      loading="lazy"
                      className="block h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium leading-tight tracking-[-0.01em] text-[var(--ink)]">
                      {book.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-[var(--muted)]">
                      {book.author}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-[var(--muted)] tabular-nums">
                    {book.progress}%
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div ref={gridRef} className={`grid ${gridClass}`}>
            {filteredBooks.map((book) => {
              const isSelected = book.id === activeBookId;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => handleBookClick(book)}
                  className="lib-card group cursor-pointer text-left focus:outline-none"
                >
                  <div
                    className={`relative overflow-hidden rounded-[4px] bg-[var(--phone-surface)] shadow-[0_6px_16px_-8px_rgba(17,24,39,0.28)] transition-transform duration-300 group-hover:-translate-y-1 dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.68)] ${
                      isSelected ? 'ring-1.5 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--phone-bg)]' : ''
                    }`}
                  >
                    <img
                      src={book.cover}
                      alt={book.title}
                      loading="lazy"
                      className="block aspect-[2/3.12] w-full object-cover"
                    />
                  </div>
                  {layout !== '4-col' && (
                    <div className="mt-1.5">
                      <p className="truncate text-[10.5px] font-medium leading-tight tracking-[-0.01em] text-[var(--ink)]">
                        {book.title}
                      </p>
                      <p className="truncate text-[9.5px] text-[var(--muted)]">
                        {book.author}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

