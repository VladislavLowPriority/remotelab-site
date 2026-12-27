import { BRAND_ASSETS, type ArchitectureFlowId } from '../data/siteData';

interface Props {
  activeFlow: ArchitectureFlowId;
  isNodeActive: (id: string) => boolean;
  isEdgeActive: (id: string) => boolean;
  onStep: (step: string) => void;
}

const INK = '#0b1320';
const BLUE = '#1a4ad1';
const GREEN = '#0d703e';
const BUS = '#2b3748';
const MUTED = 'rgba(15,23,42,0.18)';
const TITLE = 'Manrope, sans-serif';
const BODY = 'IBM Plex Sans, sans-serif';
const MONO = 'JetBrains Mono, monospace';

/** Вертикальная версия схемы для экранов уже lg */
export function ArchitectureMobileDiagram({ activeFlow, isNodeActive, isEdgeActive, onStep }: Props) {
  const fade = (id: string) => ({ opacity: isNodeActive(id) ? 1 : 0.28, transition: 'opacity 180ms ease' });

  const edge = (id: string, d: string, color: string, end?: 'arrow' | 'dot', dashed = false) => {
    const on = isEdgeActive(id);
    const key = color === GREEN ? 'ok' : color === BUS ? 'ink' : 'accent';
    return (
      <path
        d={d}
        fill="none"
        stroke={on ? color : MUTED}
        strokeWidth={on ? 1.8 : 1.2}
        strokeDasharray={dashed ? '4 3' : undefined}
        className={dashed && on ? 'rl-flow-dash' : undefined}
        markerEnd={end ? `url(#m-${end}-${on ? key : 'muted'})` : undefined}
      />
    );
  };

  const label = (x: number, y: number, text: string, id: string, color: string, end = false) => (
    <text x={x} y={y} textAnchor={end ? 'end' : 'start'} fontSize="10" fontWeight="600" fontFamily={BODY}
      fill={isEdgeActive(id) ? color : '#8a96a8'}>
      {text}
    </text>
  );

  const hubModule = (id: string, y: number, code: string, text: string, flow: string, step: string) => {
    const on = activeFlow === flow;
    return (
      <g style={fade(id)} className="cursor-pointer" onClick={() => onStep(step)}>
        <rect x="68" y={y} width="224" height="46" rx="6" fill={on ? BLUE : '#f6f8fb'} stroke={BLUE} strokeWidth="1.4" />
        <text x="80" y={y + 19} fontSize="12" fontWeight="700" fontFamily={MONO} fill={on ? '#fff' : BLUE}>{code}</text>
        <text x="80" y={y + 36} fontSize="10.5" fontFamily={BODY} fill={on ? '#fff' : BUS}>{text}</text>
      </g>
    );
  };

  const target = (id: string, x: number, y: number, name: string, step: string) => (
    <g style={fade(id)} className="cursor-pointer" onClick={() => onStep(step)}>
      <rect x={x} y={y} width="148" height="44" rx="6" fill="#fff" stroke={MUTED} />
      <text x={x + 74} y={y + 26} textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={TITLE} fill={INK}>{name}</text>
    </g>
  );

  return (
    <svg
      viewBox="0 0 360 736"
      className="block w-full max-w-[440px] h-auto mx-auto select-none"
      role="img"
      aria-label="Схема RemoteLab: пользователи подключаются к серверу HUB, шлюз RL EDGE на площадке держит исходящее соединение"
    >
      <defs>
        {[['accent', BLUE], ['ok', GREEN], ['ink', BUS], ['muted', MUTED]].map(([key, color]) => (
          <g key={key}>
            <marker id={`m-arrow-${key}`} viewBox="0 0 9 9" refX="9" refY="4.5" markerWidth="4.5" markerHeight="4.5" orient="auto">
              <path d="M0 1 L9 4.5 L0 8 z" fill={color} />
            </marker>
            <marker id={`m-dot-${key}`} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5">
              <circle cx="4" cy="4" r="4" fill={color} />
            </marker>
          </g>
        ))}
        <clipPath id="m-clip-hub"><rect x="68" y="100" width="32" height="32" rx="7" /></clipPath>
        <clipPath id="m-clip-edge"><rect x="28" y="532" width="46" height="46" rx="10" /></clipPath>
      </defs>

      {/* Зоны */}
      <polygon points="56,88 290,88 304,102 304,420 56,420" fill="#fff" stroke={MUTED} strokeWidth="1.3" />
      <rect x="56" y="88" width="60" height="3.5" fill={BLUE} />
      <polygon points="8,464 338,464 352,478 352,728 8,728" fill="#e3e8f0" stroke="rgba(15,23,42,0.25)" strokeDasharray="6 4" />
      <rect x="8" y="464" width="60" height="3.5" fill={GREEN} />

      {/* Граница NAT: подпись в разрыве линии */}
      <path d="M8 442 H76 M284 442 H352" stroke="rgba(15,23,42,0.22)" strokeDasharray="5 5" />
      <text x="180" y="446" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily={TITLE} fill={INK}>
        NAT / Файрвол: <tspan fill={GREEN}>0 входящих портов</tspan>
      </text>

      {/* Связи: пользователи слева, площадка справа, без пересечений с блоками */}
      {edge('user-auth', 'M44 64 V183 H68', BLUE, 'arrow', true)}
      {edge('user-proxy', 'M30 64 V315 H68', BLUE, 'dot', true)}
      {edge('user-video', 'M16 64 V385 H68', BLUE, 'dot', true)}
      {edge('auth-audit', 'M180 206 V224', BUS, 'arrow')}
      {edge('proxy-audit', 'M180 292 V260', BUS, 'arrow')}
      {edge('edge-proxy', 'M338 520 V315 H292', GREEN, 'arrow')}
      {edge('edge-video', 'M320 520 V385 H292', BLUE, 'arrow')}
      {edge('edge-targets', 'M180 590 V690 M168 632 H192 M168 690 H192', BUS)}

      {label(68, 153, 'Аутентификация', 'user-auth', BLUE)}
      {label(68, 283, 'Временная сессия', 'user-proxy', BLUE)}
      {label(68, 355, 'Видео по билету', 'user-video', BLUE)}
      {label(292, 283, 'Обратный туннель', 'edge-proxy', GREEN, true)}
      {label(292, 355, 'Видео по запросу', 'edge-video', BLUE, true)}

      {/* Пользователи */}
      <g style={fade('user')}>
        <polygon points="8,8 338,8 352,22 352,64 8,64" fill={INK} />
        <rect x="8" y="8" width="60" height="3.5" fill={BLUE} />
        <path d="M24 24 H50 V42 H24 Z M32 48 H42" fill="none" stroke="#fff" strokeWidth="1.6" />
        <text x="64" y="33" fontSize="14" fontWeight="800" fontFamily={TITLE} fill="#fff">Пользователи</text>
        <text x="64" y="51" fontSize="11" fontFamily={BODY} fill="rgba(255,255,255,0.74)">десктоп-клиент, без VPN</text>
      </g>

      {/* HUB */}
      <rect x="68" y="100" width="32" height="32" rx="7" fill="#0a0422" />
      <image href={BRAND_ASSETS.rlLogo} x="66" y="98" width="36" height="36" clipPath="url(#m-clip-hub)" />
      <text x="110" y="114" fontSize="13" fontWeight="800" fontFamily={TITLE} fill={INK}>Центральный сервер</text>
      <text x="110" y="129" fontSize="10.5" fontWeight="600" fontFamily={MONO} fill="#4f5d73">RemoteLab HUB</text>

      {hubModule('auth', 160, 'AUTH', 'Вход, роли и расписание', 'auth', '01')}
      <g style={fade('audit')} className="cursor-pointer" onClick={() => onStep('06')}>
        <rect x="68" y="224" width="224" height="36" rx="6" fill={activeFlow === 'audit' ? INK : '#e8edf4'} stroke={MUTED} />
        <text x="180" y="246" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily={TITLE} fill={activeFlow === 'audit' ? '#fff' : INK}>Аудит-логи</text>
      </g>
      {hubModule('proxy', 292, 'PROXY', 'Защищённые туннели', 'tunnel', '03')}
      {hubModule('video', 362, 'VIDEO', 'WebRTC-трансляция', 'video', '05')}

      {/* Площадка */}
      <text x="20" y="489" fontSize="13" fontWeight="800" fontFamily={TITLE} fill={INK}>Частная сеть площадки</text>
      <text x="20" y="506" fontSize="10.5" fontFamily={BODY} fill="#4f5d73">без белого IP, изолированный контур</text>

      <g style={fade('edge')} className="cursor-pointer" onClick={() => onStep('03')}>
        <rect x="16" y="520" width="328" height="70" rx="6" fill="#fff" stroke={GREEN} strokeWidth="1.6" />
        <rect x="28" y="532" width="46" height="46" rx="10" fill="#0a0422" />
        <image href={BRAND_ASSETS.rlEdgeLogo} x="25" y="529" width="52" height="52" clipPath="url(#m-clip-edge)" />
        <text x="86" y="544" fontSize="13" fontWeight="800" fontFamily={TITLE} fill={INK}>Edge-шлюз</text>
        <text x="86" y="561" fontSize="10.5" fontWeight="600" fontFamily={BODY} fill={GREEN}>исходящее подключение</text>
        <text x="86" y="577" fontSize="10.5" fontFamily={BODY} fill="#4f5d73">белый список целей</text>
      </g>

      {target('plc', 20, 610, 'Контроллеры', '04')}
      {target('web', 192, 610, 'Веб-панели и API', '04')}
      {target('cam', 20, 668, 'Камеры и PTZ', '05')}
      {target('other', 192, 668, 'SSH / TCP-сервисы', '04')}
    </svg>
  );
}
