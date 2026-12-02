/* Card faces built on the game's own frame artwork (assets/frames), laid out in template pixels:
   portrait and landscape cards use a 750 x 1050 (300 dpi) grid, hero sheets 1800 x 1200. */
(function () {
  const R = FG.R;
  const GOUDY = '"Sorts Mill Goudy", "Goudy Old Style", Georgia, serif';
  const BANG = 'Bangers, Impact, sans-serif';
  const OSW = 'Oswald, "Arial Narrow", sans-serif';
  const CIN = 'Cinzel, Georgia, serif';
  const INK = '#1e140a';
  R.FONTS.goudy = GOUDY; R.FONTS.bang = BANG;

  /* ---------- assets ---------- */
  const NAMES = ['back-event', 'back-villainEvent', 'back-city', 'back-gear', 'back-ally', 'back-enemy', 'back-villain', 'back-common', 'back-artifact',
    'back-adventure', 'front-danger', 'front-cliff', 'front-villain', 'title-brass', 'banner-steel', 'corners', 'remains', 'parch-tan', 'parch-white',
    'parch-pale', 'plank', 'coin', 'crate', 'hero-bg', 'world', 'divider', 'artifact-frame', 'adventure-frame', 'adv-rules', 'icon-relic', 'icon-armor',
    'icon-weapon', 'icon-temple', 'icon-myth', 'icon-fate', 'icon-magik', 'icon-death'];
  const A = R.asset = {};
  let assetsP = null;
  R.assetsReady = () => assetsP || (assetsP = Promise.all(NAMES.map(n => new Promise(res => {
    const im = new Image(); im.onload = () => { A[n] = im; res(); }; im.onerror = () => res(); im.src = `assets/frames/${n}.webp`;
  }))));
  const fontsReady0 = R.fontsReady;
  R.fontsReady = async () => {
    await Promise.all([fontsReady0(), R.assetsReady(), document.fonts.load('400 10px "Sorts Mill Goudy"'), document.fonts.load('italic 400 10px "Sorts Mill Goudy"'), document.fonts.load('400 10px Bangers')].map(p => p.catch(() => {})));
  };
  const img = (ctx, n, x, y, w, h) => { const im = A[n]; if (im) ctx.drawImage(im, x, y, w == null ? im.naturalWidth : w, h == null ? im.naturalHeight : h); };

  /* custom deck backs uploaded by the user */
  R.customBacks = {};

  /* ---------- text helpers in template pixels ---------- */
  const smallCaps = (ctx, text, cx, cy, maxW, size, o = {}) => {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    let s = size;
    const runs = () => { const out = []; words.forEach((w, i) => { if (i) out.push({ t: ' ', sz: s * 0.8 }); const first = w[0].toUpperCase(); out.push({ t: first, sz: s }); if (w.length > 1) out.push({ t: w.slice(1).toUpperCase(), sz: s * 0.78 }); }); return out; };
    const measure = (rs) => rs.reduce((a, r) => { ctx.font = `${o.weight || 700} ${r.sz}px ${o.family || OSW}`; return a + ctx.measureText(r.t).width; }, 0);
    let rs = runs(), w = measure(rs);
    while (w > maxW && s > size * 0.45) { s -= 1; rs = runs(); w = measure(rs); }
    let x = cx - w / 2; ctx.textBaseline = 'alphabetic'; const base = cy + s * 0.36;
    rs.forEach(r => {
      ctx.font = `${o.weight || 700} ${r.sz}px ${o.family || OSW}`;
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || s * 0.16; ctx.strokeText(r.t, x, base); }
      ctx.fillStyle = o.color || '#fff'; ctx.fillText(r.t, x, base); x += ctx.measureText(r.t).width;
    });
  };
  const line = (ctx, text, x, y, maxW, o) => R.line(ctx, text, x, y, maxW, o);

  /* keyword line with small four-point star separators */
  const keywords = (ctx, kw, cx, cy, maxW, size, color = '#16120c', o = {}) => {
    const parts = (Array.isArray(kw) ? kw : String(kw || '').split(',')).map(s => s.trim().toUpperCase()).filter(Boolean);
    if (!parts.length) return;
    let s = size; const sepW = () => s * 0.75;
    const width = () => { ctx.font = `700 ${s}px ${OSW}`; return parts.reduce((a, p) => a + ctx.measureText(p).width, 0) + sepW() * (parts.length - 1); };
    while (width() > maxW && s > size * 0.5) s -= 0.5;
    let x = cx - width() / 2; ctx.font = `700 ${s}px ${OSW}`; ctx.textBaseline = 'middle';
    parts.forEach((p, i) => {
      if (i) { star(ctx, x + sepW() / 2, cy, s * 0.24, color); x += sepW(); }
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = s * 0.14; ctx.strokeText(p, x, cy + s * 0.04); }
      ctx.fillStyle = color; ctx.fillText(p, x, cy + s * 0.04); x += ctx.measureText(p).width;
    });
    ctx.textBaseline = 'alphabetic';
  };
  const star = (ctx, x, y, r, color) => {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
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
  const xMark = (ctx, cx, cy, s) => {
    ctx.save(); ctx.translate(cx, cy); ctx.lineCap = 'round';
    const blade = (rot) => {
      ctx.save(); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-s * 0.48, 0); ctx.lineTo(s * 0.36, -s * 0.07); ctx.lineTo(s * 0.5, 0); ctx.lineTo(s * 0.36, s * 0.07); ctx.closePath();
      ctx.fillStyle = '#6f8fb8'; ctx.fill(); ctx.lineWidth = s * 0.05; ctx.strokeStyle = '#1e2c44'; ctx.stroke();
      ctx.fillStyle = '#1e2c44'; ctx.fillRect(-s * 0.48, -s * 0.09, s * 0.16, s * 0.18);
      ctx.restore();
    };
    blade(Math.PI / 4); blade(-Math.PI / 4); ctx.restore();
  };
  R.xMark = xMark;
  const targetDisc = (ctx, cx, cy, r, text) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#dccfae'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#2a1a08'; ctx.stroke();
    line(ctx, text, cx, cy + r * 0.06, r * 1.7, { size: r * 0.95, family: GOUDY, color: INK, weight: 400 });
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
    for (let i = 0; i < succ; i++) { xMark(ctx, cx + h * 0.39, cy, h * 0.78); cx += h * 0.78; }
    if (note) { ctx.font = `italic 400 ${h * 0.7}px ${GOUDY}`; ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(note, cx, cy + h * 0.05); ctx.textBaseline = 'alphabetic'; }
    return total;
  };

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
      else if (tk.tag) words.push({ tag: tk.tag, label: tk.label, w: skillTag(ctx, tk.tag, tk.label, 0, 0, size * 0.92, false) });
      else if (tk.x) words.push({ x: true, w: size * 0.85 });
      else tk.t.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) words.push({ sp: true }); else { ctx.font = `${tk.i ? 'italic ' : ''}400 ${size}px ${GOUDY}`; words.push({ t: p, b: tk.b, i: tk.i, w: ctx.measureText(p).width * (tk.b ? 1.03 : 1), font: ctx.font }); } });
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
      let cx = o.align === 'left' ? x : x + (w - ln.w) / 2; const by = y + i * L.lh + L.size * 0.82;
      ln.ws.forEach(wd => {
        cx += wd.lead || 0;
        if (wd.tag) skillTag(ctx, wd.tag, wd.label, cx, by - L.size * 0.3, L.size * 0.92);
        else if (wd.x) xMark(ctx, cx + wd.w / 2, by - L.size * 0.3, L.size * 0.85);
        else { ctx.font = wd.font; ctx.fillStyle = o.color || INK; ctx.fillText(wd.t, cx, by); if (wd.b) { ctx.lineWidth = L.size * 0.045; ctx.strokeStyle = o.color || INK; ctx.strokeText(wd.t, cx, by); } }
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
      case 'text': b._L = layout(ctx, b.text, w, (b.size || 36) * k, { italic: b.italic, lh: b.lh }); return b._L.h + 6 * k;
      case 'test': return 58 * k;
      case 'join': return 34 * k;
      case 'gap': return (b.h || 10) * k;
      case 'stats': return 42 * k * b.items.length;
      case 'bonus': return 118 * k;
      default: return 0;
    }
  };
  const drawB = (ctx, b, x, y, w, k, h) => {
    switch (b.kind) {
      case 'glory': {
        const t = `GLORY: ${b.value}`; ctx.font = `900 ${50 * k}px ${CIN}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const g = ctx.createLinearGradient(0, y + 8 * k, 0, y + h - 8 * k); g.addColorStop(0, '#bfe0ff'); g.addColorStop(0.5, '#3f7fc4'); g.addColorStop(1, '#183f7a');
        ctx.lineJoin = 'round'; ctx.strokeStyle = '#f7f0dc'; ctx.lineWidth = 8 * k; ctx.strokeText(t, x + w / 2, y + h / 2); ctx.strokeStyle = '#0d2244'; ctx.lineWidth = 2.5 * k; ctx.strokeText(t, x + w / 2, y + h / 2);
        ctx.fillStyle = g; ctx.fillText(t, x + w / 2, y + h / 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; break;
      }
      case 'gloryE': line(ctx, `GLORY: ${b.value}`, x + w / 2, y + h / 2, w, { size: 44 * k, family: GOUDY, color: '#4a4fb0' }); break;
      case 'head': line(ctx, b.text, x + w / 2, y + h / 2, w, { size: (b.size || 50) * k, family: b.family || BANG, color: b.color || '#c0150c', stroke: b.stroke || '#fff6e0', strokeW: (b.sw || 7) * k, letter: 1 }); break;
      case 'text': drawText(ctx, b._L, x, y + 3 * k, w, { align: b.align || 'center', color: b.color }); break;
      case 'test': { const h0 = 44 * k; let tw = test(ctx, b.test, 0, 0, h0, false); const kk = tw > w ? w / tw : 1; tw *= kk; test(ctx, b.test, b.align === 'left' ? x : x + (w - tw) / 2, y + h / 2, h0 * kk); break; }
      case 'join': line(ctx, b.word, x + w / 2, y + h / 2, w, { size: 30 * k, family: GOUDY, color: INK }); break;
      case 'stats': b.items.forEach(([l, v], i) => {
        const cy = y + (i + 0.5) * 42 * k; ctx.textBaseline = 'middle'; ctx.font = `400 ${40 * k}px ${GOUDY}`; ctx.fillStyle = INK;
        ctx.textAlign = 'right'; ctx.fillText(l + ':', x + w * 0.62, cy); ctx.lineWidth = 1.6 * k; ctx.strokeStyle = INK; ctx.strokeText(l + ':', x + w * 0.62, cy);
        ctx.textAlign = 'left'; ctx.fillText(String(v), x + w * 0.68, cy + 4 * k); ctx.textBaseline = 'alphabetic';
      }); break;
      case 'bonus': {
        const n = b.items.length, sp = Math.min(170 * k, w / Math.max(1, n)); let cx = x + w / 2 - sp * (n - 1) / 2;
        b.items.forEach(it => { bonusSphere(ctx, cx, y + 70 * k, 38 * k, it.skill, it.value); cx += sp; }); break;
      }
    }
  };
  const blocks = (ctx, list, box, valign = 'middle', kMax = 1.15) => {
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
  const base = (ctx, deck) => {
    img(ctx, BACK[deck] || 'back-event', 0, 0, 750, 1050);
    if (TINT[deck]) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = TINT[deck]; ctx.fillRect(0, 0, 750, 1050); ctx.restore(); }
  };
  const art = (ctx, a, x, y, w, h, icon, tint, seed) => {
    const s = R.MMK || 1; R.art(ctx, a, x, y, w, h, icon, seed, { tint });
  };
  const footer = (ctx, c, opt = {}) => {
    ctx.font = `400 15px ${GOUDY}`; ctx.fillStyle = 'rgba(255,248,230,.9)'; ctx.textBaseline = 'middle';
    ctx.fillText(['Fan-made', c.set].filter(Boolean).join(' · '), opt.x || 64, opt.y || 1018); ctx.textBaseline = 'alphabetic';
    const sx = opt.sx || 662, sy = opt.sy || 960;
    if (opt.icon !== false) { ctx.beginPath(); ctx.arc(sx, sy, 19, 0, Math.PI * 2); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1e140a'; ctx.stroke(); R.icon(ctx, c.setIcon || 'compass', sx - 13, sy - 13, 26, '#1e140a'); }
  };
  const shuffleIcon = (ctx, x, y) => {
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(x + i * 14, y + i * 4); ctx.rotate(-0.15 + i * 0.12); R.rr(ctx, -22, -30, 44, 60, 6); ctx.fillStyle = '#e8dcbc'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#3a2a14'; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(x + 14, y - 22, 40, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 6; ctx.strokeStyle = '#2a1a0a'; ctx.stroke();
  };
  const titleBrass = (ctx, title) => { img(ctx, 'title-brass', 33, 30, 698, 119); smallCaps(ctx, title, 382, 89, 470, 46, { color: '#fffdf2', stroke: '#140c04', strokeW: 7 }); };
  const bannerSteel = (ctx, kw, y = 567) => { img(ctx, 'banner-steel', 31, y, 684, 66); keywords(ctx, kw, 373, y + 33, 430, 31); };
  const standard = (ctx, c, deck, o = {}) => {
    const seed = R.hash(c.id);
    base(ctx, deck);
    art(ctx, c.art, 56, 109, 639, 465, c.icon, o.tint, seed);
    img(ctx, PARCH[deck] || 'parch-tan', 56, 608, 642, 394);
    img(ctx, 'corners', 0, 0, 750, 1050);
    bannerSteel(ctx, o.keywords != null ? o.keywords : c.keywords);
    if (o.plank) { img(ctx, 'plank', 45, 46, 665, 74); smallCaps(ctx, c.name, 410, 84, 470, 46, { color: '#fffdf2', stroke: '#140c04', strokeW: 7 }); }
    else titleBrass(ctx, c.name);
    return { x: 92, y: 636, w: 566, h: 342 };
  };

  const T = R.tmpl = {};
  const flav = (t, size = 32) => t ? { kind: 'text', text: t, italic: true, size } : null;
  const body = (t, size = 36) => t ? { kind: 'text', text: t, size } : null;
  const testsOf = (s) => {
    const out = []; const tests = (s.tests || []).filter(t => t && t.skill); const join = s.testJoin === 'and' ? 'and' : 'or';
    tests.forEach((t, i) => { if (i) out.push({ kind: 'join', word: join }); out.push({ kind: 'test', test: t }); });
    const f = s.fight || {};
    if (f.mode === 'draw' || f.mode === 'stats') {
      if (tests.length) out.push({ kind: 'join', word: join });
      if (f.mode === 'draw') out.push({ kind: 'text', text: `**Fight** – Draw ${/^[aeiou]/i.test(f.deck || 'E') ? 'an' : 'a'} **${f.deck || 'Enemies'}** card.${f.extra ? ' ' + f.extra : ''}`, size: 34 });
      else {
        out.push({ kind: 'text', text: `**Fight${f.name ? ': ' + f.name : ''}** – Fight Dice: ${f.dice || 3}, Wounds: ${f.wounds || 3}${f.defense ? ', Defense: ' + f.defense : ''}`, size: 33 });
        if (f.escape && f.escape.skill) out.push({ kind: 'escape', test: f.escape });
        if (f.extra) out.push(body(f.extra, 32));
      }
    }
    return out.map(b => b && b.kind === 'escape' ? { kind: 'test', test: b.test, esc: true } : b);
  };

  T.danger = (ctx, c, side) => {
    const back = side === 'back'; const s = back ? Object.assign({ id: c.id }, c.back || {}) : c;
    img(ctx, back ? 'front-cliff' : 'front-danger', 0, 0, 750, 1050);
    art(ctx, s.art, 66, 136, 619, 434, s.icon, back ? '#a35a35' : '#c99a55', R.hash(c.id + side));
    // re-lay the frame edge over the art border
    smallCaps(ctx, s.name, 377, 87, 330, 44, { color: '#fffdf2', stroke: '#140c04', strokeW: 7 });
    keywords(ctx, s.keywords || (back ? 'Cliffhanger' : 'Danger'), 375, 604, 470, 31, '#120c06');
    blocks(ctx, [s.glory ? { kind: 'glory', value: s.glory } : null, flav(s.flavour, 33), { kind: 'gap', h: 8 }, ...testsOf(s), body(s.text, 32)], { x: 92, y: 660, w: 566, h: 322 });
    footer(ctx, c, { icon: false, y: 1007 });
  };
  const eventLike = (deck) => (ctx, c) => {
    const box = standard(ctx, c, deck, { keywords: c.keywords || FG.DECKS[deck].label, tint: deck === 'villainEvent' ? '#b0573f' : '#a9a28e' });
    let bottom = 0;
    if (c.remains) { img(ctx, 'remains', 203, 912, 328, 74); bottom = 84; }
    if (c.shuffle) shuffleIcon(ctx, 560, 920);
    blocks(ctx, [c.playImmediately ? { kind: 'head', text: 'PLAY IMMEDIATELY' } : null, body(c.text, 40), c.flavour ? { kind: 'gap', h: 14 } : null, flav(c.flavour, 33)], { x: box.x, y: box.y, w: box.w - (c.shuffle ? 60 : 0), h: box.h - bottom });
    footer(ctx, c);
  };
  T.event = eventLike('event');
  T.villainEvent = eventLike('villainEvent');
  T.city = (ctx, c) => {
    const box = standard(ctx, c, 'city', { keywords: c.keywords || 'City', tint: '#b97a55' });
    if (c.secret) secretBadge(ctx, 60, 64, 44);
    blocks(ctx, [c.glory ? { kind: 'glory', value: c.glory } : null, ...testsOf(c), body(c.text, 36), c.flavour ? { kind: 'gap', h: 10 } : null, flav(c.flavour, 31)], box);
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
    blocks(ctx, [c.glory ? { kind: 'gloryE', value: c.glory } : null, { kind: 'stats', items: stats }, { kind: 'gap', h: 6 }, body(c.text, 33)], { x: box.x, y: box.y - 6, w: box.w, h: box.h - (esc ? 64 : 0) });
    if (esc) {
      const y = 950; ctx.font = `400 66px ${BANG}`; const ew = ctx.measureText('ESCAPE –').width; let tw = test(ctx, c.escape, 0, 0, 44, false);
      const k = Math.min(1, (box.w - 70 - ew - 12) / tw); const sx = 100;
      ctx.save(); ctx.textBaseline = 'middle'; const g = ctx.createLinearGradient(0, y - 26, 0, y + 26); g.addColorStop(0, '#e8f59a'); g.addColorStop(1, '#3f8a1e');
      ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#13240a'; ctx.strokeText('ESCAPE –', sx, y + 3); ctx.fillStyle = g; ctx.fillText('ESCAPE –', sx, y + 3); ctx.restore();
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
    blocks(ctx, [c.immobile ? { kind: 'head', text: 'IMMOBILE', size: 40, color: '#5a3a12' } : null, body(c.text, 38), bon.length ? { kind: 'bonus', items: bon } : null, flav(c.flavour, 32)],
      { x: box.x + (loy ? 30 : 0), y: box.y, w: box.w - (c.activate ? 40 : 0) - (loy ? 30 : 0), h: box.h - (loy ? 92 : 0) });
    if (loy) {
      line(ctx, 'LOYALTY', 112, 922, 120, { size: 26, family: OSW, weight: 700, color: '#1e140a', align: 'left' });
      ctx.beginPath(); ctx.arc(138, 962, 26, 0, Math.PI * 2); const g = ctx.createRadialGradient(130, 952, 2, 138, 962, 26); g.addColorStop(0, '#a77ad6'); g.addColorStop(1, '#3e1d6b'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140a20'; ctx.stroke();
      line(ctx, String(c.loyalty), 138, 965, 40, { size: 36, family: GOUDY, color: '#fff', stroke: '#140a20', strokeW: 4 });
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
    line(ctx, c.name || '', 430, 88, 500, { size: 78, family: BANG, color: '#fffdf2', stroke: '#0c0703', strokeW: 9, letter: 1 });
    if (c.subtitle) line(ctx, c.subtitle.toUpperCase(), 700, 152, 380, { size: 40, family: BANG, color: '#d8291c', stroke: '#1a0503', strokeW: 6, align: 'right', letter: 1 });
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
    ctx.font = `400 15px ${GOUDY}`; ctx.fillStyle = 'rgba(255,248,230,.9)'; ctx.fillText(['Fan-made', c.set].filter(Boolean).join(' · '), 62, 1030);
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

  /* ---------- artifact and adventure (1050 x 750) ---------- */
  const ART_SLOTS = { relic: [882, 80, 130, 125], armor: [884, 205, 130, 129], weapon: [884, 329, 130, 130], temple: [885, 459, 130, 128] };
  const ADV_SLOTS = { myth: [865, 51, 134, 130], fate: [863, 169, 134, 133], magik: [862, 286, 134, 133], death: [862, 410, 134, 130] };
  T.artifact = (ctx, c) => {
    art(ctx, c.art, 36, 70, 909, 537, c.icon, '#c9a24a', R.hash(c.id));
    img(ctx, 'artifact-frame', 0, 0, 1050, 750);
    const marks = (c.marks || []).slice(); if (c.temple && !marks.includes('temple')) marks.push('temple');
    marks.forEach(m => { const s = ART_SLOTS[m]; if (s) img(ctx, 'icon-' + m, s[0], s[1], s[2], s[3]); });
    line(ctx, String(c.fortune != null && c.fortune !== '' ? c.fortune : '#'), 150, 604, 150, { size: 96, family: BANG, color: '#fffdf2', stroke: '#2a1a04', strokeW: 9 });
    line(ctx, c.name || '', 586, 630, 600, { size: 88, family: BANG, color: '#fffdf2', stroke: '#0c0703', strokeW: 10, letter: 2 });
    let txt = c.text || '';
    if (c.temple) txt = `**Temple:** place ${c.templeFortune || 0} Fortune here.${c.escape && c.escape.skill ? ' **Escape:** ' + FG.testText(c.escape) + '.' : ''}${txt ? ' ' + txt : ''}`;
    if (txt) {
      const L = layout(ctx, txt, 760, 30, { lh: 1.12 }); const h = L.h + 18; const y = 84;
      ctx.save(); ctx.globalAlpha = 0.92; R.rr(ctx, 70, y, 800, h, 8); ctx.fillStyle = '#efe6b8'; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = '#3a2a10'; ctx.stroke(); ctx.restore();
      drawText(ctx, L, 90, y + 9, 760, { align: 'center' });
    }
    ctx.font = `400 21px ${GOUDY}`; ctx.fillStyle = 'rgba(255,248,230,.9)'; ctx.textAlign = 'right'; ctx.fillText(['Fan-made', c.set].filter(Boolean).join(' · '), 1015, 715); ctx.textAlign = 'left';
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
    if (c.flavour) { const L = layout(ctx, c.flavour, 560, 40, { italic: true, lh: 1.15 }); drawText(ctx, L, 165, 110, 560, { align: 'left', color: c.art && c.art.src ? '#fffaf0' : INK }); }
    line(ctx, c.name || '', 115, 566, 680, { size: 88, family: BANG, color: '#fffdf2', stroke: '#0c0703', strokeW: 10, align: 'left', letter: 2 });
    img(ctx, 'adv-rules', 108, 610, 586, 116);
    if (c.text) { let s = 31, L; for (; s > 16; s -= 1) { L = layout(ctx, c.text, 540, s, { lh: 1.1 }); if (L.h <= 72) break; } drawText(ctx, L, 133, 621 + (72 - L.h) / 2, 540, { align: 'left' }); }
    line(ctx, String(c.danger || 3), 920, 628, 90, { size: 100, family: BANG, color: '#fffdf2', stroke: '#2a0c05', strokeW: 9 });
    ctx.font = `400 21px ${GOUDY}`; ctx.fillStyle = 'rgba(255,248,230,.9)'; ctx.textAlign = 'right'; ctx.fillText(['Fan-made', c.set].filter(Boolean).join(' · '), 1020, 728); ctx.textAlign = 'left';
  };

  /* ---------- hero sheet (1800 x 1200) ---------- */
  T.hero = (ctx, c) => {
    ctx.fillStyle = '#1d2a22'; ctx.fillRect(0, 0, 1800, 1200);
    art(ctx, c.art, 25, 115, 784, 962, c.icon, '#a98a5c', R.hash(c.id));
    img(ctx, 'hero-bg', 0, 0, 1800, 1200);
    line(ctx, c.name || 'Hero', 61, 80, 760, { size: 112, family: BANG, color: '#fffdf2', stroke: '#0c0703', strokeW: 12, align: 'left', letter: 2 });
    if (c.subtitle) line(ctx, c.subtitle.toUpperCase(), 804, 160, 420, { size: 50, family: BANG, color: '#f2d33a', stroke: '#0c0703', strokeW: 7, align: 'right', letter: 1 });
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
    let size = 44, rows;
    const build = () => { rows = abil.map(a => { const nw = a.name ? scW(ctx, a.name, size) + 18 : 0; const L = layout(ctx, a.text || '', 760 - nw, size * 0.78, { lh: 1.15 }); return { a, nw, L, h: Math.max(size * 1.15, L.h) + size * 0.55 }; }); return rows.reduce((s, r) => s + r.h, 0); };
    while (build() > 440 && size > 22) size -= 1;
    let y = 300 + Math.max(0, (440 - rows.reduce((s, r) => s + r.h, 0)) / 2);
    rows.forEach(r => { if (r.a.name) drawSC(ctx, r.a.name, 900, y + size * 0.9, size, '#a3170f'); drawText(ctx, r.L, 900 + r.nw, y + size * 0.16, 760 - r.nw, { align: 'left' }); y += r.h; });
    if (c.quote) { const L = layout(ctx, c.quote, 780, 32, { italic: true }); drawText(ctx, L, 868, 790 - L.h / 2 + 10, 780, { align: 'left' }); }
    const sk = c.skills || {};
    [['combat', 873, 940], ['agility', 1112, 938], ['cunning', 980, 1074], ['lore', 1228, 1073]].forEach(([k, x, yy]) => line(ctx, String(sk[k] != null ? sk[k] : 3), x, yy + 4, 70, { size: 66, family: GOUDY, color: '#fffdf2', stroke: '#140a04', strokeW: 7 }));
    line(ctx, String(c.wounds || 6), 1620, 1004, 140, { size: 150, family: '"Alfa Slab One", Georgia, serif', color: '#2a231c', stroke: '#d8c7a5', strokeW: 6 });
    line(ctx, String(c.defense || 0), 1514, 1099, 30, { size: 30, family: GOUDY, color: '#fff' });
    ctx.font = `400 26px ${GOUDY}`; ctx.fillStyle = 'rgba(255,248,230,.85)'; ctx.textAlign = 'right'; ctx.fillText(['Fan-made hero', c.set, c.author].filter(Boolean).join(' · '), 1780, 1185); ctx.textAlign = 'left';
  };

  /* ---------- backs ---------- */
  const BACK_IMG = { event: 'back-event', villainEvent: 'back-villainEvent', city: 'back-city', enemy: 'back-enemy', villain: 'back-villain', gear: 'back-gear', ally: 'back-ally', common: 'back-common', artifact: 'back-artifact', adventure: 'back-adventure' };

  /* ---------- override draw ---------- */
  const SCALE = { poker: 750 / 63.5, wide: 1050 / 88.9, hero: 1800 / 203.2 };
  R.draw = (ctx, card, side = 'front', dpi = 150) => {
    const t = FG.TYPES[card.type]; const size = t.size; const sz = FG.SIZES[size]; const s = dpi / 25.4;
    ctx.save();
    if (side === 'deckback') {
      const custom = card.backImg || R.customBacks[t.deck];
      const im = custom && R.img(custom);
      if (im) { ctx.setTransform(s, 0, 0, s, 0, 0); const k = Math.max(sz.w / im.naturalWidth, sz.h / im.naturalHeight); ctx.drawImage(im, (sz.w - im.naturalWidth * k) / 2, (sz.h - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); }
      else if (BACK_IMG[t.deck] && A[BACK_IMG[t.deck]] && !(card.type === 'enemy' && card.deckName && card.deckName !== 'Enemies') && !TINT[t.deck]) {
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
  R.loadCard = async (card) => { await loadCard0(card); const t = FG.TYPES[card.type]; const b = card.backImg || R.customBacks[t.deck]; if (b) await R.loadImage(b); };
})();
