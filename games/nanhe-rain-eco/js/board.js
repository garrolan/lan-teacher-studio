/* =========================================================
   js/board.js — Cute Q-Style Japanese Miniature Nanhe Campus
   Live Environmental Transformation Props + Ambient & Battle FX
   + Floating Tabletop Combat Numbers
   ========================================================= */

window.NanheBoard = (function () {
  let svgHost = null;
  let canvas = null;
  let ctx = null;
  let spotLayer = null;
  let floatLayer = null;

  let activeFx = "none"; // none | rain | heat | wind | butterfly | festive
  let fxIntensity = 0;
  let targetFxIntensity = 0;
  let butterflyCount = 6;

  let raindrops = [];
  let ripples = [];
  let butterflies = [];
  let leaves = [];
  let sparkles = [];
  let animId = null;
  let lastTime = 0;
  let elapsed = 0;

  // Cute Q-style miniature SVG prop rendered right on the campus when a card is played!
  function buildPropSVG(cardId, cx, cy) {
    const gStart = `<g class="live-prop" transform="translate(${cx}, ${cy})">`;
    const gEnd = `</g>`;
    switch (cardId) {
      case "tree":
        return `${gStart}
          <ellipse cx="0" cy="14" rx="28" ry="11" fill="rgba(20,83,45,0.28)"/>
          <rect x="-5" y="-2" width="10" height="16" rx="4" fill="#8d5524" stroke="#5c3317" stroke-width="2"/>
          <circle cx="-13" cy="-10" r="15" fill="#22c55e" stroke="#14532d" stroke-width="2.2"/>
          <circle cx="12" cy="-8" r="14" fill="#16a34a" stroke="#14532d" stroke-width="2.2"/>
          <circle cx="0" cy="-19" r="16" fill="#4ade80" stroke="#14532d" stroke-width="2.2"/>
          <circle cx="-4" cy="-23" r="4" fill="#bbf7d0" opacity="0.8"/>
        ${gEnd}`;
      case "barrel":
        return `${gStart}
          <ellipse cx="0" cy="13" rx="20" ry="8" fill="rgba(2,132,199,0.28)"/>
          <rect x="-14" y="-12" width="28" height="25" rx="9" fill="#38bdf8" stroke="#0369a1" stroke-width="2.4"/>
          <ellipse cx="0" cy="-12" rx="15" ry="6" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.2"/>
          <line x1="-13" y1="-2" x2="13" y2="-2" stroke="#0284c7" stroke-width="2.2"/>
          <line x1="-13" y1="6" x2="13" y2="6" stroke="#0284c7" stroke-width="2.2"/>
          <circle cx="14" cy="-16" r="5" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.5"/>
        ${gEnd}`;
      case "compost":
        return `${gStart}
          <ellipse cx="0" cy="13" rx="24" ry="8" fill="rgba(120,53,15,0.26)"/>
          <rect x="-18" y="-10" width="36" height="22" rx="5" fill="#d99b66" stroke="#78350f" stroke-width="2.4"/>
          <line x1="-18" y1="-2" x2="18" y2="-2" stroke="#78350f" stroke-width="2"/>
          <line x1="-18" y1="5" x2="18" y2="5" stroke="#78350f" stroke-width="2"/>
          <ellipse cx="-6" cy="-11" rx="8" ry="5" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>
          <ellipse cx="7" cy="-12" rx="9" ry="5" fill="#ea580c" stroke="#92400e" stroke-width="1.8"/>
          <circle cx="0" cy="-16" r="5" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
        ${gEnd}`;
      case "butterfly":
        return `${gStart}
          <ellipse cx="0" cy="10" rx="28" ry="12" fill="#86efac" stroke="#16a34a" stroke-width="2"/>
          <circle cx="-13" cy="6" r="6" fill="#f472b6" stroke="#9d174d" stroke-width="1.6"/>
          <circle cx="0" cy="2" r="7" fill="#facc15" stroke="#a16207" stroke-width="1.6"/>
          <circle cx="13" cy="7" r="6" fill="#c084fc" stroke="#6b21a8" stroke-width="1.6"/>
          <circle cx="-6" cy="13" r="5" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/>
          <circle cx="9" cy="14" r="5" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>
          <text x="0" y="-10" text-anchor="middle" font-size="18">🦋</text>
        ${gEnd}`;
      case "aquatic":
        return `${gStart}
          <ellipse cx="0" cy="4" rx="30" ry="15" fill="rgba(56,189,248,0.45)" stroke="#0284c7" stroke-width="2"/>
          <circle cx="-12" cy="4" r="10" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
          <circle cx="11" cy="6" r="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
          <circle cx="-12" cy="1" r="5" fill="#f472b6" stroke="#be185d" stroke-width="1.5"/>
          <circle cx="11" cy="3" r="4.5" fill="#fbcfe8" stroke="#be185d" stroke-width="1.5"/>
          <circle cx="0" cy="-4" r="6" fill="#86efac" stroke="#15803d" stroke-width="1.8"/>
        ${gEnd}`;
      case "drain":
        return `${gStart}
          <rect x="-20" y="-8" width="40" height="18" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.4"/>
          <line x1="-12" y1="-8" x2="-12" y2="10" stroke="#0369a1" stroke-width="2.4"/>
          <line x1="0" y1="-8" x2="0" y2="10" stroke="#0369a1" stroke-width="2.4"/>
          <line x1="12" y1="-8" x2="12" y2="10" stroke="#0369a1" stroke-width="2.4"/>
          <text x="16" y="-10" text-anchor="middle" font-size="14">✨</text>
        ${gEnd}`;
      case "swale":
        return `${gStart}
          <path d="M -28 6 Q 0 -10 28 6 Q 0 20 -28 6 Z" fill="#6ee7b7" stroke="#059669" stroke-width="2.4"/>
          <ellipse cx="-10" cy="6" rx="6" ry="3.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
          <ellipse cx="4" cy="4" rx="7" ry="4" fill="#93c5fd" stroke="#0284c7" stroke-width="1.5"/>
          <ellipse cx="14" cy="8" rx="5" ry="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
        ${gEnd}`;
      case "community":
        return `${gStart}
          <ellipse cx="0" cy="14" rx="24" ry="8" fill="rgba(190,18,60,0.22)"/>
          <rect x="-15" y="-2" width="5" height="16" rx="2" fill="#92400e"/>
          <rect x="10" y="-2" width="5" height="16" rx="2" fill="#92400e"/>
          <path d="M -22 0 Q 0 -20 22 0 Z" fill="#fb7185" stroke="#9f1239" stroke-width="2.4"/>
          <circle cx="-8" cy="2" r="3" fill="#facc15"/>
          <circle cx="0" cy="4" r="3" fill="#38bdf8"/>
          <circle cx="8" cy="2" r="3" fill="#4ade80"/>
        ${gEnd}`;
      case "open_bucket":
        return `${gStart}
          <ellipse cx="0" cy="12" rx="18" ry="7" fill="rgba(153,27,27,0.3)"/>
          <polygon points="-13,-8 13,-8 10,12 -10,12" fill="#94a3b8" stroke="#334155" stroke-width="2.2"/>
          <ellipse cx="0" cy="-8" rx="13" ry="4.5" fill="#65a30d" stroke="#3f6212" stroke-width="1.8"/>
          <text x="0" y="-14" text-anchor="middle" font-size="16">🦟</text>
        ${gEnd}`;
      case "chemical":
        return `${gStart}
          <ellipse cx="0" cy="8" rx="26" ry="11" fill="rgba(147,51,234,0.32)" stroke="#7e22ce" stroke-width="2" stroke-dasharray="4 3"/>
          <rect x="-9" y="-10" width="18" height="20" rx="5" fill="#facc15" stroke="#713f12" stroke-width="2"/>
          <text x="0" y="-12" text-anchor="middle" font-size="15">☠️</text>
        ${gEnd}`;
      case "concrete":
        return `${gStart}
          <rect x="-22" y="-10" width="44" height="22" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="2.4"/>
          <line x1="0" y1="-10" x2="0" y2="12" stroke="#64748b" stroke-width="2"/>
          <text x="0" y="-13" text-anchor="middle" font-size="15">🔥</text>
        ${gEnd}`;
      default:
        return "";
    }
  }

  function buildCampusSVG() {
    return `
    <svg viewBox="0 0 1000 680" class="campus-svg" role="img" aria-label="南和國小 Q版日式微縮盤地圖">
      <defs>
        <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a7e38c"/>
          <stop offset="100%" stop-color="#7ec868"/>
        </linearGradient>
        <linearGradient id="plazaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fbf3e4"/>
          <stop offset="100%" stop-color="#eadbc2"/>
        </linearGradient>
        <linearGradient id="roofWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f59e56"/>
          <stop offset="100%" stop-color="#d9722c"/>
        </linearGradient>
        <linearGradient id="roofBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4fb3e8"/>
          <stop offset="100%" stop-color="#227db8"/>
        </linearGradient>
        <linearGradient id="roofPurple" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d8b4fe"/>
          <stop offset="100%" stop-color="#9333ea"/>
        </linearGradient>
        <linearGradient id="roofRose" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fda4af"/>
          <stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
        <filter id="softShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#3b2b1a" flood-opacity="0.22"/>
        </filter>
        <filter id="miniShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#3b2b1a" flood-opacity="0.2"/>
        </filter>
      </defs>

      <!-- Cute Pastel Japanese Watercolor Meadow Backdrop -->
      <rect x="0" y="0" width="1000" height="680" rx="22" fill="url(#grassGrad)"/>
      <!-- Soft sunlit meadow patches & scattered wildflowers -->
      <ellipse cx="120" cy="100" rx="110" ry="56" fill="#ccf2a7" opacity="0.45"/>
      <ellipse cx="900" cy="600" rx="120" ry="60" fill="#64b855" opacity="0.32"/>
      <g opacity="0.85">
        <circle cx="96" cy="128" r="3.5" fill="#fffbeb"/><circle cx="110" cy="140" r="3" fill="#fde047"/>
        <circle cx="940" cy="162" r="3.5" fill="#fffbeb"/><circle cx="954" cy="176" r="3" fill="#fbcfe8"/>
        <circle cx="48" cy="360" r="3.5" fill="#fde047"/><circle cx="62" cy="382" r="3" fill="#fffbeb"/>
        <circle cx="952" cy="430" r="3.5" fill="#fde047"/><circle cx="936" cy="450" r="3" fill="#fffbeb"/>
      </g>
      <!-- Puffy Q-style Decorative Clouds at Corners -->
      <g fill="#ffffff" opacity="0.72">
        <circle cx="118" cy="26" r="14"/><circle cx="136" cy="22" r="18"/><circle cx="156" cy="28" r="12"/>
        <circle cx="934" cy="26" r="13"/><circle cx="952" cy="22" r="16"/><circle cx="968" cy="28" r="11"/>
      </g>
      <rect x="12" y="12" width="976" height="656" rx="18" fill="none" stroke="rgba(255,253,245,0.62)" stroke-width="3.5"/>

      <!-- South Front Road (竹16) -->
      <rect x="24" y="622" width="952" height="40" rx="10" fill="#64748b" stroke="#475569" stroke-width="2"/>
      <line x1="40" y1="642" x2="960" y2="642" stroke="#f1f5f9" stroke-width="2.5" stroke-dasharray="18 14" opacity="0.7"/>
      <g fill="#ffffff" opacity="0.92">
        <rect x="444" y="626" width="8" height="32" rx="3"/>
        <rect x="458" y="626" width="8" height="32" rx="3"/>
        <rect x="472" y="626" width="8" height="32" rx="3"/>
        <rect x="486" y="626" width="8" height="32" rx="3"/>
        <rect x="500" y="626" width="8" height="32" rx="3"/>
      </g>

      <!-- Main Campus Warm Sandstone Plaza -->
      <rect x="82" y="172" width="836" height="424" rx="24" fill="url(#plazaGrad)" stroke="#c7b293" stroke-width="3.5"/>

      <!-- NORTH: 上操場 (Left / Center / Right) & 護坡擋土牆 -->
      <g filter="url(#softShadow)">
        <rect x="176" y="148" width="568" height="22" rx="6" fill="#94a3b8" stroke="#64748b" stroke-width="2"/>
        <rect x="166" y="34" width="588" height="118" rx="24" fill="#8ad174" stroke="#4d8f3d" stroke-width="2.5"/>
        <rect x="196" y="48" width="528" height="88" rx="44" fill="#e0745a" stroke="#ffffff" stroke-width="3"/>
        <rect x="244" y="66" width="432" height="52" rx="26" fill="#74cc6f"/>
        <line x1="358" y1="48" x2="358" y2="136" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="6 5"/>
        <line x1="572" y1="48" x2="572" y2="136" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="6 5"/>
        <g fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2">
          <rect x="434" y="146" width="64" height="6"/>
          <rect x="434" y="152" width="64" height="6"/>
          <rect x="434" y="158" width="64" height="6"/>
          <rect x="434" y="164" width="64" height="6"/>
        </g>
      </g>
      <g class="map-label" transform="translate(500, 34)">
        <rect x="-86" y="-14" width="172" height="26" rx="13" fill="#fffdf8" stroke="#c2410c" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="13.5" font-weight="900" fill="#7c2d12">🏃 上操場（左・中・右）</text>
      </g>

      <!-- Northeast: 水生池 -->
      <g filter="url(#miniShadow)">
        <rect x="780" y="44" width="142" height="100" rx="20" fill="#cbd5e1" stroke="#64748b" stroke-width="2.5"/>
        <rect x="788" y="52" width="126" height="84" rx="15" fill="#38bdf8"/>
        <ellipse cx="832" cy="84" rx="22" ry="10" fill="#7dd3fc" opacity="0.7"/>
        <circle cx="882" cy="108" r="9" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
      </g>
      <g class="map-label" transform="translate(851, 40)">
        <rect x="-44" y="-13" width="88" height="25" rx="12" fill="#fffdf8" stroke="#0284c7" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="13" font-weight="900" fill="#0369a1">🪷 水生池</text>
      </g>

      <!-- NORTH-CENTER: 下操場 & 司令台 -->
      <g filter="url(#miniShadow)">
        <rect x="234" y="192" width="462" height="122" rx="14" fill="#34b37e" stroke="#ffffff" stroke-width="3"/>
        <line x1="465" y1="194" x2="465" y2="312" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="465" cy="253" r="24" fill="#25c488" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="236" y="226" width="54" height="54" rx="4" fill="#e07452" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="640" y="226" width="54" height="54" rx="4" fill="#e07452" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="424" y="322" width="82" height="22" rx="6" fill="#dfd0b4" stroke="#8f7858" stroke-width="2"/>
        <text x="465" y="337" text-anchor="middle" font-size="11.5" font-weight="800" fill="#5c4732">司令台</text>
      </g>
      <g class="map-label" transform="translate(500, 248)">
        <rect x="-56" y="-14" width="112" height="28" rx="14" fill="#fffdf8" stroke="#0f766e" stroke-width="2"/>
        <text x="0" y="5" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f5132">🏀 下操場</text>
      </g>

      <!-- Playground Equipment -->
      <g transform="translate(738, 250)" filter="url(#miniShadow)">
        <circle cx="0" cy="0" r="30" fill="#fef08a" stroke="#d97706" stroke-width="2.5"/>
        <rect x="-11" y="-11" width="16" height="16" rx="4" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.5"/>
        <polygon points="4,-4 20,10 13,16 -2,4" fill="#f97316" stroke="#c2410c" stroke-width="1.5"/>
        <text x="0" y="43" text-anchor="middle" font-size="11.5" font-weight="800" fill="#78350f">遊戲器材區</text>
      </g>

      <!-- WEST WING: 行政樓, 花園, 蝴蝶生態園 & 社區活動中心 -->
      <g filter="url(#softShadow)">
        <rect x="96" y="206" width="72" height="156" rx="12" fill="#fff7dc" stroke="#b45309" stroke-width="2.5"/>
        <rect x="96" y="206" width="72" height="24" rx="10" fill="url(#roofWarm)"/>
        <g fill="#7dd3fc" stroke="#0284c7" stroke-width="1">
          <rect x="108" y="242" width="48" height="12" rx="4"/>
          <rect x="108" y="266" width="48" height="12" rx="4"/>
          <rect x="108" y="290" width="48" height="12" rx="4"/>
          <rect x="108" y="314" width="48" height="12" rx="4"/>
        </g>
      </g>
      <g class="map-label" transform="translate(190, 286)">
        <rect x="-44" y="-18" width="88" height="36" rx="12" fill="#fffdf8" stroke="#b45309" stroke-width="2"/>
        <text x="0" y="-2" text-anchor="middle" font-size="12.5" font-weight="900" fill="#78350f">行政樓</text>
        <text x="0" y="12" text-anchor="middle" font-size="10" font-weight="700" fill="#92400e">辦公室・自然</text>
      </g>

      <!-- Oval Garden -->
      <g filter="url(#miniShadow)">
        <ellipse cx="212" cy="340" rx="34" ry="20" fill="#6ee774" stroke="#2f855a" stroke-width="2.2"/>
        <circle cx="198" cy="338" r="4.5" fill="#facc15"/>
        <circle cx="214" cy="333" r="4.5" fill="#f472b6"/>
        <circle cx="225" cy="343" r="4.5" fill="#fb923c"/>
      </g>

      <!-- Southwest: 蝴蝶生態園 (with cute wooden picket fence) -->
      <g filter="url(#miniShadow)">
        <rect x="20" y="426" width="86" height="162" rx="18" fill="#5ce68a" stroke="#15803d" stroke-width="2.8"/>
        <rect x="24" y="430" width="78" height="154" rx="14" fill="none" stroke="#92400e" stroke-width="2.5" stroke-dasharray="6 8" opacity="0.65"/>
        <circle cx="44" cy="462" r="5.5" fill="#facc15"/>
        <circle cx="80" cy="456" r="5.5" fill="#f472b6"/>
        <circle cx="52" cy="512" r="5.5" fill="#c084fc"/>
        <circle cx="84" cy="536" r="5.5" fill="#fb923c"/>
        <circle cx="46" cy="564" r="5.5" fill="#facc15"/>
      </g>
      <g class="map-label" transform="translate(104, 526)">
        <rect x="-42" y="-21" width="84" height="42" rx="12" fill="#fffdf8" stroke="#15803d" stroke-width="2"/>
        <text x="0" y="-3" text-anchor="middle" font-size="12.5" font-weight="900" fill="#14532d">🌼 蝴蝶</text>
        <text x="0" y="13" text-anchor="middle" font-size="12.5" font-weight="900" fill="#14532d">生態園</text>
      </g>

      <!-- 社區活動中心 (Right next to 蝴蝶生態園!) -->
      <g filter="url(#softShadow)">
        <rect x="114" y="476" width="88" height="106" rx="14" fill="#fff1f2" stroke="#be123c" stroke-width="2.5"/>
        <rect x="114" y="476" width="88" height="24" rx="10" fill="url(#roofRose)"/>
        <rect x="128" y="512" width="60" height="14" rx="4" fill="#fda4af" opacity="0.8"/>
        <rect x="142" y="544" width="32" height="38" rx="6" fill="#fecdd3" stroke="#be123c" stroke-width="2"/>
      </g>
      <g class="map-label" transform="translate(298, 512)">
        <rect x="-54" y="-13" width="108" height="26" rx="12" fill="#fff1f2" stroke="#be123c" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="12" font-weight="900" fill="#9f1239">🏘️ 社區活動中心</text>
      </g>

      <!-- CENTER: 教學大樓 & 中廊穿堂 -->
      <g filter="url(#softShadow)">
        <rect x="196" y="384" width="236" height="80" rx="12" fill="#fff6da" stroke="#b45309" stroke-width="2.5"/>
        <rect x="196" y="384" width="236" height="25" rx="10" fill="url(#roofBlue)"/>
        <rect x="498" y="384" width="246" height="80" rx="12" fill="#fff6da" stroke="#b45309" stroke-width="2.5"/>
        <rect x="498" y="384" width="246" height="25" rx="10" fill="url(#roofWarm)"/>
        <rect x="432" y="380" width="66" height="88" rx="8" fill="#f1f5f9" stroke="#64748b" stroke-width="2.2"/>
        <rect x="430" y="394" width="70" height="16" rx="6" fill="#f59e0b"/>
        <g fill="#7dd3fc" stroke="#0284c7" stroke-width="1">
          <rect x="210" y="422" width="42" height="14" rx="4"/>
          <rect x="266" y="422" width="42" height="14" rx="4"/>
          <rect x="322" y="422" width="42" height="14" rx="4"/>
          <rect x="378" y="422" width="40" height="14" rx="4"/>
          <rect x="516" y="422" width="44" height="14" rx="4"/>
          <rect x="574" y="422" width="44" height="14" rx="4"/>
          <rect x="632" y="422" width="44" height="14" rx="4"/>
          <rect x="690" y="422" width="38" height="14" rx="4"/>
        </g>
      </g>
      <g class="map-label" transform="translate(362, 412)">
        <rect x="-78" y="-13" width="156" height="25" rx="12" fill="#fffdf8" stroke="#1e6fa8" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="12" font-weight="900" fill="#0c4a6e">🏫 教學大樓西側</text>
      </g>
      <g class="map-label" transform="translate(500, 412)">
        <rect x="-32" y="-13" width="64" height="25" rx="12" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="12.5" font-weight="900" fill="#92400e">中廊</text>
      </g>
      <g class="map-label" transform="translate(636, 412)">
        <rect x="-78" y="-13" width="156" height="25" rx="12" fill="#fffdf8" stroke="#c2410c" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="12" font-weight="900" fill="#7c2d12">🏫 教學大樓東側</text>
      </g>

      <!-- EAST CAMPUS: 廚房, 和童農場, 蝴蝶館, 大榕樹 -->
      <g filter="url(#softShadow)">
        <rect x="816" y="176" width="96" height="70" rx="14" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.5"/>
        <rect x="816" y="176" width="96" height="22" rx="10" fill="#eab308"/>
      </g>
      <g class="map-label" transform="translate(884, 240)">
        <rect x="-42" y="-13" width="84" height="26" rx="13" fill="#fffdf8" stroke="#a16207" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="12.5" font-weight="900" fill="#713f12">🍳 廚房</text>
      </g>

      <!-- Hetong Farm -->
      <g id="svg-hetong-farm" filter="url(#softShadow)">
        <rect x="794" y="272" width="132" height="114" rx="18" fill="#d9f99d" stroke="#4d7c0f" stroke-width="2.8"/>
        <rect x="810" y="288" width="100" height="20" rx="6" fill="#854d0e"/>
        <rect x="814" y="292" width="92" height="12" rx="4" fill="#4ade80" id="crop-strip-1"/>
        <rect x="810" y="318" width="100" height="20" rx="6" fill="#854d0e"/>
        <rect x="814" y="322" width="92" height="12" rx="4" fill="#86efac" id="crop-strip-2"/>
        <rect x="810" y="348" width="100" height="20" rx="6" fill="#854d0e"/>
        <rect x="814" y="352" width="92" height="12" rx="4" fill="#4ade80" id="crop-strip-3"/>
      </g>
      <g class="map-label" transform="translate(866, 352)">
        <rect x="-54" y="-13" width="108" height="26" rx="13" fill="#f7fee7" stroke="#4d7c0f" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="13" font-weight="900" fill="#365314">🌱 和童農場</text>
      </g>

      <!-- Butterfly Pavilion -->
      <g filter="url(#softShadow)">
        <rect x="814" y="408" width="110" height="78" rx="16" fill="#faf5ff" stroke="#9333ea" stroke-width="2.5"/>
        <rect x="814" y="408" width="110" height="22" rx="12" fill="url(#roofPurple)"/>
        <text x="869" y="466" text-anchor="middle" font-size="24">🦋</text>
      </g>
      <g class="map-label" transform="translate(804, 446)">
        <rect x="-46" y="-13" width="92" height="25" rx="12" fill="#faf5ff" stroke="#7e22ce" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="12.5" font-weight="900" fill="#6b21a8">🦋 蝴蝶館</text>
      </g>

      <!-- Giant Banyan Tree -->
      <g transform="translate(904, 556)" filter="url(#softShadow)">
        <circle cx="0" cy="0" r="44" fill="#2e7d32" stroke="#14532d" stroke-width="2.5"/>
        <circle cx="-16" cy="-10" r="24" fill="#388e3c"/>
        <circle cx="14" cy="-8" r="22" fill="#43a047"/>
        <rect x="-38" y="28" width="76" height="24" rx="12" fill="#fffdf8" stroke="#166534" stroke-width="2"/>
        <text x="0" y="44" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">🌳 大榕樹</text>
      </g>

      <!-- SOUTH FRONT COURTYARD -->
      <ellipse cx="326" cy="544" rx="60" ry="30" fill="#7dd66b" stroke="#4d9e40" stroke-width="2.2"/>
      <ellipse cx="628" cy="544" rx="68" ry="32" fill="#7dd66b" stroke="#4d9e40" stroke-width="2.2"/>
      <g filter="url(#miniShadow)">
        <circle cx="465" cy="536" r="34" fill="#e6d7bd" stroke="#b9a88d" stroke-width="2.2"/>
        <circle cx="465" cy="536" r="25" fill="#5cb85c"/>
        <circle cx="452" cy="526" r="4" fill="#facc15"/>
        <circle cx="478" cy="526" r="4" fill="#fb923c"/>
      </g>
      <g filter="url(#miniShadow)">
        <rect x="416" y="586" width="15" height="22" rx="4" fill="#b08968" stroke="#7f5539" stroke-width="2"/>
        <rect x="499" y="586" width="15" height="22" rx="4" fill="#b08968" stroke="#7f5539" stroke-width="2"/>
      </g>
      <g class="map-label" transform="translate(500, 608)">
        <rect x="-68" y="-13" width="136" height="26" rx="13" fill="#fffbeb" stroke="#b45309" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="13" font-weight="900" fill="#14532d">🏫 南和國小校門口</text>
      </g>

      <!-- LIVE ENVIRONMENTAL PROPS LAYER (spawns cute Q-style visuals as cards are played!) -->
      <g id="svg-live-props"></g>

      <!-- Compass -->
      <g transform="translate(48, 50)">
        <circle cx="0" cy="0" r="21" fill="#fffdf8" stroke="#334155" stroke-width="2"/>
        <polygon points="0,-13 5,2 0,-1 -5,2" fill="#dc2626"/>
        <text x="0" y="15" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e293b">北 N</text>
      </g>
    </svg>`;
  }

  function init(opts) {
    svgHost = document.getElementById("campus-svg-host");
    canvas = document.getElementById("fx-canvas");
    spotLayer = document.getElementById("spot-layer");
    floatLayer = document.getElementById("float-layer");
    if (!svgHost || !canvas || !spotLayer) return;

    svgHost.innerHTML = `
      <img src="assets/campus_nanhe_map.jpg" alt="南和國小 Q版日式微縮盤底圖" class="campus-photo-bg" onload="this.classList.add('loaded'); document.getElementById('campus-svg-host').classList.add('has-photo-map');" onerror="this.remove();" />
      ${buildCampusSVG()}
    `;
    ctx = canvas.getContext("2d");

    initParticles();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    renderSpotButtons(opts.onSpotClick);

    lastTime = performance.now();
    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
  }

  function resizeCanvas() {
    if (!canvas || !svgHost) return;
    const rect = svgHost.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    raindrops = Array.from({ length: 105 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 10 + Math.random() * 14,
      speed: 0.65 + Math.random() * 0.5
    }));
    ripples = [];
    leaves = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.14 - Math.random() * 0.14,
      vy: 0.04 + Math.random() * 0.08,
      rot: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? "#d97706" : i % 3 === 1 ? "#b45309" : "#eab308"
    }));
    sparkles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 2.5 + Math.random() * 3.5,
      phase: Math.random() * Math.PI * 2,
      color: ["#facc15", "#fb7185", "#34d399", "#38bdf8"][Math.floor(Math.random() * 4)]
    }));
    spawnButterflies(6);
  }

  function spawnButterflies(count) {
    butterflyCount = count;
    const colors = ["#38bdf8", "#facc15", "#f472b6", "#fb923c", "#a855f7"];
    butterflies = Array.from({ length: count }, (_, i) => {
      const zone = i % 3;
      const cx = zone === 0 ? 0.82 : zone === 1 ? 0.12 : 0.52;
      const cy = zone === 0 ? 0.62 : zone === 1 ? 0.72 : 0.25;
      return {
        cx, cy,
        angle: Math.random() * Math.PI * 2,
        radiusX: 0.06 + Math.random() * 0.14,
        radiusY: 0.04 + Math.random() * 0.10,
        speed: 0.7 + Math.random() * 0.85,
        wingPhase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      };
    });
  }

  function renderSpotButtons(onSpotClick) {
    spotLayer.innerHTML = "";
    window.NanheEcoData.SPOTS.forEach((sp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spot-node";
      btn.dataset.spotId = sp.id;
      btn.style.left = `${sp.x}%`;
      btn.style.top = `${sp.y}%`;
      btn.setAttribute("aria-label", `${sp.name}（${sp.tag}）`);
      btn.innerHTML = `
        <span class="spot-ring"></span>
        <span class="spot-icon">＋</span>
        <span class="spot-label">${sp.name}</span>
      `;
      btn.addEventListener("click", () => {
        if (typeof onSpotClick === "function") onSpotClick(sp.id);
      });
      spotLayer.appendChild(btn);
    });
  }

  // Render cute Q-style miniature SVG props directly onto the campus map!
  function renderLiveProps(placements) {
    const host = document.getElementById("svg-live-props");
    if (!host) return;
    let html = "";
    Object.entries(placements || {}).forEach(([spotId, info]) => {
      const sp = window.NanheEcoData.SPOTS.find((s) => s.id === spotId);
      if (!sp) return;
      const cx = Math.round((sp.x / 100) * 1000);
      const cy = Math.round((sp.y / 100) * 680);
      html += buildPropSVG(info.cardId, cx, cy);
    });
    host.innerHTML = html;
  }

  function spawnFloatText(spotId, text, color) {
    if (!floatLayer) return;
    const sp = window.NanheEcoData.SPOTS.find((s) => s.id === spotId);
    if (!sp) return;
    const el = document.createElement("div");
    el.className = "float-pop";
    el.style.left = `${sp.x}%`;
    el.style.top = `${sp.y}%`;
    if (color) el.style.setProperty("--pop-color", color);
    el.textContent = text;
    floatLayer.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 1250);
  }

  function updateSpotsUI(opts) {
    const { placements, interactive, selectedCardId, activeSpotId, targetSpots, currentRound } = opts;
    renderLiveProps(placements);

    const nodes = spotLayer.querySelectorAll(".spot-node");
    const targetSet = new Set(targetSpots || []);

    nodes.forEach((btn) => {
      const spotId = btn.dataset.spotId;
      const placed = placements[spotId];
      const card = placed ? window.NanheEcoData.CARDS[placed.cardId] : null;
      const sp = window.NanheEcoData.SPOTS.find((s) => s.id === spotId);
      const isTarget = targetSet.has(spotId);
      const isLocked = placed && placed.placedRound < currentRound;

      btn.classList.toggle("is-interactive", interactive);
      btn.classList.toggle("is-placed", Boolean(card));
      btn.classList.toggle("is-locked", Boolean(isLocked));
      btn.classList.toggle("is-target", isTarget && !card);
      btn.classList.toggle("is-ready", interactive && !card && Boolean(selectedCardId));
      btn.classList.toggle("is-active", activeSpotId === spotId);

      const iconEl = btn.querySelector(".spot-icon");
      const labelEl = btn.querySelector(".spot-label");
      if (card) {
        iconEl.textContent = card.icon;
        btn.style.setProperty("--spot-accent", card.color);
        btn.style.setProperty("--spot-bg", card.bg);
        labelEl.innerHTML = `${card.shortName}<em>${isLocked ? "常駐" : "可拆"}</em>`;
      } else {
        iconEl.textContent = isTarget ? "!" : "＋";
        btn.style.removeProperty("--spot-accent");
        btn.style.removeProperty("--spot-bg");
        labelEl.innerHTML = `${sp.name}${isTarget ? "<em>熱區</em>" : ""}`;
      }
    });
  }

  function setEventFx(fxType, intensity) {
    // intensity can be boolean or 0..1 (e.g., 0.35 ambient during card play, 1.0 during clash!)
    if (typeof intensity === "boolean") {
      if (intensity) {
        activeFx = fxType || "rain";
        targetFxIntensity = 1;
      } else {
        targetFxIntensity = 0;
      }
    } else {
      if (intensity > 0) activeFx = fxType || "rain";
      targetFxIntensity = Math.max(0, Math.min(1, intensity));
    }
  }

  function setEcoLevel(score) {
    const count = score >= 80 ? 15 : score >= 60 ? 11 : score >= 45 ? 8 : 6;
    if (count !== butterflyCount) spawnButterflies(count);
  }

  function setFarmLush(level) {
    const strips = [
      document.getElementById("crop-strip-1"),
      document.getElementById("crop-strip-2"),
      document.getElementById("crop-strip-3")
    ];
    const colors = level >= 2
      ? ["#16a34a", "#ef4444", "#f97316"]
      : level >= 1
      ? ["#22c55e", "#4ade80", "#86efac"]
      : ["#86efac", "#bbf7d0", "#86efac"];
    strips.forEach((el, idx) => {
      if (el) el.setAttribute("fill", colors[idx]);
    });
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;
    fxIntensity += (targetFxIntensity - fxIntensity) * Math.min(1, dt * 3.5);
    drawCanvas(dt);
    animId = requestAnimationFrame(loop);
  }

  function drawCanvas(dt) {
    if (!ctx || !canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);

    if (fxIntensity > 0.03) {
      if (activeFx === "rain") {
        ctx.fillStyle = `rgba(30, 58, 95, ${(fxIntensity * 0.16).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(219, 234, 254, ${(fxIntensity * 0.82).toFixed(2)})`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        const dropLimit = Math.max(28, Math.round(raindrops.length * fxIntensity));
        for (let i = 0; i < dropLimit; i++) {
          const r = raindrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.16 * dt;
          if (r.y > 1.05) {
            r.y = -0.05;
            r.x = Math.random() * 1.15;
            if (Math.random() < 0.22 && ripples.length < 24) {
              ripples.push({ x: r.x * w, y: (0.2 + Math.random() * 0.7) * h, r: 2, alpha: 0.65 * fxIntensity });
            }
          }
          ctx.moveTo(r.x * w, r.y * h);
          ctx.lineTo(r.x * w - 3.5, r.y * h + r.len);
        }
        ctx.stroke();

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 26 * dt;
          rp.alpha -= 1.1 * dt;
          if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(186, 230, 253, ${rp.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (activeFx === "heat") {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.1, 20, w * 0.5, h * 0.35, w * 0.68);
        grad.addColorStop(0, `rgba(251, 146, 60, ${(fxIntensity * 0.34).toFixed(3)})`);
        grad.addColorStop(1, `rgba(254, 215, 170, ${(fxIntensity * 0.08).toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(249, 115, 22, ${(fxIntensity * 0.42).toFixed(2)})`;
        ctx.lineWidth = 2;
        for (let row = 0; row < 4; row++) {
          ctx.beginPath();
          const baseY = h * (0.14 + row * 0.2);
          for (let x = 40; x < w - 40; x += 18) {
            const y = baseY + Math.sin(x * 0.04 + elapsed * 5 + row) * 4;
            if (x === 40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (activeFx === "wind") {
        ctx.fillStyle = `rgba(180, 83, 9, ${(fxIntensity * 0.08).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        leaves.forEach((lf) => {
          lf.x += lf.vx * dt;
          lf.y += lf.vy * dt;
          lf.rot += 3.2 * dt;
          if (lf.x < -0.05 || lf.y > 1.05) {
            lf.x = 1.02 + Math.random() * 0.1;
            lf.y = Math.random() * 0.8;
          }
          ctx.save();
          ctx.globalAlpha = fxIntensity;
          ctx.translate(lf.x * w, lf.y * h);
          ctx.rotate(lf.rot);
          ctx.fillStyle = lf.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, 6.5, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      } else if (activeFx === "festive" || activeFx === "butterfly") {
        sparkles.forEach((sp) => {
          sp.phase += 4 * dt;
          const alpha = fxIntensity * (0.35 + 0.65 * Math.abs(Math.sin(sp.phase)));
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sp.x * w, sp.y * h, sp.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }
    }

    // Butterflies always flutter gently
    const bfBoost = activeFx === "butterfly" && fxIntensity > 0.2 ? 1.35 : 1;
    const bfAlpha = activeFx === "rain" ? Math.max(0.22, 1 - fxIntensity * 0.78) : 0.96;
    butterflies.forEach((b) => {
      b.angle += b.speed * dt * bfBoost;
      b.wingPhase += 12 * dt;
      const bx = (b.cx + Math.cos(b.angle) * b.radiusX) * w;
      const by = (b.cy + Math.sin(b.angle * 1.3) * b.radiusY) * h;
      const flap = 0.45 + 0.55 * Math.abs(Math.sin(b.wingPhase));

      ctx.save();
      ctx.globalAlpha = bfAlpha;
      ctx.translate(bx, by);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(-5 * flap, -1, 6 * flap, 4, -0.35, 0, Math.PI * 2);
      ctx.ellipse(5 * flap, -1, 6 * flap, 4, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-0.8, -3, 1.6, 6);
      ctx.restore();
    });
  }

  return {
    init,
    resizeCanvas,
    updateSpotsUI,
    spawnFloatText,
    setEventFx,
    setEcoLevel,
    setFarmLush
  };
})();
