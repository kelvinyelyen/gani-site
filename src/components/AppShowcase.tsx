import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BOOKS } from '../data/books';
import type { BookItem } from '../data/books';
import type { Theme } from '../lib/theme';
import { PhoneFrame } from './PhoneFrame';
import type { PhoneTab } from './PhoneFrame';
import { HomeScreen } from './mockups/HomeScreen';
import { LibraryScreen } from './mockups/LibraryScreen';
import { ProfileScreen } from './mockups/ProfileScreen';

interface AppShowcaseProps {
  theme: Theme;
  onToggleTheme: () => void;
  activeBookId: string;
  onSelectBookId: (bookId: string) => void;
}

const CHAPTERS: Array<{
  id: PhoneTab;
  label: string;
  title: string;
  description: string;
}> = [
  {
    id: 'reading',
    label: 'Reading',
    title: 'Pick up where you left off.',
    description:
      'Open the app straight to your current book. One tap gets you back to your page.',
  },
  {
    id: 'library',
    label: 'Library',
    title: 'Your shelf, your layout.',
    description:
      'Switch between 2, 3, or 4 columns, or a clean list. Search by title or author whenever you need it.',
  },
  {
    id: 'profile',
    label: 'Profile',
    title: 'Simple reading goals.',
    description:
      'Set a daily minute target and a yearly book count. Track your week at a glance.',
  },
];

export function AppShowcase({
  theme,
  onToggleTheme,
  activeBookId,
  onSelectBookId,
}: AppShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeTab, setActiveTab] = useState<PhoneTab>('reading');
  const [searchOpen, setSearchOpen] = useState(false);

  const activeBook = BOOKS.find((b) => b.id === activeBookId) ?? BOOKS[0];

  // Scroll-linked chapter focus on desktop viewports
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      chapterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const targetTab = CHAPTERS[idx].id;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => setActiveTab(targetTab),
          onEnterBack: () => setActiveTab(targetTab),
        });
      });
    });

    return () => mm.revert();
  }, []);

  // Crisp GSAP transition when changing phone screen
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      el,
      { opacity: 0.25, y: 8 },
      { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out', clearProps: 'transform' },
    );
  }, [activeTab]);

  const handleTabChange = (tab: PhoneTab) => {
    setActiveTab(tab);
    if (tab !== 'library') {
      setSearchOpen(false);
    }
  };

  const handleSearchClick = () => {
    if (activeTab !== 'library') {
      setActiveTab('library');
      setSearchOpen(true);
    } else {
      setSearchOpen((prev) => !prev);
    }
  };

  const handleSelectBook = (book: BookItem) => {
    onSelectBookId(book.id);
  };

  const handleContinueReading = () => {
    document.getElementById('reader')?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeChapter = CHAPTERS.find((c) => c.id === activeTab) ?? CHAPTERS[0];

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative border-t border-[var(--hairline)] bg-[var(--bg)] px-6 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="mb-14 max-w-xl lg:mb-20">
          <p className="text-[13px] font-medium text-[var(--muted)]">The app</p>
          <h2 className="mt-2.5 text-[clamp(1.75rem,3.2vw,2.55rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]">
            Three screens, kept simple.
          </h2>
        </div>

        {/* Desktop synchronized split-screen */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Mobile segmented screen switcher */}
          <div className="flex flex-col gap-5 lg:hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {CHAPTERS.map((chapter) => {
                const isActive = activeTab === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => handleTabChange(chapter.id)}
                    className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-[12.5px] font-medium transition-colors ${
                      isActive
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                        : 'border-[var(--hairline)] bg-transparent text-[var(--muted)]'
                    }`}
                  >
                    {chapter.label}
                  </button>
                );
              })}
            </div>

            <div className="border-l border-[var(--hairline)] pl-4">
              <p className="text-[13px] font-medium text-[var(--muted)]">
                {activeChapter.label}
              </p>
              <h3 className="mt-1.5 text-[23px] font-semibold leading-[1.16] tracking-[-0.03em] text-[var(--ink)]">
                {activeChapter.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--muted)]">
                {activeChapter.description}
              </p>
            </div>
          </div>

          {/* Desktop left column: 3 scrollable chapters */}
          <div className="hidden lg:col-span-6 lg:block">
            {CHAPTERS.map((chapter, index) => {
              const isActive = activeTab === chapter.id;
              return (
                <div
                  key={chapter.id}
                  ref={(el) => {
                    chapterRefs.current[index] = el;
                  }}
                  onClick={() => handleTabChange(chapter.id)}
                  className={`flex min-h-[58vh] cursor-pointer flex-col justify-center border-b border-[var(--hairline)] py-16 transition-opacity duration-500 first:pt-4 last:border-b-0 ${
                    isActive ? 'opacity-100' : 'opacity-45 hover:opacity-75'
                  }`}
                >
                  <p className="text-[13px] font-medium text-[var(--muted)]">
                    {chapter.label}
                  </p>

                  <h3 className="mt-2.5 max-w-md text-[clamp(1.55rem,2.6vw,2.15rem)] font-semibold leading-[1.12] tracking-[-0.035em] text-[var(--ink)]">
                    {chapter.title}
                  </h3>

                  <p className="mt-3.5 max-w-md text-[15px] leading-[1.6] text-[var(--muted)]">
                    {chapter.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right column: Sticky interactive PhoneFrame */}
          <div className="lg:sticky lg:top-24 lg:col-span-6 lg:flex lg:justify-center">
            <PhoneFrame
              activeTab={activeTab}
              onTabChange={handleTabChange}
              onSearchClick={handleSearchClick}
              searchActive={activeTab === 'library' && searchOpen}
            >
              <div ref={screenRef} className="h-full w-full">
                {activeTab === 'reading' && (
                  <HomeScreen
                    book={activeBook}
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    onContinueReading={handleContinueReading}
                  />
                )}
                {activeTab === 'library' && (
                  <LibraryScreen
                    books={BOOKS}
                    activeBookId={activeBookId}
                    theme={theme}
                    searchOpen={searchOpen}
                    onToggleSearch={setSearchOpen}
                    onToggleTheme={onToggleTheme}
                    onSelectBook={handleSelectBook}
                  />
                )}
                {activeTab === 'profile' && (
                  <ProfileScreen theme={theme} onToggleTheme={onToggleTheme} />
                )}
              </div>
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}

