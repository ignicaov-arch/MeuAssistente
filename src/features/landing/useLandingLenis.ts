import { useEffect } from 'react';
import 'lenis/dist/lenis.css';
import Lenis from 'lenis';

export function useLandingLenis(): void {
  useEffect(() => {
    const lenis = new Lenis({
      respectReducedMotion: false,
      lerp: 0.06,
      wheelMultiplier: 1.1,
      overscroll: true,
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.075,
      touchMultiplier: 1.5,
      prevent: (node) => Boolean(node.closest('[data-lenis-prevent], .scrollable-modal')),
    });

    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    document.documentElement.style.setProperty('--ed-progress', '0');

    lenis.on('scroll', ({ progress }: { progress: number }) => {
      document.documentElement.style.setProperty('--ed-progress', String(progress || 0));
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href') || '';
      if (hash.length <= 1) return;
      const el = document.querySelector(hash);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -76 });
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      document.documentElement.style.removeProperty('--ed-progress');
    };
  }, []);
}
