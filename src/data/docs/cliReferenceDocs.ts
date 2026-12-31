import type { DocPage } from '../docsTypes';

export const CLI_REFERENCE_DOCS: DocPage[] = [
  {
    id: 'cli-conventions',
    title: 'Контракт CLI и коды возврата',
    groupTitle: 'Справочник CLI',
    summary:
      'Единые правила работы консольных утилит rl-ctl и site-agent: режимы выполнения, профиль сессии 0600, формат JSON-конверта, защита секретов и таблица кодов возврата.',
    sections: [
      {
        id: 'modes',
        title: 'Контуры и режимы выполнения',
        blocks: [
          {
            type: 'table',
            headers: ['Утилита', 'Режим', 'Как работает'],
            rows: [
              [
                [{ code: 'rl-ctl' }],
                [{ strong: 'Хост' }],
                ['Команды ', { code: 'init' }, ', ', { code: 'apply' }, ', ', { code: 'doctor' }, ', ', { code: 'user reset-mfa' }, ', ', { code: 'backup' }, ', ', { code: 'restore' }, ', ', { code: 'rekey' }, ' работают локально с файлами и SQLite даже при остановленном портале.'],
              ],
              [
                [{ code: 'rl-ctl' }],
                [{ strong: 'API' }],
                ['Все управляющие команды и ', { code: 'doctor --remote' }, ' обращаются по HTTP(S) к живому ', { code: 'lab-portal' }, '. Системные прокси и авторедиректы отключены.'],
              ],
              [
                [{ code: 'site-agent' }],
                [{ strong: 'Live' }],
                ['При запущенном агенте CLI работает через локальный API (', { code: 'cli-control.json' }, ' + ', { code: 'cli.token' }, ') — изменения применяются немедленно.'],
              ],
              [
                [{ code: 'site-agent' }],
                [{ strong: 'Offline' }],
                ['Когда служба остановлена, правки пишутся в ', { code: 'agent.json' }, '. При ошибке ', { code: 'cli.token' }, ' отката в Offline нет (fail-closed, код ', { code: '3' }, ').'],
              ],
            ],
          },
        ],
      },
      {
        id: 'auth-and-globals',
        title: 'Авторизация и глобальные флаги rl-ctl',
        blocks: [
          {
            type: 'ul',
            items: [
              [{ strong: 'Профиль сессии (0600):' }, ' хранится в файле с правами только для владельца (на Linux отказ при правах шире ', { code: '0600' }, ' или при symlink) и строго изолирован по origin (', { code: 'scheme + host + port' }, ').'],
              [{ strong: 'Защита TLS:' }, ' флаг ', { code: '--insecure-tls' }, ' никогда не сохраняется в профиль сессии. Незашифрованный ', { code: 'http://' }, ' разрешён только для loopback.'],
              [{ strong: 'Глобальные флаги:' }, ' ', { code: '--url' }, ', ', { code: '--ca-cert' }, ', ', { code: '--insecure-tls' }, ', ', { code: '--session-file' }, ', ', { code: '--json' }, '.'],
              [{ strong: 'Экспорт файлов:' }, ' команды ', { code: 'export' }, ' пишут CSV атомарно с правами ', { code: '0600' }, ' и отказываются перезаписывать symlink или каталог.'],
            ],
          },
        ],
      },
      {
        id: 'json-envelope',
        title: 'Формат JSON-ответа',
        blocks: [
          {
            type: 'code',
            language: 'json',
            title: 'Конверт успешного ответа и ошибки (--json)',
            code: `// Успех (API-команды rl-ctl и site-agent)
{
  "ok": true,
  "data": { "mode": "live", "connected": true }
}

// Ошибка
{
  "ok": false,
  "error": {
    "code": "validation_failed",
    "message": "описание причины",
    "exitCode": 2
  }
}`,
          },
        ],
      },
      {
        id: 'exit-codes',
        title: 'Единые коды возврата',
        blocks: [
          {
            type: 'table',
            headers: ['Код', 'Значение', 'Когда возвращается'],
            rows: [
              [[{ code: '0' }], ['Успех'], ['Операция выполнена или целевое состояние уже достигнуто.']],
              [[{ code: '2' }], ['Ошибка ввода'], ['Неверные флаги, битый JSON, невалидный ID, нет ', { code: '--yes' }, ', попытка записи в symlink.']],
              [[{ code: '3' }], ['Ошибка доступа'], ['Нет авторизации, неверный пароль, требуется ', { code: '--totp-code' }, ', небезопасный файл сессии.']],
              [[{ code: '4' }], ['Не найдено / конфликт'], ['Объект не найден или конфликт (например, удаление последнего суперадмина).']],
              [[{ code: '5' }], ['Ошибка среды / сети'], ['Таймаут ', { code: 'wait' }, ', сбой связи, провал ', { code: 'doctor' }, ' или ', { code: 'probe' }, '.']],
            ],
          },
        ],
      },
      {
        id: 'secrets-rule',
        title: 'Правило передачи секретов',
        blocks: [
          {
            type: 'p',
            content: [
              'Ни одна команда не принимает пароли, коды привязки или OIDC-секреты в аргументах командной строки. Передавайте их только через ',
              { code: '--password-stdin' },
              ', ',
              { code: '--oidc-client-secret-stdin' },
              ', ',
              { code: '--bootstrap-token-stdin' },
              ', ',
              { code: '--token-stdin' },
              ', ',
              { code: '--code-stdin' },
              ' или ',
              { code: '--file' },
              '.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'cli-hub',
    title: 'Справочник rl-ctl',
    groupTitle: 'Справочник CLI',
    summary:
      'Полный актуальный справочник серверной утилиты rl-ctl: хостовые операции, локальный вход с 2FA, настройки Trakt и политик сессий, IAM Core (users / iam roles / iam targets), контроль сессий Trakt, единый аудит, лицензии и шлюзы.',
    intro: [
      {
        type: 'callout',
        tone: 'tip',
        content: [
          'Все деструктивные операции (',
          { code: 'delete' },
          ', ',
          { code: 'revoke' },
          ', ',
          { code: 'remove' },
          ') требуют явного флага ',
          { code: '--yes' },
          '. Контракт и коды возврата — в разделе ',
          { link: { label: 'Контракт CLI и коды возврата', pageId: 'cli-conventions' } },
          '.',
        ],
      },
    ],
    sections: [
      {
        id: 'host-cmds',
        title: 'Хостовые команды',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'init' }], [{ code: 'rl-ctl init [--topology single|split-gate|split-core] [--auth-mode ...] [--tunnel-mode trakt_wss] [--superadmin-login ...] [--superadmin-password-stdin] [--json]' }], ['Генерация ', { code: '.env' }, ', конфигов MediaMTX/Nginx/Caddy, ключа шифрования и первого суперадмина.']],
              [[{ code: 'apply' }], [{ code: 'rl-ctl apply [--env-file .env] [--config-file ...] [--json]' }], ['Идемпотентное применение YAML-конфигурации с сохранением всех секретов.']],
              [[{ code: 'doctor' }], [{ code: 'rl-ctl doctor [--env-file .env] [--remote] [--json]' }], ['Проверка файлов, прав, SQLite (WAL), ключей, а с ', { code: '--remote' }, ' — живого API и шлюзов.']],
              [[{ code: 'user reset-mfa' }], [{ code: 'rl-ctl user reset-mfa <login> [--env-file .env] [--json]' }], ['Аварийный сброс 2FA (TOTP) в SQLite с отзывом всех сессий пользователя.']],
              [[{ code: 'backup' }], [{ code: 'rl-ctl backup --output <file> [--tls-dir <dir>] [--json]' }], ['Зашифрованная WAL-безопасная резервная копия SQLite и TLS.']],
              [[{ code: 'restore' }], [{ code: 'rl-ctl restore --input <file> [--tls-dir <dir>] [--force] [--json]' }], ['Проверка целостности и атомарное восстановление БД и TLS.']],
              [[{ code: 'rekey' }], [{ code: 'rl-ctl rekey [--env-file .env] [--db <path>] [--json]' }], ['Перешифрование секретов SQLite на новый ', { code: 'LAB_SECRET_KEY' }, '.']],
              [[{ code: 'docs-gen' }], [{ code: 'rl-ctl docs-gen [--out docs] [--check] [--json]' }], ['Генерация и проверка актуальности справочных блоков CLI в репозитории.']],
            ],
          },
        ],
      },
      {
        id: 'auth-setup-cmds',
        title: 'Вход, настройки HUB и лицензия',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'auth login' }], [{ code: 'rl-ctl auth login --url <url> (--login <user> --password-stdin [--totp-code <code>] | --bootstrap-token-stdin | --token-stdin) [--json]' }], ['Вход локально (с 2FA), по bootstrap-токену или внешнему токену; сохраняет сессию ', { code: '0600' }, '.']],
              [[{ code: 'auth whoami' }], [{ code: 'rl-ctl auth whoami [--json]' }], ['Текущий пользователь, права и список доступных стендов.']],
              [[{ code: 'auth logout' }], [{ code: 'rl-ctl auth logout [--json]' }], ['Завершение сессии на сервере и удаление локального файла сессии.']],
              [[{ code: 'setup show' }], [{ code: 'rl-ctl setup show [--json]' }], ['Текущий режим входа/туннеля, WSS-адрес, политики сессий и статус интеграций без секретов.']],
              [[{ code: 'setup set' }], [{ code: 'rl-ctl setup set [--auth-mode ...] [--broker-wss-url ...] [--web-admin-access public|trakt_only] [--trakt-pin-client-ip true|false] [--trakt-default-ticket-ttl 300..14400] [--session-hours ...] [--idle-minutes ...] [--oidc-client-secret-stdin] [--json]' }], ['Обновление настроек HUB, OIDC и политик безопасности Trakt.']],
              [[{ code: 'setup check' }], [{ code: 'rl-ctl setup check [--json]' }], ['Живая проверка БД, лицензии, ', { code: 'trakt-signer' }, ', ', { code: 'edge-hub' }, ', MediaMTX и OIDC.']],
              [[{ code: 'license show' }], [{ code: 'rl-ctl license show [--json]' }], ['Статус лицензии Ed25519, срок действия и счётчики площадок и стендов.']],
              [[{ code: 'license apply' }], [{ code: 'rl-ctl license apply (--file <path> | --stdin) [--json]' }], ['Активация лицензии ', { code: '.lic' }, ' и синхронизация с ', { code: 'edge-hub' }, '.']],
            ],
          },
        ],
      },
      {
        id: 'iam-cmds',
        title: 'Пользователи, роли и цели IAM Core',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'users list' }], [{ code: 'rl-ctl users list [--source all|local|oidc] [--json]' }], ['Список учётных записей с фильтром источника.']],
              [[{ code: 'users create' }], [{ code: 'rl-ctl users create --login <l> --name <n> [--email ...] [--super-admin] [--password-stdin] [--json]' }], ['Создаёт локального пользователя (без пароля автоматически выпускает приглашение на 1 ч).']],
              [[{ code: 'users update' }], [{ code: 'rl-ctl users update <usr_...> [--name ...] [--email ...] [--super-admin true|false] [--disabled true|false] [--json]' }], ['Обновляет профиль, блокирует или меняет роль суперадмина.']],
              [[{ code: 'users invite' }], [{ code: 'rl-ctl users invite <usr_...> [--json]' }], ['Выпускает новое одноразовое приглашение для локального пользователя.']],
              [[{ code: 'users delete' }], [{ code: 'rl-ctl users delete <usr_...> --yes [--json]' }], ['Удаляет пользователя и отзывает его сессии (последнего суперадмина удалить нельзя).']],
              [[{ code: 'iam roles list' }], [{ code: 'rl-ctl iam roles list [--stand <id>] [--json]' }], ['Список нативных ролей IAM, групп SSO, участников и грантов.']],
              [[{ code: 'iam roles create' }], [{ code: 'rl-ctl iam roles create --name <n> [--stand <id>] [--claims g1,g2] [--portal-admin] [--grants tgt=connect] [--members usr_...] [--json]' }], ['Создаёт нативную роль IAM (прямой грант на ', { code: 'tgt_hub_admin' }, ' запрещён).']],
              [[{ code: 'iam roles update' }], [{ code: 'rl-ctl iam roles update <rol_...> [--name ...] [--claims ...] [--portal-admin true|false] [--grants ...] [--members ...] [--json]' }], ['Обновляет параметры, SSO-группы и права роли IAM.']],
              [[{ code: 'iam roles members' }], [{ code: 'rl-ctl iam roles members <rol_...> [--add u1,u2] [--remove u3] [--set u1,u2] [--json]' }], ['Управляет ручным составом участников роли IAM.']],
              [[{ code: 'iam roles delete' }], [{ code: 'rl-ctl iam roles delete <rol_...> --yes [--json]' }], ['Удаляет нативную роль IAM.']],
              [[{ code: 'iam targets list' }], [{ code: 'rl-ctl iam targets list [--stand <id>] [--include-system] [--json]' }], ['Список целей IAM (с системным ', { code: 'tgt_hub_admin' }, ' при ', { code: '--include-system' }, ').']],
              [[{ code: 'iam targets create' }], [{ code: 'rl-ctl iam targets create --stand <id> --name <slug> --label <title> [--kind ...] [--agent-id ...] [--edge-target-id ...] [--exclusive true|false] [--json]' }], ['Публикует цель доступа в стенде HUB.']],
              [[{ code: 'iam targets update' }], [{ code: 'rl-ctl iam targets update <tgt_...> [--label ...] [--address ...] [--port ...] [--exclusive ...] [--max-conns ...] [--json]' }], ['Обновляет параметры цели доступа (кроме ', { code: 'tgt_hub_admin' }, ').']],
              [[{ code: 'iam targets delete' }], [{ code: 'rl-ctl iam targets delete <tgt_...> --yes [--json]' }], ['Удаляет цель доступа IAM.']],
            ],
          },
        ],
      },
      {
        id: 'trakt-audit-cmds',
        title: 'Сессии Trakt и единый журнал аудита',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'trakt sessions list' }], [{ code: 'rl-ctl trakt sessions list [--status active|terminated|all] [--query <text>] [--limit 200] [--json]' }], ['Активные и завершённые туннельные сессии Trakt (просроченные исключаются из ', { code: 'active' }, ').']],
              [[{ code: 'trakt sessions revoke' }], [{ code: 'rl-ctl trakt sessions revoke <ses_...> --yes [--json]' }], ['Немедленно разрывает сессию на Gate, Connector и RL EDGE.']],
              [[{ code: 'trakt sessions export' }], [{ code: 'rl-ctl trakt sessions export [--status all|active|terminated] [--query <text>] [--output <path|->] [--json]' }], ['Выгрузка истории сессий Trakt в CSV (14 колонок, ', { code: '0600' }, ').']],
              [[{ code: 'audit list' }], [{ code: 'rl-ctl audit list [--scope all|global|<stand>] [--query <text>] [--actor <name>] [--days <n>] [--since <d>] [--until <d>] [--json]' }], ['Единый журнал событий HUB с поддержкой кириллицы и часовых поясов.']],
              [[{ code: 'audit export' }], [{ code: 'rl-ctl audit export [--scope ...] [--query ...] [--days <n>] [--output <path|->] [--json]' }], ['Выгрузка единого журнала в CSV (UTF-8 BOM, ', { code: ';' }, ', защита от формул).']],
            ],
          },
        ],
      },
      {
        id: 'edge-cmds',
        title: 'Управление Edge-шлюзами',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'edge enroll-create' }], [{ code: 'rl-ctl edge enroll-create --site <slug> [--label <title>] [--ttl-minutes 30] [--json]' }], ['Выпускает одноразовый код привязки для новой площадки.']],
              [[{ code: 'edge list' }], [{ code: 'rl-ctl edge list [--json]' }], ['Список шлюзов, статус ', { code: 'online' }, ', цели и камеры.']],
              [[{ code: 'edge wait' }], [{ code: 'rl-ctl edge wait <site-or-agent-id> [--timeout 30s] [--json]' }], ['Ожидание выхода площадки в онлайн.']],
              [[{ code: 'edge discover' }], [{ code: 'rl-ctl edge discover <agent-id> [--json]' }], ['Удалённый ONVIF-поиск камер через подключённый шлюз.']],
              [[{ code: 'edge ptz ready / nudge' }], [{ code: 'rl-ctl edge ptz (ready|nudge) <agent-id> <cam-id> [--pan 0] [--tilt 0] [--duration-ms 300]' }], ['Проверка готовности и поворот PTZ-камеры.']],
              [[{ code: 'edge revoke' }], [{ code: 'rl-ctl edge revoke <agent-id> --yes [--json]' }], ['Отзывает ключ шлюза, гасит видео и разрывает туннель.']],
            ],
          },
        ],
      },
      {
        id: 'stands-cmds',
        title: 'Стенды, камеры, расписание и веб-сессии',
        blocks: [
          {
            type: 'table',
            headers: ['Группа', 'Подкоманды', 'Назначение'],
            rows: [
              [[{ code: 'stands' }], [{ code: 'list, show, create, link, update, delete, lockdown, unlock, history' }], ['Управление жизненным циклом стендов, блокировками и историей.']],
              [[{ code: 'cameras' }], [{ code: 'list, set, remove, check, scan' }], ['Привязка ', { code: 'push / pull' }, ' камер, проверка H.264 и сканирование.']],
              [[{ code: 'schedule' }], [{ code: 'show, set, clear, override' }], ['Окна доступа и временные ручные переопределения.']],
              [[{ code: 'sessions' }], [{ code: 'list, revoke' }], ['Просмотр и завершение активных браузерных сессий веб-пульта.']],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'cli-edge',
    title: 'Справочник site-agent',
    groupTitle: 'Справочник CLI',
    summary:
      'Справочник команд шлюза площадки RL EDGE (site-agent): состояние и привязка, политика доступа и локальный WebUI, белый список целей и камер, сетевые интерфейсы и локальный аудит.',
    sections: [
      {
        id: 'edge-lifecycle-cmds',
        title: 'Жизненный цикл и диагностика',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'status' }], [{ code: 'site-agent status [--json]' }], ['Режим (', { code: 'live/offline' }, '), привязка, туннель, цели, камеры и активные потоки.']],
              [[{ code: 'wait' }], [{ code: 'site-agent wait [--connected] [--timeout 30s] [--json]' }], ['Ожидание установления исходящего туннеля к Trakt Gate.']],
              [[{ code: 'doctor' }], [{ code: 'site-agent doctor [--probe-devices] [--json]' }], ['Проверка ', { code: 'agent.json' }, ', прав ', { code: '0600' }, ', ключей, туннеля и устройств.']],
              [[{ code: 'enroll' }], [{ code: 'site-agent enroll --portal <url> --hub <wss> --site <slug> --code-stdin [--ca-cert <pem>] [--json]' }], ['Генерация ключа Ed25519, привязка и запуск туннеля.']],
              [[{ code: 'unenroll' }], [{ code: 'site-agent unenroll --yes [--json]' }], ['Разрыв туннеля и удаление ', { code: 'agent.key' }, ' / ', { code: 'ca.pem' }, '.']],
            ],
          },
        ],
      },
      {
        id: 'edge-policy-cmds',
        title: 'Политика доступа и локальный WebUI',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'policy show' }], [{ code: 'site-agent policy show [--json]' }], ['Флаг ', { code: 'enabled' }, ', ', { code: 'inWindow' }, ' и расписание локальных окон.']],
              [[{ code: 'policy enable / disable' }], [{ code: 'site-agent policy (enable|disable) [--json]' }], ['Включение доступа либо мгновенный kill-switch всех TCP- и видеосессий.']],
              [[{ code: 'policy windows set / clear' }], [{ code: 'site-agent policy windows (set --window days/HH:MM-HH:MM | clear) [--json]' }], ['Локальное расписание окон доступа на площадке.']],
              [[{ code: 'webui password-set' }], [{ code: 'site-agent webui password-set --password-stdin [--json]' }], ['Задаёт пароль локального WebUI и сбрасывает браузерные сессии.']],
            ],
          },
        ],
      },
      {
        id: 'edge-devices-cmds',
        title: 'Цели, камеры, сеть и аудит',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [[{ code: 'targets list / set / remove' }], [{ code: 'site-agent targets (list | set --id ... --host ... --port ... | remove <id>) [--json]' }], ['Управление белым списком ', { code: 'allow' }, ' (в Live применяется сразу).']],
              [[{ code: 'targets probe' }], [{ code: 'site-agent targets probe (--id <id> | --host <ip> --port <p>) [--s7] [--json]' }], ['Проверка TCP-доступности и read-only статуса ПЛК S7.']],
              [[{ code: 'cameras list / set / remove' }], [{ code: 'site-agent cameras (list | set --id ... --host ... --password-stdin | remove <id>) [--json]' }], ['Регистрация IP-камер без раскрытия паролей.']],
              [[{ code: 'cameras discover / identify / probe' }], [{ code: 'site-agent cameras (discover|identify|probe) ... [--json]' }], ['ONVIF-поиск, паспорт модели/PTZ и проверка RTSP H.264.']],
              [[{ code: 'network interfaces' }], [{ code: 'site-agent network interfaces [--json]' }], ['Активные сетевые интерфейсы площадки и IPv4-подсети.']],
              [[{ code: 'audit list' }], [{ code: 'site-agent audit list [--limit 50] [--event <kind>] [--since <rfc3339>] [--json]' }], ['Локальный журнал ', { code: 'audit.jsonl' }, ' (включая события ', { code: 'deny' }, ' и ', { code: 'ptz' }, ').']],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Устранение неисправностей',
    summary:
      'Быстрая диагностика типовых сбоев: сервер HUB и лицензия, коды отказов Trakt (дрейф часов, отзыв, привязка IP), шлюзы RL EDGE, контроллеры S7 и видеопотоки WebRTC H.264.',
    sections: [
      {
        id: 'trakt-issues',
        title: 'Отказы подключения Trakt',
        blocks: [
          {
            type: 'table',
            headers: ['Код / симптом', 'Причина и решение'],
            rows: [
              [[{ code: 'clock_drift' }], ['Расхождение часов на площадке превышает ', { code: 'maxClockDriftSec' }, ' или серверное время ещё не получено. Проверьте NTP/chrony и убедитесь, что ', { code: 'HELLO_OK.ServerTime' }, ' приходит корректно.']],
              [[{ code: 'ticket_expired' }], ['Билет истёк либо часы клиента/шлюза сильно сдвинуты. Переподключитесь в десктоп-клиенте и сверьте время.']],
              [[{ code: 'session_revoked' }], ['Сессия была отозвана администратором (Kill-Switch) или отключён пользователь. Запустите новую сессию после проверки прав.']],
              [[{ code: 'ip_mismatch' }], ['Включена привязка билета к IP (', { code: 'traktPinClientIp' }, '), а клиент сменил сеть (например, Wi-Fi ↔ LTE). Перевыпустите билет с текущего адреса.']],
              [[{ code: 'HTTP 429' }, ' на ', { code: '/trakt/v1/client' }], ['Сработал rate-limit или штраф за серию неудачных попыток входа. Подождите 30 секунд и проверьте корректность учётных данных/ключей.']],
              [[{ code: 'ticket_key_revoked' }], ['Ключ ', { code: 'trakt-signer' }, ' был ротирован, а старый ключ уже удалён из ', { code: 'ticketPubKeys' }, ' на RL EDGE. Обновите список публичных ключей агента.']],
            ],
          },
        ],
      },
      {
        id: 'hub-issues',
        title: 'Сервер RemoteLab HUB',
        blocks: [
          {
            type: 'table',
            headers: ['Симптом / ошибка', 'Причина и решение'],
            rows: [
              [['Код ', { code: '3' }, ' (', { code: 'auth_required' }, ' / ', { code: 'totp_required' }, ')'], ['Выполните ', { code: 'rl-ctl auth login' }, ' (с ', { code: '--totp-code' }, ' при включённой 2FA). На Linux проверьте ', { code: 'chmod 600' }, ' на файле сессии.']],
              [[{ code: 'doctor' }, ' → ', { code: 'secret_key' }, ' / ', { code: 'database' }], ['Убедитесь, что ', { code: 'LAB_SECRET_KEY' }, ' в ', { code: '.env' }, ' совпадает с ключом шифрования SQLite.']],
              [[{ code: 'doctor' }, ' → ', { code: 'trakt_signer' }, ' / ', { code: 'edge_hub' }], ['Проверьте, что все контейнеры запущены и внутренние Bearer-токены синхронизированы.']],
              [[{ code: 'restore' }, ' сообщает о занятой БД'], ['Остановите ', { code: 'lab-portal' }, ' перед восстановлением архива.']],
            ],
          },
        ],
      },
      {
        id: 'edge-issues',
        title: 'Шлюз RL EDGE и контроллеры',
        blocks: [
          {
            type: 'table',
            headers: ['Симптом / ошибка', 'Причина и решение'],
            rows: [
              [[{ code: 'status' }, ' показывает ', { code: 'offline' }], ['Проверьте службу ', { code: 'site-agent' }, ', путь ', { code: '--config' }, ' и наличие файлов ', { code: 'cli-control.json' }, ' / ', { code: 'cli.token' }, '.']],
              [[{ code: 'wait --connected' }, ' — таймаут (код ', { code: '5' }, ')'], ['Посмотрите ', { code: 'connection.lastError' }, ' в ', { code: 'site-agent status --json' }, '. Для внутреннего CA перепривяжите шлюз с ', { code: '--ca-cert' }, '.']],
              [[{ code: 'targets probe --s7' }, ': порт открыт, нет ', { code: 'plcMode' }], ['Проверьте ', { code: '--s7-rack' }, ' / ', { code: '--s7-slot' }, ' и доступность read-only SZL-диагностики на контроллере.']],
            ],
          },
        ],
      },
      {
        id: 'video-issues',
        title: 'Видео WebRTC H.264 и камеры',
        blocks: [
          {
            type: 'table',
            headers: ['Симптом / ошибка', 'Причина и решение'],
            rows: [
              [[{ code: 'cameras probe' }, ' сообщает про ', { code: 'H.265' }], ['WebRTC поддерживает только ', { code: 'H.264' }, '. Переключите поток камеры на H.264 и повторите проверку.']],
              [[{ code: 'cameras discover' }, ' ничего не находит'], ['Проверьте интерфейсы через ', { code: 'site-agent network interfaces --json' }, ' и укажите ', { code: '--interface' }, ' или ', { code: '--cidr' }, '.']],
              [['Чёрный экран при живом соединении'], ['Убедитесь, что открыты UDP-порты ', { code: '8189/udp' }, ' и ', { code: '8190/udp' }, ', а системный фаервол не блокирует ICE-трафик.']],
            ],
          },
        ],
      },
    ],
  },
];
