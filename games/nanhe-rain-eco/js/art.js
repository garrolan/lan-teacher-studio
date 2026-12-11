/* =========================================================
   js/art.js — Bespoke Q-Style Japanese Watercolor Card Art
   for 6 Rainbow Harvest Crops & 12 Seasonal Event Cards
   ========================================================= */

window.NanheArt = (function () {
  function getCropArtSVG(cropId) {
    switch (cropId) {
      case "bokchoy":
        return `<svg viewBox="0 0 240 180" class="art-svg">
          <defs><linearGradient id="g-bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ecfccb"/><stop offset="100%" stop-color="#86efac"/></linearGradient></defs>
          <rect width="240" height="180" fill="url(#g-bk)"/>
          <ellipse cx="120" cy="148" rx="68" ry="14" fill="rgba(22,101,52,0.2)"/>
          <!-- Cute Q-style Bok Choy -->
          <g stroke="#14532d" stroke-width="3.5" stroke-linejoin="round">
            <path d="M 88 135 Q 52 95 72 52 Q 98 34 114 78 Z" fill="#22c55e"/>
            <path d="M 152 135 Q 188 95 168 52 Q 142 34 126 78 Z" fill="#16a34a"/>
            <path d="M 102 138 Q 92 78 120 34 Q 148 78 138 138 Z" fill="#4ade80"/>
            <path d="M 96 142 Q 120 156 144 142 Q 146 112 134 94 Q 120 104 106 94 Q 94 112 96 142 Z" fill="#f0fdf4"/>
          </g>
          <circle cx="62" cy="40" r="5" fill="#fef08a"/><circle cx="182" cy="48" r="4" fill="#ffffff"/>
        </svg>`;
      case "tomato":
        return `<svg viewBox="0 0 240 180" class="art-svg">
          <defs><linearGradient id="g-tm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fecaca"/></linearGradient></defs>
          <rect width="240" height="180" fill="url(#g-tm)"/>
          <ellipse cx="120" cy="148" rx="74" ry="14" fill="rgba(153,27,27,0.2)"/>
          <!-- Cluster of shiny Q-style Cherry Tomatoes -->
          <g stroke="#7f1d1d" stroke-width="3.5" stroke-linejoin="round">
            <path d="M 92 52 Q 120 36 154 56" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
            <circle cx="88" cy="112" r="32" fill="#ef4444"/>
            <circle cx="152" cy="114" r="30" fill="#dc2626"/>
            <circle cx="120" cy="96" r="36" fill="#f87171"/>
            <circle cx="120" cy="98" r="33" fill="#ef4444" stroke="none"/>
            <ellipse cx="107" cy="84" rx="9" ry="5" transform="rotate(-30 107 84)" fill="#fecaca" stroke="none"/>
            <ellipse cx="78" cy="100" rx="7" ry="4" transform="rotate(-30 78 100)" fill="#fecaca" stroke="none"/>
            <!-- Cute green calyx stars -->
            <path d="M 120 56 L 128 68 L 112 68 Z" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
            <path d="M 105 64 Q 120 72 135 64" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round"/>
          </g>
          <circle cx="56" cy="48" r="5" fill="#fde047"/><circle cx="192" cy="44" r="4" fill="#ffffff"/>
        </svg>`;
      case "carrot":
        return `<svg viewBox="0 0 240 180" class="art-svg">
          <defs><linearGradient id="g-cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient></defs>
          <rect width="240" height="180" fill="url(#g-cr)"/>
          <ellipse cx="120" cy="150" rx="70" ry="13" fill="rgba(154,52,18,0.2)"/>
          <!-- Plump Q-style Carrots -->
          <g stroke="#7c2d12" stroke-width="3.5" stroke-linejoin="round">
            <path d="M 134 62 Q 148 26 168 38" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/>
            <path d="M 126 58 Q 126 20 144 26" fill="none" stroke="#22c55e" stroke-width="6" stroke-linecap="round"/>
            <path d="M 118 62 Q 100 28 118 22" fill="none" stroke="#4ade80" stroke-width="6" stroke-linecap="round"/>
            <path d="M 96 70 Q 126 52 152 72 Q 142 122 104 148 Q 84 148 84 134 Q 82 102 96 70 Z" fill="#f97316"/>
            <path d="M 102 88 L 122 86 M 96 108 L 114 106 M 92 126 L 106 125" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="132" cy="84" rx="5" ry="14" transform="rotate(14 132 84)" fill="#fed7aa" stroke="none" opacity="0.7"/>
          </g>
        </svg>`;
      case "corn":
        return `<svg viewBox="0 0 240 180" class="art-svg">
          <defs><linearGradient id="g-cn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#fef08a"/></linearGradient></defs>
          <rect width="240" height="180" fill="url(#g-cn)"/>
          <ellipse cx="120" cy="150" rx="68" ry="13" fill="rgba(133,77,14,0.2)"/>
          <!-- Golden Sweet Corn -->
          <g stroke="#713f12" stroke-width="3.5" stroke-linejoin="round">
            <ellipse cx="120" cy="88" rx="32" ry="54" fill="#facc15"/>
            <path d="M 94 72 L 146 72 M 90 90 L 150 90 M 94 108 L 146 108 M 110 40 L 110 132 M 130 40 L 130 132" stroke="#eab308" stroke-width="2.5"/>
            <!-- Cozy green husks -->
            <path d="M 96 144 Q 62 114 78 68 Q 98 100 112 142 Z" fill="#22c55e" stroke="#14532d"/>
            <path d="M 144 144 Q 178 114 162 68 Q 142 100 128 142 Z" fill="#16a34a" stroke="#14532d"/>
            <path d="M 104 146 Q 120 124 136 146 Z" fill="#4ade80" stroke="#14532d"/>
          </g>
          <circle cx="58" cy="42" r="5" fill="#ffffff"/><circle cx="184" cy="46" r="5" fill="#fef08a"/>
        </svg>`;
      case "eggplant":
        return `<svg viewBox="0 0 240 180" class="art-svg">
          <defs><linearGradient id="g-eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fae8ff"/><stop offset="100%" stop-color="#d8b4fe"/></linearGradient></defs>
          <rect width="240" height="180" fill="url(#g-eg)"/>
          <ellipse cx="120" cy="150" rx="70" ry="13" fill="rgba(88,28,135,0.22)"/>
          <!-- Glossy Purple Eggplant -->
          <g stroke="#3b0764" stroke-width="3.5" stroke-linejoin="round">
            <path d="M 136 46 Q 148 24 164 32" fill="none" stroke="#15803d" stroke-width="6" stroke-linecap="round"/>
            <path d="M 118 52 Q 152 60 156 96 Q 158 144 112 146 Q 72 146 76 106 Q 82 76 118 52 Z" fill="#7e22ce"/>
            <ellipse cx="102" cy="110" rx="8" ry="20" transform="rotate(20 102 110)" fill="#e9d5ff" stroke="none" opacity="0.65"/>
            <path d="M 110 58 Q 128 40 150 56 L 140 72 L 128 64 L 116 74 Z" fill="#22c55e" stroke="#14532d"/>
          </g>
        </svg>`;
      case "radish":
      default:
        return `<svg viewBox="0 0 240 180" class="art-svg">
          <defs><linearGradient id="g-rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient></defs>
          <rect width="240" height="180" fill="url(#g-rd)"/>
          <ellipse cx="120" cy="150" rx="68" ry="13" fill="rgba(51,65,85,0.2)"/>
          <!-- Crisp White Daikon Radish -->
          <g stroke="#334155" stroke-width="3.5" stroke-linejoin="round">
            <path d="M 120 62 Q 94 26 78 44 Q 96 58 112 66 Z" fill="#22c55e" stroke="#14532d"/>
            <path d="M 120 62 Q 146 26 162 44 Q 144 58 128 66 Z" fill="#16a34a" stroke="#14532d"/>
            <path d="M 114 62 Q 120 20 132 34 Q 130 52 124 64 Z" fill="#4ade80" stroke="#14532d"/>
            <path d="M 96 66 Q 120 56 144 66 Q 146 118 120 148 Q 94 118 96 66 Z" fill="#ffffff"/>
            <path d="M 98 68 Q 120 60 142 68 L 141 80 Q 120 74 99 80 Z" fill="#bbf7d0" stroke="none"/>
            <path d="M 106 100 L 118 100 M 124 116 L 134 116" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
          </g>
        </svg>`;
    }
  }

  function getEventArtSVG(ev) {
    const id = ev.id || "";
    const fx = ev.fx || "rain";
    if (id === "mosquito_alert") {
      return `<svg viewBox="0 0 360 170" class="art-svg">
        <defs><linearGradient id="ev-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#fef08a"/></linearGradient></defs>
        <rect width="360" height="170" fill="url(#ev-m)"/>
        <ellipse cx="180" cy="142" rx="120" ry="20" fill="#65a30d" opacity="0.65"/>
        <ellipse cx="180" cy="142" rx="70" ry="11" fill="none" stroke="#bef264" stroke-width="3"/>
        <text x="180" y="96" text-anchor="middle" font-size="62">🦟</text>
        <text x="108" y="64" text-anchor="middle" font-size="30">💧</text>
        <text x="252" y="68" text-anchor="middle" font-size="30">⚠️</text>
      </svg>`;
    }
    if (id === "pond_bloom") {
      return `<svg viewBox="0 0 360 170" class="art-svg">
        <defs><linearGradient id="ev-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs>
        <rect width="360" height="170" fill="url(#ev-p)"/>
        <ellipse cx="180" cy="126" rx="138" ry="34" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>
        <ellipse cx="145" cy="124" rx="44" ry="14" fill="#84cc16" opacity="0.8"/>
        <ellipse cx="225" cy="130" rx="38" ry="12" fill="#65a30d" opacity="0.75"/>
        <text x="180" y="88" text-anchor="middle" font-size="56">🪷</text>
        <text x="278" y="54" text-anchor="middle" font-size="34">☀️</text>
      </svg>`;
    }
    if (fx === "rain") {
      return `<svg viewBox="0 0 360 170" class="art-svg">
        <defs><linearGradient id="ev-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e3a5f"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs>
        <rect width="360" height="170" fill="url(#ev-r)"/>
        <g fill="#cbd5e1" stroke="#475569" stroke-width="3">
          <circle cx="130" cy="58" r="30"/><circle cx="176" cy="48" r="38"/><circle cx="226" cy="58" r="28"/>
        </g>
        <g stroke="#e0f2fe" stroke-width="4" stroke-linecap="round">
          <line x1="120" y1="98" x2="108" y2="132"/><line x1="158" y1="96" x2="146" y2="136"/>
          <line x1="198" y1="98" x2="186" y2="134"/><line x1="238" y1="96" x2="226" y2="132"/>
        </g>
        <text x="288" y="86" text-anchor="middle" font-size="44">${ev.icon}</text>
      </svg>`;
    }
    if (fx === "heat") {
      return `<svg viewBox="0 0 360 170" class="art-svg">
        <defs><linearGradient id="ev-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient></defs>
        <rect width="360" height="170" fill="url(#ev-h)"/>
        <circle cx="180" cy="72" r="42" fill="#fde047" stroke="#ea580c" stroke-width="4"/>
        <path d="M 70 138 Q 120 120 180 138 Q 240 156 290 138" fill="none" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>
        <text x="180" y="88" text-anchor="middle" font-size="46">${ev.icon}</text>
      </svg>`;
    }
    if (fx === "wind") {
      return `<svg viewBox="0 0 360 170" class="art-svg">
        <defs><linearGradient id="ev-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fed7aa"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs>
        <rect width="360" height="170" fill="url(#ev-w)"/>
        <path d="M 40 70 Q 140 36 240 74 Q 290 92 325 66" fill="none" stroke="#fffbeb" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
        <path d="M 55 112 Q 165 86 270 116" fill="none" stroke="#fef3c7" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
        <text x="120" y="96" text-anchor="middle" font-size="42">🍂</text>
        <text x="215" y="76" text-anchor="middle" font-size="48">🍁</text>
        <text x="278" y="124" text-anchor="middle" font-size="34">🍂</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 360 170" class="art-svg">
      <defs><linearGradient id="ev-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient></defs>
      <rect width="360" height="170" fill="url(#ev-f)"/>
      <circle cx="90" cy="54" r="14" fill="#fde047" opacity="0.85"/>
      <circle cx="278" cy="48" r="10" fill="#f472b6" opacity="0.85"/>
      <circle cx="298" cy="118" r="12" fill="#c084fc" opacity="0.8"/>
      <text x="180" y="106" text-anchor="middle" font-size="64">${ev.icon}</text>
    </svg>`;
  }

  function wrapWithImageFallback(imgPath, fallbackSVG, altText) {
    return `
      <div class="art-img-slot">
        <img src="${imgPath}" alt="${altText}" class="art-photo" onload="this.nextElementSibling.style.display='none'" onerror="this.remove()" />
        <div class="art-fallback">${fallbackSVG}</div>
      </div>`;
  }

  function getCropArt(cropId, cropName) {
    return wrapWithImageFallback(`assets/crop_${cropId}.jpg`, getCropArtSVG(cropId), cropName || cropId);
  }

  function getEventArt(ev) {
    const key =
      ev.id === "mosquito_alert" ? "mosquito" :
      ev.id === "pond_bloom" ? "pond" :
      ev.id === "typhoon_prep" ? "typhoon" :
      ev.fx || "rain";
    return wrapWithImageFallback(`assets/event_${key}.jpg`, getEventArtSVG(ev), ev.title || key);
  }

  return {
    getCropArtSVG,
    getEventArtSVG,
    getCropArt,
    getEventArt
  };
})();
