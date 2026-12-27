import type { DocPage } from '../docsTypes';

export const SETUP_DOCS: DocPage[] = [
  {
    id: 'install-hub',
    title: 'Развёртывание HUB (Core)',
    groupTitle: 'Установка и настройка',
    summary:
      'Пошаговый запуск центрального сервера RemoteLab HUB с помощью Docker Compose и утилиты rl-ctl: генерация конфигурации, первичный вход, настройка интеграций и активация лицензии.',
    sections: [
      {
        id: 'prereqs',
        title: 'Предварительные требования',
        blocks: [
          {
            type: 'ul',
            items: [
              ['Linux-сервер с установленными ', { code: 'Docker' }, ' и ', { code: 'Docker Compose' }, ' (или Windows с Docker Desktop для тестового стенда).'],
              ['Открытые порты: ', { code: '443/tcp' }, ', ', { code: '8189/udp' }, ', ', { code: '8190/udp' }, ' (см. ', { link: { label: 'матрицу портов', pageId: 'architecture', sectionId: 'ports-matrix' } }, ').'],
              ['Синхронизированное системное время (NTP/chrony, расхождение не более 30 с).'],
              ['Утилита ', { code: 'rl-ctl' }, ' (или доступ к ', { code: 'python -m lab_portal.cli' }, ').'],
            ],
          },
        ],
      },
      {
        id: 'init-and-start',
        title: 'Инициализация и запуск контейнеров',
        blocks: [
          {
            type: 'p',
            content: [
              'Команда ',
              { code: 'rl-ctl init' },
              ' создаёт ',
              { code: '.env' },
              ', ',
              { code: 'remotelab.yaml' },
              ', ключ шифрования ',
              { code: 'LAB_SECRET_KEY' },
              ', одноразовый ',
              { code: 'bootstrap.token' },
              ', конфиги MediaMTX, Nginx и самоподписанный TLS-сертификат (при указании ',
              { code: '--generate-tls-dir' },
              ').',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Генерация конфигурации и запуск HUB',
            code: `# 1. Сгенерировать конфиги и самоподписанный сертификат
rl-ctl init --non-interactive --skip-checks --docker-bridge \\
  --portal-url https://hub.example.org \\
  --generate-tls-dir ./runtime/tls \\
  --env-file ./runtime/.env --json

# 2. Запустить сервисы HUB
docker compose -f compose.yml --env-file ./runtime/.env up -d`,
          },
          {
            type: 'callout',
            tone: 'info',
            content: [
              'Повторный вызов ',
              { code: 'rl-ctl init' },
              ' сохраняет существующий ',
              { code: 'LAB_SECRET_KEY' },
              '. Чтобы не печатать одноразовый токен в терминал, по умолчанию он записывается только в файл с правами ',
              { code: '0600' },
              '.',
            ],
          },
        ],
      },
      {
        id: 'bootstrap-login',
        title: 'Первичный вход и настройка интеграций',
        blocks: [
          {
            type: 'p',
            content: [
              'После старта контейнеров войдите по одноразовому ',
              { code: 'bootstrap.token' },
              ', примените базовые параметры организации и интеграций (OIDC/Boundary), а затем проверьте готовность всех подсистем.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Авторизация, настройка и активация лицензии',
            code: `# Вход в CLI по одноразовому bootstrap.token (сохраняет сессию 0600)
rl-ctl auth login \\
  --url https://hub.example.org \\
  --ca-cert ./runtime/tls/fullchain.pem \\
  --bootstrap-token-stdin --json < ./bootstrap.token

# Передача параметров организации и служебной учётки Boundary
printf '%s\\n' "$BND_SVC_PASS" | rl-ctl setup set \\
  --org-name "Организация" --org-slug org-main \\
  --portal-url https://hub.example.org \\
  --boundary-url https://boundary.example.org \\
  --org-id o_123456 \\
  --service-auth-method ampw_svc --service-login portal-svc \\
  --service-password-stdin --apply true --json

# Активация офлайн-лицензии Ed25519 (если используется лицензирование)
rl-ctl license apply --file ./remotelab.lic --json`,
          },
        ],
      },
      {
        id: 'verify-hub',
        title: 'Проверка готовности HUB',
        blocks: [
          {
            type: 'p',
            content: [
              'Выполните две проверки: внутреннюю проверку интеграций на сервере и комплексную диагностику хоста + API.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Самодиагностика Core-сервера',
            code: `rl-ctl setup check --json
rl-ctl doctor --env-file ./runtime/.env --remote --json`,
          },
          {
            type: 'p',
            content: [
              'Обе команды возвращают код ',
              { code: '0' },
              ' при полной готовности. При коде ',
              { code: '5' },
              ' см. раздел ',
              { link: { label: 'Устранение неисправностей', pageId: 'troubleshooting', sectionId: 'hub-issues' } },
              '.',
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-setup.webp',
            label: 'RemoteLab HUB · Настройка HUB',
            alt: 'Экран настройки сервера RemoteLab HUB с полями организации, публичного URL и вкладками доступа, лицензии и диагностики',
            caption: 'Веб-интерфейс HUB после настройки: параметры организации и публичного URL, а также вкладки интеграции (OIDC / Boundary), лицензии и диагностики.',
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
      'Полный цикл ввода площадки в эксплуатацию: выпуск кода привязки на HUB, подключение шлюза site-agent, добавление устройств и камер, включение политики и синхронизация со стендом.',
    sections: [
      {
        id: 'flow-diagram',
        title: 'Последовательность подключения площадки',
        blocks: [
          {
            type: 'diagram',
            id: 'connection-flow',
            caption: 'Четыре шага от выпуска одноразового кода на HUB до готового доступа пользователей к стенду.',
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
              'Ответ содержит одноразовый ',
              { code: 'code' },
              ', а также готовые адреса ',
              { code: 'portalUrl' },
              ' и ',
              { code: 'hubUrl' },
              '. В веб-интерфейсе этот же пакет можно скопировать одной кнопкой и вставить в любое поле мастера настройки RL EDGE.',
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-edge-sites.webp',
            label: 'RemoteLab HUB · Edge площадки',
            alt: 'Список подключённых площадок RL EDGE в веб-интерфейсе RemoteLab HUB со статусами онлайн',
            caption: 'Раздел «Edge площадки» на HUB: статус обратных туннелей, число опубликованных устройств и камер, версия агента и кнопка подключения новой площадки.',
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
            code: `# Привязка шлюза по одноразовому коду (код передаётся через stdin)
printf '%s\\n' "$ENROLL_CODE" | site-agent enroll \\
  --portal https://hub.example.org \\
  --hub wss://hub.example.org/edge/v1/connect \\
  --site site-01 \\
  --ca-cert /etc/remotelab/ca.pem \\
  --code-stdin --json

# Ожидание установления туннеля (вместо sleep в скриптах)
site-agent wait --connected --timeout 30s --json`,
          },
          {
            type: 'callout',
            tone: 'tip',
            content: [
              'Если HUB использует доверенный публичный TLS-сертификат, флаг ',
              { code: '--ca-cert' },
              ' можно опустить. Для внутреннего или самоподписанного CA передайте путь к PEM-файлу.',
            ],
          },
        ],
      },
      {
        id: 'add-devices',
        title: 'Шаг 3. Регистрация целей и камер на площадке',
        blocks: [
          {
            type: 'p',
            content: [
              'Добавьте контроллеры, веб-панели, SSH/TCP-сервисы и IP-камеры в локальный белый список шлюза, затем сразу проверьте их доступность.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Настройка цели (пример: контроллер S7) и камеры (ONVIF/RTSP)',
            code: `# Узнать активные сетевые интерфейсы площадки
site-agent network interfaces --json

# Добавить цель в allow-лист и проверить связь
site-agent targets set \\
  --id plc-1 --host 192.168.50.10 --port 102 \\
  --kind s7 --name "Контроллер 1" --s7-rack 0 --s7-slot 1 --json
site-agent targets probe --id plc-1 --s7 --json

# Найти IP-камеры, сохранить параметры и проверить кодек H.264
site-agent cameras discover --interface wlan0 --timeout 4s --json
printf '%s\\n' "$CAM_PASSWORD" | site-agent cameras set \\
  --id cam-1 --host 192.168.60.20 --rtsp-port 554 --rtsp-path stream1 \\
  --onvif-port 2020 --username admin --password-stdin --transport udp \\
  --interface wlan0 --publish true --json
site-agent cameras probe cam-1 --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/edge-equipment.webp',
            label: 'RL EDGE · Оборудование площадки',
            alt: 'Белый список сетевых устройств и IP-камеры в локальном веб-пульте шлюза RL EDGE',
            caption: 'Локальный веб-пульт шлюза RL EDGE: единый белый список TCP-целей и IP-камер с проверкой доступности и статусом публикации видеопотока.',
          },
        ],
      },
      {
        id: 'enable-and-sync',
        title: 'Шаг 4. Включение политики и синхронизация со стендом',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Включение доступа на шлюзе и публикация целей в HUB',
            code: `# На площадке RL EDGE: разрешить удалённый доступ (с учётом окон)
site-agent policy enable --json
site-agent doctor --probe-devices --json

# На HUB: дождаться онлайна и синхронизировать цели со стендом
rl-ctl edge wait site-01 --timeout 30s --json
rl-ctl edge sync stand-01 --site site-01 --json`,
          },
        ],
      },
    ],
  },
  {
    id: 'stands-access',
    title: 'Стенды, роли и расписание',
    groupTitle: 'Установка и настройка',
    summary:
      'Публикация оборудования в стендах, настройка монопольного доступа, привязка push-камер и PTZ, выдача ролей и управление расписанием окон.',
    sections: [
      {
        id: 'create-stand',
        title: 'Создание стенда и публикация целей',
        blocks: [
          {
            type: 'p',
            content: [
              'Стенд объединяет цели и камеры для конкретной лаборатории или участка. Можно создать новый стенд (вместе с проектом Boundary) или привязать уже существующий через ',
              { code: 'stands link' },
              '.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Создание стенда и публикация цели с монопольным режимом',
            code: `rl-ctl stands create \\
  --id stand-01 --name "Стенд 1" --description "Тестовый стенд площадки 1" --json

rl-ctl targets set stand-01 \\
  --name plc-1 --address 192.168.50.10 --port 102 \\
  --kind plc --app s7 --exclusive true --json

# Проверка доступности всех целей стенда со стороны HUB
rl-ctl targets probe stand-01 --json`,
          },
          {
            type: 'p',
            content: [
              'Поддерживаемые режимы клиента (',
              { code: '--app' },
              '): ',
              { code: 's7' },
              ', ',
              { code: 'opcua' },
              ', ',
              { code: 'http' },
              ', ',
              { code: 'https' },
              ', ',
              { code: 'ssh' },
              ', ',
              { code: 'rdp' },
              ', ',
              { code: 'tcp' },
              '.',
            ],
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
        id: 'attach-cameras',
        title: 'Подключение push-камер и PTZ',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            title: 'Привязка камеры шлюза к стенду и проверка',
            code: `rl-ctl cameras set stand-01 \\
  --mode push --name "Обзорная камера 1" \\
  --agent-id site-01-a1b2c3d4 --agent-camera cam-1 \\
  --has-ptz true --json

rl-ctl cameras check stand-01 cam_site01_1 --json

# Проверка и тестовый поворот PTZ
rl-ctl edge ptz ready site-01-a1b2c3d4 cam-1 --json
rl-ctl edge ptz nudge site-01-a1b2c3d4 cam-1 --pan 0.4 --duration-ms 300 --json`,
          },
        ],
      },
      {
        id: 'roles-schedule',
        title: 'Роли доступа и расписание окон',
        blocks: [
          {
            type: 'p',
            content: [
              'Создайте роль стенда с нужным уровнем доступа к целям (',
              { code: 'connect' },
              ' или ',
              { code: 'view' },
              '), добавьте участников и при необходимости ограничьте работу расписанием.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Настройка роли, расписания и ручного переопределения',
            code: `# Создать роль доступа к цели ttcp_abc
rl-ctl roles create --stand stand-01 \\
  --name "Операторы" --access ttcp_abc=connect --members u_operator1 --json

# Ограничить доступ по будням с 09:00 до 18:00
rl-ctl schedule set stand-01 r_123456 --window mon-fri/09:00-18:00 --json

# Временно закрыть доступ на 30 минут (override)
rl-ctl schedule override stand-01 r_123456 --mode closed --minutes 30 --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/hub-stand-schedule.webp',
            label: 'RemoteLab HUB · Время и роли',
            alt: 'Временная шкала расписания доступа для ролей Операторы, Инженеры и Наблюдатели в RemoteLab HUB',
            caption: 'Временная шкала стенда: окна доступа по ролям, постоянный доступ для инженеров и журнал посещаемости.',
          },
        ],
      },
      {
        id: 'lockdown',
        title: 'Аварийная блокировка стенда',
        blocks: [
          {
            type: 'p',
            content: [
              'Если требуется немедленно остановить работу на стенде, используйте блокировку ',
              { code: 'lockdown' },
              ': все активные сессии управляемых ролей завершаются автоматически.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Блокировка и разблокировка стенда',
            code: `rl-ctl stands lockdown stand-01 --minutes 60 --json
rl-ctl stands unlock stand-01 --json`,
          },
        ],
      },
    ],
  },
  {
    id: 'operations-dr',
    title: 'Обслуживание и восстановление',
    groupTitle: 'Установка и настройка',
    summary:
      'Регламентные операции эксплуатации: резервное копирование и восстановление HUB, ротация ключа шифрования, локальные окна на RL EDGE, отзыв шлюзов и разбор журнала audit.jsonl.',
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
              ' создаёт зашифрованный WAL-безопасный снимок базы SQLite и (с ',
              { code: '--tls-dir' },
              ') TLS-сертификатов. Файл ',
              { code: '.env' },
              ' с ключом ',
              { code: 'LAB_SECRET_KEY' },
              ' в архив не входит — храните его отдельно в защищённом хранилище.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Создание и восстановление резервной копии',
            code: `# Создание архива БД + TLS
rl-ctl backup --env-file ./runtime/.env \\
  --tls-dir ./runtime/tls --output ./backups/core-2026-12-27.enc --json

# Перед восстановлением остановите lab-portal
docker compose -f compose.yml stop lab-portal

rl-ctl restore --env-file ./runtime/.env \\
  --tls-dir ./runtime/tls --input ./backups/core-2026-12-27.enc --json`,
          },
          {
            type: 'callout',
            tone: 'warn',
            content: [
              'Используйте флаг ',
              { code: '--force' },
              ' при восстановлении только если уверены, что ни один процесс не пишет в файл SQLite.',
            ],
          },
        ],
      },
      {
        id: 'rekey',
        title: 'Ротация ключа LAB_SECRET_KEY',
        blocks: [
          {
            type: 'p',
            content: [
              'Чтобы сменить ключ шифрования секретов в БД без потери паролей камер и настроек, выполните ',
              { code: 'rekey' },
              ' при остановленном портале:',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Перешифрование секретов в SQLite',
            code: `LAB_SECRET_KEY_OLD="$OLD_KEY" LAB_SECRET_KEY="$NEW_KEY" \\
  rl-ctl rekey --env-file ./runtime/.env --json`,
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
            title: 'Автономное управление доступом на площадке',
            code: `# Задать расписание работы площадки
site-agent policy windows set --window mon-fri/08:00-20:00 --window sat/10:00-14:00 --json

# Немедленно оборвать все активные TCP- и видеосессии
site-agent policy disable --json

# Смена пароля локального WebUI (сбрасывает открытые браузерные сессии)
printf '%s\\n' "$WEBUI_PASSWORD" | site-agent webui password-set --password-stdin --json`,
          },
          {
            type: 'screenshot',
            src: './assets/docs/edge-windows.webp',
            label: 'RL EDGE · Окна доступа',
            alt: 'Локальное расписание окон доступа на шлюзе RL EDGE с быстрыми шаблонами и таблицей интервалов',
            caption: 'Автономное расписание на самом шлюзе RL EDGE: за пределами заданных интервалов удалённые сеансы закрываются независимо от HUB.',
          },
        ],
      },
      {
        id: 'revoke-and-audit',
        title: 'Отзыв шлюза и анализ audit.jsonl',
        blocks: [
          {
            type: 'p',
            content: [
              'При замене или компрометации хоста площадки отзовите ключ на HUB и очистите локальную привязку на шлюзе:',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Отзыв шлюза и просмотр локального аудита',
            code: `# На HUB: мгновенный разрыв туннеля и отзыв ключа
rl-ctl edge revoke site-01-a1b2c3d4 --yes --json

# На RL EDGE: очистка agent.key, ca.pem и привязки
site-agent unenroll --yes --json

# Проверка отказов доступа в журнале площадки
site-agent audit list --limit 20 --event deny --since 2026-12-01T00:00:00Z --json`,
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
      'Работа конечного пользователя в приложении RemoteLab: подключение к одному или нескольким HUB, запуск туннелей к оборудованию, живое видео WebRTC с PTZ и базовая диагностика.',
    sections: [
      {
        id: 'connect-hub',
        title: 'Подключение к HUB и несколько серверов',
        blocks: [
          {
            type: 'p',
            content: [
              'Одно десктоп-приложение может работать с несколькими серверами ',
              { code: 'RemoteLab HUB' },
              '. При вводе адреса клиент автоматически запрашивает ',
              { code: '/api/public/client-config' },
              ' и подтягивает название, логотип и параметры входа выбранного HUB.',
            ],
          },
          {
            type: 'ul',
            items: [
              ['Подключённые HUB сохраняются в списке — переключение доступно по клику на название/значок сервера в шапке клиента.'],
              ['Старые серверы остаются в памяти до явного удаления пользователем.'],
              ['Если HUB размещён на подпути (subpath reverse-proxy), клиент автоматически сохраняет префикс адреса для API и WebRTC.'],
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/desktop-client.webp',
            label: 'RemoteLab Desktop · Список стендов',
            alt: 'Главный экран десктоп-клиента RemoteLab в светлой теме с карточками восьми стендов и статусами занятости',
            caption: 'Главный экран десктоп-клиента RemoteLab: доступные стенды с составом оборудования, поиском и актуальными статусами занятости.',
          },
        ],
      },
      {
        id: 'work-with-stand',
        title: 'Подключение к оборудованию стенда',
        blocks: [
          {
            type: 'ol',
            items: [
              ['Выполните вход через браузер (OIDC / Boundary) — приложение вернётся к списку доступных стендов.'],
              ['Выберите нужный стенд и нажмите «Подключиться» рядом с целью (контроллер, HMI, веб-панель или SSH).'],
              ['Клиент поднимет защищённую локальную сессию (локальный порт на ', { code: '127.0.0.1' }, ' либо эмулируемый адрес, заданный администратором стенда).'],
              ['По завершении работы закройте сессию — временный билет автоматически истекает.'],
            ],
          },
          {
            type: 'callout',
            tone: 'info',
            content: [
              'Для монопольных целей (',
              { code: 'exclusive' },
              ') интерфейс показывает, кто сейчас работает с устройством, чтобы операторы не перезаписывали конфигурацию одновременно.',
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
              'Камеры стенда открываются встроенным WebRTC-плеером. Видеопоток H.264 доставляется по UDP напрямую от ',
              { code: 'mediamtx-public' },
              '. Если для вашей роли разрешён PTZ, в плеере появляются кнопки поворота.',
            ],
          },
          {
            type: 'p',
            content: [
              'Если вместо видео отображается чёрный экран или сообщение об ошибке авторизации трансляции, откройте локальный файл журнала ',
              { code: 'video.log' },
              ' и сверьтесь с разделом ',
              { link: { label: 'Проблемы с WebRTC-видео', pageId: 'troubleshooting', sectionId: 'video-issues' } },
              '.',
            ],
          },
          {
            type: 'screenshot',
            src: './assets/docs/desktop-camera.webp',
            label: 'RemoteLab Desktop · Стенд и трансляция',
            alt: 'Экран подключённого стенда в десктоп-клиенте RemoteLab в светлой теме с живой трансляцией камеры и панелью управления',
            caption: 'Открытый стенд в десктоп-клиенте: состояние подключения, разделы телеметрии OPC UA, диагностики и встроенное окно трансляции с обзорной камеры.',
          },
        ],
      },
    ],
  },
];
