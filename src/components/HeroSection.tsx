import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_PILLARS } from '../data/siteData';
import {
  HeroNatIllustration,
  HeroToolsIllustration,
  HeroVideoAuditIllustration,
} from './TechIcons';

interface HeroSectionProps {
  onRequestDemo: () => void;
}

const PILLAR_ART = {
  network: HeroNatIllustration,
  layers: HeroToolsIllustration,
  eye: HeroVideoAuditIllustration,
};

/**
 * Кастомная отрисовка слова RemoteLab:
 * прописные R и L повторяют рубленую геометрию фирменного знака RL,
 * строчные собраны в чистом геометрическом гротеске Manrope.
 */
function RemoteLabWordmark() {
  return (
    <h1
      aria-label="RemoteLab"
      className="font-display font-extrabold tracking-[-0.035em] inline-flex items-baseline justify-center select-none"
      style={{
        fontSize: 'clamp(2.85rem, 5.6vw, 4.5rem)',
        lineHeight: 1.04,
        color: 'var(--ink)',
      }}
    >
      {/* Левая часть: Remote (принимает мягкую отдачу при стыковке) */}
      <span className="rl-remote-recoil inline-flex items-baseline">
        {/* Фирменная рубленая R */}
        <svg
          aria-hidden="true"
          viewBox="0 0 56 48"
          className="inline-block shrink-0"
          style={{
            height: '0.73em',
            width: 'auto',
            marginRight: '0.015em',
          }}
          fill="currentColor"
        >
          <path d="M0 0 H34 C44.5 0 50.5 6 50.5 14.5 C50.5 21.8 45.8 26.8 38.2 28.4 L55 48 H39.6 L21.5 27.6 V19.6 H33.4 C37.2 19.6 39.4 17.6 39.4 14.6 C39.4 11.6 37.2 9.8 33.4 9.8 H9.8 Z" />
          <path d="M0 24.5 L11.5 14.5 V48 H0 Z" />
        </svg>

        <span>emote</span>
      </span>

      {/* Правая часть: Lab (прилетает справа, слегка отскакивает и фиксируется) */}
      <span className="rl-lab-dock inline-flex items-baseline">
        {/* Фирменная рубленая L в акцентном кобальте */}
        <svg
          aria-hidden="true"
          viewBox="0 0 42 48"
          className="inline-block shrink-0"
          style={{
            height: '0.73em',
            width: 'auto',
            marginLeft: '0.04em',
            marginRight: '-0.02em',
            color: 'var(--accent)',
          }}
          fill="currentColor"
        >
          <path d="M0 0 L11.5 11.5 V37.2 H31.5 L42 48 H0 Z" />
        </svg>

        <span style={{ color: 'var(--accent)' }}>ab</span>
      </span>
    </h1>
  );
}

export function HeroSection({ onRequestDemo }: HeroSectionProps) {
  return (
    <section
      className="relative border-b overflow-x-clip"
      style={{
        backgroundColor: 'var(--panel)',
        borderColor: 'var(--line-2)',
      }}
    >
      <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-11 sm:pb-14">
        {/* Центральная подача продукта */}
        <div className="mx-auto max-w-3xl text-center">
          <p
            className="rl-enter mb-4 text-xs sm:text-sm font-medium tracking-wide"
            style={{ color: 'var(--ink-3)', '--rl-delay': '0ms' } as CSSProperties}
          >
            Zero-Trust PAM для промышленного и инженерного оборудования
          </p>

          <RemoteLabWordmark />

          <p
            className="rl-enter mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-balance"
            style={{ color: 'var(--ink-2)', '--rl-delay': '120ms' } as CSSProperties}
          >
            Защищённый удалённый доступ к контроллерам, веб-панелям, видеокамерам и внутренним
            TCP/SSH-сервисам. Временные билеты, исходящие обратные туннели без белого IP и полный
            аудит действий.
          </p>

          <div
            className="rl-enter mt-8 flex items-center justify-center"
            style={{ '--rl-delay': '180ms' } as CSSProperties}
          >
            <button
              type="button"
              onClick={onRequestDemo}
              className="group chamfer-btn inline-flex items-center gap-2 px-8 py-3.5 text-sm sm:text-[0.9375rem] font-semibold transition-colors whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-strong)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              Запросить демо
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Три открытые опоры без лишних рамок и серой коробки */}
        <ul
          className="mt-12 sm:mt-14 pt-9 border-t grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10"
          style={{ borderColor: 'var(--line)' }}
        >
          {HERO_PILLARS.map((pillar, idx) => {
            const Art = PILLAR_ART[pillar.icon];
            return (
              <li
                key={pillar.id}
                className="rl-enter group flex flex-col items-center text-center px-2"
                style={{ '--rl-delay': `${240 + idx * 70}ms` } as CSSProperties}
              >
                <Art className="w-11 h-11 mb-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
                <h2
                  className="font-display text-[0.9375rem] font-bold leading-snug"
                  style={{ color: 'var(--ink)' }}
                >
                  {pillar.title}
                </h2>
                <p
                  className="mt-1.5 max-w-[17.5rem] text-sm leading-snug"
                  style={{ color: 'var(--ink-3)' }}
                >
                  {pillar.text}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
