import { ArrowDown, ArrowRight } from 'lucide-react';
import type { DocDiagramId } from '../../data/docsTypes';

interface DocsDiagramsProps {
  id: DocDiagramId;
  caption: string;
}

function ArchitectureC4Diagram() {
  return (
    <svg
      viewBox="0 0 920 356"
      role="img"
      aria-label="Схема взаимодействия RemoteLab HUB, шлюза RL EDGE и оборудования площадки"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker
          id="arrowBlue"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1a4ad1" />
        </marker>
        <marker
          id="arrowGreen"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d703e" />
        </marker>
        <marker
          id="arrowInk"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f5d73" />
        </marker>
      </defs>

      <rect x="0" y="0" width="920" height="356" rx="8" fill="#f8fafd" />

      {/* User block */}
      <g transform="translate(18, 98)">
        <rect width="128" height="176" rx="10" fill="#1a4ad1" />
        <circle cx="64" cy="48" r="15" fill="#ffffff" fillOpacity="0.94" />
        <path
          d="M 40 78 C 40 65, 88 65, 88 78 L 88 83 L 40 83 Z"
          fill="#ffffff"
          fillOpacity="0.94"
        />
        <text x="64" y="109" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
          Пользователь
        </text>
        <text x="64" y="128" textAnchor="middle" fill="#dbe5ff" fontSize="10.5">
          Десктоп / Веб
        </text>
      </g>

      {/* HUB perimeter */}
      <rect
        x="212"
        y="22"
        width="326"
        height="312"
        rx="10"
        fill="#eef3fc"
        stroke="#1a4ad1"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <text x="228" y="45" fill="#1a4ad1" fontSize="12" fontWeight="700">
        RemoteLab HUB (Core)
      </text>
      <text x="228" y="61" fill="#4f5d73" fontSize="10.5">
        443/tcp · 8189/udp · 8190/udp
      </text>

      {/* HUB left column (facing User) */}
      <g transform="translate(228, 78)">
        <rect width="136" height="56" rx="6" fill="#ffffff" stroke="#1a4ad1" strokeOpacity="0.32" />
        <text x="68" y="24" textAnchor="middle" fill="#0b1320" fontSize="12" fontWeight="700">
          nginx (TLS)
        </text>
        <text x="68" y="41" textAnchor="middle" fill="#4f5d73" fontSize="10">
          HTTPS / WSS / WHEP
        </text>
      </g>

      <g transform="translate(228, 156)">
        <rect width="136" height="56" rx="6" fill="#ffffff" stroke="#1a4ad1" strokeOpacity="0.32" />
        <text x="68" y="24" textAnchor="middle" fill="#0b1320" fontSize="12" fontWeight="700">
          lab-portal
        </text>
        <text x="68" y="41" textAnchor="middle" fill="#4f5d73" fontSize="10">
          API · SQLite · Аудит
        </text>
      </g>

      <g transform="translate(228, 234)">
        <rect width="136" height="56" rx="6" fill="#ffffff" stroke="#1a4ad1" strokeOpacity="0.32" />
        <text x="68" y="24" textAnchor="middle" fill="#0b1320" fontSize="11.5" fontWeight="700">
          MediaMTX Public
        </text>
        <text x="68" y="41" textAnchor="middle" fill="#4f5d73" fontSize="10">
          WebRTC UDP 8189
        </text>
      </g>

      {/* HUB right column (facing RL EDGE) */}
      <g transform="translate(386, 78)">
        <rect width="136" height="56" rx="6" fill="#ffffff" stroke="#1a4ad1" strokeOpacity="0.32" />
        <text x="68" y="24" textAnchor="middle" fill="#0b1320" fontSize="12" fontWeight="700">
          AUTH / OIDC
        </text>
        <text x="68" y="41" textAnchor="middle" fill="#4f5d73" fontSize="10">
          Роли · Билеты
        </text>
      </g>

      <g transform="translate(386, 156)">
        <rect width="136" height="56" rx="6" fill="#ffffff" stroke="#0d703e" strokeOpacity="0.45" />
        <text x="68" y="24" textAnchor="middle" fill="#0b1320" fontSize="12" fontWeight="700">
          edge-hub (Go)
        </text>
        <text x="68" y="41" textAnchor="middle" fill="#0d703e" fontSize="10">
          WSS + yamux
        </text>
      </g>

      <g transform="translate(386, 234)">
        <rect width="136" height="56" rx="6" fill="#ffffff" stroke="#0d703e" strokeOpacity="0.45" />
        <text x="68" y="24" textAnchor="middle" fill="#0b1320" fontSize="11.5" fontWeight="700">
          MediaMTX Ingest
        </text>
        <text x="68" y="41" textAnchor="middle" fill="#0d703e" fontSize="10">
          WHIP UDP 8190
        </text>
      </g>

      {/* Short adjacent connectors inside HUB (zero crossings) */}
      <line x1="364" y1="106" x2="384" y2="106" stroke="#4f5d73" strokeWidth="1.2" markerEnd="url(#arrowInk)" />
      <line x1="296" y1="134" x2="296" y2="154" stroke="#4f5d73" strokeWidth="1.2" markerEnd="url(#arrowInk)" />
      <line x1="364" y1="184" x2="384" y2="184" stroke="#4f5d73" strokeWidth="1.2" markerEnd="url(#arrowInk)" />
      <line x1="386" y1="262" x2="366" y2="262" stroke="#4f5d73" strokeWidth="1.2" markerEnd="url(#arrowInk)" />

      {/* Footer note in HUB */}
      <rect x="228" y="302" width="294" height="22" rx="4" fill="#dce5f8" />
      <text x="375" y="317" textAnchor="middle" fill="#143bb0" fontSize="10" fontWeight="600">
        Проверка лицензии Ed25519: Python + Go
      </text>

      {/* NAT barrier (in open channel x=540..624, strictly behind labels) */}
      <line
        x1="582"
        y1="26"
        x2="582"
        y2="328"
        stroke="#945200"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />
      <rect x="545" y="28" width="74" height="32" rx="4" fill="#fff4e0" stroke="#945200" strokeOpacity="0.4" />
      <text x="582" y="42" textAnchor="middle" fill="#945200" fontSize="9.2" fontWeight="700">
        0 входящих
      </text>
      <text x="582" y="54" textAnchor="middle" fill="#945200" fontSize="9.2" fontWeight="700">
        портов
      </text>
      <rect x="556" y="308" width="52" height="20" rx="4" fill="#fff4e0" stroke="#945200" strokeOpacity="0.45" />
      <text x="582" y="321.5" textAnchor="middle" fill="#945200" fontSize="9.2" fontWeight="700">
        NAT
      </text>

      {/* Site perimeter */}
      <rect
        x="626"
        y="22"
        width="276"
        height="312"
        rx="10"
        fill="#eef7f2"
        stroke="#0d703e"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeDasharray="5 3"
      />
      <text x="642" y="45" fill="#0d703e" fontSize="12" fontWeight="700">
        Площадка (RL EDGE)
      </text>
      <text x="642" y="61" fill="#4f5d73" fontSize="10.5">
        За межсетевым экраном
      </text>

      {/* site-agent */}
      <g transform="translate(642, 134)">
        <rect width="108" height="146" rx="8" fill="#ffffff" stroke="#0d703e" strokeWidth="1.5" />
        <text x="54" y="34" textAnchor="middle" fill="#0b1320" fontSize="12.5" fontWeight="700">
          site-agent
        </text>
        <text x="54" y="57" textAnchor="middle" fill="#0d703e" fontSize="10.5" fontWeight="600">
          Allowlist
        </text>
        <text x="54" y="77" textAnchor="middle" fill="#4f5d73" fontSize="10">
          Окна доступа
        </text>
        <text x="54" y="96" textAnchor="middle" fill="#4f5d73" fontSize="10">
          Ed25519 · WebUI
        </text>
        <text x="54" y="116" textAnchor="middle" fill="#4f5d73" fontSize="10">
          audit.jsonl
        </text>
      </g>

      {/* Equipment boxes */}
      <g transform="translate(780, 78)">
        <rect width="106" height="56" rx="6" fill="#ffffff" stroke="#4f5d73" strokeOpacity="0.35" />
        <text x="53" y="24" textAnchor="middle" fill="#0b1320" fontSize="11.5" fontWeight="700">
          ПЛК / HMI
        </text>
        <text x="53" y="41" textAnchor="middle" fill="#4f5d73" fontSize="9.5">
          S7 · OPC UA · TCP
        </text>
      </g>

      <g transform="translate(780, 156)">
        <rect width="106" height="56" rx="6" fill="#ffffff" stroke="#4f5d73" strokeOpacity="0.35" />
        <text x="53" y="24" textAnchor="middle" fill="#0b1320" fontSize="11.5" fontWeight="700">
          IP-камеры
        </text>
        <text x="53" y="41" textAnchor="middle" fill="#4f5d73" fontSize="9.5">
          RTSP · ONVIF
        </text>
      </g>

      <g transform="translate(780, 234)">
        <rect width="106" height="56" rx="6" fill="#ffffff" stroke="#4f5d73" strokeOpacity="0.35" />
        <text x="53" y="24" textAnchor="middle" fill="#0b1320" fontSize="11.5" fontWeight="700">
          Веб / SSH
        </text>
        <text x="53" y="41" textAnchor="middle" fill="#4f5d73" fontSize="9.5">
          HTTP(S) · SSH
        </text>
      </g>

      {/* Straight horizontal arrows: User <-> HUB (ZERO box crossings) */}
      <line x1="146" y1="106" x2="226" y2="106" stroke="#1a4ad1" strokeWidth="1.7" markerEnd="url(#arrowBlue)" />
      <text x="179" y="96" textAnchor="middle" fill="#1a4ad1" fontSize="10" fontWeight="700">
        1. HTTPS
      </text>

      <line
        x1="226"
        y1="262"
        x2="148"
        y2="262"
        stroke="#1a4ad1"
        strokeWidth="1.6"
        strokeDasharray="5 3"
        markerEnd="url(#arrowBlue)"
      />
      <text x="179" y="252" textAnchor="middle" fill="#1a4ad1" fontSize="10" fontWeight="700">
        4. WebRTC
      </text>

      {/* Straight horizontal arrows: site-agent -> HUB (strictly outgoing, ZERO box crossings) */}
      <line x1="642" y1="184" x2="524" y2="184" stroke="#0d703e" strokeWidth="1.8" markerEnd="url(#arrowGreen)" />
      <rect x="546" y="159" width="72" height="18" rx="4" fill="#eef7f2" stroke="#0d703e" strokeOpacity="0.3" />
      <text x="582" y="171.5" textAnchor="middle" fill="#0d703e" fontSize="9.5" fontWeight="700">
        2. WSS
      </text>

      <line
        x1="642"
        y1="262"
        x2="524"
        y2="262"
        stroke="#0d703e"
        strokeWidth="1.6"
        strokeDasharray="5 3"
        markerEnd="url(#arrowGreen)"
      />
      <rect x="548" y="269" width="68" height="18" rx="4" fill="#eef7f2" stroke="#0d703e" strokeOpacity="0.3" />
      <text x="582" y="281.5" textAnchor="middle" fill="#0d703e" fontSize="9.5" fontWeight="700">
        WHIP 8190
      </text>

      {/* Clean orthogonal branches: site-agent -> local equipment */}
      <path d="M 750 184 L 765 184 L 765 106 L 778 106" fill="none" stroke="#4f5d73" strokeWidth="1.35" markerEnd="url(#arrowInk)" />
      <line x1="750" y1="184" x2="778" y2="184" stroke="#4f5d73" strokeWidth="1.35" markerEnd="url(#arrowInk)" />
      <path d="M 750 184 L 765 184 L 765 262 L 778 262" fill="none" stroke="#4f5d73" strokeWidth="1.35" markerEnd="url(#arrowInk)" />
      <text x="764" y="317" textAnchor="middle" fill="#4f5d73" fontSize="10" fontWeight="600">
        3. Локальная сеть площадки
      </text>
    </svg>
  );
}

function ConnectionFlowDiagram() {
  const steps = [
    {
      num: '1',
      title: 'Выпуск кода',
      cmd: 'rl-ctl edge enroll-create',
      desc: 'Одноразовый код, URL HUB и WSS-адрес',
      tone: '#1a4ad1',
      bg: '#eef3fc',
      border: 'rgba(26, 74, 209, 0.28)',
    },
    {
      num: '2',
      title: 'Привязка шлюза',
      cmd: 'site-agent enroll',
      desc: 'Ключ Ed25519 и исходящий туннель',
      tone: '#0d703e',
      bg: '#eef7f2',
      border: 'rgba(13, 112, 62, 0.28)',
    },
    {
      num: '3',
      title: 'Оборудование',
      cmd: 'targets / cameras set',
      desc: 'Белый список allow и policy enable',
      tone: '#0d703e',
      bg: '#eef7f2',
      border: 'rgba(13, 112, 62, 0.28)',
    },
    {
      num: '4',
      title: 'Стенд и доступ',
      cmd: 'rl-ctl edge sync',
      desc: 'Публикация портов, роли и расписание',
      tone: '#1a4ad1',
      bg: '#eef3fc',
      border: 'rgba(26, 74, 209, 0.28)',
    },
  ];

  return (
    <div className="flex flex-col md:flex-row items-stretch gap-2.5 md:gap-2">
      {steps.map((step, idx) => (
        <div key={step.num} className="flex-1 min-w-0 flex flex-col md:flex-row items-stretch md:items-center gap-2">
          <div
            className="flex-1 min-w-0 h-full rounded-lg border p-3.5 flex flex-col gap-2.5"
            style={{
              backgroundColor: step.bg,
              borderColor: step.border,
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: step.tone }}
              >
                {step.num}
              </span>
              <span className="font-display text-[0.84375rem] font-bold leading-tight" style={{ color: 'var(--ink)' }}>
                {step.title}
              </span>
            </div>

            <div
              className="rounded border px-2.5 py-1.5 font-mono-tech text-[0.6875rem] font-semibold leading-snug break-words"
              style={{
                backgroundColor: 'var(--panel)',
                borderColor: 'var(--line)',
                color: step.tone,
              }}
            >
              {step.cmd}
            </div>

            <p className="text-xs leading-relaxed break-words" style={{ color: 'var(--ink-2)' }}>
              {step.desc}
            </p>
          </div>

          {idx < steps.length - 1 && (
            <div className="flex justify-center items-center shrink-0 py-0.5 md:py-0" style={{ color: 'var(--ink-4)' }}>
              <ArrowDown className="w-4 h-4 md:hidden" aria-hidden="true" />
              <ArrowRight className="w-4 h-4 hidden md:block" aria-hidden="true" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function DocsDiagrams({ id, caption }: DocsDiagramsProps) {
  return (
    <figure className="my-6">
      <div
        className="overflow-x-auto rounded-lg border p-3 sm:p-4"
        style={{
          backgroundColor: 'var(--panel)',
          borderColor: 'var(--line)',
        }}
      >
        {id === 'architecture-c4' ? (
          <div className="min-w-[540px] md:min-w-0">
            <ArchitectureC4Diagram />
          </div>
        ) : (
          <ConnectionFlowDiagram />
        )}
      </div>
      <figcaption className="mt-2.5 text-xs leading-relaxed text-center" style={{ color: 'var(--ink-3)' }}>
        {caption}
      </figcaption>
    </figure>
  );
}
