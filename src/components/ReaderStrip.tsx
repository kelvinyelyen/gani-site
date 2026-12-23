import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type ReaderThemeId = 'paper' | 'sepia' | 'dark';
type ReaderFontId = 'original' | 'literata' | 'merriweather' | 'cormorant' | 'sans';

const READER_THEMES: Array<{
  id: ReaderThemeId;
  label: string;
  swatch: string;
  bg: string;
  fg: string;
  muted: string;
  border: string;
}> = [
  {
    id: 'paper',
    label: 'Paper',
    swatch: '#FFFFFF',
    bg: '#FFFFFF',
    fg: '#111827',
    muted: '#6B7280',
    border: '#EEEEF2',
  },
  {
    id: 'sepia',
    label: 'Sepia',
    swatch: '#F4ECD8',
    bg: '#F4ECD8',
    fg: '#2B2218',
    muted: '#74634E',
    border: '#E4D8BD',
  },
  {
    id: 'dark',
    label: 'Dark',
    swatch: '#121212',
    bg: '#121212',
    fg: '#F0F0EE',
    muted: '#8E8E8E',
    border: '#262626',
  },
];

const READER_FONTS: Array<{
  id: ReaderFontId;
  label: string;
  className: string;
}> = [
  { id: 'original', label: 'Original', className: 'font-original' },
  { id: 'literata', label: 'Literata', className: 'font-literata' },
  { id: 'merriweather', label: 'Merriweather', className: 'font-merriweather' },
  { id: 'cormorant', label: 'Cormorant', className: 'font-cormorant text-[1.18em]' },
  { id: 'sans', label: 'Sans', className: 'font-ui' },
];

const FEATURES = [
  {
    title: 'Your files, on your device',
    body: 'Open EPUB, PDF, TXT, and CBZ files directly from your phone. Everything stays local and works offline.',
  },
  {
    title: 'Accurate page counts',
    body: 'Pages adjust cleanly when you change font size or margins, with a quick carousel to jump ahead.',
  },
  {
    title: 'Quiet reading habits',
    body: 'Keep track of daily minutes and finished books without streaks, popups, or noise.',
  },
];

export function ReaderStrip() {
  const [readerTheme, setReaderTheme] = useState<ReaderThemeId>('sepia');
  const [readerFont, setReaderFont] = useState<ReaderFontId>('literata');
  const passageRef = useRef<HTMLDivElement | null>(null);

  const activeTheme =
    READER_THEMES.find((item) => item.id === readerTheme) ?? READER_THEMES[0];
  const activeFont =
    READER_FONTS.find((item) => item.id === readerFont) ?? READER_FONTS[1];

  useEffect(() => {
    const el = passageRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      el,
      { opacity: 0.5, y: 5 },
      { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out', clearProps: 'transform' },
    );
  }, [readerFont, readerTheme]);

  return (
    <section
      id="reader"
      className="border-t border-[var(--hairline)] bg-[var(--bg)] px-6 py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header & live controls */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-[13px] font-medium text-[var(--muted)]">Reader</p>
            <h2 className="mt-2.5 text-[clamp(1.75rem,3.2vw,2.55rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]">
              Comfortable to read for hours.
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {/* Theme pills */}
            <div
              role="group"
              aria-label="Reader paper theme"
              className="inline-flex w-fit items-center gap-1 rounded-full border border-[var(--hairline)] bg-[var(--surface)] p-1"
            >
              {READER_THEMES.map((item) => {
                const isActive = readerTheme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReaderTheme(item.id)}
                    aria-pressed={isActive}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--bg)] text-[var(--ink)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: item.swatch }}
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Font pills */}
            <div
              role="group"
              aria-label="Reader typeface"
              className="inline-flex w-fit max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto rounded-full border border-[var(--hairline)] bg-[var(--surface)] p-1 no-scrollbar sm:gap-1"
            >
              {READER_FONTS.map((item) => {
                const isActive = readerFont === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReaderFont(item.id)}
                    aria-pressed={isActive}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-[12px] ${
                      isActive
                        ? 'bg-[var(--bg)] text-[var(--ink)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live opaque book-page surface */}
        <div
          style={{
            backgroundColor: activeTheme.bg,
            color: activeTheme.fg,
            borderColor: activeTheme.border,
          }}
          className="mt-10 rounded-[18px] border px-7 py-10 transition-colors duration-300 sm:px-14 sm:py-14 lg:px-20 lg:py-16"
        >
          <div className="mx-auto max-w-[66ch]">
            <div
              style={{ color: activeTheme.muted }}
              className="mb-8 flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.18em]"
            >
              <span>The Metamorphosis · Franz Kafka</span>
              <span>Part I</span>
            </div>

            <div
              ref={passageRef}
              className={`space-y-5 text-[clamp(1.06rem,1.65vw,1.28rem)] leading-[1.82] ${activeFont.className}`}
            >
              <p>
                One morning, waking from uneasy dreams, Gregor Samsa found himself
                transformed in his bed into a monstrous vermin. He lay on his hard,
                armor-like back and, lifting his head a little, saw his brown, domed
                belly divided by stiff arched segments.
              </p>
              <p>
                The blanket could scarcely hold on top of it and looked ready to slip
                off altogether. His many legs, pitifully thin beside the rest of his
                bulk, flickered helplessly before his eyes. Raindrops could be heard
                striking against the tin of the window sill.
              </p>
            </div>

            <div
              style={{ color: activeTheme.muted, borderColor: activeTheme.border }}
              className="mt-10 flex items-center justify-between border-t pt-4 text-[11px] tabular-nums"
            >
              <span>Page 1 of 68</span>
              <span>1%</span>
            </div>
          </div>
        </div>

        {/* 3-column feature row */}
        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="border-t border-[var(--hairline)] pt-6"
            >
              <h3 className="text-[17px] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--ink)]">
                {feature.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--muted)]">
                {feature.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

