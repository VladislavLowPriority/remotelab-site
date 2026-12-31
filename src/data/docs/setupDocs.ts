import type { DocPage } from '../docsTypes';

export const SETUP_DOCS: DocPage[] = [
  {
    id: 'install-hub',
    title: 'Развёртывание HUB (Core)',
    groupTitle: 'Установка и настройка',
    summary:
      'Пошаговый запуск центрального сервера RemoteLab HUB через rl-ctl и Docker Compose: выбор топологии (single или split-gate / split-core), генерация секретов, создание первого суперадминистратора, настройка Trakt и активация лицензии.',
    sections: [
      {
        id: 'prereqs',
        title: 'Предварительные требования',
        blocks: [
          {
            type: 'ul',
            items: [
              ['Linux-сервер с ', { code: 'Docker' }, ' и ', { code: 'Docker Compose' }, ' (для тестового контура подойдёт Windows с Docker Desktop).'],
              ['Сетевые порты согласно ', { link: { label: 'матрице портов', pageId: 'architecture', sectionId: 'ports-matrix' } }, ' (в ', { code: 'split-gate' }, ' — только ', { code: '443/tcp' }, ').'],
              ['Синхронизированное время через NTP/chrony (расхождение ≤ 30 с критично для билетов Trakt и лицензий).'],
              ['Утилита ', { code: 'rl-ctl' }, ' (либо ', { code: 'python -m lab_portal.cli' }, ').'],
            ],
          },
        ],
      },
      {
        id: 'init-single',
        title: 'Вариант 1. Единый сервер (single)',
        blocks: [
          {
            type: 'p',
            content: [
              'Команда ',
              { code: 'rl-ctl init' },
              ' создаёт ',
              { code: '.env' },
              ', YAML-конфигурацию, ключ шифрования ',
              { code: 'LAB_SECRET_KEY' },
              ', одноразовый ',
              { code: 'bootstrap.token' },
              ', конфиги MediaMTX, reverse-proxy (Nginx/Caddy) и при необходимости первого локального суперадминистратора:',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Инициализация RemoteLab v2 (Trakt WSS + локальные аккаунты)',
            code: `# 1. Сгенерировать конфиги и создать первого суперадмина (пароль через stdin)
printf '%s\\n' "$ADMIN_PASSWORD" | rl-ctl init --non-interactive --skip-checks \\
  --docker-bridge \\
  --topology single \\
  --auth-mode local \\
  --tunnel-mode trakt_wss \\
  --portal-url https://hub.example.org \\
  --broker-wss-url wss://hub.example.org/trakt/v1/client \\
  --superadmin-login admin \\
  --superadmin-name "Инженер 1" \\
  --superadmin-password-stdin \\
  --generate-tls-dir ./runtime/tls \\
  --env-file ./runtime/.env --json

# 2. Запустить сервисы HUB
docker compose -f compose.yml --env-file ./runtime/.env up -d`,
          },
          {
            type: 'callout',
            tone: 'info',
            content: [
              'Повторный запуск ',
              { code: 'rl-ctl init' },
              ' (или ',
              { code: 'rl-ctl apply' },
              ') сохраняет существующие секреты и ',
              { code: 'LAB_SECRET_KEY' },
              '.',
            ],
          },
        ],
      },
      {
        id: 'init-split',
        title: 'Вариант 2. Split DMZ (split-gate и split-core)',
        blocks: [
          {
            type: 'p',
            content: [
              'Для максимальной изоляции разверните два узла: публичный stateless-шлюз в DMZ и основной Core HUB в закрытой ЛВС (см. схему ',
              { link: { label: 'Split DMZ', pageId: 'architecture', sectionId: 'topologies' } },
              ').',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Раздельная генерация конфигов DMZ и закрытой ЛВС',
            code: `# На узле DMZ (только Trakt Gate :443, без БД и без админки)
rl-ctl init --non-interactive --skip-checks \\
  --topology split-gate \\
  --tunnel-mode trakt_wss \\
  --portal-url https://gate.example.org \\
  --broker-wss-url wss://gate.example.org/trakt/v1/client \\
  --env-file ./dmz/.env --json

# На узле в закрытой ЛВС (Core HUB + SQLite + trakt-signer + trakt-connector)
rl-ctl init --non-interactive --skip-checks \\
  --topology split-core \\
  --auth-mode local_and_oidc \\
  --tunnel-mode trakt_wss \\
  --web-admin-access trakt_only \\
  --portal-url https://hub.internal \\
  --broker-wss-url wss://gate.example.org/trakt/v1/client \\
  --env-file ./core/.env --json`,
          },
        ],
      },
      {
        id: 'bootstrap-login',
        title: 'Первичный вход, политики и лицензия',
        blocks: [
          {
            type: 'p',
            content: [
              'Войдите локальным суперадмином (или по одноразовому ',
              { code: 'bootstrap.token' },
              '), настройте адрес шлюза Trakt, политики сессий и при необходимости активируйте офлайн-лицензию:',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Авторизация в rl-ctl, политики сессий и лицензия',
            code: `# Вход локальной учётной записью (с 2FA добавьте --totp-code 123456)
printf '%s\\n' "$ADMIN_PASSWORD" | rl-ctl auth login \\
  --url https://hub.example.org \\
  --ca-cert ./runtime/tls/fullchain.pem \\
  --login admin --password-stdin --json

# Настройка шлюза Trakt и времени жизни сессий (TTL билета: 300..14400 с)
rl-ctl setup set \\
  --org-name "RemoteLab" --org-slug remotelab \\
  --broker-wss-url wss://hub.example.org/trakt/v1/client \\
  --trakt-pin-client-ip true \\
  --trakt-default-ticket-ttl 3600 \\
  --session-hours 8 --idle-minutes 60 --json

# Активация офлайн-лицензии Ed25519
rl-ctl license apply --file ./remotelab.lic --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-setup-access.png',
            label: 'RemoteLab HUB · Доступ и безопасность',
            alt: 'Раздел настройки доступа и безопасности RemoteLab HUB с переключателем способа входа, адресом шлюза Trakt и политиками сессий',
            caption: 'Раздел «Настройка HUB → Доступ и безопасность»: выбор режима входа (локальные / SSO / оба), адрес WSS-шлюза, режим веб-пульта и политики сессий.',
          },
        ],
      },
      {
        id: 'verify-hub',
        title: 'Самодиагностика Core-сервера',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Проверка файлов, БД, trakt-signer, шлюзов и API',
            code: `rl-ctl setup check --json
rl-ctl doctor --env-file ./runtime/.env --remote --json`,
          },
          {
            type: 'p',
            content: [
              'Код возврата ',
              { code: '0' },
              ' означает полную готовность всех подсистем. При коде ',
              { code: '5' },
              ' откройте ',
              { link: { label: 'Устранение неисправностей', pageId: 'troubleshooting', sectionId: 'hub-issues' } },
              '.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'install-edge',
    title: 'Подключение шлюза RL EDGE',
    groupTitle: 'Установка и настройка',
    summary:
      'Ввод площадки в эксплуатацию: выпуск кода привязки, подключение site-agent, регистрация оборудования и камер, включение Барьера №2 (проверка билетов и дрейфа часов) и публикация целей в IAM Core.',
    sections: [
      {
        id: 'flow-diagram',
        title: 'Последовательность подключения площадки',
        blocks: [
          {
            type: 'diagram',
            id: 'connection-flow',
            caption: 'Четыре шага от выпуска одноразового кода на HUB до выдачи доступа пользователям.',
          },
        ],
      },
      {
        id: 'issue-code',
        title: 'Шаг 1. Выпуск кода привязки на HUB',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Выполняется администратором HUB',
            code: `rl-ctl edge enroll-create \\
  --site site-01 \\
  --label "Площадка 1" \\
  --ttl-minutes 30 --json`,
          },
          {
            type: 'p',
            content: [
              'В ответе вернутся одноразовый ',
              { code: 'code' },
              ', адрес ',
              { code: 'portalUrl' },
              ' и адрес WSS-шлюза ',
              { code: 'hubUrl' },
              '. В веб-панели этот же пакет копируется одной кнопкой.',
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-edge-sites.webp',
            label: 'RemoteLab HUB · Площадки',
            alt: 'Список подключённых площадок RL EDGE в веб-интерфейсе RemoteLab HUB со статусами онлайн',
            caption: 'Раздел «Площадки» на HUB: статус обратных туннелей, количество устройств и камер, версия агента и кнопка подключения новой площадки.',
          },
        ],
      },
      {
        id: 'enroll-agent',
        title: 'Шаг 2. Привязка и проверка туннеля',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Выполняется на хосте площадки (RL EDGE)',
            code: `printf '%s\\n' "$ENROLL_CODE" | site-agent enroll \\
  --portal https://hub.example.org \\
  --hub wss://hub.example.org/trakt/v1/edge \\
  --site site-01 \\
  --ca-cert /etc/remotelab/ca.pem \\
  --code-stdin --json

site-agent wait --connected --timeout 30s --json`,
          },
          {
            type: 'callout',
            tone: 'tip',
            content: [
              'Для доверенного публичного TLS-сертификата флаг ',
              { code: '--ca-cert' },
              ' не нужен. Для внутреннего или самоподписанного CA обязательно передайте путь к PEM-файлу.',
            ],
          },
        ],
      },
      {
        id: 'add-devices',
        title: 'Шаг 3. Регистрация целей и камер на площадке',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Добавление контроллера S7 и IP-камеры с проверкой доступности',
            code: `# Проверить сетевые интерфейсы площадки
site-agent network interfaces --json

# Добавить цель в локальный allowlist и проверить ПЛК
site-agent targets set \\
  --id plc-1 --host 192.168.50.10 --port 102 \\
  --kind s7 --name "Контроллер 1" --s7-rack 0 --s7-slot 1 --json
site-agent targets probe --id plc-1 --s7 --json

# Найти камеры ONVIF, сохранить и проверить кодек H.264
site-agent cameras discover --interface wlan0 --timeout 4s --json
printf '%s\\n' "$CAM_PASSWORD" | site-agent cameras set \\
  --id cam-1 --host 192.168.60.20 --rtsp-port 554 --rtsp-path stream1 \\
  --onvif-port 2020 --username admin --password-stdin --transport udp \\
  --interface wlan0 --publish true --json
site-agent cameras probe cam-1 --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/edge-equipment.png',
            label: 'RL EDGE · Оборудование площадки',
            alt: 'Список сетевых устройств и IP-камер в локальном веб-пульте шлюза RL EDGE с русскими статусами камер',
            caption: 'Локальный веб-пульт шлюза RL EDGE: единый белый список TCP-устройств и камер с проверкой доступности и статусами трансляции на русском языке.',
          },
        ],
      },
      {
        id: 'barrier2-config',
        title: 'Шаг 4. Параметры Барьера №2 в agent.json',
        blocks: [
          {
            type: 'p',
            content: [
              'Чтобы площадка самостоятельно проверяла билеты Trakt и защищалась от сбоев часов, задайте в блоке ',
              { code: 'credential' },
              ' файла ',
              { code: 'agent.json' },
              ' публичные ключи ',
              { code: 'trakt-signer' },
              ' (до 8 ключей для плавной ротации), включите ',
              { code: 'requireTicket' },
              ' и при необходимости задайте ',
              { code: 'maxClockDriftSec' },
              ':',
            ],
          },
          {
            type: 'code',
            language: 'json',
            title: 'Фрагмент credential в agent.json (Барьер №2)',
            code: `{
  "credential": {
    "agentId": "site-01-a1b2c3d4",
    "keyFile": "agent.key",
    "requireTicket": true,
    "maxClockDriftSec": 300,
    "ticketPubKeys": {
      "k_active_01": "<base64 публичного ключа Ed25519 trakt-signer>"
    }
  }
}`,
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Включение доступа и проверка здоровья шлюза',
            code: `site-agent policy enable --json
site-agent doctor --probe-devices --json

# На HUB: убедиться, что площадка вышла в онлайн
rl-ctl edge wait site-01 --timeout 30s --json`,
          },
        ],
      },
    ],
  },
  {
    id: 'auth-iam',
    title: 'Пользователи, роли и SSO (IAM Core)',
    groupTitle: 'Установка и настройка',
    summary:
      'Управление локальными учётными записями, одноразовыми приглашениями, 2FA (TOTP), корпоративным SSO (OIDC), привязкой групп SSO к ролям, Brokered PKCE S256 и политиками сессий.',
    sections: [
      {
        id: 'auth-modes',
        title: 'Режимы аутентификации',
        blocks: [
          {
            type: 'table',
            headers: ['Режим', 'Кому подходит', 'Поведение'],
            rows: [
              [
                [{ code: 'local' }],
                ['Автономный контур без внешнего IdP.'],
                ['Пользователи заводятся в разделе «Пользователи» (или ', { code: 'rl-ctl users create' }, '). Пароль задаётся по приглашению на 1 час, поддерживается 2FA (TOTP).'],
              ],
              [
                [{ code: 'oidc' }],
                ['Предприятия с единым IdP (Keycloak, ADFS, Authentik и др.).'],
                ['Учётные записи создаются автоматически при первом входе через SSO. Пароль и 2FA управляются на стороне IdP; права задаются по группам ', { code: 'claimsToRoles' }, '.'],
              ],
              [
                [{ code: 'local_and_oidc' }],
                ['Рекомендуемый гибридный режим.'],
                ['Обычные пользователи входят через корпоративный SSO, а локальные суперадминистраторы сохраняют аварийный вход, если IdP недоступен.'],
              ],
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-users-iam.png',
            label: 'RemoteLab HUB · Пользователи',
            alt: 'Раздел Пользователи в RemoteLab HUB с фильтром Все / Локальные / SSO и списком учётных записей',
            caption: 'Раздел «Пользователи»: фильтр источника учётных записей (Все / Локальные / SSO), статусы блокировок, отметка 2FA и вкладки ролей и сессий.',
          },
        ],
      },
      {
        id: 'local-users',
        title: 'Локальные учётные записи и 2FA (TOTP)',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Создание, приглашение и аварийный сброс 2FA',
            code: `# Создать пользователя с одноразовым приглашением (действует 1 час)
rl-ctl users create --login operator1 --name "Оператор 1" \\
  --email operator1@example.org --json

# Или сразу с паролем через stdin
printf '%s\\n' "$USER_PASS" | rl-ctl users create \\
  --login engineer1 --name "Инженер 1" --super-admin --password-stdin --json

# Повторно выпустить приглашение или отключить учётную запись
rl-ctl users invite usr_0123456789abcdef --json
rl-ctl users update usr_0123456789abcdef --disabled true --json

# Аварийный сброс 2FA выполняется только на хосте HUB (отзывает все сессии и токены)
rl-ctl user reset-mfa operator1 --json`,
          },
          {
            type: 'callout',
            tone: 'info',
            content: [
              'Система не позволит удалить, отключить или разжаловать последнего активного суперадминистратора HUB.',
            ],
          },
        ],
      },
      {
        id: 'oidc-sso',
        title: 'Подключение корпоративного SSO (OIDC)',
        blocks: [
          {
            type: 'p',
            content: [
              'В разделе «Настройка HUB → Доступ и безопасность» или через ',
              { code: 'rl-ctl setup set' },
              ' укажите параметры IdP. Секрет клиента шифруется в SQLite и никогда не возвращается в браузер:',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Настройка OIDC и сопоставления группы суперадминов',
            code: `printf '%s\\n' "$OIDC_SECRET" | rl-ctl setup set \\
  --auth-mode local_and_oidc \\
  --oidc-issuer https://sso.example.org/realms/main \\
  --oidc-client-id remotelab-desktop \\
  --oidc-client-secret-stdin \\
  --oidc-superadmin-group remotelab-admins \\
  --oidc-groups-claim groups --json`,
          },
          {
            type: 'p',
            content: [
              'В веб-панели нажмите «Проверить SSO», чтобы проверить ',
              { code: '/.well-known/openid-configuration' },
              ', ключи JWKS и совпадение тестовых групп с ролями IAM.',
            ],
          },
        ],
      },
      {
        id: 'desktop-pkce',
        title: 'Вход десктоп-клиента (Brokered PKCE S256)',
        blocks: [
          {
            type: 'p',
            content: [
              'Десктоп-клиент никогда не хранит секреты OIDC и не открывает встроенный небезопасный WebView:',
            ],
          },
          {
            type: 'ol',
            items: [
              ['Приложение генерирует случайный ', { code: 'code_verifier' }, ', вычисляет ', { code: 'code_challenge (S256)' }, ' и открывает системный браузер на HUB.'],
              ['Пользователь проходит аутентификацию в HUB (локально с 2FA или через корпоративный SSO).'],
              ['HUB возвращает короткоживущий одноразовый код на локальный loopback-адрес приложения.'],
              ['Приложение обменивает код и ', { code: 'code_verifier' }, ' на сессионный токен ', { code: 'rlt_...' }, ' для запросов билетов Trakt.'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'stands-access',
    title: 'Стенды, оборудование и расписание',
    groupTitle: 'Установка и настройка',
    summary:
      'Публикация нативных целей IAM (rl-ctl iam targets), монопольный доступ, push-камеры и PTZ, назначение ролей (rl-ctl iam roles) с группами SSO, расписание окон и аварийная блокировка стенда.',
    sections: [
      {
        id: 'native-targets',
        title: 'Создание целей доступа IAM Core',
        blocks: [
          {
            type: 'p',
            content: [
              'Каждая цель в IAM Core связывает логический стенд HUB с конкретной целью на шлюзе ',
              { code: 'RL EDGE' },
              ' и задаёт политики сессии: монопольный режим (',
              { code: 'exclusive' },
              '), лимит соединений (',
              { code: 'maxConns' },
              ') и максимальную длительность (',
              { code: 'maxDurationSec' },
              ').',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Публикация цели S7-контроллера с монопольным режимом',
            code: `rl-ctl iam targets create \\
  --stand stand-01 \\
  --name plc-1 \\
  --label "Контроллер 1 (S7)" \\
  --kind s7 \\
  --agent-id site-01-a1b2c3d4 \\
  --edge-target-id plc-1 \\
  --address 192.168.50.10 --port 102 \\
  --s7-rack 0 --s7-slot 1 \\
  --exclusive true --max-conns 2 --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-stand-composition.webp',
            label: 'RemoteLab HUB · Состав стенда',
            alt: 'Состав стенда в RemoteLab HUB с контроллером, сервером OPC UA, веб-панелью HMI и push-камерой площадки',
            caption: 'Состав стенда в HUB: сгруппированные цели (контроллер, OPC UA, Web HMI) и привязанная push-камера площадки.',
          },
        ],
      },
      {
        id: 'iam-roles',
        title: 'Роли IAM Core и привязка групп SSO',
        blocks: [
          {
            type: 'p',
            content: [
              'Роль задаёт уровень доступа к каждой цели (',
              { code: 'none' },
              ', ',
              { code: 'view' },
              ', ',
              { code: 'connect' },
              '), может автоматически наполняться по группам OIDC (',
              { code: '--claims' },
              ') и выдавать права администратора пульта (',
              { code: '--portal-admin' },
              ').',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Создание роли с ручными участниками и SSO-группами',
            code: `rl-ctl iam roles create \\
  --name "Инженеры площадки 1" \\
  --stand stand-01 \\
  --claims lab-engineers,ops-team \\
  --grants tgt_0123456789abcdef=connect \\
  --members usr_0123456789abcdef --json

# Изменить ручной состав (участники из SSO-групп обновляются автоматически)
rl-ctl iam roles members rol_0123456789abcdef \\
  --add usr_fedcba9876543210 --json`,
          },
          {
            type: 'callout',
            tone: 'warn',
            content: [
              'Системная цель ',
              { code: 'tgt_hub_admin' },
              ' защищена от прямого назначения в грантах и от удаления как в веб-интерфейсе, так и в ',
              { code: 'rl-ctl' },
              '.',
            ],
          },
        ],
      },
      {
        id: 'attach-cameras',
        title: 'Подключение push-камер и PTZ',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Привязка камеры площадки к стенду и проверка поворота',
            code: `rl-ctl cameras set stand-01 \\
  --mode push --name "Обзорная камера 1" \\
  --agent-id site-01-a1b2c3d4 --agent-camera cam-1 \\
  --has-ptz true --json

rl-ctl cameras check stand-01 cam_site01_1 --json
rl-ctl edge ptz ready site-01-a1b2c3d4 cam-1 --json
rl-ctl edge ptz nudge site-01-a1b2c3d4 cam-1 --pan 0.4 --duration-ms 300 --json`,
          },
        ],
      },
      {
        id: 'schedule-lockdown',
        title: 'Расписание окон и аварийная блокировка',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Окна доступа, ручное переопределение и lockdown',
            code: `# Ограничить работу по будням с 09:00 до 18:00
rl-ctl schedule set stand-01 r_123456 --window mon-fri/09:00-18:00 --json

# Временно закрыть доступ на 30 минут
rl-ctl schedule override stand-01 r_123456 --mode closed --minutes 30 --json

# Аварийная блокировка всего стенда на 1 час
rl-ctl stands lockdown stand-01 --minutes 60 --json
rl-ctl stands unlock stand-01 --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-stand-schedule.webp',
            label: 'RemoteLab HUB · Время и роли',
            alt: 'Временная шкала расписания доступа для ролей в RemoteLab HUB',
            caption: 'Временная шкала стенда: окна доступа по ролям, постоянный доступ для инженеров и журнал посещаемости.',
          },
        ],
      },
    ],
  },
  {
    id: 'audit-sessions',
    title: 'Контроль сессий и журнал аудита',
    groupTitle: 'Установка и настройка',
    summary:
      'Наблюдение за активными и завершёнными туннелями Trakt, мгновенный разрыв соединений (Kill-Switch), работа с единым журналом аудита HUB (фильтры по области, кириллице и периоду) и выгрузка CSV для отчётности.',
    sections: [
      {
        id: 'unified-audit',
        title: 'Единый журнал аудита HUB',
        blocks: [
          {
            type: 'p',
            content: [
              'Раздел «Журнал» собирает в одном месте события всех стендов, операции с пользователями и ролями IAM, туннелями Trakt, площадками Edge и системными настройками HUB.',
            ],
          },
          {
            type: 'ul',
            items: [
              ['Фильтрация по области (', { code: 'all' }, ', ', { code: 'global' }, ' или конкретный стенд), периоду (', { code: '24ч / 7д / 30д / Все' }, ' или даты ', { code: 'YYYY-MM-DD' }, ') и пользователю.'],
              ['Корректный регистронезависимый поиск по кириллице (', { code: 'ulower' }, ') и точное сравнение дат в UTC независимо от часового пояса записей.'],
              ['Экспорт в CSV (', { code: 'UTF-8 BOM' }, ', разделитель ', { code: ';' }, ') с защитой от формул Excel.'],
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Просмотр и экспорт единого журнала из rl-ctl',
            code: `# Последние события по слову "ИНЖЕНЕР" за 7 дней
rl-ctl audit list --query "ИНЖЕНЕР" --days 7 --limit 50 --json

# Выгрузка журнала стенда за день в защищённый файл (права 0600)
rl-ctl audit export --scope stand-01 \\
  --since 2026-12-31 --until 2026-12-31 \\
  --output ./reports/audit-stand-01.csv --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-audit-log.png',
            label: 'RemoteLab HUB · Единый журнал',
            alt: 'Единый журнал событий HUB с фильтрами по области, периоду, строкой поиска и кнопкой выгрузки CSV',
            caption: 'Раздел «Журнал»: сводный поток событий со всех стендов и подсистем HUB, фильтрация, просмотр деталей в правой панели и экспорт CSV.',
          },
        ],
      },
      {
        id: 'trakt-sessions-control',
        title: 'Контроль сессий Trakt и Kill-Switch',
        blocks: [
          {
            type: 'p',
            content: [
              'В разделе «Пользователи → Сессии» отображаются активные и завершённые туннельные подключения: пользователь, цель, шлюз, количество соединений, переданные байты (↑/↓) и причина завершения.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Мониторинг, мгновенный разрыв и экспорт сессий Trakt',
            code: `# Показать все активные туннели (просроченные исключаются автоматически)
rl-ctl trakt sessions list --status active --json

# Мгновенно разорвать сессию (Kill-Switch на Gate, Connector и RL EDGE)
rl-ctl trakt sessions revoke ses_0123456789abcdef --yes --json

# Экспортировать полную историю сессий в CSV
rl-ctl trakt sessions export --status all --output ./reports/trakt-sessions.csv --json`,
          },
        ],
      },
      {
        id: 'edge-audit-log',
        title: 'Независимый журнал на RL EDGE',
        blocks: [
          {
            type: 'p',
            content: [
              'Даже при потере связи с HUB каждый шлюз площадки продолжает вести собственный журнал ',
              { code: 'audit.jsonl' },
              ' со всеми попытками подключения, отказами, видеосессиями и PTZ-командами:',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Проверка отказов и событий PTZ на площадке',
            code: `site-agent audit list --event deny --limit 30 --json
site-agent audit list --event ptz --since 2026-12-01T00:00:00Z --json`,
          },
        ],
      },
    ],
  },
  {
    id: 'operations-dr',
    title: 'Эксплуатация и восстановление',
    groupTitle: 'Установка и настройка',
    summary:
      'Регламентные операции: зашифрованные резервные копии SQLite + TLS, ротация LAB_SECRET_KEY и ключей trakt-signer, автономные окна на RL EDGE и отзыв скомпрометированных шлюзов.',
    sections: [
      {
        id: 'backup-restore',
        title: 'Резервное копирование и восстановление HUB',
        blocks: [
          {
            type: 'p',
            content: [
              'Команда ',
              { code: 'rl-ctl backup' },
              ' снимает зашифрованную WAL-безопасную копию SQLite и (с ',
              { code: '--tls-dir' },
              ') TLS-сертификатов. Файл ',
              { code: '.env' },
              ' с ',
              { code: 'LAB_SECRET_KEY' },
              ' храните отдельно от архива.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Создание архива и восстановление',
            code: `# Снять бэкап БД + TLS
rl-ctl backup --env-file ./runtime/.env \\
  --tls-dir ./runtime/tls --output ./backups/core-2026-12-31.enc --json

# Остановить lab-portal и восстановить копию
docker compose -f compose.yml stop lab-portal
rl-ctl restore --env-file ./runtime/.env \\
  --tls-dir ./runtime/tls --input ./backups/core-2026-12-31.enc --json`,
          },
          {
            type: 'callout',
            tone: 'warn',
            content: [
              'Флаг ',
              { code: '--force' },
              ' при восстановлении используйте только когда уверены, что ни один процесс не пишет в файл SQLite.',
            ],
          },
        ],
      },
      {
        id: 'key-rotation',
        title: 'Ротация LAB_SECRET_KEY и ключей trakt-signer',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Перешифрование SQLite при смене мастер-ключа',
            code: `LAB_SECRET_KEY_OLD="$OLD_KEY" LAB_SECRET_KEY="$NEW_KEY" \\
  rl-ctl rekey --env-file ./runtime/.env --json`,
          },
          {
            type: 'p',
            content: [
              'Ключи подписи билетов ',
              { code: 'trakt-signer' },
              ' поддерживают плавную ротацию без простоя: ',
              { code: 'POST /v1/rotate' },
              ' (лимит 10/мин, burst 5) создаёт новый активный ключ и сохраняет предыдущие публичные ключи (до 8 шт.) до истечения уже выданных билетов. Обновлённый набор автоматически синхронизируется с ',
              { code: 'Trakt Gate' },
              '; для Барьера №2 обновите ',
              { code: 'ticketPubKeys' },
              ' в ',
              { code: 'agent.json' },
              '.',
            ],
          },
        ],
      },
      {
        id: 'edge-maintenance',
        title: 'Окна доступа и экстренное отключение на RL EDGE',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Автономные окна и kill-switch на площадке',
            code: `# Задать расписание работы площадки
site-agent policy windows set \\
  --window mon-fri/08:00-20:00 \\
  --window sat/10:00-14:00 --json

# Мгновенно оборвать все активные TCP- и видеосессии
site-agent policy disable --json

# Сменить пароль локального WebUI (сбрасывает открытые сессии браузера)
printf '%s\\n' "$WEBUI_PASSWORD" | site-agent webui password-set --password-stdin --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/edge-windows.png',
            label: 'RL EDGE · Окна доступа',
            alt: 'Локальное расписание окон доступа на шлюзе RL EDGE с быстрыми шаблонами и кнопками управления',
            caption: 'Автономное расписание на шлюзе RL EDGE: за пределами окон сеансы принудительно закрываются независимо от центрального сервера.',
          },
        ],
      },
      {
        id: 'revoke-edge',
        title: 'Отзыв шлюза площадки',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Мгновенный отзыв ключа на HUB и очистка на площадке',
            code: `# На HUB: разрыв туннеля и отзыв ключа Ed25519
rl-ctl edge revoke site-01-a1b2c3d4 --yes --json

# На RL EDGE: удаление agent.key, ca.pem и привязки
site-agent unenroll --yes --json`,
          },
        ],
      },
    ],
  },
  {
    id: 'desktop-client',
    title: 'Десктоп-клиент RemoteLab',
    groupTitle: 'Руководство пользователя',
    summary:
      'Работа инженера и оператора в настольном приложении RemoteLab: подключение нескольких HUB, вход через Brokered PKCE S256, запуск туннелей Trakt WSS, удалённое администрирование через tgt_hub_admin, видео WebRTC и PTZ.',
    sections: [
      {
        id: 'connect-hub',
        title: 'Подключение к HUB и мульти-серверный режим',
        blocks: [
          {
            type: 'p',
            content: [
              'Одно десктоп-приложение умеет работать с несколькими серверами ',
              { code: 'RemoteLab HUB' },
              '. При добавлении адреса клиент автоматически запрашивает ',
              { code: '/api/public/client-config' },
              ', подтягивает название, логотип, режим входа (локальный / SSO) и WSS-адрес шлюза Trakt.',
            ],
          },
          {
            type: 'ul',
            items: [
              ['Все добавленные серверы сохраняются в списке — переключаться можно прямо из шапки приложения.'],
              ['При входе (', { code: 'Brokered PKCE S256' }, ') открывается системный браузер — пароль вводится только на странице HUB или корпоративного IdP.'],
              ['При использовании ', { code: 'subpath' }, ' reverse-proxy клиент автоматически сохраняет префикс пути для API и WebRTC.'],
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/desktop-client.webp',
            label: 'RemoteLab Desktop · Список стендов',
            alt: 'Главный экран десктоп-клиента RemoteLab в светлой теме с карточками стендов и статусами занятости',
            caption: 'Главный экран десктоп-клиента: доступные стенды, состав оборудования, поиск и статусы занятости.',
          },
        ],
      },
      {
        id: 'work-with-stand',
        title: 'Подключение к оборудованию и tgt_hub_admin',
        blocks: [
          {
            type: 'ol',
            items: [
              ['Выберите стенд и нажмите «Подключиться» у нужной цели (контроллер, HMI, веб-панель или SSH).'],
              ['Клиент сгенерирует эфемерную пару ключей ', { code: 'ECDSA P-256' }, ', получит подписанный билет и поднимет локальный порт через ', { code: 'Trakt WSS' }, '.'],
              ['Для монопольных целей (', { code: 'exclusive' }, ') отображается текущий оператор, чтобы исключить одновременную перезапись проекта ПЛК.'],
              ['Если на HUB включена политика ', { code: 'trakt_only' }, ', администраторы подключаются к веб-пульту через системную цель ', { code: 'tgt_hub_admin' }, ' (срок билета — до 30 минут).'],
            ],
          },
        ],
      },
      {
        id: 'video-ptz',
        title: 'Видео WebRTC и управление PTZ',
        blocks: [
          {
            type: 'p',
            content: [
              'Обзорные камеры открываются встроенным WebRTC-плеером поверх UDP напрямую от ',
              { code: 'mediamtx-public' },
              '. Если для вашей роли разрешён PTZ, в плеере появляются кнопки поворота.',
            ],
          },
          {
            type: 'p',
            content: [
              'При проблемах с отображением видео откройте локальный журнал ',
              { code: 'video.log' },
              ' и сверьтесь с разделом ',
              { link: { label: 'Видео WebRTC и камеры', pageId: 'troubleshooting', sectionId: 'video-issues' } },
              '.',
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/desktop-camera.webp',
            label: 'RemoteLab Desktop · Стенд и трансляция',
            alt: 'Экран подключённого стенда в десктоп-клиенте RemoteLab с живой трансляцией камеры и панелью управления',
            caption: 'Открытый стенд в десктоп-клиенте: состояние подключения, телеметрия и встроенное окно трансляции камеры.',
          },
        ],
      },
    ],
  },
];
