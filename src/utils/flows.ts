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
  email: string;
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

export function validateDemoForm(input: DemoFormInput): DemoFormValidationResult {
  const errors: Partial<Record<keyof DemoFormInput, string>> = {};

  const name = input.name.trim();
  const organization = input.organization.trim();
  const email = input.email.trim();

  if (name.length < 2) {
    errors.name = 'Укажите имя и фамилию (минимум 2 символа).';
  }

  if (organization.length < 2) {
    errors.organization = 'Укажите название организации или подразделения.';
  }

  if (!email) {
    errors.email = 'Введите рабочий адрес электронной почты.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Проверьте формат электронной почты (например, name@company.ru).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
