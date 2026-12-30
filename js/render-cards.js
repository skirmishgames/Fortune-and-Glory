/* Card faces built on the game's own frame artwork (assets/frames), laid out in template pixels:
   portrait and landscape cards use a 750 x 1050 (300 dpi) grid, hero sheets 1800 x 1200. */
(function () {
  const R = FG.R;
  const GOUDY = '"FnG Serif", "Goudy Bookletter 1911", "Goudy Old Style", Georgia, serif';
  const GITAL = '"FnG Serif", "Sorts Mill Goudy", "Goudy Old Style", Georgia, serif';
  const SANS = '"Source Sans 3", "Myriad Pro", Arial, sans-serif';
  let DISC_FONT = null;
  const BANG = 'Bangers, Impact, sans-serif';
  const OSW = 'Oswald, "Arial Narrow", sans-serif';
  const CIN = 'Cinzel, Georgia, serif';
  const INK = '#1e140a';
  R.FONTS.goudy = GOUDY; R.FONTS.bang = BANG;

  /* ---------- assets ---------- */
  const NAMES = ['back-event', 'back-villainEvent', 'back-city', 'back-gear', 'back-ally', 'back-enemy', 'back-villain', 'back-common', 'back-artifact',
    'back-adventure', 'back-mission', 'back-location', 'front-danger', 'front-cliff', 'front-villain', 'title-brass', 'banner-steel', 'corners', 'remains', 'parch-tan', 'parch-white',
    'parch-pale', 'plank', 'coin', 'crate', 'hero-bg', 'world', 'divider', 'artifact-frame', 'adventure-frame', 'adv-rules', 'icon-relic', 'icon-armor',
    'icon-weapon', 'icon-temple', 'icon-myth', 'icon-fate', 'icon-magik', 'icon-death',
    'vo-rules', 'vo-plain', 'vo-back', 'vo-zeppelin', 'vo-divider', 'vo-bar', 'vo-bar2', 'vo-trident-l', 'vo-trident-r', 'vo-search'];
  /* Frames are fetched only when a card needs them. Reading a frame that is not loaded yet notes it in `wanted`,
     and R.loadCard does a dry run of the card to collect them, so there is no list per card type to keep up to date. */
  const loaded = {}, wanted = new Set(), pending = new Map();
  const A = R.asset = new Proxy(loaded, { get: (t, n) => { if (!(n in t) && NAMES.includes(n)) wanted.add(n); return t[n]; } });
  /* frame images carry the same ?v= stamp as this script, so a changed frame is never served from an old cache */
  const VER = ((typeof document !== 'undefined' && document.currentScript && /[?&]v=([a-z0-9]+)/.exec(document.currentScript.src || '')) || [])[1];
  const loadFrame = (n) => {
    if (!pending.has(n)) pending.set(n, new Promise(res => {
      const im = new Image(); im.onload = () => { loaded[n] = im; res(); };
      im.onerror = () => { pending.delete(n); res(); }; // try again next time the card is drawn
      im.src = (window.FG_ASSET_BASE || '') + `assets/frames/${n}.webp` + (VER ? '?v=' + VER : '');
    }));
    return pending.get(n);
  };
  const fontsReady0 = R.fontsReady;
  R.fontsReady = async () => {
    await Promise.all([fontsReady0(), document.fonts.load('400 10px "Sorts Mill Goudy"'), document.fonts.load('italic 400 10px "Sorts Mill Goudy"'), document.fonts.load('400 10px Bangers'), document.fonts.load('400 10px "FnG Serif"', 'Aa0123456789'), document.fonts.load('italic 400 10px "FnG Serif"', 'Aa0123456789'), document.fonts.load('italic 600 10px "Source Sans 3"'), document.fonts.load('700 10px "Source Sans 3"')].map(p => p.catch(() => {})));
  };
  const img = (ctx, n, x, y, w, h) => { const im = A[n]; if (im) ctx.drawImage(im, x, y, w == null ? im.naturalWidth : w, h == null ? im.naturalHeight : h); };

  /* custom deck backs uploaded by the user */
  R.customBacks = {};

  /* ---------- text helpers in template pixels ---------- */
  const smallCaps = (ctx, text, cx, cy, maxW, size, o = {}) => {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    let s = size;
    const sm = o.small || 0.78, ls = o.letter || 0;
    const runs = () => { const out = []; words.forEach((w, i) => { if (i) out.push({ t: ' ', sz: s * 0.8 }); const lower = o.keepLower && /^[a-z]/.test(w); if (lower) { out.push({ t: w.toUpperCase(), sz: s * sm }); return; } out.push({ t: w[0].toUpperCase(), sz: s }); if (w.length > 1) out.push({ t: w.slice(1).toUpperCase(), sz: s * sm }); }); return out; };
    const hs = o.hscale || 1;
    const wOf = (r) => { ctx.font = `${o.weight || 700} ${r.sz}px ${o.family || OSW}`; return ctx.measureText(r.t).width * hs + ls * r.t.length; };
    const measure = (rs) => rs.reduce((a, r) => a + wOf(r), 0);
    let rs = runs(), w = measure(rs);
    while (w > maxW && s > size * 0.45) { s -= 1; rs = runs(); w = measure(rs); }
    let x = o.align === 'left' ? cx : o.align === 'right' ? cx - w : cx - w / 2; ctx.textBaseline = 'alphabetic'; const base = cy + s * 0.36;
    rs.forEach(r => {
      ctx.font = `${o.weight || 700} ${r.sz}px ${o.family || OSW}`;
      for (const ch of (ls || hs !== 1 ? [...r.t] : [r.t])) {
        ctx.save(); ctx.translate(x, base); ctx.scale(hs, 1);
        if (o.shadow) { ctx.fillStyle = o.shadow; ctx.fillText(ch, 4, 5); }
        if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || s * 0.16; ctx.strokeText(ch, 0, 0); }
        ctx.fillStyle = o.color || '#fff'; ctx.fillText(ch, 0, 0); ctx.restore(); x += ctx.measureText(ch).width * hs + ls;
      }
    });
  };
  const line = (ctx, text, x, y, maxW, o) => R.line(ctx, text, x, y, maxW, o);

  /* keyword line with small four-point star separators */
  const keywords = (ctx, kw, cx, cy, maxW, size, color = '#16120c', o = {}) => {
    const parts = (Array.isArray(kw) ? kw : String(kw || '').split(',')).map(s => s.trim().toUpperCase()).filter(Boolean);
    if (!parts.length) return;
    let s = size; const sepW = () => s * 0.95;
    const width = () => { ctx.font = `700 ${s}px ${OSW}`; return parts.reduce((a, p) => a + ctx.measureText(p).width, 0) + sepW() * (parts.length - 1); };
    while (width() > maxW && s > size * 0.5) s -= 0.5;
    let x = cx - width() / 2; ctx.font = `700 ${s}px ${OSW}`; ctx.textBaseline = 'middle';
    parts.forEach((p, i) => {
      if (i) { star(ctx, x + sepW() / 2, cy, s * 0.42, color); x += sepW(); }
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = s * 0.14; ctx.strokeText(p, x, cy + s * 0.04); }
      ctx.fillStyle = color; ctx.fillText(p, x, cy + s * 0.04); x += ctx.measureText(p).width;
    });
    ctx.textBaseline = 'alphabetic';
  };
  /* the printed separator: a slim cross with pointed arms */
  const star = (ctx, x, y, r, color) => {
    const v = r, hz = r * 0.72, w = r * 0.16;
    ctx.beginPath();
    ctx.moveTo(x, y - v); ctx.lineTo(x + w, y - w); ctx.lineTo(x + hz, y); ctx.lineTo(x + w, y + w);
    ctx.lineTo(x, y + v); ctx.lineTo(x - w, y + w); ctx.lineTo(x - hz, y); ctx.lineTo(x - w, y - w); ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  };

  /* Skill tag like the printed ones: slanted plate, white small caps. Returns width. */
  const TAG = { combat: ['#e0473a', '#8c120a'], agility: ['#f2c64a', '#a2700c'], cunning: ['#9fd05a', '#3f7a1c'], lore: ['#64b6e6', '#1f5f94'], sneak: ['#9a9286', '#4a443b'], custom: ['#c9a36a', '#6b4a1e'] };
  const skillTag = R.skillTag = (ctx, skill, label, x, cy, h, draw = true) => {
    const fs = h * 0.62; ctx.font = `700 ${fs}px ${OSW}`; const tw = ctx.measureText(label).width; const w = tw + h * 0.75;
    if (!draw) return w;
    const [c1, c2] = TAG[skill] || TAG.custom; const y = cy - h / 2, sl = h * 0.32;
    ctx.beginPath(); ctx.moveTo(x + h * 0.18, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sl, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h * 0.18); ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, R.shade(c1, 0.35)); g.addColorStop(0.45, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = h * 0.06; ctx.strokeStyle = '#2a1a08'; ctx.stroke();
    smallCaps(ctx, label, x + (w - sl * 0.6) / 2, cy, w, fs * 1.12, { color: '#fffdf2', stroke: '#1d1408', strokeW: fs * 0.2 });
    return w;
  };
  /* Success mark as printed in the game: a dark four-pointed star (an X with concave sides and a bright hub).
     Deadly marks sit on a red glow, as on the official Deadly Trap and High Speed Car Chase cards. */
  const xGlow = (ctx, x, cy, w, h) => {
    const k = Math.abs(ctx.getTransform().a) || 1;
    ctx.save();
    ctx.shadowColor = 'rgba(255,92,24,.95)'; ctx.shadowBlur = h * 0.3 * k; R.rr(ctx, x - h * 0.02, cy - h * 0.38, w + h * 0.04, h * 0.76, h * 0.34); ctx.fillStyle = '#b7210f'; ctx.fill();
    ctx.shadowBlur = 0; const g = ctx.createLinearGradient(0, cy - h * 0.34, 0, cy + h * 0.34); g.addColorStop(0, '#d8431e'); g.addColorStop(0.5, '#c42a12'); g.addColorStop(1, '#a8200e');
    R.rr(ctx, x - h * 0.02, cy - h * 0.38, w + h * 0.04, h * 0.76, h * 0.34); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  };
  const xMark = (ctx, cx, cy, s, deadly) => {
    const R0 = s * 0.5, pts = [0, 1, 2, 3].map(k => { const a = Math.PI / 4 + k * Math.PI / 2; return [Math.cos(a) * R0, Math.sin(a) * R0]; });
    ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const star = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 0; k < 4; k++) { const n = pts[(k + 1) % 4], m = [(pts[k][0] + n[0]) / 2 * 0.16, (pts[k][1] + n[1]) / 2 * 0.16]; ctx.quadraticCurveTo(m[0], m[1], n[0], n[1]); } ctx.closePath(); };
    star(); ctx.fillStyle = deadly ? '#2b0f0b' : '#26262f'; ctx.fill(); ctx.lineWidth = s * 0.085; ctx.strokeStyle = deadly ? '#1a0604' : '#101018'; ctx.stroke();
    /* metal glints along each arm and a bright hub */
    ctx.strokeStyle = deadly ? '#f3b9a2' : '#d9dbe6'; ctx.lineWidth = s * 0.045;
    pts.forEach(([x, y], k) => { ctx.beginPath(); ctx.moveTo(x * 0.18, y * 0.18); ctx.lineTo(x * 0.78, y * 0.78); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, 0, s * 0.085, 0, Math.PI * 2); ctx.fillStyle = deadly ? '#ff7a55' : '#c9ccdb'; ctx.fill(); ctx.lineWidth = s * 0.03; ctx.strokeStyle = deadly ? '#3a0e08' : '#101018'; ctx.stroke();
    ctx.restore();
  };
  R.xMark = xMark;
  const targetDisc = (ctx, cx, cy, r, text) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#dccfae'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#2a1a08'; ctx.stroke();
    line(ctx, text, cx, cy + r * 0.06, r * 1.7, DISC_FONT ? { size: r * 0.92, family: SANS, color: INK, weight: 700 } : { size: r * 0.95, family: GOUDY, color: INK, weight: 400 });
  };
  /* full test: tag, target, success marks. Returns width. */
  const test = R.ftest = (ctx, t, x, cy, h, draw = true) => {
    if (!t || !t.skill) return 0;
    const label = t.skill === 'sneak' ? 'Sneak: Search' : t.skill === 'custom' ? (t.label || 'Test') + ':' : (FG.SKILLS[t.skill] || FG.SKILLS.combat).label + ':';
    const tw = skillTag(ctx, t.skill, label, x, cy, h, false); const r = h * 0.68; const succ = t.skill === 'sneak' ? 0 : Math.max(0, Math.min(6, t.succ || 1));
    ctx.font = `italic 400 ${h * 0.7}px ${GOUDY}`; const note = t.note ? ' ' + t.note : ''; const nw = note ? ctx.measureText(note).width : 0;
    const total = tw - h * 0.1 + r * 2 + (succ ? h * 0.12 + succ * h * 0.78 : 0) + nw;
    if (!draw) return total;
    skillTag(ctx, t.skill, label, x, cy, h); let cx = x + tw - h * 0.1;
    targetDisc(ctx, cx + r, cy, r, t.skill === 'sneak' ? String(t.target || 3) : `${t.target || 5}+`); cx += r * 2 + h * 0.12;
    if (t.deadly && succ) xGlow(ctx, cx, cy, succ * h * 0.78, h * 0.78);
    for (let i = 0; i < succ; i++) { xMark(ctx, cx + h * 0.39, cy, h * 0.9, !!t.deadly); cx += h * 0.78; }
    if (note) { ctx.font = `italic 400 ${h * 0.7}px ${GOUDY}`; ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(note, cx, cy + h * 0.05); ctx.textBaseline = 'alphabetic'; }
    return total;
  };

  const fontFor = (size, it, sans) => sans ? `${it ? 'italic ' : ''}600 ${size}px ${SANS}` : it ? `italic 400 ${size}px ${GITAL}` : `400 ${size}px ${GOUDY}`;
  /* Rich text in Goudy: **bold** (stroked), *italic*, {combat} style inline tags, {x} success marks. */
  const layout = (ctx, text, maxW, size, o = {}) => {
    const toks = []; let b = false, it = !!o.italic, buf = ''; const s = String(text || '');
    const push = () => { if (buf) { toks.push({ t: buf, b, i: it }); buf = ''; } };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '*' && s[i + 1] === '*') { push(); b = !b; i++; continue; }
      if (c === '*') { push(); it = !it; continue; }
      if (c === '{') { const j = s.indexOf('}', i); if (j > i) { const tag = s.slice(i + 1, j).toLowerCase(); push();
        if (FG.SKILLS[tag]) toks.push({ tag, label: FG.SKILLS[tag].label + ':' });
        else if (tag === 'x') toks.push({ x: true });
        else if (tag === 'dx' || tag === 'deadly') toks.push({ x: true, deadly: true });
        else if (tag === 'glory' || tag === 'fortune') toks.push({ t: tag[0].toUpperCase() + tag.slice(1), b: true, i: it });
        else toks.push({ t: '{' + tag + '}', b, i: it });
        i = j; continue; } }
      if (c === '\n') { push(); toks.push({ br: true }); continue; }
      buf += c;
    }
    push();
    const words = [];
    toks.forEach(tk => {
      if (tk.br) words.push({ br: true });
      else if (tk.tag) words.push({ tag: tk.tag, label: tk.label, w: skillTag(ctx, tk.tag, tk.label, 0, 0, size * 1.08, false) });
      else if (tk.x) words.push({ x: true, deadly: tk.deadly, w: size * 0.85 });
      else tk.t.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) words.push({ sp: true }); else { ctx.font = fontFor(size, tk.i, o.sans); words.push({ t: p, b: tk.b, i: tk.i, w: ctx.measureText(p).width * (tk.b ? 1.02 : 1), font: ctx.font }); } });
    });
    ctx.font = `400 ${size}px ${GOUDY}`; const spW = ctx.measureText(' ').width;
    const lines = []; let cur = { ws: [], w: 0 }; let sp = false;
    words.forEach(wd => {
      if (wd.br) { lines.push(cur); cur = { ws: [], w: 0 }; sp = false; return; }
      if (wd.sp) { sp = cur.ws.length > 0; return; }
      const add = (sp ? spW : 0) + wd.w;
      if (cur.ws.length && cur.w + add > maxW) { lines.push(cur); cur = { ws: [], w: 0 }; sp = false; }
      wd.lead = sp && cur.ws.length ? spW : 0; cur.ws.push(wd); cur.w += wd.lead + wd.w; sp = false;
    });
    lines.push(cur);
    const lh = size * (o.lh || 1.13);
    return { lines, lh, size, h: lines.length * lh };
  };
  const drawText = (ctx, L, x, y, w, o = {}) => {
    L.lines.forEach((ln, i) => {
      const al = o.align === 'auto' ? (L.lines.length > 1 ? 'left' : 'center') : o.align;
      let cx = al === 'left' ? x : x + (w - ln.w) / 2; const by = y + i * L.lh + L.size * 0.82;
      ln.ws.forEach(wd => {
        cx += wd.lead || 0;
        if (wd.tag) skillTag(ctx, wd.tag, wd.label, cx, by - L.size * 0.3, L.size * 1.08);
        else if (wd.x) { if (wd.deadly) xGlow(ctx, cx, by - L.size * 0.3, wd.w, L.size * 0.85); xMark(ctx, cx + wd.w / 2, by - L.size * 0.3, L.size * 0.85, wd.deadly); }
        else { ctx.font = wd.font; ctx.fillStyle = o.color || INK; ctx.fillText(wd.t, cx, by); if (wd.b) { ctx.lineWidth = L.size * 0.032; ctx.strokeStyle = o.color || INK; ctx.strokeText(wd.t, cx, by); } }
        cx += wd.w;
      });
    });
  };

  /* blocks for text panels */
  const measure = (ctx, b, w, k) => {
    switch (b.kind) {
      case 'glory': return 62 * k;
      case 'gloryE': return 50 * k;
      case 'head': return (b.h || 56) * k;
      case 'text': b._L = layout(ctx, b.text, w, (b.size || 34) * k, { italic: b.italic, lh: b.lh, sans: b.sans }); return b._L.h + 6 * k;
      case 'test': return 58 * k;
      case 'join': return 34 * k;
      case 'or': return 54 * k;
      case 'gap': return (b.h || 10) * k;
      case 'stats': return 42 * k * b.items.length;
      case 'bonus': return 178 * k;
      default: return 0;
    }
  };
  const drawB = (ctx, b, x, y, w, k, h) => {
    switch (b.kind) {
      case 'glory': {
        const t = `GLORY: ${b.value}`; ctx.font = `700 ${50 * k}px ${CIN}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const g = ctx.createLinearGradient(0, y + 10 * k, 0, y + h - 10 * k); g.addColorStop(0, '#d2e6f7'); g.addColorStop(0.45, '#7fa9d2'); g.addColorStop(1, '#2d5a8c');
        ctx.save(); ctx.fillStyle = 'rgba(20,30,50,.35)'; ctx.fillText(t, x + w / 2 + 2 * k, y + h / 2 + 3 * k); ctx.restore();
        ctx.lineJoin = 'round'; ctx.strokeStyle = '#13294a'; ctx.lineWidth = 3 * k; ctx.strokeText(t, x + w / 2, y + h / 2);
        ctx.fillStyle = g; ctx.fillText(t, x + w / 2, y + h / 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; break;
      }
      case 'gloryE': line(ctx, `GLORY: ${b.value}`, x + w / 2, y + h / 2, w, { size: 46 * k, family: GOUDY, color: '#5458b8' }); break;
      case 'head': line(ctx, b.text, x + w / 2, y + h / 2, w, { size: (b.size || 50) * k, family: b.family || BANG, color: b.color || '#c0150c', stroke: b.stroke || '#fff6e0', strokeW: (b.sw || 7) * k, letter: 1 }); break;
      case 'text': drawText(ctx, b._L, x, y + 3 * k, w, { align: b.align || 'auto', color: b.color }); break;
      case 'test': { const h0 = (b.h0 || 44) * k; let tw = test(ctx, b.test, 0, 0, h0, false); const kk = tw > w ? w / tw : 1; tw *= kk; test(ctx, b.test, b.align === 'left' ? x : x + (w - tw) / 2, y + h / 2, h0 * kk); break; }
      case 'join': line(ctx, b.word, b.align === 'left' ? x + 62 * k : x + w / 2, y + h / 2, w, { size: 30 * k, family: GOUDY, color: INK, stroke: INK, strokeW: 30 * k * 0.055 }); break;
      case 'or': {
        const sz = 40 * k, cx = x + w / 2, cy = y + h / 2; ctx.save(); ctx.font = `400 ${sz}px ${GOUDY}`; const wd = ctx.measureText(b.word).width;
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.word, cx, cy); ctx.lineWidth = sz * 0.055; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(b.word, cx, cy);
        ctx.fillRect(cx - wd / 2, cy + sz * 0.38, wd, Math.max(2, sz * 0.06)); ctx.restore(); break;
      }
      case 'stats': b.items.forEach(([l, v], i) => {
        const cy = y + (i + 0.5) * 42 * k; ctx.textBaseline = 'middle'; ctx.font = `400 ${42 * k}px ${GOUDY}`; ctx.fillStyle = INK;
        ctx.textAlign = 'right'; ctx.fillText(l + ':', x + w * 0.62, cy); ctx.lineWidth = 1.6 * k; ctx.strokeStyle = INK; ctx.strokeText(l + ':', x + w * 0.62, cy);
        ctx.textAlign = 'left'; ctx.fillText(String(v), x + w * 0.68, cy + 4 * k); ctx.textBaseline = 'alphabetic';
      }); break;
      case 'bonus': {
        const n = b.items.length, sp = Math.min(185 * k, w / Math.max(1, n)); let cx = x + w / 2 - sp * (n - 1) / 2;
        b.items.forEach(it => { bonusSphere(ctx, cx, y + 106 * k, 60 * k, it.skill, it.value); cx += sp; }); break;
      }
    }
  };
  const blocks = (ctx, list, box, valign = 'middle', kMax = 1) => {
    list = list.filter(Boolean); let k, hs, tot;
    for (k = kMax; k >= 0.45; k -= 0.03) { hs = list.map(b => measure(ctx, b, box.w, k)); tot = hs.reduce((a, b) => a + b, 0); if (tot <= box.h) break; }
    let y = valign === 'top' ? box.y : box.y + (box.h - tot) / 2;
    list.forEach((b, i) => { drawB(ctx, b, box.x, y, box.w, k, hs[i]); y += hs[i]; });
  };
  const arcText = (ctx, text, cx, cy, r, size, color, stroke, startDeg = -90) => {
    ctx.save(); ctx.font = `700 ${size}px ${OSW}`; const chars = text.split(''); const widths = chars.map(c => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0); let ang = startDeg * Math.PI / 180 - total / r / 2;
    chars.forEach((c, i) => { const a = ang + widths[i] / 2 / r; ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a + Math.PI / 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = stroke; ctx.lineWidth = size * 0.22; ctx.strokeText(c, 0, 0); ctx.fillStyle = color; ctx.fillText(c, 0, 0); ctx.restore(); ang += widths[i] / r; });
    ctx.restore();
  };
  const SPH = { combat: '#c92a1d', agility: '#e0b21c', cunning: '#4fa82a', lore: '#2f86c8', search: '#6aa830' };
  const sphere = (ctx, cx, cy, r, color, value, o = {}) => {
    if (o.splash) { ctx.save(); const rr = R.rng(R.hash(cx + ',' + cy)); ctx.fillStyle = 'rgba(25,15,10,.82)'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const d = r * (1.18 + rr() * 0.16); i ? ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r);
    g.addColorStop(0, R.shade(color, 0.6)); g.addColorStop(0.55, color); g.addColorStop(1, R.shade(color, -0.6)); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#120a04'; ctx.stroke();
    line(ctx, String(value), cx, cy + r * 0.08, r * 1.7, { size: r * 1.15, family: GOUDY, color: '#fffaf0', stroke: '#1a0d04', strokeW: r * 0.14 });
  };
  const bonusSphere = (ctx, cx, cy, r, skill, value) => {
    sphere(ctx, cx, cy, r, SPH[skill] || SPH.combat, (value > 0 ? '+' : '') + value, { splash: true });
    arcText(ctx, (FG.SKILLS[skill] || FG.SKILLS.combat).label.toUpperCase(), cx, cy, r * 1.42, r * 0.62, '#fffdf2', '#1a0d04');
  };

  /* ---------- shared portrait layout ---------- */
  const PARCH = { event: 'parch-tan', villainEvent: 'parch-white', city: 'parch-pale', enemy: 'parch-tan', gear: 'parch-white', ally: 'parch-white', common: 'parch-tan', mission: 'parch-tan', location: 'parch-pale' };
  const BACK = { event: 'back-event', villainEvent: 'back-villainEvent', city: 'back-city', enemy: 'back-enemy', gear: 'back-gear', ally: 'back-ally', common: 'back-common', mission: 'back-ally', location: 'back-event' };
  const TINT = { mission: '#4a2f6a', location: '#2a5f6a' };
  const INSET = {};
  const base = (ctx, deck) => {
    const n = BACK[deck] || 'back-event', im = A[n], d = INSET[deck];
    if (im && d) { ctx.fillStyle = '#0a0908'; ctx.fillRect(0, 0, 750, 1050); const k = im.naturalWidth / 750; ctx.drawImage(im, d * k, d * k, im.naturalWidth - 2 * d * k, im.naturalHeight - 2 * d * k, 0, 0, 750, 1050); }
    else img(ctx, n, 0, 0, 750, 1050);
    if (TINT[deck]) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = TINT[deck]; ctx.fillRect(0, 0, 750, 1050); ctx.restore(); }
  };
  const art = (ctx, a, x, y, w, h, icon, tint, seed) => {
    const s = R.MMK || 1; R.art(ctx, a, x, y, w, h, icon, seed, { tint });
  };
  /* the set name, small and spaced, in the dark border at the foot of a card (only when the maker typed one) */
  const setLine = (ctx, c, x, y, maxW, size, o = {}) => {
    const t = String(c.set || '').trim(); if (!t) return;
    R.line(ctx, t.toUpperCase(), x, y, maxW, Object.assign({ size, family: GOUDY, weight: 400, color: 'rgba(240,226,190,.88)', letter: size * 0.14 }, o));
  };
  /* Set symbol inside its white circle: the player's own picture (fitted and clipped round) or a library icon. */
  const markIcon = (ctx, c, sx, sy, r, half) => {
    const im = R.img(c.setIconImg);
    if (!im) { R.icon(ctx, c.setIcon || 'compass', sx - half, sy - half, half * 2, '#1e140a'); return; }
    const rr = r * 0.86, f = Math.min(2 * rr / im.naturalWidth, 2 * rr / im.naturalHeight), w = im.naturalWidth * f, h = im.naturalHeight * f;
    ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(im, sx - w / 2, sy - h / 2, w, h); ctx.restore();
  };
  const footer = (ctx, c, opt = {}) => {
    setLine(ctx, c, opt.tx || 375, opt.ty || 1031, opt.tw || 430, 21, opt.setOpt);
    const sx = opt.sx || 662, sy = opt.sy || 960;
    if (opt.icon !== false) { ctx.beginPath(); ctx.arc(sx, sy, 19, 0, Math.PI * 2); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1e140a'; ctx.stroke(); markIcon(ctx, c, sx, sy, 19, 13); }
  };
  /* discard pile shuffled back: a single card, a fanned stack and a curved double arrow */
  const shuffleIcon = (ctx, x, y) => {
    const card = (cx, cy, rot) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); R.rr(ctx, -27, -40, 54, 80, 8); const g = ctx.createLinearGradient(-27, -40, 27, 40); g.addColorStop(0, '#f1e7cb'); g.addColorStop(1, '#cbb98f'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#2a1d0c'; ctx.stroke(); ctx.restore(); };
    card(x - 40, y + 8, -0.32);
    for (let i = 3; i >= 0; i--) card(x + 30 + i * 6, y + 12 + i * 4, 0.18 + i * 0.05);
    ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = '#1e140a'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x - 4, y + 10, 62, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
    const head = (a, dir) => { const px = x - 4 + Math.cos(a) * 62, py = y + 10 + Math.sin(a) * 62; ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 2 * dir); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -10); ctx.lineTo(-14, 10); ctx.closePath(); ctx.fillStyle = '#1e140a'; ctx.fill(); ctx.restore(); };
    head(Math.PI * 1.22, -1); head(Math.PI * 1.78, 1); ctx.restore();
  };
  const titleBrass = (ctx, title) => { img(ctx, 'title-brass', 33, 30, 698, 119); smallCaps(ctx, title, 382, 89, 470, 42, { color: '#fffdf2', stroke: '#140c04', strokeW: 6 }); };
  const bannerSteel = (ctx, kw, y = 567) => { img(ctx, 'banner-steel', 31, y, 684, 66); keywords(ctx, kw, 373, y + 33, 430, 31); };
  const standard = (ctx, c, deck, o = {}) => {
    const seed = R.hash(c.id);
    base(ctx, deck);
    art(ctx, c.art, 56, 109, 639, 465, c.icon, o.tint, seed);
    img(ctx, PARCH[deck] || 'parch-tan', 56, 608, 642, 394);
    img(ctx, 'corners', 0, 0, 750, 1050);
    bannerSteel(ctx, o.keywords != null ? o.keywords : c.keywords);
    if (o.plank) { img(ctx, 'plank', 45, 46, 665, 74); smallCaps(ctx, c.name, 410, 84, 470, 42, { color: '#fffdf2', stroke: '#140c04', strokeW: 6 }); }
    else titleBrass(ctx, c.name);
    return { x: 92, y: 636, w: c.badge ? 500 : 566, h: 342 };
  };

  const T = R.tmpl = {};
  const flav = (t, size = 32) => t ? { kind: 'text', text: t, italic: true, size } : null;
  const body = (t, size = 36) => t ? { kind: 'text', text: t, size } : null;
  const testsOf = (s, align) => {
    const out = []; const tests = (s.tests || []).filter(t => t && t.skill); const join = s.testJoin === 'and' ? 'and' : 'or';
    tests.forEach((t, i) => { if (i) out.push({ kind: 'join', word: join, align }); out.push({ kind: 'test', test: t, align, h0: align ? 54 : 44 }); });
    const f = s.fight || {};
    if (f.mode === 'draw' || f.mode === 'stats') {
      if (tests.length) out.push({ kind: 'join', word: join });
      if (f.mode === 'draw') out.push({ kind: 'text', text: `**Fight** – Draw ${/^[aeiou]/i.test(f.deck || 'E') ? 'an' : 'a'} **${f.deck || 'Enemies'}** card.${f.extra ? ' ' + f.extra : ''}`, size: 32, align });
      else {
        out.push({ kind: 'text', text: `**Fight${f.name ? ': ' + f.name : ''}** – Fight Dice: ${f.dice || 3}, Wounds: ${f.wounds || 3}${f.defense ? ', Defense: ' + f.defense : ''}`, size: 31, align });
        if (f.escape && f.escape.skill) out.push({ kind: 'escape', test: f.escape });
        if (f.extra) out.push(body(f.extra, 32));
      }
    }
    return out.map(b => b && b.kind === 'escape' ? { kind: 'test', test: b.test, esc: true, align } : b);
  };

  T.danger = (ctx, c, side) => {
    const back = side === 'back'; const s = back ? Object.assign({ id: c.id }, c.back || {}) : c;
    img(ctx, back ? 'front-cliff' : 'front-danger', 0, 0, 750, 1050);
    art(ctx, s.art, 66, 136, 619, 434, s.icon, back ? '#a35a35' : '#c99a55', R.hash(c.id + side));
    // re-lay the frame edge over the art border
    smallCaps(ctx, s.name, 377, 87, 330, 44, { color: '#fffdf2', stroke: '#140c04', strokeW: 7 });
    keywords(ctx, s.keywords || (back ? 'Cliffhanger' : 'Danger'), 375, 604, 470, 31, '#120c06');
    DISC_FONT = 'sans';
    blocks(ctx, [s.glory ? { kind: 'glory', value: s.glory } : { kind: 'gap', h: 62 }, s.flavour ? { kind: 'text', text: s.flavour, italic: true, sans: true, size: 27, align: 'left', lh: 1.12 } : null, { kind: 'gap', h: 26 }, ...testsOf(s, 'left'), s.text ? { kind: 'text', text: s.text, sans: true, size: 28, align: 'left' } : null], { x: 92, y: 662, w: 566, h: 290 }, 'top');
    DISC_FONT = null;
    /* the frame has no dark foot, so the set name sits on the parchment in ink, with the symbol at the lower right */
    footer(ctx, c, { tx: 340, ty: 961, tw: 400, sx: 650, sy: 951, setOpt: { color: 'rgba(52,36,14,.82)' } });
  };
  const eventLike = (deck) => (ctx, c) => {
    const box = standard(ctx, c, deck, { keywords: c.keywords || FG.DECKS[deck].label, tint: deck === 'villainEvent' ? '#b0573f' : '#a9a28e' });
    let bottom = 0;
    if (c.remains) { img(ctx, 'remains', 203, 912, 328, 74); bottom = 84; }
    if (c.shuffle) shuffleIcon(ctx, 568, 912);
    const fl = bottomFlavour(ctx, c.flavour, box, c.shuffle ? 200 : 0, bottom);
    blocks(ctx, [c.playImmediately ? { kind: 'head', text: 'PLAY IMMEDIATELY' } : null, body(c.text, 38), c.text2 ? { kind: 'or', word: 'or' } : null, body(c.text2, 38)], { x: box.x, y: box.y, w: box.w, h: box.h - bottom - fl - (c.shuffle ? 70 : 0) }, 'top');
    footer(ctx, c);
  };
  const bottomFlavour = (ctx, text, box, reserveW, reserveH) => {
    if (!text) return 0; const w = box.w - reserveW; let size = 30, L;
    for (; size > 18; size -= 1) { L = layout(ctx, text, w, size, { italic: true, lh: 1.1 }); if (L.lines.length <= 3) break; }
    const y = box.y + box.h - reserveH - L.h + 4; drawText(ctx, L, box.x, y, w, { align: reserveW ? 'left' : 'center' }); return L.h + 12;
  };
  T.event = eventLike('event');
  T.villainEvent = eventLike('villainEvent');
  T.city = (ctx, c) => {
    const box = standard(ctx, c, 'city', { keywords: c.keywords || 'City', tint: '#b97a55' });
    if (c.secret) secretBadge(ctx, 60, 64, 44);
    const fl = bottomFlavour(ctx, c.flavour, box, 0, 0);
    blocks(ctx, [c.glory ? { kind: 'glory', value: c.glory } : null, ...testsOf(c), body(c.text, 32)], { x: box.x, y: box.y, w: box.w, h: box.h - fl }, 'top');
    footer(ctx, c);
  };
  const secretBadge = (ctx, cx, cy, r) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 2, cx, cy, r); g.addColorStop(0, '#ff5a43'); g.addColorStop(1, '#8e0d06');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = '#fff3e0'; ctx.stroke(); ctx.lineWidth = r * 0.05; ctx.strokeStyle = '#2a0503'; ctx.stroke();
    line(ctx, '!', cx, cy + r * 0.08, r, { size: r * 1.6, family: BANG, color: '#fffdf5', stroke: '#2a0503', strokeW: r * 0.12 });
  };
  const factionCoin = (ctx, c, cx, cy, r) => {
    ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx, cy, r, cx, cy, r + 8); g.addColorStop(0, '#2c3a20'); g.addColorStop(1, '#0e140a'); ctx.fillStyle = g; ctx.fill();
    img(ctx, 'coin', cx - r, cy - r, 2 * r, 2 * r);
    const im = c.emblemImg && R.img(c.emblemImg);
    if (im) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2); ctx.clip(); const s = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight); ctx.drawImage(im, cx - im.naturalWidth * s / 2, cy - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); ctx.restore(); }
    else if (c.emblem) { const s = r * 1.35; R.icon(ctx, c.emblem, cx - s / 2 + 3, cy - s / 2 + 3, s, 'rgba(60,10,5,.6)'); R.icon(ctx, c.emblem, cx - s / 2, cy - s / 2, s, '#b3170f'); }
  };
  T.enemy = (ctx, c) => {
    const kw = (c.escorted ? 'Escorted, ' : '') + (c.keywords || 'Enemy');
    const box = standard(ctx, c, 'enemy', { keywords: kw, tint: '#8c9a5e', plank: true });
    if (c.emblem || c.emblemImg) factionCoin(ctx, c, 112, 104, 62);
    const esc = c.escape && c.escape.skill;
    const stats = [['Fight Dice', c.dice != null ? c.dice : 3], ['Wounds', c.wounds || 1]]; if (c.defense) stats.push(['Defense', c.defense]);
    blocks(ctx, [c.glory ? { kind: 'gloryE', value: c.glory } : null, { kind: 'stats', items: stats }, { kind: 'gap', h: 6 }, c.text ? { kind: 'text', text: c.text, size: 31, align: 'center' } : null], { x: box.x, y: box.y - 6, w: box.w, h: box.h - (esc ? 64 : 0) });
    if (esc) {
      const y = 948; ctx.font = `400 76px ${BANG}`; const ew = ctx.measureText('ESCAPE –').width; let tw = test(ctx, c.escape, 0, 0, 44, false);
      const k = Math.min(1, (box.w - 70 - ew - 12) / tw); const sx = 100;
      ctx.save(); ctx.font = `400 76px ${BANG}`; ctx.textBaseline = 'middle'; const g = ctx.createLinearGradient(0, y - 30, 0, y + 30); g.addColorStop(0, '#f6f9b0'); g.addColorStop(0.5, '#a9d444'); g.addColorStop(1, '#4b8a1a');
      ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#1b330b'; ctx.strokeText('ESCAPE –', sx, y + 3); ctx.fillStyle = g; ctx.fillText('ESCAPE –', sx, y + 3); ctx.restore();
      test(ctx, c.escape, sx + ew + 12, y, 44 * k);
    }
    footer(ctx, c);
  };
  const kit = (deck, tint) => (ctx, c) => {
    const box = standard(ctx, c, deck, { keywords: c.keywords || FG.DECKS[deck].label, tint });
    if (deck === 'common' && c.cost != null && c.cost !== '') {
      if (c.currency === 'Fortune') { img(ctx, 'coin', 22, 20, 92, 92); line(ctx, String(c.cost), 68, 68, 70, { size: 58, family: BANG, color: '#fffdf2', stroke: '#3a2604', strokeW: 7 }); }
      else { sphere(ctx, 66, 66, 42, '#3f7fc4', c.cost); }
    }
    if (c.activate) { ctx.beginPath(); ctx.arc(650, 666, 30, 0, Math.PI * 2); ctx.fillStyle = '#4f8a3a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#e9f5d9'; ctx.stroke(); R.icon(ctx, 'lightning-arc', 630, 646, 40, '#ffffff'); }
    const bon = (c.bonuses || []).filter(b => b && b.skill && b.value);
    const loy = deck === 'ally' && c.loyalty != null && c.loyalty !== '';
    const fl = loy ? (c.flavour ? (bottomFlavour(ctx, c.flavour, { x: box.x + 96, y: box.y, w: box.w - 96, h: box.h }, 0, 0), 92) : 92) : bottomFlavour(ctx, c.flavour, box, 0, 0);
    const list = deck === 'ally' ? [c.immobile ? { kind: 'head', text: 'IMMOBILE', size: 40, color: '#5a3a12' } : null, bon.length ? { kind: 'bonus', items: bon } : null, body(c.text, 34)]
      : [c.immobile ? { kind: 'head', text: 'IMMOBILE', size: 40, color: '#5a3a12' } : null, body(c.text, 33), bon.length ? { kind: 'bonus', items: bon } : null];
    blocks(ctx, list, { x: box.x, y: box.y + 4, w: box.w - (c.activate ? 50 : 0), h: box.h - fl - 4 }, fl ? 'top' : 'middle');
    if (loy) {
      /* as on the official cards: the word centred above the purple disc, with a clear gap */
      const lx = 122, ly = 952, lr = 29;
      smallCaps(ctx, 'Loyalty', lx, ly - lr - 19, 120, 31, { color: '#1e140a', small: 0.8 });
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); const g = ctx.createRadialGradient(lx - 8, ly - 10, 2, lx, ly, lr); g.addColorStop(0, '#7a3fa3'); g.addColorStop(1, '#2e0f4a'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#0d0612'; ctx.stroke();
      line(ctx, String(c.loyalty), lx, ly + 2, 44, { size: 46, family: BANG, color: '#fff', stroke: '#0d0612', strokeW: 5 });
    }
    footer(ctx, c);
  };
  T.gear = kit('gear', '#8fa069');
  T.ally = kit('ally', '#b98a62');
  T.common = kit('common', '#b8a07a');
  T.mission = (ctx, c) => {
    const box = standard(ctx, c, 'mission', { keywords: 'Personal Mission', tint: '#9b86a8' });
    blocks(ctx, [{ kind: 'head', text: 'OBJECTIVE', size: 42, color: '#5e2a78' }, body(c.objective, 37), { kind: 'gap', h: 10 }, { kind: 'head', text: 'REWARD', size: 42, color: '#5e2a78' }, body(c.reward, 37), c.flavour ? { kind: 'gap', h: 10 } : null, flav(c.flavour, 31)], box);
    footer(ctx, c);
  };
  T.location = (ctx, c) => {
    const box = standard(ctx, c, 'location', { keywords: [c.region, c.spaceType].filter(Boolean).join(', ') || 'Location', tint: '#7fa3a0' });
    blocks(ctx, [{ kind: 'head', text: (c.name || '').toUpperCase(), size: 60, color: '#123a40', family: CIN, sw: 4 }, body(c.text, 36)], box);
    footer(ctx, c);
  };
  T.villain = (ctx, c) => {
    const seed = R.hash(c.id);
    img(ctx, 'front-villain', 0, 0, 750, 1050);
    art(ctx, c.art, 64, 124, 548, 622, c.icon, '#7f8f6a', seed);
    ctx.strokeStyle = 'rgba(10,6,2,.9)'; ctx.lineWidth = 3; ctx.strokeRect(64, 124, 548, 622);
    smallCaps(ctx, c.name || '', 430, 84, 500, 80, { family: BANG, weight: 400, small: 0.8, keepLower: true, color: '#fffdf2', stroke: '#0c0703', strokeW: 9, letter: 2 });
    if (c.subtitle) smallCaps(ctx, c.subtitle, 700, 148, 380, 44, { family: BANG, weight: 400, small: 0.8, keepLower: true, color: '#d8291c', stroke: '#1a0503', strokeW: 6, letter: 1, align: 'right' });
    factionCoin(ctx, c, 108, 104, 64);
    sphere(ctx, 636, 300, 50, SPH.search, c.search != null ? c.search : 3, { splash: true }); arcText(ctx, 'SEARCH', 636, 300, 74, 34, '#fffdf2', '#1a0d04', -115);
    sphere(ctx, 636, 478, 50, SPH.combat, c.combat != null ? c.combat : 3, { splash: true }); arcText(ctx, 'COMBAT', 636, 478, 74, 34, '#fffdf2', '#1a0d04', -115);
    img(ctx, 'banner-steel', 34, 730, 640, 62); keywords(ctx, c.keywords || 'Villain', 354, 761, 430, 32);
    const ab = (c.abilities || []).filter(a => a && (a.name || a.text)).map(a => `${a.name ? '{n}' + a.name + '{/n} – ' : ''}${a.text || ''}`);
    villainText(ctx, ab, { x: 70, y: 800, w: 420, h: 190 });
    img(ctx, 'crate', 455, 770, 285, 263);
    line(ctx, String(c.wounds || 6), 455 + 150, 770 + 128, 120, { size: 140, family: '"Alfa Slab One", Georgia, serif', color: '#2a231c', stroke: '#d8c7a5', strokeW: 6 });
    line(ctx, 'DEFENSE:', 402, 1003, 150, { size: 34, family: BANG, color: '#fffdf2', stroke: '#0c0703', strokeW: 5, align: 'right' });
    ctx.beginPath(); ctx.arc(428, 1003, 20, 0, Math.PI * 2); ctx.fillStyle = '#c4231a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1a0503'; ctx.stroke();
    line(ctx, String(c.defense || 0), 428, 1006, 30, { size: 30, family: GOUDY, color: '#fff' });
    setLine(ctx, c, 240, 1032, 340, 20);
  };
  /* ability text: name in red small caps */
  const villainText = (ctx, abil, box) => {
    let size = 36, ok = false, lines;
    const build = () => {
      lines = []; const lh = size * 1.12;
      abil.forEach(a => {
        const m = a.match(/^\{n\}(.*?)\{\/n\}(.*)$/); const name = m ? m[1] + ' \u2013' : ''; const rest = (m ? m[2].replace(/^\s*\u2013\s*/, '') : a).trim();
        ctx.font = `700 ${size * 0.95}px ${OSW}`; const nw = name ? scW(ctx, name, size * 0.95) : 0;
        const L = layout(ctx, rest, box.w, size, { lh: 1.12 });
        // first line shares space with the name
        const first = layout(ctx, rest, box.w - nw - 4, size, { lh: 1.12 });
        let words = first.lines[0] ? first.lines[0] : { ws: [], w: 0 };
        lines.push({ name, nw, ln: words });
        const remain = rest.split(/\s+/).filter(Boolean).slice(words.ws.filter(w => w.t).length).join(' ');
        if (remain.trim()) layout(ctx, remain, box.w, size, { lh: 1.12 }).lines.forEach(l => lines.push({ ln: l }));
      });
      return lines.length * lh;
    };
    for (; size > 18; size -= 1) { if (build() <= box.h) { ok = true; break; } }
    const lh = size * 1.12;
    lines.forEach((l, i) => {
      const y = box.y + i * lh + size * 0.82; let x = box.x;
      if (l.name) { drawSC(ctx, l.name, x, y, size * 0.95, '#b3170f'); x += l.nw + 4; }
      drawText(ctx, { lines: [l.ln], lh, size }, x, y - size * 0.82, box.w, { align: 'left' });
    });
  };
  const scW = (ctx, t, s) => { let w = 0; t.split(/(\s+)/).forEach(p => { if (!p.trim()) { ctx.font = `400 ${s}px ${GOUDY}`; w += ctx.measureText(' ').width; return; } ctx.font = `400 ${s}px ${GOUDY}`; w += ctx.measureText(p[0].toUpperCase()).width; ctx.font = `400 ${s * 0.78}px ${GOUDY}`; w += ctx.measureText(p.slice(1).toUpperCase()).width; }); return w; };
  const drawSC = (ctx, t, x, y, s, color) => { ctx.fillStyle = color; t.split(/(\s+)/).forEach(p => { if (!p.trim()) { ctx.font = `400 ${s}px ${GOUDY}`; x += ctx.measureText(' ').width; return; } ctx.font = `400 ${s}px ${GOUDY}`; ctx.fillText(p[0].toUpperCase(), x, y); x += ctx.measureText(p[0].toUpperCase()).width; ctx.font = `400 ${s * 0.78}px ${GOUDY}`; ctx.fillText(p.slice(1).toUpperCase(), x, y); x += ctx.measureText(p.slice(1).toUpperCase()).width; }); };

  const setMark = (ctx, c, sx, sy, r) => { ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1e140a'; ctx.stroke(); markIcon(ctx, c, sx, sy, r, r * 0.7); };
  /* ---------- artifact and adventure (1050 x 750) ---------- */
  const ART_SLOTS = { relic: [882, 80, 130, 125], armor: [884, 205, 130, 129], weapon: [884, 329, 130, 130], temple: [885, 459, 130, 128] };
  const ADV_SLOTS = { myth: [865, 51, 134, 130], fate: [863, 169, 134, 133], magik: [862, 286, 134, 133], death: [862, 410, 134, 130] };
  T.artifact = (ctx, c) => {
    art(ctx, c.art, 36, 70, 909, 537, c.icon, '#c9a24a', R.hash(c.id));
    img(ctx, 'artifact-frame', 0, 0, 1050, 750);
    const marks = (c.marks || []).slice(); if (c.temple && !marks.includes('temple')) marks.push('temple');
    marks.forEach(m => { const s = ART_SLOTS[m]; if (s) img(ctx, 'icon-' + m, s[0], s[1], s[2], s[3]); });
    line(ctx, String(c.fortune != null && c.fortune !== '' ? c.fortune : '#'), 146, 602, 150, { size: 84, family: BANG, color: '#fffdf2', stroke: '#3a2604', strokeW: 6 });
    smallCaps(ctx, c.name || '', 586, 624, 600, 88, { family: BANG, weight: 400, small: 0.8, keepLower: true, color: '#fffdf2', stroke: '#0c0703', strokeW: 6, letter: 5, hscale: 1.28, shadow: 'rgba(0,0,0,.55)' });
    setMark(ctx, c, 976, 666, 22);
    setLine(ctx, c, 525, 738, 600, 15);
    let txt = c.text || '';
    if (c.temple) txt = `**Temple:** place ${c.templeFortune || 0} Fortune here.${c.escape && c.escape.skill ? ' **Escape:** ' + FG.testText(c.escape) + '.' : ''}${txt ? ' ' + txt : ''}`;
    if (txt) {
      const L = layout(ctx, txt, 760, 30, { lh: 1.12 }); const h = L.h + 18; const y = 84;
      ctx.save(); ctx.globalAlpha = 0.92; R.rr(ctx, 70, y, 800, h, 8); ctx.fillStyle = '#efe6b8'; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = '#3a2a10'; ctx.stroke(); ctx.restore();
      drawText(ctx, L, 90, y + 9, 760, { align: 'center' });
    }
  };
  T.adventure = (ctx, c) => {
    img(ctx, 'adventure-frame', 0, 0, 1050, 750);
    if (c.art && c.art.src && R.img(c.art.src)) {
      const tmp = document.createElement('canvas'); const s = ctx.getTransform().a; tmp.width = Math.round(760 * s); tmp.height = Math.round(440 * s);
      const t = tmp.getContext('2d'); t.setTransform(s, 0, 0, s, 0, 0); R.art(t, c.art, 0, 0, 760, 440, c.icon, '#9c9177', 1);
      t.globalCompositeOperation = 'destination-in'; const g = t.createRadialGradient(380, 220, 120, 380, 220, 420); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); t.fillStyle = g; t.fillRect(0, 0, 760, 440);
      ctx.save(); ctx.globalAlpha = 0.95; ctx.drawImage(tmp, 85, 55, 760, 440); ctx.restore();
    }
    (c.marks || []).forEach(m => { const s = ADV_SLOTS[m]; if (s) img(ctx, 'icon-' + m, s[0], s[1], s[2], s[3]); });
    if (c.flavour) { let fs = 28, L; for (; fs > 18; fs -= 1) { L = layout(ctx, c.flavour, 545, fs, { italic: true, lh: 1.15 }); if (L.h <= 330) break; } drawText(ctx, L, 171, 108, 545, { align: 'left', color: c.art && c.art.src ? '#fffaf0' : '#3a2812' }); }
    setMark(ctx, c, 980, 705, 22);
    setLine(ctx, c, 525, 739, 600, 15);
    smallCaps(ctx, c.name || '', 115, 560, 680, 88, { family: BANG, weight: 400, small: 0.8, keepLower: true, color: '#fffdf2', stroke: '#0c0703', strokeW: 6, letter: 5, align: 'left', hscale: 1.28, shadow: 'rgba(0,0,0,.55)' });
    img(ctx, 'adv-rules', 108, 610, 586, 116);
    if (c.text) { const BX = 146, BW = 508, BY = 642, BH = 46; let s = 26, L; for (; s > 12; s -= 1) { L = layout(ctx, c.text, BW, s, { lh: 1.08 }); if (L.h <= BH) break; } drawText(ctx, L, BX, BY + (BH - L.h) / 2 + 1, BW, { align: 'left' }); }
    { /* centre the glyph box on the red shield (shield centre 893, 621) */
      const t = String(c.danger || 3); ctx.save(); ctx.font = `400 100px ${BANG}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText(t), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
      const x = 893 - (r - l) / 2, y = 621 + (a - d) / 2;
      ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#2a0c05'; ctx.strokeText(t, x, y); ctx.fillStyle = '#fffdf2'; ctx.fillText(t, x, y); ctx.restore();
    }
  };

  /* ---------- hero sheet (1800 x 1200) ---------- */
  T.hero = (ctx, c) => {
    ctx.fillStyle = '#1d2a22'; ctx.fillRect(0, 0, 1800, 1200);
    art(ctx, c.art, 25, 115, 784, 962, c.icon, '#a98a5c', R.hash(c.id));
    img(ctx, 'hero-bg', 0, 0, 1800, 1200);
    smallCaps(ctx, c.name || 'Hero', 61, 76, 760, 116, { family: BANG, weight: 400, small: 0.8, keepLower: true, color: '#fffdf2', stroke: '#0c0703', strokeW: 11, letter: 3, align: 'left' });
    if (c.subtitle) smallCaps(ctx, c.subtitle, 804, 156, 420, 54, { family: BANG, weight: 400, small: 0.8, keepLower: true, color: '#f2d33a', stroke: '#0c0703', strokeW: 7, letter: 1, align: 'right' });
    img(ctx, 'world', 1213, 24, 97, 98);
    ctx.font = `400 60px ${BANG}`; const sw = ctx.measureText('START: ').width;
    line(ctx, 'START:', 1322, 76, 200, { size: 60, family: BANG, color: '#e8281c', stroke: '#0c0703', strokeW: 7, align: 'left', letter: 1 });
    line(ctx, (c.startCity || '').toUpperCase(), 1322 + sw + 6, 76, 1780 - 1322 - sw, { size: 60, family: BANG, color: '#fffdf2', stroke: '#0c0703', strokeW: 7, align: 'left', letter: 1 });
    const kw = String(c.keywords || '').split(',').map(s => s.trim()).filter(Boolean);
    if (kw.length) {
      let size = 40; ctx.font = `700 ${size}px ${OSW}`; const gap = 34; const total = () => kw.reduce((a, k) => a + ctx.measureText(k.toUpperCase()).width, 0) + gap * (kw.length - 1);
      while (total() > 470 && size > 20) { size -= 1; ctx.font = `700 ${size}px ${OSW}`; }
      let x = 408 - total() / 2; ctx.textBaseline = 'middle';
      kw.forEach((k, i) => { if (i) { img(ctx, 'divider', x + gap / 2 - 10, 985, 21, 34); x += gap; } ctx.fillStyle = '#2a1a08'; ctx.fillText(k.toUpperCase(), x, 1003); x += ctx.measureText(k.toUpperCase()).width; });
      ctx.textBaseline = 'alphabetic';
    }
    // abilities
    const abil = (c.abilities || []).filter(a => a && (a.name || a.text));
    let size = 50, rows;
    const build = () => { rows = abil.map(a => { const nm = a.name ? a.name + ' -' : ''; const nw = nm ? scW(ctx, nm, size) + 14 : 0; const L = layout(ctx, a.text || '', 780 - nw, size * 0.72, { lh: 1.18 }); return { a, nm, nw, L, h: Math.max(size * 1.1, L.h + size * 0.2) }; }); const t = rows.reduce((s, r) => s + r.h, 0); return t + Math.max(0, rows.length - 1) * size * 1.2; };
    while (build() > 430 && size > 22) size -= 1;
    const gap = rows.length > 1 ? Math.min(size * 1.6, (430 - rows.reduce((s, r) => s + r.h, 0)) / (rows.length - 1)) : 0;
    let y = 300;
    rows.forEach(r => { if (r.nm) drawSC(ctx, r.nm, 917, y + size * 0.85, size, '#a3170f'); drawText(ctx, r.L, 917 + r.nw, y + size * 0.85 - r.L.size * 0.82, 780 - r.nw, { align: 'left' }); y += r.h + gap; });
    if (c.quote) { const L = layout(ctx, c.quote, 780, 32, { italic: true }); drawText(ctx, L, 868, 790 - L.h / 2 + 10, 780, { align: 'left' }); }
    const sk = c.skills || {};
    [['combat', 873, 940], ['agility', 1112, 938], ['cunning', 980, 1074], ['lore', 1228, 1073]].forEach(([k, x, yy]) => line(ctx, String(sk[k] != null ? sk[k] : 3), x, yy + 4, 70, { size: 66, family: GOUDY, color: '#fffdf2', stroke: '#140a04', strokeW: 7 }));
    line(ctx, String(c.wounds || 6), 1620, 1004, 140, { size: 150, family: '"Alfa Slab One", Georgia, serif', color: '#2a231c', stroke: '#d8c7a5', strokeW: 6 });
    line(ctx, String(c.defense || 0), 1514, 1099, 30, { size: 30, family: GOUDY, color: '#fff' });
  };

  /* ---------- Vile Organization cards: 1200 x 1800 (4 x 6 in), Zeppelin 1800 x 1200 ---------- */
  const VO_RED = '#a8160e';
  const emblemIn = (ctx, c, cx, cy, r, color = '#b3170f') => {
    const im = c.emblemImg && R.img(c.emblemImg);
    if (im) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); const k = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight); ctx.drawImage(im, cx - im.naturalWidth * k / 2, cy - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); ctx.restore(); }
    else if (c.emblem) { const z = r * 1.5; R.icon(ctx, c.emblem, cx - z / 2 + r * 0.04, cy - z / 2 + r * 0.05, z, 'rgba(40,8,4,.55)'); R.icon(ctx, c.emblem, cx - z / 2, cy - z / 2, z, color); }
  };
  const voCoin = (ctx, c, cx, cy, r) => { img(ctx, 'coin', cx - r, cy - r, 2 * r, 2 * r); emblemIn(ctx, c, cx, cy, r * 0.82); };
  const voTitle = (ctx, text, cx, cy, maxW, size, color, stroke) => smallCaps(ctx, text || '', cx, cy, maxW, size, { family: BANG, weight: 400, small: 0.82, keepLower: true, color, stroke, strokeW: size * 0.13, letter: 2 });
  const voSearch = (ctx, cx, cy, value, z = 1) => {
    const w = 188 * z, hgt = 177 * z; img(ctx, 'vo-search', cx - w / 2, cy - hgt / 2, w, hgt);
    line(ctx, String(value), cx + 8 * z, cy + 18 * z, 80 * z, { size: 78 * z, family: GOUDY, color: '#fffdf2', stroke: '#1a2a0a', strokeW: 7 * z });
  };
  const oswald = (ctx, text, x, y, size, color = '#16120c', align = 'left', maxW) => {
    ctx.save(); ctx.font = `700 ${size}px ${OSW}`; let w = ctx.measureText(text).width; const k = maxW && w > maxW ? maxW / w : 1;
    ctx.translate(align === 'center' ? x - w * k / 2 : x, y); ctx.scale(k, 1); ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
  };
  /* Flowing text panel. items: title, flav, text, divider, bar, row, rhead, gap. Shrinks until it fits. */
  const voFlow = (ctx, items, box, o = {}) => {
    items = items.filter(Boolean);
    const widthAt = (y) => { for (const n of (o.narrow || [])) if (y >= n.from && y < n.to) return n.w; return box.w; };
    const plan = (s) => {
      const ops = []; let y = box.y;
      items.forEach((it) => {
        const w = widthAt(y), k = s / 34;
        switch (it.kind) {
          case 'title': { const h = s * 1.38; ops.push({ it, y, h, w }); y += h; break; }
          case 'flav': { const L = layout(ctx, it.text, w - (it.indent ? s : 0), s * 0.94, { italic: true, lh: 1.08 }); ops.push({ it, y, h: L.h, w, L }); y += L.h + s * 0.12; break; }
          case 'text': { const L = layout(ctx, it.text, w - (it.indent ? s : 0), s, { lh: 1.1 }); ops.push({ it, y, h: L.h, w, L }); y += L.h + s * 0.32; break; }
          case 'divider': { const h = s * 1.2; ops.push({ it, y, h, w }); y += h; break; }
          case 'bar': case 'row': { const h = 104 * k; ops.push({ it, y, h, w }); y += h + s * 0.25; break; }
          case 'rhead': { const h = s * 1.7; ops.push({ it, y, h, w }); y += h; break; }
          case 'gap': { y += s * (it.h || 0.5); break; }
        }
      });
      return { ops, end: y };
    };
    let s = o.size || 34, P;
    for (; s >= 13; s -= 0.5) { P = plan(s); if (P.end <= box.y + box.h) break; }
    const k = s / 34;
    P.ops.forEach(({ it, y, h, w, L }) => {
      const x = box.x;
      switch (it.kind) {
        case 'title': drawSC(ctx, it.text + (it.dash ? ' –' : ''), x, y + s * 1.12, s * 1.18, it.color || VO_RED); break;
        case 'flav': drawText(ctx, L, x + (it.indent ? s : 0), y, w, { align: it.center ? 'center' : 'left' }); break;
        case 'text': drawText(ctx, L, x + (it.indent ? s : 0), y, w, { align: it.center ? 'center' : 'left' }); break;
        case 'divider': { const dw = box.w + 70, dh = 144 * dw / 1050; img(ctx, 'vo-divider', x - 35, y + h / 2 - 35 * dw / 1050, dw, dh); break; }
        case 'bar': {
          img(ctx, 'vo-bar2', x - 24, y, box.w + 48, h);
          oswald(ctx, it.text || '', x + 4, y + h / 2 + 2 * k, 56 * k, '#16120c', 'left', box.w - (it.search != null && it.search !== '' ? 210 * k : 20));
          if (it.search != null && it.search !== '') voSearch(ctx, x + box.w - 70 * k, y + h / 2, it.search, 0.85 * k * 1.25);
          break;
        }
        case 'row': {
          img(ctx, 'vo-bar', x - 24, y, box.w + 48, h);
          oswald(ctx, it.roll || '', x + 30 * k, y + h / 2 + 2 * k, 60 * k, '#16120c', 'left', 200 * k);
          oswald(ctx, it.text || '', x + box.w * 0.58, y + h / 2 + 2 * k, 56 * k, '#16120c', 'center', box.w * 0.7);
          break;
        }
        case 'rhead': {
          ctx.font = `700 ${s * 1.3}px ${GOUDY}`; ctx.fillStyle = INK; ctx.textBaseline = 'middle';
          ctx.fillText('D6 Roll', x + 40 * k, y + h * 0.48); ctx.textAlign = 'center'; ctx.fillText('Result', x + box.w * 0.55, y + h * 0.48); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
          ctx.strokeStyle = 'rgba(30,20,10,.75)'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(x - 10, y + h - 4 * k); ctx.lineTo(x + box.w + 10, y + h - 4 * k); ctx.stroke(); break;
        }
      }
    });
  };
  const voSections = (list, o = {}) => {
    const out = [];
    (list || []).filter(x => x && (x.title || x.text || x.flavour)).forEach((sec, i) => {
      if (i && o.dividers) out.push({ kind: 'divider' });
      if (o.bars) { out.push({ kind: 'bar', text: sec.title || '', search: sec.search }); if (sec.search != null && sec.search !== '') out.push({ kind: 'gap', h: 1.1 }); }
      else if (sec.title) out.push({ kind: 'title', text: sec.title, dash: !!o.dash });
      if (sec.flavour) out.push({ kind: 'flav', text: sec.flavour, indent: !o.bars });
      if (sec.text) out.push({ kind: 'text', text: sec.text, indent: !o.bars });
    });
    return out;
  };
  const voFooter = (ctx, c) => setLine(ctx, c, 600, 1777, 800, 28);
  const voHeader = (ctx, c, title) => {
    img(ctx, 'vo-trident-l', 133, 93, 141, 83); img(ctx, 'vo-trident-r', 937, 93, 141, 83);
    voTitle(ctx, title, 605, 135, 640, 66, '#b0261a', '#1a0805');
  };
  T.vileOrg = (ctx, c) => {
    img(ctx, 'vo-rules', 0, 0, 1200, 1800);
    art(ctx, c.art, 800, 300, 270, 480, c.icon || 'cowled', '#8f9a6a', R.hash(c.id));
    voCoin(ctx, c, 142, 139, 64); voCoin(ctx, c, 1070, 139, 64);
    voTitle(ctx, c.name, 606, 137, 780, 70, '#fffdf2', '#1a0d04');
    ctx.save(); ctx.font = `700 46px ${OSW}`; ctx.textBaseline = 'middle'; ctx.fillStyle = '#16120c'; ctx.fillText('Henchmen:', 119, 247); const hw = ctx.measureText('Henchmen: ').width;
    ctx.fillStyle = '#3d7a2e'; ctx.font = `700 42px ${OSW}`; const hn = c.henchmen || ''; const room = 726 - 119 - hw; const nw = ctx.measureText(hn).width; ctx.translate(119 + hw, 247); ctx.scale(nw > room ? room / nw : 1, 1); ctx.fillText(hn, 0, 0); ctx.restore();
    voFlow(ctx, voSections(c.sections, { dividers: true }), { x: 100, y: 440, w: 1000, h: 1290 }, { size: 46, narrow: [{ from: 0, to: 770, w: 690 }] });
    voFooter(ctx, c, 70, 1755);
  };
  T.vileTactics = (ctx, c) => {
    img(ctx, 'vo-plain', 0, 0, 1200, 1800); voHeader(ctx, c, c.name);
    const hasCoin = c.emblem || c.emblemImg; if (hasCoin) voCoin(ctx, c, 1035, 290, 62);
    const rows = (c.rows || []).filter(r => r && (r.roll || r.title || r.text));
    const items = voSections(c.sections, {}).concat(rows.length ? [{ kind: 'gap', h: 0.3 }, { kind: 'rhead' }, { kind: 'gap', h: 0.3 }] : []);
    rows.forEach(r => { items.push({ kind: 'row', roll: r.roll, text: r.title }); if (r.flavour) items.push({ kind: 'flav', text: r.flavour, center: true }); if (r.text) items.push({ kind: 'text', text: r.text, center: true }); });
    voFlow(ctx, items, { x: 110, y: 230, w: 980, h: 1500 }, { size: 44, narrow: hasCoin ? [{ from: 0, to: 370, w: 830 }] : [] });
    voFooter(ctx, c, 70, 1755);
  };
  T.vileOutpost = (ctx, c) => {
    img(ctx, 'vo-plain', 0, 0, 1200, 1800); voHeader(ctx, c, c.name);
    const secs = (c.sections || []).slice(); if (c.search != null && c.search !== '' && secs.length) secs[secs.length - 1] = Object.assign({}, secs[secs.length - 1], { search: c.search });
    const items = [c.intro ? { kind: 'text', text: c.intro, center: true } : null, c.intro ? { kind: 'divider' } : null].concat(voSections(secs, { bars: true, dividers: true }));
    voFlow(ctx, items, { x: 120, y: 240, w: 960, h: 1490 }, { size: 44 });
    voFooter(ctx, c, 70, 1755);
  };
  T.vileZeppelin = (ctx, c, side) => {
    const s = side === 'back' ? Object.assign({ id: c.id, emblem: c.emblem, emblemImg: c.emblemImg }, c.back || {}) : c;
    art(ctx, s.art, 42, 155, 748, 781, s.icon || 'zeppelin', '#7d93a8', R.hash(c.id + side));
    img(ctx, 'vo-zeppelin', 0, 0, 1800, 1200);
    voCoin(ctx, c, 135, 127, 82);
    if (s.label) voTitle(ctx, s.label, 330, 80, 330, 62, '#fffdf2', '#1a0d04');
    voTitle(ctx, s.name, 500, s.label ? 172 : 140, 560, 104, '#fffdf2', '#1a0d04');
    if (s.flavour) { const L = layout(ctx, s.flavour, 700, 32, { italic: true, lh: 1.1 }); drawText(ctx, L, 62, 1130 - L.h, 700, { align: 'center', color: '#fbf3df' }); }
    const hasS = s.search != null && s.search !== '';
    if (hasS) voSearch(ctx, 1690, 1040, s.search, 1);
    voFlow(ctx, voSections(s.sections, { dash: true }), { x: 830, y: 150, w: 860, h: 990 }, { size: 42, narrow: hasS ? [{ from: 930, to: 9999, w: 700 }] : [] });
  };
  { const hero = T.hero, zep = T.vileZeppelin;
    T.hero = (ctx, c, ...a) => { hero(ctx, c, ...a); setLine(ctx, c, 900, 1187, 1000, 22); };
    T.vileZeppelin = (ctx, c, ...a) => { zep(ctx, c, ...a); setLine(ctx, c, 900, 1178, 1000, 26); }; }
  T.vileBack = (ctx, c, wide) => {
    if (wide) { ctx.save(); ctx.translate(1800, 0); ctx.rotate(Math.PI / 2); }
    img(ctx, 'vo-back', 0, 0, 1200, 1800);
    const cx = 596, cy = 1020, r = 350;
    const g = ctx.createRadialGradient(cx - 90, cy - 110, 30, cx, cy, r); g.addColorStop(0, '#fff1a0'); g.addColorStop(0.45, '#f2c533'); g.addColorStop(1, '#b77a0c');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    emblemIn(ctx, c, cx, cy, r * 0.78, '#8e1a12');
    if (wide) ctx.restore();
  };

  /* ---------- keyword badge (Animal, Monster, Sidekick and the like) ---------- */
  const BADGE_COL = { red: ['#e0402c', '#7d0f06'], green: ['#5db04a', '#1e5414'], blue: ['#4c8fd6', '#173f73'], gold: ['#f2c94a', '#8a5a08'], black: ['#4a4a4a', '#0c0c0c'] };
  const kwBadge = (ctx, s, cx, cy, r) => {
    if (!s || !s.badge) return; const col = BADGE_COL[s.badgeColor] || BADGE_COL.red;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 2, cx, cy, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.13; ctx.strokeStyle = '#fff8ea'; ctx.stroke(); ctx.lineWidth = r * 0.05; ctx.strokeStyle = '#1a0c04'; ctx.stroke(); ctx.restore();
    R.icon(ctx, s.badge, cx - r * 0.62, cy - r * 0.62, r * 1.24, '#ffffff');
  };
  { const wrap = (name, fn) => { const f = T[name]; T[name] = (ctx, c, side) => { f(ctx, c, side); fn(ctx, c, side); }; };
    ['event', 'villainEvent', 'city', 'gear', 'ally', 'common'].forEach(n => wrap(n, (ctx, c) => kwBadge(ctx, c, c.activate ? 584 : 652, 668, 34)));
    wrap('enemy', (ctx, c) => kwBadge(ctx, c, 640, 672, 36));
    wrap('danger', (ctx, c, side) => kwBadge(ctx, side === 'back' ? Object.assign({}, c.back || {}) : c, 646, 692, 36)); }

  /* ---------- two-sided cards built from other templates ---------- */
  const keep = (c) => ({ id: c.id, set: c.set, setIcon: c.setIcon, setIconImg: c.setIconImg, author: c.author, deckName: c.deckName, emblem: c.emblem, emblemImg: c.emblemImg });
  T.enemyRef = (ctx, c, side) => T.enemy(ctx, side === 'back' ? Object.assign(keep(c), { emblem: '', emblemImg: '' }, c.back || {}, { id: c.id + 'b' }) : c);
  T.vileCharts = (ctx, c, side) => T.vileTactics(ctx, side === 'back' ? Object.assign(keep(c), c.back || {}) : c);

  /* ---------- tokens (600 x 600 template = 25 mm) ---------- */
  const TOK = { gold: ['#ffe58a', '#e0a91c', '#8a5a08'], red: ['#ff7b62', '#c22612', '#5c0a03'], green: ['#9fe08a', '#3f8a2e', '#163d0e'], blue: ['#9cc8ff', '#2e68a8', '#0f2a4d'],
    black: ['#4a4744', '#1b1a19', '#050505'], white: ['#ffffff', '#ece6d8', '#9c9585'], purple: ['#c9a2f0', '#6b3fa0', '#2a1145'] };
  const tokenFace = (ctx, s, seed) => {
    const C = 300, R0 = 296, rim = 34, inner = R0 - rim; const fill = TOK[s.fill] || TOK.gold, ring = TOK[s.ring] || TOK.black;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 600, 600);
    ctx.beginPath(); ctx.arc(C, C, R0, 0, Math.PI * 2); const gr = ctx.createRadialGradient(C - 80, C - 90, 40, C, C, R0); gr.addColorStop(0, ring[0]); gr.addColorStop(0.55, ring[1]); gr.addColorStop(1, ring[2]); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(C, C, inner, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createRadialGradient(C - 90, C - 100, 20, C, C, inner); g.addColorStop(0, fill[0]); g.addColorStop(0.6, fill[1]); g.addColorStop(1, fill[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 600);
    const im = s.art && s.art.src && R.img(s.art.src);
    if (im) { const a = s.art, z = a.zoom || 1, k = Math.max(2 * inner / im.naturalWidth, 2 * inner / im.naturalHeight) * z, w = im.naturalWidth * k, h = im.naturalHeight * k;
      ctx.drawImage(im, C - w / 2 + (a.x || 0) * inner, C - h / 2 + (a.y || 0) * inner, w, h); }
    else if (s.icon) { const sz = inner * 1.25; R.icon(ctx, s.icon, C - sz / 2 + 5, C - sz / 2 + 5, sz, 'rgba(0,0,0,.35)'); R.icon(ctx, s.icon, C - sz / 2, C - sz / 2, sz, s.fill === 'white' || s.fill === 'gold' ? '#8e1a12' : '#fff6e2'); }
    const sh = ctx.createRadialGradient(C, C, inner * 0.78, C, C, inner); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, 600, 600);
    ctx.restore();
    if (s.label) { const t = String(s.label).toUpperCase(); let size = 78; ctx.font = `400 ${size}px ${BANG}`; while (ctx.measureText(t).width > inner * 1.55 && size > 30) { size -= 2; ctx.font = `400 ${size}px ${BANG}`; }
      line(ctx, t, C + (s.emblem || s.emblemImg ? 36 : 0), C + inner * 0.68, inner * 1.6, { size, family: BANG, color: '#fffdf2', stroke: '#140c04', strokeW: size * 0.16 }); }
    if (s.emblem || s.emblemImg) factionCoin(ctx, s, C - inner * 0.62, C + inner * 0.55, 46);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(C, C, R0, 0, Math.PI * 2); ctx.stroke();
  };
  T.token = (ctx, c, side) => {
    if (side === 'back') { const b = c.back || {}; tokenFace(ctx, { fill: b.fill || 'black', ring: c.ring || 'black', icon: b.icon, art: b.art, label: b.label }, R.hash(c.id + 'b')); }
    else tokenFace(ctx, c, R.hash(c.id));
  };

  /* ---------- standees (500 x 2300 template = 25 x 115 mm) ---------- */
  T.standee = (ctx, c) => {
    const W = 500, TAB = 300, PANEL = 850, BG = { white: '#ffffff', parchment: '#efe0bb', dark: '#2a241d' };
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, 2300);
    const panel = (y, flip) => {
      ctx.save(); if (flip) { ctx.translate(W, y * 2 + PANEL); ctx.rotate(Math.PI); }
      ctx.beginPath(); ctx.rect(0, y, W, PANEL); ctx.clip(); ctx.fillStyle = BG[c.bg] || BG.white; ctx.fillRect(0, y, W, PANEL);
      const im = c.art && c.art.src && R.img(c.art.src);
      if (im) { const a = c.art, z = a.zoom || 1, k = Math.min(W / im.naturalWidth, (PANEL - (c.showName ? 70 : 10)) / im.naturalHeight) * z, w = im.naturalWidth * k, h = im.naturalHeight * k;
        ctx.drawImage(im, (W - w) / 2 + (a.x || 0) * W, y + PANEL - (c.showName ? 70 : 10) - h + (a.y || 0) * PANEL, w, h); }
      else { const sz = W * 0.8; R.icon(ctx, c.icon || 'person', (W - sz) / 2, y + PANEL - sz - 90, sz, c.bg === 'dark' ? '#e8dcc0' : '#2a1d10'); }
      if (c.showName && c.name) line(ctx, String(c.name).toUpperCase(), W / 2, y + PANEL - 36, W - 30, { size: 40, family: OSW, weight: 700, color: c.bg === 'dark' ? '#fffdf2' : '#1e140a' });
      ctx.restore();
    };
    const tab = (y) => { ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.strokeRect(2, y + 2, W - 4, TAB - 4); ctx.beginPath(); ctx.moveTo(W / 2, y + (y ? TAB * 0.45 : 0)); ctx.lineTo(W / 2, y + (y ? TAB : TAB * 0.55)); ctx.stroke(); };
    tab(0); panel(TAB, true); panel(TAB + PANEL, false); tab(TAB + 2 * PANEL);
    ctx.setLineDash([18, 14]); ctx.lineWidth = 3; ctx.strokeStyle = '#777'; [TAB, TAB + PANEL, TAB + 2 * PANEL].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }); ctx.setLineDash([]);
    ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.strokeRect(2, 2, W - 4, 2296);
  };

  /* ---------- backs ---------- */
  const BACK_IMG = { event: 'back-event', villainEvent: 'back-villainEvent', city: 'back-city', enemy: 'back-enemy', villain: 'back-villain', gear: 'back-gear', ally: 'back-ally', common: 'back-common', artifact: 'back-artifact', adventure: 'back-adventure', mission: 'back-mission', location: 'back-location' };

  /* ---------- override draw ---------- */
  const SCALE = { poker: 750 / 63.5, wide: 1050 / 88.9, hero: 1800 / 203.2, org: 1200 / 101.6, orgWide: 1800 / 152.4, token: 600 / 25, standee: 500 / 25 };
  R.draw = (ctx, card, side = 'front', dpi = 150) => {
    const t = FG.TYPES[card.type]; const size = t.size; const sz = FG.SIZES[size]; const s = dpi / 25.4;
    ctx.save();
    if (side === 'deckback') {
      const custom = card.backImg || R.customBacks[t.deck];
      const im = custom && R.img(custom);
      if (!im && t.deck === 'vile') { const k = s / SCALE[size]; ctx.setTransform(k, 0, 0, k, 0, 0); T.vileBack(ctx, card, size === 'orgWide'); }
      else if (im) { ctx.setTransform(s, 0, 0, s, 0, 0); const k = Math.max(sz.w / im.naturalWidth, sz.h / im.naturalHeight); ctx.drawImage(im, (sz.w - im.naturalWidth * k) / 2, (sz.h - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); }
      else if (BACK_IMG[t.deck] && A[BACK_IMG[t.deck]] && !(card.type === 'enemy' && card.deckName && card.deckName !== 'Enemies') && (!TINT[t.deck] || t.deck === 'mission' || t.deck === 'location')) {
        const px = size === 'poker' ? [750, 1050] : [1050, 750]; ctx.setTransform(s * sz.w / px[0], 0, 0, s * sz.h / px[1], 0, 0); img(ctx, BACK_IMG[t.deck], 0, 0, px[0], px[1]);
      } else { ctx.setTransform(s, 0, 0, s, 0, 0); R.back(ctx, t.deck, R.backLabel(card) || 'Cards', card.set, sz.w, sz.h); }
    } else {
      const k = s / SCALE[size]; ctx.setTransform(k, 0, 0, k, 0, 0);
      (T[card.type] || T.event)(ctx, card, side);
    }
    ctx.restore();
  };
  R.hasBack = (card) => true;
  const loadCard0 = R.loadCard;
  R.loadCard = async (card) => {
    await R.fontsReady(); await loadCard0(card);
    const t = FG.TYPES[card.type]; const b = card.backImg || R.customBacks[t.deck]; if (b) await R.loadImage(b);
    const probe = document.createElement('canvas');
    for (let pass = 0; pass < 4; pass++) { // a frame can be what decides whether the next one is read
      wanted.clear();
      for (const side of R.sides(card).concat('deckback')) { try { R.canvas(card, side, 10, probe); } catch (e) { /* a missing frame; drawn again below */ } }
      const need = [...wanted]; if (!need.length) return;
      await Promise.all(need.map(loadFrame));
    }
  };
})();
