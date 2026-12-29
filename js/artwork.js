/* =====================================================================
   3D Sticker & Shaded SVG Artwork Library
   Uses transparent 3D WebP stickers (or inlined window.__STICKERS__ in
   standalone HTML exports) with graceful 3D-shaded SVG fallbacks!
   ===================================================================== */

window.Art = (() => {
  const CAKES = [
    { id: 'galaxy', name: 'Galaxy Classic', webp: 'cake-galaxy' },
    { id: 'chocolate', name: 'Chocolate Fantasy', webp: null },
    { id: 'princess', name: 'Princess Double Storey', webp: 'cake-princess' },
    { id: 'strawberry', name: 'Strawberry Princess', webp: 'cake-strawberry' },
  ];

  const FRIENDS = [
    { id: 'bunny', name: 'Bunny', webp: 'bunny' },
    { id: 'kitty', name: 'Kitty', webp: 'kitty' },
    { id: 'teddy', name: 'Teddy', webp: 'teddy' },
  ];

  const BONDS = [
    { id: 'Sweet', emoji: '🍬' },
    { id: 'Loyal', emoji: '🤝' },
    { id: 'My rock', emoji: '🪨' },
    { id: 'Bestie', emoji: '💖' },
    { id: 'Always there', emoji: '🌟' },
    { id: 'Kind heart', emoji: '🤍' },
  ];

  function stickerSrc(key) {
    if (!key) return null;
    if (window.__STICKERS__ && window.__STICKERS__[key]) {
      return window.__STICKERS__[key];
    }
    return `assets/${key}.webp`;
  }

  function stickerImg(key, alt = '3D sticker', cls = 'sticker-img') {
    const src = stickerSrc(key);
    if (!src) return '';
    return `<img class="${cls}" src="${src}" alt="${alt}" loading="eager" decoding="async" />`;
  }

  function candleMarkup(x = 100, y = 44) {
    return `
      <g class="cake-candle">
        <rect x="${x - 5.5}" y="${y}" width="11" height="33" rx="3.5" fill="url(#cndStripe)" />
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y - 6}" stroke="#3b2732" stroke-width="2.2" stroke-linecap="round"/>
        <g class="candle-flame">
          <ellipse cx="${x}" cy="${y - 16}" rx="15" ry="18" fill="rgba(255,214,80,0.4)"/>
          <path d="M${x} ${y - 30} C${x + 10} ${y - 18}, ${x + 9} ${y - 8}, ${x} ${y - 6} C${x - 9} ${y - 8}, ${x - 10} ${y - 18}, ${x} ${y - 30} Z" fill="url(#flameGrad)"/>
          <path d="M${x} ${y - 21} C${x + 4.5} ${y - 14}, ${x + 4.5} ${y - 9}, ${x} ${y - 8} C${x - 4.5} ${y - 9}, ${x - 4.5} ${y - 14}, ${x} ${y - 21} Z" fill="#fffbe6"/>
        </g>
      </g>`;
  }

  function cakeDefs() {
    return `<defs>
      <linearGradient id="cndStripe" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ff7eb6"/><stop offset="50%" stop-color="#fff0f6"/><stop offset="100%" stop-color="#ff4d94"/>
      </linearGradient>
      <linearGradient id="flameGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff799"/><stop offset="55%" stop-color="#ff9f1c"/><stop offset="100%" stop-color="#ff4d4d"/>
      </linearGradient>
      <linearGradient id="galaxyGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2b1b5a"/><stop offset="52%" stop-color="#6c3ea8"/><stop offset="100%" stop-color="#e84393"/>
      </linearGradient>
      <linearGradient id="chocoGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#854b32"/><stop offset="50%" stop-color="#5a2e1d"/><stop offset="100%" stop-color="#2e150c"/>
      </linearGradient>
      <linearGradient id="ganacheGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4e2517"/><stop offset="55%" stop-color="#2b120a"/><stop offset="100%" stop-color="#1a0904"/>
      </linearGradient>
      <linearGradient id="princessGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffd1e8"/><stop offset="55%" stop-color="#ff8cc2"/><stop offset="100%" stop-color="#e3569b"/>
      </linearGradient>
      <linearGradient id="strawGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff4f7"/><stop offset="100%" stop-color="#f7b7cb"/>
      </linearGradient>
      <radialGradient id="plateGrad" cx="45%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#f3eef8"/><stop offset="100%" stop-color="#cfc5dc"/>
      </radialGradient>
      <radialGradient id="cherryGrad" cx="32%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#ff7a8a"/><stop offset="40%" stop-color="#d61c36"/><stop offset="100%" stop-color="#750618"/>
      </radialGradient>
    </defs>`;
  }

  function cakeSVG(id = 'galaxy', showCandle = true) {
    const plate = `<ellipse cx="100" cy="170" rx="76" ry="14" fill="rgba(20,8,35,0.28)"/>
                   <ellipse cx="100" cy="161" rx="70" ry="13" fill="url(#plateGrad)"/>`;
    let body = '';
    let candleY = 48;

    if (id === 'chocolate') {
      body = `
        <rect x="86" y="160" width="28" height="12" rx="4" fill="#d9d1e4"/>
        <ellipse cx="100" cy="172" rx="44" ry="9" fill="#f3eef8"/>
        <rect x="40" y="96" width="120" height="64" rx="16" fill="url(#chocoGrad)"/>
        <rect x="40" y="126" width="120" height="7" fill="#d99a6c" opacity="0.5"/>
        <path d="M40 108 Q50 138 60 112 Q72 146 84 114 Q100 144 116 112 Q128 140 140 112 Q152 136 160 108 L160 94 Q160 80 144 80 L56 80 Q40 80 40 94 Z" fill="url(#ganacheGrad)"/>
        <ellipse cx="100" cy="84" rx="60" ry="13" fill="#462214"/>
        <ellipse cx="82" cy="81" rx="22" ry="5" fill="rgba(255,255,255,0.16)"/>
        <path d="M68 82 Q72 68 80 65" fill="none" stroke="#3c7a3e" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M132 82 Q128 68 122 65" fill="none" stroke="#3c7a3e" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="67" cy="84" r="9.5" fill="url(#cherryGrad)"/><circle cx="100" cy="87" r="10.5" fill="url(#cherryGrad)"/><circle cx="133" cy="84" r="9.5" fill="url(#cherryGrad)"/>
        <circle cx="64" cy="80" r="2.6" fill="rgba(255,255,255,0.85)"/><circle cx="97" cy="83" r="2.8" fill="rgba(255,255,255,0.85)"/><circle cx="130" cy="80" r="2.6" fill="rgba(255,255,255,0.85)"/>
        <circle cx="56" cy="146" r="2.4" fill="#ffd452"/><circle cx="84" cy="150" r="2.2" fill="#ffd452"/><circle cx="118" cy="148" r="2.4" fill="#ffd452"/><circle cx="144" cy="144" r="2.2" fill="#ffd452"/>
      `;
      candleY = 48;
    } else if (id === 'princess') {
      body = `
        <rect x="38" y="114" width="124" height="46" rx="12" fill="url(#princessGrad)"/>
        <path d="M38 124 Q52 138 66 124 Q82 140 100 124 Q118 140 134 124 Q148 138 162 124 L162 114 L38 114 Z" fill="#fff5fa"/>
        <rect x="58" y="76" width="84" height="42" rx="11" fill="url(#princessGrad)"/>
        <path d="M58 86 Q72 100 86 86 Q100 102 114 86 Q128 100 142 86 L142 76 L58 76 Z" fill="#fff5fa"/>
        <path d="M84 74 L90 62 L100 70 L110 62 L116 74 Z" fill="#ffd700" stroke="#d49400" stroke-width="1.5"/>
      `;
      candleY = 44;
    } else if (id === 'strawberry') {
      body = `
        <rect x="42" y="96" width="116" height="64" rx="14" fill="url(#strawGrad)"/>
        <path d="M42 106 Q54 124 68 106 Q84 126 100 106 Q116 126 132 106 Q146 122 158 106 L158 92 Q158 82 142 82 L58 82 Q42 82 42 92 Z" fill="#ff5c8a"/>
        <ellipse cx="100" cy="84" rx="58" ry="12" fill="#ff85a8"/>
      `;
      candleY = 50;
    } else {
      body = `
        <rect x="42" y="96" width="116" height="64" rx="14" fill="url(#galaxyGrad)"/>
        <ellipse cx="100" cy="84" rx="58" ry="12" fill="#522e91"/>
        <circle cx="64" cy="128" r="2.2" fill="#ffe66d"/><circle cx="114" cy="124" r="2.5" fill="#7bf1f5"/>
      `;
      candleY = 50;
    }

    return `<svg viewBox="0 0 200 185" xmlns="http://www.w3.org/2000/svg">${cakeDefs()}${plate}${body}${showCandle ? candleMarkup(100, candleY) : ''}</svg>`;
  }

  function cakeMarkup(id = 'galaxy', showCandle = true, cls = 'sticker-img') {
    const meta = CAKES.find((c) => c.id === id);
    if (meta && meta.webp) {
      const src = stickerSrc(meta.webp);
      return `<img class="${cls}" src="${src}" alt="${meta.name}" loading="eager" decoding="async" />`;
    }
    return cakeSVG(id, showCandle);
  }

  function friendSVG(id = 'bunny') {
    if (id === 'kitty') {
      return `<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
        <path d="M28 56 L22 18 L56 38 Z" fill="#fff" stroke="#e3b6c8" stroke-width="3"/>
        <path d="M112 56 L118 18 L84 38 Z" fill="#fff" stroke="#e3b6c8" stroke-width="3"/>
        <ellipse cx="70" cy="78" rx="46" ry="40" fill="#fff8fb" stroke="#e3b6c8" stroke-width="3"/>
        <circle cx="52" cy="74" r="5" fill="#2b1929"/><circle cx="88" cy="74" r="5" fill="#2b1929"/>
        <path d="M66 83 Q70 80 74 83 Q70 89 66 83 Z" fill="#ff6699"/>
      </svg>`;
    }
    if (id === 'teddy') {
      return `<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
        <circle cx="34" cy="40" r="18" fill="#b57142"/><circle cx="106" cy="40" r="18" fill="#b57142"/>
        <ellipse cx="70" cy="78" rx="45" ry="42" fill="#d99a6c"/>
        <ellipse cx="70" cy="88" rx="20" ry="15" fill="#f6d8b8"/>
        <circle cx="52" cy="70" r="5" fill="#2a160c"/><circle cx="88" cy="70" r="5" fill="#2a160c"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="48" cy="34" rx="13" ry="30" transform="rotate(-10 48 34)" fill="#fff" stroke="#e4b6c9" stroke-width="3"/>
      <ellipse cx="92" cy="34" rx="13" ry="30" transform="rotate(10 92 34)" fill="#fff" stroke="#e4b6c9" stroke-width="3"/>
      <ellipse cx="70" cy="84" rx="44" ry="39" fill="#fff" stroke="#e4b6c9" stroke-width="3"/>
      <circle cx="53" cy="79" r="5" fill="#2b1929"/><circle cx="87" cy="79" r="5" fill="#2b1929"/>
    </svg>`;
  }

  function friendMarkup(id = 'bunny', cls = 'sticker-img') {
    const meta = FRIENDS.find((f) => f.id === id) || FRIENDS[0];
    return `<img class="${cls}" src="${stickerSrc(meta.webp)}" alt="${meta.name} 3D sticker" loading="eager" decoding="async" />`;
  }

  function heartQRSVG() {
    let blocks = '';
    const seed = [
      [3,2],[4,2],[5,2],[8,2],[9,2],[10,2],
      [2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],
      [2,4],[3,4],[5,4],[6,4],[7,4],[9,4],[10,4],[11,4],
      [2,5],[4,5],[6,5],[8,5],[11,5],
      [3,6],[4,6],[5,6],[7,6],[8,6],[10,6],
      [4,7],[6,7],[7,7],[9,7],[10,7],
      [5,8],[6,8],[8,8],[9,8],
      [6,9],[7,9],[8,9],
      [7,10]
    ];
    for (const [cx, cy] of seed) {
      blocks += `<rect x="${cx * 9 + 14}" y="${cy * 9 + 10}" width="6.5" height="6.5" rx="1.4" fill="rgba(255,255,255,0.92)"/>`;
    }
    return `<svg viewBox="0 0 160 148" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hqGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff66a3"/><stop offset="55%" stop-color="#d61f69"/><stop offset="100%" stop-color="#8b1443"/>
        </linearGradient>
      </defs>
      <path d="M80 136 C26 98, 6 66, 6 42 C6 18, 25 4, 46 4 C61 4, 73 12, 80 25 C87 12, 99 4, 114 4 C135 4, 154 18, 154 42 C154 66, 134 98, 80 136 Z" fill="url(#hqGrad)"/>
      <path d="M80 128 C32 94, 14 64, 14 42 C14 23, 29 12, 46 12 C60 12, 72 20, 80 34 C88 20, 100 12, 114 12 C131 12, 146 23, 146 42 C146 64, 128 94, 80 128 Z" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="2.2"/>
      ${blocks}
    </svg>`;
  }

  function balloonSVG(color = '#ff5c93') {
    return `<svg viewBox="0 0 80 105" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="bl${color.slice(1)}" cx="32%" cy="28%" r="65%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.88"/><stop offset="38%" stop-color="${color}"/><stop offset="100%" stop-color="${color}"/></radialGradient></defs>
      <path d="M40 78 Q34 92 43 102" fill="none" stroke="rgba(160,110,130,0.75)" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="36,78 44,78 40,70" fill="${color}"/>
      <ellipse cx="40" cy="40" rx="31" ry="35" fill="url(#bl${color.slice(1)})"/>
      <ellipse cx="29" cy="24" rx="7" ry="12" transform="rotate(-22 29 24)" fill="rgba(255,255,255,0.58)"/>
    </svg>`;
  }

  function giftSVG(lidColor = '#ff4d8d', ribbonColor = '#ffd700') {
    return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gBox${lidColor.slice(1)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff85b6"/><stop offset="50%" stop-color="${lidColor}"/><stop offset="100%" stop-color="#a61c52"/>
        </linearGradient>
        <linearGradient id="gRib${ribbonColor.slice(1)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff4ad"/><stop offset="50%" stop-color="${ribbonColor}"/><stop offset="100%" stop-color="#cc8b00"/>
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="146" rx="58" ry="11" fill="rgba(0,0,0,0.24)"/>
      <rect x="26" y="70" width="108" height="72" rx="14" fill="url(#gBox${lidColor.slice(1)})"/>
      <rect x="70" y="70" width="20" height="72" fill="url(#gRib${ribbonColor.slice(1)})"/>
      <rect x="18" y="48" width="124" height="28" rx="11" fill="url(#gBox${lidColor.slice(1)})"/>
      <rect x="70" y="48" width="20" height="28" fill="url(#gRib${ribbonColor.slice(1)})"/>
      <path d="M80 48 C62 14, 24 22, 40 46 C47 55, 68 50, 80 48 Z" fill="url(#gRib${ribbonColor.slice(1)})"/>
      <path d="M80 48 C98 14, 136 22, 120 46 C113 55, 92 50, 80 48 Z" fill="url(#gRib${ribbonColor.slice(1)})"/>
      <circle cx="80" cy="47" r="10" fill="#fff6b8"/>
      <circle cx="34" cy="36" r="3" fill="#fff"/><circle cx="132" cy="42" r="2.5" fill="#fff6b8"/>
    </svg>`;
  }

  function envelope3DHTML() {
    return `<div class="env-3d" id="env-3d">
      <div class="env-body"></div>
      <div class="env-paper">For You 💌</div>
      <div class="env-flap"></div>
      <div class="env-seal">❤</div>
    </div>`;
  }

  function pixelCakeSVG(color = '#ff7ab6', lit = true) {
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
      <rect x="18" y="96" width="84" height="8" fill="#d9d2e8"/>
      <rect x="24" y="76" width="72" height="20" fill="${color}"/>
      <rect x="24" y="76" width="72" height="6" fill="#fff5fa"/>
      <rect x="34" y="58" width="52" height="18" fill="${color}"/>
      <rect x="34" y="58" width="52" height="6" fill="#fff5fa"/>
      <rect x="46" y="42" width="28" height="16" fill="${color}"/>
      <rect x="46" y="42" width="28" height="5" fill="#fff5fa"/>
      <rect x="57" y="24" width="6" height="18" fill="#ffe066"/>
      ${lit ? `<g class="candle-flame"><rect x="55" y="10" width="10" height="12" fill="#ff9f1c"/><rect x="57" y="12" width="6" height="8" fill="#fff78a"/></g>` : ''}
    </svg>`;
  }

  function melonCakeSVG() {
    return `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <g class="melon-half melon-half--l">
        <path d="M110 18 L24 114 Q66 132 110 132 Z" fill="#2e8b57"/>
        <path d="M110 22 L34 108 Q70 124 110 124 Z" fill="#fff2e2"/>
        <path d="M110 28 L42 103 Q74 117 110 117 Z" fill="#ff4757"/>
        <circle cx="80" cy="86" r="3.2" fill="#2c1414"/><circle cx="96" cy="96" r="3.2" fill="#2c1414"/><circle cx="72" cy="102" r="3.2" fill="#2c1414"/>
      </g>
      <g class="melon-half melon-half--r">
        <path d="M110 18 L196 114 Q154 132 110 132 Z" fill="#2e8b57"/>
        <path d="M110 22 L186 108 Q150 124 110 124 Z" fill="#fff2e2"/>
        <path d="M110 28 L178 103 Q146 117 110 117 Z" fill="#ff4757"/>
        <circle cx="140" cy="86" r="3.2" fill="#2c1414"/><circle cx="124" cy="96" r="3.2" fill="#2c1414"/><circle cx="148" cy="102" r="3.2" fill="#2c1414"/>
      </g>
      <rect x="106" y="4" width="8" height="22" rx="2" fill="#ffe066"/>
      <g class="candle-flame"><circle cx="110" cy="2" r="6" fill="#ff9f1c"/></g>
    </svg>`;
  }

  return {
    CAKES,
    FRIENDS,
    BONDS,
    stickerSrc,
    stickerImg,
    cakeSVG,
    cakeMarkup,
    friendSVG,
    friendMarkup,
    heartQRSVG,
    balloonSVG,
    giftSVG,
    envelope3DHTML,
    pixelCakeSVG,
    melonCakeSVG,
  };
})();
