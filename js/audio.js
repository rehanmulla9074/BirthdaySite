/* =====================================================================
   Zero-Dependency Web Audio Music Box & SFX Synthesizer
   Plays sweet Happy Birthday, Starry Night Piano, or Retro 8-Bit theme
   + custom user-uploaded audio file support
   ===================================================================== */

window.Sound = (() => {
  let ctx = null;
  let muted = false;
  let playing = false;
  let loopTimer = null;
  let currentTrack = 'musicbox';
  let customAudio = null;

  const TRACKS = [
    { id: 'musicbox', label: 'Happy Birthday Music Box', icon: '🎶' },
    { id: 'lullaby', label: 'Starry Night Piano', icon: '🌙' },
    { id: 'arcade', label: 'Retro 8-Bit Birthday', icon: '🕹️' },
  ];

  const HB_NOTES = [
    [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
    [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
    [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 1.5],
    [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 2.5],
  ];

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, startOffset, duration, type = 'sine', gainVal = 0.08) {
    const c = ensureCtx();
    if (!c || muted) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function scheduleTrack() {
    if (!playing || muted) return;
    if (currentTrack === 'custom' && customAudio) {
      customAudio.muted = muted;
      customAudio.play().catch(() => {});
      return;
    }

    const bpm = currentTrack === 'arcade' ? 142 : currentTrack === 'lullaby' ? 88 : 114;
    const beatSec = 60 / bpm;
    let t = 0.05;
    const wave = currentTrack === 'arcade' ? 'square' : 'triangle';
    const vol = currentTrack === 'arcade' ? 0.032 : 0.075;
    const shift = currentTrack === 'lullaby' ? -12 : 0;

    HB_NOTES.forEach(([midi, beats]) => {
      const dur = beats * beatSec;
      playTone(midiToFreq(midi + shift), t, Math.max(dur * 0.92, 0.14), wave, vol);
      if (currentTrack === 'musicbox') {
        playTone(midiToFreq(midi + 12), t, dur * 0.65, 'sine', 0.025);
      } else if (currentTrack === 'lullaby') {
        playTone(midiToFreq(midi - 24), t, dur * 1.1, 'sine', 0.03);
      }
      t += dur;
    });

    clearTimeout(loopTimer);
    loopTimer = setTimeout(scheduleTrack, (t + 0.6) * 1000);
  }

  function startMusic(trackId) {
    if (trackId) currentTrack = trackId;
    ensureCtx();
    playing = true;
    clearTimeout(loopTimer);
    if (customAudio && currentTrack !== 'custom') customAudio.pause();
    if (!muted) scheduleTrack();
  }

  function stopMusic() {
    playing = false;
    clearTimeout(loopTimer);
    if (customAudio) customAudio.pause();
  }

  function toggleMute() {
    muted = !muted;
    if (muted) {
      clearTimeout(loopTimer);
      if (customAudio) customAudio.pause();
    } else if (playing) {
      scheduleTrack();
    }
    return muted;
  }

  function isMuted() { return muted; }

  function setTrack(trackId) {
    currentTrack = trackId;
    if (playing) startMusic(trackId);
  }

  function setCustomAudio(dataUrl) {
    if (!dataUrl) {
      customAudio = null;
      if (currentTrack === 'custom') currentTrack = 'musicbox';
      return;
    }
    customAudio = new Audio(dataUrl);
    customAudio.loop = true;
    currentTrack = 'custom';
  }

  function pop() {
    playTone(540, 0, 0.06, 'sine', 0.1);
    playTone(860, 0.03, 0.08, 'triangle', 0.07);
  }

  function sparkle() {
    [784, 988, 1175, 1568].forEach((f, i) => playTone(f, i * 0.055, 0.28, 'sine', 0.06));
  }

  function slash() {
    playTone(920, 0, 0.05, 'sawtooth', 0.05);
    playTone(420, 0.03, 0.09, 'sawtooth', 0.04);
  }

  function blow() {
    const c = ensureCtx();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * 0.45);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    const gain = c.createGain();
    gain.gain.value = 0.14;
    src.connect(filter).connect(gain).connect(c.destination);
    src.start();
  }

  function celebrate() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => playTone(f, i * 0.09, 0.35, 'triangle', 0.07));
  }

  return {
    TRACKS, startMusic, stopMusic, toggleMute, isMuted,
    setTrack, setCustomAudio, pop, sparkle, slash, blow, celebrate,
  };
})();
