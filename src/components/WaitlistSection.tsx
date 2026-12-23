import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import gsap from 'gsap';
import type { WaitlistPlatform, WaitlistResult } from '../lib/waitlist';
import { submitWaitlist, validateEmail } from '../lib/waitlist';
import { CheckIcon, CopyIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface WaitlistSectionProps {
  confirmed: WaitlistResult | null;
  onSuccess: (result: WaitlistResult) => void;
}

const PLATFORMS: Array<{ id: WaitlistPlatform; label: string }> = [
  { id: 'ios', label: 'iOS' },
  { id: 'android', label: 'Android' },
  { id: 'both', label: 'Both' },
];

export function WaitlistSection({ confirmed, onSuccess }: WaitlistSectionProps) {
  const [email, setEmail] = useState('');
  const [platform, setPlatform] = useState<WaitlistPlatform>('both');
  const [currentBook, setCurrentBook] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const checkPathRef = useRef<SVGPathElement | null>(null);
  const successBoxRef = useRef<HTMLDivElement | null>(null);

  const emailInvalid = touched && email.trim().length > 0 && !validateEmail(email);

  useEffect(() => {
    if (!confirmed) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const path = checkPathRef.current;
    const box = successBoxRef.current;

    if (prefersReduced) {
      if (path) {
        gsap.set(path, { strokeDashoffset: 0 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      if (box) {
        gsap.fromTo(
          box,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
        );
      }
      if (path) {
        const length = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 0.72, delay: 0.15, ease: 'power2.out' },
        );
      }
    });

    return () => ctx.revert();
  }, [confirmed]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const result = await submitWaitlist({
      email,
      platform,
      currentBook: currentBook || undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.message ?? 'Could not join the waitlist right now.');
      return;
    }

    onSuccess(result);
    setEmail('');
    setCurrentBook('');
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API may be unavailable in insecure or restricted contexts.
      setCopied(false);
    }
  };

  return (
    <section
      id="waitlist"
      className="border-t border-[var(--hairline)] bg-[var(--surface)] px-6 py-28 lg:py-36"
    >
      <div className="mx-auto max-w-xl text-center">
        <h2 className="text-[clamp(2rem,3.8vw,2.95rem)] font-semibold leading-[1.06] tracking-[-0.038em] text-[var(--ink)]">
          Get early access.
        </h2>

        <p className="mx-auto mt-3.5 max-w-md text-[15.5px] leading-[1.6] text-[var(--muted)]">
          Leave your email and we&apos;ll let you know when Gánì is ready.
        </p>

        <div className="mt-12">
          {confirmed ? (
            <div
              ref={successBoxRef}
              role="status"
              aria-live="polite"
              className="mx-auto flex max-w-md flex-col items-center rounded-[20px] border border-[var(--hairline)] bg-[var(--bg)] px-8 py-10"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-[var(--ink)]"
                  aria-hidden="true"
                >
                  <path
                    ref={checkPathRef}
                    d="M5 12.5l4.5 4.5L19 7.5"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h3 className="mt-5 text-[20px] font-medium tracking-[-0.025em] text-[var(--ink)]">
                {confirmed.status === 'duplicate'
                  ? 'Already on the list'
                  : "You're on the list."}
              </h3>

              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--muted)]">
                {confirmed.status === 'duplicate'
                  ? confirmed.message
                  : `We'll send an invite to ${confirmed.maskedEmail ?? 'your address'}.`}
              </p>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-5 py-2.5 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--muted)]"
              >
                {copied ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5 text-[var(--ink)]" />
                    <span>Link copied</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-3.5 w-3.5" />
                    <span>Copy invite link</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto flex max-w-lg flex-col gap-6 text-left"
            >
              {/* Email field */}
              <div>
                <label
                  htmlFor="waitlist-email"
                  className="block text-[13px] font-medium text-[var(--muted)]"
                >
                  Email address
                </label>
                <input
                  id="waitlist-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError('');
                  }}
                  onBlur={() => setTouched(true)}
                  placeholder="reader@domain.com"
                  aria-invalid={emailInvalid || Boolean(error)}
                  className={`mt-2 w-full border-b bg-transparent pb-3 text-[16px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 transition-colors focus:outline-none ${
                    emailInvalid || error
                      ? 'border-[var(--ink)]'
                      : 'border-[var(--hairline)] focus:border-[var(--ink)]'
                  }`}
                />
                {(emailInvalid || error) && (
                  <p className="mt-2 text-[12.5px] text-[var(--ink)]" role="alert">
                    {error || 'Please enter a valid email address.'}
                  </p>
                )}
              </div>

              {/* Platform preference */}
              <div>
                <span className="block text-[13px] font-medium text-[var(--muted)]">
                  Platform
                </span>
                <div
                  role="radiogroup"
                  aria-label="Preferred mobile platform"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {PLATFORMS.map((option) => {
                    const active = platform === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setPlatform(option.id)}
                        className={`cursor-pointer rounded-full border px-5 py-2 text-[13px] font-medium transition-colors ${
                          active
                            ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional currently reading input */}
              <div>
                <label
                  htmlFor="waitlist-book"
                  className="block text-[13px] font-medium text-[var(--muted)]"
                >
                  What are you reading right now?{' '}
                  <span className="font-normal opacity-70">(optional)</span>
                </label>
                <input
                  id="waitlist-book"
                  type="text"
                  maxLength={120}
                  value={currentBook}
                  onChange={(event) => setCurrentBook(event.target.value)}
                  placeholder="e.g. The Stranger, The Dilemma of a Ghost, Things Fall Apart"
                  className="mt-2 w-full border-b border-[var(--hairline)] bg-transparent pb-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 transition-colors focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-2 text-center">
                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-full bg-[var(--pill-bg)] px-8 py-3.5 text-[14px] font-medium tracking-[-0.01em] text-[var(--pill-fg)] transition-opacity hover:opacity-88 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:min-w-[220px]"
                >
                  {submitting ? 'Saving...' : 'Join Waitlist'}
                </MagneticButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

