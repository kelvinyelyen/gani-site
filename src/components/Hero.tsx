import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BOOKS } from '../data/books';
import type { BookItem } from '../data/books';
import type { WaitlistResult } from '../lib/waitlist';
import { HeroBookCylinder } from './HeroBookCylinder';
import { CheckIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface HeroProps {
  waitlistConfirmed: WaitlistResult | null;
  onWaitlistSuccess?: (result: WaitlistResult) => void;
  onJumpToWaitlist: () => void;
  onSelectHeroBook: (bookId: string) => void;
}

export function Hero({
  waitlistConfirmed,
  onJumpToWaitlist,
  onSelectHeroBook,
}: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hoveredBook, setHoveredBook] = useState<BookItem | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const headlineLines = section.querySelectorAll('.hero-line-inner');
      const staggerItems = section.querySelectorAll('.hero-fade');

      if (prefersReduced) {
        gsap.set(headlineLines, { yPercent: 0, opacity: 1 });
        gsap.set(staggerItems, { y: 0, opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.fromTo(
        headlineLines,
        { yPercent: 112 },
        { yPercent: 0, duration: 0.92, stagger: 0.08 },
        0.04,
      ).fromTo(
        staggerItems,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.07, ease: 'power3.out' },
        0.22,
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleBookSelect = (book: BookItem) => {
    onSelectHeroBook(book.id);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[var(--bg)] pt-28 pb-4 sm:pt-26 sm:pb-0"
    >
      {/* Upper editorial header */}
      <div className="pointer-events-auto relative z-20 mx-auto flex max-w-4xl translate-y-4 flex-col items-center px-5 text-center sm:translate-y-28 sm:px-6 lg:translate-y-32">
        <h1 className="text-[clamp(2.85rem,11.5vw,4.35rem)] font-semibold leading-[1.02] tracking-[-0.042em] text-[var(--ink)] sm:text-[clamp(2.65rem,5.6vw,4.35rem)]">
          <span className="block overflow-hidden pb-0.5">
            <span className="hero-line-inner block">
              Your books,
              <br className="sm:hidden" />{' '}
              <span className="text-[#9ca3af] dark:text-[#a8a8a8]">nothing else.</span>
            </span>
          </span>
        </h1>

        <p className="hero-fade mt-3.5 max-w-[30ch] text-[16px] font-normal leading-[1.5] text-[var(--muted)] sm:mt-3 sm:max-w-md sm:text-[14.5px]">
          A minimal reader for your EPUB, PDF, and TXT files.
        </p>

        <div className="hero-fade mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:mt-5 sm:gap-x-5">
          {waitlistConfirmed ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-5 py-2.5 text-[14px] font-medium text-[var(--ink)] sm:px-4 sm:py-2 sm:text-[12.5px]">
              <CheckIcon className="h-3.5 w-3.5 text-[var(--ink)]" />
              <span>
                You&apos;re on the list
                {waitlistConfirmed.maskedEmail ? ` · ${waitlistConfirmed.maskedEmail}` : ''}
              </span>
            </div>
          ) : (
            <MagneticButton
              type="button"
              onClick={onJumpToWaitlist}
              className="cursor-pointer rounded-full bg-[var(--pill-bg)] px-6 py-3 text-[15px] font-medium tracking-[-0.01em] text-[var(--pill-fg)] transition-opacity hover:opacity-88 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] sm:px-5 sm:py-2.5 sm:text-[13px]"
            >
              Join Waitlist →
            </MagneticButton>
          )}

          <a
            href="#showcase"
            className="border-b border-[var(--hairline)] pb-0.5 text-[15px] font-medium text-[var(--muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] sm:text-[13px]"
          >
            Explore the App
          </a>
        </div>
      </div>

      {/* Full-bleed 3D concave cylindrical book ribbon tucked smoothly beneath CTA */}
      <div className="hero-fade relative z-10 mt-4 min-h-[300px] w-full flex-1 sm:-mt-8 sm:min-h-[430px] lg:min-h-[490px]">
        <HeroBookCylinder
          books={BOOKS}
          onHoverBook={setHoveredBook}
          onSelectBook={handleBookSelect}
        />
      </div>

      {/* Bottom utility bar (desktop only) */}
      <div className="hero-fade relative z-20 hidden w-full items-center justify-between px-6 pb-5 pt-2 text-[12px] text-[var(--muted)] sm:flex">
        <span>Drag to explore</span>
        <span className="truncate pl-4 text-right tabular-nums">
          {hoveredBook ? `${hoveredBook.title} · ${hoveredBook.author}` : `${BOOKS.length} books`}
        </span>
      </div>
    </section>
  );
}
