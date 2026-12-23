import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BOOKS, WEEK_HABITS } from '../../data/books';
import type { Theme } from '../../lib/theme';
import { MoonIcon, SunIcon } from '../Icons';

interface ProfileScreenProps {
  theme: Theme;
  onToggleTheme: () => void;
}

const DAILY_GOAL = 30;
const YEARLY_GOAL = 12;

const OUTER_R = 96;
const INNER_R = 79;
const OUTER_CIRC = 2 * Math.PI * OUTER_R;
const INNER_CIRC = 2 * Math.PI * INNER_R;

export function ProfileScreen({ theme, onToggleTheme }: ProfileScreenProps) {
  const [minutesRead, setMinutesRead] = useState(24);
  const [booksFinished, setBooksFinished] = useState(7);

  const outerArcRef = useRef<SVGCircleElement | null>(null);
  const innerArcRef = useRef<SVGCircleElement | null>(null);

  const outerProgress = Math.min(1, minutesRead / DAILY_GOAL);
  const innerProgress = Math.min(1, booksFinished / YEARLY_GOAL);

  useEffect(() => {
    const outerEl = outerArcRef.current;
    const innerEl = innerArcRef.current;
    if (!outerEl || !innerEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const outerOffset = OUTER_CIRC * (1 - outerProgress);
    const innerOffset = INNER_CIRC * (1 - innerProgress);

    if (prefersReduced) {
      gsap.set(outerEl, { strokeDashoffset: outerOffset });
      gsap.set(innerEl, { strokeDashoffset: innerOffset });
      return;
    }

    gsap.to(outerEl, {
      strokeDashoffset: outerOffset,
      duration: 0.72,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    gsap.to(innerEl, {
      strokeDashoffset: innerOffset,
      duration: 0.85,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [outerProgress, innerProgress]);

  const handleToggleBook = () => {
    setBooksFinished((prev) => (prev >= YEARLY_GOAL ? 7 : prev + 1));
  };

  return (
    <div className="flex h-full flex-col px-5 pb-24 pt-2">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <h3 className="text-[24px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)]">
          Profile
        </h3>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="liquid-glass flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors"
        >
          {theme === 'light' ? (
            <MoonIcon className="h-[14px] w-[14px]" />
          ) : (
            <SunIcon className="h-[14px] w-[14px]" />
          )}
        </button>
      </div>

      {/* 7-day weekday habit strip */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          {WEEK_HABITS.map((item, idx) => (
            <div key={`${item.day}-${idx}`} className="flex flex-col items-center gap-1.5">
              <div
                className={`relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border ${
                  item.isToday
                    ? 'border-[var(--ink)]'
                    : item.read
                      ? 'border-[var(--accent)]/60'
                      : 'border-[var(--hairline)]'
                }`}
              >
                {item.read && item.cover ? (
                  <img
                    src={item.cover}
                    alt=""
                    className="h-full w-full object-cover opacity-90"
                  />
                ) : (
                  <span className="h-1 w-1 rounded-full bg-[var(--hairline)]" />
                )}
              </div>
              <span
                className={`text-[9.5px] font-medium ${
                  item.isToday ? 'text-[var(--ink)]' : 'text-[var(--muted)]'
                }`}
              >
                {item.day}
              </span>
              <span
                className={`-mt-1 h-[3px] w-[3px] rounded-full ${
                  item.isToday ? 'bg-[var(--ink)]' : 'bg-transparent'
                }`}
              />
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-center text-[11px] font-medium text-[var(--muted)] tabular-nums">
          12-Day Streak
        </p>
      </div>

      {/* Borderless inline legend */}
      <div className="mt-5 flex flex-col items-center">
        <div className="flex items-center gap-3 text-[10px] font-medium text-[var(--muted)] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
            {DAILY_GOAL}m goal
          </span>
          <span className="opacity-35">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            {YEARLY_GOAL} books
          </span>
        </div>
        <p className="mt-1 text-[13px] font-medium text-[var(--ink)]">
          Today&apos;s Reading
        </p>
      </div>

      {/* Architectural Concentric Dual-Goal Dial */}
      <div className="relative mx-auto mt-1 flex h-[220px] w-[220px] items-center justify-center">
        <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
          {/* Subtle 12 o'clock watchmaker tick */}
          <line
            x1="210"
            y1="110"
            x2="215"
            y2="110"
            stroke="var(--muted)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {/* Outer track — daily minutes */}
          <circle
            cx="110"
            cy="110"
            r={OUTER_R}
            fill="none"
            stroke="var(--hairline)"
            strokeWidth="1.4"
          />
          <circle
            ref={outerArcRef}
            cx="110"
            cy="110"
            r={OUTER_R}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={OUTER_CIRC}
            strokeDashoffset={OUTER_CIRC * (1 - outerProgress)}
          />

          {/* Inner track — yearly books */}
          <circle
            cx="110"
            cy="110"
            r={INNER_R}
            fill="none"
            stroke="var(--hairline)"
            strokeWidth="1.1"
          />
          <circle
            ref={innerArcRef}
            cx="110"
            cy="110"
            r={INNER_R}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeDasharray={INNER_CIRC}
            strokeDashoffset={INNER_CIRC * (1 - innerProgress)}
          />
        </svg>

        {/* Center mini fanned 3D book stack & tabular readouts */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="relative mb-2 flex h-[44px] w-[62px] items-end justify-center">
            <img
              src={BOOKS[3].cover}
              alt=""
              className="absolute bottom-0 left-1 h-[36px] w-[24px] -rotate-12 rounded-[2px] object-cover shadow-sm"
            />
            <img
              src={BOOKS[4].cover}
              alt=""
              className="absolute bottom-0 right-1 h-[36px] w-[24px] rotate-12 rounded-[2px] object-cover shadow-sm"
            />
            <img
              src={BOOKS[0].cover}
              alt=""
              className="relative z-10 h-[42px] w-[27px] rounded-[2px] object-cover shadow-md"
            />
          </div>

          <p className="text-[25px] font-medium leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums">
            {minutesRead} <span className="text-[13px] font-normal text-[var(--muted)]">min</span>
          </p>
          <p className="mt-1 text-[10.5px] font-medium text-[var(--accent)] tabular-nums">
            {booksFinished} / {YEARLY_GOAL}
          </p>
        </div>
      </div>

      {/* Live interactive ring controls */}
      <div className="mx-auto mt-1 flex w-full max-w-[244px] items-center gap-3">
        <label htmlFor="profile-minutes-range" className="sr-only">
          Adjust today&apos;s reading minutes
        </label>
        <input
          id="profile-minutes-range"
          type="range"
          min={0}
          max={45}
          value={minutesRead}
          onChange={(event) => setMinutesRead(Number(event.target.value))}
          className="gani-range flex-1"
        />
        <button
          type="button"
          onClick={handleToggleBook}
          className="shrink-0 cursor-pointer rounded-full border border-[var(--hairline)] px-2.5 py-1 text-[10px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          {booksFinished >= YEARLY_GOAL ? 'Reset' : '+1 Book'}
        </button>
      </div>

      {/* Borderless two-column editorial stat strip */}
      <div className="mt-4 grid grid-cols-2 border-y border-[var(--hairline)] py-3.5">
        <div className="border-r border-[var(--hairline)] pr-3 text-center">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            Today&apos;s Reading
          </p>
          <p className="mt-1 text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
            {Math.round((minutesRead / DAILY_GOAL) * 100)}%
          </p>
        </div>
        <div className="pl-3 text-center">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            Books for the Year
          </p>
          <p className="mt-1 text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
            {booksFinished} <span className="text-[12px] font-normal text-[var(--muted)]">/ {YEARLY_GOAL}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

