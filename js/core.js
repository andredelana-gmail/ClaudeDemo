// Pip's Playland: shared helpers (sound, voice, storage, confetti, math)
window.PP = (() => {
  const games = [];

  // ---------- storage ----------
  const KEY = 'pip-playland-v1';
  let data = { stars: {}, opts: { sound: true, voice: true }, seen: {} };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) data = Object.assign(data, JSON.parse(raw));
  } catch (e) { /* storage unavailable: play without saving */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function bestStars(gameId, level) { return (data.stars[gameId] || {})[level] || 0; }
  function setStars(gameId, level, n) {
    const g = data.stars[gameId] || (data.stars[gameId] = {});
    const before = totalStars();
    if (n > (g[level] || 0)) g[level] = n;
    save();
    return totalStars() - before; // newly earned
  }
  function totalStars() {
    let t = 0;
    for (const g of Object.values(data.stars)) for (const n of Object.values(g)) t += n;
    return t;
  }
  function levelReached(gameId) {
    const g = data.stars[gameId] || {};
    let l = 0;
    while (g[l]) l++;
    return l; // first level not finished yet
  }

  // ---------- sound (synthesised, no files) ----------
  let ac = null;
  function ctx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  function tone(freq, dur, type = 'sine', vol = 0.18, when = 0, slide = 0) {
    if (!data.opts.sound) return;
    const a = ctx(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    tap() { tone(660, 0.08, 'triangle', 0.15); },
    pop() { tone(500, 0.12, 'sine', 0.22, 0, 500); },
    good() { tone(660, 0.1, 'triangle', 0.18); tone(880, 0.12, 'triangle', 0.18, 0.08); tone(1320, 0.16, 'triangle', 0.15, 0.16); },
    chomp() { tone(220, 0.09, 'square', 0.08, 0, -120); tone(330, 0.12, 'sine', 0.2, 0.06, 300); },
    nope() { tone(300, 0.16, 'sawtooth', 0.07, 0, -140); tone(220, 0.2, 'sawtooth', 0.07, 0.12, -100); },
    whoosh() { tone(900, 0.25, 'sine', 0.08, 0, -700); },
    up(n = 0) { tone(440 * Math.pow(2, Math.min(n, 14) / 12), 0.1, 'triangle', 0.14); },
    down() { tone(400, 0.18, 'triangle', 0.12, 0, -200); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.5 : 0.16, 'triangle', 0.18, i * 0.14)); },
  };

  // ---------- voice ----------
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
    voice = vs.find((v) => /samantha|karen|google us english|female|zira|jenny|aria/i.test(v.name)) || vs[0] || null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  let lastSaid = '';
  function say(text, opts = {}) {
    if (!text) return;
    lastSaid = text;
    if (!data.opts.voice || !('speechSynthesis' in window)) return;
    try {
      if (!opts.queue) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = opts.rate || 0.95;
      u.pitch = 1.25;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function hush() { try { speechSynthesis.cancel(); } catch (e) {} }

  // ---------- confetti ----------
  const cv = document.getElementById('confetti');
  const cx = cv.getContext('2d');
  let bits = [], confRaf = 0;
  function confetti(n = 120) {
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#ff5d8f', '#ffd23f', '#2bb673', '#4aa3ff', '#a66cff', '#ff8a3d'];
    for (let i = 0; i < n; i++) {
      bits.push({
        x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.45,
        vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 6,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        s: 6 + Math.random() * 8, c: cols[i % cols.length], life: 0,
      });
    }
    if (!confRaf) confRaf = requestAnimationFrame(confTick);
  }
  function confTick() {
    cx.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter((b) => b.y < cv.height + 30 && b.life < 400);
    for (const b of bits) {
      b.vy += 0.45; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life++;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r);
      cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      cx.restore();
    }
    confRaf = bits.length ? requestAnimationFrame(confTick) : 0;
    if (!confRaf) cx.clearRect(0, 0, cv.width, cv.height);
  }

  // ---------- toast ----------
  let toastT = 0;
  function toast(text, ms = 1600) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, ms);
  }

  // ---------- canvas helper: fills its parent, handles DPR ----------
  function fitCanvas(parent) {
    const c = document.createElement('canvas');
    parent.appendChild(c);
    const g = c.getContext('2d');
    const view = { c, g, w: 0, h: 0, dpr: 1 };
    function resize() {
      const r = parent.getBoundingClientRect();
      view.dpr = Math.min(window.devicePixelRatio || 1, 2);
      view.w = Math.max(1, r.width); view.h = Math.max(1, r.height);
      c.width = Math.round(view.w * view.dpr); c.height = Math.round(view.h * view.dpr);
      g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      if (view.onResize) view.onResize();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();
    view.destroy = () => { ro.disconnect(); c.remove(); };
    return view;
  }

  // ---------- small utils ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  // Emoji as cached bitmaps (fast to draw many times).
  const emojiCache = new Map();
  function emoji(ch, size) {
    const s = Math.max(8, Math.round(size));
    const key = ch + '|' + s;
    let c = emojiCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = Math.ceil(s * 1.3);
      const g = c.getContext('2d');
      g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ch, c.width / 2, c.height / 2 + s * 0.06);
      emojiCache.set(key, c);
    }
    return c;
  }
  function drawEmoji(g, ch, x, y, size) {
    const c = emoji(ch, size * 1.4 > 160 ? size : size * 1.4); // render a bit larger for crisp DPR
    g.drawImage(c, x - size * 0.65, y - size * 0.65, size * 1.3, size * 1.3);
  }

  const STICKERS = ['🦄', '🦖', '🚀', '🐙', '🌈', '🦁', '🍦', '🐢', '🏰', '🐬', '🦋', '🚂', '🐼', '🌻', '🛸', '🐯', '🍩', '🦒', '⚽', '🐧', '🎸', '🦕', '🐳', '🌋', '🧁', '🦊', '🏎️', '🦜', '🪐', '👑'];

  return {
    games, data, save, bestStars, setStars, totalStars, levelReached,
    sfx, say, hush, lastSaid: () => lastSaid, confetti, toast, fitCanvas,
    rand, randi, pick, shuffle, clamp, roundRect, drawEmoji, STICKERS,
    audioUnlock: ctx,
  };
})();
