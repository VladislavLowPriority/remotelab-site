import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Camera, Contractor, Engineer, Panel, Plc, Student } from './HeroScenes';
import { HeroDots, type Leg } from './HeroDots';

// access: номера устройств из DEVICES, открытых этому человеку
const PEOPLE = [
  { label: 'Инженер АСУ ТП', Art: Engineer, access: [0, 1] },
  { label: 'Подрядчик', Art: Contractor, access: [0] },
  { label: 'Студент', Art: Student, access: [1, 2] },
];
const DEVICES = [
  { label: 'Контроллер', Art: Plc },
  { label: 'Камера PTZ', Art: Camera },
  { label: 'Веб-панель', Art: Panel },
];
const STEP = 6.5; // шаг между сценами, rem

/** Плавный переход к блоку «Сценарии применения» */
function goToScenarios() {
  const heading = [...document.querySelectorAll('h2')].find((h) =>
    h.textContent?.includes('Сценарии применения'),
  );
  const target = document.getElementById('scenarios') ?? heading?.closest('section') ?? heading;
  if (!target) return;
  target.style.scrollMarginTop = '5rem'; // чтобы шапка не закрывала заголовок
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}

interface Props {
  /** Неанимированная обёртка кнопки демо */
  anchorRef: { current: HTMLDivElement | null };
}

export function HeroSignals({ anchorRef }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, hubY: 0, rem: 16, btn: 0 });
  const [active, setActive] = useState<{ side: 'left' | 'right'; i: number } | null>(null);

  // useEffect, а не useLayoutEffect: к этому моменту ref кнопки уже привязан
  useEffect(() => {
    const root = rootRef.current;
    const anchor = anchorRef.current;
    if (!root || !anchor) return;

    const measure = () =>
      setBox({
        w: root.offsetWidth,
        hubY: anchor.offsetTop + anchor.offsetHeight / 2,
        btn: anchor.querySelector('button')?.offsetWidth ?? 0,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
      });

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [anchorRef]);

  const { w, hubY, rem, btn } = box;
  const cx = w / 2;
  const visible = cx - 21 * rem >= 11.5 * rem; // есть место рядом с текстом
  const edge = cx - Math.min(cx, 37 * rem);

  // Пары «человек — устройство», связанные с тем, на что навели
  const pairs = PEOPLE.flatMap((p, pi) => p.access.map((di) => [pi, di])).filter(
    ([pi, di]) => active && (active.side === 'left' ? pi === active.i : di === active.i),
  );
  const peopleOn = new Set(pairs.map(([pi]) => pi));
  const devicesOn = new Set(pairs.map(([, di]) => di));

  // дуга: средняя сцена дальше от центра, крайние ближе
  const offset = (i: number) => edge + (i === 1 ? 0 : 1.75 * rem);

  // Дорожка от сцены до кнопки: сначала спуск у края, потом прямо, не задевая текст
  const leg = (i: number, out: boolean): Leg => {
    const x0 = offset(i) + 7.75 * rem;
    const y0 = hubY - (2 - i) * STEP * rem;
    const x1 = cx - btn / 2 - 6;
    const X = (x: number) => (out ? w - x : x);
    const points: Leg['points'] = [
      [X(x0), y0],
      [X(x0 + (x1 - x0) * 0.3), y0],
      [X(x0 + (x1 - x0) * 0.05), hubY],
      [X(x1), hubY],
    ];
    // к устройствам сигнал идёт от кнопки
    if (out) points.reverse();
    return { points, out };
  };
  const legs = visible
    ? [...[...peopleOn].map((i) => leg(i, false)), ...[...devicesOn].map((i) => leg(i, true))]
    : [];

  const scene = (i: number, side: 'left' | 'right', on: boolean): CSSProperties => ({
    [side]: offset(i),
    top: hubY - (2 - i) * STEP * rem - 2.25 * rem,
    color: on ? 'var(--accent)' : 'var(--ink-2)',
  });

  const sceneClass =
    'pointer-events-auto absolute flex w-32 flex-col items-center transition-colors duration-500';
  const hover = (side: 'left' | 'right', i: number) => ({
    onPointerEnter: () => setActive({ side, i }),
    onPointerLeave: () => setActive(null),
  });

  return (
    <>
      <div ref={rootRef} aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <HeroDots legs={legs} />
      </div>

      {visible && (
        <div
          className="rl-enter absolute inset-0 z-10 pointer-events-none select-none"
          style={{ '--rl-delay': '150ms' } as CSSProperties}
        >
          {PEOPLE.map(({ label, Art }, i) => (
            <button
              key={label}
              type="button"
              aria-label={`${label}: перейти к сценариям применения`}
              title="Сценарии применения"
              className={`${sceneClass} cursor-pointer`}
              style={scene(i, 'left', peopleOn.has(i))}
              onClick={goToScenarios}
              onFocus={() => setActive({ side: 'left', i })}
              onBlur={() => setActive(null)}
              {...hover('left', i)}
            >
              <Art />
            </button>
          ))}
          {DEVICES.map(({ label, Art }, i) => (
            <div key={label} aria-hidden="true" className={sceneClass} style={scene(i, 'right', devicesOn.has(i))} {...hover('right', i)}>
              <Art />
            </div>
          ))}
        </div>
      )}
    </>
  );
}