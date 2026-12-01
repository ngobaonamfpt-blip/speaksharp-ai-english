import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Global scroll enhancements:
 * 1. Top golden scroll progress bar (native CSS `animation-timeline: scroll(root)`
 *    with lightweight scroll-listener fallback when unsupported).
 * 2. Smooth floating "Lên đầu trang" button appearing after scrolling down.
 */
export const ScrollEffects: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const nativeScrollTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'scroll()');
    const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        setShowTopBtn(y > 340);

        // Fallback progress bar update only when native CSS scroll() timeline is unsupported
        if (!nativeScrollTimeline && prefersMotion && barRef.current) {
          const scrollable = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const ratio = Math.min(1, Math.max(0, y / scrollable));
          barRef.current.style.transform = `scaleX(${ratio})`;
        }
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleScrollTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div ref={barRef} className="scroll-progress-bar" aria-hidden="true" />
      <button
        type="button"
        className={`scroll-top-fab ${showTopBtn ? 'is-shown' : ''}`}
        onClick={handleScrollTop}
        aria-label="Lên đầu trang"
        title="Lên đầu trang"
      >
        <ArrowUp size={18} strokeWidth={2.6} />
      </button>
    </>
  );
};
