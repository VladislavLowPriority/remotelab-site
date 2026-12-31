import type { DocDiagramId } from '../docsTypes';

export interface DocDiagramSvgAsset {
  ariaLabel: string;
  minWidth?: number;
  svg: string;
}

const ARCHITECTURE_C4_SVG = `<svg viewBox="0 0 920 388" xmlns="http://www.w3.org/2000/svg" role="img" style="font-family:'IBM Plex Sans',system-ui,-apple-system,sans-serif;width:100%;height:auto;display:block">
  <defs>
    <marker id="rl-arr-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1a4ad1"/>
    </marker>
    <marker id="rl-arr-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d703e"/>
    </marker>
    <marker id="rl-arr-ink" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f5d73"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="920" height="388" rx="8" fill="#f8fafd"/>

  <!-- User -->
  <g transform="translate(18, 108)">
    <rect width="124" height="176" rx="10" fill="#1a4ad1"/>
    <circle cx="62" cy="48" r="15" fill="#ffffff" fill-opacity="0.94"/>
    <path d="M 38 78 C 38 65, 86 65, 86 78 L 86 83 L 38 83 Z" fill="#ffffff" fill-opacity="0.94"/>
    <text x="62" y="109" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">Пользователь</text>
    <text x="62" y="128" text-anchor="middle" fill="#dbe5ff" font-size="10.5">Десктоп / Веб</text>
    <text x="62" y="146" text-anchor="middle" fill="#dbe5ff" font-size="9.5">ECDSA P-256 PoP</text>
  </g>

  <!-- HUB perimeter -->
  <rect x="208" y="20" width="332" height="348" rx="10" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="224" y="43" fill="#1a4ad1" font-size="12" font-weight="700">RemoteLab HUB (Core)</text>
  <text x="224" y="59" fill="#4f5d73" font-size="10.5">443/tcp · 8189/udp · 8190/udp</text>

  <!-- Row 1 -->
  <g transform="translate(224, 76)">
    <rect width="140" height="54" rx="6" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.34"/>
    <text x="70" y="23" text-anchor="middle" fill="#0b1320" font-size="12" font-weight="700">nginx / Caddy</text>
    <text x="70" y="40" text-anchor="middle" fill="#4f5d73" font-size="10">TLS · WSS · WHEP</text>
  </g>
  <g transform="translate(384, 76)">
    <rect width="140" height="54" rx="6" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.34"/>
    <text x="70" y="23" text-anchor="middle" fill="#0b1320" font-size="12" font-weight="700">IAM Core</text>
    <text x="70" y="40" text-anchor="middle" fill="#4f5d73" font-size="10">Локальный · OIDC · 2FA</text>
  </g>

  <!-- Row 2 -->
  <g transform="translate(224, 152)">
    <rect width="140" height="54" rx="6" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.34"/>
    <text x="70" y="23" text-anchor="middle" fill="#0b1320" font-size="12" font-weight="700">lab-portal</text>
    <text x="70" y="40" text-anchor="middle" fill="#4f5d73" font-size="10">API · SQLite · Аудит</text>
  </g>
  <g transform="translate(384, 152)">
    <rect width="140" height="54" rx="6" fill="#ffffff" stroke="#945200" stroke-opacity="0.48"/>
    <text x="70" y="23" text-anchor="middle" fill="#0b1320" font-size="12" font-weight="700">trakt-signer</text>
    <text x="70" y="40" text-anchor="middle" fill="#945200" font-size="10">Ed25519 (изолирован)</text>
  </g>

  <!-- Row 3 -->
  <g transform="translate(224, 228)">
    <rect width="140" height="54" rx="6" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.34"/>
    <text x="70" y="23" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">MediaMTX Public</text>
    <text x="70" y="40" text-anchor="middle" fill="#4f5d73" font-size="10">WebRTC UDP 8189</text>
  </g>
  <g transform="translate(384, 228)">
    <rect width="140" height="54" rx="6" fill="#ffffff" stroke="#0d703e" stroke-opacity="0.5"/>
    <text x="70" y="23" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">Trakt Gate (Go)</text>
    <text x="70" y="40" text-anchor="middle" fill="#0d703e" font-size="10">edge-hub · Барьер №1</text>
  </g>

  <!-- Row 4: MediaMTX Ingest wide bar -->
  <g transform="translate(224, 294)">
    <rect width="300" height="32" rx="6" fill="#ffffff" stroke="#0d703e" stroke-opacity="0.4"/>
    <text x="150" y="20" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">MediaMTX Ingest — приём WHIP UDP 8190</text>
  </g>

  <!-- HUB internal connectors -->
  <line x1="364" y1="103" x2="382" y2="103" stroke="#4f5d73" stroke-width="1.2" marker-end="url(#rl-arr-ink)"/>
  <line x1="294" y1="130" x2="294" y2="150" stroke="#4f5d73" stroke-width="1.2" marker-end="url(#rl-arr-ink)"/>
  <line x1="364" y1="179" x2="382" y2="179" stroke="#945200" stroke-width="1.2" marker-end="url(#rl-arr-ink)"/>
  <line x1="294" y1="294" x2="294" y2="284" stroke="#4f5d73" stroke-width="1.2" marker-end="url(#rl-arr-ink)"/>

  <rect x="224" y="336" width="300" height="22" rx="4" fill="#dce5f8"/>
  <text x="374" y="351" text-anchor="middle" fill="#143bb0" font-size="10" font-weight="600">Офлайн-лицензия Ed25519: Python + Go</text>

  <!-- NAT barrier -->
  <line x1="584" y1="24" x2="584" y2="362" stroke="#945200" stroke-width="1.5" stroke-dasharray="6 5"/>
  <rect x="546" y="28" width="76" height="32" rx="4" fill="#fff4e0" stroke="#945200" stroke-opacity="0.4"/>
  <text x="584" y="42" text-anchor="middle" fill="#945200" font-size="9.2" font-weight="700">0 входящих</text>
  <text x="584" y="54" text-anchor="middle" fill="#945200" font-size="9.2" font-weight="700">портов</text>
  <rect x="558" y="340" width="52" height="20" rx="4" fill="#fff4e0" stroke="#945200" stroke-opacity="0.45"/>
  <text x="584" y="353.5" text-anchor="middle" fill="#945200" font-size="9.2" font-weight="700">NAT</text>

  <!-- Site perimeter -->
  <rect x="628" y="20" width="274" height="348" rx="10" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="5 3"/>
  <text x="644" y="43" fill="#0d703e" font-size="12" font-weight="700">Площадка (RL EDGE)</text>
  <text x="644" y="59" fill="#4f5d73" font-size="10.5">За межсетевым экраном</text>

  <g transform="translate(644, 134)">
    <rect width="108" height="172" rx="8" fill="#ffffff" stroke="#0d703e" stroke-width="1.5"/>
    <text x="54" y="30" text-anchor="middle" fill="#0b1320" font-size="12.5" font-weight="700">site-agent</text>
    <text x="54" y="50" text-anchor="middle" fill="#0d703e" font-size="10.5" font-weight="600">Барьер №2</text>
    <text x="54" y="74" text-anchor="middle" fill="#4f5d73" font-size="10">Allowlist</text>
    <text x="54" y="93" text-anchor="middle" fill="#4f5d73" font-size="10">Ed25519 билет</text>
    <text x="54" y="112" text-anchor="middle" fill="#4f5d73" font-size="10">Окна доступа</text>
    <text x="54" y="131" text-anchor="middle" fill="#4f5d73" font-size="10">Дрейф часов</text>
    <text x="54" y="150" text-anchor="middle" fill="#4f5d73" font-size="10">audit.jsonl</text>
  </g>

  <g transform="translate(782, 86)">
    <rect width="104" height="54" rx="6" fill="#ffffff" stroke="#4f5d73" stroke-opacity="0.35"/>
    <text x="52" y="23" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">ПЛК / HMI</text>
    <text x="52" y="40" text-anchor="middle" fill="#4f5d73" font-size="9.5">S7 · OPC UA · TCP</text>
  </g>
  <g transform="translate(782, 166)">
    <rect width="104" height="54" rx="6" fill="#ffffff" stroke="#4f5d73" stroke-opacity="0.35"/>
    <text x="52" y="23" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">IP-камеры</text>
    <text x="52" y="40" text-anchor="middle" fill="#4f5d73" font-size="9.5">RTSP · ONVIF</text>
  </g>
  <g transform="translate(782, 246)">
    <rect width="104" height="54" rx="6" fill="#ffffff" stroke="#4f5d73" stroke-opacity="0.35"/>
    <text x="52" y="23" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">Веб / SSH</text>
    <text x="52" y="40" text-anchor="middle" fill="#4f5d73" font-size="9.5">HTTP(S) · SSH</text>
  </g>

  <!-- External arrows -->
  <line x1="142" y1="103" x2="222" y2="103" stroke="#1a4ad1" stroke-width="1.7" marker-end="url(#rl-arr-blue)"/>
  <text x="175" y="93" text-anchor="middle" fill="#1a4ad1" font-size="10" font-weight="700">1. HTTPS</text>

  <line x1="222" y1="255" x2="144" y2="255" stroke="#1a4ad1" stroke-width="1.6" stroke-dasharray="5 3" marker-end="url(#rl-arr-blue)"/>
  <text x="175" y="245" text-anchor="middle" fill="#1a4ad1" font-size="10" font-weight="700">4. WebRTC</text>

  <line x1="644" y1="255" x2="526" y2="255" stroke="#0d703e" stroke-width="1.8" marker-end="url(#rl-arr-green)"/>
  <rect x="546" y="232" width="76" height="18" rx="4" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.3"/>
  <text x="584" y="244.5" text-anchor="middle" fill="#0d703e" font-size="9.2" font-weight="700">2. WSS</text>

  <line x1="644" y1="306" x2="526" y2="306" stroke="#0d703e" stroke-width="1.6" stroke-dasharray="5 3" marker-end="url(#rl-arr-green)"/>
  <rect x="546" y="313" width="76" height="18" rx="4" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.3"/>
  <text x="584" y="325.5" text-anchor="middle" fill="#0d703e" font-size="9.2" font-weight="700">WHIP 8190</text>

  <!-- Local branches -->
  <path d="M 752 193 L 767 193 L 767 113 L 780 113" fill="none" stroke="#4f5d73" stroke-width="1.35" marker-end="url(#rl-arr-ink)"/>
  <line x1="752" y1="193" x2="780" y2="193" stroke="#4f5d73" stroke-width="1.35" marker-end="url(#rl-arr-ink)"/>
  <path d="M 752 193 L 767 193 L 767 273 L 780 273" fill="none" stroke="#4f5d73" stroke-width="1.35" marker-end="url(#rl-arr-ink)"/>
  <text x="765" y="349" text-anchor="middle" fill="#4f5d73" font-size="10" font-weight="600">3. Локальная сеть площадки</text>
</svg>`;

const TRAKT_HANDSHAKE_SVG = `<svg viewBox="0 0 920 272" xmlns="http://www.w3.org/2000/svg" role="img" style="font-family:'IBM Plex Sans',system-ui,-apple-system,sans-serif;width:100%;height:auto;display:block">
  <defs>
    <marker id="tk-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1a4ad1"/>
    </marker>
    <marker id="tk-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d703e"/>
    </marker>
    <marker id="tk-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#945200"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="920" height="272" rx="8" fill="#f8fafd"/>

  <!-- Columns -->
  <g transform="translate(20, 22)">
    <rect width="152" height="228" rx="8" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.4"/>
    <text x="76" y="28" text-anchor="middle" fill="#1a4ad1" font-size="12" font-weight="700">1. Клиент</text>
    <text x="76" y="45" text-anchor="middle" fill="#4f5d73" font-size="10">Desktop / CLI</text>
    <rect x="14" y="64" width="124" height="54" rx="5" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.28"/>
    <text x="76" y="87" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">Ключ сессии</text>
    <text x="76" y="104" text-anchor="middle" fill="#4f5d73" font-size="9.5">ECDSA P-256</text>
    <rect x="14" y="136" width="124" height="70" rx="5" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.28"/>
    <text x="76" y="159" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">CLIENT_AUTH</text>
    <text x="76" y="176" text-anchor="middle" fill="#4f5d73" font-size="9.5">Билет + подпись</text>
    <text x="76" y="191" text-anchor="middle" fill="#4f5d73" font-size="9.5">PoP по nonce</text>
  </g>

  <g transform="translate(216, 22)">
    <rect width="166" height="228" rx="8" fill="#fff8ee" stroke="#945200" stroke-opacity="0.4"/>
    <text x="83" y="28" text-anchor="middle" fill="#945200" font-size="12" font-weight="700">2. trakt-signer</text>
    <text x="83" y="45" text-anchor="middle" fill="#4f5d73" font-size="10">Изолированный сервис</text>
    <rect x="14" y="64" width="138" height="72" rx="5" fill="#ffffff" stroke="#945200" stroke-opacity="0.32"/>
    <text x="83" y="86" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">Выдача билета</text>
    <text x="83" y="103" text-anchor="middle" fill="#4f5d73" font-size="9.5">Ed25519 · TTL ≤ 4 ч</text>
    <text x="83" y="118" text-anchor="middle" fill="#4f5d73" font-size="9.5">(админ ≤ 30 мин)</text>
    <rect x="14" y="152" width="138" height="54" rx="5" fill="#ffffff" stroke="#945200" stroke-opacity="0.32"/>
    <text x="83" y="175" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">Аудит подписи</text>
    <text x="83" y="192" text-anchor="middle" fill="#4f5d73" font-size="9.5">Привязка clientPub / IP</text>
  </g>

  <g transform="translate(426, 22)">
    <rect width="194" height="228" rx="8" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.4"/>
    <text x="97" y="28" text-anchor="middle" fill="#1a4ad1" font-size="12" font-weight="700">3. Trakt Gate</text>
    <text x="97" y="45" text-anchor="middle" fill="#0d703e" font-size="10" font-weight="600">Барьер №1 (WSS / :443)</text>
    <rect x="14" y="64" width="166" height="142" rx="5" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.28"/>
    <text x="97" y="88" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">Rate-limit + LRU блок</text>
    <text x="97" y="109" text-anchor="middle" fill="#4f5d73" font-size="9.8">Проверка Origin / query</text>
    <text x="97" y="130" text-anchor="middle" fill="#4f5d73" font-size="9.8">Проверка Ed25519 билета</text>
    <text x="97" y="151" text-anchor="middle" fill="#4f5d73" font-size="9.8">Проверка PoP P-256</text>
    <text x="97" y="172" text-anchor="middle" fill="#4f5d73" font-size="9.8">Отзыв (Kill-Switch)</text>
    <text x="97" y="193" text-anchor="middle" fill="#4f5d73" font-size="9.8">MatchPinIP &amp; maxConns</text>
  </g>

  <g transform="translate(664, 22)">
    <rect width="144" height="228" rx="8" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.45"/>
    <text x="72" y="28" text-anchor="middle" fill="#0d703e" font-size="12" font-weight="700">4. RL EDGE</text>
    <text x="72" y="45" text-anchor="middle" fill="#0d703e" font-size="10" font-weight="600">Барьер №2</text>
    <rect x="12" y="64" width="120" height="142" rx="5" fill="#ffffff" stroke="#0d703e" stroke-opacity="0.34"/>
    <text x="72" y="88" text-anchor="middle" fill="#0b1320" font-size="10.2" font-weight="600">Повтор Ed25519</text>
    <text x="72" y="110" text-anchor="middle" fill="#4f5d73" font-size="9.6">Сверка agent/target</text>
    <text x="72" y="131" text-anchor="middle" fill="#4f5d73" font-size="9.6">Дрейф часов (fail-closed)</text>
    <text x="72" y="152" text-anchor="middle" fill="#4f5d73" font-size="9.6">Локальный allowlist</text>
    <text x="72" y="173" text-anchor="middle" fill="#4f5d73" font-size="9.6">Окна доступа</text>
    <text x="72" y="194" text-anchor="middle" fill="#4f5d73" font-size="9.6">audit.jsonl</text>
  </g>

  <g transform="translate(838, 96)">
    <rect width="66" height="80" rx="8" fill="#0b1320"/>
    <text x="33" y="36" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">ПЛК</text>
    <text x="33" y="53" text-anchor="middle" fill="#cbd5e1" font-size="9.5">HMI / TCP</text>
  </g>

  <!-- Step arrows -->
  <line x1="172" y1="98" x2="214" y2="98" stroke="#945200" stroke-width="1.6" marker-end="url(#tk-amber)"/>
  <text x="193" y="88" text-anchor="middle" fill="#945200" font-size="9" font-weight="700">запрос</text>

  <path d="M 382 100 L 424 100" fill="none" stroke="#945200" stroke-width="1.2" stroke-dasharray="4 3" marker-end="url(#tk-amber)"/>
  <text x="403" y="90" text-anchor="middle" fill="#945200" font-size="8.6" font-weight="700">pubkeys</text>

  <path d="M 172 172 C 260 264, 340 264, 424 172" fill="none" stroke="#1a4ad1" stroke-width="1.7" marker-end="url(#tk-blue)"/>
  <rect x="242" y="232" width="116" height="17" rx="4" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.3"/>
  <text x="300" y="243.5" text-anchor="middle" fill="#1a4ad1" font-size="9" font-weight="700">WSS /trakt/v1/client</text>

  <line x1="620" y1="136" x2="662" y2="136" stroke="#0d703e" stroke-width="1.8" marker-end="url(#tk-green)"/>
  <text x="641" y="126" text-anchor="middle" fill="#0d703e" font-size="9" font-weight="700">yamux</text>

  <line x1="808" y1="136" x2="836" y2="136" stroke="#0d703e" stroke-width="1.8" marker-end="url(#tk-green)"/>
</svg>`;

const SPLIT_DMZ_SVG = `<svg viewBox="0 0 920 260" xmlns="http://www.w3.org/2000/svg" role="img" style="font-family:'IBM Plex Sans',system-ui,-apple-system,sans-serif;width:100%;height:auto;display:block">
  <defs>
    <marker id="dmz-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1a4ad1"/>
    </marker>
    <marker id="dmz-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d703e"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="920" height="260" rx="8" fill="#f8fafd"/>

  <!-- Internet zone -->
  <rect x="18" y="24" width="166" height="212" rx="10" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.35"/>
  <text x="101" y="48" text-anchor="middle" fill="#1a4ad1" font-size="11.5" font-weight="700">Интернет</text>
  <rect x="34" y="72" width="134" height="58" rx="6" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.3"/>
  <text x="101" y="96" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">Клиенты Desktop</text>
  <text x="101" y="114" text-anchor="middle" fill="#4f5d73" font-size="9.5">WSS + Brokered PKCE</text>
  <rect x="34" y="150" width="134" height="58" rx="6" fill="#ffffff" stroke="#0d703e" stroke-opacity="0.35"/>
  <text x="101" y="174" text-anchor="middle" fill="#0b1320" font-size="11.5" font-weight="700">RL EDGE</text>
  <text x="101" y="192" text-anchor="middle" fill="#0d703e" font-size="9.5">Площадки за NAT</text>

  <!-- DMZ zone -->
  <rect x="274" y="24" width="248" height="212" rx="10" fill="#fff8ee" stroke="#945200" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="398" y="48" text-anchor="middle" fill="#945200" font-size="12" font-weight="700">DMZ (split-gate)</text>
  <text x="398" y="65" text-anchor="middle" fill="#4f5d73" font-size="9.8">Stateless · 0 БД · 0 секретов подписи</text>
  <rect x="294" y="84" width="208" height="62" rx="6" fill="#ffffff" stroke="#945200" stroke-opacity="0.35"/>
  <text x="398" y="109" text-anchor="middle" fill="#0b1320" font-size="12" font-weight="700">Trakt Gate (edge-hub)</text>
  <text x="398" y="128" text-anchor="middle" fill="#4f5d73" font-size="9.8">Порт :443 · Только публичные ключи</text>
  <rect x="294" y="160" width="208" height="54" rx="6" fill="#ffffff" stroke="#945200" stroke-opacity="0.28"/>
  <text x="398" y="182" text-anchor="middle" fill="#0b1320" font-size="10.5" font-weight="600">Веб-пульт и /api/admin/*</text>
  <text x="398" y="199" text-anchor="middle" fill="#b82b20" font-size="9.8" font-weight="600">Возвращают HTTP 404</text>

  <!-- Private LAN zone -->
  <rect x="614" y="24" width="288" height="212" rx="10" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 3"/>
  <text x="758" y="48" text-anchor="middle" fill="#0d703e" font-size="12" font-weight="700">Закрытая ЛВС (split-core)</text>
  <text x="758" y="65" text-anchor="middle" fill="#4f5d73" font-size="9.8">0 входящих портов из интернета</text>

  <rect x="634" y="82" width="122" height="62" rx="6" fill="#ffffff" stroke="#0d703e" stroke-opacity="0.35"/>
  <text x="695" y="106" text-anchor="middle" fill="#0b1320" font-size="11" font-weight="700">trakt-connector</text>
  <text x="695" y="124" text-anchor="middle" fill="#0d703e" font-size="9.3">Исходящий WSS</text>

  <rect x="768" y="82" width="116" height="62" rx="6" fill="#ffffff" stroke="#1a4ad1" stroke-opacity="0.32"/>
  <text x="826" y="106" text-anchor="middle" fill="#0b1320" font-size="11" font-weight="700">lab-portal</text>
  <text x="826" y="124" text-anchor="middle" fill="#4f5d73" font-size="9.3">SQLite · IAM</text>

  <rect x="634" y="160" width="250" height="54" rx="6" fill="#ffffff" stroke="#945200" stroke-opacity="0.35"/>
  <text x="759" y="182" text-anchor="middle" fill="#0b1320" font-size="11" font-weight="700">trakt-signer + Админ-панель</text>
  <text x="759" y="199" text-anchor="middle" fill="#4f5d73" font-size="9.5">Доступ в пульт: ЛВС или цель tgt_hub_admin</text>

  <!-- Arrows -->
  <line x1="168" y1="101" x2="292" y2="101" stroke="#1a4ad1" stroke-width="1.7" marker-end="url(#dmz-blue)"/>
  <text x="228" y="92" text-anchor="middle" fill="#1a4ad1" font-size="9" font-weight="700">/trakt/v1/client</text>

  <line x1="168" y1="179" x2="274" y2="128" stroke="#0d703e" stroke-width="1.7" marker-end="url(#dmz-green)"/>
  <text x="222" y="170" text-anchor="middle" fill="#0d703e" font-size="9" font-weight="700">/trakt/v1/edge</text>

  <line x1="634" y1="113" x2="504" y2="113" stroke="#0d703e" stroke-width="1.9" marker-end="url(#dmz-green)"/>
  <rect x="526" y="90" width="84" height="17" rx="4" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.3"/>
  <text x="568" y="102" text-anchor="middle" fill="#0d703e" font-size="9" font-weight="700">/trakt/v1/core</text>
</svg>`;

const CONNECTION_FLOW_SVG = `<svg viewBox="0 0 920 142" xmlns="http://www.w3.org/2000/svg" role="img" style="font-family:'IBM Plex Sans',system-ui,-apple-system,sans-serif;width:100%;height:auto;display:block">
  <defs>
    <marker id="cf-ink" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#768499"/>
    </marker>
  </defs>

  <!-- Step 1 -->
  <g transform="translate(8, 12)">
    <rect width="206" height="118" rx="8" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.3"/>
    <circle cx="26" cy="28" r="12" fill="#1a4ad1"/>
    <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">1</text>
    <text x="48" y="32" fill="#0b1320" font-size="12.5" font-weight="700">Выпуск кода</text>
    <rect x="14" y="52" width="178" height="28" rx="4" fill="#ffffff" stroke="#d5deec"/>
    <text x="103" y="70" text-anchor="middle" fill="#1a4ad1" font-size="10" font-weight="600" font-family="'JetBrains Mono',monospace">rl-ctl edge enroll-create</text>
    <text x="14" y="100" fill="#2b3748" font-size="10.2">Одноразовый код, URL и WSS</text>
  </g>
  <line x1="214" y1="71" x2="236" y2="71" stroke="#768499" stroke-width="1.6" marker-end="url(#cf-ink)"/>

  <!-- Step 2 -->
  <g transform="translate(240, 12)">
    <rect width="206" height="118" rx="8" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.3"/>
    <circle cx="26" cy="28" r="12" fill="#0d703e"/>
    <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">2</text>
    <text x="48" y="32" fill="#0b1320" font-size="12.5" font-weight="700">Привязка шлюза</text>
    <rect x="14" y="52" width="178" height="28" rx="4" fill="#ffffff" stroke="#cbe2d6"/>
    <text x="103" y="70" text-anchor="middle" fill="#0d703e" font-size="10" font-weight="600" font-family="'JetBrains Mono',monospace">site-agent enroll</text>
    <text x="14" y="100" fill="#2b3748" font-size="10.2">Ключ Ed25519 и туннель WSS</text>
  </g>
  <line x1="446" y1="71" x2="468" y2="71" stroke="#768499" stroke-width="1.6" marker-end="url(#cf-ink)"/>

  <!-- Step 3 -->
  <g transform="translate(472, 12)">
    <rect width="206" height="118" rx="8" fill="#eef7f2" stroke="#0d703e" stroke-opacity="0.3"/>
    <circle cx="26" cy="28" r="12" fill="#0d703e"/>
    <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">3</text>
    <text x="48" y="32" fill="#0b1320" font-size="12.5" font-weight="700">Оборудование</text>
    <rect x="14" y="52" width="178" height="28" rx="4" fill="#ffffff" stroke="#cbe2d6"/>
    <text x="103" y="70" text-anchor="middle" fill="#0d703e" font-size="10" font-weight="600" font-family="'JetBrains Mono',monospace">targets / cameras set</text>
    <text x="14" y="100" fill="#2b3748" font-size="10.2">Allowlist, Барьер №2 и policy</text>
  </g>
  <line x1="678" y1="71" x2="700" y2="71" stroke="#768499" stroke-width="1.6" marker-end="url(#cf-ink)"/>

  <!-- Step 4 -->
  <g transform="translate(704, 12)">
    <rect width="208" height="118" rx="8" fill="#eef3fc" stroke="#1a4ad1" stroke-opacity="0.3"/>
    <circle cx="26" cy="28" r="12" fill="#1a4ad1"/>
    <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">4</text>
    <text x="48" y="32" fill="#0b1320" font-size="12.5" font-weight="700">Стенд и роли IAM</text>
    <rect x="14" y="52" width="180" height="28" rx="4" fill="#ffffff" stroke="#d5deec"/>
    <text x="104" y="70" text-anchor="middle" fill="#1a4ad1" font-size="10" font-weight="600" font-family="'JetBrains Mono',monospace">rl-ctl iam targets / roles</text>
    <text x="14" y="100" fill="#2b3748" font-size="10.2">Публикация целей и доступов</text>
  </g>
</svg>`;

export const DOC_DIAGRAM_SVGS: Record<DocDiagramId, DocDiagramSvgAsset> = {
  'architecture-c4': {
    ariaLabel: 'Схема взаимодействия RemoteLab HUB, шлюза RL EDGE и оборудования площадки',
    minWidth: 560,
    svg: ARCHITECTURE_C4_SVG,
  },
  'trakt-handshake': {
    ariaLabel: 'Пошаговая схема авторизации Trakt WSS с билетом Ed25519, PoP P-256 и двумя барьерами',
    minWidth: 560,
    svg: TRAKT_HANDSHAKE_SVG,
  },
  'split-dmz': {
    ariaLabel: 'Схема разделённого развёртывания Split DMZ: Trakt Gate в DMZ и Core HUB в закрытой ЛВС',
    minWidth: 560,
    svg: SPLIT_DMZ_SVG,
  },
  'connection-flow': {
    ariaLabel: 'Четыре шага подключения площадки RL EDGE к RemoteLab HUB',
    minWidth: 520,
    svg: CONNECTION_FLOW_SVG,
  },
};
