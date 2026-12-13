// Pip's Playland: hub, navigation, rewards
{
  const $ = (id) => document.getElementById(id);
  const hub = $('hub'), gameEl = $('game'), stage = $('stage');
  let current = null; // { game, level, inst }
  let thumbs = [];
  let thumbRaf = 0;

  const HELLOS = ['Hi! Pick a game!', "Let's play!", 'Tap a game to start!', 'Ready? Pick one!'];

  // ---------- hub ----------
  function renderHub() {
    $('star-count').textContent = PP.totalStars();
    const cards = $('cards');
    cards.innerHTML = '';
    thumbs = [];
    for (const g of PP.games) {
      const b = document.createElement('button');
      b.className = 'gcard';
      b.style.setProperty('--c1', g.colors[0]);
      b.style.setProperty('--c3', g.colors[1]);
      b.setAttribute('aria-label', 'Play ' + g.title);
      const cv = document.createElement('canvas');
      const label = document.createElement('div');
      label.className = 'label';
      const t = document.createElement('b'); t.textContent = g.title;
      const s = document.createElement('span'); s.textContent = g.sub;
      label.append(t, s);
      const lvl = document.createElement('div');
      lvl.className = 'lvl';
      lvl.textContent = 'Level ' + (PP.levelReached(g.id) + 1);
      const play = document.createElement('div');
      play.className = 'play'; play.textContent = '▶';
      b.append(cv, label, lvl, play);
      b.addEventListener('click', () => { PP.sfx.tap(); startGame(g, PP.levelReached(g.id)); });
      cards.appendChild(b);
      thumbs.push({ g, cv });
    }
    $('pip-says').textContent = PP.pick(HELLOS);
    if (!thumbRaf) thumbRaf = requestAnimationFrame(drawThumbs);
  }

  function drawThumbs(ts) {
    thumbRaf = 0;
    if (hub.hidden) return;
    for (const { g, cv } of thumbs) {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (!W || !H) continue;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      try { g.drawThumb(ctx, r.width, r.height, ts / 1000); } catch (e) { console.error(e); }
    }
    thumbRaf = requestAnimationFrame(drawThumbs);
  }

  // ---------- game lifecycle ----------
  function startGame(g, level) {
    PP.audioUnlock();
    stopGame();
    $('win').hidden = true;
    hub.hidden = true;
    gameEl.hidden = false;
    stage.innerHTML = '';
    $('hud-mid').innerHTML = '';
    if (!history.state || !history.state.inGame) history.pushState({ inGame: true }, '');
    const api = {
      level,
      mission: setMission,
      win: (stars, msg) => onWin(g, level, stars, msg),
    };
    current = { g, level, inst: g.start(stage, api) };
  }

  function stopGame() {
    if (current && current.inst && current.inst.stop) {
      try { current.inst.stop(); } catch (e) { console.error(e); }
    }
    current = null;
    PP.hush();
  }

  function goHome() {
    stopGame();
    $('win').hidden = true;
    gameEl.hidden = true;
    hub.hidden = false;
    renderHub();
    if (history.state && history.state.inGame) history.back();
  }

  window.addEventListener('popstate', () => {
    if (!gameEl.hidden) { stopGame(); $('win').hidden = true; gameEl.hidden = true; hub.hidden = false; renderHub(); }
  });

  // Mission bar: { emoji, text, count }
  function setMission(m) {
    const mid = $('hud-mid');
    mid.innerHTML = '';
    if (!m) return;
    const box = document.createElement('div');
    box.className = 'mission';
    if (m.emoji) { const e = document.createElement('span'); e.className = 'em'; e.textContent = m.emoji; box.appendChild(e); }
    if (m.text) { const t = document.createElement('span'); t.textContent = m.text; box.appendChild(t); }
    if (m.count != null) { const c = document.createElement('span'); c.className = 'count'; c.textContent = m.count; box.appendChild(c); }
    mid.appendChild(box);
  }

  const CHEERS = ['Hooray!', 'Amazing!', 'You did it!', 'Super star!', 'Wow!', 'Fantastic!'];
  function onWin(g, level, stars, msg) {
    if (!current || current.g !== g) return;
    const stickersBefore = Math.floor(PP.totalStars() / 5);
    PP.setStars(g.id, level, stars);
    const stickersAfter = Math.floor(PP.totalStars() / 5);
    const cheer = PP.pick(CHEERS);
    $('win-title').textContent = cheer;
    $('win-text').textContent = msg || '';
    const ws = $('win-stars');
    ws.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('i');
      s.textContent = '★';
      if (i < stars) s.className = 'on';
      ws.appendChild(s);
    }
    setTimeout(() => {
      if (!current || current.g !== g) return;
      $('win').hidden = false;
      PP.sfx.fanfare();
      PP.confetti();
      let line = `${cheer} ${msg || ''}`;
      if (stickersAfter > stickersBefore) {
        line += ' You got a new sticker!';
        setTimeout(() => PP.toast('New sticker! ' + PP.STICKERS[(stickersAfter - 1) % PP.STICKERS.length], 2600), 900);
      }
      PP.say(line);
    }, 700);
    $('next-btn').onclick = () => { PP.sfx.tap(); startGame(g, level + 1); };
    $('again-btn').onclick = () => { PP.sfx.tap(); startGame(g, level); };
    $('win-home-btn').onclick = () => { PP.sfx.tap(); goHome(); };
  }

  // ---------- sticker book ----------
  function openBook() {
    PP.sfx.tap();
    const got = Math.floor(PP.totalStars() / 5);
    const box = $('stickers');
    box.innerHTML = '';
    PP.STICKERS.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'stk ' + (i < got ? 'got' : 'locked');
      d.textContent = i < got ? s : '?';
      d.style.animationDelay = (i * 0.3) + 's';
      box.appendChild(d);
    });
    const toNext = 5 - (PP.totalStars() % 5);
    $('book-text').textContent = `You have ${got} sticker${got === 1 ? '' : 's'}. ${toNext} more ★ for the next one!`;
    $('book').hidden = false;
    PP.say(got ? `You have ${got} sticker${got === 1 ? '' : 's'}! Get ${toNext} more stars for a new one!` : `Win ${toNext} stars to get your first sticker!`);
  }

  // ---------- wiring ----------
  $('book-btn').onclick = openBook;
  $('stars-pill').onclick = openBook;
  $('book-close').onclick = () => { PP.sfx.tap(); $('book').hidden = true; PP.hush(); };
  $('home-btn').onclick = () => { PP.sfx.tap(); goHome(); };
  $('say-btn').onclick = () => {
    PP.sfx.tap();
    if (current && current.inst && current.inst.repeat) current.inst.repeat();
    else PP.say(PP.lastSaid());
  };
  $('settings-btn').onclick = () => {
    PP.sfx.tap();
    $('opt-sound').checked = PP.data.opts.sound;
    $('opt-voice').checked = PP.data.opts.voice;
    $('settings').hidden = false;
  };
  $('opt-sound').onchange = (e) => { PP.data.opts.sound = e.target.checked; PP.save(); };
  $('opt-voice').onchange = (e) => { PP.data.opts.voice = e.target.checked; PP.save(); if (!e.target.checked) PP.hush(); };
  $('settings-close').onclick = () => { PP.sfx.tap(); $('settings').hidden = true; renderHub(); };
  $('reset-btn').onclick = (e) => {
    const b = e.currentTarget;
    if (b.dataset.sure) {
      PP.data.stars = {}; PP.save(); b.textContent = 'Progress cleared'; delete b.dataset.sure; renderHub();
    } else { b.dataset.sure = '1'; b.textContent = 'Tap again to clear all stars'; }
  };
  document.addEventListener('pointerdown', () => PP.audioUnlock(), { once: true });

  renderHub();

  // Offline + install support (ignored where service workers are not allowed)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  }

  window.PPApp = { startGame, goHome, current: () => current }; // handy for testing
}
