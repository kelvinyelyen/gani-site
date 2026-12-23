import type { Theme } from '../lib/theme';
import { GaniLogo } from './GaniLogo';
import { MoonIcon, SunIcon } from './Icons';

interface FooterProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--bg)] px-6 py-7 sm:py-8">
      <div className="mx-auto flex max-w-6xl flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <GaniLogo className="h-[15px]" />
          <span className="text-[15.5px] font-semibold tracking-[-0.03em] text-[var(--ink)]">
            Gánì
          </span>
          <span className="hidden text-[var(--hairline)] sm:inline">|</span>
          <span className="hidden text-[12.5px] text-[var(--muted)] sm:inline">
            Your books, nothing else.
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[12px] text-[var(--muted)] tabular-nums">© 2026 Gánì</span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline)] text-[var(--ink)] transition-colors hover:border-[var(--muted)]"
          >
            {theme === 'light' ? (
              <MoonIcon className="h-3.5 w-3.5" />
            ) : (
              <SunIcon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}

