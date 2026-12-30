import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  BRAND_ASSETS,
  HOW_IT_WORKS_STEPS,
  type ArchitectureFlowId,
} from '../data/siteData';
import { getFlowHighlightState } from '../utils/flows';
import { ArchitectureMobileDiagram } from './ArchitectureMobileDiagram';
import { Reveal } from './Reveal';

export function ArchitectureSection() {
  const [selectedStep, setSelectedStep] = useState<string | null>(null);

  const activeStepObj = HOW_IT_WORKS_STEPS.find((s) => s.number === selectedStep) ?? null;
  const activeFlow: ArchitectureFlowId = activeStepObj ? activeStepObj.flowId : 'all';
  const flowState = getFlowHighlightState(activeFlow);

  const isNodeActive = (id: string) => flowState.activeNodes.has(id);
  const isEdgeActive = (id: string) => flowState.activeEdges.has(id);

  const edgeStroke = (id: string, color = '#1a4ad1') =>
    isEdgeActive(id) ? color : 'rgba(15, 23, 42, 0.16)';

  const nodeOpacity = (id: string) => (isNodeActive(id) ? 1 : 0.28);

  const handleStepToggle = (stepNumber: string) => {
    setSelectedStep((prev) => (prev === stepNumber ? null : stepNumber));
  };

  return (
    <section
      id="architecture"
      className="py-12 sm:py-16 scroll-mt-20"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-[87.5rem] px-4 sm:px-6 lg:px-8">
        {/* Широкая двухколоночная композиция: крупная схема прямо на фоне страницы + шаги справа */}
        <div className="rl-arch-grid">
          {/* ЛЕВАЯ КОЛОНКА: Крупная архитектурная схема без белой подложки */}
          <Reveal className="min-w-0">
            <div className="rl-arch-desktop" data-testid="architecture-svg-wrap">
              <svg
                viewBox="6 12 908 476"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Схема RemoteLab: Пользователи, Центральный сервер HUB и Частная сеть площадки с шлюзом RL EDGE"
              >
                <defs>
                  {/* Мягкая архитектурная тень для модулей внутри зон */}
                  <filter id="node-shadow" x="-8%" y="-8%" width="116%" height="122%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0b1320" floodOpacity="0.06" />
                  </filter>

                  {/* Наконечники стрелок, стыкующиеся ровно с гранью блока (refX=9) */}
                  <marker
                    id="arr-accent"
                    viewBox="0 0 9 9"
                    refX="9"
                    refY="4.5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 9 4.5 L 0 8 z" fill="#1a4ad1" />
                  </marker>
                  <marker
                    id="arr-ok"
                    viewBox="0 0 9 9"
                    refX="9"
                    refY="4.5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 9 4.5 L 0 8 z" fill="#0d703e" />
                  </marker>
                  <marker
                    id="arr-ink"
                    viewBox="0 0 9 9"
                    refX="9"
                    refY="4.5"
                    markerWidth="4.5"
                    markerHeight="4.5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 9 4.5 L 0 8 z" fill="#2b3748" />
                  </marker>
                  <marker
                    id="arr-muted"
                    viewBox="0 0 9 9"
                    refX="9"
                    refY="4.5"
                    markerWidth="4.8"
                    markerHeight="4.8"
                    orient="auto"
                  >
                    <path d="M 0 1 L 9 4.5 L 0 8 z" fill="rgba(15, 23, 42, 0.22)" />
                  </marker>

                  {/* Обрезка для логотипов RL и RL EDGE */}
                  <clipPath id="clip-rl-hub">
                    <rect x="292" y="34" width="42" height="42" rx="9" />
                  </clipPath>
                  <clipPath id="clip-rl-edge">
                    <rect x="646" y="232" width="66" height="66" rx="14" />
                  </clipPath>
                </defs>

                {/* ================== ЗОНА 2: ЦЕНТРАЛЬНЫЙ СЕРВЕР (HUB) ================== */}
                <g>
                  <polygon
                    points="276,16 480,16 502,38 502,484 276,484"
                    fill="#ffffff"
                    stroke="rgba(15, 23, 42, 0.2)"
                    strokeWidth="1.4"
                    filter="url(#node-shadow)"
                  />
                  {/* Верхняя кобальтовая акцентная полоса HUB */}
                  <rect x="276" y="16" width="84" height="4" fill="#1a4ad1" />

                  {/* Логотип RL в HUB */}
                  <rect x="292" y="34" width="42" height="42" rx="9" fill="#0a0422" />
                  <image
                    href={BRAND_ASSETS.rlLogo}
                    x="289"
                    y="31"
                    width="48"
                    height="48"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath="url(#clip-rl-hub)"
                  />
                  <text
                    x="345"
                    y="51"
                    fill="#0b1320"
                    fontSize="13.5"
                    fontWeight="800"
                    fontFamily="Manrope, sans-serif"
                  >
                    Центральный сервер
                  </text>
                  <text
                    x="345"
                    y="69"
                    fill="#4f5d73"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    RemoteLab HUB
                  </text>
                </g>

                {/* ================== ПЕРИМЕТР NAT / ФАЙРВОЛ ================== */}
                <g>
                  <line
                    x1="556"
                    y1="28"
                    x2="556"
                    y2="478"
                    stroke="rgba(15, 23, 42, 0.22)"
                    strokeWidth="1.25"
                    strokeDasharray="5 5"
                  />
                  <rect
                    x="508"
                    y="36"
                    width="96"
                    height="38"
                    rx="6"
                    fill="#ffffff"
                    stroke="rgba(15, 23, 42, 0.16)"
                    filter="url(#node-shadow)"
                  />
                  <text
                    x="556"
                    y="52"
                    textAnchor="middle"
                    fill="#0b1320"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    NAT / Файрвол
                  </text>
                  <text
                    x="556"
                    y="66"
                    textAnchor="middle"
                    fill="#0d703e"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    0 входящих портов
                  </text>
                </g>

                {/* ================== ЗОНА 3: ЧАСТНАЯ СЕТЬ ПЛОЩАДКИ ================== */}
                <g>
                  <polygon
                    points="610,16 888,16 910,38 910,484 610,484"
                    fill="#ffffff"
                    stroke="rgba(15, 23, 42, 0.2)"
                    strokeWidth="1.4"
                    filter="url(#node-shadow)"
                  />
                  {/* Верхняя изумрудная акцентная полоса площадки */}
                  <rect x="610" y="16" width="84" height="4" fill="#0d703e" />
                  <text
                    x="628"
                    y="48"
                    fill="#0b1320"
                    fontSize="14"
                    fontWeight="800"
                    fontFamily="Manrope, sans-serif"
                  >
                    Частная сеть площадки
                  </text>
                  <text
                    x="628"
                    y="66"
                    fill="#4f5d73"
                    fontSize="11.5"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    без белого IP · изолированный контур
                  </text>
                </g>

                {/* ================== СОЕДИНЕНИЯ: ПОЛЬЗОВАТЕЛЬ -> HUB (вплотную, 0px зазора) ================== */}
                {/* 1. User (x=154, y=206) -> AUTH (x=292, y=132) */}
                <g>
                  <path
                    d="M 154 206 L 170 206 Q 178 206 178 198 L 178 140 Q 178 132 186 132 L 292 132"
                    fill="none"
                    stroke={edgeStroke('user-auth')}
                    strokeWidth={isEdgeActive('user-auth') ? 2 : 1.3}
                    strokeDasharray="4 3"
                    className={isEdgeActive('user-auth') ? 'rl-flow-dash' : undefined}
                    style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                    markerEnd={isEdgeActive('user-auth') ? 'url(#arr-accent)' : 'url(#arr-muted)'}
                  />
                  <text
                    paintOrder="stroke" stroke="#edf0f5" strokeWidth="5" strokeLinejoin="round"
                    x="227"
                    y="121"
                    textAnchor="middle"
                    fill={isEdgeActive('user-auth') ? '#0b1320' : '#768499'}
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Аутентификация
                  </text>
                </g>

                {/* 2. User (x=154, y=252) -> PROXY (x=292, y=312) — без лишней стрелки, с точкой стыковки */}
                <g>
                  <path
                    d="M 154 252 L 170 252 Q 178 252 178 260 L 178 304 Q 178 312 186 312 L 292 312"
                    fill="none"
                    stroke={edgeStroke('user-proxy')}
                    strokeWidth={isEdgeActive('user-proxy') ? 2 : 1.3}
                    strokeDasharray="4 3"
                    className={isEdgeActive('user-proxy') ? 'rl-flow-dash' : undefined}
                    style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                  />
                  <circle cx="292" cy="312" r="3.5" fill={edgeStroke('user-proxy')} />
                  <text
                    paintOrder="stroke" stroke="#edf0f5" strokeWidth="5" strokeLinejoin="round"
                    x="227"
                    y="301"
                    textAnchor="middle"
                    fill={isEdgeActive('user-proxy') ? '#0b1320' : '#768499'}
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Временная сессия
                  </text>
                </g>

                {/* 3. User bottom (x=82, y=306) -> VIDEO (x=292, y=408) — без лишней стрелки */}
                <g>
                  <path
                    d="M 82 306 L 82 400 Q 82 408 90 408 L 292 408"
                    fill="none"
                    stroke={edgeStroke('user-video')}
                    strokeWidth={isEdgeActive('user-video') ? 2 : 1.3}
                    strokeDasharray="4 3"
                    className={isEdgeActive('user-video') ? 'rl-flow-dash' : undefined}
                    style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                  />
                  <circle cx="292" cy="408" r="3.5" fill={edgeStroke('user-video')} />
                  <text
                    paintOrder="stroke" stroke="#edf0f5" strokeWidth="5" strokeLinejoin="round"
                    x="196"
                    y="397"
                    textAnchor="middle"
                    fill={isEdgeActive('user-video') ? '#0b1320' : '#768499'}
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Видео по билету
                  </text>
                </g>

                {/* ================== СОЕДИНЕНИЯ: АУДИТ ВНУТРИ HUB (вплотную) ================== */}
                {/* AUTH bottom y=164 -> Audit top y=198 */}
                <path
                  d="M 389 164 L 389 198"
                  fill="none"
                  stroke={edgeStroke('auth-audit', '#2b3748')}
                  strokeWidth={isEdgeActive('auth-audit') ? 1.8 : 1.2}
                  style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                  markerEnd={isEdgeActive('auth-audit') ? 'url(#arr-ink)' : 'url(#arr-muted)'}
                />
                {/* PROXY top y=280 -> Audit bottom y=246 */}
                <path
                  d="M 389 280 L 389 246"
                  fill="none"
                  stroke={edgeStroke('proxy-audit', '#2b3748')}
                  strokeWidth={isEdgeActive('proxy-audit') ? 1.8 : 1.2}
                  style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                  markerEnd={isEdgeActive('proxy-audit') ? 'url(#arr-ink)' : 'url(#arr-muted)'}
                />

                {/* ================== СОЕДИНЕНИЯ: RL EDGE -> HUB (исходящие, вплотную) ================== */}
                {/* RL EDGE left x=626 -> PROXY right x=486 */}
                <g>
                  <path
                    d="M 626 312 L 486 312"
                    fill="none"
                    stroke={edgeStroke('edge-proxy', '#0d703e')}
                    strokeWidth={isEdgeActive('edge-proxy') ? 2.2 : 1.4}
                    style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                    markerEnd={isEdgeActive('edge-proxy') ? 'url(#arr-ok)' : 'url(#arr-muted)'}
                  />
                  <text
                    paintOrder="stroke" stroke="#edf0f5" strokeWidth="5" strokeLinejoin="round"
                    x="557"
                    y="299"
                    textAnchor="middle"
                    fill={isEdgeActive('edge-proxy') ? '#0d703e' : '#768499'}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Обратный туннель
                  </text>
                </g>

                {/* RL EDGE left x=626 -> VIDEO right x=486 */}
                <g>
                  <path
                    d="M 626 408 L 486 408"
                    fill="none"
                    stroke={edgeStroke('edge-video', '#1a4ad1')}
                    strokeWidth={isEdgeActive('edge-video') ? 2.2 : 1.4}
                    style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                    markerEnd={isEdgeActive('edge-video') ? 'url(#arr-accent)' : 'url(#arr-muted)'}
                  />
                  <text
                    paintOrder="stroke" stroke="#edf0f5" strokeWidth="5" strokeLinejoin="round"
                    x="557"
                    y="395"
                    textAnchor="middle"
                    fill={isEdgeActive('edge-video') ? '#1a4ad1' : '#768499'}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Видео по запросу
                  </text>
                </g>

                {/* ================== ЛОКАЛЬНАЯ ШИНА ПЛОЩАДКИ: RL EDGE -> ОБОРУДОВАНИЕ (вплотную, без стрелок) ================== */}
                <g>
                  {/* Магистраль от правой грани RL EDGE (x=732) */}
                  <path
                    d="M 732 325 L 746 325 M 746 130 L 746 430"
                    fill="none"
                    stroke={edgeStroke('edge-targets', '#2b3748')}
                    strokeWidth={isEdgeActive('edge-targets') ? 1.7 : 1.2}
                  />
                  {/* Ветка 1 -> Контроллеры (x=760) */}
                  <path
                    d="M 746 130 L 760 130"
                    fill="none"
                    stroke={isNodeActive('plc') ? '#2b3748' : 'rgba(15, 23, 42, 0.16)'}
                    strokeWidth={isNodeActive('plc') ? 1.7 : 1.15}
                  />
                  {/* Ветка 2 -> Веб-панели и API (x=760) */}
                  <path
                    d="M 746 230 L 760 230"
                    fill="none"
                    stroke={isNodeActive('web') ? '#2b3748' : 'rgba(15, 23, 42, 0.16)'}
                    strokeWidth={isNodeActive('web') ? 1.7 : 1.15}
                  />
                  {/* Ветка 3 -> Камеры и PTZ (x=760) */}
                  <path
                    d="M 746 330 L 760 330"
                    fill="none"
                    stroke={isNodeActive('cam') ? '#2b3748' : 'rgba(15, 23, 42, 0.16)'}
                    strokeWidth={isNodeActive('cam') ? 1.7 : 1.15}
                  />
                  {/* Ветка 4 -> SSH / TCP-сервисы (x=760) */}
                  <path
                    d="M 746 430 L 760 430"
                    fill="none"
                    stroke={isNodeActive('other') ? '#2b3748' : 'rgba(15, 23, 42, 0.16)'}
                    strokeWidth={isNodeActive('other') ? 1.7 : 1.15}
                  />
                </g>

                {/* ================== УЗЕЛ 1: ПОЛЬЗОВАТЕЛИ ================== */}
                <g
                  opacity={nodeOpacity('user')}
                  style={{ transition: 'opacity 180ms ease' }}
                  filter="url(#node-shadow)"
                >
                  <polygon
                    points="10,168 140,168 154,182 154,306 10,306"
                    fill="#0b1320"
                  />
                  <rect x="10" y="168" width="130" height="4" fill="#1a4ad1" />
                  {/* Пиктограмма десктопа */}
                  <rect
                    x="26"
                    y="192"
                    width="30"
                    height="20"
                    rx="3"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="35"
                    y1="218"
                    x2="47"
                    y2="218"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <text
                    x="26"
                    y="248"
                    fill="#ffffff"
                    fontSize="14.5"
                    fontWeight="800"
                    fontFamily="Manrope, sans-serif"
                  >
                    Пользователи
                  </text>
                  <text
                    x="26"
                    y="267"
                    fill="rgba(255, 255, 255, 0.74)"
                    fontSize="11.5"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    десктоп-клиент
                  </text>
                  <text
                    x="26"
                    y="290"
                    fill="#7ca2ff"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Без VPN
                  </text>
                </g>

                {/* ================== УЗЛЫ ВНУТРИ HUB ================== */}
                {/* AUTH */}
                <g
                  opacity={nodeOpacity('auth')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('01')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="292"
                    y="100"
                    width="194"
                    height="64"
                    rx="7"
                    fill={activeFlow === 'auth' ? '#1a4ad1' : '#f6f8fb'}
                    stroke={isNodeActive('auth') ? '#1a4ad1' : 'rgba(15,23,42,0.16)'}
                    strokeWidth="1.6"
                  />
                  <text
                    x="308"
                    y="125"
                    fill={activeFlow === 'auth' ? '#ffffff' : '#1a4ad1'}
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    AUTH
                  </text>
                  <text
                    x="308"
                    y="147"
                    fill={activeFlow === 'auth' ? 'rgba(255,255,255,0.92)' : '#2b3748'}
                    fontSize="11.5"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Вход, роли и расписание
                  </text>
                </g>

                {/* Аудит-логи */}
                <g
                  opacity={nodeOpacity('audit')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('06')}
                >
                  <rect
                    x="292"
                    y="198"
                    width="194"
                    height="48"
                    rx="7"
                    fill={activeFlow === 'audit' ? '#0b1320' : '#e8edf4'}
                    stroke={isNodeActive('audit') ? 'rgba(15,23,42,0.34)' : 'rgba(15,23,42,0.14)'}
                    strokeWidth="1.35"
                  />
                  <g transform="translate(308 215)">
                    <rect width="16" height="18" rx="2" fill="#eef3fc" stroke="#1a4ad1" strokeWidth="1.3" />
                    <path d="M4 5 H12 M4 9 H12" stroke="#1a4ad1" strokeWidth="1.3" />
                    <rect x="4" y="12" width="4" height="3" fill="#0d703e" />
                  </g>
                  <text
                    x="334"
                    y="221"
                    fill={activeFlow === 'audit' ? '#ffffff' : '#0b1320'}
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    Аудит-логи
                  </text>
                  <text
                    x="334"
                    y="236"
                    fill={activeFlow === 'audit' ? 'rgba(255,255,255,0.78)' : '#4f5d73'}
                    fontSize="10"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Журнал входов и сессий
                  </text>
                </g>

                {/* PROXY */}
                <g
                  opacity={nodeOpacity('proxy')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('03')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="292"
                    y="280"
                    width="194"
                    height="64"
                    rx="7"
                    fill={activeFlow === 'tunnel' ? '#1a4ad1' : '#f6f8fb'}
                    stroke={isNodeActive('proxy') ? '#1a4ad1' : 'rgba(15,23,42,0.16)'}
                    strokeWidth="1.6"
                  />
                  <text
                    x="308"
                    y="305"
                    fill={activeFlow === 'tunnel' ? '#ffffff' : '#1a4ad1'}
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    PROXY
                  </text>
                  <text
                    x="308"
                    y="327"
                    fill={activeFlow === 'tunnel' ? 'rgba(255,255,255,0.92)' : '#2b3748'}
                    fontSize="11.5"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Защищённые туннели
                  </text>
                </g>

                {/* VIDEO */}
                <g
                  opacity={nodeOpacity('video')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('05')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="292"
                    y="376"
                    width="194"
                    height="64"
                    rx="7"
                    fill={activeFlow === 'video' ? '#1a4ad1' : '#f6f8fb'}
                    stroke={isNodeActive('video') ? '#1a4ad1' : 'rgba(15,23,42,0.16)'}
                    strokeWidth="1.6"
                  />
                  <text
                    x="308"
                    y="401"
                    fill={activeFlow === 'video' ? '#ffffff' : '#1a4ad1'}
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    VIDEO
                  </text>
                  <text
                    x="308"
                    y="423"
                    fill={activeFlow === 'video' ? 'rgba(255,255,255,0.92)' : '#2b3748'}
                    fontSize="11.5"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    WebRTC-трансляция
                  </text>
                </g>

                {/* ================== УЗЕЛ: RL EDGE (ШЛЮЗ ПЛОЩАДКИ) ================== */}
                <g
                  opacity={nodeOpacity('edge')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('03')}
                  filter="url(#node-shadow)"
                >
                  <polygon
                    points="626,204 718,204 732,218 732,442 626,442"
                    fill="#ffffff"
                    stroke={isNodeActive('edge') ? '#0d703e' : 'rgba(15,23,42,0.2)'}
                    strokeWidth="1.8"
                  />
                  <rect x="626" y="204" width="92" height="4.5" fill="#0d703e" />

                  {/* Логотип RL EDGE */}
                  <rect x="646" y="232" width="66" height="66" rx="14" fill="#0a0422" />
                  <image
                    href={BRAND_ASSETS.rlEdgeLogo}
                    x="641"
                    y="227"
                    width="76"
                    height="76"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath="url(#clip-rl-edge)"
                  />

                  <text
                    x="679"
                    y="326"
                    textAnchor="middle"
                    fill="#0b1320"
                    fontSize="13.5"
                    fontWeight="800"
                    fontFamily="Manrope, sans-serif"
                  >
                    Edge-шлюз
                  </text>
                  <text
                    x="679"
                    y="346"
                    textAnchor="middle"
                    fill="#0d703e"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    исходящее
                  </text>
                  <text
                    x="679"
                    y="360"
                    textAnchor="middle"
                    fill="#0d703e"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    подключение
                  </text>
                  <line x1="642" y1="382" x2="716" y2="382" stroke="rgba(15,23,42,0.11)" />
                  <text
                    x="679"
                    y="404"
                    textAnchor="middle"
                    fill="#4f5d73"
                    fontSize="10"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    Белый список
                  </text>
                  <text
                    x="679"
                    y="418"
                    textAnchor="middle"
                    fill="#4f5d73"
                    fontSize="10"
                    fontFamily="IBM Plex Sans, sans-serif"
                  >
                    целей
                  </text>
                </g>

                {/* ================== УЗЛЫ ОБОРУДОВАНИЯ ПЛОЩАДКИ (с микро-иконками) ================== */}
                {/* 1. Контроллеры */}
                <g
                  opacity={nodeOpacity('plc')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('04')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="760"
                    y="102"
                    width="136"
                    height="56"
                    rx="7"
                    fill="#ffffff"
                    stroke={isNodeActive('plc') ? 'rgba(15,23,42,0.28)' : 'rgba(15,23,42,0.12)'}
                    strokeWidth="1.3"
                  />
                  {/* Мини-иконка ПЛК */}
                  <rect x="772" y="121" width="16" height="18" rx="2" fill="#eef3fc" stroke="#1a4ad1" strokeWidth="1.3" />
                  <rect x="776" y="125" width="8" height="3" fill="#1a4ad1" />
                  <rect x="776" y="131" width="4" height="3" fill="#0d703e" />
                  <text
                    x="797"
                    y="134"
                    fill="#0b1320"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    Контроллеры
                  </text>
                </g>

                {/* 2. Веб-панели и API */}
                <g
                  opacity={nodeOpacity('web')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('04')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="760"
                    y="202"
                    width="136"
                    height="56"
                    rx="7"
                    fill="#ffffff"
                    stroke={isNodeActive('web') ? 'rgba(15,23,42,0.28)' : 'rgba(15,23,42,0.12)'}
                    strokeWidth="1.3"
                  />
                  {/* Мини-иконка веб-панели */}
                  <rect x="772" y="222" width="16" height="16" rx="2" fill="#eef3fc" stroke="#1a4ad1" strokeWidth="1.3" />
                  <line x1="772" y1="227" x2="788" y2="227" stroke="#1a4ad1" strokeWidth="1.3" />
                  <text
                    x="797"
                    y="227"
                    fill="#0b1320"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    Веб-панели
                  </text>
                  <text
                    x="797"
                    y="242"
                    fill="#4f5d73"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="Manrope, sans-serif"
                  >
                    и API
                  </text>
                </g>

                {/* 3. Камеры и PTZ */}
                <g
                  opacity={nodeOpacity('cam')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('05')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="760"
                    y="302"
                    width="136"
                    height="56"
                    rx="7"
                    fill="#ffffff"
                    stroke={isNodeActive('cam') ? 'rgba(15,23,42,0.28)' : 'rgba(15,23,42,0.12)'}
                    strokeWidth="1.3"
                  />
                  {/* Мини-иконка камеры */}
                  <circle cx="780" cy="330" r="8" fill="#eef3fc" stroke="#1a4ad1" strokeWidth="1.3" />
                  <circle cx="780" cy="330" r="3" fill="#1a4ad1" />
                  <text
                    x="797"
                    y="334"
                    fill="#0b1320"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    Камеры и PTZ
                  </text>
                </g>

                {/* 4. SSH / TCP-сервисы */}
                <g
                  opacity={nodeOpacity('other')}
                  style={{ transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onClick={() => handleStepToggle('04')}
                  filter="url(#node-shadow)"
                >
                  <rect
                    x="760"
                    y="402"
                    width="136"
                    height="56"
                    rx="7"
                    fill="#ffffff"
                    stroke={isNodeActive('other') ? 'rgba(15,23,42,0.28)' : 'rgba(15,23,42,0.12)'}
                    strokeWidth="1.3"
                  />
                  {/* Мини-иконка терминала */}
                  <rect x="772" y="422" width="16" height="16" rx="2" fill="#eef3fc" stroke="#1a4ad1" strokeWidth="1.3" />
                  <path d="M776 427 L779 430 L776 433" stroke="#1a4ad1" strokeWidth="1.3" fill="none" />
                  <line x1="781" y1="433" x2="785" y2="433" stroke="#1a4ad1" strokeWidth="1.3" />
                  <text
                    x="797"
                    y="427"
                    fill="#0b1320"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    SSH / TCP
                  </text>
                  <text
                    x="797"
                    y="442"
                    fill="#4f5d73"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="Manrope, sans-serif"
                  >
                    сервисы
                  </text>
                </g>
              </svg>
            </div>

            {/* Мобильная и планшетная схема (< 1180px) */}
            <div className="rl-arch-mobile" data-testid="architecture-svg-mobile-wrap">
              <ArchitectureMobileDiagram
                activeFlow={activeFlow}
                isNodeActive={isNodeActive}
                isEdgeActive={isEdgeActive}
                onStep={handleStepToggle}
              />
            </div>
          </Reveal>

          {/* ПРАВАЯ КОЛОНКА: «Как это работает» — лаконичный интерактивный список шагов */}
          <Reveal delayMs={90}>
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <h2
                id="how-it-works-heading"
                className="font-display font-extrabold tracking-[-0.025em]"
                style={{
                  color: 'var(--ink)',
                  fontSize: 'clamp(1.6rem, 2.4vw, 2.1rem)',
                  lineHeight: 1.15,
                }}
              >
                Как это работает
              </h2>
              {selectedStep && (
                <button
                  type="button"
                  onClick={() => setSelectedStep(null)}
                  className="text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  Показать всё
                </button>
              )}
            </div>

            <ol className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {HOW_IT_WORKS_STEPS.map((step) => {
                const isSelected = selectedStep === step.number;
                return (
                  <li key={step.number} style={{ borderColor: 'var(--line)' }}>
                    <button
                      type="button"
                      onClick={() => handleStepToggle(step.number)}
                      aria-pressed={isSelected}
                      className="group w-full text-left py-3 px-3 -mx-3 rounded-md transition-all duration-200 cursor-pointer flex items-start gap-3.5 hover:bg-[var(--panel)]/65"
                      style={{
                        backgroundColor: isSelected ? 'var(--panel)' : undefined,
                        boxShadow: isSelected ? 'inset 0 0 0 1px var(--accent-line)' : 'none',
                      }}
                    >
                      <span
                        className="font-display font-extrabold text-lg leading-6 shrink-0 tabular-nums transition-opacity"
                        style={{
                          color: 'var(--accent)',
                          opacity: selectedStep && !isSelected ? 0.42 : 1,
                        }}
                      >
                        {step.number}
                      </span>

                      <span className="flex-1 min-w-0">
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className="font-display text-[0.9375rem] font-bold leading-snug transition-colors group-hover:text-[var(--accent)]"
                            style={{
                              color: isSelected ? 'var(--accent)' : 'var(--ink)',
                            }}
                          >
                            {step.title}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 transition-transform ${
                              isSelected
                                ? 'translate-x-0.5 opacity-100'
                                : 'opacity-35 group-hover:opacity-80 group-hover:translate-x-0.5'
                            }`}
                            style={{ color: isSelected ? 'var(--accent)' : 'var(--ink-3)' }}
                            aria-hidden="true"
                          />
                        </span>
                        <span
                          className="block mt-1 text-[0.84375rem] leading-relaxed"
                          style={{
                            color: isSelected ? 'var(--ink-2)' : 'var(--ink-3)',
                          }}
                        >
                          {step.description}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}