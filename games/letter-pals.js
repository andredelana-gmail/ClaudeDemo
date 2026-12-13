// Letter Pals: tap tiles into the tray; three that belong together pop.
(() => {
  const WORDS = {
    A: ['🍎', 'apple'], B: ['🐻', 'bear'], C: ['🐱', 'cat'], D: ['🐶', 'dog'], E: ['🥚', 'egg'],
    F: ['🐸', 'frog'], G: ['🍇', 'grapes'], H: ['🏠', 'house'], I: ['🍦', 'ice cream'], J: ['🧃', 'juice'],
    K: ['🪁', 'kite'], L: ['🦁', 'lion'], M: ['🌙', 'moon'], N: ['👃', 'nose'], O: ['🐙', 'octopus'],
    P: ['🐷', 'pig'], Q: ['👑', 'queen'], R: ['🌈', 'rainbow'], S: ['☀️', 'sun'], T: ['🐯', 'tiger'],
    U: ['☂️', 'umbrella'], V: ['🎻', 'violin'], W: ['🐳', 'whale'], X: ['🦊', 'fox'], Y: ['🪀', 'yo-yo'], Z: ['🦓', 'zebra'],
  };
  // X is tricky at the start of words, so "fox" ends with X: kept out of the first-sound levels
  const EASY = 'ABCDFGHLMPSTW'.split('');
  const ALL = 'ABCDEFGHIJKLMNOPRSTUVWYZ'.split('');

  function levelSpec(level) {
    const specs = [
      { groups: 4, mode: 'pic', layers: 2 },  // three identical pictures
      { groups: 5, mode: 'up', layers: 2 },   // three identical big letters
      { groups: 4, mode: 'mix', layers: 2 },  // A + a + apple
      { groups: 5, mode: 'mix', layers: 3 },
      { groups: 6, mode: 'mix', layers: 3 },
    ];
    return specs[Math.min(level, specs.length - 1)];
  }

  const TRAY = 7;

  function start(stage, api) {
    const spec = levelSpec(api.level);
    const root = document.createElement('div');
    root.className = 'lp';
    const board = document.createElement('div'); board.className = 'lp-board';
    const tray = document.createElement('div'); tray.className = 'lp-tray';
    const undoBtn = document.createElement('button'); undoBtn.className = 'round'; undoBtn.textContent = '↶'; undoBtn.setAttribute('aria-label', 'Undo');
    const hintBtn = document.createElement('button'); hintBtn.className = 'round'; hintBtn.textContent = '💡'; hintBtn.setAttribute('aria-label', 'Hint');
    const bottom = document.createElement('div'); bottom.className = 'lp-bottom';
    bottom.append(undoBtn, tray, hintBtn);
    root.append(board, bottom);
    stage.appendChild(root);

    // ----- build tiles -----
    // 1. lay out blank tiles (random half-grid spots, stacked mahjong-style)
    // 2. find a valid removal order (always take a free tile)
    // 3. give letters along that order in small batches, so every level is solvable
    const pool = PP.shuffle(api.level >= 4 ? ALL : EASY).slice(0, spec.groups);
    // portrait screens get a tall grid so tiles stay big
    const tall = stage.clientHeight > stage.clientWidth * 1.2;
    const COLS = tall ? 4 : 5, ROWS = tall ? 5 : 4;
    const N = spec.groups * 3;
    let tiles = [];
    for (let i = 0; i < N; i++) {
      let pos = null;
      for (let tries = 0; tries < 300 && !pos; tries++) {
        const half = tiles.length >= COLS * ROWS * 0.6 || tries > 50;
        const gx = half ? PP.randi(0, (COLS - 1) * 2) / 2 : PP.randi(0, COLS - 1);
        const gy = half ? PP.randi(0, (ROWS - 1) * 2) / 2 : PP.randi(0, ROWS - 1);
        const under = tiles.filter((p) => Math.abs(p.gx - gx) < 1 && Math.abs(p.gy - gy) < 1);
        if (under.some((p) => p.gx === gx && p.gy === gy)) continue;
        const layer = under.length ? Math.max(...under.map((p) => p.layer)) + 1 : 0;
        if (layer >= spec.layers) continue;
        pos = { gx, gy, layer };
      }
      if (!pos) { // crowded: stack on the lowest spot
        const gx = PP.randi(0, COLS - 1), gy = PP.randi(0, ROWS - 1);
        const under = tiles.filter((p) => Math.abs(p.gx - gx) < 1 && Math.abs(p.gy - gy) < 1);
        pos = { gx, gy, layer: under.length ? Math.max(...under.map((p) => p.layer)) + 1 : 0 };
      }
      tiles.push(Object.assign({ id: i, state: 'board' }, pos));
    }
    const covers = (o, t) => o !== t && o.layer > t.layer && Math.abs(o.gx - t.gx) < 1 && Math.abs(o.gy - t.gy) < 1;
    const order = [];
    const left = new Set(tiles);
    while (left.size) {
      const free = [...left].filter((t) => ![...left].some((o) => covers(o, t)));
      const t = PP.pick(free);
      left.delete(t); order.push(t);
    }
    // batches of 6 tiles = 2 letters mixed together (tray never needs more than 5)
    for (let b = 0; b < order.length; b += 6) {
      const batch = order.slice(b, b + 6);
      const letters = pool.slice(b / 3, b / 3 + batch.length / 3);
      const slots = PP.shuffle(letters.flatMap((L) => {
        const kinds = spec.mode === 'mix' ? ['up', 'low', 'pic'] : [spec.mode, spec.mode, spec.mode];
        return kinds.map((k) => ({ L, kind: k }));
      }));
      batch.forEach((t, i) => Object.assign(t, slots[i], { seq: b + i }));
    }

    let trayTiles = [], history = [], rescues = 0, busy = false, done = false, hinted = null;

    function blocked(t) {
      return tiles.some((o) => o.state === 'board' && o !== t && o.layer > t.layer && Math.abs(o.gx - t.gx) < 1 && Math.abs(o.gy - t.gy) < 1);
    }

    function fillTile(el, t) {
      el.className = 'tile ' + t.kind;
      el.innerHTML = '';
      if (t.kind === 'pic') { const s = document.createElement('span'); s.className = 'g'; s.textContent = WORDS[t.L][0]; el.appendChild(s); el.setAttribute('aria-label', WORDS[t.L][1]); }
      else { el.textContent = t.kind === 'up' ? t.L : t.L.toLowerCase(); el.setAttribute('aria-label', (t.kind === 'up' ? 'big ' : 'little ') + t.L); }
    }

    function sayTile(t) {
      if (t.kind === 'pic') PP.say(WORDS[t.L][1], { rate: 1 });
      else PP.say(t.kind === 'up' ? t.L : 'little ' + t.L.toLowerCase(), { rate: 1 });
    }

    // ----- render board -----
    const els = new Map();
    function renderBoard() {
      const r = board.getBoundingClientRect();
      const size = Math.floor(Math.min(r.width / (COLS + 0.3), r.height / (ROWS + 0.4), 120));
      const ox = (r.width - size * COLS) / 2, oy = (r.height - size * ROWS) / 2;
      const sorted = tiles.filter((t) => t.state === 'board').sort((a, b) => a.layer - b.layer);
      for (const t of tiles) {
        let el = els.get(t.id);
        if (t.state !== 'board') { if (el) { el.remove(); els.delete(t.id); } continue; }
        if (!el) {
          el = document.createElement('button');
          fillTile(el, t);
          el.addEventListener('click', () => take(t));
          board.appendChild(el);
          els.set(t.id, el);
        }
        const pad = size * 0.09; // depth nudge below must stay smaller than this gap
        el.style.width = el.style.height = (size - pad) + 'px';
        el.style.left = (ox + t.gx * size - t.layer * size * 0.035) + 'px';
        el.style.top = (oy + t.gy * size - t.layer * size * 0.04) + 'px';
        el.style.fontSize = (size * 0.62) + 'px';
        el.style.zIndex = String(1 + sorted.indexOf(t));
        const b = blocked(t);
        el.classList.toggle('blocked', b);
        el.disabled = b;
        el.setAttribute('aria-disabled', String(b));
      }
    }

    function renderTray(flyFrom) {
      tray.innerHTML = '';
      for (let i = 0; i < TRAY; i++) {
        const slot = document.createElement('div'); slot.className = 'slot';
        const t = trayTiles[i];
        if (t) {
          const el = document.createElement('div');
          fillTile(el, t);
          el.dataset.id = t.id;
          slot.appendChild(el);
        }
        tray.appendChild(slot);
      }
      if (flyFrom) {
        const el = tray.querySelector(`[data-id="${flyFrom.id}"]`);
        if (el) {
          const to = el.getBoundingClientRect();
          const dx = flyFrom.rect.left - to.left, dy = flyFrom.rect.top - to.top;
          const sc = flyFrom.rect.width / Math.max(1, to.width);
          el.style.transition = 'none';
          el.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
          el.style.zIndex = 50;
          void el.offsetWidth;
          el.style.transition = 'transform .28s cubic-bezier(.3,1.3,.5,1)';
          el.style.transform = '';
        }
      }
    }

    function hud() {
      const left = tiles.filter((t) => t.state !== 'gone').length / 3;
      api.mission({ emoji: '🔤', text: spec.mode === 'mix' ? 'Match A + a + 🍎' : 'Find 3 the same', count: String(left) });
    }

    function take(t) {
      if (busy || done || t.state !== 'board' || blocked(t)) return;
      const el = els.get(t.id);
      const rect = el.getBoundingClientRect();
      PP.sfx.tap();
      sayTile(t);
      t.state = 'tray';
      // keep same-letter tiles together in the tray
      let idx = -1;
      trayTiles.forEach((o, i) => { if (o.L === t.L) idx = i; });
      if (idx >= 0) trayTiles.splice(idx + 1, 0, t); else trayTiles.push(t);
      history.push(t);
      renderBoard();
      renderTray({ id: t.id, rect });
      check();
    }

    function check() {
      const counts = {};
      for (const o of trayTiles) counts[o.L] = (counts[o.L] || 0) + 1;
      const full = Object.keys(counts).find((L) => counts[L] >= 3);
      if (full) {
        busy = true;
        setTimeout(() => {
          tray.querySelectorAll('.tile').forEach((el) => {
            const tt = trayTiles.find((o) => String(o.id) === el.dataset.id);
            if (tt && tt.L === full) el.classList.add('pop');
          });
          PP.sfx.good();
          PP.confetti(25);
          const w = WORDS[full];
          PP.say(spec.mode === 'mix' ? `${full}! ${full} is for ${w[1]}!` : spec.mode === 'pic' ? `Three ${w[1]}s!` : `Three ${full}s!`);
        }, 300);
        setTimeout(() => {
          trayTiles.forEach((o) => { if (o.L === full) o.state = 'gone'; });
          trayTiles = trayTiles.filter((o) => o.state !== 'gone');
          history = history.filter((o) => o.state !== 'gone');
          busy = false;
          renderTray();
          hud();
          if (tiles.every((o) => o.state === 'gone') && !done) {
            done = true;
            const stars = rescues === 0 ? 3 : rescues <= 2 ? 2 : 1;
            setTimeout(() => api.win(stars, 'You matched them all!'), 400);
          }
        }, 800);
      } else if (trayTiles.length >= TRAY) {
        busy = true;
        rescues++;
        tray.classList.add('tray-warn');
        PP.sfx.nope();
        PP.say("Oops! The tray is full. Let's put some back!");
        setTimeout(() => {
          tray.classList.remove('tray-warn');
          const cnt = (L) => trayTiles.filter((o) => o.L === L).length;
          const backs = [...trayTiles].sort((a, b) => cnt(a.L) - cnt(b.L) || b.seq - a.seq).slice(0, 3);
          for (const back of backs) back.state = 'board';
          trayTiles = trayTiles.filter((o) => !backs.includes(o));
          history = history.filter((o) => !backs.includes(o));
          busy = false;
          renderBoard(); renderTray();
          hinted = showHint(false);
        }, 1200);
      }
    }

    undoBtn.onclick = () => {
      if (busy || done) return;
      const back = history.pop();
      if (!back) return;
      PP.sfx.whoosh();
      back.state = 'board';
      trayTiles = trayTiles.filter((o) => o !== back);
      renderBoard(); renderTray();
    };
    function showHint(talk) {
      const free = tiles.filter((t) => t.state === 'board' && !blocked(t));
      const inTray = (L) => trayTiles.filter((o) => o.L === L).length;
      free.sort((a, b) => inTray(b.L) - inTray(a.L) || a.seq - b.seq);
      const best = free[0];
      if (!best) return;
      const el = els.get(best.id);
      if (el) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 500, iterations: 3 });
      if (talk) PP.say(inTray(best.L) ? 'Try this one! It matches your tray.' : 'Try this one!');
      return best;
    }
    hintBtn.onclick = () => {
      if (busy || done) return;
      PP.sfx.tap();
      showHint(true);
    };

    const ro = new ResizeObserver(() => renderBoard());
    ro.observe(board);
    renderTray();
    hud();
    const intro = spec.mode === 'pic' ? 'Tap the tiles. Put three pictures that are the same in the tray!'
      : spec.mode === 'up' ? 'Find three letters that are the same!'
        : 'Match the big letter, the little letter, and the picture that starts with it!';
    PP.say(intro);

    return {
      stop() { ro.disconnect(); root.remove(); },
      repeat() { PP.say(intro); },
      _state: () => ({ tiles, trayTiles, blocked, take, rescues, hinted }),
    };
  }

  function drawThumb(g, w, h, t) {
    const grd = g.createRadialGradient(w / 2, h * 0.3, 10, w / 2, h / 2, w);
    grd.addColorStop(0, '#ffe9a8'); grd.addColorStop(1, '#f28f4a');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const s = Math.min(w / 4.4, h / 3);
    const tiles = [['A', '#e8445a'], ['a', '#2f7de1'], ['🍎', null], ['B', '#e8445a'], ['🐻', null], ['b', '#2f7de1']];
    tiles.forEach(([ch, col], i) => {
      const x = w * 0.1 + (i % 3) * s * 1.1 + (i > 2 ? s * 0.5 : 0);
      const y = h * 0.12 + Math.floor(i / 3) * s * 0.8 + Math.sin(t * 2 + i) * 4;
      g.fillStyle = '#d8c3a5'; PP.roundRect(g, x, y + 5, s, s, s * 0.18); g.fill();
      g.fillStyle = '#fff'; PP.roundRect(g, x, y, s, s, s * 0.18); g.fill();
      if (col) { g.fillStyle = col; g.font = `700 ${s * 0.62}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, x + s / 2, y + s / 2 + 2); }
      else PP.drawEmoji(g, ch, x + s / 2, y + s / 2, s * 0.6);
    });
  }

  PP.games.push({
    id: 'letter-pals', title: 'Letter Pals', sub: 'Match A + a + 🍎',
    colors: ['#ffb02e', '#d18e00'], start, drawThumb,
    _test: { WORDS, levelSpec },
  });
})();
