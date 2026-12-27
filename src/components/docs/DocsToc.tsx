import { useEffect, useState } from 'react';
import type { DocSection } from '../../data/docsTypes';

interface DocsTocProps {
  pageId: string;
  sections: DocSection[];
  onJump: (sectionId: string) => void;
}

export function DocsToc({ pageId, sections, onJump }: DocsTocProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    setActiveSectionId(sections[0]?.id ?? '');
    if (sections.length === 0) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-88px 0px -65% 0px',
        threshold: [0, 1],
      },
    );

    for (const el of elements) observer.observe(el);

    const onScroll = () => {
      const scrolledBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (scrolledBottom && sections.length > 0) {
        setActiveSectionId(sections[sections.length - 1].id);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [pageId, sections]);

  if (sections.length === 0) return null;

  return (
    <nav aria-label="На этой странице" className="mt-7">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--ink-4)' }}>
        На этой странице
      </p>
      <ul className="space-y-1 border-l" style={{ borderColor: 'var(--line)' }}>
        {sections.map((section) => {
          const isActive = section.id === activeSectionId;
          const isSub = section.level === 3;
          return (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => {
                  setActiveSectionId(section.id);
                  onJump(section.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`-ml-px w-full text-left border-l-2 py-1 text-[0.8125rem] leading-snug transition-colors cursor-pointer ${
                  isSub ? 'pl-6' : 'pl-3.5'
                }`}
                style={{
                  borderColor: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--ink-2)',
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {section.title}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
