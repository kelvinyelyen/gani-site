import { useState } from 'react';
import type { BookItem } from '../../data/books';
import type { Theme } from '../../lib/theme';
import { GaniLogo } from '../GaniLogo';
import { MoonIcon, PlusIcon, SunIcon } from '../Icons';
import { Interactive3DBook } from '../Interactive3DBook';

interface HomeScreenProps {
  book: BookItem;
  theme: Theme;
  onToggleTheme: () => void;
  onContinueReading: () => void;
}

export function HomeScreen({
  book,
  theme,
  onToggleTheme,
  onContinueReading,
}: HomeScreenProps) {
  const [importNotice, setImportNotice] = useState(false);

  const handleImportClick = () => {
    setImportNotice(true);
    window.setTimeout(() => setImportNotice(false), 2400);
  };

  return (
    <div className="relative flex h-full flex-col px-6 pb-24 pt-2">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <GaniLogo className="h-[17px]" />

        <div className="liquid-glass flex items-center gap-0.5 rounded-full p-1">
          <button
            type="button"
            onClick={handleImportClick}
            aria-label="Import local book"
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
        </div>
      </div>

      {/* Subtle import toast */}
      {importNotice && (
        <div
          role="status"
          className="liquid-glass absolute left-1/2 top-14 z-40 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[var(--ink)]"
        >
          Supports EPUB, PDF, TXT &amp; CBZ
        </div>
      )}

      {/* Centerpiece 3D Hardcover Book */}
      <div className="mt-4 flex flex-1 flex-col items-center justify-center">
        <Interactive3DBook book={book} />

        {/* Book metadata */}
        <div className="mt-4 w-full max-w-[248px] text-center">
          <p className="mb-1.5 text-[10.5px] font-medium text-[var(--muted)]">
            Reading · {book.format}
          </p>

          <h3 className="truncate text-[19px] font-medium leading-[1.22] tracking-[-0.025em] text-[var(--ink)]">
            {book.title}
          </h3>
          <p className="mt-1 truncate text-[12.5px] text-[var(--muted)]">
            {book.author}
          </p>

          {/* Progress track */}
          <div className="mt-5">
            <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-[var(--hairline)]">
              <div
                className="h-full rounded-full bg-[var(--ink)] transition-all duration-500"
                style={{ width: `${book.progress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--muted)] tabular-nums">
              <span>{book.progress}%</span>
              <span>
                {book.pagesLeft > 0 ? `${book.pagesLeft} pages left` : 'Completed'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueReading}
            className="mt-5 w-full cursor-pointer rounded-full bg-[var(--pill-bg)] py-2.5 text-[12.5px] font-medium tracking-[-0.01em] text-[var(--pill-fg)] transition-opacity hover:opacity-88 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
          >
            Continue Reading
          </button>
        </div>
      </div>
    </div>
  );
}

