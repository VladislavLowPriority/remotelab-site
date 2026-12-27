import type { ArchitectureFlowId, PageRoute } from '../data/siteData';

export interface FlowHighlightState {
  activeFlow: ArchitectureFlowId;
  activeNodes: ReadonlySet<string>;
  activeEdges: ReadonlySet<string>;
  headline: string;
  caption: string;
}

export interface DemoFormInput {
  name: string;
  organization: string;
  contact: string;
  sitesCount: string;
  comment: string;
}

export interface DemoFormValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof DemoFormInput, string>>;
}

const FLOW_DEFINITIONS: Record<
  ArchitectureFlowId,
  { nodes: string[]; edges: string[]; headline: string; caption: string }
> = {
  all: {
    nodes: ['user', 'auth', 'proxy', 'video', 'audit', 'edge', 'plc', 'web', 'cam', 'other'],
    edges: [
      'user-auth',
      'user-proxy',
      'user-video',
      'auth-audit',
      'proxy-audit',
      'edge-proxy',
      'edge-video',
      'edge-targets',
    ],
    headline: 'Полная схема взаимодействия',
    caption:
      'Все соединения с площадки направлены строго наружу (RL EDGE → HUB). Пользователи подключаются только через центральный сервер по временным билетам.',
  },
  auth: {
    nodes: ['user', 'auth', 'audit'],
    edges: ['user-auth', 'auth-audit'],
    headline: 'Аутентификация, роли и расписание',
    caption:
      'Клиент проходит вход в модуле AUTH. Система проверяет права, расписание и выдаёт короткоживущий билет, фиксируя событие в аудит-логах.',
  },
  tunnel: {
    nodes: ['user', 'proxy', 'audit', 'edge', 'plc', 'web', 'other'],
    edges: ['user-proxy', 'edge-proxy', 'proxy-audit', 'edge-targets'],
    headline: 'Временная сессия и обратный туннель',
    caption:
      'RL EDGE держит исходящий обратный туннель к PROXY. Пользователь получает изолированный доступ к контроллерам, веб-панелям и SSH/TCP-сервисам без VPN.',
  },
  video: {
    nodes: ['user', 'video', 'edge', 'cam'],
    edges: ['user-video', 'edge-video', 'edge-targets'],
    headline: 'WebRTC-трансляция по билету',
    caption:
      'Видеопоток и команды PTZ поднимаются с камеры через RL EDGE в модуль VIDEO строго по запросу пользователя с действующим медиа-билетом.',
  },
  audit: {
    nodes: ['auth', 'proxy', 'audit'],
    edges: ['auth-audit', 'proxy-audit'],
    headline: 'Централизованный аудит и контроль',
    caption:
      'Модули AUTH и PROXY передают все события входа, выдачи разрешений и сетевых сессий в единое хранилище аудит-логов.',
  },
};

export function getFlowHighlightState(flowId: ArchitectureFlowId): FlowHighlightState {
  const def = FLOW_DEFINITIONS[flowId] ?? FLOW_DEFINITIONS.all;
  return {
    activeFlow: flowId,
    activeNodes: new Set(def.nodes),
    activeEdges: new Set(def.edges),
    headline: def.headline,
    caption: def.caption,
  };
}

export function parseRouteFromHash(hash: string): PageRoute {
  const normalized = hash.replace(/^#/, '').trim().toLowerCase();
  if (normalized === '/docs' || normalized === 'docs' || normalized.startsWith('/docs/')) {
    return 'docs';
  }
  return 'product';
}

export function routeToHash(route: PageRoute): string {
  return route === 'docs' ? '#/docs' : '#/';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_PATTERN = /^[+\d()\s-]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/**
 * Автоматически включает удобную маску +7 (XXX) XXX-XX-XX, если пользователь
 * вводит номер телефона. Текст, email и Telegram оставляет без изменений.
 */
export function formatContactInput(nextValue: string, prevValue = ''): string {
  if (!nextValue) return '';
  if (!PHONE_CHARS_PATTERN.test(nextValue)) return nextValue;

  const isDeleting = nextValue.length < prevValue.length;
  const trimmed = nextValue.trimStart();
  const digits = nextValue.replace(/\D/g, '');

  if (digits.length === 0) return nextValue;

  // При удалении не мешаем стереть код страны +7 / + / 8
  if (isDeleting && digits.length <= 1) {
    return nextValue;
  }

  // Включаем маску для +7..., 7X... и 8X... (при одиночной 7/8 ждём вторую цифру)
  const isRuPrefix =
    trimmed.startsWith('+7') ||
    (digits.length >= 2 && (trimmed.startsWith('7') || trimmed.startsWith('8')));

  if (!isRuPrefix) return nextValue;

  const sub = digits.slice(1, 11);
  if (sub.length === 0) return '+7';
  if (sub.length <= 3) return `+7 (${sub}`;
  if (sub.length <= 6) return `+7 (${sub.slice(0, 3)}) ${sub.slice(3)}`;
  if (sub.length <= 8) return `+7 (${sub.slice(0, 3)}) ${sub.slice(3, 6)}-${sub.slice(6)}`;
  return `+7 (${sub.slice(0, 3)}) ${sub.slice(3, 6)}-${sub.slice(6, 8)}-${sub.slice(8)}`;
}

export function isValidContact(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 3) return false;
  if (PHONE_CHARS_PATTERN.test(trimmed)) {
    const digits = trimmed.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }
  return true;
}

export function validateDemoForm(input: DemoFormInput): DemoFormValidationResult {
  const errors: Partial<Record<keyof DemoFormInput, string>> = {};

  const name = input.name.trim();
  const organization = input.organization.trim();
  const contact = input.contact.trim();

  if (name.length < 2) {
    errors.name = 'Укажите, как к вам обращаться (минимум 2 символа).';
  }

  if (organization.length < 2) {
    errors.organization = 'Укажите название организации или подразделения.';
  }

  if (!contact) {
    errors.contact = 'Укажите email, номер телефона или другой способ связи.';
  } else if (!isValidContact(contact)) {
    errors.contact = PHONE_CHARS_PATTERN.test(contact)
      ? 'Введите полный номер телефона (минимум 7 цифр).'
      : 'Укажите минимум 3 символа для способа связи.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
