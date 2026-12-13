// Gobble Hole: a hungry hole that eats only what the mission asks for.
(() => {
  const MISSIONS = [
    { id: 'animals', icon: '🐾', text: 'Eat the ANIMALS', say: 'Eat only the animals!', no: "That's not an animal!",
      yes: ['🐶', '🐱', '🐰', '🐸', '🐵', '🐷', '🐮', '🐔', '🐧', '🐻', '🦊', '🐼'], bad: ['🍎', '🚗', '⚽', '🎈', '🏠', '🌻', '🍌', '⏰', '🧸', '🚲'] },
    { id: 'fruit', icon: '🍓', text: 'Eat the FRUIT', say: 'Eat only the fruit! Yum!', no: "That's not a fruit!",
      yes: ['🍎', '🍌', '🍓', '🍇', '🍊', '🍉', '🍒', '🍐', '🍍', '🥝'], bad: ['🥕', '🥦', '🧁', '🍔', '🚗', '🧸', '🐶', '⚽', '🌽', '🍕'] },
    { id: 'red', icon: '🔴', text: 'Eat RED things', say: 'Eat only the red things!', no: "That's not red!",
      yes: ['🍎', '🍓', '🍒', '🍅', '🚒', '❤️', '🌹', '🦀', '🎒', '🍄'], bad: ['🍌', '🥦', '🐸', '💙', '🌻', '🫐', '🚙', '🐳', '🥒', '🌽'] },
    { id: 'fly', icon: '🪽', text: 'Eat things that FLY', say: 'Eat only the things that can fly!', no: "That can't fly!",
      yes: ['🐦', '🦋', '✈️', '🚁', '🐝', '🦅', '🪁', '🦉', '🐞', '🦆'], bad: ['🐶', '🚗', '🐢', '🐟', '🏠', '🐌', '🐘', '🚲', '🐄', '🪨'] },
    { id: 'sea', icon: '🌊', text: 'Eat SEA animals', say: 'Eat only animals that live in the sea!', no: "That doesn't live in the sea!",
      yes: ['🐟', '🐠', '🐙', '🦀', '🐳', '🐬', '🦈', '🦑', '🦭', '🐡'], bad: ['🐄', '🐑', '🐎', '🐔', '🐰', '🦒', '🐫', '🐿️', '🐘', '🐒'] },
    { id: 'living', icon: '🌱', text: 'Eat LIVING things', say: 'Eat only living things! Living things grow and need food.', no: "That's not alive!",
      yes: ['🌳', '🐶', '🐟', '🌻', '🐦', '🍄', '🐛', '🌵', '🐢', '🐞'], bad: ['🪨', '🚗', '⚽', '📱', '🧸', '🎈', '🔑', '⏰', '🥄', '✏️'] },
    { id: 'b', icon: '🅱️', text: 'Eat things that start with B', say: 'Eat things that start with B! Buh, buh, B!', no: "That doesn't start with B!",
      yes: ['🍌', '🐻', '🎈', '🐝', '🦋', '⚽', '🚌', '🍞', '🛶', '🍔'], names: { '🍌': 'banana', '🐻': 'bear', '🎈': 'balloon', '🐝': 'bee', '🦋': 'butterfly', '⚽': 'ball', '🚌': 'bus', '🍞': 'bread', '🛶': 'boat', '🍔': 'burger' },
      bad: ['🍎', '🐱', '🐶', '🚗', '🐟', '🌙', '🐸', '🍦', '☀️', '🐮'] },
    { id: 'big5', icon: '🔢', text: 'Eat numbers BIGGER than 5', say: 'Eat the numbers bigger than 5!', no: "That's not bigger than 5!",
      yes: ['#6', '#7', '#8', '#9', '#10'], bad: ['#1', '#2', '#3', '#4', '#5', '#0'] },
    { id: 'cold', icon: '❄️', text: 'Eat COLD things', say: 'Eat only the cold things! Brrr!', no: "That's not cold!",
      yes: ['❄️', '⛄', '🧊', '🍦', '🐧', '🧤', '🍧', '🥶'], bad: ['🔥', '☀️', '☕', '🌶️', '🌋', '🍕', '🫖', '🏜️'] },
  ];

  function levelSpec(level) {
    const m = MISSIONS[level % MISSIONS.length];
    const round = Math.floor(level / MISSIONS.length);
    return { m, good: Math.min(14, 8 + Math.min(level, 4) + round * 2), bad: Math.min(14, 6 + Math.min(level, 5) + round * 2) };
  }

  const NUM_COLORS = ['#ff5d8f', '#4aa3ff', '#ffb400', '#2bb673', '#a66cff', '#ff8a3d'];
  function drawItem(g, ch, x, y, size, t) {
    if (ch[0] === '#') {
      const n = ch.slice(1);
      const r = size * 0.48;
      g.fillStyle = NUM_COLORS[Number(n) % NUM_COLORS.length];
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = `700 ${r * 1.25}px Fredoka, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(n, x, y + r * 0.05);
    } else {
      PP.drawEmoji(g, ch, x, y, size);
    }
  }

  function drawHole(g, x, y, r, t, look, chomp) {
    // rim
    g.fillStyle = '#7a4a26';
    g.beginPath(); g.ellipse(x, y, r * 1.12, r * 1.02, 0, 0, 7); g.fill();
    const grd = g.createRadialGradient(x, y + r * 0.2, r * 0.1, x, y, r);
    grd.addColorStop(0, '#0b0f14'); grd.addColorStop(1, '#2a1c12');
    g.fillStyle = grd;
    g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, 7); g.fill();
    // eyes
    const ex = look.x * r * 0.12, ey = look.y * r * 0.1;
    const er = r * 0.2;
    const blink = (Math.sin(t * 1.3) > 0.985) || chomp > 0;
    for (const s of [-1, 1]) {
      const cx = x + s * r * 0.32, cy = y - r * 0.22;
      g.fillStyle = '#fff';
      if (blink) {
        g.fillRect(cx - er, cy - er * 0.15, er * 2, er * 0.3);
      } else {
        g.beginPath(); g.ellipse(cx, cy, er, er * 1.15, 0, 0, 7); g.fill();
        g.fillStyle = '#1d2b36';
        g.beginPath(); g.arc(cx + ex, cy + ey, er * 0.55, 0, 7); g.fill();
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(cx + ex + er * 0.2, cy + ey - er * 0.2, er * 0.18, 0, 7); g.fill();
      }
    }
    // mouth
    g.strokeStyle = '#ff8fa3'; g.lineWidth = Math.max(2, r * 0.08); g.lineCap = 'round';
    g.beginPath();
    if (chomp > 0) g.ellipse(x, y + r * 0.3, r * 0.2, r * 0.18 * chomp + 2, 0, 0, 7);
    else g.arc(x, y + r * 0.18, r * 0.22, 0.3, Math.PI - 0.3);
    g.stroke();
  }

  function drawGround(g, w, h) {
    g.fillStyle = '#5fcf86'; g.fillRect(0, 0, w, h);
    const s = 64;
    g.fillStyle = '#56c47c';
    for (let y = 0; y < h; y += s) for (let x = (y / s) % 2 ? s : 0; x < w; x += s * 2) g.fillRect(x, y, s, s);
    // a few flowers / pebbles (deterministic)
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) {
      const x = rnd() * w, y = rnd() * h;
      g.fillStyle = ['#fff7', '#ffd23f88', '#ff8fa388'][i % 3];
      g.beginPath(); g.arc(x, y, 3 + rnd() * 3, 0, 7); g.fill();
    }
  }

  function start(stage, api) {
    const view = PP.fitCanvas(stage);
    const { g } = view;
    const spec = levelSpec(api.level);
    const M = spec.m;
    const unit = () => Math.min(Math.min(view.w, view.h) / 10.5, Math.sqrt(view.w * view.h) / 16);
    let u = unit();
    const hole = { x: view.w / 2, y: view.h * 0.6, r: u * 0.75, tx: view.w / 2, ty: view.h * 0.6, look: { x: 0, y: 0 }, chomp: 0 };
    let items = [], parts = [], eaten = 0, mistakes = 0, t = 0, lastEat = 0, sayCool = 0, raf = 0, done = false;
    const tiers = [1.25, 1.75, 2.3];
    const TOP = 80; // keep clear of the HUD

    function place(sizeU) {
      for (let k = 0; k < 60; k++) {
        const x = PP.rand(u * 1.2, view.w - u * 1.2), y = PP.rand(TOP + u, view.h - u * 1.2);
        if (Math.hypot(x - hole.x, y - hole.y) < u * 3) continue;
        if (items.every((it) => Math.hypot(it.x - x, it.y - y) > (it.size + sizeU * u) * 0.55)) return { x, y };
      }
      return { x: PP.rand(u, view.w - u), y: PP.rand(TOP + u, view.h - u) };
    }
    function spawn() {
      const goods = PP.shuffle(M.yes);
      for (let i = 0; i < spec.good; i++) {
        const tier = i < 4 ? 0 : i < spec.good - 3 ? 1 : 2;
        const s = tiers[tier] * u;
        const p = place(tiers[tier]);
        items.push({ ch: goods[i % goods.length], good: true, size: s, x: p.x, y: p.y, vx: 0, vy: 0, fall: 0, ph: Math.random() * 6 });
      }
      const bads = PP.shuffle(M.bad);
      for (let i = 0; i < spec.bad; i++) {
        const tier = i % 3 === 2 ? 1 : 0;
        const p = place(tiers[tier]);
        items.push({ ch: bads[i % bads.length], good: false, size: tiers[tier] * u, x: p.x, y: p.y, vx: 0, vy: 0, fall: 0, ph: Math.random() * 6 });
      }
    }
    spawn();
    const total = spec.good;
    // grow fast enough that the biggest items are always reachable after eating the smaller ones
    const grow = Math.max(0.075, (tiers[2] * 1.06 / 2 - 0.75) / (spec.good - 3));
    function hud() { api.mission({ emoji: M.icon, text: M.text, count: `${eaten}/${total}` }); }
    hud();
    PP.say(M.say + (api.level === 0 ? ' Drag the hole with your finger.' : ''));

    view.onResize = () => {
      const nu = unit();
      const k = nu / u;
      for (const it of items) { it.size *= k; it.x = PP.clamp(it.x, it.size / 2, view.w - it.size / 2); it.y = PP.clamp(it.y, TOP, view.h - it.size / 2); }
      hole.r *= k; u = nu;
      hole.x = PP.clamp(hole.x, 0, view.w); hole.y = PP.clamp(hole.y, 0, view.h);
      hole.tx = hole.x; hole.ty = hole.y;
    };

    // input: drag anywhere, hole follows the finger's movement (relative), tap = move there
    let drag = null;
    const pos = (e) => { const r = view.c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onDown = (e) => { const p = pos(e); drag = p; hole.tx = p.x; hole.ty = p.y; view.c.setPointerCapture?.(e.pointerId); };
    const onMove = (e) => { if (!drag) return; const p = pos(e); hole.tx = p.x; hole.ty = p.y; };
    const onUp = () => { drag = null; };
    const keys = {};
    const onKey = (e) => { keys[e.key] = e.type === 'keydown'; };
    view.c.addEventListener('pointerdown', onDown);
    view.c.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      t += dt;
      update(dt);
      draw();
      raf = requestAnimationFrame(frame);
    }

    function update(dt) {
      // keyboard
      const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
      if (kx || ky) { hole.tx = hole.x + kx * 60; hole.ty = hole.y + ky * 60; }
      // move hole toward target
      const dx = hole.tx - hole.x, dy = hole.ty - hole.y, d = Math.hypot(dx, dy);
      const maxV = u * 9 * dt;
      if (d > 0.5) {
        const k = Math.min(1, maxV / d);
        hole.x += dx * k; hole.y += dy * k;
        hole.look.x += (dx / d - hole.look.x) * 0.2; hole.look.y += (dy / d - hole.look.y) * 0.2;
      } else { hole.look.x *= 0.9; hole.look.y *= 0.9; }
      hole.x = PP.clamp(hole.x, hole.r * 0.6, view.w - hole.r * 0.6);
      hole.y = PP.clamp(hole.y, TOP * 0.5, view.h - hole.r * 0.6);
      hole.chomp = Math.max(0, hole.chomp - dt * 3);
      sayCool -= dt;

      for (const it of items) {
        if (it.fall > 0) {
          it.fall += dt * 3.2;
          it.x += (hole.x - it.x) * Math.min(1, dt * 12);
          it.y += (hole.y - it.y) * Math.min(1, dt * 12);
          if (it.fall >= 1) { it.gone = true; swallowed(it); }
          continue;
        }
        it.x += it.vx * dt; it.y += it.vy * dt;
        it.vx *= 0.9; it.vy *= 0.9;
        if (it.x < it.size / 2 || it.x > view.w - it.size / 2) { it.vx *= -1; it.x = PP.clamp(it.x, it.size / 2, view.w - it.size / 2); }
        if (it.y < TOP || it.y > view.h - it.size / 2) { it.vy *= -1; it.y = PP.clamp(it.y, TOP, view.h - it.size / 2); }
        const dd = Math.hypot(it.x - hole.x, it.y - hole.y);
        const fits = hole.r * 2 > it.size * 1.05;
        if (it.good && fits && dd < hole.r - it.size * 0.15) {
          it.fall = 0.01; hole.chomp = 1; PP.sfx.chomp();
        } else if (it.good && fits && dd < hole.r + it.size * 0.6) {
          // edible and close: suck it in
          const k = Math.min(1, dt * 7);
          it.x += (hole.x - it.x) * k; it.y += (hole.y - it.y) * k;
        } else if (dd < hole.r + it.size * 0.25) {
          // push it out of the way
          const ax = (it.x - hole.x) / (dd || 1), ay = (it.y - hole.y) / (dd || 1);
          const push = (hole.r + it.size * 0.3 - dd);
          it.x += ax * push * 0.5; it.y += ay * push * 0.5;
          if (!it.good && dd < hole.r * 0.85 && !it.bumped) {
            it.bumped = true; mistakes++;
            it.vx = ax * u * 10; it.vy = ay * u * 10;
            PP.sfx.nope(); hole.chomp = 0.6;
            burst(it.x, it.y, '#ff6b6b', 6);
            if (sayCool <= 0) { PP.say(M.no); sayCool = 3; }
          } else if (it.good && !fits && dd < hole.r * 0.85 && sayCool <= 0) {
            PP.say('Too big! Eat more to grow!'); sayCool = 4;
            PP.toast('Too big! Grow first 💪');
          }
        } else if (it.bumped && dd > hole.r * 1.6) {
          it.bumped = false;
        }
      }
      items = items.filter((it) => !it.gone);
      for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt; }
      parts = parts.filter((p) => p.life > 0);
    }

    function burst(x, y, c, n = 10) {
      for (let i = 0; i < n; i++) parts.push({ x, y, vx: PP.rand(-200, 200), vy: PP.rand(-320, -80), life: PP.rand(0.4, 0.8), c });
    }

    function swallowed(it) {
      eaten++; lastEat = t;
      hole.r = Math.min(hole.r + u * grow, Math.min(view.w, view.h) * 0.22);
      PP.sfx.up(eaten);
      burst(hole.x, hole.y, '#ffd23f', 12);
      hud();
      if (M.names && M.names[it.ch]) PP.say(M.names[it.ch], { rate: 1.05 });
      else if (eaten === Math.ceil(total / 2) && api.level < 3) PP.say('Yum! Keep going!');
      if (eaten >= total && !done) {
        done = true;
        const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
        setTimeout(() => api.win(stars, `You ate all ${total}!`), 500);
      }
    }

    function draw() {
      const { w, h } = view;
      drawGround(g, w, h);
      // hint: sparkle a good item if nothing eaten for a while
      const hint = !done && t - lastEat > 10 ? items.filter((it) => it.good && !it.fall && hole.r * 2 > it.size * 1.05)[0] : null;
      // shadows + items not falling
      const sorted = [...items].sort((a, b) => a.y - b.y);
      for (const it of sorted) {
        if (it.fall) continue;
        const wob = Math.sin(t * 3 + it.ph) * 0.05;
        g.fillStyle = 'rgba(0,0,0,.15)';
        g.beginPath(); g.ellipse(it.x, it.y + it.size * 0.42, it.size * 0.38, it.size * 0.12, 0, 0, 7); g.fill();
        g.save(); g.translate(it.x, it.y); g.rotate(wob);
        drawItem(g, it.ch, 0, 0, it.size, t);
        g.restore();
        if (it === hint) {
          g.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 8)})`; g.lineWidth = 5;
          g.beginPath(); g.arc(it.x, it.y, it.size * 0.7, 0, 7); g.stroke();
        }
      }
      drawHole(g, hole.x, hole.y, hole.r, t, hole.look, hole.chomp);
      // falling items: clipped into the hole, shrinking
      g.save();
      g.beginPath(); g.ellipse(hole.x, hole.y, hole.r, hole.r * 0.9, 0, 0, 7); g.clip();
      for (const it of items) if (it.fall) drawItem(g, it.ch, it.x, it.y + it.fall * hole.r * 0.6, it.size * (1 - it.fall * 0.7), t);
      g.restore();
      for (const p of parts) { g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 5, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }

    raf = requestAnimationFrame(frame);
    return {
      stop() {
        cancelAnimationFrame(raf);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
        view.destroy();
      },
      repeat() { PP.say(M.say); },
      _state: () => ({ hole, items, eaten, total, mistakes, M }),
    };
  }

  function drawThumb(g, w, h, t) {
    drawGround(g, w, h);
    const u = Math.min(w, h) / 6;
    const things = ['🐶', '🍎', '🐱', '🚗', '🐰'];
    things.forEach((ch, i) => {
      const x = w * (0.15 + i * 0.18), y = h * (0.25 + (i % 2) * 0.25);
      PP.drawEmoji(g, ch, x, y + Math.sin(t * 3 + i) * 3, u * 0.8);
    });
    const hx = w * 0.5 + Math.sin(t * 0.9) * w * 0.25;
    drawHole(g, hx, h * 0.62, u * 0.75, t, { x: Math.cos(t * 0.9), y: 0 }, 0);
  }

  PP.games.push({
    id: 'gobble-hole', title: 'Gobble Hole', sub: 'Eat the right things!',
    colors: ['#ff8a3d', '#c85f1c'], start, drawThumb,
    _test: { MISSIONS },
  });
})();
