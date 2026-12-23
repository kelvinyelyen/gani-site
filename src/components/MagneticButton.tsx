import { useEffect, useRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import gsap from 'gsap';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 5,
  disabled,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !isFinePointer) return;

    const ctx = gsap.context(() => {
      const moveX = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const moveY = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        moveX(Math.max(-1, Math.min(1, relX)) * strength);
        moveY(Math.max(-1, Math.min(1, relY)) * strength);
      };

      const onLeave = () => {
        moveX(0);
        moveY(0);
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);

      return () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      };
    }, ref);

    return () => ctx.revert();
  }, [strength, disabled]);

  return (
    <button ref={ref} disabled={disabled} className={className} {...props}>
      {children}
    </button>
  );
}

