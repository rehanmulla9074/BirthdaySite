/* =====================================================================
   Birthday Wish Craft — 3D Sender Builder & Recipient Boot Controller
   - 3D Sticker Showcase on Home & Customize screens
   - Phone Gallery Photo Upload + Photo URL support (works in links & offline!)
   - Ultra-short #s= / #z= links + 1-tap free is.gd shortener
   ===================================================================== */

(() => {
  const STORAGE_KEY = 'birthday_wish_craft_v2';
  const builderRoot = document.getElementById('builder-root');
  const modalRoot = document.getElementById('modal-root');
  const playerRoot = document.getElementById('player-root');
  const playerStage = document.getElementById('player-stage');
  const ambientBg = document.getElementById('ambient-bg');
  const toastEl = document.getElementById('toast');

  let screen = 'home';
  let miniCleanup = null;
  let playerCleanup = null;
  let customAudioDataUrl = null;
  let customAudioName = '';
  let letterManuallyEdited = false;

  const today = new Date();
  const defaultState = {
    name: '',
    month: today.getMonth() + 1,
    day: today.getDate(),
    cake: 'galaxy',
    friend: 'bunny',
    bonds: ['Sweet', 'Loyal', 'My rock'],
    passcodeEnabled: false,
    passcode: '',
    whatsappEnabled: false,
    whatsapp: '',
    countdownEnabled: false,
    countdownTarget: '',
    template: 'cute',
    musicTrack: 'musicbox',
    message: '',
    photos: [],
  };

  let state = { ...defaultState };

  function ensureMessage() {
    if (!state.message || !letterManuallyEdited) {
      state.message = window.Share.defaultLetter(state.name, state.bonds);
    }
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return null;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state }));
    } catch {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, photos: [] }));
      } catch {}
    }
  }

  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function setAmbient(theme) {
    if (theme) ambientBg.setAttribute('data-theme', theme);
    else ambientBg.removeAttribute('data-theme');
  }

  function openPlayer(data, templateId, isSenderPreview = false) {
    const closeBtn = document.getElementById('player-close-btn');
    const muteBtn = document.getElementById('player-mute-btn');
    const restartBtn = document.getElementById('player-restart-btn');

    const start = () => {
      if (playerCleanup) playerCleanup();
      playerCleanup = window.Templates.mount(playerStage, data, {
        templateId: templateId || data.template || 'cute',
        mini: false,
        isSenderPreview,
        enforceGates: true,
      });
    };

    playerRoot.hidden = false;
    closeBtn.hidden = false;
    document.body.style.overflow = 'hidden';
    muteBtn.textContent = window.Sound.isMuted() ? '🔇' : '🔊';

    closeBtn.onclick = () => {
      if (playerCleanup) { playerCleanup(); playerCleanup = null; }
      window.Sound.stopMusic();
      playerRoot.hidden = true;
      document.body.style.overflow = '';
      if (screen === 'preview') mountMiniPreview();
    };

    muteBtn.onclick = () => {
      const m = window.Sound.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
    };

    restartBtn.onclick = start;
    start();
  }

  function openModal(html, onBind) {
    modalRoot.innerHTML = `<div class="modal-sheet">${html}</div>`;
    modalRoot.hidden = false;
    const close = () => { modalRoot.hidden = true; modalRoot.innerHTML = ''; };
    modalRoot.onclick = (e) => { if (e.target === modalRoot) close(); };
    const xBtn = modalRoot.querySelector('[data-close-modal]');
    if (xBtn) xBtn.addEventListener('click', close);
    if (onBind) onBind(modalRoot.querySelector('.modal-sheet'), close);
  }

  /* ---------- SCREEN 1: HOME (3D Sticker Showcase) ---------- */
  function renderHome() {
    screen = 'home';
    setAmbient('');
    const saved = loadSaved();
    const months = window.Templates.SHORT_MONTHS;

    builderRoot.innerHTML = `
      <section class="screen">
        <div class="brand-pill">
          <span>🎂 Birthday Wish Craft</span>
          <span class="free-tag">3D Studio • Free</span>
        </div>

        <div class="sender-card sender-card--home">
          <div class="hero-sticker-stage">
            <div class="hero-sticker-glow"></div>
            <div class="hero-mini-sticker hero-mini-sticker--l">${window.Art.stickerImg('bunny', '3D Bunny')}</div>
            <div class="hero-main-sticker">${window.Art.stickerImg('cake-strawberry', '3D Birthday Cake')}</div>
            <div class="hero-mini-sticker hero-mini-sticker--r">${window.Art.stickerImg('kitty', '3D Kitty')}</div>
          </div>

          <h1 class="sender-heading">Whose birthday is it?</h1>
          <input
            type="text"
            id="inp-name"
            class="sender-input sender-input--center"
            placeholder="Enter name here"
            maxlength="28"
            value="${esc(state.name)}"
            autocomplete="off"
          />

          <h2 class="sender-heading sender-heading--sm">When is the special day? 📅</h2>
          <div class="date-row">
            <select id="inp-month" class="sender-select" aria-label="Birth month">
              ${months.map((m, i) => `<option value="${i + 1}" ${Number(state.month) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <select id="inp-day" class="sender-select" aria-label="Birth day">
              ${Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<option value="${d}" ${Number(state.day) === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>

          <button type="button" class="sender-next" id="btn-next">Next →</button>
        </div>

        ${saved && saved.name ? `
          <div class="saved-banner">
            <span>Resume draft for <strong>${esc(saved.name)}</strong>?</span>
            <button type="button" id="btn-resume">Resume</button>
          </div>` : ''}

        <div class="home-features">
          <span class="pill-chip">3D Stickers</span>
          <span class="pill-chip">Ultra-Short Links</span>
          <span class="pill-chip">Polaroid Photos</span>
          <span class="pill-chip">6 Interactive Games</span>
        </div>

        <footer class="home-foot">
          100% Free • Works on every phone • Zero sign-up 💖
        </footer>
      </section>`;

    const nameInp = document.getElementById('inp-name');
    const monthSel = document.getElementById('inp-month');
    const daySel = document.getElementById('inp-day');

    const goNext = () => {
      const n = nameInp.value.trim();
      if (!n) {
        nameInp.focus();
        nameInp.style.borderColor = '#e84393';
        toast('Please enter the birthday person’s name!');
        return;
      }
      state.name = n;
      state.month = Number(monthSel.value);
      state.day = Number(daySel.value);
      ensureMessage();
      saveState();
      renderCustomize();
    };

    document.getElementById('btn-next').addEventListener('click', goNext);
    nameInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') goNext(); });

    const resumeBtn = document.getElementById('btn-resume');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        state = { ...defaultState, ...saved };
        letterManuallyEdited = Boolean(saved.message);
        renderCustomize();
      });
    }
  }

  /* ---------- SCREEN 2: CUSTOMIZE ---------- */
  function renderCustomize() {
    screen = 'customize';
    setAmbient('');
    ensureMessage();

    const cakeMeta = window.Art.CAKES.find((c) => c.id === state.cake) || window.Art.CAKES[0];
    const friendMeta = window.Art.FRIENDS.find((f) => f.id === state.friend) || window.Art.FRIENDS[0];
    const trackMeta = window.Sound.TRACKS.find((t) => t.id === state.musicTrack) || window.Sound.TRACKS[0];

    builderRoot.innerHTML = `
      <section class="screen">
        <div class="top-nav">
          <button type="button" class="sender-back-btn" id="btn-back" aria-label="Back">←</button>
          <div class="top-nav-titles">
            <h1>Customize for ${esc(state.name)}</h1>
            <p>Tap change to pick 3D stickers, photos & music</p>
          </div>
        </div>

        <div class="sender-card customize-card">
          <!-- Cake -->
          <div class="customize-row">
            <div class="row-thumb">${window.Art.cakeMarkup(state.cake, false, 'sticker-img sticker-img--soft')}</div>
            <div class="row-info">
              <div class="row-title">3D Cake</div>
              <div class="row-value">${esc(cakeMeta.name)}</div>
            </div>
            <button type="button" class="change-pill" id="edit-cake">Change</button>
          </div>

          <!-- Bond -->
          <div class="customize-row">
            <div class="row-thumb">💖</div>
            <div class="row-info">
              <div class="row-title">Bond</div>
              <div class="row-value">${esc(state.bonds.join(', '))}</div>
            </div>
            <button type="button" class="change-pill" id="edit-bond">Change</button>
          </div>

          <!-- Friend Mascot -->
          <div class="customize-row">
            <div class="row-thumb">${window.Art.friendMarkup(state.friend, 'sticker-img sticker-img--soft')}</div>
            <div class="row-info">
              <div class="row-title">3D Cute Friend</div>
              <div class="row-value">${esc(friendMeta.name)}</div>
            </div>
            <button type="button" class="change-pill" id="edit-friend">Change</button>
          </div>

          <!-- Letter -->
          <div class="customize-row">
            <div class="row-thumb">💌</div>
            <div class="row-info">
              <div class="row-title">Letter</div>
              <div class="row-value">${esc(state.message.replace(/\n/g, ' ').slice(0, 44))}…</div>
            </div>
            <button type="button" class="change-pill" id="edit-msg">Change</button>
          </div>

          <!-- Photos (Gallery Upload + URL!) -->
          <div class="customize-row">
            <div class="row-thumb row-thumb--gold">📸</div>
            <div class="row-info">
              <div class="row-label-line">
                <span class="row-title">Their Photos (up to 5)</span>
                <span class="row-badge row-badge--free">Free</span>
              </div>
              <div class="row-value">${state.photos.length ? `${state.photos.length} / 5 added` : 'Pick from phone or paste photo link'}</div>
            </div>
            <label class="change-pill" style="cursor:pointer">
              + Phone
              <input type="file" id="inp-photos" accept="image/*" multiple class="sr-only" />
            </label>
          </div>
          <div class="row-extra">
            ${state.photos.length ? `<div class="photo-strip">
              ${state.photos.map((src, i) => `<div class="photo-chip"><img src="${esc(src)}" alt="" /><button type="button" data-del-photo="${i}" aria-label="Remove photo">✕</button></div>`).join('')}
            </div>` : ''}
            <div class="photo-url-row">
              <input type="url" class="sender-input" id="inp-photo-url" placeholder="Or paste image URL (travels in short link!)" />
              <button type="button" id="btn-add-photo-url">Add</button>
            </div>
            <p class="photo-hint">💡 Phone photos appear in your <strong>Offline HTML Card</strong>; pasted image URLs (like ImgBB/Imgur) also travel inside short links!</p>
          </div>

          <!-- Music -->
          <div class="customize-row">
            <div class="row-thumb">${customAudioName ? '🎧' : trackMeta.icon}</div>
            <div class="row-info">
              <div class="row-label-line">
                <span class="row-title">Music</span>
                <span class="row-badge row-badge--free">Free</span>
              </div>
              <div class="row-value">${esc(customAudioName || trackMeta.label)}</div>
            </div>
            <button type="button" class="change-pill" id="edit-music">Change</button>
          </div>

          <!-- Passcode -->
          <div class="customize-row">
            <div class="row-thumb">🔐</div>
            <div class="row-info">
              <div class="row-label-line">
                <span class="row-title">4-digit Passcode</span>
                <span class="row-badge">Optional</span>
              </div>
              <div class="row-value">${state.passcodeEnabled && state.passcode ? `Locked with ••••` : 'Keep it secret until unlocked'}</div>
            </div>
            <button type="button" class="toggle-switch" id="tog-pass" role="switch" aria-checked="${state.passcodeEnabled}"></button>
          </div>
          ${state.passcodeEnabled ? `<div class="row-extra">
            <input type="tel" inputmode="numeric" maxlength="4" class="sender-input" id="inp-pass" placeholder="Enter 4 digits (e.g. 1229)" value="${esc(state.passcode)}" />
          </div>` : ''}

          <!-- WhatsApp -->
          <div class="customize-row">
            <div class="row-thumb row-thumb--wa">💬</div>
            <div class="row-info">
              <div class="row-label-line">
                <span class="row-title">WhatsApp Number</span>
                <span class="row-badge">Optional</span>
              </div>
              <div class="row-value">${state.whatsappEnabled && state.whatsapp ? esc(state.whatsapp) : 'Pre-fill recipient for 1-tap share'}</div>
            </div>
            <button type="button" class="toggle-switch" id="tog-wa" role="switch" aria-checked="${state.whatsappEnabled}"></button>
          </div>
          ${state.whatsappEnabled ? `<div class="row-extra">
            <input type="tel" class="sender-input" id="inp-wa" placeholder="e.g. 919876543210 (with country code)" value="${esc(state.whatsapp)}" />
          </div>` : ''}

          <!-- Birthday Countdown Timer -->
          <div class="customize-row">
            <div class="row-thumb">⏳</div>
            <div class="row-info">
              <div class="row-label-line">
                <span class="row-title">Birthday Timer</span>
                <span class="row-badge">Optional</span>
              </div>
              <div class="row-value">${state.countdownEnabled ? 'Countdown active' : 'Countdown off'}</div>
            </div>
            <button type="button" class="toggle-switch" id="tog-cd" role="switch" aria-checked="${state.countdownEnabled}"></button>
          </div>
          ${state.countdownEnabled ? `<div class="row-extra">
            <input type="datetime-local" class="sender-input" id="inp-cd" value="${esc(state.countdownTarget)}" />
          </div>` : ''}
        </div>

        <div class="customize-bar">
          <div class="promo-banner">✨ 3D Stickers, Polaroid Photos & Ultra-Short Links — 100% Free!</div>
          <button type="button" class="sender-next" id="btn-see-preview">See 3D Preview ✨</button>
        </div>
      </section>`;

    document.getElementById('btn-back').addEventListener('click', renderHome);
    document.getElementById('btn-see-preview').addEventListener('click', () => {
      if (state.passcodeEnabled && !/^\d{4}$/.test(state.passcode)) {
        toast('Please enter a 4-digit passcode or turn it off');
        return;
      }
      saveState();
      renderPreview();
    });

    // Cake picker modal
    document.getElementById('edit-cake').addEventListener('click', () => {
      openModal(`
        <div class="modal-header"><h2>Choose a 3D cake 🍰</h2><button type="button" class="modal-close" data-close-modal>✕</button></div>
        <div class="option-grid-2">
          ${window.Art.CAKES.map((c) => `
            <button type="button" class="choice-card ${state.cake === c.id ? 'is-selected' : ''}" data-pick="${c.id}">
              <div class="sticker-box">${window.Art.cakeMarkup(c.id, false)}</div>
              <span>${c.name}</span>
            </button>`).join('')}
        </div>
        <button type="button" class="sender-next modal-done-btn" data-close-modal>Done</button>`,
      (sheet) => {
        sheet.querySelectorAll('[data-pick]').forEach((b) => {
          b.addEventListener('click', () => {
            state.cake = b.dataset.pick;
            sheet.querySelectorAll('[data-pick]').forEach((x) => x.classList.toggle('is-selected', x === b));
            saveState();
            renderCustomize();
          });
        });
      });
    });

    // Bond picker modal
    document.getElementById('edit-bond').addEventListener('click', () => {
      openModal(`
        <div class="modal-header"><h2>What describes your bond?</h2><button type="button" class="modal-close" data-close-modal>✕</button></div>
        <p class="sender-sub" style="margin:-6px 0 12px">Choose up to 3 • <strong id="bond-cnt">${state.bonds.length}/3</strong></p>
        <div class="bond-grid">
          ${window.Art.BONDS.map((b) => `
            <button type="button" class="bond-pill ${state.bonds.includes(b.id) ? 'is-selected' : ''}" data-b="${b.id}">${b.emoji} ${b.id}</button>`).join('')}
        </div>
        <button type="button" class="sender-next modal-done-btn" id="bond-done">Done</button>`,
      (sheet, close) => {
        sheet.querySelectorAll('[data-b]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = btn.dataset.b;
            if (state.bonds.includes(val)) {
              if (state.bonds.length === 1) return toast('Keep at least 1 trait!');
              state.bonds = state.bonds.filter((x) => x !== val);
            } else if (state.bonds.length < 3) {
              state.bonds.push(val);
            } else {
              return toast('You can pick up to 3 traits');
            }
            btn.classList.toggle('is-selected', state.bonds.includes(val));
            sheet.querySelector('#bond-cnt').textContent = `${state.bonds.length}/3`;
          });
        });
        sheet.querySelector('#bond-done').addEventListener('click', () => {
          ensureMessage();
          saveState();
          close();
          renderCustomize();
        });
      });
    });

    // Friend picker modal
    document.getElementById('edit-friend').addEventListener('click', () => {
      openModal(`
        <div class="modal-header"><h2>Pick a 3D cute friend 🧸</h2><button type="button" class="modal-close" data-close-modal>✕</button></div>
        <div class="option-grid-3">
          ${window.Art.FRIENDS.map((f) => `
            <button type="button" class="choice-card ${state.friend === f.id ? 'is-selected' : ''}" data-f="${f.id}">
              <div class="sticker-box">${window.Art.friendMarkup(f.id)}</div>
              <span>${f.name}</span>
            </button>`).join('')}
        </div>
        <button type="button" class="sender-next modal-done-btn" data-close-modal>Done</button>`,
      (sheet) => {
        sheet.querySelectorAll('[data-f]').forEach((b) => {
          b.addEventListener('click', () => {
            state.friend = b.dataset.f;
            sheet.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('is-selected', x === b));
            saveState();
            renderCustomize();
          });
        });
      });
    });

    // Letter editor modal
    document.getElementById('edit-msg').addEventListener('click', () => {
      openModal(`
        <div class="modal-header"><h2>Edit your letter 💌</h2><button type="button" class="modal-close" data-close-modal>✕</button></div>
        <textarea id="msg-ta" class="sender-textarea" rows="8" maxlength="800">${esc(state.message)}</textarea>
        <div class="char-counter">
          <button type="button" id="msg-reset" style="color:#c2407e;font-weight:700">Reset default (keeps link tiny!)</button>
          <span id="msg-cnt">${state.message.length} / 800</span>
        </div>
        <button type="button" class="sender-next modal-done-btn" id="msg-save">Done</button>`,
      (sheet, close) => {
        const ta = sheet.querySelector('#msg-ta');
        const cnt = sheet.querySelector('#msg-cnt');
        ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length} / 800`; });
        sheet.querySelector('#msg-reset').addEventListener('click', () => {
          letterManuallyEdited = false;
          ta.value = window.Share.defaultLetter(state.name, state.bonds);
          cnt.textContent = `${ta.value.length} / 800`;
        });
        sheet.querySelector('#msg-save').addEventListener('click', () => {
          state.message = ta.value.trim() || window.Share.defaultLetter(state.name, state.bonds);
          letterManuallyEdited = state.message !== window.Share.defaultLetter(state.name, state.bonds);
          saveState();
          close();
          renderCustomize();
        });
      });
    });

    // Music picker modal
    document.getElementById('edit-music').addEventListener('click', () => {
      openModal(`
        <div class="modal-header"><h2>Background Music 🎵</h2><button type="button" class="modal-close" data-close-modal>✕</button></div>
        <p class="sender-sub" style="margin:-4px 0 12px">Built-in melodies work 100% offline, or upload your own MP3!</p>
        ${window.Sound.TRACKS.map((t) => `
          <button type="button" class="music-option ${state.musicTrack === t.id && !customAudioName ? 'is-selected' : ''}" data-tr="${t.id}">
            <span>${t.icon} ${t.label}</span>
            <span>${state.musicTrack === t.id && !customAudioName ? '✓' : 'Play'}</span>
          </button>`).join('')}
        <label class="music-option ${customAudioName ? 'is-selected' : ''}" style="cursor:pointer;margin-top:8px">
          <span>🎧 ${customAudioName ? esc(customAudioName) : 'Upload custom MP3 / audio'}</span>
          <span style="color:#c2407e">Choose</span>
          <input type="file" accept="audio/*" id="inp-audio" class="sr-only" />
        </label>
        <button type="button" class="sender-next modal-done-btn mt-12" id="mus-done">Done</button>`,
      (sheet, close) => {
        sheet.querySelectorAll('[data-tr]').forEach((b) => {
          b.addEventListener('click', () => {
            customAudioDataUrl = null;
            customAudioName = '';
            window.Sound.setCustomAudio(null);
            state.musicTrack = b.dataset.tr;
            window.Sound.startMusic(state.musicTrack);
            sheet.querySelectorAll('[data-tr]').forEach((x) => x.classList.toggle('is-selected', x === b));
          });
        });
        sheet.querySelector('#inp-audio').addEventListener('change', (e) => {
          const f = e.target.files[0];
          if (!f) return;
          if (f.size > 3.5 * 1024 * 1024) return toast('Pick an audio file under 3.5 MB');
          const reader = new FileReader();
          reader.onload = () => {
            customAudioDataUrl = reader.result;
            customAudioName = f.name;
            state.musicTrack = 'custom';
            window.Sound.setCustomAudio(customAudioDataUrl);
            toast(`Loaded ${f.name}`);
            close();
            renderCustomize();
          };
          reader.readAsDataURL(f);
        });
        sheet.querySelector('#mus-done').addEventListener('click', () => {
          window.Sound.stopMusic();
          saveState();
          close();
          renderCustomize();
        });
      });
    });

    // Photos upload from phone gallery
    document.getElementById('inp-photos').addEventListener('change', async (e) => {
      const files = [...e.target.files];
      const remaining = 5 - state.photos.length;
      if (remaining <= 0) return toast('Maximum 5 photos already added!');
      const picked = files.slice(0, remaining);
      for (const f of picked) {
        try {
          const compressed = await compressImage(f, 640, 0.8);
          state.photos.push(compressed);
        } catch {}
      }
      saveState();
      renderCustomize();
      toast(`Added ${picked.length} photo${picked.length > 1 ? 's' : ''}!`);
    });

    // Add photo by URL (travels in short links too!)
    document.getElementById('btn-add-photo-url').addEventListener('click', () => {
      const inp = document.getElementById('inp-photo-url');
      const u = inp.value.trim();
      if (!/^https?:\/\/.+/i.test(u)) return toast('Enter a valid image URL starting with https://');
      if (state.photos.length >= 5) return toast('Maximum 5 photos already added!');
      state.photos.push(u);
      saveState();
      renderCustomize();
      toast('Photo URL added! It will even work in share links ✨');
    });

    builderRoot.querySelectorAll('[data-del-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.photos.splice(Number(btn.dataset.delPhoto), 1);
        saveState();
        renderCustomize();
      });
    });

    // Toggles
    document.getElementById('tog-pass').addEventListener('click', () => {
      state.passcodeEnabled = !state.passcodeEnabled;
      saveState();
      renderCustomize();
    });
    const passInp = document.getElementById('inp-pass');
    if (passInp) passInp.addEventListener('input', () => { state.passcode = passInp.value.replace(/\D/g, '').slice(0, 4); passInp.value = state.passcode; saveState(); });

    document.getElementById('tog-wa').addEventListener('click', () => {
      state.whatsappEnabled = !state.whatsappEnabled;
      saveState();
      renderCustomize();
    });
    const waInp = document.getElementById('inp-wa');
    if (waInp) waInp.addEventListener('input', () => { state.whatsapp = waInp.value; saveState(); });

    document.getElementById('tog-cd').addEventListener('click', () => {
      state.countdownEnabled = !state.countdownEnabled;
      if (state.countdownEnabled && !state.countdownTarget) {
        const y = new Date().getFullYear();
        let target = new Date(y, state.month - 1, state.day, 0, 0);
        if (target.getTime() <= Date.now()) target = new Date(y + 1, state.month - 1, state.day, 0, 0);
        state.countdownTarget = new Date(target.getTime() - target.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      }
      saveState();
      renderCustomize();
    });
    const cdInp = document.getElementById('inp-cd');
    if (cdInp) cdInp.addEventListener('change', () => { state.countdownTarget = cdInp.value; saveState(); });
  }

  function compressImage(file, maxSide = 640, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * scale);
          cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- SCREEN 3: PREVIEW & ULTRA-SHORT SHARE ---------- */
  function mountMiniPreview() {
    const inner = document.getElementById('phone-inner');
    if (!inner) return;
    if (miniCleanup) { miniCleanup(); miniCleanup = null; }
    miniCleanup = window.Templates.mount(inner, state, {
      templateId: state.template,
      mini: true,
      enforceGates: false,
    });
  }

  function renderPreview() {
    screen = 'preview';
    setAmbient(state.template);
    const list = window.Templates.LIST;

    builderRoot.innerHTML = `
      <section class="screen screen--preview">
        <div class="top-nav">
          <button type="button" class="sender-back-btn" id="btn-back" aria-label="Back">←</button>
          <div class="top-nav-titles">
            <h1>3D Preview & Share</h1>
            <p>Tap inside the phone to try every animation!</p>
          </div>
        </div>

        <div class="style-tabs" id="style-tabs">
          ${list.map((t) => `<button type="button" class="style-tab ${state.template === t.id ? 'is-active' : ''}" data-tpl="${t.id}">${t.short}</button>`).join('')}
        </div>

        <div class="preview-stage-wrap">
          <button type="button" class="carousel-arrow" id="prev-tpl" aria-label="Previous style">‹</button>
          <div class="phone-frame">
            <div class="phone-overlay-controls">
              <button type="button" class="overlay-icon-btn" id="mini-mute" aria-label="Toggle music">${window.Sound.isMuted() ? '🔇' : '🔊'}</button>
              <button type="button" class="overlay-icon-btn" id="mini-full" aria-label="Fullscreen">⤢</button>
            </div>
            <div class="phone-overlay-controls phone-overlay-controls--bl">
              <button type="button" class="overlay-icon-btn" id="mini-restart" aria-label="Replay">↻</button>
            </div>
            <div class="phone-frame-inner" id="phone-inner"></div>
          </div>
          <button type="button" class="carousel-arrow" id="next-tpl" aria-label="Next style">›</button>
        </div>
        <p class="preview-hint">Try popping balloons, opening the 3D envelope, or slashing fruit ✨</p>

        <div class="value-props">
          <div class="value-prop"><strong>⚡</strong>Short Links<br/>Tiny & clean</div>
          <div class="value-prop"><strong>📱</strong>QR Code<br/>Scan anywhere</div>
          <div class="value-prop"><strong>📸</strong>Offline Card<br/>With your photos</div>
        </div>

        <div class="preview-actions">
          <button type="button" class="sender-next" id="btn-open-full">Open Fullscreen 3D Card 🎉</button>
          <div class="action-grid">
            <button type="button" class="btn-secondary btn-whatsapp" id="btn-wa-share">💬 WhatsApp</button>
            <button type="button" class="btn-secondary btn-teal" id="btn-share-link">🔗 Short Link & QR</button>
          </div>
          <button type="button" class="btn-secondary" id="btn-download-html">⬇ Download Offline HTML Card (Includes Phone Photos!)</button>
          <div class="free-banner">🎁 100% Free forever — 3D stickers, short links & offline cards!</div>
        </div>
      </section>`;

    document.getElementById('btn-back').addEventListener('click', () => {
      if (miniCleanup) { miniCleanup(); miniCleanup = null; }
      renderCustomize();
    });

    const selectTemplate = (id) => {
      state.template = id;
      saveState();
      setAmbient(id);
      builderRoot.querySelectorAll('.style-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.tpl === id));
      mountMiniPreview();
    };

    builderRoot.querySelectorAll('.style-tab').forEach((b) => b.addEventListener('click', () => selectTemplate(b.dataset.tpl)));
    const shift = (dir) => {
      const idx = list.findIndex((t) => t.id === state.template);
      selectTemplate(list[(idx + dir + list.length) % list.length].id);
    };
    document.getElementById('prev-tpl').addEventListener('click', () => shift(-1));
    document.getElementById('next-tpl').addEventListener('click', () => shift(1));

    document.getElementById('mini-mute').addEventListener('click', (e) => {
      e.currentTarget.textContent = window.Sound.toggleMute() ? '🔇' : '🔊';
    });
    document.getElementById('mini-restart').addEventListener('click', mountMiniPreview);
    document.getElementById('mini-full').addEventListener('click', () => {
      if (miniCleanup) { miniCleanup(); miniCleanup = null; }
      openPlayer(state, state.template, true);
    });
    document.getElementById('btn-open-full').addEventListener('click', () => {
      if (miniCleanup) { miniCleanup(); miniCleanup = null; }
      openPlayer(state, state.template, true);
    });

    document.getElementById('btn-wa-share').addEventListener('click', async () => {
      const link = await window.Share.buildShareURLAsync(state);
      window.open(window.Share.whatsappURL(state, link), '_blank', 'noopener');
    });

    document.getElementById('btn-share-link').addEventListener('click', openShareModal);

    document.getElementById('btn-download-html').addEventListener('click', async () => {
      try {
        const fname = await window.Share.exportStandaloneCard(state, customAudioDataUrl);
        toast(`Saved ${fname}! Send it on WhatsApp with all photos & 3D stickers 🎉`);
      } catch (err) {
        toast(err.message || 'Could not export card');
      }
    });

    mountMiniPreview();
  }

  async function openShareModal() {
    let activeLink = await window.Share.buildShareURLAsync(state);
    const isLocalFile = window.location.protocol === 'file:';
    const hasLocalPhotos = state.photos.some((p) => p.startsWith('data:')) || Boolean(customAudioDataUrl);

    openModal(`
      <div class="modal-header"><h2>Share ${esc(state.name)}'s Card 🎁</h2><button type="button" class="modal-close" data-close-modal>✕</button></div>
      <div class="text-center">
        <span class="share-stat" id="link-len-badge">⚡ Compact Link (${activeLink.length} chars)</span>
      </div>
      <div class="qr-wrap">
        ${isLocalFile
          ? `<div style="font-size:13px;color:#5d4d73;text-align:center;padding:8px 4px">📱 Opened locally from a file.<br/><br/>Use your live GitHub Pages URL or tap <strong>Download Offline HTML Card</strong> to send on WhatsApp!</div>`
          : `<img id="qr-img" src="${window.Share.qrImageURL(activeLink)}" alt="QR code" /><span style="font-size:12px;color:#5d4d73">Scan with any phone camera!</span>`}
      </div>
      <div class="share-box">
        <input type="text" class="share-link-input" id="share-url-inp" readonly value="${esc(activeLink)}" />
      </div>
      ${!isLocalFile ? `<button type="button" class="shorten-btn" id="btn-isgd">✨ Make Ultra-Short Link (~22 chars via is.gd)</button>` : ''}
      <div class="option-grid-2" style="margin-bottom:8px">
        <button type="button" class="sender-next" id="copy-link-btn" style="min-height:46px;font-size:14px">Copy Link</button>
        <a id="wa-modal-link" href="${window.Share.whatsappURL(state, activeLink)}" target="_blank" rel="noopener" class="btn-secondary btn-whatsapp" style="text-decoration:none;border-radius:16px">WhatsApp</a>
      </div>
      ${hasLocalPhotos ? `<p class="share-note">📸 Note: Photos picked from your phone gallery are inside the <strong>Offline HTML Card</strong> download (pasted image URLs travel inside the short link!).</p>` : ''}
    `, (sheet) => {
      const inp = sheet.querySelector('#share-url-inp');
      const waLink = sheet.querySelector('#wa-modal-link');
      const qrImg = sheet.querySelector('#qr-img');
      const badge = sheet.querySelector('#link-len-badge');
      const shortBtn = sheet.querySelector('#btn-isgd');

      if (shortBtn) {
        shortBtn.addEventListener('click', async () => {
          shortBtn.disabled = true;
          shortBtn.textContent = 'Shortening...';
          try {
            const tiny = await window.Share.shortenWithIsGd(activeLink);
            activeLink = tiny;
            inp.value = tiny;
            waLink.href = window.Share.whatsappURL(state, tiny);
            if (qrImg) qrImg.src = window.Share.qrImageURL(tiny);
            badge.textContent = `🚀 Ultra-Short Link (${tiny.length} chars)`;
            shortBtn.textContent = '✓ Shortened!';
            toast('Ultra-short link ready! 🎉');
          } catch (err) {
            shortBtn.disabled = false;
            shortBtn.textContent = '✨ Make Ultra-Short Link (~22 chars via is.gd)';
            toast(err.message);
          }
        });
      }

      sheet.querySelector('#copy-link-btn').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(activeLink);
          toast('Link copied! Paste in WhatsApp or SMS 💖');
        } catch {
          inp.select();
          document.execCommand('copy');
          toast('Link copied!');
        }
      });
    });
  }

  /* ---------- BOOT ---------- */
  async function boot() {
    if (window.__GIFT_DATA__) {
      const g = window.__GIFT_DATA__;
      if (g.customAudio) window.Sound.setCustomAudio(g.customAudio);
      document.title = `Happy Birthday ${g.name || 'Friend'}! 🎂`;
      builderRoot.style.display = 'none';
      const closeBtn = document.getElementById('player-close-btn');
      closeBtn.hidden = true;
      openPlayer(g, g.template || 'cute', false);
      return;
    }

    const hash = window.location.hash || '';
    if (hash.startsWith('#s=') || hash.startsWith('#z=') || hash.startsWith('#b=')) {
      const decoded = await window.Share.decodeHashAsync(hash);
      if (decoded) {
        document.title = `Happy Birthday ${decoded.name}! 🎂`;
        openPlayer(decoded, decoded.template || 'cute', false);
        document.getElementById('player-close-btn').onclick = () => {
          if (playerCleanup) { playerCleanup(); playerCleanup = null; }
          window.Sound.stopMusic();
          playerRoot.hidden = true;
          document.body.style.overflow = '';
          history.replaceState(null, '', window.location.pathname + window.location.search);
          renderHome();
        };
        return;
      }
    }

    renderHome();
  }

  boot();
})();
