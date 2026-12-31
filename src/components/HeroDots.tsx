import { useEffect, useRef } from 'react';

const GAP = 30; // шаг сетки
const REACH = 110; // радиус влияния курсора
const PUSH = 12; // насколько расступаются крестики
const DRIFT = 4; // размах самостоятельного движения, px
type Shape = 'cross' | 'square' | 'dash' | 'ring';
const SHAPE = 'square' as Shape; // форму частиц меняем здесь
const WAVE = 1300; // за сколько волна проходит путь, мс

type Point = [number, number];
/** Кривая Безье: out = false — от человека к кнопке, true — от кнопки к устройству */
export type Leg = { points: [Point, Point, Point, Point]; out: boolean };

/** Крестики на дорожке через каждые 14 px; t — место на общем пути от 0 до 1 */
function buildRoute(legs: Leg[], pad: number) {
  return legs.flatMap(({ points: [a, b, c, e], out }) => {
    const at = (u: number, k: 0 | 1) =>
      (1 - u) ** 3 * a[k] + 3 * (1 - u) ** 2 * u * b[k] + 3 * (1 - u) * u * u * c[k] + u ** 3 * e[k];
    const line = Array.from({ length: 61 }, (_, i) => [at(i / 60, 0), at(i / 60, 1) + pad]);
    let total = 0;
    const len = line.map((p, i) => (total += i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0));
    const count = Math.max(2, Math.round(total / 16));
    return Array.from({ length: count + 1 }, (_, n) => {
      const i = len.findIndex((l) => l >= (total * n) / count - 0.01);
      const [x, y] = line[i < 0 ? 60 : i];
      return { x, y, t: (n / count) * 0.5 + (out ? 0.5 : 0), out };
    });
  });
}

type Dot = {
  x: number; y: number; dx: number; dy: number; vx: number; vy: number;
  w: number; // 0 — обычный крестик сетки, 1 — часть дорожки
  phase: number;
  out: boolean;
  goal: { x: number; y: number; t: number } | null;
};

/** Сетка крестиков: расступается перед курсором и сама складывается в дорожки связей */
export function HeroDots({ legs }: { legs: Leg[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const legsRef = useRef(legs);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    legsRef.current = legs;
    wakeRef.current();
  }, [legs]);

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.closest('section');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !section || !ctx) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dots: Dot[] = [];
    let mouse: { x: number; y: number } | null = null;
    let frame = 0;
    let routeKey = '';
    let born = 0;
    let onScreen = true;

    // Для каждого места на дорожке забираем ближайший свободный крестик из сетки
    const assign = (wanted: Leg[]) => {
      dots.forEach((d) => (d.goal = null));
      const pad = -(canvas.parentElement?.offsetTop ?? 0);
      for (const p of buildRoute(wanted, pad)) {
        let best: Dot | undefined;
        let min = Infinity;
        for (const d of dots) {
          const dist = Math.hypot(d.x - p.x, d.y - p.y);
          if (!d.goal && dist < min) {
            min = dist;
            best = d;
          }
        }
        if (best) {
          best.goal = p;
          best.out = p.out;
        }
      }
    };

    const draw = (now: number) => {
      frame = 0;
      const wanted = legsRef.current;
      const key = JSON.stringify(wanted);
      if (key !== routeKey) {
        routeKey = key;
        born = now;
        assign(wanted);
      }
      const css = getComputedStyle(canvas);
      const accent = css.getPropertyValue('--accent').trim();
      const ok = css.getPropertyValue('--ok').trim();
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const head = (now - born - 550) / WAVE; // растёт один раз, волна не повторяется
      let moving = !calm && wanted.length > 0 && head < 1.25;

      for (const d of dots) {
        // крестики срываются с мест по очереди, от человека к устройству
        const goal = d.goal && (calm || now - born >= d.goal.t * 450) ? d.goal : null;
        if (d.goal && !goal) moving = true;

        let tx = 0;
        let ty = 0;
        let near = 0;
        if (goal) {
          tx = goal.x - d.x;
          ty = goal.y - d.y;
        } else if (mouse) {
          const ex = d.x - mouse.x;
          const ey = d.y - mouse.y;
          const dist = Math.hypot(ex, ey);
          if (dist < REACH) {
            near = 1 - dist / REACH;
            const k = (near * near * PUSH) / (dist || 1);
            tx = ex * k;
            ty = ey * k;
          }
        }

        const back = !goal && d.w > 0.03; // плывёт домой: пружина мягкая и медленная
        const pull = goal ? 0.07 : back ? 0.012 : 0.16;
        const damp = goal ? 0.78 : back ? 0.9 : 0.74;
        d.vx = (d.vx + (tx - d.dx) * pull) * damp;
        d.vy = (d.vy + (ty - d.dy) * pull) * damp;
        d.dx += d.vx;
        d.dy += d.vy;
        const target = goal ? 1 : 0;
        d.w += (target - d.w) * (goal ? 0.1 : 0.018);
        if (calm) {
          d.dx = tx;
          d.dy = ty;
          d.vx = d.vy = 0;
          d.w = target;
        }
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.03 || Math.abs(target - d.w) > 0.02) moving = true;

        const sway = goal ? 0 : d.w * 6; // покачивание на обратном пути
        const idle = calm ? 0 : DRIFT * (1 - d.w); // в дорожке дрейф затухает
        const x = d.x + d.dx + Math.sin(now / 260 + d.phase) * sway + Math.sin(now / 1900 + d.phase) * idle;
        const y = d.y + d.dy + Math.cos(now / 310 + d.phase) * sway + Math.cos(now / 2300 + d.phase * 1.7) * idle;
        const behind = goal ? head - goal.t : -1;
        const glow = !calm && behind >= 0 ? Math.max(0, 1 - behind / 0.22) : 0;

        const edgeDist = Math.hypot(d.x / width - 0.5, (d.y / height - 0.5) / 1.2) * 2;
        const fade = Math.min(1, Math.max(0, (1 - edgeDist) / 0.65));
        const size = 2.5 + near + glow * 2.5;
        ctx.globalAlpha = (0.14 + near * 0.25) * fade * (1 - d.w) + d.w * (0.7 + glow * 0.3);
        ctx.strokeStyle = d.w > 0.03 && d.out ? ok : accent;
        ctx.lineWidth = 1 + glow;
        ctx.beginPath();
        if (SHAPE === 'ring') {
          ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
        } else if (SHAPE === 'square') {
          const h = size * 0.8; // квадрат со срезанным углом, как кнопка
          ctx.moveTo(x - h, y - h);
          ctx.lineTo(x + h * 0.2, y - h);
          ctx.lineTo(x + h, y - h * 0.2);
          ctx.lineTo(x + h, y + h);
          ctx.lineTo(x - h, y + h);
          ctx.closePath();
        } else {
          ctx.moveTo(x - size, y);
          ctx.lineTo(x + size, y);
          if (SHAPE === 'cross') {
            ctx.moveTo(x, y - size);
            ctx.lineTo(x, y + size);
          }
        }
        ctx.stroke();
      }
      if (onScreen && (moving || !calm)) schedule();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = [];
      for (let x = (w % GAP) / 2; x <= w; x += GAP) {
        for (let y = (h % GAP) / 2; y <= h; y += GAP) {
          const phase = Math.random() * Math.PI * 2;
          dots.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0, w: 0, phase, out: false, goal: null });
        }
      }
      routeKey = '';
      schedule();
    };

    const move = (e: PointerEvent) => {
      if (calm || e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      schedule();
    };
    const leave = () => {
      mouse = null;
      schedule();
    };

    wakeRef.current = schedule;
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) schedule();
    });
    seen.observe(canvas);
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(frame);
      wakeRef.current = () => {};
      observer.disconnect();
      seen.disconnect();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="rl-dots absolute inset-x-0 -inset-y-10">
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  );
}