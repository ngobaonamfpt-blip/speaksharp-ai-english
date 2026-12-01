import React, { useEffect, useRef, useState } from 'react';

type RevealVariant = 'fade-up' | 'fade-left' | 'fade-right' | 'zoom-in';

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

function supportsNativeViewTimeline(): boolean {
  if (typeof window === 'undefined' || typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  return CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
}

/**
 * Progressive scroll-reveal wrapper:
 * - Uses native CSS Scroll-Driven View Timelines (`animation-timeline: view()`)
 *   when supported for 60/120fps compositor-thread float-up/float-out motion.
 * - Falls back to IntersectionObserver on older browsers (respecting
 *   `prefers-reduced-motion` and never hiding already-visible initial elements).
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const useNative = supportsNativeViewTimeline();
  const [visible, setVisible] = useState<boolean>(() => {
    if (useNative || typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  });

  useEffect(() => {
    if (useNative || typeof window === 'undefined') return;
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    // Immediately reveal elements already visible in the initial viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.85) {
            // Replay smoothly when scrolled back above and scrolled down again
            setVisible(false);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [useNative]);

  if (useNative) {
    return (
      <div
        ref={ref}
        className={`scroll-reveal scroll-reveal-${variant} ${className}`}
        style={style}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={`reveal reveal-${variant} ${visible ? 'is-visible' : ''} ${className}`}
      style={{
        transitionDelay: visible ? `${delay}ms` : '0ms',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
