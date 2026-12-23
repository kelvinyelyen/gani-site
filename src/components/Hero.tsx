import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BOOKS } from '../data/books';
import type { WaitlistResult } from '../lib/waitlist';
import { submitWaitlist, validateEmail } from '../lib/waitlist';
import { ArrowDownIcon, CheckIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface HeroProps {
  waitlistConfirmed: WaitlistResult | null;
  onWaitlistSuccess: (result: WaitlistResult) => void;
  onJumpToWaitlist: () => void;
}

export function Hero({
  waitlistConfirmed,
  onWaitlistSuccess,
  onJumpToWaitlist,
}: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const coverLayerRef = useRef<HTMLDivElement | null>(null);
  const [quickEmail, setQuickEmail] = useState('');
  const [quickError, setQuickError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    const ctx = gsap.context(() => {
      const headlineLines = section.querySelectorAll('.hero-line-inner');
      const staggerItems = section.querySelectorAll('.hero-fade');
      const coverWraps = Array.from(
        section.querySelectorAll<HTMLElement>('.hero-cover-wrap'),
      );
      const coverDrifts = Array.from(
        section.querySelectorAll<HTMLElement>('.hero-cover-drift'),
      );
      const coverParallax = Array.from(
        section.querySelectorAll<HTMLElement>('.hero-cover-parallax'),
      );

      if (prefersReduced) {
        gsap.set(headlineLines, { yPercent: 0, opacity: 1 });
        gsap.set(staggerItems, { y: 0, opacity: 1 });
        return;
      }

      // Masked line-by-line headline entrance
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.fromTo(
        coverWraps,
        { opacity: 0, scale: 0.92 },
        {
          opacity: (_i, el: HTMLElement) => Number(el.dataset.targetOpacity ?? '1'),
          scale: 1,
          duration: 1.05,
          stagger: { amount: 0.45, from: 'random' },
          ease: 'power3.out',
        },
        0,
      )
        .fromTo(
          headlineLines,
          { yPercent: 112 },
          { yPercent: 0, duration: 1.0, stagger: 0.1 },
          0.1,
        )
        .fromTo(
          staggerItems,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.78, stagger: 0.08, ease: 'power3.out' },
          0.32,
        );

      // Slow organic horizontal drift with seamless wrap
      coverDrifts.forEach((el) => {
        const plane = Number(el.dataset.plane ?? '2');
        const driftDistance = plane === 1 ? 26 : plane === 2 ? 38 : 52;
        const duration = Number(el.dataset.duration ?? '48');
        const startOffset = Number(el.dataset.offset ?? '0');

        gsap.fromTo(
          el,
          { x: startOffset - driftDistance / 2 },
          {
            x: startOffset + driftDistance / 2,
            duration: duration * 0.42,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          },
        );
      });

      // Scroll-linked vertical depth parallax
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          coverWraps.forEach((el) => {
            const plane = Number(el.dataset.plane ?? '2');
            const factor = plane === 1 ? 36 : plane === 2 ? 78 : 132;
            gsap.set(el, { y: -p * factor });
          });
        },
      });

      // Smooth pointer parallax scaled per depth plane
      if (isFinePointer) {
        const setters = coverParallax.map((el) => {
          const plane = Number(el.dataset.plane ?? '2');
          const strength = plane === 1 ? 10 : plane === 2 ? 20 : 34;
          return {
            strength,
            xTo: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
            yTo: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
          };
        });

        const handlePointerMove = (event: PointerEvent) => {
          const nx = event.clientX / window.innerWidth - 0.5;
          const ny = event.clientY / window.innerHeight - 0.5;
          for (const setter of setters) {
            setter.xTo(nx * setter.strength);
            setter.yTo(ny * setter.strength);
          }
        };

        const handlePointerLeave = () => {
          for (const setter of setters) {
            setter.xTo(0);
            setter.yTo(0);
          }
        };

        section.addEventListener('pointermove', handlePointerMove);
        section.addEventListener('pointerleave', handlePointerLeave);

        return () => {
          section.removeEventListener('pointermove', handlePointerMove);
          section.removeEventListener('pointerleave', handlePointerLeave);
        };
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleQuickSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuickError('');

    if (!validateEmail(quickEmail)) {
      setQuickError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const result = await submitWaitlist({ email: quickEmail, platform: 'both' });
    setSubmitting(false);

    if (!result.ok) {
      setQuickError(result.message ?? 'Could not join right now.');
      return;
    }

    setQuickEmail('');
    onWaitlistSuccess(result);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[var(--bg)] px-6 pb-20 pt-28"
    >
      {/* 3-depth-plane floating book cover field */}
      <div
        ref={coverLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {BOOKS.map((book) => {
          const { plane, left, top, rotation, width, driftDuration, driftOffset } =
            book.hero;
          const opacity = plane === 1 ? 0.24 : plane === 2 ? 0.5 : 0.88;
          const blurClass = plane === 1 ? 'blur-[1.5px]' : '';
          const shadowClass =
            plane === 3
              ? 'shadow-[0_24px_50px_-14px_rgba(17,24,39,0.28)] dark:shadow-[0_26px_54px_-12px_rgba(0,0,0,0.72)]'
              : plane === 2
                ? 'shadow-[0_16px_34px_-12px_rgba(17,24,39,0.18)] dark:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.58)]'
                : 'shadow-[0_8px_18px_-8px_rgba(17,24,39,0.14)] dark:shadow-[0_10px_22px_-8px_rgba(0,0,0,0.45)]';
          const responsiveVisibility =
            plane === 1 ? 'hidden md:block' : plane === 2 ? 'hidden sm:block' : 'block';

          return (
            <div
              key={book.id}
              data-plane={plane}
              data-target-opacity={opacity}
              style={{
                left,
                top,
                width: `${width}px`,
                opacity,
                zIndex: plane,
              }}
              className={`hero-cover-wrap absolute will-change-transform ${responsiveVisibility}`}
            >
              <div data-plane={plane} className="hero-cover-parallax will-change-transform">
                <div
                  data-plane={plane}
                  data-duration={driftDuration}
                  data-offset={driftOffset}
                  className="hero-cover-drift will-change-transform"
                >
                  <div
                    style={{ transform: `rotate(${rotation}deg)` }}
                    className={`overflow-hidden rounded-[4px] border border-black/10 bg-[var(--surface)] dark:border-white/10 ${blurClass} ${shadowClass}`}
                  >
                    <img
                      src={book.cover}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className="block aspect-[2/3.12] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Flat background radial veil keeping the editorial center crisp */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 50% 50%, var(--bg) 38%, color-mix(in srgb, var(--bg) 78%, transparent) 64%, transparent 100%)',
          }}
        />
      </div>

      {/* Foreground */}
      <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center text-center">
        <h1 className="text-[clamp(2.35rem,4.8vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.038em] text-[var(--ink)]">
          <span className="block overflow-hidden pb-0.5">
            <span className="hero-line-inner block">Your books,</span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span className="hero-line-inner block">nothing else.</span>
          </span>
        </h1>

        <p className="hero-fade mt-5 max-w-md text-[clamp(1rem,1.45vw,1.15rem)] font-normal leading-[1.6] text-[var(--muted)]">
          A minimal reader for your EPUB, PDF, and TXT files.
        </p>

        <div className="hero-fade mt-9 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton
            type="button"
            onClick={onJumpToWaitlist}
            className="cursor-pointer rounded-full bg-[var(--pill-bg)] px-6 py-3 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--pill-fg)] transition-opacity hover:opacity-88 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
          >
            Join Waitlist
          </MagneticButton>

          <a
            href="#showcase"
            className="group inline-flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--bg)] px-5 py-3 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
          >
            <span>Explore the App</span>
            <ArrowDownIcon className="h-3.5 w-3.5 text-[var(--muted)] transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>
        </div>

        {/* Inline quick-email pill */}
        <div className="hero-fade mt-7 w-full max-w-sm">
          {waitlistConfirmed ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-5 py-2.5 text-[13px] text-[var(--ink)]">
              <CheckIcon className="h-4 w-4 text-[var(--ink)]" />
              <span>
                You&apos;re on the list
                {waitlistConfirmed.maskedEmail ? ` · ${waitlistConfirmed.maskedEmail}` : ''}
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleQuickSubmit}
              noValidate
              className="mx-auto flex w-full items-center rounded-full border border-[var(--hairline)] bg-[var(--bg)] p-1.5 pl-4 transition-colors focus-within:border-[var(--ink)]"
            >
              <label htmlFor="hero-quick-email" className="sr-only">
                Email address for early access
              </label>
              <input
                id="hero-quick-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={quickEmail}
                onChange={(event) => {
                  setQuickEmail(event.target.value);
                  if (quickError) setQuickError('');
                }}
                placeholder="you@domain.com"
                className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="shrink-0 cursor-pointer rounded-full bg-[var(--surface)] px-4 py-2 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--hairline)] disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Early access'}
              </button>
            </form>
          )}
          {quickError && (
            <p className="mt-2 text-[12px] text-[var(--ink)]" role="alert">
              {quickError}
            </p>
          )}
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <div
        aria-hidden="true"
        className="hero-fade pointer-events-none absolute bottom-7 left-1/2 z-20 -translate-x-1/2"
      >
        <div className="h-9 w-px bg-[var(--hairline)]">
          <div className="h-3.5 w-px bg-[var(--muted)]" />
        </div>
      </div>
    </section>
  );
}

