/**
 * Фирменные иконки RemoteLab.
 *
 * Правила системы:
 *  - сетка 32×32, одна толщина линии (1.75), острые стыки;
 *  - тушь — объект, кобальт — действие или состояние;
 *  - рамки скошены справа сверху и слева снизу;
 *  - без подложек, прозрачностей и мелких деталей.
 */

import type { ReactNode } from 'react';

interface IconProps {
  className?: string;
}

const INK = '#0b1320';
const COBALT = '#1a4ad1';

function Icon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke={INK}
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/* ==================== HERO ==================== */

/** Работает за NAT: исходящее соединение проходит сквозь барьер */
export function HeroNatIllustration({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M16 4 V10 M16 22 V28" />
      <rect x="23" y="13" width="6" height="6" fill={INK} />
      <path d="M21 16 H5 M10 11 L5 16 L10 21" stroke={COBALT} />
    </Icon>
  );
}

/** Инженерные инструменты: терминал */
export function HeroToolsIllustration({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 6 H24 L29 11 V26 H8 L3 21 Z" />
      <path d="M9 12 L13 16 L9 20 M17 20 H22" stroke={COBALT} />
    </Icon>
  );
}

/** Видео и аудит: идёт запись */
export function HeroVideoAuditIllustration({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 10 V4 H10 M22 4 H28 V10 M28 22 V28 H22 M10 28 H4 V22" />
      <circle cx="16" cy="16" r="5" fill={COBALT} stroke="none" />
    </Icon>
  );
}

/* ==================== ВОЗМОЖНОСТИ ==================== */

/** 1. Обратные туннели: из закрытого контура наружу */
export function CapReverseTunnelIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M17 5 H9 L4 10 V27 H17" />
      <path d="M11 16 H27 M22 11 L27 16 L22 21" stroke={COBALT} />
    </Icon>
  );
}

/** 2. Контроллеры: модуль с клеммами */
export function CapControllersIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 9 H24 L28 13 V23 H8 L4 19 Z" />
      <path d="M10 4 V8 M16 4 V8 M22 4 V8 M10 24 V28 M16 24 V28 M22 24 V28" />
      <path d="M11 16 H17" stroke={COBALT} strokeWidth="2.75" />
    </Icon>
  );
}

/** 3. Короткоживущие билеты: билет с часами */
export function CapTicketsIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 7 H29 V12 L25 16 L29 20 V25 H3 V20 L7 16 L3 12 Z" />
      <path d="M16 11.5 V16 H20" stroke={COBALT} />
    </Icon>
  );
}

/** 4. Видео и PTZ: объектив и четыре направления */
export function CapVideoPtzIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="16" cy="16" r="5" />
      <path
        d="M13 7 L16 4 L19 7 M13 25 L16 28 L19 25 M7 13 L4 16 L7 19 M25 13 L28 16 L25 19"
        stroke={COBALT}
      />
    </Icon>
  );
}

/** 5. Роли и расписание: календарь с выделенным слотом */
export function CapScheduleRbacIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 7 H23 L28 12 V28 H9 L4 23 Z M4 13 H28 M10 4 V7 M20 4 V7" />
      <rect x="15" y="18" width="8" height="5" fill={COBALT} stroke="none" />
    </Icon>
  );
}

/** 6. Аудит: проверенный журнал */
export function CapAuditOnpremIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 4 H21 L26 9 V28 H11 L6 23 Z" />
      <path d="M11 16 L15 20 L21 12" stroke={COBALT} />
    </Icon>
  );
}
