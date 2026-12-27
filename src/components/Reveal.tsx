import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

type RevealTag = 'div' | 'section' | 'article' | 'li';
type RevealVariant = 'up' | 'left' | 'right';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: RevealVariant;
  as?: RevealTag;
  repeatBelow?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Reveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
  as = 'div',
  repeatBelow = true,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return prefersReducedMotion() || typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    // Show immediately if already inside or above the initial viewport
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top < window.innerHeight * 0.96) {
      setVisible(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          } else if (repeatBelow && entry.boundingClientRect.top > window.innerHeight) {
            // Reset only when scrolled completely below the viewport so reading upward never flickers
            setVisible(false);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -4% 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [repeatBelow]);

  const style = delayMs > 0 ? ({ '--rl-delay': `${delayMs}ms` } as CSSProperties) : undefined;
  const props = {
    ref: (node: HTMLElement | null) => {
      ref.current = node;
    },
    'data-visible': visible ? 'true' : 'false',
    'data-variant': variant,
    className: `rl-reveal${className ? ` ${className}` : ''}`,
    style,
  };

  if (as === 'section') return <section {...props}>{children}</section>;
  if (as === 'article') return <article {...props}>{children}</article>;
  if (as === 'li') return <li {...props}>{children}</li>;
  return <div {...props}>{children}</div>;
}
