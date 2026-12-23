import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AppShowcase } from './components/AppShowcase';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ReaderStrip } from './components/ReaderStrip';
import { WaitlistSection } from './components/WaitlistSection';
import { DEFAULT_BOOK_ID } from './data/books';
import { useTheme } from './lib/theme';
import type { WaitlistResult } from './lib/waitlist';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [waitlistConfirmed, setWaitlistConfirmed] = useState<WaitlistResult | null>(null);
  const [activeBookId, setActiveBookId] = useState<string>(DEFAULT_BOOK_ID);

  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) {
          ScrollTrigger.refresh();
        }
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const handleJumpToWaitlist = useCallback(() => {
    const section = document.getElementById('waitlist');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => {
        const input = document.getElementById('waitlist-email') as HTMLInputElement | null;
        input?.focus({ preventScroll: true });
      }, 520);
    }
  }, []);

  const handleSelectHeroBook = useCallback((bookId: string) => {
    setActiveBookId(bookId);
    document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onJoinWaitlist={handleJumpToWaitlist}
      />

      <main>
        <Hero
          waitlistConfirmed={waitlistConfirmed}
          onWaitlistSuccess={setWaitlistConfirmed}
          onJumpToWaitlist={handleJumpToWaitlist}
          onSelectHeroBook={handleSelectHeroBook}
        />

        <AppShowcase
          theme={theme}
          onToggleTheme={toggleTheme}
          activeBookId={activeBookId}
          onSelectBookId={setActiveBookId}
        />

        <ReaderStrip />

        <WaitlistSection
          confirmed={waitlistConfirmed}
          onSuccess={setWaitlistConfirmed}
        />
      </main>

      <Footer theme={theme} onToggleTheme={toggleTheme} />
    </div>
  );
}

