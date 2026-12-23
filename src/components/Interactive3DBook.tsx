import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { BookItem } from '../data/books';

interface Interactive3DBookProps {
  book: BookItem;
  onInteract?: () => void;
}

const BOOK_W = 166;
const BOOK_H = 256;
const BOOK_D = 28;

export function Interactive3DBook({ book, onInteract }: Interactive3DBookProps) {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const interactedRef = useRef(false);

  useEffect(() => {
    const scene = sceneRef.current;
    const bookEl = bookRef.current;
    const shadowEl = shadowRef.current;
    if (!scene || !bookEl || !shadowEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const restRotY = -17;
    const restRotX = 4;

    gsap.set(bookEl, { rotateX: restRotX, rotateY: restRotY });
    gsap.set(shadowEl, { x: -10, scaleX: 1, opacity: 0.42 });

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const rxTo = gsap.quickTo(bookEl, 'rotateX', { duration: 0.4, ease: 'power3.out' });
      const ryTo = gsap.quickTo(bookEl, 'rotateY', { duration: 0.4, ease: 'power3.out' });
      const sxTo = gsap.quickTo(shadowEl, 'x', { duration: 0.4, ease: 'power3.out' });
      const ssTo = gsap.quickTo(shadowEl, 'scaleX', { duration: 0.4, ease: 'power3.out' });

      let isDragging = false;
      let startX = 0;
      let startY = 0;

      const markInteracted = () => {
        if (!interactedRef.current) {
          interactedRef.current = true;
          onInteract?.();
        }
      };

      const applyTilt = (nx: number, ny: number) => {
        const clampedX = Math.max(-1, Math.min(1, nx));
        const clampedY = Math.max(-1, Math.min(1, ny));
        ryTo(restRotY * 0.35 + clampedX * 26);
        rxTo(restRotX * 0.35 - clampedY * 16);
        sxTo(-clampedX * 18 - 4);
        ssTo(1 - Math.abs(clampedX) * 0.14);
      };

      const springBack = () => {
        gsap.to(bookEl, {
          rotateX: restRotX,
          rotateY: restRotY,
          duration: 0.95,
          ease: 'elastic.out(1, 0.55)',
          overwrite: 'auto',
        });
        gsap.to(shadowEl, {
          x: -10,
          scaleX: 1,
          opacity: 0.42,
          duration: 0.85,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      const handlePointerDown = (event: PointerEvent) => {
        isDragging = true;
        startX = event.clientX;
        startY = event.clientY;
        scene.setPointerCapture(event.pointerId);
        markInteracted();
      };

      const handlePointerMove = (event: PointerEvent) => {
        if (isDragging) {
          const nx = (event.clientX - startX) / 110;
          const ny = (event.clientY - startY) / 110;
          applyTilt(nx, ny);
          return;
        }
        if (event.pointerType === 'mouse') {
          const rect = scene.getBoundingClientRect();
          const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          applyTilt(nx, ny);
          markInteracted();
        }
      };

      const handlePointerUp = () => {
        if (isDragging) {
          isDragging = false;
          springBack();
        }
      };

      const handlePointerLeave = () => {
        if (!isDragging) {
          springBack();
        }
      };

      scene.addEventListener('pointerdown', handlePointerDown);
      scene.addEventListener('pointermove', handlePointerMove);
      scene.addEventListener('pointerup', handlePointerUp);
      scene.addEventListener('pointercancel', handlePointerUp);
      scene.addEventListener('pointerleave', handlePointerLeave);

      return () => {
        scene.removeEventListener('pointerdown', handlePointerDown);
        scene.removeEventListener('pointermove', handlePointerMove);
        scene.removeEventListener('pointerup', handlePointerUp);
        scene.removeEventListener('pointercancel', handlePointerUp);
        scene.removeEventListener('pointerleave', handlePointerLeave);
      };
    }, sceneRef);

    return () => ctx.revert();
  }, [onInteract]);

  return (
    <div
      ref={sceneRef}
      style={{ width: `${BOOK_W + 64}px`, height: `${BOOK_H + 54}px`, touchAction: 'pan-y' }}
      className="book-scene relative flex cursor-grab select-none flex-col items-center justify-center active:cursor-grabbing"
      aria-label={`Interactive 3D hardcover preview of ${book.title} by ${book.author}`}
    >
      <div
        ref={bookRef}
        style={{ width: `${BOOK_W}px`, height: `${BOOK_H}px` }}
        className="book-3d"
      >
        {/* Front cover */}
        <div
          style={{
            width: `${BOOK_W}px`,
            height: `${BOOK_H}px`,
            transform: `translateZ(${BOOK_D / 2}px)`,
          }}
          className="book-face overflow-hidden rounded-r-[4px] rounded-l-[1.5px] bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
        >
          <img
            src={book.cover}
            alt={book.title}
            draggable={false}
            className="h-full w-full object-cover"
          />
          {/* Embossed spine hinge groove */}
          <div className="book-cover-groove pointer-events-none absolute inset-y-0 left-0 w-5" />
          {/* Subtle specular paper sheen */}
          <div className="book-cover-sheen pointer-events-none absolute inset-0" />
        </div>

        {/* Back cover */}
        <div
          style={{
            width: `${BOOK_W}px`,
            height: `${BOOK_H}px`,
            transform: `rotateY(180deg) translateZ(${BOOK_D / 2}px)`,
            backgroundColor: book.spineColor,
          }}
          className="book-face rounded-l-[4px] rounded-r-[1.5px]"
        />

        {/* Rounded spine slab */}
        <div
          style={{
            width: `${BOOK_D}px`,
            height: `${BOOK_H}px`,
            left: `${-BOOK_D / 2}px`,
            transform: 'rotateY(-90deg)',
            background: `linear-gradient(90deg, rgba(0,0,0,0.42) 0%, ${book.spineColor} 18%, ${book.spineHighlight} 44%, ${book.spineColor} 78%, rgba(0,0,0,0.46) 100%)`,
          }}
          className="book-face flex flex-col items-center justify-center rounded-[2px]"
        >
          <span
            className="max-h-[175px] truncate text-[8px] font-semibold uppercase tracking-[0.22em] text-white/75"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            {book.title}
          </span>
        </div>

        {/* Striated cream fore-edge page block (right) */}
        <div
          style={{
            width: `${BOOK_D - 4}px`,
            height: `${BOOK_H - 6}px`,
            top: '3px',
            left: `${BOOK_W - (BOOK_D - 4) / 2 - 2}px`,
            transform: 'rotateY(90deg)',
          }}
          className="book-face book-fore-edge"
        />

        {/* Striated cream page tail (bottom) */}
        <div
          style={{
            width: `${BOOK_W - 4}px`,
            height: `${BOOK_D - 4}px`,
            top: `${BOOK_H - (BOOK_D - 4) / 2 - 2}px`,
            left: '2px',
            transform: 'rotateX(-90deg)',
          }}
          className="book-face book-bottom-edge"
        />

        {/* Top page edge */}
        <div
          style={{
            width: `${BOOK_W - 4}px`,
            height: `${BOOK_D - 4}px`,
            top: `${-(BOOK_D - 4) / 2 + 2}px`,
            left: '2px',
            transform: 'rotateX(90deg)',
          }}
          className="book-face book-bottom-edge opacity-90"
        />
      </div>

      {/* Reactive cast shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none mt-4 h-4 w-[142px] rounded-full bg-black/50 blur-[14px] dark:bg-black/80"
      />
    </div>
  );
}

