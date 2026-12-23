import type { Theme } from '../lib/theme';
import { GaniLogo } from './GaniLogo';
import { MoonIcon, SunIcon } from './Icons';

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
  onJoinWaitlist: () => void;
}

export function Navbar({ theme, onToggleTheme, onJoinWaitlist }: NavbarProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        aria-label="Primary navigation"
        className="liquid-glass pointer-events-auto flex w-full max-w-3xl items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 transition-colors duration-300"
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-full py-1 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
        >
          <GaniLogo className="h-[15px]" />
          <span className="text-[15.5px] font-semibold leading-none tracking-[-0.025em] text-[var(--ink)]">
            Gánì
          </span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          <a
            href="#showcase"
            className="text-[13px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            App
          </a>
          <a
            href="#reader"
            className="text-[13px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            Reader
          </a>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] dark:hover:bg-white/10"
          >
            {theme === 'light' ? (
              <MoonIcon className="h-[16px] w-[16px]" />
            ) : (
              <SunIcon className="h-[16px] w-[16px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onJoinWaitlist}
            className="cursor-pointer rounded-full bg-[var(--pill-bg)] px-4 py-2 text-[12.5px] font-medium tracking-[-0.01em] text-[var(--pill-fg)] transition-opacity hover:opacity-88 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
          >
            Join Waitlist
          </button>
        </div>
      </nav>
    </header>
  );
}

