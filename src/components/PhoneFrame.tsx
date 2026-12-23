import type { ReactNode } from 'react';
import {
  BatteryIcon,
  BookOpenIcon,
  LibraryIcon,
  ProfileIcon,
  SearchIcon,
  SignalIcon,
  WifiIcon,
} from './Icons';

export type PhoneTab = 'reading' | 'library' | 'profile';

interface PhoneFrameProps {
  activeTab: PhoneTab;
  onTabChange: (tab: PhoneTab) => void;
  onSearchClick: () => void;
  searchActive?: boolean;
  children: ReactNode;
}

const DOCK_ITEMS: Array<{
  id: PhoneTab;
  label: string;
  Icon: typeof BookOpenIcon;
}> = [
  { id: 'reading', label: 'Reading', Icon: BookOpenIcon },
  { id: 'library', label: 'Library', Icon: LibraryIcon },
  { id: 'profile', label: 'Profile', Icon: ProfileIcon },
];

export function PhoneFrame({
  activeTab,
  onTabChange,
  onSearchClick,
  searchActive = false,
  children,
}: PhoneFrameProps) {
  return (
    <div
      className="relative mx-auto w-[328px] shrink-0 select-none sm:w-[356px]"
      style={{ filter: 'drop-shadow(0 30px 44px rgba(0, 0, 0, 0.16))' }}
    >
      {/* Titanium outer bezel */}
      <div
        className="relative rounded-[52px] p-[9px] transition-colors duration-300"
        style={{
          background: 'linear-gradient(145deg, var(--phone-rim) 0%, var(--phone-bezel) 28%, #18181b 72%, var(--phone-rim) 100%)',
          boxShadow: 'var(--phone-shadow)',
        }}
      >
        {/* Subtle side hardware buttons */}
        <span
          aria-hidden="true"
          className="absolute -left-[2.5px] top-[128px] h-7 w-[2.5px] rounded-l-sm bg-zinc-500/70"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[2.5px] top-[172px] h-12 w-[2.5px] rounded-l-sm bg-zinc-500/70"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[2.5px] top-[232px] h-12 w-[2.5px] rounded-l-sm bg-zinc-500/70"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[2.5px] top-[188px] h-16 w-[2.5px] rounded-r-sm bg-zinc-500/70"
        />

        {/* Inner screen */}
        <div className="relative h-[676px] w-full overflow-hidden rounded-[43px] bg-[var(--phone-bg)] text-[var(--ink)] transition-colors duration-300 sm:h-[712px]">
          {/* Status bar & Dynamic Island */}
          <div className="relative z-30 flex items-center justify-between px-7 pb-2 pt-3.5 text-[12px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
            <span className="tabular-nums">9:41</span>
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-2.5 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-[#09090b]"
            >
              <span className="absolute right-2.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-zinc-800 ring-1 ring-zinc-700/60" />
            </div>
            <div className="flex items-center gap-1.5">
              <SignalIcon className="h-[10px] w-auto" />
              <WifiIcon className="h-[10px] w-auto" />
              <BatteryIcon className="h-[10.5px] w-auto" />
            </div>
          </div>

          {/* Screen Content */}
          <div className="relative h-[calc(100%-46px)] w-full overflow-hidden">
            {children}
          </div>

          {/* Bottom soft gradient fade so dock feels airborne over scrollable grids */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24"
            style={{
              background:
                'linear-gradient(to top, var(--phone-bg) 28%, transparent 100%)',
            }}
          />

          {/* Floating Liquid Glass Bottom Dock + Detached Search Pill */}
          <div className="absolute inset-x-0 bottom-5 z-30 flex items-center justify-center gap-2.5 px-4">
            <div
              role="tablist"
              aria-label="Gánì app screens"
              className="liquid-glass flex items-center gap-1 rounded-full p-1"
            >
              {DOCK_ITEMS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onTabChange(id)}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-full px-4 py-1.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                      isActive
                        ? 'bg-black/[0.07] text-[var(--ink)] dark:bg-white/[0.14]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="h-[16px] w-[16px]" />
                    <span className="mt-0.5 text-[9.5px] font-medium leading-none tracking-[0.01em]">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onSearchClick}
              aria-label="Search library"
              aria-pressed={searchActive}
              className={`liquid-glass flex h-[48px] w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform duration-200 hover:scale-[1.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                searchActive ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
              }`}
            >
              <SearchIcon className="h-[18px] w-[18px]" />
            </button>
          </div>

          {/* Home indicator */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 h-[4px] w-[112px] -translate-x-1/2 rounded-full bg-[var(--ink)]/20"
          />
        </div>
      </div>
    </div>
  );
}

