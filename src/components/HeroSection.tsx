import { useRef, type CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_PILLARS } from '../data/siteData';
import {
  HeroNatIllustration,
  HeroToolsIllustration,
  HeroVideoAuditIllustration,
} from './TechIcons';
import { HeroSignals } from './HeroSignals';

interface HeroSectionProps {
  onRequestDemo: () => void;
}

const PILLAR_ART = {
  network: HeroNatIllustration,
  layers: HeroToolsIllustration,
  eye: HeroVideoAuditIllustration,
};

/**
 * Собственный векторный логотип RemoteLab (0 КБ внешних шрифтов):
 * основа K + буква «a» из H + буква «b» (B4) + откол фрагмента у цельной «o» (O1) в момент стыковки.
 */
function RemoteLabWordmark() {
  return (
    <h1
      aria-label="RemoteLab"
      className="inline-flex items-end justify-center select-none"
      style={{
        fontSize: 'clamp(1.95rem, 4.3vw, 3.35rem)',
        lineHeight: 0,
      }}
    >
      {/* Левая часть: Remote (принимает мягкую отдачу при стыковке) */}
      <span className="rl-remote-recoil inline-flex items-end">
        <svg
          aria-hidden="true"
          viewBox="0 0 267 48"
          className="block shrink-0 overflow-visible"
          style={{
            height: '1em',
            width: 'auto',
            color: 'var(--ink-1)',
          }}
          fill="currentColor"
        >
          {/* R */}
          <path d="M0 0 H34 C44.5 0 50.5 6 50.5 14.5 C50.5 21.8 45.8 26.8 38.2 28.4 L55 48 H39.6 L21.5 27.6 V19.6 H33.4 C37.2 19.6 39.4 17.6 39.4 14.6 C39.4 11.6 37.2 9.8 33.4 9.8 H9.8 Z" />
          <path d="M0 24.5 L11.5 14.5 V48 H0 Z" />

          {/* e */}
          <g transform="translate(56,0)">
            <path d="M 0 23 Q 0 13 11 13 H 22 Q 33 13 33 23 V 32 H 13.6 L 17.6 25.6 H 24 V 23.2 Q 24 20.2 20 20.2 H 13 Q 9 20.2 9 23.2 V 36.2 Q 9 40.6 13.6 40.6 H 32.8 L 28 48 H 11 Q 0 48 0 38 Z" />
          </g>

          {/* m */}
          <g transform="translate(97,0)">
            <path d="M 0 13 H 8.8 V 16.8 Q 11.2 13 17 13 H 21 Q 26.8 13 28.6 17.5 Q 31.2 13 37.5 13 H 41.5 Q 52 13 52 22.8 V 48 H 43 V 23.6 Q 43 20.4 39.2 20.4 H 35.6 Q 30.6 20.4 30.6 25 V 48 H 21.6 V 23.6 Q 21.6 20.4 17.8 20.4 H 14.2 Q 9 20.4 9 25 V 48 H 0 Z" />
          </g>

          {/* o (O1): цельная до удара -> внешний скол 45° и отлетающий осколок */}
          <g transform="translate(157,0)">
            <path
              className="rl-o-solid"
              fillRule="evenodd"
              d="M 0 23 Q 0 13 11 13 H 22 Q 33 13 33 23 V 38 Q 33 48 22 48 H 11 Q 0 48 0 38 Z M 9 23.6 V 37.4 Q 9 40.6 13 40.6 H 20 Q 24 40.6 24 37.4 V 23.6 Q 24 20.4 20 20.4 H 13 Q 9 20.4 9 23.6 Z"
            />
            <path
              className="rl-o-base"
              fillRule="evenodd"
              d="M 12.5 13 H 22 Q 33 13 33 23 V 38 Q 33 48 22 48 H 11 Q 0 48 0 38 V 25.5 Z M 9.8 23.8 V 37.4 Q 9.8 40.6 13.4 40.6 H 20 Q 24 40.6 24 37.4 V 23.6 Q 24 20.4 20 20.4 H 13.4 Q 9.8 20.4 9.8 23.8 Z"
            />
            <path className="rl-o-shard" d="M 0 25.5 V 23 Q 0 13 11 13 H 12.5 Z" />
          </g>

          {/* t */}
          <g transform="translate(197,0)">
            <path d="M 6.5 3.5 L 15.5 9.8 V 13 H 26.5 V 20.5 H 15.5 V 34.8 C 15.5 38.7 17.4 40.4 21.3 40.4 H 26.8 V 48 H 18.8 C 10.2 48 6.5 43.8 6.5 35.5 V 20.5 H 0 V 13 H 6.5 Z" />
          </g>

          {/* e */}
          <g transform="translate(230,0)">
            <path d="M 0 23 Q 0 13 11 13 H 22 Q 33 13 33 23 V 32 H 13.6 L 17.6 25.6 H 24 V 23.2 Q 24 20.2 20 20.2 H 13 Q 9 20.2 9 23.2 V 36.2 Q 9 40.6 13.6 40.6 H 32.8 L 28 48 H 11 Q 0 48 0 38 Z" />
          </g>
        </svg>
      </span>

      {/* Правая часть: Lab (прилетает справа, слегка отскакивает и фиксируется) */}
      <span
        className="rl-lab-dock inline-flex items-end"
        style={{ marginLeft: '0.16em' }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 117 48"
          className="block shrink-0 overflow-visible"
          style={{
            height: '1em',
            width: 'auto',
            color: 'var(--accent)',
          }}
          fill="currentColor"
        >
          {/* L */}
          <path d="M0 0 L11.5 11.5 V37.2 H31.5 L42 48 H0 Z" />

          {/* a (из H) */}
          <g transform="translate(40,0)">
            <path
              fillRule="evenodd"
              d="M 3.2 19.4 L 9.4 13 H 22 Q 32.5 13 32.5 22.8 V 48 H 23.8 V 44 Q 21.2 48 15 48 H 9.5 Q 0 48 0 39 V 34.5 Q 0 26.2 10.5 26.2 H 23.6 V 23.2 Q 23.6 20.2 19.6 20.2 H 7.6 Z M 9 35.4 V 38 Q 9 40.8 12.6 40.8 H 18.8 Q 23.6 40.8 23.6 36.2 V 32.4 H 12.6 Q 9 32.4 9 35.4 Z"
            />
          </g>

          {/* b (B4 · открытый верх дуги) */}
          <g transform="translate(81,0)">
            <path d="M 0 0 L 9 7.8 V 40.6 H 20 Q 24 40.6 24 37.4 V 23.6 Q 24 20.4 20 20.4 H 12.8 L 16.6 13 H 22 Q 33 13 33 23 V 38 Q 33 48 22 48 H 11 Q 0 48 0 38 Z" />
          </g>
        </svg>
      </span>
    </h1>
  );
}

export function HeroSection({ onRequestDemo }: HeroSectionProps) {
  const ctaRef = useRef<HTMLDivElement>(null);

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
        <div className="relative isolate">
        <HeroSignals anchorRef={ctaRef} />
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
            TCP/SSH-сервисам. Временные билеты, исходящие обратные туннели без белого IP и
            аудит действий.
          </p>

          <div ref={ctaRef} className="mt-8 flex justify-center">
            <div className="rl-enter" style={{ '--rl-delay': '180ms' } as CSSProperties}>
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