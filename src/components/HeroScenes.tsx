import type { ReactNode } from 'react';

const paper = 'var(--panel)';
const soft = 'color-mix(in srgb, var(--accent) 12%, var(--panel))';

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 96 64"
      className="h-[4.5rem] w-[6.75rem] overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

/** Инженер: широкие плечи, крупный защищённый ноутбук, кружка */
export const Engineer = () => (
  <Scene>
    <path d="M17 58V47c0-11 9-17 21-17s21 6 21 17v11" fill={soft} />
    <circle cx="38" cy="19" r="10" fill={paper} />
    <path d="M27 17c0-8 5-13 11-13s11 5 11 13z" fill={paper} />
    <path d="M24 17h28M35 10V4.5h6V10" />
    <path d="M53 58l5-24q.4-2 2.400-2H86q2.500 0 2 2.500L83 58z" fill={paper} />
    <circle cx="71" cy="45" r="2.5" fill="var(--accent)" stroke="none" />
    <path d="M4 49h9v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM13 51c4 0 4 5 0 5" fill={paper} />
    <path className="rl-steam" d="M7 45c-2-2 2-3 0-6M11 45c-2-2 2-3 0-6" strokeWidth={1.25} />
    <path d="M32 30.500l6 6.500 6-6.500" />
    <rect x="23" y="43" width="10" height="7" rx="1" fill={paper} strokeWidth={1.25} />
    <path d="M25.500 46.500h5" stroke="var(--accent)" />
    <path d="M2 58h92" />
  </Scene>
);

/** Подрядчик: худощавый, тонкий ноутбук боком */
export const Contractor = () => (
  <Scene>
    <path d="M24 58V45c0-9 5-14 12-14s12 5 12 14v13" fill={soft} />
    <circle cx="36" cy="20" r="8.500" fill={paper} />
    <path d="M27 18c0-13 18-13 18 0z" fill={soft} />
    <path d="M45 18h8" />
    <path d="M62 55l10-24q1-2 2.500-1.300t.8 2.700L66 55z" fill={soft} />
    <path d="M40 55h27v3H40z" fill={paper} />
    <path d="M27.500 22v2.500c0 3 2.500 4.500 6 4.500" />
    <rect x="25.500" y="18.500" width="4" height="6" rx="2" fill={paper} />
    <path d="M32 31.500l4 5 4-5" />
    <path d="M10 47v-3.500h7V47" />
    <rect x="5" y="47" width="17" height="11" rx="1.500" fill={soft} />
    <path d="M5 51.500h17" />
    <rect x="11.500" y="50" width="4" height="3.500" fill={paper} strokeWidth={1.25} />
    <path d="M6 58h84" />
  </Scene>
);

/** Студент: рюкзак на столе, маленький ноутбук */
export const Student = () => (
  <Scene>
    <path d="M25 58v-8c0-9 6-14 14-14s14 5 14 14v8" fill={soft} />
    <circle cx="39" cy="25.500" r="9" fill={paper} />
    <path d="M30 26c-1.500-8 3.500-11.500 9.500-11 6 .3 9.500 4.500 8.500 10-4.500 0-8.500-2-10.500-5-1.500 3-4.500 5.500-8 6z" fill="currentColor" />
    <path d="M54 58l3.500-16q.4-2 2.400-2H77q2.500 0 2 2.500L75.500 58z" fill={paper} />
    <circle cx="66.500" cy="49" r="2" fill="var(--accent)" stroke="none" />
    <path d="M10 40c0-5 7-5 7 0" />
    <path d="M5 58V47c0-11 17-11 17 0v11z" fill={soft} />
    <path d="M8.500 58v-6q0-1.500 1.500-1.500h7q1.500 0 1.500 1.500v6" fill={paper} />
    <path d="M84 50l-2-8M87 50v-9M89 50l2-7" strokeWidth={1.25} />
    <path d="M82 50h9l-1 8h-7z" fill={soft} />
    <path d="M3 58h90" />
  </Scene>
);

export const Plc = () => (
  <Scene>
    <path d="M2 48h92" />
    <rect x="14" y="12" width="68" height="44" rx="2" fill={paper} />
    <path d="M37 12v44M60 12v44" />
    <rect x="42" y="9" width="13" height="3" rx="0.5" fill={paper} />
    <rect x="42" y="20" width="13" height="10" fill={soft} />
    <path d="M20 40h11M20 46h11M66 22h10M66 28h10M43 44h11" />
    {[21, 26, 31].map((x, i) => (
      <circle
        key={x}
        cx={x}
        cy="22"
        r="1.8"
        className="sa-blink"
        style={{ animationDelay: `${i * 0.45}s` }}
        fill="var(--ok)"
        stroke="none"
      />
    ))}
  </Scene>
);

export const Camera = () => (
  <Scene>
    <path d="M30 4h36M48 4v8M24 38V24c0-16 48-16 48 0v14" />
    <circle cx="48" cy="36" r="19" fill={paper} />
    <g className="rl-pan">
      <circle cx="48" cy="36" r="10" fill={soft} />
      <circle cx="48" cy="36" r="4" fill="var(--accent)" stroke="none" />
    </g>
    <path d="M38 60h20M48 55v5" />
  </Scene>
);

export const Panel = () => (
  <Scene>
    <rect x="8" y="6" width="80" height="52" rx="3" fill={paper} />
    <rect x="14" y="12" width="58" height="40" fill={soft} />
    <path d="M19 20h20M19 45h48" />
    <path className="rl-trend" pathLength={100} d="M19 39l10-5 8 4 10-13 9 7 11-9" stroke="var(--accent)" />
    <circle cx="80" cy="20" r="3" />
    <circle cx="80" cy="32" r="3" />
    <circle cx="80" cy="44" r="3" fill="var(--ok)" />
  </Scene>
);