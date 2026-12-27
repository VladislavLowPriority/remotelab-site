export type PageRoute = 'product' | 'docs';

export type ArchitectureFlowId = 'all' | 'auth' | 'tunnel' | 'video' | 'audit';

export interface CapabilityItem {
  id: string;
  title: string;
  description: string;
  icon: 'shield' | 'cpu' | 'key' | 'video' | 'clock' | 'fileCheck';
  spanWide?: boolean;
}

export interface ScenarioItem {
  id: string;
  title: string;
  description: string;
  audience: string;
}

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  flowId: ArchitectureFlowId;
}

export type ComparisonSupport = 'yes' | 'no' | 'partial';

export interface ComparisonRow {
  feature: string;
  remoteLab: ComparisonSupport;
  classic: ComparisonSupport;
  classicNote?: string;
}

export interface DocSection {
  id: string;
  title: string;
  summary: string;
  plannedTopics: string[];
}

export const BRAND_ASSETS = {
  rlLogo: './assets/rl-logo.webp',
  rlEdgeLogo: './assets/rl-edge-logo.jpg',
} as const;

export const HERO_PILLARS = [
  {
    id: 'no-public-ip',
    icon: 'network' as const,
    title: 'Работает за NAT без белого IP',
    text: 'Исходящий обратный туннель RL EDGE без открытия входящих портов.',
  },
  {
    id: 'native-tools',
    icon: 'layers' as const,
    title: 'Привычные инженерные инструменты',
    text: 'Контроллеры, веб-панели и SSH работают как в локальной сети.',
  },
  {
    id: 'video-audit',
    icon: 'eye' as const,
    title: 'WebRTC-видео и сквозной аудит',
    text: 'Прямая трансляция с PTZ по билету и полный журнал сессий.',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'reverse-tunnel',
    title: 'Обратные туннели без VPN',
    description:
      'Частная сеть площадки остаётся полностью изолированной. Шлюз RL EDGE инициирует зашифрованное исходящее соединение с сервером HUB и открывает доступ только к разрешённым целям.',
    icon: 'shield',
    spanWide: true,
  },
  {
    id: 'native-controllers',
    title: 'Нативная работа с контроллерами',
    description:
      'Инженерное ПО подключается к удалённым контроллерам и телеметрии по стандартным портам так, будто оборудование стоит на соседнем столе. При закрытии клиента сетевые настройки возвращаются автоматически.',
    icon: 'cpu',
  },
  {
    id: 'ephemeral-tickets',
    title: 'Отказ от постоянных паролей и ключей',
    description:
      'Вход через корпоративный SSO (OIDC / SAML) или встроенные учётные записи с MFA. Вместо статических доступов система выдаёт короткоживущие подписанные билеты на конкретную сессию.',
    icon: 'key',
  },
  {
    id: 'webrtc-ptz',
    title: 'WebRTC-видео по запросу и PTZ',
    description:
      'Видеопоток поднимается с площадки только в момент просмотра по отдельному медиа-билету. Минимальная задержка позволяет в реальном времени наблюдать за оборудованием и управлять поворотом камер.',
    icon: 'video',
  },
  {
    id: 'rbac-schedule',
    title: 'Роли, расписание и заявки на доступ',
    description:
      'Точечное разграничение прав по объектам и времени. Поддерживается подача запросов на временный доступ, согласование в один клик и мгновенный принудительный сброс активных сессий.',
    icon: 'clock',
  },
  {
    id: 'audit-onprem',
    title: 'Детальный аудит и автономная поставка',
    description:
      'Единый журнал фиксирует каждую аутентификацию, выданный билет и открытый туннель. Платформа разворачивается полностью в контуре заказчика с автономным офлайн-лицензированием.',
    icon: 'fileCheck',
    spanWide: true,
  },
];

export const SCENARIOS: ScenarioItem[] = [
  {
    id: 'inter-university',
    audience: 'Межвузовское взаимодействие и обучение',
    title: 'Доступ к учебным стендам для студентов и вузов-партнёров',
    description:
      'Университеты делятся редким лабораторным и промышленным оборудованием между собой и открывают студентам удалённый доступ по расписанию занятий. Работа идёт в привычном ПО с живым видео со стенда и автоматическим завершением сессии.',
  },
  {
    id: 'commissioning',
    audience: 'Инженеры АСУ ТП и эксплуатации',
    title: 'Удалённая наладка контроллеров под визуальным контролем',
    description:
      'Инженер получает временный билет на нужный узел, подключается из локальной среды без проброса портов и одновременно наблюдает за реальной реакцией установки через WebRTC-камеру с управлением PTZ.',
  },
  {
    id: 'contractors',
    audience: 'Сервисные команды и подрядчики',
    title: 'Временный доступ без выдачи общего VPN',
    description:
      'Внешний специалист получает доступ строго к одному согласованному сервису или веб-панели в заданное окно времени. Остальная сеть площадки остаётся невидимой, а каждое действие фиксируется в аудит-логах.',
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: '01',
    title: 'Аутентификация',
    description:
      'Вход в десктоп-клиент через SSO (OIDC / SAML / MFA) или локальную учётную запись.',
    flowId: 'auth',
  },
  {
    number: '02',
    title: 'Проверка прав и билет',
    description:
      'AUTH сверяет роли и расписание, выдавая короткоживущий билет на конкретный ресурс.',
    flowId: 'auth',
  },
  {
    number: '03',
    title: 'Обратный туннель RL EDGE',
    description:
      'Шлюз на площадке сам держит исходящее соединение с PROXY — без белого IP и открытых портов.',
    flowId: 'tunnel',
  },
  {
    number: '04',
    title: 'Временная сессия',
    description:
      'Клиент подключается к контроллерам, веб-панелям и SSH/TCP-сервисам через PROXY.',
    flowId: 'tunnel',
  },
  {
    number: '05',
    title: 'Видеопоток по билету',
    description:
      'VIDEO запрашивает WebRTC-трансляцию и PTZ у RL EDGE строго на время просмотра.',
    flowId: 'video',
  },
  {
    number: '06',
    title: 'Аудит и авто-отзыв',
    description:
      'Все входы и сессии пишутся в аудит-логи. По окончании времени доступ закрывается сам.',
    flowId: 'audit',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Единый доступ к веб-панелям, API, SSH и произвольным TCP-сервисам',
    remoteLab: 'yes',
    classic: 'yes',
  },
  {
    feature: 'Централизованный аудит подключений и экстренный сброс сессий',
    remoteLab: 'yes',
    classic: 'yes',
  },
  {
    feature: 'Полностью автономное развёртывание в контуре заказчика (on-premise)',
    remoteLab: 'yes',
    classic: 'yes',
  },
  {
    feature: 'Короткоживущие билеты вместо постоянных VPN-профилей и паролей',
    remoteLab: 'yes',
    classic: 'partial',
    classicNote: 'Только в части PAM',
  },
  {
    feature: 'Доступ по расписанию, ролям и согласованным заявкам',
    remoteLab: 'yes',
    classic: 'partial',
    classicNote: 'Обычно без расписания',
  },
  {
    feature: 'Изоляция строго до конкретной цели и порта вместо доступа ко всей подсети',
    remoteLab: 'yes',
    classic: 'partial',
    classicNote: 'VPN часто открывает подсеть',
  },
  {
    feature: 'Криптографическая привязка шлюзов (Ed25519) с мгновенным отзывом и локальным allowlist',
    remoteLab: 'yes',
    classic: 'partial',
    classicNote: 'Обычно только на центре',
  },
  {
    feature: 'Полное управление и через веб-интерфейс (GUI), и через консоль (CLI)',
    remoteLab: 'yes',
    classic: 'partial',
    classicNote: 'Часто только GUI или CLI',
  },
  {
    feature: 'Нативная работа с промышленными контроллерами на стандартных портах',
    remoteLab: 'yes',
    classic: 'no',
  },
  
  {
    feature: 'Подключение к частной сети за NAT без белого IP и открытых портов',
    remoteLab: 'yes',
    classic: 'no',
  },
  
  {
    feature: 'Встроенная WebRTC-трансляция по запросу с управлением PTZ-камерами',
    remoteLab: 'yes',
    classic: 'no',
  },
  {
    feature: 'Автоматическая настройка и восстановление сети на рабочем месте',
    remoteLab: 'yes',
    classic: 'no',
  },
  {
    feature: 'Единственное подключение к камере независимо от числа зрителей',
    remoteLab: 'yes',
    classic: 'no',
  },
  {
    feature: 'Эксклюзивный доступ и очередь к оборудованию с одним слотом',
    remoteLab: 'yes',
    classic: 'no',
  },
  
];

export const DOC_SECTIONS: DocSection[] = [
  {
    id: 'overview',
    title: 'Обзор платформы',
    summary:
      'Раздел содержит описание архитектуры RemoteLab, состав модулей (HUB, RL EDGE, десктоп-клиент) и требования к сетевому окружению.',
    plannedTopics: [
      'Компоненты системы и зоны ответственности',
      'Модель безопасности Zero-Trust и жизненный цикл билета',
      'Поддерживаемые типы оборудования и протоколов',
      'Требования к ресурсам сервера и площадки',
    ],
  },
  {
    id: 'hub',
    title: 'Центральный сервер (HUB)',
    summary:
      'Руководство по развёртыванию центрального узла, настройке аутентификации, ролевой модели, расписаний и журналов аудита.',
    plannedTopics: [
      'Установка HUB в изолированном контуре',
      'Подключение корпоративного провайдера SSO (OIDC / SAML)',
      'Настройка ролей, расписаний и политик доступа',
      'Активация автономной лицензии и резервное копирование',
    ],
  },
  {
    id: 'edge',
    title: 'Шлюз RL EDGE',
    summary:
      'Инструкция по подключению удалённых площадок без белого IP, регистрации шлюза и настройке локального списка разрешённых целей.',
    plannedTopics: [
      'Установка RL EDGE на сервере или промышленном контроллере площадки',
      'Одноразовая регистрация шлюза и привязка доверенного сертификата',
      'Публикация контроллеров, веб-панелей, камер и SSH/TCP-сервисов',
      'Диагностика обратного туннеля и канала видеотрансляции',
    ],
  },
  {
    id: 'client',
    title: 'Десктоп-клиент',
    summary:
      'Документация для пользователей и инженеров: установка приложения, вход в систему, подключение к оборудованию и работа с видеопотоком.',
    plannedTopics: [
      'Установка клиента и первый вход',
      'Подключение к контроллерам, веб-панелям и SSH-сервисам',
      'Просмотр WebRTC-видео и управление PTZ-камерами',
      'Подача заявки на временный доступ и диагностика соединения',
    ],
  },
  {
    id: 'security',
    title: 'Безопасность и аудит',
    summary:
      'Описание криптографических механизмов, изоляции сетевых зон, контроля сессий и экспорта журналов аудита.',
    plannedTopics: [
      'Принцип отсутствия входящих соединений на площадке',
      'Валидация временных билетов и мгновенный отзыв сессий',
      'Структура событий аудита и хранение журналов',
      'Рекомендации по сегментации промышленных сетей',
    ],
  },
];
