/* Canvas card renderer. All positions are in millimetres; the context is scaled to the target DPI. */
(function () {
  const R = FG.R = {};
  const F = R.FONTS = {
    title: '"Alfa Slab One", Georgia, serif', head: 'Rye, Georgia, serif', ban: 'Oswald, "Arial Narrow", sans-serif',
    body: '"Crimson Pro", Georgia, serif', fell: '"IM Fell English", Georgia, serif', cin: 'Cinzel, Georgia, serif'
  };
  const INK = '#2a1a0a';

  R.fontsReady = async () => {
    const list = ['400 10px "Alfa Slab One"', '400 10px Rye', '700 10px Oswald', '500 10px Oswald', '400 10px "Crimson Pro"',
      '600 10px "Crimson Pro"', '700 10px "Crimson Pro"', 'italic 400 10px "Crimson Pro"', '400 10px "IM Fell English"',
      'italic 400 10px "IM Fell English"', '900 10px Cinzel', '700 10px Cinzel'];
    try { await Promise.all(list.map(f => document.fonts.load(f))); } catch (e) { /* fall back to system fonts */ }
  };

  /* ---------- helpers ---------- */
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  R.hash = hash; R.rng = rng;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  R.rgba = rgba; R.shade = shade;

  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  R.rr = rr;

  let noiseC = null;
  const noise = () => {
    if (noiseC) return noiseC;
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const d = x.createImageData(256, 256); const r = rng(7);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.floor(r() * 38); }
    x.putImageData(d, 0, 0); noiseC = c; return c;
  };
  const grain = (ctx, x, y, w, h, a = 1) => {
    const p = ctx.createPattern(noise(), 'repeat'); const s = ctx.getTransform().a || 1;
    if (p.setTransform) p.setTransform(new DOMMatrix().scale(1.4 / s));
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p; ctx.fillRect(x, y, w, h); ctx.restore();
  };
  const blotches = (ctx, x, y, w, h, seed, n, color, alpha) => {
    const r = rng(seed); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let i = 0; i < n; i++) {
      const cx = x + r() * w, cy = y + r() * h, rad = (0.08 + r() * 0.35) * Math.max(w, h);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, rgba(color, alpha * (0.3 + r() * 0.7))); g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  };
  const edgeBurn = (ctx, x, y, w, h, d, a, color = '#5a3a12') => {
    const sides = [[x, y, x, y + d, x, y, w, d], [x, y + h, x, y + h - d, x, y + h - d, w, d], [x, y, x + d, y, x, y, d, h], [x + w, y, x + w - d, y, x + w - d, y, d, h]];
    sides.forEach(([x0, y0, x1, y1, rx, ry, rw, rh]) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); });
  };
  R.grain = grain; R.blotches = blotches; R.edgeBurn = edgeBurn;

  const tornPath = (ctx, x, y, w, h, seed, amp = 0.5) => {
    const r = rng(seed); const step = 1.6; ctx.beginPath();
    const jit = () => (r() - 0.5) * 2 * amp;
    ctx.moveTo(x + jit(), y + jit());
    for (let t = step; t < w; t += step) ctx.lineTo(x + t, y + jit());
    for (let t = 0; t < h; t += step) ctx.lineTo(x + w + jit(), y + t);
    for (let t = w; t > 0; t -= step) ctx.lineTo(x + t, y + h + jit());
    for (let t = h; t > 0; t -= step) ctx.lineTo(x + jit(), y + t);
    ctx.closePath();
  };

  R.parchment = (ctx, x, y, w, h, seed, opt = {}) => {
    ctx.save();
    if (opt.torn) tornPath(ctx, x, y, w, h, seed, opt.amp || 0.45); else if (opt.r) rr(ctx, x, y, w, h, opt.r); else { ctx.beginPath(); ctx.rect(x, y, w, h); }
    if (opt.shadow) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 1.4 * (ctx.getTransform().a || 1); ctx.shadowOffsetY = 0.4 * (ctx.getTransform().a || 1); ctx.fillStyle = opt.base || '#ead7a6'; ctx.fill(); ctx.restore(); }
    ctx.clip();
    ctx.fillStyle = opt.base || '#ead7a6'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    blotches(ctx, x, y, w, h, seed, Math.round(8 + w * h / 120), '#9a7032', 0.22);
    blotches(ctx, x, y, w, h, seed + 9, 6, '#fff7dc', 0.35);
    grain(ctx, x, y, w, h, 0.9);
    edgeBurn(ctx, x, y, w, h, Math.min(w, h) * 0.12, opt.burn == null ? 0.38 : opt.burn);
    ctx.restore();
  };

  /* Deck frame textures */
  const stripes = (ctx, w, h, light, dark) => {
    for (let y = 0; y < h; y += 2.4) {
      const g = ctx.createLinearGradient(0, y, 0, y + 2.4);
      g.addColorStop(0, rgba(light, 0.35)); g.addColorStop(0.5, rgba(light, 0.05)); g.addColorStop(1, rgba(dark, 0.45));
      ctx.fillStyle = g; ctx.fillRect(0, y, w, 2.4);
    }
  };
  const bricks = (ctx, w, h, seed) => {
    const r = rng(seed); const bw = 9, bh = 4.2;
    for (let row = 0, y = 0; y < h; row++, y += bh) {
      for (let x = (row % 2) * -bw / 2; x < w; x += bw) {
        ctx.fillStyle = rgba(r() < 0.5 ? '#000000' : '#ffffff', 0.04 + r() * 0.08); ctx.fillRect(x + 0.35, y + 0.35, bw - 0.7, bh - 0.7);
      }
      ctx.fillStyle = 'rgba(40,15,5,.45)'; ctx.fillRect(0, y, w, 0.35);
      for (let x = (row % 2) * -bw / 2; x < w; x += bw) ctx.fillRect(x, y, 0.35, bh);
    }
  };
  const blocks = (ctx, w, h, seed, bw = 12, bh = 7) => {
    const r = rng(seed);
    for (let row = 0, y = 0; y < h; row++, y += bh) {
      for (let x = (row % 2) * -bw / 2; x < w; x += bw) {
        ctx.fillStyle = rgba(r() < 0.5 ? '#000000' : '#ffffff', 0.03 + r() * 0.08); ctx.fillRect(x + 0.4, y + 0.4, bw - 0.8, bh - 0.8);
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.35; ctx.strokeRect(x + 0.3, y + 0.3, bw - 0.6, bh - 0.6);
      }
    }
  };
  const foliage = (ctx, w, h, seed, col) => {
    const r = rng(seed);
    for (let i = 0; i < 140; i++) {
      const x = r() * w, y = r() * h, s = 1.5 + r() * 4, a = r() * Math.PI;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = rgba(r() < 0.5 ? '#000000' : col, 0.08 + r() * 0.12);
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  };

  R.frame = (ctx, w, h, deck, seed) => {
    const d = FG.DECKS[deck] || FG.DECKS.event;
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, d.frame); g.addColorStop(1, d.frame2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (deck === 'event' || deck === 'villainEvent') stripes(ctx, w, h, '#ffffff', '#000000');
    else if (deck === 'city') bricks(ctx, w, h, seed);
    else if (deck === 'adventure' || deck === 'artifact') blocks(ctx, w, h, seed);
    else if (deck === 'enemy' || deck === 'villain' || deck === 'gear') foliage(ctx, w, h, seed, '#b9d08a');
    ctx.restore();
    blotches(ctx, 0, 0, w, h, seed + 3, 10, '#000000', 0.35);
    grain(ctx, 0, 0, w, h, 1);
    edgeBurn(ctx, 0, 0, w, h, 4, 0.55, '#000000');
  };

  /* ---------- icons and images ---------- */
  const pathCache = new Map();
  R.icon = (ctx, name, x, y, size, color = INK, alpha = 1) => {
    const ds = (FG.ICONS || {})[name]; if (!ds) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 512, size / 512); ctx.fillStyle = color; ctx.globalAlpha *= alpha;
    ds.forEach(d => { let p = pathCache.get(d); if (!p) { p = new Path2D(d); pathCache.set(d, p); } ctx.fill(p); });
    ctx.restore();
  };
  const imgCache = new Map();
  R.loadImage = (src) => new Promise((res) => {
    if (!src) return res(null);
    const c = imgCache.get(src); if (c && c.complete) return res(c);
    const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; imgCache.set(src, im);
  });
  R.img = (src) => { const c = src && imgCache.get(src); return c && c.complete && c.naturalWidth ? c : null; };
  R.loadCard = async (card) => {
    const srcs = [card.art && card.art.src, card.back && card.back.art && card.back.art.src, card.emblemImg].filter(Boolean);
    await Promise.all(srcs.map(R.loadImage));
  };

  R.art = (ctx, art, x, y, w, h, icon, seed, opt = {}) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const im = R.img(art && art.src);
    if (im) {
      const z = Math.max(1, art.zoom || 1); const sc = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z;
      const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
      const ox = x + (w - dw) / 2 + (art.x || 0) * (dw - w) / 2, oy = y + (h - dh) / 2 + (art.y || 0) * (dh - h) / 2;
      ctx.drawImage(im, ox, oy, dw, dh);
      if (opt.sepia) { ctx.globalCompositeOperation = 'color'; ctx.fillStyle = 'rgba(150,110,50,.0)'; }
    } else {
      const base = opt.tint || '#c99a55';
      const g = ctx.createRadialGradient(x + w / 2, y + h * 0.95, 1, x + w / 2, y + h * 0.7, Math.max(w, h));
      g.addColorStop(0, shade(base, 0.45)); g.addColorStop(0.45, base); g.addColorStop(1, shade(base, -0.6));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      const cx = x + w / 2, cy = y + h * 0.95; ctx.fillStyle = 'rgba(255,240,200,.13)';
      for (let i = 0; i < 18; i++) { const a0 = Math.PI + i * Math.PI / 9, a1 = a0 + Math.PI / 18; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, Math.max(w, h) * 1.5, a0, a1); ctx.closePath(); ctx.fill(); }
      const s = Math.min(w, h) * 0.66; R.icon(ctx, icon || 'compass', cx - s / 2, y + (h - s) / 2 + h * 0.04, s, 'rgba(35,20,6,.82)');
      grain(ctx, x, y, w, h, 0.8);
    }
    edgeBurn(ctx, x, y, w, h, Math.min(w, h) * 0.08, 0.6, '#000000');
    ctx.restore();
    ctx.strokeStyle = 'rgba(10,6,2,.85)'; ctx.lineWidth = 0.5; ctx.strokeRect(x, y, w, h);
  };

  /* ---------- rich text ---------- */
  const SKILL_WORD = { combat: 'COMBAT', agility: 'AGILITY', cunning: 'CUNNING', lore: 'LORE' };
  const tokenize = (text) => {
    const out = []; let b = false, it = false; let buf = '';
    const push = () => { if (buf) { out.push({ t: buf, b, i: it }); buf = ''; } };
    const s = String(text || '');
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '*' && s[i + 1] === '*') { push(); b = !b; i++; continue; }
      if (c === '*') { push(); it = !it; continue; }
      if (c === '{') { const j = s.indexOf('}', i); if (j > i) { const tag = s.slice(i + 1, j).toLowerCase(); push();
        if (SKILL_WORD[tag]) out.push({ t: SKILL_WORD[tag], b: true, i: false, color: FG.SKILLS[tag].color, skill: true });
        else if (tag === 'x') out.push({ icon: 'x' });
        else if (tag === 'glory') out.push({ t: 'GLORY', b: true, color: '#2e5b9a' });
        else if (tag === 'fortune') out.push({ t: 'FORTUNE', b: true, color: '#9a6a00' });
        else out.push({ t: '{' + tag + '}', b, i: it });
        i = j; continue; } }
      if (c === '\n') { push(); out.push({ br: true }); continue; }
      buf += c;
    }
    push(); return out;
  };
  const fontOf = (fam, size, b, i, weightB = 700) => `${i ? 'italic ' : ''}${b ? weightB : 400} ${size}px ${fam}`;

  /* Returns {lines:[{words:[...], w}], h} */
  R.layout = (ctx, text, maxW, o) => {
    const size = o.size, fam = o.family || F.body, lh = size * (o.lh || 1.16);
    const toks = tokenize(text); const words = [];
    toks.forEach(tk => {
      if (tk.br) { words.push({ br: true }); return; }
      if (tk.icon) { words.push({ icon: tk.icon, w: size * 0.95, glue: false }); return; }
      const parts = tk.t.split(/(\s+)/);
      parts.forEach(p => { if (p === '') return; if (/^\s+$/.test(p)) words.push({ space: true }); else words.push({ t: p, b: tk.b || o.bold, i: tk.i || o.italic, color: tk.color }); });
    });
    const lines = []; let cur = { words: [], w: 0 }; let pendingSpace = false;
    const spaceW = (() => { ctx.font = fontOf(fam, size, false, o.italic); return ctx.measureText(' ').width; })();
    words.forEach(wd => {
      if (wd.br) { lines.push(cur); cur = { words: [], w: 0 }; pendingSpace = false; return; }
      if (wd.space) { pendingSpace = cur.words.length > 0; return; }
      if (wd.t != null) { ctx.font = fontOf(wd.color && wd.b ? F.ban : fam, wd.color && wd.b ? size * 0.86 : size, wd.b, wd.i, wd.color ? 700 : (o.weightB || 700)); wd.w = ctx.measureText(wd.t).width; wd.font = ctx.font; }
      const add = (pendingSpace ? spaceW : 0) + wd.w;
      if (cur.words.length && cur.w + add > maxW) { lines.push(cur); cur = { words: [], w: 0 }; pendingSpace = false; }
      wd.lead = pendingSpace && cur.words.length ? spaceW : 0; cur.words.push(wd); cur.w += wd.lead + wd.w; pendingSpace = false;
    });
    lines.push(cur);
    return { lines, h: lines.length * lh, lh, size };
  };
  R.drawLayout = (ctx, L, x, y, w, o) => {
    ctx.textBaseline = 'alphabetic';
    L.lines.forEach((ln, i) => {
      let cx = o.align === 'left' ? x : o.align === 'right' ? x + w - ln.w : x + (w - ln.w) / 2;
      const by = y + i * L.lh + L.size * 0.86;
      ln.words.forEach(wd => {
        cx += wd.lead || 0;
        if (wd.icon === 'x') successMark(ctx, cx + wd.w / 2, by - L.size * 0.33, L.size * 0.78);
        else { ctx.font = wd.font; ctx.fillStyle = wd.color || o.color || INK; ctx.fillText(wd.t, cx, by); }
        cx += wd.w;
      });
    });
  };
  R.fit = (ctx, text, box, o) => {
    let size = o.size; let L;
    for (; size >= (o.min || size * 0.55); size -= 0.1) { L = R.layout(ctx, text, box.w, Object.assign({}, o, { size })); if (L.h <= box.h) break; }
    const y = o.valign === 'middle' ? box.y + (box.h - L.h) / 2 : o.valign === 'bottom' ? box.y + box.h - L.h : box.y;
    R.drawLayout(ctx, L, box.x, y, box.w, o); return L;
  };

  /* Single line text shrunk to width, with optional outline */
  R.line = (ctx, text, x, y, maxW, o) => {
    let size = o.size; ctx.font = `${o.weight || 400} ${size}px ${o.family}`;
    while (ctx.measureText(text).width > maxW && size > o.size * 0.4) { size -= 0.1; ctx.font = `${o.weight || 400} ${size}px ${o.family}`; }
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    if (o.letter && 'letterSpacing' in ctx) ctx.letterSpacing = o.letter + 'px';
    if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || size * 0.22; ctx.strokeText(text, x, y); }
    if (o.shadow) { ctx.save(); ctx.fillStyle = o.shadow; ctx.fillText(text, x + size * 0.05, y + size * 0.07); ctx.restore(); }
    ctx.fillStyle = o.color || INK; ctx.fillText(text, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; return size;
  };

  /* ---------- game glyphs ---------- */
  const successMark = R.successMark = (ctx, cx, cy, s) => {
    ctx.save(); ctx.translate(cx, cy); ctx.lineCap = 'round';
    const draw = (col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-s * 0.36, -s * 0.36); ctx.lineTo(s * 0.36, s * 0.36); ctx.moveTo(s * 0.36, -s * 0.36); ctx.lineTo(-s * 0.36, s * 0.36); ctx.stroke(); };
    draw('#f4ead0', s * 0.34); draw('#24467e', s * 0.2);
    ctx.fillStyle = '#24467e'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a * s * 0.4, b * s * 0.4, s * 0.09, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  };

  const pill = (ctx, x, y, w, h, c1, c2) => {
    rr(ctx, x, y, w, h, h / 2); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(c1, 0.25)); g.addColorStop(0.5, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(20,10,2,.85)'; ctx.lineWidth = 0.3; ctx.stroke();
  };
  R.pill = pill;
  const disc = (ctx, cx, cy, r, fill = '#f1e2b8', stroke = '#2a1a0a') => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, shade(fill, 0.4)); g.addColorStop(1, shade(fill, -0.15)); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = stroke; ctx.stroke();
  };
  R.disc = disc;

  /* Draws a test centred at cx. Returns width (measure only when draw is false). */
  R.test = (ctx, t, cx, cy, h, draw = true) => {
    if (!t) return 0;
    let label, c1, c2;
    if (t.skill === 'sneak') { label = 'SNEAK: SEARCH'; c1 = '#5b5348'; c2 = '#2c2721'; }
    else if (t.skill === 'custom') { label = (t.label || 'TEST').toUpperCase() + ':'; c1 = '#7a5a2a'; c2 = '#3d2a10'; }
    else { const s = FG.SKILLS[t.skill] || FG.SKILLS.combat; label = s.label.toUpperCase() + ':'; c1 = s.color; c2 = s.dark; }
    const fs = h * 0.56; ctx.font = `700 ${fs}px ${F.ban}`; const lw = ctx.measureText(label).width + h * 0.9;
    const r = h * 0.62; const succ = t.skill === 'sneak' ? 0 : Math.max(0, Math.min(6, t.succ || 1));
    const xw = h * 0.78; let note = t.note ? ' ' + t.note : '';
    ctx.font = `italic 400 ${h * 0.55}px ${F.body}`; const nw = note ? ctx.measureText(note).width : 0;
    const total = lw - r * 0.35 + r * 2 + (succ ? h * 0.25 + succ * xw : 0) + nw;
    if (!draw) return total;
    let x = cx - total / 2;
    pill(ctx, x, cy - h / 2, lw, h, c1, c2);
    R.line(ctx, label, x + (lw - r * 0.35) / 2, cy + h * 0.03, lw - h * 0.6, { size: fs, family: F.ban, weight: 700, color: '#fff8e6', stroke: 'rgba(0,0,0,.55)', strokeW: fs * 0.16 });
    x += lw - r * 0.35;
    disc(ctx, x + r, cy, r);
    const txt = t.skill === 'sneak' ? String(t.target || 3) : `${t.target || 5}+`;
    R.line(ctx, txt, x + r, cy + h * 0.04, r * 1.6, { size: h * 0.62, family: F.title, color: INK });
    x += r * 2 + h * 0.25;
    for (let i = 0; i < succ; i++) { successMark(ctx, x + xw / 2, cy, h * 0.72); x += xw; }
    if (note) { ctx.font = `italic 400 ${h * 0.55}px ${F.body}`; ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(note, x, cy); ctx.textBaseline = 'alphabetic'; }
    return total;
  };

  R.coin = (ctx, cx, cy, r, text) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); g.addColorStop(0, '#fff1a8'); g.addColorStop(0.55, '#d9a521'); g.addColorStop(1, '#7a5206');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#4a3104'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.lineWidth = r * 0.05; ctx.strokeStyle = 'rgba(90,60,5,.7)'; ctx.stroke();
    R.line(ctx, String(text), cx, cy + r * 0.06, r * 1.5, { size: r * 1.05, family: F.title, color: '#fff7d6', stroke: '#5a3a04', strokeW: r * 0.16 });
  };
  R.shield = (ctx, cx, cy, s, text) => {
    ctx.save(); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.bezierCurveTo(s * 0.45, -s * 0.5, s * 0.5, -s * 0.2, s * 0.42, s * 0.1); ctx.bezierCurveTo(s * 0.32, s * 0.38, s * 0.1, s * 0.5, 0, s * 0.6);
    ctx.bezierCurveTo(-s * 0.1, s * 0.5, -s * 0.32, s * 0.38, -s * 0.42, s * 0.1); ctx.bezierCurveTo(-s * 0.5, -s * 0.2, -s * 0.45, -s * 0.5, 0, -s * 0.55); ctx.closePath();
    const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, '#d8492f'); g.addColorStop(1, '#6e130b');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = s * 0.06; ctx.strokeStyle = '#2a0c05'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,180,.45)'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(0, -s * 0.42); ctx.lineTo(0, s * 0.45); ctx.stroke();
    ctx.restore();
    if (text != null) R.line(ctx, String(text), cx, cy + s * 0.02, s * 0.7, { size: s * 0.5, family: F.title, color: '#fff3dc', stroke: '#2a0c05', strokeW: s * 0.09 });
  };
  R.badge = (ctx, cx, cy, r, icon, deck, opt = {}) => {
    const d = FG.DECKS[deck] || FG.DECKS.danger;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); g.addColorStop(0, opt.fill || shade(d.frame, 0.25)); g.addColorStop(1, opt.fill2 || d.frame2);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = '#c9a24a'; ctx.stroke(); ctx.lineWidth = r * 0.05; ctx.strokeStyle = '#2a1a0a'; ctx.stroke();
    if (opt.img) { const im = R.img(opt.img); if (im) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2); ctx.clip(); const s = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight); ctx.drawImage(im, cx - im.naturalWidth * s / 2, cy - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); ctx.restore(); return; } }
    if (opt.text) { R.line(ctx, opt.text, cx, cy + r * 0.06, r * 1.6, { size: r * 1.2, family: F.title, color: opt.color || '#fff', stroke: '#2a0c05', strokeW: r * 0.18 }); return; }
    const s = r * 1.3; R.icon(ctx, icon, cx - s / 2, cy - s / 2, s, opt.color || '#f6e7c1');
  };
  R.secret = (ctx, cx, cy, r) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#b01e15'; ctx.fill(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = '#f2e0b0'; ctx.stroke();
    R.line(ctx, '!', cx, cy + r * 0.08, r, { size: r * 1.5, family: F.title, color: '#fff' });
  };
  R.shuffle = (ctx, cx, cy, s, col = 'rgba(255,240,210,.85)') => R.icon(ctx, 'anticlockwise-rotation', cx - s / 2, cy - s / 2, s, col);

  R.plate = (ctx, x, y, w, h, opt = {}) => {
    ctx.save(); rr(ctx, x, y, w, h, Math.min(1.2, h / 4));
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = (ctx.getTransform().a || 1) * 1; ctx.shadowOffsetY = (ctx.getTransform().a || 1) * 0.3;
    const g = ctx.createLinearGradient(0, y, 0, y + h); (opt.stops || [[0, '#f5e6bb'], [0.5, '#dcc08a'], [1, '#b28f55']]).forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, Math.min(1.2, h / 4)); ctx.clip(); grain(ctx, x, y, w, h, 0.8); blotches(ctx, x, y, w, h, R.hash(x + ',' + y), 4, '#7a5520', 0.25); ctx.restore();
    rr(ctx, x, y, w, h, Math.min(1.2, h / 4)); ctx.lineWidth = 0.45; ctx.strokeStyle = opt.edge || '#2a1a0a'; ctx.stroke();
    rr(ctx, x + 0.6, y + 0.6, w - 1.2, h - 1.2, Math.min(0.8, h / 5)); ctx.lineWidth = 0.2; ctx.strokeStyle = 'rgba(255,250,230,.6)'; ctx.stroke();
  };

  R.banner = (ctx, x, y, w, h, words, style = 'dark') => {
    const dark = style === 'dark';
    R.plate(ctx, x, y, w, h, { stops: dark ? [[0, '#4a3a22'], [0.5, '#2a1f10'], [1, '#160f06']] : [[0, '#fff1a8'], [0.5, '#e7c043'], [1, '#a8780f']], edge: dark ? '#c9a24a' : '#3a2604' });
    const text = (Array.isArray(words) ? words : String(words || '').split(',')).map(s => s.trim()).filter(Boolean).join(' • ').toUpperCase();
    R.line(ctx, text, x + w / 2, y + h / 2 + h * 0.04, w - h, { size: h * 0.6, family: F.ban, weight: 700, color: dark ? '#f6e4b3' : '#2a1a0a', letter: 0.15 });
  };

  R.titlePlate = (ctx, x, y, w, h, text, opt = {}) => {
    R.plate(ctx, x, y, w, h, opt);
    R.line(ctx, text || '', x + w / 2, y + h / 2 + h * 0.05, w - h * 0.6, { size: h * 0.58, family: F.title, color: '#fffaf0', stroke: '#2a1408', strokeW: h * 0.13 });
  };

  R.crate = (ctx, x, y, s, label, value) => {
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(-0.06);
    const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, '#c9a06a'); g.addColorStop(1, '#7b5428');
    ctx.fillStyle = g; ctx.fillRect(-s / 2, -s / 2, s, s); grain(ctx, -s / 2, -s / 2, s, s, 1);
    ctx.strokeStyle = 'rgba(60,35,10,.5)'; ctx.lineWidth = s * 0.012; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2 + i * s / 5); ctx.lineTo(s / 2, -s / 2 + i * s / 5); ctx.stroke(); }
    ctx.lineWidth = s * 0.1; ctx.strokeStyle = '#4a2d10'; ctx.strokeRect(-s / 2 + s * 0.05, -s / 2 + s * 0.05, s * 0.9, s * 0.9);
    ctx.lineWidth = s * 0.03; ctx.strokeStyle = '#1e1206'; ctx.strokeRect(-s / 2, -s / 2, s, s);
    R.line(ctx, label, 0, -s * 0.3, s * 0.8, { size: s * 0.15, family: F.ban, weight: 700, color: '#fff3d6', stroke: '#2a1408', strokeW: s * 0.035 });
    R.line(ctx, String(value), 0, s * 0.1, s * 0.8, { size: s * 0.55, family: F.title, color: '#1e1206', stroke: '#e8cf9a', strokeW: s * 0.04 });
    ctx.restore();
  };

  R.sphere = (ctx, cx, cy, r, color, value, label, labelPos = 'top') => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r); g.addColorStop(0, shade(color, 0.55)); g.addColorStop(0.5, color); g.addColorStop(1, shade(color, -0.55));
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#120a04'; ctx.stroke();
    R.line(ctx, String(value), cx, cy + r * 0.07, r * 1.6, { size: r * 1.15, family: F.title, color: '#fffaf0', stroke: '#1a0d04', strokeW: r * 0.16 });
    if (label) R.line(ctx, label.toUpperCase(), cx, labelPos === 'top' ? cy - r * 1.45 : cy + r * 1.45, r * 4, { size: r * 0.55, family: F.ban, weight: 700, color: '#fff3d6', stroke: '#1a0d04', strokeW: r * 0.12 });
  };

  /* ---------- panel content blocks ---------- */
  const measureBlock = (ctx, b, w, k) => {
    switch (b.kind) {
      case 'glory': return 5.6 * k;
      case 'heading': return 4 * k * (b.scale || 1);
      case 'text': { const L = R.layout(ctx, b.text, w, { size: (b.size || 2.9) * k, family: b.family || F.body, italic: b.italic, lh: b.lh || 1.12 }); b._L = L; return L.h + 0.6 * k; }
      case 'test': return 5.8 * k;
      case 'join': return 3.2 * k;
      case 'gap': return (b.h || 1) * k;
      case 'stats': return 4 * k * Math.ceil(b.items.length / (b.cols || 2));
      case 'bonuses': return 7.5 * k;
      default: return 0;
    }
  };
  const drawBlock = (ctx, b, x, y, w, k, h) => {
    switch (b.kind) {
      case 'glory': R.line(ctx, `GLORY: ${b.value}`, x + w / 2, y + h / 2, w, { size: 4.6 * k, family: F.title, color: '#2c5f9e', stroke: '#f6ecd2', strokeW: 0.6 * k, shadow: 'rgba(20,30,60,.35)' }); break;
      case 'heading': R.line(ctx, b.text, x + w / 2, y + h / 2, w, { size: 3.3 * k * (b.scale || 1), family: b.family || F.title, color: b.color || '#a3170f', stroke: b.stroke || '#f6ecd2', strokeW: 0.5 * k }); break;
      case 'text': R.drawLayout(ctx, b._L, x, y + 0.3 * k, w, { align: b.align || 'center', color: b.color }); break;
      case 'test': { const tw = R.test(ctx, b.test, 0, 0, 4.6 * k, false); const kk = tw > w ? w / tw : 1; R.test(ctx, b.test, x + w / 2, y + h / 2, 4.6 * k * kk); break; }
      case 'join': R.line(ctx, b.word, x + w / 2, y + h / 2, w, { size: 2.9 * k, family: F.fell, color: INK }); break;
      case 'stats': {
        const cols = b.cols || 2, cw = w / cols;
        b.items.forEach(([l, v], i) => {
          const cx = x + (i % cols) * cw, cy = y + Math.floor(i / cols) * 4 * k + 2 * k;
          ctx.font = `700 ${2.9 * k}px ${F.ban}`; const lw = ctx.measureText(l + ': ').width; ctx.font = `400 ${3.6 * k}px ${F.title}`; const vw = ctx.measureText(String(v)).width;
          const sx = cx + (cw - lw - vw) / 2; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.font = `700 ${2.9 * k}px ${F.ban}`; ctx.fillText(l + ': ', sx, cy);
          ctx.font = `400 ${3.6 * k}px ${F.title}`; ctx.fillStyle = '#7a1a10'; ctx.fillText(String(v), sx + lw, cy + 0.15 * k); ctx.textBaseline = 'alphabetic';
        }); break;
      }
      case 'bonuses': {
        const n = b.items.length, sp = Math.min(13 * k, w / Math.max(1, n)); let cx = x + w / 2 - sp * (n - 1) / 2;
        b.items.forEach(it => { const s = FG.SKILLS[it.skill] || FG.SKILLS.combat; R.sphere(ctx, cx, y + 4.4 * k, 2.4 * k, s.color, (it.value > 0 ? '+' : '') + it.value, s.label, 'top'); cx += sp; });
        break;
      }
    }
  };
  R.blocks = (ctx, blocks, box, valign = 'middle') => {
    let k, hs, total;
    for (k = 1.35; k >= 0.5; k -= 0.04) { hs = blocks.map(b => measureBlock(ctx, b, box.w, k)); total = hs.reduce((a, b) => a + b, 0); if (total <= box.h) break; }
    let y = valign === 'top' ? box.y : box.y + (box.h - total) / 2;
    blocks.forEach((b, i) => { drawBlock(ctx, b, box.x, y, box.w, k, hs[i]); y += hs[i]; });
  };

  const testBlocks = (c) => {
    const out = []; const tests = (c.tests || []).filter(t => t && t.skill);
    tests.forEach((t, i) => { if (i) out.push({ kind: 'join', word: c.testJoin === 'and' ? 'and' : 'or' }); out.push({ kind: 'test', test: t }); });
    const f = c.fight || {};
    if (f.mode === 'draw' || f.mode === 'stats') {
      if (tests.length) out.push({ kind: 'join', word: c.testJoin === 'and' ? 'and' : 'or' });
      if (f.mode === 'draw') out.push({ kind: 'text', text: `**FIGHT** – Draw ${/^[aeiou]/i.test(f.deck || 'E') ? 'an' : 'a'} **${f.deck || 'Enemies'}** card${f.extra ? '. ' + f.extra : '.'}`, size: 2.9 });
      else {
        out.push({ kind: 'heading', text: f.name ? `FIGHT: ${f.name.toUpperCase()}` : 'FIGHT', scale: 0.8, color: INK });
        out.push({ kind: 'stats', items: [['Fight Dice', f.dice || 3], ['Wounds', f.wounds || 3]].concat(f.defense ? [['Defense', f.defense]] : []), cols: f.defense ? 3 : 2 });
        if (f.escape && f.escape.skill) { out.push({ kind: 'text', text: '**ESCAPE:**', size: 2.5 }); out.push({ kind: 'test', test: f.escape }); }
        if (f.extra) out.push({ kind: 'text', text: f.extra, size: 2.6 });
      }
    }
    return out;
  };

  /* ---------- portrait layout ---------- */
  const footer = (ctx, c, W, H, opt = {}) => {
    const t = ['Fan-made', c.set].filter(Boolean).join(' · ');
    ctx.font = `400 1.75px ${F.body}`; ctx.fillStyle = 'rgba(255,240,210,.78)'; ctx.textBaseline = 'middle';
    ctx.fillText(t, 4, H - 2.05); if (c.author) { ctx.textAlign = 'right'; ctx.fillText(c.author, W - (opt.shuffle ? 8 : 4), H - 2.05); ctx.textAlign = 'left'; }
    ctx.textBaseline = 'alphabetic';
    if (opt.shuffle) R.shuffle(ctx, W - 5, H - 2.1, 2.6);
  };

  const portrait = (ctx, c, s, opt) => {
    const W = 63.5, H = 88.9, seed = R.hash(c.id + (opt.side || ''));
    R.frame(ctx, W, H, opt.deck, seed);
    const artY = 12.4, artH = opt.artH || 33;
    R.art(ctx, s.art, 4.2, artY, W - 8.4, artH, s.icon, seed, { tint: opt.tint });
    // text panel
    const pY = artY + artH + 3.2, pH = H - pY - 4.4;
    R.parchment(ctx, 4.2, pY - 1.2, W - 8.4, pH + 1.2, seed + 1, { torn: true, shadow: true });
    R.titlePlate(ctx, 3.2, 2.6, W - 6.4, 8.6, s.name, opt.plate || {});
    if (opt.corners) { R.badge(ctx, 5.4, 6.9, 4.4, opt.corners, opt.deck, opt.cornerOpt || {}); R.badge(ctx, W - 5.4, 6.9, 4.4, opt.corners, opt.deck, opt.cornerOpt || {}); }
    if (opt.leftBadge) opt.leftBadge(5.4, 6.9);
    if (opt.rightBadge) opt.rightBadge(W - 5.4, 6.9);
    const kw = opt.keywords != null ? opt.keywords : s.keywords;
    if (kw) R.banner(ctx, 7.2, artY + artH - 3.2, W - 14.4, 5.6, kw, opt.bannerStyle || 'dark');
    footer(ctx, c, W, H, { shuffle: opt.shuffle });
    return { x: 6.2, y: pY + 2.4, w: W - 12.4, h: pH - 3.4, W, H };
  };

  const flavour = (t, size = 2.75) => t ? { kind: 'text', text: t, family: F.fell, italic: true, size } : null;
  const body = (t, size = 2.95) => t ? { kind: 'text', text: t, size } : null;
  const clean = (a) => a.filter(Boolean);

  const T = R.types = {};
  T.danger = (ctx, c, side) => {
    const back = side === 'back'; const s = back ? Object.assign({ id: c.id }, c.back || {}) : c;
    const shieldBadge = (x, y) => { R.badge(ctx, x, y, 4.4, null, 'danger', { text: ' ' }); R.shield(ctx, x, y + 0.2, 6.2); };
    const box = portrait(ctx, c, s, { deck: back ? 'cliffhanger' : 'danger', side, corners: back ? 'skull-crossed-bones' : null,
      leftBadge: back ? null : shieldBadge, rightBadge: back ? null : shieldBadge, bannerStyle: back ? 'gold' : 'dark', tint: back ? '#c97a45' : '#c99a55',
      keywords: s.keywords || (back ? 'Cliffhanger' : 'Danger') });
    R.blocks(ctx, clean([s.glory ? { kind: 'glory', value: s.glory } : null, flavour(s.flavour), { kind: 'gap', h: 0.6 }, ...testBlocks(s), body(s.text, 2.8)]), box);
  };
  const eventLike = (deck) => (ctx, c) => {
    const box = portrait(ctx, c, c, { deck, keywords: c.keywords || FG.DECKS[deck].label, shuffle: c.shuffle, tint: deck === 'villainEvent' ? '#b0573f' : '#a9a28e' });
    const heads = [];
    if (c.playImmediately) heads.push({ kind: 'heading', text: 'PLAY IMMEDIATELY', color: '#b0170e' });
    if (c.remains) heads.push({ kind: 'heading', text: 'REMAINS IN PLAY', color: '#24467e', scale: 0.85 });
    R.blocks(ctx, clean([...heads, body(c.text, 3.05), c.flavour ? { kind: 'gap', h: 1 } : null, flavour(c.flavour)]), box);
  };
  T.event = eventLike('event');
  T.villainEvent = eventLike('villainEvent');
  T.city = (ctx, c) => {
    const box = portrait(ctx, c, c, { deck: 'city', keywords: c.keywords || 'City', tint: '#b97a55',
      leftBadge: c.secret ? (x, y) => R.secret(ctx, x, y, 3.9) : null });
    R.blocks(ctx, clean([c.glory ? { kind: 'glory', value: c.glory } : null, flavour(c.flavour), ...testBlocks(c), body(c.text, 2.85)]), box);
  };
  T.enemy = (ctx, c) => {
    const kw = (c.escorted ? 'Escorted, ' : '') + (c.keywords || 'Enemy');
    const box = portrait(ctx, c, c, { deck: 'enemy', keywords: kw, tint: '#8c9a5e', artH: 34 });
    const escH = c.escape && c.escape.skill ? 6 : 0;
    const stats = [['Fight Dice', c.dice != null ? c.dice : 3], ['Wounds', c.wounds || 1]]; if (c.defense) stats.push(['Defense', c.defense]);
    R.blocks(ctx, clean([c.glory ? { kind: 'glory', value: c.glory } : null, { kind: 'stats', items: stats, cols: stats.length }, body(c.text, 2.8)]), { x: box.x, y: box.y, w: box.w, h: box.h - escH });
    if (escH) {
      const y = box.y + box.h - escH + 0.6; R.plate(ctx, box.x - 1, y, box.w + 2, 5.4, { stops: [[0, '#6b5a3a'], [1, '#2e2414']], edge: '#c9a24a' });
      ctx.font = `700 2.6px ${F.ban}`; const lw = ctx.measureText('ESCAPE: ').width; const tw = R.test(ctx, c.escape, 0, 0, 4, false);
      const k = Math.min(1, (box.w - 2 - lw) / tw); const sx = box.x + (box.w - lw - tw * k) / 2;
      R.line(ctx, 'ESCAPE:', sx, y + 2.75, lw, { size: 2.6, family: F.ban, weight: 700, color: '#ffe9b0', align: 'left' });
      R.test(ctx, c.escape, sx + lw + tw * k / 2, y + 2.7, 4 * k);
    }
  };
  T.villain = (ctx, c) => {
    const W = 63.5, H = 88.9, seed = R.hash(c.id);
    R.frame(ctx, W, H, 'villain', seed);
    R.art(ctx, c.art, 4.2, 4, W - 8.4, 44, c.icon, seed, { tint: '#7f8f6a' });
    R.titlePlate(ctx, 10.5, 2.6, W - 14, 8, c.name);
    if (c.subtitle) R.line(ctx, c.subtitle.toUpperCase(), W - 5.5, 13.2, 34, { size: 2.6, family: F.ban, weight: 700, color: '#ffd9c9', stroke: '#3a0905', strokeW: 0.55, align: 'right' });
    R.badge(ctx, 7, 6.8, 5, c.emblem || 'skull-crossed-bones', 'villain', { fill: '#e8cf7a', fill2: '#9b7a24', color: '#7a110b', img: c.emblemImg });
    R.sphere(ctx, W - 8.8, 22, 3.6, '#5b8f2e', c.search != null ? c.search : 3, 'Search');
    R.sphere(ctx, W - 8.8, 36, 3.6, '#a52619', c.combat != null ? c.combat : 3, 'Combat');
    const pY = 51.5; R.parchment(ctx, 4.2, pY - 1, W - 8.4, H - pY - 3.4, seed + 1, { torn: true, shadow: true });
    R.banner(ctx, 6, 45.6, W - 12, 5.4, c.keywords || 'Villain');
    const ab = (c.abilities || []).filter(a => a && (a.name || a.text)).map(a => `${a.name ? '**' + a.name.toUpperCase() + '** – ' : ''}${a.text || ''}`).join('\n');
    R.blocks(ctx, clean([Object.assign(body(ab, 2.75) || {}, { align: 'left' })]).filter(b => b.text), { x: 6.4, y: pY + 1.2, w: W - 30, h: H - pY - 7.5 }, 'top');
    R.crate(ctx, W - 21, H - 23.5, 15.5, 'WOUNDS', c.wounds || 6);
    R.pill(ctx, W - 22.5, H - 8.6, 15, 4, '#6b5a3a', '#2e2414');
    R.line(ctx, `DEFENSE: ${c.defense || 0}`, W - 15, H - 6.5, 13.5, { size: 2.4, family: F.ban, weight: 700, color: '#ffe9b0' });
    footer(ctx, c, W, H);
  };
  const kit = (deck, tint) => (ctx, c) => {
    const opt = { deck, keywords: c.keywords || FG.DECKS[deck].label, tint };
    if (c.activate) opt.rightBadge = (x, y) => R.badge(ctx, x, y, 3.9, 'lightning-arc', deck, { fill: '#f0d37a', fill2: '#a77d12', color: '#3a2604' });
    if (deck === 'common' && c.cost != null) opt.leftBadge = (x, y) => (c.currency === 'Fortune' ? R.coin(ctx, x, y, 4.2, c.cost) : R.badge(ctx, x, y, 4.2, null, deck, { fill: '#5d8ed1', fill2: '#1d3f75', text: String(c.cost) }));
    const box = portrait(ctx, c, c, opt);
    const bon = (c.bonuses || []).filter(b => b && b.skill && b.value);
    const loyH = deck === 'ally' && c.loyalty != null && c.loyalty !== '' ? 5 : 0;
    const blocksArr = clean([bon.length ? { kind: 'bonuses', items: bon } : null, c.immobile ? { kind: 'heading', text: 'IMMOBILE', scale: 0.8, color: '#5a3a12' } : null, body(c.text, 2.95), flavour(c.flavour)]);
    R.blocks(ctx, blocksArr, { x: box.x, y: box.y, w: box.w, h: box.h - loyH });
    if (loyH) {
      R.pill(ctx, box.x - 0.5, box.y + box.h - 4.3, 21, 4.4, '#8f4a2a', '#4c2210');
      R.line(ctx, `LOYALTY: ${c.loyalty}`, box.x + 10, box.y + box.h - 2.05, 19, { size: 2.5, family: F.ban, weight: 700, color: '#fff0d0' });
    }
  };
  T.gear = kit('gear', '#8fa069');
  T.ally = kit('ally', '#b98a62');
  T.common = kit('common', '#b8a07a');
  T.mission = (ctx, c) => {
    const box = portrait(ctx, c, c, { deck: 'mission', keywords: 'Personal Mission', tint: '#9b86a8' });
    R.blocks(ctx, clean([{ kind: 'heading', text: 'OBJECTIVE', scale: 0.85, color: '#5e2a78' }, body(c.objective, 3), { kind: 'gap', h: 1 },
      { kind: 'heading', text: 'REWARD', scale: 0.85, color: '#5e2a78' }, body(c.reward, 3), c.flavour ? { kind: 'gap', h: 1 } : null, flavour(c.flavour)]), box);
  };
  T.location = (ctx, c) => {
    const box = portrait(ctx, c, c, { deck: 'location', keywords: [c.region, c.spaceType].filter(Boolean).join(', ') || 'Location', tint: '#7fa3a0', artH: 40 });
    R.blocks(ctx, clean([{ kind: 'heading', text: (c.name || '').toUpperCase(), scale: 1.1, color: '#123a40', family: F.cin }, body(c.text, 2.9)]), box);
  };

  /* ---------- landscape artifact and adventure ---------- */
  const landscape = (ctx, c, deck, opt) => {
    const W = 88.9, H = 63.5, seed = R.hash(c.id);
    R.frame(ctx, W, H, deck, seed);
    R.art(ctx, c.art, 4, 11, 69.5, 37, c.icon, seed, { tint: opt.tint });
    R.titlePlate(ctx, 8, 2.6, 61, 7.6, c.name);
    const slots = (opt.slots || []).slice(0, 4);
    for (let i = 0; i < 4; i++) {
      const x = 76, y = 11 + i * 9.4; const on = !!slots[i];
      R.rr(ctx, x, y, 8.6, 8.6, 1); ctx.fillStyle = on ? '#f4ead2' : 'rgba(255,240,200,.18)'; ctx.fill(); ctx.lineWidth = 0.45; ctx.strokeStyle = on ? '#1e1206' : 'rgba(0,0,0,.4)'; ctx.stroke();
      if (on) R.icon(ctx, slots[i], x + 1.1, y + 1.1, 6.4, i === 0 && opt.firstRed ? '#9e1a10' : '#1e1206');
    }
    R.parchment(ctx, 17, 49.5, W - 21, 10.6, seed + 2, { torn: true, shadow: true, burn: 0.3 });
    footer(ctx, c, W, H);
    return { W, H, text: { x: 19, y: 50.3, w: W - 25, h: 9 }, badge: { x: 10.5, y: 53.5 } };
  };
  T.artifact = (ctx, c) => {
    const slots = (c.slots || []).slice(); if (c.temple && !slots.includes('egyptian-temple')) slots.unshift('egyptian-temple');
    const L = landscape(ctx, c, 'artifact', { slots, tint: '#c9a24a', firstRed: c.temple });
    R.coin(ctx, L.badge.x, L.badge.y, 6.8, c.fortune != null && c.fortune !== '' ? c.fortune : '?');
    let txt = c.text || '';
    if (c.temple) txt = `**TEMPLE:** place ${c.templeFortune || 0} {fortune} here.${txt ? '\n' + txt : ''}`;
    const escH = c.temple && c.escape && c.escape.skill ? 4.4 : 0;
    R.fit(ctx, txt, { x: L.text.x, y: L.text.y, w: L.text.w, h: L.text.h - escH }, { size: 2.7, min: 1.7, valign: 'middle', align: 'center' });
    if (escH) { ctx.font = `700 2.3px ${F.ban}`; const lw = ctx.measureText('ESCAPE: ').width; const tw = R.test(ctx, c.escape, 0, 0, 3.4, false); const sx = L.text.x + (L.text.w - lw - tw) / 2;
      R.line(ctx, 'ESCAPE:', sx, L.text.y + L.text.h - 2, lw, { size: 2.3, family: F.ban, weight: 700, color: INK, align: 'left' }); R.test(ctx, c.escape, sx + lw + tw / 2, L.text.y + L.text.h - 2, 3.4); }
  };
  T.adventure = (ctx, c) => {
    const L = landscape(ctx, c, 'adventure', { slots: c.terrain || [], tint: '#9c9177' });
    R.shield(ctx, L.badge.x, L.badge.y, 13, c.danger || 3);
    R.fit(ctx, c.text || '', L.text, { size: 2.7, min: 1.7, valign: 'middle', align: 'center' });
  };

  /* ---------- hero sheet ---------- */
  T.hero = (ctx, c) => {
    const W = 203.2, H = 135.5, seed = R.hash(c.id);
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2f4a36'); g.addColorStop(1, '#16241a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(200,220,170,.13)'; ctx.lineWidth = 0.5;
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.ellipse(W / 2, H / 2, Math.abs(i) * 18 + 1, H * 0.9, 0, 0, Math.PI * 2); ctx.stroke(); }
    for (let j = 1; j < 8; j++) { ctx.beginPath(); ctx.moveTo(0, j * H / 8); ctx.bezierCurveTo(W / 3, j * H / 8 - 6, W * 2 / 3, j * H / 8 + 6, W, j * H / 8); ctx.stroke(); }
    blotches(ctx, 0, 0, W, H, seed, 30, '#000000', 0.35); blotches(ctx, 0, 0, W, H, seed + 4, 12, '#9fb57a', 0.12); grain(ctx, 0, 0, W, H, 1); edgeBurn(ctx, 0, 0, W, H, 10, 0.7, '#000000');
    // name
    R.line(ctx, c.name || 'Hero', 8, 13, 120, { size: 13, family: F.head, color: '#fffaf0', stroke: '#0c0703', strokeW: 1.6, align: 'left' });
    if (c.subtitle) R.line(ctx, c.subtitle, 46, 24, 70, { size: 5.6, family: F.ban, weight: 700, color: '#f2d33a', stroke: '#0c0703', strokeW: 0.9 });
    // start city
    R.icon(ctx, 'globe', 132, 6, 11, '#e8e0cc');
    R.line(ctx, 'START:', 145, 11.7, 22, { size: 5.2, family: F.ban, weight: 700, color: '#d8322a', stroke: '#0c0703', strokeW: 0.8, align: 'left' });
    R.line(ctx, (c.startCity || '').toUpperCase(), 164, 11.7, 36, { size: 5.2, family: F.ban, weight: 700, color: '#fffaf0', stroke: '#0c0703', strokeW: 0.8, align: 'left' });
    // portrait oval
    ctx.save(); ctx.beginPath(); ctx.ellipse(46, 74, 34, 43, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#3a2410'; ctx.stroke(); ctx.clip();
    R.art(ctx, c.art, 12, 31, 68, 86, c.icon, seed, { tint: '#a98a5c' }); ctx.restore();
    ctx.beginPath(); ctx.ellipse(46, 74, 34, 43, 0, 0, Math.PI * 2); ctx.lineWidth = 1.6; ctx.strokeStyle = '#c9a24a'; ctx.stroke(); ctx.lineWidth = 0.5; ctx.strokeStyle = '#0c0703'; ctx.stroke();
    R.banner(ctx, 13, 117.5, 66, 8.6, c.keywords || 'Hero', 'gold');
    // abilities parchment
    R.parchment(ctx, 90, 22, 107, 70, seed + 3, { torn: true, shadow: true, amp: 0.8 });
    ctx.strokeStyle = 'rgba(40,70,25,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(91, 24); ctx.bezierCurveTo(110, 36, 120, 22, 140, 27); ctx.stroke(); ctx.beginPath(); ctx.moveTo(196, 24); ctx.bezierCurveTo(180, 34, 172, 22, 155, 27); ctx.stroke();
    R.line(ctx, 'ABILITIES', 143.5, 31, 60, { size: 6, family: F.cin, weight: 900, color: '#2a1a0a' });
    const ab = (c.abilities || []).filter(a => a && (a.name || a.text)).map(a => `${a.name ? '**' + a.name + '** – ' : ''}${a.text || ''}`).join('\n');
    const qH = c.quote ? 9 : 0;
    R.fit(ctx, ab, { x: 96, y: 37, w: 95, h: 51 - qH }, { size: 4.4, min: 2.6, valign: 'middle', align: 'center', lh: 1.22 });
    if (c.quote) R.fit(ctx, c.quote, { x: 96, y: 88 - qH, w: 95, h: qH }, { size: 3.6, min: 2.4, family: F.fell, italic: true, valign: 'middle', align: 'center' });
    // skills
    const sk = c.skills || {};
    R.sphere(ctx, 102, 106, 6.4, FG.SKILLS.combat.color, sk.combat != null ? sk.combat : 3, 'Combat');
    R.sphere(ctx, 126, 103, 6.4, FG.SKILLS.agility.color, sk.agility != null ? sk.agility : 3, 'Agility');
    R.sphere(ctx, 112, 124, 6.4, FG.SKILLS.cunning.color, sk.cunning != null ? sk.cunning : 3, 'Cunning', 'bottom');
    R.sphere(ctx, 138, 121, 6.4, FG.SKILLS.lore.color, sk.lore != null ? sk.lore : 3, 'Lore', 'bottom');
    R.crate(ctx, 162, 95, 30, 'WOUNDS', c.wounds || 6);
    R.pill(ctx, 150, 124.5, 30, 6.4, '#6b5a3a', '#2e2414');
    R.line(ctx, `DEFENSE: ${c.defense || 0}`, 165, 127.8, 27, { size: 3.6, family: F.ban, weight: 700, color: '#ffe9b0' });
    ctx.font = `400 2.4px ${F.body}`; ctx.fillStyle = 'rgba(255,240,210,.7)'; ctx.fillText(['Fan-made hero', c.set, c.author].filter(Boolean).join(' · '), 6, H - 3);
  };

  /* ---------- deck backs ---------- */
  R.back = (ctx, deckKey, label, set, w, h) => {
    const d = FG.DECKS[deckKey] || FG.DECKS.event; const seed = R.hash(deckKey + label);
    R.frame(ctx, w, h, deckKey, seed);
    ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(232,200,120,.55)'; ctx.strokeRect(3.5, 3.5, w - 7, h - 7);
    ctx.lineWidth = 0.3; ctx.strokeRect(5, 5, w - 10, h - 10);
    const icon = { event: 'scroll-unfurled', villainEvent: 'evil-hand', city: 'modern-city', enemy: 'crossed-swords', villain: 'cowled', gear: 'whip',
      ally: 'fedora', common: 'knapsack', mission: 'treasure-map', location: 'globe', artifact: 'gold-scarab', adventure: 'ancient-ruins' }[deckKey] || 'compass';
    const s = Math.min(w, h) * 0.62; R.icon(ctx, icon, (w - s) / 2, (h - s) / 2, s, 'rgba(0,0,0,.28)');
    const pw = Math.min(w - 12, 52), ph = Math.min(16, h * 0.22);
    ctx.save(); ctx.beginPath(); ctx.ellipse(w / 2, h / 2, pw / 2, ph / 2, 0, 0, Math.PI * 2);
    const g = ctx.createLinearGradient(0, h / 2 - ph / 2, 0, h / 2 + ph / 2); g.addColorStop(0, '#3b2f20'); g.addColorStop(1, '#0d0904');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#8c8c86'; ctx.stroke(); ctx.lineWidth = 0.4; ctx.strokeStyle = '#1a1a18'; ctx.stroke(); ctx.restore();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * (pw / 2 + 0.05), h / 2 + Math.sin(a) * (ph / 2 + 0.05), 0.45, 0, Math.PI * 2); ctx.fillStyle = '#c8c8c0'; ctx.fill(); }
    R.line(ctx, label, w / 2, h / 2 + 0.4, pw - 8, { size: ph * 0.42, family: F.head, color: '#fffaf0', stroke: '#000', strokeW: 0.5 });
    R.line(ctx, 'FAN-MADE', w / 2, h - 9, w - 20, { size: 2.6, family: F.ban, weight: 700, color: 'rgba(255,236,190,.85)', letter: 0.6 });
    if (set) R.line(ctx, set, w / 2, h - 5.8, w - 16, { size: 2.4, family: F.body, color: 'rgba(255,236,190,.8)' });
  };

  /* ---------- public API ---------- */
  R.sizeOf = (card) => FG.SIZES[FG.TYPES[card.type].size];
  R.sides = (card) => FG.TYPES[card.type].twoSided ? ['front', 'back'] : ['front'];
  R.backLabel = (card) => {
    if (card.type === 'enemy') return card.deckName || 'Enemies';
    return FG.DECKS[FG.TYPES[card.type].deck].back;
  };
  R.draw = (ctx, card, side = 'front', dpi = 150) => {
    const sz = R.sizeOf(card); const s = dpi / 25.4;
    ctx.save(); ctx.setTransform(s, 0, 0, s, 0, 0);
    if (side === 'deckback') R.back(ctx, FG.TYPES[card.type].deck, R.backLabel(card) || 'Cards', card.set, sz.w, sz.h);
    else (T[card.type] || T.event)(ctx, card, side);
    ctx.restore();
  };
  R.canvas = (card, side = 'front', dpi = 150, canvas) => {
    const sz = R.sizeOf(card); const c = canvas || document.createElement('canvas');
    c.width = Math.round(sz.w * dpi / 25.4); c.height = Math.round(sz.h * dpi / 25.4);
    const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); R.draw(ctx, card, side, dpi); return c;
  };
})();
