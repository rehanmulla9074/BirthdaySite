/* =====================================================================
   Ultra-Short Free Link Encoder, JSONP Shortener, QR & Offline Export
   - #s= : Compact positional array (default letter omitted!) -> ~38 chars!
   - #z= : Deflate-raw compressed payload for long custom letters!
   - #b= : Backwards-compatible legacy JSON decoder
   - 1-tap optional is.gd short link (JSONP, free, no API key)
   ===================================================================== */

window.Share = (() => {
  const CAKE_IDS = ['galaxy', 'chocolate', 'princess', 'strawberry'];
  const FRIEND_IDS = ['bunny', 'kitty', 'teddy'];
  const BOND_IDS = ['Sweet', 'Loyal', 'My rock', 'Bestie', 'Always there', 'Kind heart'];
  const TPL_IDS = ['cute', 'miles', 'lanterns', 'classic', 'arcade', 'fruit'];
  const TRACK_IDS = ['musicbox', 'lullaby', 'arcade'];

  function bondsToMask(bonds) {
    let m = 0;
    (bonds || []).forEach((b) => {
      const i = BOND_IDS.indexOf(b);
      if (i >= 0) m |= (1 << i);
    });
    return m || 7; // default Sweet, Loyal, My rock
  }

  function maskToBonds(mask) {
    const out = [];
    BOND_IDS.forEach((b, i) => { if (mask & (1 << i)) out.push(b); });
    return out.length ? out : ['Sweet', 'Loyal', 'My rock'];
  }

  function bytesToB64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64UrlToBytes(str) {
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '==='.slice((b64.length + 3) % 4);
    const bin = atob(pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function defaultLetter(name, bonds) {
    const n = (name || 'Friend').trim();
    const bList = (bonds && bonds.length) ? bonds : ['Sweet', 'Loyal', 'My rock'];
    const joined = bList.length > 1
      ? `${bList.slice(0, -1).join(', ')} and ${bList[bList.length - 1]}`
      : bList[0];
    return `Dear ${n},\n\nHappy Birthday to someone truly special! 🎉\n\nI just wanted to remind you how amazing you are — always so ${joined.toLowerCase()}. Every moment with you brings a smile, warmth, and the best memories.\n\nMay this new year of your life be filled with endless laughter, good health, big dreams coming true, and all the happiness you deserve.\n\nSending you the biggest hug and lots of love today and always! ❤️`;
  }

  function buildCompactArray(data) {
    const isCustomMsg = Boolean(data.message) && data.message.trim() !== defaultLetter(data.name, data.bonds).trim();
    const hasPass = Boolean(data.passcodeEnabled && /^\d{4}$/.test(String(data.passcode || '')));
    const hasCd = Boolean(data.countdownEnabled && data.countdownTarget);
    const hasWa = Boolean(data.whatsappEnabled && data.whatsapp);
    const urlPhotos = (data.photos || []).filter((p) => /^https?:\/\//i.test(p)).slice(0, 5);
    const hasUrlPhotos = urlPhotos.length > 0;
    const flags = (hasPass ? 1 : 0) | (hasCd ? 2 : 0) | (hasWa ? 4 : 0) | (isCustomMsg ? 8 : 0) | (hasUrlPhotos ? 16 : 0);

    const arr = [
      String(data.name || 'Friend').trim(),
      Number(data.month || 12),
      Number(data.day || 29),
      Math.max(0, CAKE_IDS.indexOf(data.cake)),
      Math.max(0, FRIEND_IDS.indexOf(data.friend)),
      bondsToMask(data.bonds),
      Math.max(0, TPL_IDS.indexOf(data.template)),
      Math.max(0, TRACK_IDS.indexOf(data.musicTrack)),
      flags,
    ];
    if (hasPass) arr.push(String(data.passcode));
    if (hasCd) arr.push(String(data.countdownTarget));
    if (hasWa) arr.push(String(data.whatsapp));
    if (isCustomMsg) arr.push(String(data.message));
    if (hasUrlPhotos) arr.push(urlPhotos);
    return arr;
  }

  function fromCompactArray(arr) {
    const name = arr[0] || 'Friend';
    const bonds = maskToBonds(arr[5] ?? 7);
    const flags = arr[8] || 0;
    let idx = 9;
    const passcodeEnabled = Boolean(flags & 1);
    const passcode = passcodeEnabled ? String(arr[idx++] || '') : '';
    const countdownEnabled = Boolean(flags & 2);
    const countdownTarget = countdownEnabled ? String(arr[idx++] || '') : '';
    const whatsappEnabled = Boolean(flags & 4);
    const whatsapp = whatsappEnabled ? String(arr[idx++] || '') : '';
    const hasCustomMsg = Boolean(flags & 8);
    const message = hasCustomMsg ? String(arr[idx++] || '') : defaultLetter(name, bonds);
    const hasUrlPhotos = Boolean(flags & 16);
    const photos = hasUrlPhotos && Array.isArray(arr[idx]) ? arr[idx] : [];

    return {
      name,
      month: Number(arr[1] || 12),
      day: Number(arr[2] || 29),
      cake: CAKE_IDS[arr[3]] || 'galaxy',
      friend: FRIEND_IDS[arr[4]] || 'bunny',
      bonds,
      template: TPL_IDS[arr[6]] || 'cute',
      musicTrack: TRACK_IDS[arr[7]] || 'musicbox',
      passcodeEnabled,
      passcode,
      countdownEnabled,
      countdownTarget,
      whatsappEnabled,
      whatsapp,
      message,
      photos,
    };
  }

  async function deflateRaw(str) {
    if (typeof CompressionStream === 'undefined') return null;
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(new TextEncoder().encode(str));
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      return new Uint8Array(buf);
    } catch {
      return null;
    }
  }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') return null;
    try {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder().decode(buf);
    } catch {
      return null;
    }
  }

  function encodeData(data) {
    const arr = buildCompactArray(data);
    return bytesToB64Url(new TextEncoder().encode(JSON.stringify(arr)));
  }

  async function buildShareURLAsync(data) {
    const base = window.location.href.split('#')[0];
    const json = JSON.stringify(buildCompactArray(data));
    const rawBytes = new TextEncoder().encode(json);
    const rawB64 = bytesToB64Url(rawBytes);

    // Use deflate-raw (#z=) whenever it is shorter (huge win for custom letters!)
    if (rawBytes.length > 75) {
      const comp = await deflateRaw(json);
      if (comp) {
        const compB64 = bytesToB64Url(comp);
        if (compB64.length + 3 < rawB64.length + 3) {
          return `${base}#z=${compB64}`;
        }
      }
    }
    return `${base}#s=${rawB64}`;
  }

  function buildShareURL(data) {
    const base = window.location.href.split('#')[0];
    return `${base}#s=${encodeData(data)}`;
  }

  async function decodeHashAsync(hash) {
    try {
      if (hash.startsWith('#s=')) {
        const json = new TextDecoder().decode(b64UrlToBytes(hash.slice(3)));
        return fromCompactArray(JSON.parse(json));
      }
      if (hash.startsWith('#z=')) {
        const json = await inflateRaw(b64UrlToBytes(hash.slice(3)));
        if (!json) return null;
        return fromCompactArray(JSON.parse(json));
      }
      if (hash.startsWith('#b=')) {
        return decodeLegacy(hash.slice(3));
      }
    } catch {
      return null;
    }
    return null;
  }

  function decodeLegacy(hashStr) {
    try {
      const s = JSON.parse(new TextDecoder().decode(b64UrlToBytes(hashStr)));
      return {
        name: s.n || 'Friend',
        month: s.m || 12,
        day: s.d || 29,
        cake: s.c || 'galaxy',
        friend: s.f || 'bunny',
        bonds: Array.isArray(s.b) ? s.b : ['Sweet', 'Loyal', 'My rock'],
        template: s.t || 'cute',
        message: s.msg || defaultLetter(s.n, s.b),
        passcodeEnabled: Boolean(s.pe),
        passcode: s.pc || '',
        countdownEnabled: Boolean(s.ce),
        countdownTarget: s.ct || '',
        whatsappEnabled: Boolean(s.wa),
        whatsapp: s.wa || '',
        musicTrack: s.mt || 'musicbox',
        photos: [],
      };
    } catch {
      return null;
    }
  }

  // Free JSONP URL shortener (is.gd) — returns ~22-char link like https://is.gd/abc123
  function shortenWithIsGd(longUrl) {
    return new Promise((resolve, reject) => {
      const cbName = `_isgd_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('Shortener timed out — your compact link is still ready to copy!'));
      }, 6500);

      function cleanup() {
        clearTimeout(timer);
        delete window[cbName];
        if (script.parentNode) script.parentNode.removeChild(script);
      }

      window[cbName] = (res) => {
        cleanup();
        if (res && res.shorturl) resolve(res.shorturl);
        else reject(new Error(res?.errormessage || 'Could not shorten link right now'));
      };

      script.onerror = () => {
        cleanup();
        reject(new Error('Shortener unreachable — use the compact link below!'));
      };

      script.src = `https://is.gd/create.php?format=json&callback=${cbName}&url=${encodeURIComponent(longUrl)}`;
      document.head.appendChild(script);
    });
  }

  function whatsappURL(data, link) {
    const phone = String(data.whatsapp || '').replace(/[^\d]/g, '');
    const text = `Happy Birthday ${data.name}! 🎂💖 I made a special 3D interactive birthday card just for you. Open it here:\n${link}`;
    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  function qrImageURL(link) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(link)}`;
  }

  async function exportStandaloneCard(data, customAudioDataUrl) {
    const payload = JSON.stringify({
      ...data,
      customAudio: customAudioDataUrl || null,
    }).replace(/</g, '\\u003c');

    const safeFileName = `Happy-Birthday-${String(data.name || 'Friend').replace(/[^a-z0-9]+/gi, '-')}.html`;
    const isBundled = Boolean(document.querySelector('style[data-bundled="true"]'));
    let htmlText = '';

    if (isBundled) {
      const clone = document.documentElement.cloneNode(true);
      clone.querySelector('#builder-root').innerHTML = '';
      clone.querySelector('#modal-root').innerHTML = '';
      clone.querySelector('#modal-root').hidden = true;
      clone.querySelector('#player-root').hidden = true;
      const oldGift = clone.querySelector('#gift-data-script');
      if (oldGift) oldGift.remove();
      const s = document.createElement('script');
      s.id = 'gift-data-script';
      s.textContent = `window.__GIFT_DATA__ = ${payload};`;
      clone.querySelector('head').appendChild(s);
      htmlText = '<!DOCTYPE html>\n' + clone.outerHTML;
    } else {
      try {
        const fetchText = async (p) => (await fetch(p)).text();
        const [styles, tplStyles, art, aud, tpl, shr, app] = await Promise.all([
          fetchText('css/styles.css'),
          fetchText('css/templates.css'),
          fetchText('js/artwork.js'),
          fetchText('js/audio.js'),
          fetchText('js/templates.js'),
          fetchText('js/share.js'),
          fetchText('js/app.js'),
        ]);
        const safe = (x) => x.replace(/<\/script>/gi, '<\\/script>');
        const baseAbs = window.location.href.split('#')[0].replace(/[^/]*$/, '');
        htmlText = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#100919" />
  <base href="${baseAbs}" />
  <title>Happy Birthday ${data.name}!</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Caveat:wght@500;700&family=DM+Serif+Display&family=Dancing+Script:wght@600;700&family=Fredoka:wght@500;600;700&family=IBM+Plex+Mono:wght@500;700&family=Inter:wght@400;500;600;700;800&family=Style+Script&display=swap" rel="stylesheet" />
  <style data-bundled="true">${styles}\n${tplStyles}</style>
  <script id="gift-data-script">window.__GIFT_DATA__ = ${payload};<\/script>
</head>
<body>
  <div id="ambient-bg" class="ambient-bg" aria-hidden="true"><div class="ambient-orb orb-1"></div><div class="ambient-orb orb-2"></div><div class="ambient-orb orb-3"></div></div>
  <main id="builder-root" class="builder-root"></main>
  <div id="modal-root" class="modal-root" hidden></div>
  <div id="player-root" class="player-root" hidden>
    <div class="player-chrome" id="player-chrome">
      <button type="button" class="chrome-btn" id="player-close-btn" aria-label="Close">✕</button>
      <div class="player-chrome-right">
        <button type="button" class="chrome-btn" id="player-mute-btn" aria-label="Toggle music">🔊</button>
        <button type="button" class="chrome-btn" id="player-restart-btn" aria-label="Replay">↻</button>
      </div>
    </div>
    <div id="player-stage" class="player-stage"></div>
  </div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <script>${safe(art)}<\/script>
  <script>${safe(aud)}<\/script>
  <script>${safe(tpl)}<\/script>
  <script>${safe(shr)}<\/script>
  <script>${safe(app)}<\/script>
</body>
</html>`;
      } catch {
        throw new Error('Use the live GitHub Pages link or bundled birthday-card.html to export offline cards.');
      }
    }

    const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return safeFileName;
  }

  return {
    defaultLetter,
    encodeData,
    decodeHashAsync,
    decodeData: decodeLegacy,
    buildShareURL,
    buildShareURLAsync,
    shortenWithIsGd,
    whatsappURL,
    qrImageURL,
    exportStandaloneCard,
  };
})();
