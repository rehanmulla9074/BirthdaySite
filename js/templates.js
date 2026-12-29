/* =====================================================================
   All 6 Interactive 3D Birthday Templates + Gates
   1. cute     — Cute & Sweet (3D mascot stickers, balloons, mic blow, 3D gift)
   2. miles    — Miles Apart (starry sky, curtains, 3D wax-seal envelope, petals)
   3. lanterns — Sky Lanterns (rising lanterns, wish bubbles, gold scratch, key)
   4. classic  — Classic (glowing string lights, balloons, 3D cake, letter)
   5. arcade   — Arcade (handheld console, catch hearts, 3D flip match, pixel cake)
   6. fruit    — Fruit Ninja (swipe slash canvas, fruit basket, melon cake slice)
   ===================================================================== */

window.Templates = (() => {
  const LIST = [
    { id: 'cute', label: 'Cute & Sweet', short: '🎀 Cute & Sweet', icon: '🎀', track: 'musicbox' },
    { id: 'miles', label: 'Miles Apart', short: '💌 Miles Apart', icon: '🌙', track: 'lullaby' },
    { id: 'lanterns', label: 'Sky Lanterns', short: '🏮 Sky Lanterns', icon: '🏮', track: 'lullaby' },
    { id: 'classic', label: 'Classic', short: '✨ Classic', icon: '✨', track: 'musicbox' },
    { id: 'arcade', label: 'Arcade', short: '🕹️ Arcade', icon: '🕹️', track: 'arcade' },
    { id: 'fruit', label: 'Fruit Ninja', short: '🍉 Fruit Ninja', icon: '🍉', track: 'arcade' },
  ];

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function formatDate(data) {
    const m = MONTHS[(data.month || 12) - 1] || 'December';
    const d = data.day || 29;
    return `${d} ${m}`;
  }

  function numericDate(data) {
    const d = String(data.day || 29).padStart(2, '0');
    const m = String(data.month || 12).padStart(2, '0');
    const y = new Date().getFullYear();
    return `${d}:${m}:${y}`;
  }

  function spawnConfetti(container, count = 52) {
    let layer = container.querySelector('.confetti-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'confetti-layer';
      container.appendChild(layer);
    }
    const colors = ['#ff4d8d', '#ffd700', '#7bf1f5', '#9f7aea', '#ff8f3a', '#4cd964', '#fff'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.width = `${6 + Math.random() * 7}px`;
      p.style.height = `${8 + Math.random() * 11}px`;
      p.style.setProperty('--drift', `${Math.round((Math.random() - 0.5) * 90)}px`);
      p.style.animationDuration = `${2.2 + Math.random() * 2.2}s`;
      p.style.animationDelay = `${Math.random() * 0.55}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 5000);
    }
  }

  function addBokeh(bgLayer, count = 10) {
    for (let i = 0; i < count; i++) {
      const d = document.createElement('span');
      d.className = 'bokeh-dot';
      const sz = 16 + Math.random() * 34;
      d.style.width = `${sz}px`;
      d.style.height = `${sz}px`;
      d.style.left = `${Math.random() * 94}%`;
      d.style.top = `${Math.random() * 94}%`;
      d.style.animationDuration = `${3 + Math.random() * 4}s`;
      d.style.animationDelay = `${-Math.random() * 4}s`;
      bgLayer.appendChild(d);
    }
  }

  function typeText(el, fullText, speed = 20, onDone) {
    if (!el) return;
    let i = 0;
    el.textContent = '';
    const timer = setInterval(() => {
      if (!el.isConnected) { clearInterval(timer); return; }
      i += 2;
      el.textContent = fullText.slice(0, i);
      if (i >= fullText.length) {
        clearInterval(timer);
        if (onDone) onDone();
      }
    }, speed);
    return () => clearInterval(timer);
  }

  function photoStripHTML(photos) {
    if (!photos || !photos.length) return '';
    const rots = ['-4deg', '3deg', '-2deg', '4deg', '-3deg'];
    return `<div class="tpl-photos">
      ${photos.map((src, i) => `<div class="tpl-polaroid" data-zoom-src="${esc(src)}" style="--rot:${rots[i % rots.length]}"><img src="${esc(src)}" alt="Memory ${i + 1}" /></div>`).join('')}
    </div>`;
  }

  function wirePhotoZoom(scene) {
    scene.querySelectorAll('[data-zoom-src]').forEach((card) => {
      card.addEventListener('click', () => {
        const box = document.createElement('div');
        box.className = 'photo-lightbox';
        box.innerHTML = `<img src="${card.dataset.zoomSrc}" alt="Birthday memory" />`;
        box.addEventListener('click', () => box.remove());
        document.body.appendChild(box);
      });
    });
  }

  function startMicListen(onBlow) {
    let stream = null;
    let raf = null;
    let active = true;

    async function init() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        const ac = new AC();
        const src = ac.createMediaStreamSource(stream);
        const analyser = ac.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        let hits = 0;
        const tick = () => {
          if (!active) return;
          analyser.getByteFrequencyData(buf);
          const avg = buf.reduce((a, b) => a + b, 0) / buf.length;
          if (avg > 44) {
            hits++;
            if (hits >= 5) {
              active = false;
              stream.getTracks().forEach((t) => t.stop());
              onBlow();
              return;
            }
          } else {
            hits = Math.max(0, hits - 1);
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {}
    }
    init();

    return () => {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }

  function cakeStageHTML(cakeId) {
    return `<div class="cake-stage" id="cake-stage">
      <div class="cake-glow-aura"></div>
      <div class="blow-smoke"></div>
      ${window.Art.cakeMarkup(cakeId, true)}
    </div>`;
  }

  /* ---------- Passcode Gate ---------- */
  function renderPasscodeGate(root, data, onPass) {
    let entered = '';
    root.innerHTML = `<div class="tpl tpl--classic">
      <div class="tpl-scene">
        <div class="gate-card">
          <div style="width:74px;height:74px;margin:0 auto 4px">${window.Art.friendMarkup(data.friend)}</div>
          <h2 style="margin:0;font-family:var(--font-display);font-size:22px">For ${esc(data.name)} 🔐</h2>
          <p style="margin:5px 0 0;font-size:13px;color:#5d4d73">Enter the 4-digit secret code</p>
          <div class="pin-dots" id="pin-dots">
            <span class="pin-dot"></span><span class="pin-dot"></span><span class="pin-dot"></span><span class="pin-dot"></span>
          </div>
          <div class="pin-pad">
            ${[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map((k) => `<button type="button" class="pin-key" data-k="${k}">${k}</button>`).join('')}
          </div>
        </div>
      </div>
    </div>`;

    const dots = [...root.querySelectorAll('.pin-dot')];
    const dotsWrap = root.querySelector('#pin-dots');
    const update = () => dots.forEach((d, i) => d.classList.toggle('is-filled', i < entered.length));
    const check = () => {
      if (entered === String(data.passcode)) {
        window.Sound.sparkle();
        onPass();
      } else {
        dotsWrap.classList.remove('is-error');
        void dotsWrap.offsetWidth;
        dotsWrap.classList.add('is-error');
        entered = '';
        setTimeout(update, 260);
      }
    };

    root.querySelectorAll('.pin-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.k;
        if (k === '⌫') entered = entered.slice(0, -1);
        else if (k === '✓') check();
        else if (entered.length < 4) {
          entered += k;
          window.Sound.pop();
          if (entered.length === 4) setTimeout(check, 160);
        }
        update();
      });
    });
  }

  /* ---------- Countdown Gate ---------- */
  function renderCountdownGate(root, data, onOpen, isPreview) {
    const target = new Date(data.countdownTarget).getTime();
    root.innerHTML = `<div class="tpl tpl--miles">
      <div class="tpl-scene">
        <div class="gate-card">
          <div style="width:74px;height:74px;margin:0 auto 4px">${window.Art.friendMarkup(data.friend)}</div>
          <h2 style="margin:0;font-family:var(--font-display);font-size:22px">${esc(data.name)}'s Surprise</h2>
          <p style="margin:6px 0 0;font-size:13px;color:#5d4d73">Unlocks in...</p>
          <div class="countdown-grid">
            <div class="cd-box"><strong id="cd-d">00</strong><span>Days</span></div>
            <div class="cd-box"><strong id="cd-h">00</strong><span>Hrs</span></div>
            <div class="cd-box"><strong id="cd-m">00</strong><span>Min</span></div>
            <div class="cd-box"><strong id="cd-s">00</strong><span>Sec</span></div>
          </div>
          ${isPreview ? `<button type="button" class="tpl-btn tpl-btn--pink" id="cd-skip">Preview Now →</button>` : `<p style="font-size:12px;color:#6c5b75;margin:6px 0 0">Come back when the timer hits zero 💖</p>`}
        </div>
      </div>
    </div>`;

    const skipBtn = root.querySelector('#cd-skip');
    if (skipBtn) skipBtn.addEventListener('click', onOpen);

    const timer = setInterval(() => {
      if (!root.isConnected) { clearInterval(timer); return; }
      const diff = target - Date.now();
      if (diff <= 0) { clearInterval(timer); onOpen(); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const set = (id, v) => { const el = root.querySelector(id); if (el) el.textContent = String(v).padStart(2, '0'); };
      set('#cd-d', d); set('#cd-h', h); set('#cd-m', m); set('#cd-s', s);
    }, 500);
    return () => clearInterval(timer);
  }

  /* ---------- Heart QR Opening Card (with 3D Sticker Badge!) ---------- */
  function heartQRHTML(data, subtitle = 'Tap to open') {
    return `<div class="qr-intro-card" id="qr-card">
      <div class="qr-sticker-badge">${window.Art.friendMarkup(data.friend, 'sticker-img sticker-img--soft')}</div>
      <h2 class="qr-intro-title">${esc(data.name || 'Friend')}'s Birthday!</h2>
      <div class="qr-heart-box">
        ${window.Art.heartQRSVG()}
        <div class="qr-scanline"></div>
      </div>
      <div class="qr-tap-label" id="qr-label">${subtitle}</div>
    </div>`;
  }

  function wireHeartQR(scene, onDone) {
    const card = scene.querySelector('#qr-card');
    const lbl = scene.querySelector('#qr-label');
    if (!card) return;
    let busy = false;
    card.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      window.Sound.sparkle();
      card.classList.add('is-scanning');
      if (lbl) lbl.textContent = 'Opening...';
      setTimeout(onDone, 1020);
    });
  }

  /* ---------- Main Mount ---------- */
  function mount(container, data, opts = {}) {
    const isMini = Boolean(opts.mini);
    const tplId = opts.templateId || data.template || 'cute';
    const cleanups = [];
    const registerCleanup = (fn) => { if (typeof fn === 'function') cleanups.push(fn); };

    function cleanup() {
      cleanups.splice(0).forEach((fn) => { try { fn(); } catch {} });
    }

    const startTemplate = () => {
      cleanup();
      if (!isMini) {
        const meta = LIST.find((t) => t.id === tplId);
        const preferredTrack = data.musicTrack || (meta ? meta.track : 'musicbox');
        window.Sound.startMusic(preferredTrack);
      }

      if (tplId === 'cute') runCute(container, data, isMini, registerCleanup);
      else if (tplId === 'miles') runMiles(container, data, isMini, registerCleanup);
      else if (tplId === 'lanterns') runLanterns(container, data, isMini, registerCleanup);
      else if (tplId === 'classic') runClassic(container, data, isMini, registerCleanup);
      else if (tplId === 'arcade') runArcade(container, data, isMini, registerCleanup);
      else if (tplId === 'fruit') runFruit(container, data, isMini, registerCleanup);
      else runCute(container, data, isMini, registerCleanup);
    };

    const shouldCheckPass = !isMini && data.passcodeEnabled && /^\d{4}$/.test(String(data.passcode || ''));
    const shouldCheckCd = !isMini && data.countdownEnabled && data.countdownTarget && new Date(data.countdownTarget).getTime() > Date.now();

    if (shouldCheckCd && opts.enforceGates !== false) {
      registerCleanup(renderCountdownGate(container, data, () => {
        if (shouldCheckPass) renderPasscodeGate(container, data, startTemplate);
        else startTemplate();
      }, Boolean(opts.isSenderPreview)));
    } else if (shouldCheckPass && opts.enforceGates !== false) {
      renderPasscodeGate(container, data, startTemplate);
    } else {
      startTemplate();
    }

    return cleanup;
  }

  /* =====================================================================
     1. CUTE & SWEET
     ===================================================================== */
  function runCute(container, data, isMini, reg) {
    container.innerHTML = `<div class="tpl tpl--cute ${isMini ? 'tpl--mini' : ''}">
      <div class="float-bg-layer" id="bg-layer"></div>
      <div class="corner-sticker corner-sticker--tl">${window.Art.friendMarkup(data.friend, 'sticker-img sticker-img--soft')}</div>
      <div class="tpl-scene" id="scene"></div>
    </div>`;
    const tpl = container.querySelector('.tpl');
    const bg = container.querySelector('#bg-layer');
    const scene = container.querySelector('#scene');
    addBokeh(bg, isMini ? 6 : 12);

    for (let i = 0; i < (isMini ? 8 : 16); i++) {
      const h = document.createElement('span');
      h.className = 'cute-heart';
      h.textContent = i % 3 === 0 ? '♥' : '💕';
      h.style.left = `${Math.random() * 94}%`;
      h.style.fontSize = `${14 + Math.random() * 18}px`;
      h.style.animationDuration = `${7 + Math.random() * 6}s`;
      h.style.animationDelay = `${-Math.random() * 8}s`;
      bg.appendChild(h);
    }

    const name = esc(data.name || 'Friend');
    const bonds = (data.bonds || ['Sweet', 'Loyal', 'My rock']).join(' • ');

    function stepQR() {
      scene.innerHTML = heartQRHTML(data);
      wireHeartQR(scene, stepIntro);
    }

    function stepIntro() {
      scene.innerHTML = `
        <div class="cute-mascot">${window.Art.friendMarkup(data.friend)}</div>
        <h2 class="cute-title">Happy Birthday,<br>${name}!</h2>
        <p class="cute-sub">Are you excited for what's next? ✨</p>
        <div class="tpl-btn-row">
          <button type="button" class="tpl-btn tpl-btn--pink" id="btn-yes">Yes! 💖</button>
          <button type="button" class="tpl-btn tpl-btn--soft" id="btn-no">No</button>
        </div>`;
      const noBtn = scene.querySelector('#btn-no');
      let tries = 0;
      noBtn.addEventListener('click', () => {
        tries++;
        window.Sound.pop();
        if (tries >= 2) stepBalloons();
        else {
          noBtn.textContent = 'Okay yes! 😊';
          noBtn.style.transform = 'translateX(6px)';
        }
      });
      scene.querySelector('#btn-yes').addEventListener('click', () => {
        window.Sound.pop();
        stepBalloons();
      });
    }

    function stepBalloons() {
      const words = ['You', 'are', 'so', 'special'];
      const colors = ['#ff5c93', '#ff9f43', '#6c5ce7', '#00cec9'];
      let popped = 0;
      scene.innerHTML = `
        <h2 class="cute-title" style="font-size:${isMini ? '18px' : '24px'}">Pop all 4 balloons!</h2>
        <p class="cute-sub" id="bal-count">0 / 4 POPPED</p>
        <div class="balloon-grid">
          ${words.map((w, i) => `<div class="balloon-slot" data-i="${i}">
            <button type="button" class="balloon-btn" aria-label="Pop balloon">${window.Art.balloonSVG(colors[i])}</button>
          </div>`).join('')}
        </div>`;
      scene.querySelectorAll('.balloon-slot').forEach((slot, i) => {
        slot.querySelector('button').addEventListener('click', () => {
          window.Sound.pop();
          slot.innerHTML = `<span class="balloon-word">${words[i]}</span>`;
          popped++;
          scene.querySelector('#bal-count').textContent = `${popped} / 4 POPPED`;
          if (popped === 4) {
            spawnConfetti(tpl, 30);
            setTimeout(stepCake, 850);
          }
        });
      });
    }

    function stepCake() {
      let blown = false;
      let stopMic = () => {};
      scene.innerHTML = `
        <h2 class="cute-title" style="font-size:${isMini ? '18px' : '24px'}">Make a wish & blow!</h2>
        <p class="cute-sub" id="mic-hint">Tap the cake or blow into your mic 🎤</p>
        ${cakeStageHTML(data.cake)}
        <button type="button" class="tpl-btn tpl-btn--pink mt-8" id="blow-btn">Blow the Candle 💨</button>`;
      const stage = scene.querySelector('#cake-stage');
      const hint = scene.querySelector('#mic-hint');
      const doBlow = () => {
        if (blown) return;
        blown = true;
        stopMic();
        window.Sound.blow();
        stage.classList.add('is-blowing');
        setTimeout(() => {
          stage.classList.remove('is-blowing');
          stage.classList.add('is-blown');
          if (hint) hint.textContent = 'Yay! Your wish is on its way ✨';
          spawnConfetti(tpl, 42);
          window.Sound.celebrate();
          setTimeout(stepLetter, 1150);
        }, 420);
      };
      stage.addEventListener('click', doBlow);
      scene.querySelector('#blow-btn').addEventListener('click', doBlow);
      if (!isMini) { stopMic = startMicListen(doBlow); reg(stopMic); }
    }

    function stepLetter() {
      scene.innerHTML = `
        <div class="cute-mascot" style="width:${isMini ? '64px' : '88px'};height:${isMini ? '64px' : '88px'};margin-bottom:6px">${window.Art.friendMarkup(data.friend)}</div>
        <div class="letter-card">
          <h3>A Message From My Heart ❤</h3>
          <p class="letter-text" id="typed-msg"></p>
          ${photoStripHTML(data.photos)}
        </div>
        <button type="button" class="tpl-btn tpl-btn--pink mt-12" id="to-gift">One Last Thing… 🎁</button>`;
      wirePhotoZoom(scene);
      reg(typeText(scene.querySelector('#typed-msg'), data.message, 18));
      scene.querySelector('#to-gift').addEventListener('click', () => {
        window.Sound.pop();
        stepGift();
      });
    }

    function stepGift() {
      scene.innerHTML = `
        <h2 class="cute-title" style="font-size:${isMini ? '19px' : '25px'}">One Last Thing…</h2>
        <p class="cute-sub">Tap the 3D gift box to open!</p>
        <div class="gift-3d-wrap" id="gift-open">
          <div class="gift-3d-sticker">${window.Art.giftSVG('#ff4d8d', '#ffd700')}</div>
        </div>`;
      const g = scene.querySelector('#gift-open');
      g.addEventListener('click', () => {
        if (g.classList.contains('is-opening')) return;
        g.classList.add('is-opening');
        window.Sound.celebrate();
        spawnConfetti(tpl, 72);
        setTimeout(stepFinale, 620);
      });
    }

    function stepFinale() {
      scene.innerHTML = `
        <div class="cute-mascot">${window.Art.friendMarkup(data.friend)}</div>
        <h2 class="cute-title">Lots of love for you ❤️</h2>
        <p class="cute-sub">Once again, Happy Birthday, <strong>${name}</strong>!<br><span style="opacity:.85">${esc(bonds)}</span></p>
        <div class="tpl-btn-row">
          <button type="button" class="tpl-btn tpl-btn--pink" id="replay-btn">Replay ↻</button>
        </div>`;
      scene.querySelector('#replay-btn').addEventListener('click', stepQR);
    }

    stepQR();
  }

  /* =====================================================================
     2. MILES APART
     ===================================================================== */
  function runMiles(container, data, isMini, reg) {
    container.innerHTML = `<div class="tpl tpl--miles ${isMini ? 'tpl--mini' : ''}">
      <div class="float-bg-layer" id="bg-layer"></div>
      <div class="tpl-scene" id="scene"></div>
    </div>`;
    const tpl = container.querySelector('.tpl');
    const bg = container.querySelector('#bg-layer');
    const scene = container.querySelector('#scene');

    for (let i = 0; i < (isMini ? 22 : 44); i++) {
      const s = document.createElement('span');
      s.className = 'twinkle-star';
      const sz = 1.5 + Math.random() * 2.5;
      s.style.width = `${sz}px`;
      s.style.height = `${sz}px`;
      s.style.top = `${Math.random() * 90}%`;
      s.style.left = `${Math.random() * 98}%`;
      s.style.animationDelay = `${-Math.random() * 3}s`;
      bg.appendChild(s);
    }

    const name = esc(data.name || 'You');

    function stepQR() {
      scene.innerHTML = heartQRHTML(data, 'Tap to open');
      wireHeartQR(scene, stepIntro);
    }

    function stepIntro() {
      scene.innerHTML = `
        <div class="miles-date">${numericDate(data)}</div>
        <p style="font-size:13px;color:#cdd8f0;max-width:260px;margin:0 0 8px">For the person who makes the distance feel small</p>
        <h2 class="miles-name">${name}</h2>
        <p class="miles-script">everything after this is yours</p>
        <button type="button" class="tpl-btn tpl-btn--gold" id="m-play">Play ✦</button>`;
      scene.querySelector('#m-play').addEventListener('click', () => {
        window.Sound.sparkle();
        stepWindow();
      });
    }

    function stepWindow() {
      scene.innerHTML = `
        <p class="miles-date" style="margin-bottom:4px">SAME WINDOW, TWO SKIES</p>
        <div class="window-box" id="win-box">
          <div class="window-moon"></div>
          <div class="window-sky-text">Even miles apart,<br>we share the same moon 🌙</div>
          <div class="curtain curtain--left"></div>
          <div class="curtain curtain--right"></div>
        </div>
        <p style="font-size:13px;color:#ffe3a3;margin:8px 0 12px" id="win-hint">Tap to open the curtains</p>
        <button type="button" class="tpl-btn tpl-btn--gold" id="win-next" hidden>One more thing →</button>`;
      const box = scene.querySelector('#win-box');
      const hint = scene.querySelector('#win-hint');
      const next = scene.querySelector('#win-next');
      let opened = false;
      const openIt = () => {
        if (opened) return;
        opened = true;
        window.Sound.sparkle();
        box.classList.add('is-open');
        hint.textContent = 'Looking at the same stars for you ✨';
        next.hidden = false;
      };
      box.addEventListener('click', openIt);
      let startY = null;
      box.addEventListener('pointerdown', (e) => { startY = e.clientY; });
      box.addEventListener('pointermove', (e) => { if (startY !== null && startY - e.clientY > 18) openIt(); });
      next.addEventListener('click', stepCake);
    }

    function stepCake() {
      let blown = false;
      let stopMic = () => {};
      scene.innerHTML = `
        <p class="miles-script" style="margin-bottom:6px">Make a wish under the stars</p>
        ${cakeStageHTML(data.cake)}
        <button type="button" class="tpl-btn tpl-btn--gold mt-12" id="m-blow">Blow the Candle ✨</button>`;
      const stage = scene.querySelector('#cake-stage');
      const doBlow = () => {
        if (blown) return;
        blown = true;
        stopMic();
        window.Sound.blow();
        stage.classList.add('is-blown');
        spawnConfetti(tpl, 38);
        window.Sound.celebrate();
        setTimeout(stepEnvelope, 1100);
      };
      stage.addEventListener('click', doBlow);
      scene.querySelector('#m-blow').addEventListener('click', doBlow);
      if (!isMini) { stopMic = startMicListen(doBlow); reg(stopMic); }
    }

    function stepEnvelope() {
      for (let i = 0; i < (isMini ? 7 : 14); i++) {
        const pt = document.createElement('span');
        pt.className = 'petal';
        pt.style.left = `${Math.random() * 94}%`;
        pt.style.animationDuration = `${6 + Math.random() * 5}s`;
        pt.style.animationDelay = `${-Math.random() * 6}s`;
        bg.appendChild(pt);
      }
      scene.innerHTML = `
        <p class="miles-date">ONE MORE STOP</p>
        <h2 class="miles-script" style="font-size:${isMini ? '20px' : '28px'}">A letter crossed the miles</h2>
        ${window.Art.envelope3DHTML()}
        <p style="font-size:13px;color:#ffd37a">Tap the wax seal to open</p>`;
      const env = scene.querySelector('#env-3d');
      env.addEventListener('click', () => {
        if (env.classList.contains('is-open')) return;
        env.classList.add('is-open');
        window.Sound.sparkle();
        setTimeout(stepLetter, 820);
      });
    }

    function stepLetter() {
      scene.innerHTML = `
        <div class="letter-card miles-letter">
          <h3>For ${name} 🌙</h3>
          <p class="letter-text" id="m-msg"></p>
          ${photoStripHTML(data.photos)}
        </div>
        <button type="button" class="tpl-btn tpl-btn--gold mt-12" id="m-replay">Replay ↻</button>`;
      wirePhotoZoom(scene);
      reg(typeText(scene.querySelector('#m-msg'), data.message, 18));
      scene.querySelector('#m-replay').addEventListener('click', stepQR);
    }

    stepQR();
  }

  /* =====================================================================
     3. SKY LANTERNS
     ===================================================================== */
  function runLanterns(container, data, isMini, reg) {
    container.innerHTML = `<div class="tpl tpl--lanterns ${isMini ? 'tpl--mini' : ''}">
      <div class="float-bg-layer" id="bg-layer"></div>
      <div class="tpl-scene" id="scene"></div>
    </div>`;
    const tpl = container.querySelector('.tpl');
    const bg = container.querySelector('#bg-layer');
    const scene = container.querySelector('#scene');
    addBokeh(bg, isMini ? 5 : 10);

    for (let i = 0; i < (isMini ? 7 : 13); i++) {
      const l = document.createElement('span');
      l.className = 'sky-lantern';
      l.style.left = `${4 + Math.random() * 88}%`;
      l.style.transform = `scale(${0.65 + Math.random() * 0.7})`;
      l.style.animationDuration = `${9 + Math.random() * 7}s`;
      l.style.animationDelay = `${-Math.random() * 10}s`;
      bg.appendChild(l);
    }

    const name = esc(data.name || 'Friend');

    function stepQR() {
      scene.innerHTML = heartQRHTML(data);
      wireHeartQR(scene, stepIntro);
    }

    function stepIntro() {
      scene.innerHTML = `
        <div class="lantern-kicker">WITH ALL MY HEART</div>
        <h2 class="lantern-title">Happy Birthday,<br>${name}</h2>
        <p style="font-family:var(--font-script);font-size:${isMini ? '17px' : '22px'};color:#ffd8a6;margin:0 0 18px">Another trip around the sun ✨</p>
        <button type="button" class="tpl-btn tpl-btn--gold" id="l-play">PLAY</button>`;
      scene.querySelector('#l-play').addEventListener('click', () => {
        window.Sound.sparkle();
        stepBubbles();
      });
    }

    function stepBubbles() {
      const icons = ['🌟', '💛', '✨', '🏮', '🌸'];
      const coords = [[8, 12], [62, 6], [34, 42], [10, 62], [64, 58]];
      let caught = 0;
      scene.innerHTML = `
        <div class="lantern-kicker">CHAPTER ONE</div>
        <h2 class="lantern-title" style="font-size:${isMini ? '18px' : '23px'}">Catch a wish</h2>
        <p style="font-size:12.5px;color:#ffe6b8;margin:0" id="bub-cnt">Pop the bubbles (0 / 5)</p>
        <div class="bubble-arena">
          ${icons.map((ic, i) => `<button type="button" class="wish-bubble" style="left:${coords[i][0]}%;top:${coords[i][1]}%;animation-delay:${-i * 0.5}s">${ic}</button>`).join('')}
        </div>`;
      scene.querySelectorAll('.wish-bubble').forEach((b) => {
        b.addEventListener('click', () => {
          window.Sound.pop();
          b.style.transform = 'scale(1.4)';
          b.style.opacity = '0';
          b.style.pointerEvents = 'none';
          caught++;
          scene.querySelector('#bub-cnt').textContent = `Wishes collected (${caught} / 5)`;
          if (caught === 5) {
            spawnConfetti(tpl, 26);
            setTimeout(stepScratch, 700);
          }
        });
      });
    }

    function stepScratch() {
      scene.innerHTML = `
        <div class="lantern-kicker">CHAPTER TWO</div>
        <h2 class="lantern-title" style="font-size:${isMini ? '18px' : '23px'}">Scratch the gold!</h2>
        <div class="scratch-wrap">
          <div class="scratch-secret">
            <span style="font-size:12px;opacity:.85">SECRET NOTE</span>
            <span>YOU ARE SO SPECIAL ✨</span>
          </div>
          <canvas class="scratch-canvas" id="sc-canvas"></canvas>
        </div>
        <p style="font-size:12px;color:#ffe6b8;margin:4px 0 12px">Rub with your finger to reveal</p>
        <button type="button" class="tpl-btn tpl-btn--gold" id="sc-next">Next →</button>`;
      const cv = scene.querySelector('#sc-canvas');
      const rect = cv.parentElement.getBoundingClientRect();
      cv.width = Math.max(200, Math.round(rect.width));
      cv.height = Math.max(96, Math.round(rect.height));
      const ctx = cv.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, cv.width, cv.height);
      grad.addColorStop(0, '#f7d58b');
      grad.addColorStop(0.5, '#d49a2a');
      grad.addColorStop(1, '#ffe9a8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#5c3b00';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCRATCH TO REVEAL ✨', cv.width / 2, cv.height / 2 + 5);

      let scratching = false;
      const scratchAt = (clientX, clientY) => {
        const r = cv.getBoundingClientRect();
        const x = (clientX - r.left) * (cv.width / r.width);
        const y = (clientY - r.top) * (cv.height / r.height);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
      };
      cv.addEventListener('pointerdown', (e) => { scratching = true; scratchAt(e.clientX, e.clientY); window.Sound.pop(); });
      cv.addEventListener('pointermove', (e) => { if (scratching) scratchAt(e.clientX, e.clientY); });
      window.addEventListener('pointerup', () => { scratching = false; });

      scene.querySelector('#sc-next').addEventListener('click', stepCake);
    }

    function stepCake() {
      scene.innerHTML = `
        <div class="lantern-kicker">CHAPTER THREE</div>
        <h2 class="lantern-title" style="font-size:${isMini ? '18px' : '23px'}">Make a wish</h2>
        ${cakeStageHTML(data.cake)}
        <button type="button" class="tpl-btn tpl-btn--gold mt-8" id="l-blow">Blow Out Candle 🕯️</button>`;
      const stage = scene.querySelector('#cake-stage');
      const blow = () => {
        window.Sound.blow();
        stage.classList.add('is-blown');
        spawnConfetti(tpl, 36);
        setTimeout(stepLock, 950);
      };
      stage.addEventListener('click', blow);
      scene.querySelector('#l-blow').addEventListener('click', blow);
    }

    function stepLock() {
      scene.innerHTML = `
        <div class="key-lock-card">
          <div style="font-size:44px;margin-bottom:6px">🔑</div>
          <h2 class="lantern-title" style="font-size:${isMini ? '18px' : '22px'}">A few words</h2>
          <p style="font-size:13px;color:#ffe6b8;margin:0 0 14px">The letter is closed. Unlock it with love!</p>
          <button type="button" class="tpl-btn tpl-btn--gold" id="unlock-btn">Use the Key to Open</button>
        </div>`;
      scene.querySelector('#unlock-btn').addEventListener('click', () => {
        window.Sound.celebrate();
        spawnConfetti(tpl, 52);
        stepLetter();
      });
    }

    function stepLetter() {
      scene.innerHTML = `
        <div class="letter-card miles-letter" style="border-color:#f7d58b">
          <h3>For ${name} 🏮</h3>
          <p class="letter-text" id="l-msg"></p>
          ${photoStripHTML(data.photos)}
        </div>
        <button type="button" class="tpl-btn tpl-btn--gold mt-12" id="l-replay">Replay ↻</button>`;
      wirePhotoZoom(scene);
      reg(typeText(scene.querySelector('#l-msg'), data.message, 18));
      scene.querySelector('#l-replay').addEventListener('click', stepQR);
    }

    stepQR();
  }

  /* =====================================================================
     4. CLASSIC (String Lights + Balloons + 3D Cake + Letter)
     ===================================================================== */
  function runClassic(container, data, isMini, reg) {
    container.innerHTML = `<div class="tpl tpl--classic ${isMini ? 'tpl--mini' : ''}">
      <div class="float-bg-layer" id="bg-layer"></div>
      <div class="string-lights">${'<span class="bulb"></span>'.repeat(isMini ? 8 : 11)}</div>
      <div class="tpl-scene" id="scene"></div>
    </div>`;
    const tpl = container.querySelector('.tpl');
    addBokeh(container.querySelector('#bg-layer'), isMini ? 6 : 12);
    const scene = container.querySelector('#scene');
    const name = esc(data.name || 'Friend');

    function stepQR() {
      scene.innerHTML = heartQRHTML(data);
      wireHeartQR(scene, stepBalloons);
    }

    function stepBalloons() {
      const words = ['You', 'are', 'so', 'special'];
      const colors = ['#ed8ed1', '#ffd700', '#9bf6ff', '#ff8fab'];
      let popped = 0;
      scene.innerHTML = `
        <h2 class="classic-title">Happy Birthday, ${name}</h2>
        <p style="font-size:13px;color:#f3d2ea;margin:0 0 8px" id="c-cnt">Pop the balloons (0 / 4)</p>
        <div class="balloon-grid">
          ${words.map((w, i) => `<div class="balloon-slot"><button type="button" class="balloon-btn">${window.Art.balloonSVG(colors[i])}</button></div>`).join('')}
        </div>`;
      scene.querySelectorAll('.balloon-slot').forEach((slot, i) => {
        slot.querySelector('button').addEventListener('click', () => {
          window.Sound.pop();
          slot.innerHTML = `<span class="balloon-word">${words[i]}</span>`;
          popped++;
          scene.querySelector('#c-cnt').textContent = `Popped (${popped} / 4)`;
          if (popped === 4) { spawnConfetti(tpl, 30); setTimeout(stepCake, 780); }
        });
      });
    }

    function stepCake() {
      scene.innerHTML = `
        <h2 class="classic-title" style="font-size:${isMini ? '19px' : '26px'}">Make a Birthday Wish</h2>
        ${cakeStageHTML(data.cake)}
        <button type="button" class="tpl-btn tpl-btn--pink mt-12" id="c-blow">Blow Candle ✨</button>`;
      const stage = scene.querySelector('#cake-stage');
      const blow = () => {
        window.Sound.blow();
        stage.classList.add('is-blown');
        spawnConfetti(tpl, 46);
        window.Sound.celebrate();
        setTimeout(stepLetter, 1000);
      };
      stage.addEventListener('click', blow);
      scene.querySelector('#c-blow').addEventListener('click', blow);
    }

    function stepLetter() {
      scene.innerHTML = `
        <div class="letter-card classic-letter">
          <h3>Dear ${name} ✨</h3>
          <p class="letter-text" id="c-msg"></p>
          ${photoStripHTML(data.photos)}
        </div>
        <button type="button" class="tpl-btn tpl-btn--pink mt-12" id="c-replay">Replay ↻</button>`;
      wirePhotoZoom(scene);
      reg(typeText(scene.querySelector('#c-msg'), data.message, 18));
      scene.querySelector('#c-replay').addEventListener('click', stepQR);
    }

    stepQR();
  }

  /* =====================================================================
     5. ARCADE (Handheld Console + Catch Hearts + 3D Flip Match + Pixel Cake)
     ===================================================================== */
  function runArcade(container, data, isMini, reg) {
    const name = esc(data.name || 'PLAYER 1');
    container.innerHTML = `<div class="tpl tpl--arcade ${isMini ? 'tpl--mini' : ''}">
      <div class="console-shell">
        <div class="console-bezel">
          <div class="console-lcd" id="lcd"></div>
        </div>
        <div class="arcade-controls">
          <div class="dpad">
            <div></div><button type="button" id="pad-u">▲</button><div></div>
            <button type="button" id="pad-l">◄</button><div></div><button type="button" id="pad-r">►</button>
            <div></div><button type="button" id="pad-d">▼</button><div></div>
          </div>
          <div class="ab-buttons">
            <button type="button" class="ab-btn" id="btn-y">Y</button>
            <button type="button" class="ab-btn" id="btn-x">X</button>
          </div>
        </div>
      </div>
    </div>`;

    const tpl = container.querySelector('.tpl');
    const lcd = container.querySelector('#lcd');
    let padHandler = null;
    container.querySelector('#pad-l').addEventListener('click', () => padHandler && padHandler('L'));
    container.querySelector('#pad-r').addEventListener('click', () => padHandler && padHandler('R'));
    container.querySelector('#btn-x').addEventListener('click', () => padHandler && padHandler('X'));
    container.querySelector('#btn-y').addEventListener('click', () => padHandler && padHandler('Y'));

    function screenTitle() {
      padHandler = (k) => { if (k === 'X' || k === 'Y') screenCatch(); };
      lcd.innerHTML = `
        <div style="font-size:10px;color:#ffd37a;letter-spacing:.12em">HAPPY BIRTHDAY</div>
        <div style="font-size:${isMini ? '13px' : '16px'};font-weight:700;margin:6px 0">PLAYER 1: ${name.toUpperCase()}</div>
        <div style="font-size:10px;color:#d6bcfa;margin-bottom:14px">${formatDate(data).toUpperCase()}</div>
        <button type="button" class="tpl-btn tpl-btn--pixel" id="arc-start">PRESS START</button>`;
      lcd.querySelector('#arc-start').addEventListener('click', () => {
        window.Sound.pop();
        screenCatch();
      });
    }

    function screenCatch() {
      let score = 0;
      const goal = 5;
      let cx = 50;
      let alive = true;
      lcd.innerHTML = `
        <div style="font-size:10px;color:#ffd37a">LEVEL 1 • CATCH ${goal} HEARTS</div>
        <div style="font-size:12px;font-weight:700" id="arc-score">0 / ${goal}</div>
        <div class="arcade-arena" id="arena">
          <div class="arcade-catcher" id="catcher" style="left:50%"></div>
        </div>
        <div style="font-size:9px;color:#cbb2ff;margin-top:5px">Drag bar or tap ◄ ►</div>`;
      const arena = lcd.querySelector('#arena');
      const catcher = lcd.querySelector('#catcher');
      const moveTo = (pct) => { cx = Math.max(12, Math.min(88, pct)); catcher.style.left = `${cx}%`; };

      padHandler = (k) => {
        if (k === 'L') moveTo(cx - 14);
        if (k === 'R') moveTo(cx + 14);
      };

      arena.addEventListener('pointermove', (e) => {
        const r = arena.getBoundingClientRect();
        moveTo(((e.clientX - r.left) / r.width) * 100);
      });
      arena.addEventListener('pointerdown', (e) => {
        const r = arena.getBoundingClientRect();
        moveTo(((e.clientX - r.left) / r.width) * 100);
      });

      const spawner = setInterval(() => {
        if (!alive || !arena.isConnected) { clearInterval(spawner); return; }
        const h = document.createElement('div');
        h.className = 'falling-heart';
        h.textContent = ['💖', '⭐', '🎂'][Math.floor(Math.random() * 3)];
        const hx = 10 + Math.random() * 80;
        let hy = 0;
        h.style.left = `${hx}%`;
        h.style.top = '0%';
        h.style.transform = 'translateX(-50%)';
        arena.appendChild(h);
        const fall = setInterval(() => {
          if (!alive || !h.isConnected) { clearInterval(fall); h.remove(); return; }
          hy += 3.8;
          h.style.top = `${hy}%`;
          if (hy >= 78 && hy <= 96 && Math.abs(hx - cx) < 18) {
            clearInterval(fall);
            h.remove();
            score++;
            window.Sound.pop();
            const el = lcd.querySelector('#arc-score');
            if (el) el.textContent = `${score} / ${goal}`;
            if (score >= goal) {
              alive = false;
              clearInterval(spawner);
              window.Sound.sparkle();
              setTimeout(screenMatch, 480);
            }
          } else if (hy > 105) {
            clearInterval(fall);
            h.remove();
          }
        }, 45);
      }, 850);

      reg(() => { alive = false; clearInterval(spawner); });
    }

    function screenMatch() {
      padHandler = null;
      const icons = ['💖', '🎂', '🎁', '💖', '🎂', '🎁'].sort(() => Math.random() - 0.5);
      let first = null;
      let locked = false;
      let matched = 0;
      lcd.innerHTML = `
        <div style="font-size:10px;color:#ffd37a">LEVEL 2 • 3D PAIR MATCH</div>
        <div class="match-grid">
          ${icons.map((ic, i) => `<button type="button" class="match-tile" data-i="${i}" data-ic="${ic}"><span>?</span></button>`).join('')}
        </div>`;
      lcd.querySelectorAll('.match-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          if (locked || tile.classList.contains('is-open') || tile.classList.contains('is-done')) return;
          tile.classList.add('is-open');
          tile.querySelector('span').textContent = tile.dataset.ic;
          window.Sound.pop();
          if (!first) {
            first = tile;
          } else {
            locked = true;
            if (first.dataset.ic === tile.dataset.ic) {
              first.classList.add('is-done');
              tile.classList.add('is-done');
              matched++;
              first = null;
              locked = false;
              if (matched === 3) {
                window.Sound.sparkle();
                setTimeout(screenCake, 650);
              }
            } else {
              const prev = first;
              first = null;
              setTimeout(() => {
                prev.classList.remove('is-open');
                tile.classList.remove('is-open');
                prev.querySelector('span').textContent = '?';
                tile.querySelector('span').textContent = '?';
                locked = false;
              }, 540);
            }
          }
        });
      });
    }

    function screenCake() {
      let color = '#ff7ab6';
      let lit = true;
      const draw = () => {
        lcd.innerHTML = `
          <div style="font-size:10px;color:#ffd37a">COLOUR OF YOUR CAKE</div>
          <div style="width:${isMini ? '92px' : '116px'};height:${isMini ? '92px' : '116px'};margin:4px 0" id="px-cake">${window.Art.pixelCakeSVG(color, lit)}</div>
          <div class="swatch-row">
            ${['#ff7ab6', '#7bf1f5', '#ffd37a'].map((c) => `<button type="button" class="swatch ${c === color ? 'is-active' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}
          </div>
          <button type="button" class="tpl-btn tpl-btn--pixel mt-8" id="px-blow">${lit ? 'BLOW CANDLE' : 'WIN! →'}</button>`;
        lcd.querySelectorAll('.swatch').forEach((s) => s.addEventListener('click', () => { color = s.dataset.c; window.Sound.pop(); draw(); }));
        lcd.querySelector('#px-blow').addEventListener('click', () => {
          if (lit) {
            lit = false;
            window.Sound.blow();
            spawnConfetti(tpl, 42);
            draw();
            setTimeout(screenWin, 900);
          } else screenWin();
        });
      };
      draw();
    }

    function screenWin() {
      window.Sound.celebrate();
      lcd.innerHTML = `
        <div style="font-size:11px;color:#ffd37a">🏆 YOU WIN! 🏆</div>
        <div style="font-size:${isMini ? '14px' : '17px'};font-weight:700;margin:8px 0">HAPPY BIRTHDAY<br>${name.toUpperCase()}!</div>
        <p style="font-size:10px;color:#ffe4f4;max-height:74px;overflow-y:auto;line-height:1.4;margin:4px 0 10px">${esc(data.message)}</p>
        <button type="button" class="tpl-btn tpl-btn--pixel" id="arc-re">PLAY AGAIN</button>`;
      lcd.querySelector('#arc-re').addEventListener('click', screenTitle);
    }

    screenTitle();
  }

  /* =====================================================================
     6. FRUIT NINJA (Swipe Slash Canvas + Watermelon Cake Slice)
     ===================================================================== */
  function runFruit(container, data, isMini, reg) {
    container.innerHTML = `<div class="tpl tpl--fruit ${isMini ? 'tpl--mini' : ''}">
      <div class="tpl-scene" id="scene"></div>
    </div>`;
    const tpl = container.querySelector('.tpl');
    const scene = container.querySelector('#scene');
    const name = esc(data.name || 'Friend');

    function stepQR() {
      scene.innerHTML = heartQRHTML(data);
      wireHeartQR(scene, stepIntro);
    }

    function stepIntro() {
      scene.innerHTML = `
        <div style="font-size:12px;letter-spacing:.18em;color:#ffe066;font-weight:700">${formatDate(data).toUpperCase()}</div>
        <h2 class="fruit-title">Happy Birthday,<br>${name}!</h2>
        <p style="font-size:14px;color:#ffecc2;margin:0 0 16px">Ready for a burst of fruity fun? 🍉</p>
        <button type="button" class="tpl-btn tpl-btn--fruit" id="f-start">SLASH TO START!</button>`;
      scene.querySelector('#f-start').addEventListener('click', () => {
        window.Sound.slash();
        stepGame();
      });
    }

    function stepGame() {
      const goal = 5;
      let sliced = 0;
      scene.innerHTML = `
        <h2 class="fruit-title" style="font-size:${isMini ? '17px' : '22px'}">Slash ${goal} fruits!</h2>
        <div class="fruit-hud" id="f-hud">
          ${'<span></span>'.repeat(goal).replace(/<span><\/span>/g, '<span class="fruit-x">✕</span>')}
        </div>
        <div class="fruit-canvas-wrap">
          <canvas class="fruit-canvas" id="f-cv"></canvas>
        </div>
        <p style="font-size:12px;color:#ffecc2;margin:4px 0 0">Swipe or tap the flying fruits! 🍓🍍🍉</p>`;

      const cv = scene.querySelector('#f-cv');
      const r0 = cv.parentElement.getBoundingClientRect();
      cv.width = Math.max(240, Math.round(r0.width));
      cv.height = Math.max(180, Math.round(r0.height));
      const ctx = cv.getContext('2d');
      const emojis = ['🍉', '🍓', '🍍', '🍌', '🍊', '🍇'];
      const splatColors = ['#ff4757', '#ff6b81', '#ffd32a', '#ff9f43', '#9c88ff'];
      const fruits = [];
      const particles = [];
      const trail = [];
      let alive = true;

      const spawnFruit = () => {
        if (!alive) return;
        fruits.push({
          x: 40 + Math.random() * (cv.width - 80),
          y: cv.height + 24,
          vx: (Math.random() - 0.5) * 3.6,
          vy: -(8.6 + Math.random() * 2.8),
          emoji: emojis[Math.floor(Math.random() * emojis.length)],
          color: splatColors[Math.floor(Math.random() * splatColors.length)],
          r: 28,
          rot: 0,
          hit: false,
        });
      };

      const spawnTimer = setInterval(spawnFruit, 900);
      spawnFruit(); spawnFruit();

      function sliceFruit(f) {
        if (f.hit || !alive) return;
        f.hit = true;
        sliced++;
        window.Sound.slash();
        const xs = scene.querySelectorAll('.fruit-x');
        if (xs[sliced - 1]) xs[sliced - 1].classList.add('is-hit');
        for (let i = 0; i < 14; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 2 + Math.random() * 5;
          particles.push({ x: f.x, y: f.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color: f.color, life: 28 });
        }
        if (sliced >= goal) {
          alive = false;
          clearInterval(spawnTimer);
          spawnConfetti(tpl, 32);
          setTimeout(stepLetter, 680);
        }
      }

      const handlePoint = (clientX, clientY) => {
        const rect = cv.getBoundingClientRect();
        const x = (clientX - rect.left) * (cv.width / rect.width);
        const y = (clientY - rect.top) * (cv.height / rect.height);
        trail.push({ x, y, life: 10 });
        fruits.forEach((f) => {
          if (!f.hit && Math.hypot(x - f.x, y - f.y) < f.r + 22) sliceFruit(f);
        });
      };

      let down = false;
      cv.addEventListener('pointerdown', (e) => { down = true; handlePoint(e.clientX, e.clientY); });
      cv.addEventListener('pointermove', (e) => { if (down) handlePoint(e.clientX, e.clientY); });
      window.addEventListener('pointerup', () => { down = false; });

      let raf = null;
      const loop = () => {
        if (!cv.isConnected) { clearInterval(spawnTimer); return; }
        ctx.clearRect(0, 0, cv.width, cv.height);

        for (let i = trail.length - 1; i >= 0; i--) {
          const t = trail[i];
          t.life--;
          if (t.life <= 0) trail.splice(i, 1);
        }
        if (trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(trail[0].x, trail[0].y);
          trail.forEach((t) => ctx.lineTo(t.x, t.y));
          ctx.strokeStyle = 'rgba(255,245,180,0.92)';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '42px serif';
        for (let i = fruits.length - 1; i >= 0; i--) {
          const f = fruits[i];
          f.x += f.vx;
          f.y += f.vy;
          f.vy += 0.24;
          f.rot += 0.04;
          if (!f.hit) {
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(f.rot);
            ctx.fillText(f.emoji, 0, 0);
            ctx.restore();
          }
          if (f.y > cv.height + 60) fruits.splice(i, 1);
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.2;
          p.life--;
          ctx.globalAlpha = Math.max(0, p.life / 28);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          if (p.life <= 0) particles.splice(i, 1);
        }

        raf = requestAnimationFrame(loop);
      };
      loop();
      reg(() => { alive = false; clearInterval(spawnTimer); if (raf) cancelAnimationFrame(raf); });
    }

    function stepLetter() {
      scene.innerHTML = `
        <div class="letter-card fruit-letter">
          <h3>A Little Slice From My Heart 🍓</h3>
          <p class="letter-text" id="f-msg"></p>
          ${photoStripHTML(data.photos)}
        </div>
        <button type="button" class="tpl-btn tpl-btn--fruit mt-12" id="f-gift">One Last Thing 🎁</button>`;
      wirePhotoZoom(scene);
      reg(typeText(scene.querySelector('#f-msg'), data.message, 18));
      scene.querySelector('#f-gift').addEventListener('click', stepGift);
    }

    function stepGift() {
      scene.innerHTML = `
        <h2 class="fruit-title" style="font-size:${isMini ? '19px' : '24px'}">Tap the gift!</h2>
        <div class="gift-3d-wrap" id="f-gbtn">
          <div class="gift-3d-sticker">${window.Art.giftSVG('#ff9f1c', '#e8356f')}</div>
        </div>`;
      const g = scene.querySelector('#f-gbtn');
      g.addEventListener('click', () => {
        if (g.classList.contains('is-opening')) return;
        g.classList.add('is-opening');
        window.Sound.celebrate();
        spawnConfetti(tpl, 48);
        setTimeout(stepCake, 600);
      });
    }

    function stepCake() {
      scene.innerHTML = `
        <h2 class="fruit-title" style="font-size:${isMini ? '18px' : '22px'}">Slice the Cake!</h2>
        <div class="melon-cake" id="melon">
          ${window.Art.melonCakeSVG()}
          <div class="slash-line"></div>
        </div>
        <p style="font-size:13px;color:#ffecc2;margin:6px 0 12px" id="melon-hint">Tap to slice the watermelon cake 🍉</p>
        <button type="button" class="tpl-btn tpl-btn--fruit" id="f-replay" hidden>OPEN AGAIN ↻</button>`;
      const melon = scene.querySelector('#melon');
      const hint = scene.querySelector('#melon-hint');
      const rep = scene.querySelector('#f-replay');
      melon.addEventListener('click', () => {
        if (melon.classList.contains('is-sliced')) return;
        window.Sound.slash();
        window.Sound.celebrate();
        melon.classList.add('is-sliced');
        spawnConfetti(tpl, 72);
        hint.textContent = `HAPPY BIRTHDAY, ${data.name || 'Friend'}! 🎉`;
        rep.hidden = false;
      });
      rep.addEventListener('click', stepQR);
    }

    stepQR();
  }

  return { LIST, MONTHS, SHORT_MONTHS, mount };
})();
