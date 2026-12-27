import type { DocPage } from '../docsTypes';

export const CLI_REFERENCE_DOCS: DocPage[] = [
  {
    id: 'cli-conventions',
    title: 'Контракт CLI и коды возврата',
    groupTitle: 'Справочник CLI',
    summary:
      'Единые правила работы консольных утилит rl-ctl и site-agent: контуры и режимы выполнения, формат JSON-ответов, передача секретов и таблица кодов возврата.',
    sections: [
      {
        id: 'modes',
        title: 'Контуры и режимы выполнения',
        blocks: [
          {
            type: 'table',
            headers: ['Утилита', 'Режим / контур', 'Как работает'],
            rows: [
              [
                [{ code: 'rl-ctl' }],
                [{ strong: 'Хост' }],
                [
                  'Команды ',
                  { code: 'init' },
                  ', ',
                  { code: 'doctor' },
                  ', ',
                  { code: 'backup' },
                  ', ',
                  { code: 'restore' },
                  ', ',
                  { code: 'rekey' },
                  ' работают с локальными файлами и SQLite даже при остановленном портале.',
                ],
              ],
              [
                [{ code: 'rl-ctl' }],
                [{ strong: 'API' }],
                [
                  'Остальные команды и ',
                  { code: 'doctor --remote' },
                  ' работают по HTTP(S) API живого ',
                  { code: 'lab-portal' },
                  '. Не следуют редиректам и игнорируют системные прокси.',
                ],
              ],
              [
                [{ code: 'site-agent' }],
                [{ strong: 'Live' }],
                [
                  'Шлюз запущен: CLI обращается к локальному управляющему API через ',
                  { code: 'cli-control.json' },
                  ' и ',
                  { code: 'cli.token' },
                  '. Изменения сразу применяются к туннелю и Core.',
                ],
              ],
              [
                [{ code: 'site-agent' }],
                [{ strong: 'Offline' }],
                [
                  'Служба остановлена: правки пишутся напрямую в ',
                  { code: 'agent.json' },
                  '. При ошибке авторизации ',
                  { code: 'cli.token' },
                  ' утилита не откатывается в Offline (fail-closed, код ',
                  { code: '3' },
                  ').',
                ],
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
              [
                { strong: 'Профиль сессии (' },
                { code: '0600' },
                { strong: '):' },
                ' сохраняется в ',
                { code: '~/.remotelab/ctl-session.json' },
                ' (переопределяется ',
                { code: 'RL_SESSION_FILE' },
                ') и строго привязан к origin (scheme + host + port).',
              ],
              [
                { strong: 'Безсессионный режим:' },
                ' переменные окружения ',
                { code: 'RL_URL' },
                ', ',
                { code: 'RL_TOKEN' },
                ' или ',
                { code: 'RL_BOOTSTRAP_TOKEN' },
                ', ',
                { code: 'RL_CA_CERT' },
                ', ',
                { code: 'RL_INSECURE_TLS=1' },
                '.',
              ],
              [
                { strong: 'Глобальные флаги:' },
                ' ',
                { code: '--url' },
                ', ',
                { code: '--ca-cert' },
                ', ',
                { code: '--insecure-tls' },
                ', ',
                { code: '--session-file' },
                ', ',
                { code: '--json' },
                ' можно указывать как до подкоманды, так и после неё.',
              ],
              [
                { strong: 'Массовый ввод:' },
                ' сложные команды поддерживают ',
                { code: '--from-json <path|->' },
                ' (лимит stdin — 256 КБ); флаги CLI переопределяют поля из JSON.',
              ],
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
            title: 'Успешный ответ API-команд и формат ошибки (--json)',
            code: `// Успех (управляющие команды API и site-agent)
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
          {
            type: 'callout',
            tone: 'info',
            content: [
              'Хостовые команды ',
              { code: 'rl-ctl' },
              ' (',
              { code: 'init' },
              ', ',
              { code: 'doctor' },
              ', ',
              { code: 'backup' },
              ', ',
              { code: 'restore' },
              ', ',
              { code: 'rekey' },
              ') возвращают поля на верхнем уровне вместе с ',
              { code: '"ok": true' },
              ' для совместимости со скриптами развёртывания.',
            ],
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
              [[{ code: '2' }], ['Ошибка ввода'], ['Неверные флаги, битый JSON, невалидный параметр, не указан ', { code: '--yes' }, '.']],
              [[{ code: '3' }], ['Ошибка доступа'], ['Нет авторизации, неверный токен, небезопасные права файла сессии или ', { code: 'cli.token' }, '.']],
              [[{ code: '4' }], ['Не найдено / конфликт'], ['Объект не найден либо конфликт состояния (например, шлюз уже привязан).']],
              [[{ code: '5' }], ['Ошибка среды / сети'], ['Таймаут ', { code: 'wait' }, ', недоступен сервис/устройство, провал ', { code: 'doctor' }, ' или ', { code: 'probe' }, '.']],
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
              'Ни одна команда не принимает пароли, коды привязки или токены в открытых аргументах командной строки. Используйте флаги ',
              { code: '--bootstrap-token-stdin' },
              ', ',
              { code: '--token-stdin' },
              ', ',
              { code: '--service-password-stdin' },
              ', ',
              { code: '--code-stdin' },
              ', ',
              { code: '--password-stdin' },
              ', ',
              { code: '--file' },
              ' или переменные окружения.',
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
      'Справочник команд серверной утилиты rl-ctl: хостовые операции, вход и лицензия, управление Edge-шлюзами, стендами, целями, камерами, ролями и расписанием.',
    intro: [
      {
        type: 'callout',
        tone: 'tip',
        content: [
          'Контракт ',
          { code: '--json' },
          ', глобальные флаги и коды возврата вынесены в ',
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
              [
                [{ code: 'init' }],
                [{ code: 'rl-ctl init [--env-file .env] [--portal-url <url>] [--docker-bridge | --host-network] [--generate-tls-dir <dir>] [--non-interactive] [--json]' }],
                ['Создаёт ', { code: '.env' }, ', ', { code: 'remotelab.yaml' }, ', ', { code: 'LAB_SECRET_KEY' }, ', ', { code: 'bootstrap.token' }, ', конфиги MediaMTX/Nginx и опциональный TLS.'],
              ],
              [
                [{ code: 'doctor' }],
                [{ code: 'rl-ctl doctor [--env-file .env] [--remote] [--json]' }],
                ['Проверяет права файлов, SQLite (WAL), ключи и (с ', { code: '--remote' }, ') живой API и Edge-шлюзы.'],
              ],
              [
                [{ code: 'backup' }],
                [{ code: 'rl-ctl backup --output <file> [--env-file .env] [--db <path>] [--tls-dir <dir>] [--json]' }],
                ['Создаёт зашифрованную WAL-безопасную копию SQLite (и TLS при ', { code: '--tls-dir' }, ').'],
              ],
              [
                [{ code: 'restore' }],
                [{ code: 'rl-ctl restore --input <file> [--env-file .env] [--db <path>] [--tls-dir <dir>] [--force] [--json]' }],
                ['Проверяет ', { code: 'integrity_check' }, ' и атомарно восстанавливает БД и сертификаты.'],
              ],
              [
                [{ code: 'rekey' }],
                [{ code: 'rl-ctl rekey [--env-file .env] [--db <path>] [--json]' }],
                ['Перешифровывает поля SQLite с ', { code: 'LAB_SECRET_KEY_OLD' }, ' на ', { code: 'LAB_SECRET_KEY' }, '.'],
              ],
              [
                [{ code: 'docs-gen' }],
                [{ code: 'rl-ctl docs-gen [--out docs] [--check] [--json]' }],
                ['Проверяет или обновляет блоки ', { code: 'AUTO-CLI-SPEC' }, ' по спецификации CLI в коде.'],
              ],
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Пример ответа rl-ctl doctor --remote --json',
            code: `rl-ctl doctor --env-file ./runtime/.env --remote --json`,
          },
          {
            type: 'code',
            language: 'json',
            code: `{
  "ok": true,
  "checks": [
    { "name": "secret_key", "ok": true, "severity": "info", "detail": "задан (44 симв.)" },
    { "name": "database", "ok": true, "severity": "info", "detail": "SQLite WAL OK" },
    { "name": "remote_healthz", "ok": true, "severity": "info", "detail": "портал отвечает (ok=true)" }
  ]
}`,
          },
        ],
      },
      {
        id: 'auth-setup-cmds',
        title: 'Авторизация, настройка и лицензия',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [
                [{ code: 'auth login' }],
                [{ code: 'rl-ctl auth login --url <url> (--bootstrap-token-stdin | --token-stdin) [--ca-cert <pem>] [--json]' }],
                ['Вход по Bootstrap-токену или токену Boundary (', { code: 'at_...' }, ') с сохранением cookie (', { code: '0600' }, ').'],
              ],
              [
                [{ code: 'auth whoami' }],
                [{ code: 'rl-ctl auth whoami [--json]' }],
                ['Показывает активную сессию CLI и права пользователя.'],
              ],
              [
                [{ code: 'auth logout' }],
                [{ code: 'rl-ctl auth logout [--revoke-boundary-token] [--json]' }],
                ['Завершает сессию на сервере и удаляет локальный файл сессии.'],
              ],
              [
                [{ code: 'setup show' }],
                [{ code: 'rl-ctl setup show [--json]' }],
                ['Показывает текущие настройки интеграций без раскрытия служебного пароля.'],
              ],
              [
                [{ code: 'setup set' }],
                [{ code: 'rl-ctl setup set [--portal-url ...] [--boundary-url ...] [--org-id ...] [--service-password-stdin] [--from-json <path|->] [--json]' }],
                ['Частично или через JSON обновляет системные параметры HUB.'],
              ],
              [
                [{ code: 'setup check' }],
                [{ code: 'rl-ctl setup check [--json]' }],
                ['Проверяет связь ', { code: 'lab-portal' }, ' с БД, лицензией, ', { code: 'edge-hub' }, ', MediaMTX, OIDC и Boundary.'],
              ],
              [
                [{ code: 'license show' }],
                [{ code: 'rl-ctl license show [--json]' }],
                ['Состояние лицензии Ed25519 и текущие счётчики площадок и стендов.'],
              ],
              [
                [{ code: 'license apply' }],
                [{ code: 'rl-ctl license apply (--file <path> | --stdin) [--json]' }],
                ['Активирует подписанный ключ ', { code: '.lic' }, ' и синхронизирует его с ', { code: 'edge-hub' }, '.'],
              ],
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
              [
                [{ code: 'edge enroll-create' }],
                [{ code: 'rl-ctl edge enroll-create --site <slug> [--label <title>] [--ttl-minutes 30] [--json]' }],
                ['Выпускает одноразовый код привязки (', { code: 'code' }, ', ', { code: 'portalUrl' }, ', ', { code: 'hubUrl' }, ').'],
              ],
              [
                [{ code: 'edge list' }],
                [{ code: 'rl-ctl edge list [--json]' }],
                ['Показывает все зарегистрированные шлюзы, статус ', { code: 'online' }, ', цели и камеры.'],
              ],
              [
                [{ code: 'edge wait' }],
                [{ code: 'rl-ctl edge wait <site-or-agent-id> [--timeout 30s] [--json]' }],
                ['Ждёт выхода шлюза в статус ', { code: 'online' }, '.'],
              ],
              [
                [{ code: 'edge discover' }],
                [{ code: 'rl-ctl edge discover <agent-id> [--json]' }],
                ['Запускает удалённый ONVIF-поиск камер через указанный шлюз.'],
              ],
              [
                [{ code: 'edge sync' }],
                [{ code: 'rl-ctl edge sync <stand-id> (--agent <id> | --site <slug>) [--from-json <path|->] [--json]' }],
                ['Синхронизирует проброшенные порты ', { code: 'edge-hub' }, ' с проектом стенда в Boundary.'],
              ],
              [
                [{ code: 'edge ptz ready' }],
                [{ code: 'rl-ctl edge ptz ready <agent-id> <camera-id> [--json]' }],
                ['Проверяет готовность PTZ-привода камеры на удалённом шлюзе.'],
              ],
              [
                [{ code: 'edge ptz nudge' }],
                [{ code: 'rl-ctl edge ptz nudge <agent-id> <camera-id> [--pan 0] [--tilt 0] [--duration-ms 300] [--json]' }],
                ['Импульс поворота камеры (', { code: 'pan/tilt: -1..1' }, ', ', { code: '50..5000 ms' }, ').'],
              ],
              [
                [{ code: 'edge revoke' }],
                [{ code: 'rl-ctl edge revoke <agent-id> --yes [--json]' }],
                ['Отзывает ключ шлюза, останавливает его видеопотоки и разрывает туннель.'],
              ],
            ],
          },
          {
            type: 'code',
            language: 'bash',
            title: 'Пример синхронизации целей шлюза со стендом',
            code: `rl-ctl edge sync stand-01 --site site-01 --json`,
          },
          {
            type: 'code',
            language: 'json',
            code: `{
  "ok": true,
  "data": {
    "stand": "stand-01",
    "agentId": "site-01-a1b2c3d4",
    "created": [{ "id": "ttcp_abc", "edgeTargetId": "plc-1", "port": 21001 }],
    "updated": []
  }
}`,
          },
        ],
      },
      {
        id: 'stands-cmds',
        title: 'Стенды, цели, камеры, роли и расписание',
        blocks: [
          {
            type: 'table',
            headers: ['Группа', 'Подкоманды', 'Ключевые флаги'],
            rows: [
              [
                [{ code: 'stands' }],
                [{ code: 'list' }, ', ', { code: 'show' }, ', ', { code: 'create' }, ', ', { code: 'link' }, ', ', { code: 'update' }, ', ', { code: 'delete' }, ', ', { code: 'lockdown' }, ', ', { code: 'unlock' }, ', ', { code: 'history' }],
                [{ code: '--id' }, ', ', { code: '--project' }, ', ', { code: '--name' }, ', ', { code: '--minutes' }, ', ', { code: '--days' }, ', ', { code: '--yes' }],
              ],
              [
                [{ code: 'targets' }],
                [{ code: 'list' }, ', ', { code: 'set' }, ', ', { code: 'remove' }, ', ', { code: 'probe' }],
                [{ code: '--name' }, ', ', { code: '--address' }, ', ', { code: '--port' }, ', ', { code: '--kind' }, ', ', { code: '--app' }, ', ', { code: '--exclusive' }, ', ', { code: '--edge-agent' }],
              ],
              [
                [{ code: 'cameras' }],
                [{ code: 'list' }, ', ', { code: 'set' }, ', ', { code: 'remove' }, ', ', { code: 'check' }, ', ', { code: 'scan' }],
                [{ code: '--mode pull|push' }, ', ', { code: '--agent-id' }, ', ', { code: '--agent-camera' }, ', ', { code: '--has-ptz' }, ', ', { code: '--range' }, ', ', { code: '--wait' }],
              ],
              [
                [{ code: 'roles' }],
                [{ code: 'list' }, ', ', { code: 'create' }, ', ', { code: 'update' }, ', ', { code: 'members' }, ', ', { code: 'delete' }],
                [{ code: '--stand | --admin' }, ', ', { code: '--role' }, ', ', { code: '--access tid=connect' }, ', ', { code: '--add' }, ', ', { code: '--remove' }],
              ],
              [
                [{ code: 'schedule' }],
                [{ code: 'show' }, ', ', { code: 'set' }, ', ', { code: 'clear' }, ', ', { code: 'override' }],
                [{ code: '--window days/HH:MM-HH:MM' }, ', ', { code: '--mode open|closed|auto' }, ', ', { code: '--minutes' }],
              ],
              [
                [{ code: 'sessions' }],
                [{ code: 'list' }, ', ', { code: 'revoke' }],
                [{ code: '<sid-64-hex>' }, ', ', { code: '--yes' }],
              ],
            ],
          },
          {
            type: 'callout',
            tone: 'info',
            content: [
              'По умолчанию все деструктивные операции (',
              { code: 'edge revoke' },
              ', ',
              { code: 'stands delete' },
              ', ',
              { code: 'targets remove' },
              ', ',
              { code: 'cameras remove' },
              ', ',
              { code: 'roles delete' },
              ', ',
              { code: 'sessions revoke' },
              ') требуют явного флага ',
              { code: '--yes' },
              '.',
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
      'Справочник команд шлюза площадки RL EDGE (site-agent): состояние и привязка, политика доступа и окна, управление белым списком целей и камер, сеть и аудит.',
    intro: [
      {
        type: 'callout',
        tone: 'tip',
        content: [
          'Все команды ',
          { code: 'site-agent' },
          ' (кроме ',
          { code: 'wait' },
          ') поддерживают режимы ',
          { code: 'Live + Offline' },
          '. Правила работы режимов и коды возврата — в разделе ',
          { link: { label: 'Контракт CLI и коды возврата', pageId: 'cli-conventions' } },
          '.',
        ],
      },
    ],
    sections: [
      {
        id: 'edge-lifecycle-cmds',
        title: 'Жизненный цикл и диагностика',
        blocks: [
          {
            type: 'table',
            headers: ['Команда', 'Синтаксис', 'Назначение'],
            rows: [
              [
                [{ code: 'status' }],
                [{ code: 'site-agent status [--json]' }],
                ['Показывает режим (', { code: 'live' }, '/', { code: 'offline' }, '), привязку, туннель, число целей, камер и активных потоков.'],
              ],
              [
                [{ code: 'wait' }],
                [{ code: 'site-agent wait [--connected] [--timeout 30s] [--json]' }],
                ['Только ', { code: 'Live' }, ': ждёт установления туннеля к ', { code: 'edge-hub' }, '.'],
              ],
              [
                [{ code: 'doctor' }],
                [{ code: 'site-agent doctor [--probe-devices] [--json]' }],
                ['Проверяет ', { code: 'agent.json' }, ', права ', { code: '0600' }, ', ключ Ed25519, ', { code: 'ca.pem' }, ', туннель и опционально все устройства.'],
              ],
              [
                [{ code: 'enroll' }],
                [{ code: 'site-agent enroll --portal <url> --hub <wss> --site <slug> [--code-stdin] [--ca-cert <pem>] [--json]' }],
                ['Создаёт ключ Ed25519, привязывает шлюз к HUB и в Live сразу поднимает туннель.'],
              ],
              [
                [{ code: 'unenroll' }],
                [{ code: 'site-agent unenroll --yes [--json]' }],
                ['Разрывает туннель, очищает привязку, удаляет ', { code: 'agent.key' }, ' и локальный ', { code: 'ca.pem' }, '.'],
              ],
              [
                [{ code: 'docs-gen' }],
                [{ code: 'site-agent docs-gen [--out docs] [--check] [--json]' }],
                ['Проверяет соответствие блоков ', { code: 'AUTO-CLI-SPEC' }, ' реестру команд в коде.'],
              ],
            ],
          },
          {
            type: 'code',
            language: 'json',
            title: 'Пример вывода site-agent status --json',
            code: `{
  "ok": true,
  "data": {
    "mode": "live",
    "version": "2.0.0",
    "enrolled": true,
    "site": "site-01",
    "agentId": "site-01-a1b2c3d4",
    "remoteEnabled": true,
    "inWindow": true,
    "targetsCount": 1,
    "camerasCount": 1,
    "activeStreams": 0
  }
}`,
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
              [
                [{ code: 'policy show' }],
                [{ code: 'site-agent policy show [--json]' }],
                ['Показывает флаг ', { code: 'enabled' }, ', признак ', { code: 'inWindow' }, ' и текущие окна доступа.'],
              ],
              [
                [{ code: 'policy enable' }],
                [{ code: 'site-agent policy enable [--json]' }],
                ['Разрешает удалённый доступ к целям и камерам площадки (с учётом окон).'],
              ],
              [
                [{ code: 'policy disable' }],
                [{ code: 'site-agent policy disable [--json]' }],
                ['Немедленно отключает доступ и в Live закрывает все активные TCP- и видеосессии.'],
              ],
              [
                [{ code: 'policy windows set' }],
                [{ code: 'site-agent policy windows set [--window days/HH:MM-HH:MM]... [--from-json <path|->] [--json]' }],
                ['Задаёт расписание разрешённых окон работы площадки.'],
              ],
              [
                [{ code: 'policy windows clear' }],
                [{ code: 'site-agent policy windows clear [--json]' }],
                ['Удаляет локальные окна (при ', { code: 'enabled=true' }, ' доступ круглосуточный).'],
              ],
              [
                [{ code: 'webui password-set' }],
                [{ code: 'site-agent webui password-set --password-stdin [--json]' }],
                ['Задаёт пароль WebUI (8 символов..72 байта), удаляет ', { code: 'setup-token' }, ' и сбрасывает браузерные сессии.'],
              ],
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
              [
                [{ code: 'targets list' }],
                [{ code: 'site-agent targets list [--json]' }],
                ['Показывает все цели в белом списке ', { code: 'allow' }, '.'],
              ],
              [
                [{ code: 'targets set' }],
                [{ code: 'site-agent targets set (--id <id> --host <ip> --port <p> | --from-json <path|->) [--kind ...] [--name ...] [--interface ...] [--json]' }],
                ['Идемпотентно добавляет или обновляет цель; в Live сразу отправляет список в HUB.'],
              ],
              [
                [{ code: 'targets remove' }],
                [{ code: 'site-agent targets remove <id> [--json]' }],
                ['Удаляет цель и в Live немедленно закрывает активные сессии к ней.'],
              ],
              [
                [{ code: 'targets probe' }],
                [{ code: 'site-agent targets probe (--id <id> | --host <ip> --port <p>) [--s7] [--timeout 3s] [--json]' }],
                ['Проверяет TCP-доступность и (при ', { code: '--s7' }, ') read-only статус CPU (', { code: 'SZL 0x0424' }, ').'],
              ],
              [
                [{ code: 'cameras list' }],
                [{ code: 'site-agent cameras list [--json]' }],
                ['Выводит список камер без раскрытия паролей (флаг ', { code: 'hasPassword' }, ').'],
              ],
              [
                [{ code: 'cameras set' }],
                [{ code: 'site-agent cameras set (--id <id> --host <ip> | --from-json <path|->) [--rtsp-port 554] [--onvif-port 0] [--password-stdin] [--transport udp|tcp] [--publish true|false] [--json]' }],
                ['Создаёт или обновляет камеру; без ', { code: '--password-stdin' }, ' старый пароль сохраняется.'],
              ],
              [
                [{ code: 'cameras remove' }],
                [{ code: 'site-agent cameras remove <id> [--json]' }],
                ['Удаляет камеру и останавливает её публикацию в HUB.'],
              ],
              [
                [{ code: 'cameras discover' }],
                [{ code: 'site-agent cameras discover [--interface <iface>] [--cidr <cidr>] [--timeout 4s] [--json]' }],
                ['Поиск камер по ONVIF WS-Discovery на выбранном сетевом интерфейсе.'],
              ],
              [
                [{ code: 'cameras identify' }],
                [{ code: 'site-agent cameras identify (--id <id> | --host <ip>) [--onvif-port 0] [--username ...] [--password-stdin] [--json]' }],
                ['Запрашивает ONVIF-паспорт камеры: модель, RTSP-путь и поддержку PTZ.'],
              ],
              [
                [{ code: 'cameras probe' }],
                [{ code: 'site-agent cameras probe <id> [--timeout 8s] [--json]' }],
                ['Выполняет RTSP ', { code: 'DESCRIBE' }, ' и проверяет наличие дорожки ', { code: 'H.264' }, '.'],
              ],
              [
                [{ code: 'network interfaces' }],
                [{ code: 'site-agent network interfaces [--json]' }],
                ['Список активных сетевых интерфейсов (', { code: 'ethernet' }, ' / ', { code: 'wifi' }, ') и IPv4-подсетей.'],
              ],
              [
                [{ code: 'audit list' }],
                [{ code: 'site-agent audit list [--limit 50] [--event <kind>] [--since <rfc3339>] [--json]' }],
                ['Читает последние записи ', { code: 'audit.jsonl' }, ' с фильтром по типу события и времени (', { code: 'limit: 1..500' }, ').'],
              ],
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
      'Быстрая диагностика и устранение типовых проблем: запуск HUB, лицензия и сертификаты, туннели RL EDGE, доступ к контроллерам и видео WebRTC H.264.',
    sections: [
      {
        id: 'hub-issues',
        title: 'Сервер RemoteLab HUB',
        blocks: [
          {
            type: 'table',
            headers: ['Симптом / ошибка', 'Причина и решение'],
            rows: [
              [
                ['Код ', { code: '3' }, ' (', { code: 'auth_required' }, ' / ', { code: 'insecure_session_file' }, ')'],
                [
                  'Выполните ',
                  { code: 'rl-ctl auth login' },
                  ' заново. На Linux/macOS ограничьте права файла сессии: ',
                  { code: 'chmod 600 ~/.remotelab/ctl-session.json' },
                  '.',
                ],
              ],
              [
                [{ code: 'doctor' }, ' → ', { code: 'secret_key' }, ' / ', { code: 'database' }],
                ['Проверьте, что ', { code: 'LAB_SECRET_KEY' }, ' в ', { code: '.env' }, ' совпадает с ключом, которым зашифрована SQLite.'],
              ],
              [
                [{ code: 'doctor' }, ' → ', { code: 'clock_skew' }],
                ['Синхронизируйте системное время через NTP/chrony (допуск ≤ 30 с). Критично для токенов и лицензии Ed25519.'],
              ],
              [
                [{ code: 'doctor' }, ' → ', { code: 'edge_hub' }, ' / ', { code: 'mediamtx' }],
                ['Убедитесь, что все 5 контейнеров Compose запущены и значение ', { code: 'LAB_EDGE_HUB_TOKEN' }, ' совпадает.'],
              ],
              [
                [{ code: 'restore' }, ' сообщает о занятой БД'],
                ['Остановите ', { code: 'lab-portal' }, ' перед восстановлением. Флаг ', { code: '--force' }, ' применяйте только при отсутствии записи в SQLite.'],
              ],
            ],
          },
        ],
      },
      {
        id: 'edge-issues',
        title: 'Шлюз RL EDGE и обратный туннель',
        blocks: [
          {
            type: 'table',
            headers: ['Симптом / ошибка', 'Причина и решение'],
            rows: [
              [
                [{ code: 'status' }, ' показывает ', { code: 'offline' }],
                [
                  'Проверьте службу (',
                  { code: 'systemctl status site-agent' },
                  ' или службу Windows), совпадение пути ',
                  { code: '--config' },
                  ' и наличие файлов ',
                  { code: 'cli-control.json' },
                  ' и ',
                  { code: 'cli.token' },
                  '.',
                ],
              ],
              [
                ['Код ', { code: '3' }, ' (', { code: 'auth_failed' }, ') на шлюзе'],
                ['Локальный API отклонил ', { code: 'cli.token' }, '. Проверьте права ', { code: '0600' }, ' и перезапустите службу, чтобы пересоздать токен.'],
              ],
              [
                [{ code: 'wait --connected' }, ' или ', { code: 'edge wait' }, ' — таймаут (код ', { code: '5' }, ')'],
                [
                  'Проверьте поле ',
                  { code: 'connection.lastError' },
                  ' в ',
                  { code: 'site-agent status --json' },
                  ' и запустите ',
                  { code: 'site-agent doctor --json' },
                  '. Для внутреннего CA перепривяжите шлюз с ',
                  { code: '--ca-cert <pem>' },
                  '. После ',
                  { code: 'edge revoke' },
                  ' сначала выполните ',
                  { code: 'site-agent unenroll --yes' },
                  '.',
                ],
              ],
              [
                [{ code: 'targets probe --s7' }, ': ', { code: 'reachable: true' }, ', нет ', { code: 'plcMode' }],
                ['Порт TCP ', { code: '102' }, ' открыт, но ПЛК не ответил на read-only запрос ', { code: 'SZL 0x0424' }, '. Проверьте ', { code: '--s7-rack' }, ' / ', { code: '--s7-slot' }, ' и поле ', { code: 's7Error' }, '.'],
              ],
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
              [
                [{ code: 'cameras probe' }, ' сообщает про ', { code: 'H.265' }],
                ['Тракт WebRTC поддерживает только ', { code: 'H.264' }, '. Переключите основной видеопоток камеры на H.264 и повторите проверку.'],
              ],
              [
                [{ code: 'cameras discover' }, ' ничего не находит'],
                ['Проверьте интерфейсы командой ', { code: 'site-agent network interfaces --json' }, ' и явно передайте ', { code: '--interface <iface>' }, ' или ', { code: '--cidr <subnet>' }, '.'],
              ],
              [
                [{ code: 'cameras check' }, ' падает для ', { code: 'push' }, '-камеры'],
                ['Убедитесь, что шлюз ', { code: 'online' }, ', для камеры задано ', { code: 'publish=true' }, ', и на площадке проходит ', { code: 'site-agent cameras probe <id>' }, '.'],
              ],
              [
                ['Чёрный экран или ошибка входа трансляции в клиенте'],
                ['Проверьте доступность порта ', { code: '8189/udp' }, ' (ICE) до HUB, актуальность адреса подпути reverse-proxy и содержимое ', { code: 'video.log' }, ' на стороне клиента.'],
              ],
            ],
          },
        ],
      },
    ],
  },
];
