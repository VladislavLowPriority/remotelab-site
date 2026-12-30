import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { CAPABILITIES, SCENARIOS, type CapabilityItem } from '../data/siteData';
import { Reveal } from './Reveal';
import {
  CapAuditOnpremIcon,
  CapControllersIcon,
  CapReverseTunnelIcon,
  CapScheduleRbacIcon,
  CapTicketsIcon,
  CapVideoPtzIcon,
} from './TechIcons';
import './ScenarioArt.css';

interface CapabilitiesAndScenariosProps {
  onJumpToArchitecture: () => void;
}

interface CarouselMetrics {
  step: number;
  maxOffset: number;
  maxIndex: number;
  centerBias: number;
  isMobile: boolean;
}

interface DragState {
  pointerId: number | null;
  pointerType: string;
  startX: number;
  startY: number;
  startTime: number;
  baseOffset: number;
  lastDx: number;
  locked: 'x' | 'y' | null;
}

const CAPABILITY_ART: Record<CapabilityItem['icon'], typeof CapReverseTunnelIcon> = {
  shield: CapReverseTunnelIcon,
  cpu: CapControllersIcon,
  key: CapTicketsIcon,
  video: CapVideoPtzIcon,
  clock: CapScheduleRbacIcon,
  fileCheck: CapAuditOnpremIcon,
};

const INITIAL_METRICS: CarouselMetrics = {
  step: 380,
  maxOffset: 0,
  maxIndex: CAPABILITIES.length - 1,
  centerBias: 0,
  isMobile: false,
};

function getOffsetForIndex(index: number, m: CarouselMetrics): number {
  if (m.maxOffset <= 0 || index <= 0) return 0;
  if (index >= m.maxIndex) return m.maxOffset;

  const raw = index * m.step - (m.isMobile ? m.centerBias : 0);
  return Math.max(0, Math.min(m.maxOffset, raw));
}

/** Подключает элемент к анимации из ScenarioArt.css */
const anim = (name: string, style?: CSSProperties) => ({ '--sa': name, ...style }) as CSSProperties;

/** Три разные сцены; движутся при наведении или при появлении на маленьком экране */
function ScenarioGeometry({ idx }: { idx: number }) {
  const svg = 'w-full h-[7.5rem] block overflow-visible';
  const move = 'transition-transform ease-out motion-reduce:transition-none';

  // 01: расписание, в своём слоте идёт занятие
  if (idx === 0) {
    const partner = ['0-1', '3-0', '4-2'];
    const busy = ['1-0', '1-2', '3-1'];
    return (
      <svg viewBox="0 0 320 120" className={svg} fill="none" aria-hidden="true">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт'].map((day, d) => (
          <g key={day}>
            <text x={36 + d * 62} y="11" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-4)">
              {day}
            </text>
            {[0, 1, 2].map((r) => {
              const id = `${d}-${r}`;
              return (
                <rect
                  key={id}
                  x={8 + d * 62}
                  y={20 + r * 32}
                  width="56"
                  height="26"
                  rx="4"
                  fill={partner.includes(id) ? 'var(--accent-soft)' : busy.includes(id) ? 'var(--panel-2)' : 'none'}
                  stroke="var(--line-2)"
                  strokeOpacity={partner.includes(id) || busy.includes(id) ? 0 : 0.6}
                />
              );
            })}
          </g>
        ))}
        <rect x="132" y="52" width="56" height="26" rx="4" fill="var(--accent)" />
        <text x="160" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">10:00</text>
        <rect
          x="138" y="71" width="44" height="3" fill="#ffffff"
          className={`${move} duration-[1600ms] scale-x-[0.25] group-hover:scale-x-100 group-data-[play=true]/art:scale-x-100 group-data-[play=true]/art:delay-300`}
          style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
        />
      </svg>
    );
  }

  // 02: оператор приближает картинку кнопкой «+» и поворачивает камеру вверх
  if (idx === 1) {
    const controllerA = (
      <>
        <path d="M80 38 H190 L198 46 V92 H88 L80 84 Z" />
        <path d="M96 30 V38 M114 30 V38 M132 30 V38 M150 30 V38 M168 30 V38 M96 92 V100 M114 92 V100 M132 92 V100 M150 92 V100 M168 92 V100" />
        <path d="M94 52 h9 v9 h-9 Z M110 52 h9 v9 h-9 Z" fill="#ffffff" stroke="none" />
        <rect x="94" y="70" width="44" height="8" strokeOpacity="0.5" />
        <path d="M150 66 H158 L163 56 L171 76 L176 66 H184" />
      </>
    );
    const controllerB = (
      <>
        <path d="M84 36 H186 L194 44 V94 H92 L84 86 Z" />
        <path d="M102 28 V36 M126 28 V36 M150 28 V36 M174 28 V36 M102 94 V102 M126 94 V102 M150 94 V102 M174 94 V102" />
        <circle cx="114" cy="65" r="14" />
        <path d="M114 65 L122 57" />
        <path d="M142 52 h8 v8 h-8 Z M156 52 h8 v8 h-8 Z M170 52 h8 v8 h-8 Z" fill="#ffffff" stroke="none" />
        <path d="M142 72 H180 M142 80 H166" strokeOpacity="0.5" />
      </>
    );
    // Кнопка пульта и её «нажатое» состояние поверх
    const key = (x: number, y: number, glyph: string, name: string) => (
      <g>
        <circle cx={x} cy={y} r="9" stroke="rgba(255, 255, 255, 0.4)" />
        <path d={glyph} />
        <g className="sa" style={anim(name)} opacity="0">
          <circle cx={x} cy={y} r="8" fill="#ffffff" stroke="none" />
          <path d={glyph} stroke="var(--accent)" />
        </g>
      </g>
    );

    return (
      <svg viewBox="0 0 320 120" className={svg} fill="none" stroke="#ffffff" strokeWidth="1.75" aria-hidden="true">
        <clipPath id="sa-feed">
          <rect x="24" y="2" width="272" height="116" rx="8" />
        </clipPath>
        <rect x="24" y="2" width="272" height="116" rx="8" fill="rgba(255, 255, 255, 0.1)" stroke="rgba(255, 255, 255, 0.4)" />
        <g clipPath="url(#sa-feed)">
          <g className="sa" style={anim('sa-zoom', { transformOrigin: '138px 64px' })}>
            <g className="sa" style={anim('sa-pan')}>
              {controllerA}
              <g transform="translate(0 -120)">{controllerB}</g>
              <g transform="translate(0 -240)">{controllerA}</g>
            </g>
          </g>
        </g>
        <circle className="sa-blink" cx="40" cy="18" r="4" fill="#ffffff" stroke="none" />
        <text x="50" y="22" fontSize="11" fontWeight="700" fill="#ffffff" stroke="none">LIVE</text>

        {key(248, 30, 'M244 30 H252', 'sa-minus')}
        {key(272, 30, 'M268 30 H276 M272 26 V34', 'sa-plus')}

        <circle cx="260" cy="78" r="23" stroke="rgba(255, 255, 255, 0.4)" />
        <path d="M255 66 L260 62 L265 66 M255 90 L260 94 L265 90 M248 73 L244 78 L248 83 M272 73 L276 78 L272 83" />
        <g className="sa" style={anim('sa-up')} opacity="0">
          <circle cx="260" cy="65" r="8" fill="#ffffff" stroke="none" />
          <path d="M255 67 L260 63 L265 67" stroke="var(--accent)" />
        </g>
      </svg>
    );
  }

  // 03: пропуск: время тает, билет рвётся по перфорации и склеивается заново
  const zig = 'L218 29 L226 40 L218 51 L226 62 L218 73 L226 84 L219 93 L222 102';
  const seam = `M222 18 ${zig}`;
  const rightEdge = 'M222 18 A8 8 0 0 0 230 10 H294 L304 20 V110 H230 A8 8 0 0 0 222 102';
  const hinge = { transformOrigin: '222px 110px' };
  const perforation = (
    <path d={seam} stroke="var(--line-2)" strokeWidth="1.5" opacity="0" className="sa sa-fast" style={anim('sa-jag')} />
  );

  return (
    <svg viewBox="0 0 320 120" className={svg} fill="none" aria-hidden="true">
      <g className="sa sa-fast" style={anim('sa-tear-left', hinge)}>
        <path d={`M16 10 H214 A8 8 0 0 0 222 18 ${zig} A8 8 0 0 0 214 110 H16 Z`} fill="var(--panel-2)" />
        <path d="M222 102 A8 8 0 0 0 214 110 H16 V10 H214 A8 8 0 0 0 222 18" stroke="var(--line-2)" strokeWidth="1.5" />
        {perforation}
        <text x="34" y="35" fontSize="11" fill="var(--ink-4)">Гостевой пропуск</text>
        <text x="34" y="59" fontSize="16" fontWeight="800" fill="var(--ink)">Одно устройство</text>
        <rect x="34" y="73" width="170" height="6" rx="3" fill="var(--accent-soft)" />
        <g className="sa sa-fast" style={anim('sa-drain', { transformBox: 'fill-box', transformOrigin: 'left', animationTimingFunction: 'linear' })}>
          <rect x="34" y="73" width="170" height="6" rx="3" fill="var(--accent)" className="sa sa-fast" style={anim('sa-heat')} />
        </g>
        <text x="34" y="98" fontSize="11" fill="var(--ink-4)" className="sa sa-fast" style={anim('sa-open')}>остальная сеть не видна</text>
        <text x="34" y="98" fontSize="11" fontWeight="700" fill="var(--bad)" opacity="0" className="sa sa-fast" style={anim('sa-closed')}>доступ закрыт</text>
      </g>
      <g className="sa sa-fast" style={anim('sa-tear-right', hinge)}>
        <path d={`${rightEdge} L219 93 L226 84 L218 73 L226 62 L218 51 L226 40 L218 29 Z`} fill="var(--panel-2)" />
        <path d={rightEdge} stroke="var(--line-2)" strokeWidth="1.5" />
        {perforation}
        <text x="263" y="50" textAnchor="middle" fontSize="11" fill="var(--ink-4)">до</text>
        <text x="263" y="75" textAnchor="middle" fontSize="21" fontWeight="800" fill="var(--accent)" className="sa sa-fast" style={anim('sa-heat')}>18:00</text>
      </g>
      <line
        x1="222" y1="18" x2="222" y2="102"
        stroke="var(--line-2)" strokeWidth="1.5" strokeDasharray="4 4"
        className="sa sa-fast" style={anim('sa-straight')}
      />
      <path d="M222 18 V102" stroke="var(--accent)" strokeWidth="3" opacity="0" className="sa sa-fast" style={anim('sa-glue')} />
    </svg>
  );
}

/**
 * Наведение (или появление в кадре на маленьком экране) запускает сцену.
 * Начатый цикл всегда доигрывает до конца: остановка происходит только на стыке
 * циклов, где картинка совпадает с исходной, поэтому рывка нет.
 */
function ScenarioArt({ idx }: { idx: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const hovered = useRef(false);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const auto = window.matchMedia('(max-width: 1023px), (hover: none)');
    // Первой карточке хватает плавных переходов по group-hover
    const card = idx === 0 ? null : el.closest('article');
    let seen = false;

    const enter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      hovered.current = true;
      setPlay(true);
    };
    const leave = () => {
      hovered.current = false;
    };
    card?.addEventListener('pointerenter', enter);
    card?.addEventListener('pointerleave', leave);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          seen = false;
          setPlay(false);
        } else if (entry.intersectionRatio >= 0.7 && !seen && auto.matches) {
          seen = true;
          setPlay(true);
        }
      },
      { threshold: [0, 0.7] },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      card?.removeEventListener('pointerenter', enter);
      card?.removeEventListener('pointerleave', leave);
    };
  }, [idx]);

  return (
    <div
      ref={ref}
      data-play={play}
      onAnimationIteration={(e) => {
        // Мигающая точка LIVE живёт своей жизнью и цикл сцены не завершает
        if (e.animationName !== 'sa-blink' && !hovered.current) setPlay(false);
      }}
      className="group/art mt-auto pt-3 -mx-2 md:mt-0 md:pt-0 md:mx-0 md:w-[19rem] md:shrink-0 lg:mt-auto lg:pt-3 lg:-mx-2 lg:w-auto"
    >
      <ScenarioGeometry idx={idx} />
    </div>
  );
}

export function CapabilitiesAndScenarios({
  onJumpToArchitecture,
}: CapabilitiesAndScenariosProps) {
  // --- Карусель возможностей ---
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [metrics, setMetrics] = useState<CarouselMetrics>(INITIAL_METRICS);

  const dragRef = useRef<DragState>({
    pointerId: null,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    startTime: 0,
    baseOffset: 0,
    lastDx: 0,
    locked: null,
  });

  const measureCarousel = useCallback(() => {
    const anchor = anchorRef.current;
    const track = trackRef.current;
    if (!anchor || !track) return;

    const firstSlide = track.firstElementChild as HTMLElement | null;
    if (!firstSlide) return;

    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;
    const cardWidth = firstSlide.getBoundingClientRect().width;
    const step = cardWidth + gap;
    const anchorWidth = anchor.clientWidth;
    const maxOffset = Math.max(0, track.scrollWidth - anchorWidth);
    const isMobile = window.innerWidth < 640;
    const centerBias = isMobile ? Math.max(0, (anchorWidth - cardWidth) / 2) : 0;

    const maxIndex = isMobile
      ? CAPABILITIES.length - 1
      : Math.min(CAPABILITIES.length - 1, Math.max(0, Math.ceil((maxOffset - 4) / step)));

    setMetrics({
      step,
      maxOffset,
      maxIndex,
      centerBias,
      isMobile,
    });

    setActiveIndex((prev) => Math.min(prev, maxIndex));
  }, []);

  useEffect(() => {
    measureCarousel();

    const anchor = anchorRef.current;
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureCarousel) : null;
    if (anchor && observer) {
      observer.observe(anchor);
    }

    window.addEventListener('resize', measureCarousel, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureCarousel);
    };
  }, [measureCarousel]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || isDragging) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const targetOffset = getOffsetForIndex(activeIndex, metrics);

    track.style.transition = reducedMotion
      ? 'none'
      : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)';
    track.style.transform = `translate3d(${-targetOffset}px, 0, 0)`;
  }, [activeIndex, metrics, isDragging]);

  const handlePrev = () => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => Math.min(metrics.maxIndex, prev + 1));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragRef.current = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      baseOffset: getOffsetForIndex(activeIndex, metrics),
      lastDx: 0,
      locked: null,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (drag.locked === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;

      if (drag.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
        drag.locked = 'y';
        return;
      }

      drag.locked = 'x';
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Игнорируем, если захват недоступен
      }

      if (trackRef.current) {
        trackRef.current.style.transition = 'none';
      }
    }

    if (drag.locked !== 'x') return;

    drag.lastDx = dx;

    let nextOffset = drag.baseOffset - dx;
    if (nextOffset < 0) {
      nextOffset *= 0.25;
    } else if (nextOffset > metrics.maxOffset) {
      nextOffset = metrics.maxOffset + (nextOffset - metrics.maxOffset) * 0.25;
    }

    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${-nextOffset}px, 0, 0)`;
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const wasDragging = drag.locked === 'x';
    const dx = drag.lastDx;
    const dt = performance.now() - drag.startTime;
    const baseOffset = drag.baseOffset;

    dragRef.current.pointerId = null;
    dragRef.current.locked = null;

    if (!wasDragging) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Игнорируем
    }

    let nextIndex = activeIndex;
    const isQuickFlick = Math.abs(dx) > 36 && dt < 280;
    const isFarDrag = Math.abs(dx) > metrics.step * 0.18;

    if (isQuickFlick) {
      nextIndex = activeIndex + (dx < 0 ? 1 : -1);
    } else if (isFarDrag) {
      const targetOffset = baseOffset - dx;
      let closestIdx = activeIndex;
      let minDist = Infinity;

      for (let i = 0; i <= metrics.maxIndex; i += 1) {
        const dist = Math.abs(getOffsetForIndex(i, metrics) - targetOffset);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = i;
        }
      }

      nextIndex = closestIdx === activeIndex ? activeIndex + (dx < 0 ? 1 : -1) : closestIdx;
    }

    nextIndex = Math.max(0, Math.min(metrics.maxIndex, nextIndex));
    setActiveIndex(nextIndex);
    setIsDragging(false);
  };

  // --- Разъезд карточек в секции «Сценарии применения» ---
  const scenariosGridRef = useRef<HTMLDivElement | null>(null);
  const [scenariosSpread, setScenariosSpread] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    );
  });

  useEffect(() => {
    const el = scenariosGridRef.current;
    if (
      !el ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setScenariosSpread(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setScenariosSpread(entry.isIntersecting);
        }
      },
      {
        threshold: 0,
        rootMargin: '-24% 0px -18% 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canPrev = activeIndex > 0;
  const canNext = activeIndex < metrics.maxIndex;

  return (
    <>
      {/* Блок возможностей: одна горизонтальная полоса со стрелками и drag/swipe */}
      <section className="py-12 sm:py-16" aria-labelledby="capabilities-heading">
        <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2
              id="capabilities-heading"
              className="max-w-2xl font-display font-extrabold tracking-[-0.025em] text-balance"
              style={{
                color: 'var(--ink)',
                fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
                lineHeight: 1.14,
              }}
            >
              Безопасный доступ к оборудованию без смены процессов
            </h2>

            <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 shrink-0">
              <button
                type="button"
                onClick={onJumpToArchitecture}
                className="group inline-flex items-center gap-2.5 py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                <span className="border-b border-transparent group-hover:border-current transition-colors">
                  Как это работает
                </span>
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform group-hover:translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>

              <div
                className="inline-flex items-center gap-2"
                aria-label="Управление слайдером возможностей"
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={!canPrev}
                  aria-label="Предыдущая карточка"
                  className="rl-carousel-btn inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all"
                  style={{
                    backgroundColor: 'var(--panel)',
                    borderColor: canPrev ? 'var(--line-2)' : 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canNext}
                  aria-label="Следующая карточка"
                  className="rl-carousel-btn inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all"
                  style={{
                    backgroundColor: 'var(--panel)',
                    borderColor: canNext ? 'var(--line-2)' : 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-9">
          <div
            className={`rl-carousel-viewport w-full overflow-hidden py-2 -my-2 ${
              isDragging ? 'is-dragging' : ''
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onDragStart={(e) => e.preventDefault()}
          >
            <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8">
              <div ref={anchorRef} className="relative">
                <div
                  ref={trackRef}
                  className="flex gap-4 sm:gap-5 items-stretch will-change-transform"
                >
                  {CAPABILITIES.map((item) => {
                    const Art = CAPABILITY_ART[item.icon];
                    return (
                      <div
                        key={item.id}
                        className="shrink-0 w-[82vw] sm:w-[21rem] lg:w-[22.5rem]"
                      >
                        <article
                          className="rl-card-lift h-full rounded-lg flex flex-col p-6 border"
                          style={{
                            backgroundColor: 'var(--panel)',
                            borderColor: 'var(--line)',
                          }}
                        >
                          <div className="mb-4">
                            <Art className="w-11 h-11" />
                          </div>
                          <h3
                            className="font-display text-lg font-bold leading-snug"
                            style={{ color: 'var(--ink)' }}
                          >
                            {item.title}
                          </h3>
                          <p
                            className="mt-2.5 text-sm sm:text-[0.9375rem] leading-relaxed"
                            style={{ color: 'var(--ink-2)' }}
                          >
                            {item.description}
                          </p>
                        </article>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Индикатор шагов на мобильных экранах */}
          <div
            className="mt-5 flex sm:hidden items-center justify-center gap-1.5"
            aria-hidden="true"
          >
            {CAPABILITIES.map((item, idx) => (
              <span
                key={item.id}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: idx === activeIndex ? '1.25rem' : '0.375rem',
                  backgroundColor: idx === activeIndex ? 'var(--accent)' : 'var(--line-2)',
                }}
              />
            ))}
          </div>
        </Reveal>
      </section>

      {/* Сценарии применения: контрастный скошенный архитектурный блок */}
      <section className="py-6 sm:py-10" aria-labelledby="scenarios-heading">
        <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div
              className="chamfer-section p-[1px]"
              style={{ backgroundColor: 'var(--line-2)' }}
            >
              <div
                className="chamfer-section relative overflow-hidden p-7 sm:p-10 lg:p-12"
                style={{
                  backgroundColor: 'var(--bg-sunken)',
                }}
              >
                <h2
                  id="scenarios-heading"
                  className="font-display font-extrabold tracking-[-0.025em]"
                  style={{
                    color: 'var(--ink-5)',
                    fontSize: 'clamp(1.75rem, 2.8vw, 2.25rem)',
                    lineHeight: 1.14,
                  }}
                >
                  Сценарии применения
                </h2>

                <div
                  ref={scenariosGridRef}
                  data-spread={scenariosSpread ? 'true' : 'false'}
                  className="rl-scenarios-spread mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5"
                >
                  {SCENARIOS.map((scenario, idx) => {
                    const isAccent = idx === 1;

                    return (
                      <div
                        key={scenario.id}
                        data-slot={idx}
                        className="rl-scenario-slot h-full"
                      >
                        <article
                          className="group rl-card-lift h-full rounded-xl p-6 border flex flex-col md:flex-row md:items-center md:gap-8 lg:flex-col lg:items-stretch lg:gap-0 overflow-hidden"
                          style={{
                            backgroundColor: isAccent ? 'var(--accent)' : 'var(--panel)',
                            borderColor: isAccent ? 'rgba(255, 255, 255, 0.16)' : 'var(--line)',
                          }}
                        >
                          <div className="min-w-0 md:flex-1">
                          <div className="flex items-baseline justify-between md:justify-start lg:justify-between gap-3">
                            <p
                              className="text-xs font-medium"
                              style={{
                                color: isAccent ? 'rgba(255, 255, 255, 0.78)' : 'var(--accent)',
                              }}
                            >
                              {scenario.audience}
                            </p>
                            <span
                              className="font-mono-tech text-xs shrink-0"
                              style={{
                                color: isAccent ? 'rgba(255, 255, 255, 0.5)' : 'var(--ink-4)',
                              }}
                            >
                              0{idx + 1}
                            </span>
                          </div>

                          <h3
                            className="mt-2 font-display text-base sm:text-[1.0625rem] font-bold leading-snug"
                            style={{
                              color: isAccent ? '#ffffff' : 'var(--ink)',
                            }}
                          >
                            {scenario.title}
                          </h3>

                          <p
                            className="mt-2.5 text-sm leading-relaxed"
                            style={{
                              color: isAccent ? 'rgba(255, 255, 255, 0.86)' : 'var(--ink-2)',
                            }}
                          >
                            {scenario.description}
                          </p>

                          </div>

                          <ScenarioArt idx={idx} />
                        </article>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}