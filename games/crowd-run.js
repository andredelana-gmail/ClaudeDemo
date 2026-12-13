// Critter Crowd Run: steer your crowd through the better number gate.
(() => {
  const COLORS = ['#ffd23f', '#ff8a3d', '#ff5d8f', '#7ee0ad', '#6cc6ff'];

  // Gate ops
  const apply = (op, n) => Math.max(1, Math.min(99, op.t === '+' ? n + op.v : op.t === '-' ? n - op.v : n * op.v));
  const opText = (op) => (op.t === '+' ? '+' : op.t === '-' ? '−' : '×') + op.v;
  const opSay = (op) => (op.t === '+' ? 'plus ' : op.t === '-' ? 'minus ' : 'times ') + op.v;

  function levelSpec(level) {
    const L = Math.min(level, 6);
    return [
      { gates: 4, start: 2, kinds: ['+'], max: 3 },
      { gates: 5, start: 3, kinds: ['+'], max: 5 },
      { gates: 5, start: 4, kinds: ['+', '-'], max: 4 },
      { gates: 6, start: 3, kinds: ['+', '-', 'x'], max: 5 },
      { gates: 6, start: 5, kinds: ['+', '-', 'x'], max: 6 },
      { gates: 7, start: 4, kinds: ['+', '-', 'x'], max: 8 },
      { gates: 7, start: 6, kinds: ['+', '-', 'x'], max: 9 },
    ][L];
  }

  function makeOp(spec) {
    const t = PP.pick(spec.kinds);
    if (t === 'x') return { t: 'x', v: 2 };
    return { t, v: PP.randi(1, spec.max) };
  }

  function buildLevel(level) {
    const spec = levelSpec(level);
    const gates = [];
    let best = spec.start, worst = spec.start;
    for (let i = 0; i < spec.gates; i++) {
      let a, b, tries = 0;
      do {
        a = makeOp(spec); b = makeOp(spec); tries++;
        // never two identical results (no "trick" choices), and keep one gate a plus early on
      } while ((apply(a, best) === apply(b, best) || apply(a, worst) === apply(b, worst) || (a.t === b.t && a.v === b.v)) && tries < 50);
      if (i === 0 && a.t === '-' && b.t === '-') b = { t: '+', v: 2 };
      gates.push({ z: 34 + i * 30, ops: [a, b], done: false });
      best = Math.max(apply(a, best), apply(b, best));
      worst = Math.min(apply(a, worst), apply(b, worst));
    }
    const enemy = Math.max(Math.min(best - 1, worst + 1 + Math.floor((best - worst) * 0.35)), 1);
    return { spec, gates, enemy, best, endZ: 34 + spec.gates * 30 + 14 };
  }

  // ---------- drawing helpers ----------
  function critter(g, x, y, r, color, t, phase, grumpy) {
    const hop = Math.abs(Math.sin(t * 10 + phase)) * r * 0.35;
    y -= hop;
    // feet
    g.fillStyle = grumpy ? '#3a2350' : '#5a3a1a';
    const step = Math.sin(t * 10 + phase) * r * 0.25;
    g.beginPath(); g.ellipse(x - r * 0.4 + step, y + r * 0.9 + hop, r * 0.28, r * 0.16, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + r * 0.4 - step, y + r * 0.9 + hop, r * 0.28, r * 0.16, 0, 0, 7); g.fill();
    // body
    g.fillStyle = color;
    g.beginPath(); g.ellipse(x, y, r, r * 0.95, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.18, -0.5, 0, 7); g.fill();
    // ears / horns
    g.fillStyle = color;
    g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.5); g.lineTo(x - r * 0.55, y - r * 1.25); g.lineTo(x - r * 0.15, y - r * 0.8); g.fill();
    g.beginPath(); g.moveTo(x + r * 0.7, y - r * 0.5); g.lineTo(x + r * 0.55, y - r * 1.25); g.lineTo(x + r * 0.15, y - r * 0.8); g.fill();
    // eyes
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(x - r * 0.33, y - r * 0.1, r * 0.27, 0, 7); g.arc(x + r * 0.33, y - r * 0.1, r * 0.27, 0, 7); g.fill();
    g.fillStyle = '#1d2b36';
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.05, r * 0.14, 0, 7); g.arc(x + r * 0.36, y - r * 0.05, r * 0.14, 0, 7); g.fill();
    if (grumpy) {
      g.strokeStyle = '#1d2b36'; g.lineWidth = Math.max(1, r * 0.12);
      g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.45); g.lineTo(x - r * 0.1, y - r * 0.28);
      g.moveTo(x + r * 0.6, y - r * 0.45); g.lineTo(x + r * 0.1, y - r * 0.28); g.stroke();
    } else {
      g.strokeStyle = '#1d2b36'; g.lineWidth = Math.max(1, r * 0.1); g.lineCap = 'round';
      g.beginPath(); g.arc(x, y + r * 0.25, r * 0.25, 0.2, Math.PI - 0.2); g.stroke();
    }
  }

  function bubble(g, x, y, text, bg, size) {
    g.font = `700 ${size}px Fredoka, sans-serif`;
    const w = Math.max(size * 1.6, g.measureText(text).width + size * 0.9);
    g.fillStyle = bg;
    PP.roundRect(g, x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.75); g.fill();
    g.beginPath(); g.moveTo(x - size * 0.3, y + size * 0.7); g.lineTo(x, y + size * 1.1); g.lineTo(x + size * 0.3, y + size * 0.7); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y + size * 0.05);
  }

  function scene(g, w, h, t, camZ, items) {
    const horizon = h * 0.3;
    const baseY = h * 0.84;
    const roadHalf = Math.min(w * 0.42, 340);
    const D = 10;
    const P = (x, z) => {
      const s = D / (D + Math.max(z, -D * 0.6));
      return { x: w / 2 + x * roadHalf * s, y: horizon + (baseY - horizon) * s, s };
    };
    // sky
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#4cc0f0'); sky.addColorStop(1, '#c8f1ff');
    g.fillStyle = sky; g.fillRect(0, 0, w, horizon + 2);
    // sun
    g.fillStyle = '#ffe066';
    g.beginPath(); g.arc(w * 0.82, horizon * 0.42, Math.min(w, h) * 0.06, 0, 7); g.fill();
    // hills
    g.fillStyle = '#8fdc9f';
    g.beginPath(); g.moveTo(0, horizon);
    for (let i = 0; i <= 8; i++) g.quadraticCurveTo(w * (i + 0.5) / 8, horizon - h * (i % 2 ? 0.08 : 0.04), w * (i + 1) / 8, horizon);
    g.fill();
    // grass
    g.fillStyle = '#4cc77f'; g.fillRect(0, horizon, w, h - horizon);
    // road
    const far = P(-1, 400), farR = P(1, 400), nearL = P(-1, -5), nearR = P(1, -5);
    g.fillStyle = '#f7d9b5';
    g.beginPath(); g.moveTo(far.x, far.y); g.lineTo(farR.x, farR.y); g.lineTo(nearR.x + 400, nearR.y + 300); g.lineTo(nearL.x - 400, nearL.y + 300); g.fill();
    // candy stripes on edges + center dashes
    for (let k = Math.floor(camZ / 4) * 4; k < camZ + 200; k += 4) {
      const z0 = k - camZ, z1 = z0 + 2;
      if (z1 < -6) continue;
      const a = P(-1, z0), b = P(-1, z1), c = P(1, z0), d = P(1, z1);
      g.fillStyle = (k / 4) % 2 ? '#ff5d8f' : '#fff';
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b.x - 10 * b.s, b.y); g.lineTo(a.x - 10 * a.s, a.y); g.fill();
      g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(d.x, d.y); g.lineTo(d.x + 10 * d.s, d.y); g.lineTo(c.x + 10 * c.s, c.y); g.fill();
    }
    // trees on the sides (back to front)
    const trees = [];
    for (let k = Math.floor(camZ / 9) * 9; k < camZ + 180; k += 9) {
      const z = k - camZ;
      if (z < -4) continue;
      trees.push({ z, x: (k / 9) % 2 ? -1.5 : 1.5, e: ((k / 9) % 3 === 0) ? '🌳' : ((k / 9) % 3 === 1 ? '🌲' : '🌷') });
    }
    const all = trees.map((tr) => ({ z: tr.z, draw: () => { const p = P(tr.x, tr.z); PP.drawEmoji(g, tr.e, p.x, p.y - 40 * p.s, 80 * p.s); } }))
      .concat(items(P));
    all.sort((a, b) => b.z - a.z);
    for (const it of all) it.draw();
    return P;
  }

  function drawGate(g, P, gate, z) {
    const colors = { '+': ['#4aa3ff', '#2a78c8'], '-': ['#ff6b6b', '#c94545'], 'x': ['#a66cff', '#7a45d0'] };
    gate.ops.forEach((op, i) => {
      const x0 = i === 0 ? -0.98 : 0.02, x1 = i === 0 ? -0.02 : 0.98;
      const a = P(x0, z), b = P(x1, z);
      const hgt = 150 * a.s;
      const [c1, c2] = colors[op.t];
      const taken = gate.done && gate.pick === i;
      g.globalAlpha = gate.done ? (taken ? 0.25 : 0.12) : 0.55;
      g.fillStyle = c1;
      g.fillRect(a.x, a.y - hgt, b.x - a.x, hgt);
      g.globalAlpha = 1;
      g.fillStyle = c2;
      g.fillRect(a.x - 4 * a.s, a.y - hgt, 8 * a.s, hgt);
      g.fillRect(b.x - 4 * a.s, a.y - hgt, 8 * a.s, hgt);
      g.fillRect(a.x - 4 * a.s, a.y - hgt - 6 * a.s, b.x - a.x + 8 * a.s, 12 * a.s);
      if (!gate.done) {
        const fs = Math.max(10, 64 * a.s);
        g.font = `700 ${fs}px Fredoka, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = fs * 0.14; g.strokeStyle = c2; g.lineJoin = 'round';
        const cx = (a.x + b.x) / 2, cy = a.y - hgt * 0.55;
        g.strokeText(opText(op), cx, cy);
        g.fillStyle = '#fff'; g.fillText(opText(op), cx, cy);
        // dots under small plus/minus numbers help counting
        if (op.t !== 'x' && op.v <= 5 && a.s > 0.25) {
          const r = 7 * a.s, gap = 20 * a.s;
          for (let k = 0; k < op.v; k++) {
            g.fillStyle = '#fff';
            g.beginPath(); g.arc(cx + (k - (op.v - 1) / 2) * gap, cy + fs * 0.62, r, 0, 7); g.fill();
          }
        }
      }
    });
  }

  function crowdOffsets(n) {
    const out = [];
    const shown = Math.min(n, 40);
    for (let i = 0; i < shown; i++) {
      const ring = Math.floor(Math.sqrt(i));
      const ang = i * 2.399;
      out.push({ dx: Math.cos(ang) * ring * 0.09, dz: Math.sin(ang) * ring * 1.1, ph: i * 1.7, c: COLORS[i % COLORS.length] });
    }
    return out;
  }

  // ---------- the game ----------
  function start(stage, api) {
    const view = PP.fitCanvas(stage);
    const { g } = view;
    const lv = buildLevel(api.level);
    const st = {
      camZ: 0, speed: 0, x: 0, tx: 0, n: lv.spec.start, phase: 'intro',
      t: 0, floaters: [], poofs: [], good: 0, enemy: lv.enemy, offsets: crowdOffsets(lv.spec.start),
      announced: new Set(), battleT: 0,
    };
    let raf = 0, last = performance.now(), introT = 0;

    const intro = api.level === 0
      ? `Lead your critters! Go through the gate that gives you more critters. You have ${st.n}!`
      : `Go through the gate that gives you more critters! Beat the ${lv.enemy} grumpy monsters at the end!`;
    PP.say(intro);
    hud();

    function hud() {
      api.mission({ emoji: '🐾', text: 'Get more critters!', count: String(st.n) });
    }

    // input: finger position = where the crowd goes
    function setTarget(px) {
      const roadHalf = Math.min(view.w * 0.42, 340);
      st.tx = PP.clamp((px - view.w / 2) / roadHalf, -0.72, 0.72);
    }
    let down = false;
    const onDown = (e) => { down = true; setTarget(e.clientX - view.c.getBoundingClientRect().left); if (st.phase === 'intro') go(); };
    const onMove = (e) => { if (down || e.pointerType === 'mouse') setTarget(e.clientX - view.c.getBoundingClientRect().left); };
    const onUp = () => { down = false; };
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') st.tx = -0.5;
      if (e.key === 'ArrowRight') st.tx = 0.5;
      if ((e.key === ' ' || e.key === 'Enter') && st.phase === 'intro') go();
    };
    view.c.addEventListener('pointerdown', onDown);
    view.c.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    function go() { st.phase = 'run'; PP.sfx.whoosh(); }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      st.t += dt;
      update(dt);
      draw();
      raf = requestAnimationFrame(frame);
    }

    function update(dt) {
      if (st.phase === 'intro') { introT += dt; if (introT > 4.5) go(); }
      if (st.phase === 'run') {
        st.speed = Math.min(9 + api.level * 0.4, st.speed + dt * 10);
        st.camZ += st.speed * dt;
      }
      st.x += (st.tx - st.x) * Math.min(1, dt * 7);

      for (const gate of lv.gates) {
        const z = gate.z - st.camZ;
        // read the choices aloud on the first levels
        if (!gate.done && z < 26 && !st.announced.has(gate) && api.level <= 2) {
          st.announced.add(gate);
          PP.say(`${opSay(gate.ops[0])}, or ${opSay(gate.ops[1])}?`);
        }
        if (!gate.done && z <= 0) {
          gate.done = true;
          const i = st.x < 0 ? 0 : 1;
          gate.pick = i;
          const before = st.n;
          const results = gate.ops.map((op) => apply(op, before));
          st.n = results[i];
          if (results[i] >= results[1 - i]) st.good++;
          st.offsets = crowdOffsets(st.n);
          const up = st.n >= before;
          up ? PP.sfx.good() : PP.sfx.down();
          st.floaters.push({ text: `${opText(gate.ops[i])} = ${st.n}`, life: 1.6, up });
          if (api.level <= 1) PP.say(`${st.n}!`, { rate: 1.1 });
          hud();
        }
      }
      if (st.phase === 'run' && lv.endZ - st.camZ <= 6) {
        st.phase = 'battle';
        st.speed = 0;
        PP.say(`${st.n} against ${st.enemy}!`);
      }
      if (st.phase === 'battle') {
        st.battleT += dt;
        if (st.battleT > 1.4) {
          st.tick = (st.tick || 0) + dt;
          const every = Math.max(0.05, 0.28 - Math.max(st.n, st.enemy) * 0.012);
          while (st.tick > every && st.n > 0 && st.enemy > 0) {
            st.tick -= every;
            st.n--; st.enemy--;
            st.poofs.push({ x: PP.rand(-0.3, 0.3), z: PP.rand(2, 4), life: 0.5 });
            PP.sfx.pop();
          }
          st.offsets = crowdOffsets(st.n);
          hud();
          if (st.n <= 0 || st.enemy <= 0) finish();
        }
      }
      st.floaters.forEach((f) => (f.life -= dt));
      st.floaters = st.floaters.filter((f) => f.life > 0);
      st.poofs.forEach((p) => (p.life -= dt));
      st.poofs = st.poofs.filter((p) => p.life > 0);
    }

    function finish() {
      if (st.phase === 'over') return;
      st.phase = 'over';
      if (st.n > 0) {
        const ratio = st.good / lv.gates.length;
        const stars = ratio === 1 ? 3 : ratio >= 0.5 ? 2 : 1;
        api.win(stars, `${st.n} critter${st.n === 1 ? '' : 's'} won the race!`);
      } else {
        PP.sfx.nope();
        PP.say('Oh no! The monsters were too many. Pick the bigger gates and try again!');
        PP.toast('So close! Try again ↻', 2500);
        setTimeout(() => { if (raf) restart(); }, 3200);
      }
    }

    function restart() {
      Object.assign(st, { camZ: 0, speed: 0, n: lv.spec.start, phase: 'intro', good: 0, enemy: lv.enemy, offsets: crowdOffsets(lv.spec.start), battleT: 0, tick: 0 });
      st.announced.clear();
      lv.gates.forEach((gt) => { gt.done = false; });
      introT = 2.5;
      hud();
    }

    function draw() {
      const { w, h } = view;
      g.clearRect(0, 0, w, h);
      const P = scene(g, w, h, st.t, st.camZ, (P) => {
        const items = [];
        for (const gate of lv.gates) {
          const z = gate.z - st.camZ;
          if (z < 1 || z > 95) continue; // passed gates vanish (they'd fill the screen up close)
          items.push({ z, draw: () => drawGate(g, P, gate, z) });
        }
        // enemy castle + gang
        const ez = lv.endZ - st.camZ;
        if (ez < 220) {
          items.push({ z: ez + 4, draw: () => { const p = P(0, ez + 4); PP.drawEmoji(g, '🏰', p.x, p.y - 90 * p.s, 190 * p.s); } });
          const shown = Math.min(st.enemy, 40);
          for (let i = 0; i < shown; i++) {
            const ring = Math.floor(Math.sqrt(i)); const ang = i * 2.399;
            const ex = Math.cos(ang) * ring * 0.09, edz = Math.sin(ang) * ring * 0.9;
            items.push({ z: ez + edz, draw: () => { const p = P(ex, ez + edz); critter(g, p.x, p.y - 20 * p.s, 20 * p.s, '#8e5bd6', st.t, i, true); } });
          }
          if (st.enemy > 0) items.push({ z: ez - 0.01, draw: () => { const p = P(0, ez); bubble(g, p.x, p.y - 95 * p.s - 20, String(st.enemy), '#7a45d0', Math.max(18, 34 * p.s)); } });
        }
        // player crowd
        for (const o of st.offsets) {
          const z = o.dz;
          items.push({ z, draw: () => { const p = P(st.x + o.dx, z); critter(g, p.x, p.y - 20 * p.s, 22 * p.s, o.c, st.phase === 'run' || st.phase === 'battle' ? st.t : st.t * 0.4, o.ph, false); } });
        }
        for (const pf of st.poofs) {
          items.push({ z: pf.z, draw: () => { const p = P(pf.x, pf.z); g.globalAlpha = pf.life * 2; PP.drawEmoji(g, '💥', p.x, p.y - 30 * p.s, 60 * p.s * (1.5 - pf.life)); g.globalAlpha = 1; } });
        }
        return items;
      });
      // count bubble over the crowd
      if (st.n > 0) { const p = P(st.x, 0); bubble(g, p.x, p.y - 90, String(st.n), '#2bb673', 30); }
      // floating "+3 = 7"
      for (const f of st.floaters) {
        const p = P(st.x, 0);
        g.globalAlpha = Math.min(1, f.life);
        g.font = '700 40px Fredoka, sans-serif'; g.textAlign = 'center';
        g.lineWidth = 7; g.strokeStyle = f.up ? '#1d8a56' : '#c94545'; g.lineJoin = 'round';
        const y = p.y - 150 - (1.6 - f.life) * 60;
        g.strokeText(f.text, p.x, y); g.fillStyle = '#fff'; g.fillText(f.text, p.x, y);
        g.globalAlpha = 1;
      }
      if (st.phase === 'intro') {
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * 0.42, w, 110);
        g.font = '700 38px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.textBaseline = 'middle';
        g.fillText('Tap to run! 👆', w / 2, h * 0.42 + 40);
        g.font = '600 22px Fredoka, sans-serif';
        g.fillText('Slide left and right to pick a gate', w / 2, h * 0.42 + 82);
      }
    }

    raf = requestAnimationFrame(frame);
    return {
      stop() {
        cancelAnimationFrame(raf); raf = 0;
        view.c.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('keydown', onKey);
        view.destroy();
      },
      repeat() { PP.say(intro); },
      _state: st, _level: lv, // for tests
    };
  }

  function drawThumb(g, w, h, t) {
    const camZ = t * 6;
    const fake = { ops: [{ t: '+', v: 3 }, { t: '+', v: 1 }], done: false };
    const P = scene(g, w, h, t, camZ, (P) => {
      const items = [];
      const gz = 30 - ((camZ) % 30);
      items.push({ z: gz, draw: () => drawGate(g, P, fake, gz) });
      const offs = crowdOffsets(7);
      for (const o of offs) items.push({ z: o.dz, draw: () => { const p = P(Math.sin(t) * 0.4 + o.dx, o.dz); critter(g, p.x, p.y - 20 * p.s, 22 * p.s, o.c, t, o.ph); } });
      return items;
    });
    void P;
  }

  PP.games.push({
    id: 'crowd-run', title: 'Critter Run', sub: 'Pick the bigger number!',
    colors: ['#4cc77f', '#1d8a56'], start, drawThumb,
    _test: { buildLevel, apply },
  });
})();
