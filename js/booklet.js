/* Adventure booklet: printable pages drawn on canvas, plus an HTML reader view. */
(function () {
  const B = FG.B = {};
  const R = FG.R, F = R.FONTS, INK = '#2a1a0a', RED = '#8e1c12';
  B.PAPER = { letter: { w: 215.9, h: 279.4, label: 'Letter' }, a4: { w: 210, h: 297, label: 'A4' } };

  const modesText = (a) => (a.modes || []).map(m => (FG.MODES.find(x => x[0] === m) || [m, m])[1]).join(', ');
  const cardsByType = (cards) => FG.TYPE_ORDER.map(t => [t, cards.filter(c => c.type === t)]).filter(([, l]) => l.length);

  const pageBg = (ctx, W, H, seed) => {
    R.parchment(ctx, 0, 0, W, H, seed, { burn: 0.3, base: '#f3e6c4' });
    /* a pale wash behind the text keeps contrast high when printed */
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.62); g.addColorStop(0, 'rgba(255,251,240,.72)'); g.addColorStop(1, 'rgba(255,248,230,.38)');
    ctx.fillStyle = g; ctx.fillRect(10, 10, W - 20, H - 20);
    ctx.strokeStyle = 'rgba(90,50,15,.75)'; ctx.lineWidth = 1.1; ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.lineWidth = 0.35; ctx.strokeRect(9.8, 9.8, W - 19.6, H - 19.6);
    [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#6b3d12'; ctx.fill(); });
  };

  /* Turn the adventure into fixed-height rows that can break across pages. */
  const rows = (ctx, a, cards, w) => {
    const out = [];
    const BODY = 4.3, TEXT = '#1c1007';
    const para = (text, o = {}) => {
      if (!text) return;
      const chunks = String(text).split('\n');
      chunks.forEach((chunk, ci) => {
        const bullet = /^\s*[-\u2022]\s+/.test(chunk); const t = bullet ? chunk.replace(/^\s*[-\u2022]\s+/, '') : chunk;
        if (!t.trim()) { out.push({ h: 1.6, draw: () => {} }); return; }
        const ind = (o.indent || 0) + (bullet ? 5 : 0);
        const L = R.layout(ctx, t, w - ind, { size: o.size || BODY, family: o.family || F.body, italic: o.italic, lh: 1.34, tagDark: true });
        L.lines.forEach((ln, i) => out.push({ h: L.lh, draw: (x, y, ctx) => {
          if (i === 0 && ci === 0 && o.first) o.first(x, y, L, ctx);
          if (i === 0 && bullet) { ctx.beginPath(); ctx.arc(x + (o.indent || 0) + 1.6, y + L.size * 0.58, L.size * 0.14, 0, Math.PI * 2); ctx.fillStyle = RED; ctx.fill(); }
          R.drawLayout(ctx, { lines: [ln], lh: L.lh, size: L.size }, x + ind, y, w - ind, { align: 'left', color: o.color || TEXT });
        } }));
        if (bullet && ci < chunks.length - 1) out.push({ h: 0.9, draw: () => {} });
      });
      out.push({ h: o.after == null ? 3 : o.after, draw: () => {} });
    };
    const h2 = (text) => out.push({ h: 13, keep: 3, draw: (x, y, ctx) => {
      R.line(ctx, text.toUpperCase(), x, y + 7, w, { size: 6.4, family: F.cin, weight: 900, color: RED, align: 'left' });
      ctx.strokeStyle = 'rgba(142,28,18,.6)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x, y + 11); ctx.lineTo(x + w, y + 11); ctx.stroke();
    } });
    const h3 = (text) => out.push({ h: 9, keep: 2, draw: (x, y, ctx) => R.line(ctx, text, x, y + 5.6, w, { size: 5, family: F.title, color: INK, align: 'left' }) });

    if (a.story) { h2('The story'); para(a.story, { italic: true, size: 4.5 }); }
    h2('What you need');
    para([['Players', a.players], ['Mode', modesText(a)], ['Length', a.length], ['Difficulty', a.difficulty]].filter(m => m[1]).map(([k, v]) => `**${k}:** ${v}`).join('  \u00b7  '));
    para(`**Components:** ${(a.components || []).join(', ') || 'Base game'}${cards.length ? ', plus the new cards listed at the end of this booklet' : ''}.`);
    const steps = (a.setup || []).filter(Boolean);
    if (steps.length) {
      h2('Setup');
      steps.forEach((s, i) => para(s, { indent: 8, after: 1.4, first: (x, y, L, ctx) => R.line(ctx, `${i + 1}.`, x + 3, y + L.size * 0.55, 8, { size: 4.2, family: F.title, color: RED }) }));
    }
    const rules = (a.rules || []).filter(r => r && (r.title || r.text));
    if (rules.length) { h2('Special rules'); rules.forEach(r => { if (r.title) h3(r.title); para(r.text); }); }
    (a.tables || []).filter(t => t && (t.rows || []).length).forEach(t => {
      h2(t.title || 'Table');
      t.rows.forEach((r, i) => {
        const L = R.layout(ctx, `${r.title ? '**' + r.title + '** – ' : ''}${r.text || ''}`, w - 22, { size: 4.1, lh: 1.3, tagDark: true });
        const h = Math.max(9, L.h + 3.6);
        out.push({ h, draw: (x, y, ctx) => {
          ctx.fillStyle = i % 2 ? 'rgba(120,80,30,.08)' : 'rgba(120,80,30,.16)'; ctx.fillRect(x, y, w, h);
          R.line(ctx, String(r.roll || i + 1), x + 9, y + h / 2, 16, { size: 4.6, family: F.title, color: RED });
          R.drawLayout(ctx, L, x + 20, y + (h - L.h) / 2, w - 22, { align: 'left', color: '#1c1007' });
        } });
      });
      out.push({ h: 3, draw: () => {} });
    });
    if (a.victory || a.defeat) {
      h2('Winning and losing');
      if (a.victory) { h3('Victory'); para(a.victory); }
      if (a.defeat) { h3('Defeat'); para(a.defeat); }
    }
    if (cards.length) {
      h2('New cards');
      cardsByType(cards).forEach(([t, list]) => para(`**${FG.TYPES[t].label}:** ${list.map(c => c.name + ((c.copies || 1) > 1 ? ` (x${c.copies})` : '')).join(', ')}`, { after: 1.2 }));
      para('Print the card sheets from the workshop at 100% (actual size).', { italic: true, size: 4 });
    }
    if (a.notes) { h2('Designer notes'); para(a.notes); }
    const pt = a.playtest || {};
    if (pt.status !== 'playtested' && (pt.focus || []).filter(Boolean).length) {
      h2('Playtesting');
      para(`This is version **${a.version || '1.0'}** and it still needs playtesting. Please pay attention to:`);
      pt.focus.filter(Boolean).forEach(f => para('\u2022  ' + f, { indent: 4, after: 1 }));
      para('Send your report to **skirmishgames.app@gmail.com**, or use the feedback button on the adventure page at fang.skirmishgames.app.', { italic: true, size: 4 });
    }
    return out;
  };

  const cover = (ctx, a, W, H) => {
    const seed = R.hash(a.id || a.title);
    pageBg(ctx, W, H, seed);
    const ax = 18, aw = W - 36, ay = 22, ah = H * 0.42;
    R.art(ctx, a.cover, ax, ay, aw, ah, a.coverIcon || 'treasure-map', seed, { tint: '#c08a45' });
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.4; ctx.strokeRect(ax, ay, aw, ah);
    R.line(ctx, 'A FORTUNE AND GLORY FAN ADVENTURE', W / 2, 15.5, W - 40, { size: 3.6, family: F.ban, weight: 700, color: RED, letter: 1 });
    let y = ay + ah + 8;
    const L = R.layout(ctx, (a.title || 'Untitled').toUpperCase(), W - 40, { size: 11, family: F.cin, lh: 1.05, bold: true, weightB: 900 });
    L.lines.forEach(ln => ln.words.forEach(wd => { wd.font = `900 ${L.size}px ${F.cin}`; }));
    R.drawLayout(ctx, L, 20, y, W - 40, { align: 'center', color: '#4a1208' }); y += L.h + 3;
    if (a.tagline) { const T = R.layout(ctx, a.tagline, W - 50, { size: 5, family: F.body, italic: true, lh: 1.25 }); R.drawLayout(ctx, T, 25, y, W - 50, { align: 'center' }); y += T.h + 6; }
    const bx = 30, bw = W - 60, bh = 34; const by = Math.min(y, H - bh - 26);
    R.parchment(ctx, bx, by, bw, bh, seed + 5, { torn: true, shadow: true, base: '#f1e2bb', burn: 0.25 });
    const meta = [['Version', a.version], ['Players', a.players], ['Mode', modesText(a)], ['Length', a.length], ['Difficulty', a.difficulty], ['Needs', (a.components || []).join(', ')], ['Designer', a.author]].filter(m => m[1]);
    meta.forEach(([k, v], i) => {
      const yy = by + 5 + i * (bh - 8) / Math.max(5, meta.length - 1);
      R.line(ctx, k.toUpperCase(), bx + 30, yy, 26, { size: 3.2, family: F.ban, weight: 700, color: RED, align: 'right' });
      R.line(ctx, String(v), bx + 34, yy, bw - 38, { size: 3.9, family: F.body, color: INK, align: 'left' });
    });
    ctx.font = `400 2.8px ${F.body}`; ctx.fillStyle = 'rgba(60,35,10,.8)'; ctx.textAlign = 'center';
    ctx.fillText('Fan-made content. Not affiliated with Flying Frog Productions. Made with fang.skirmishgames.app', W / 2, H - 12.5); ctx.textAlign = 'left';
  };

  /* Returns an array of canvases. */
  B.pages = async (a, cards, paper = 'letter', dpi = 150) => {
    await R.fontsReady(); if (a.cover && a.cover.src) await R.loadImage(a.cover.src);
    const P = B.PAPER[paper] || B.PAPER.letter; const s = dpi / 25.4;
    const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(P.w * s); c.height = Math.round(P.h * s); const ctx = c.getContext('2d'); ctx.setTransform(s, 0, 0, s, 0, 0); return [c, ctx]; };
    const [c0, x0] = mk(); cover(x0, a, P.w, P.h); const pages = [c0];
    const mx = 22, top = 26, bottom = P.h - 22, w = P.w - 2 * mx;
    const list = rows(x0, a, cards, w);
    let i = 0, n = 1;
    while (i < list.length) {
      const [c, ctx] = mk(); n++; pageBg(ctx, P.w, P.h, R.hash((a.id || '') + n));
      R.line(ctx, (a.title || '').toUpperCase(), P.w / 2, 15.5, P.w - 40, { size: 3.2, family: F.cin, weight: 700, color: 'rgba(90,40,10,.85)', letter: 0.6 });
      R.line(ctx, String(n), P.w / 2, P.h - 13.5, 20, { size: 3.6, family: F.title, color: 'rgba(90,40,10,.85)' });
      let y = top;
      while (i < list.length) {
        const r = list[i]; let need = r.h;
        if (r.keep) for (let k = 1; k <= r.keep && i + k < list.length; k++) need += list[i + k].h;
        if (y + need > bottom && y > top) break;
        r.draw(mx, y, ctx); y += r.h; i++;
      }
      pages.push(c);
    }
    return pages;
  };

  /* HTML reader for phones */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  B.md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\{(combat|agility|cunning|lore)\}/gi, (m, k) => `<span class="sk sk-${k.toLowerCase()}">${k.toUpperCase()}</span>`)
    .replace(/\{x\}/gi, '<span class="xmark">X</span>').replace(/\{(glory|fortune)\}/gi, (m, k) => `<strong>${k.toUpperCase()}</strong>`).replace(/\n/g, '<br>');
  B.esc = esc;
  /* Only https links or files on this site, never other schemes. */
  B.audioSrc = (u) => { u = String(u || '').trim(); return /^https:\/\//i.test(u) || /^[\w][\w\-./]*\.(mp3|m4a|ogg|wav)$/i.test(u) && !u.includes('..') ? u : ''; };
  B.html = (a, cards) => {
    const p = (t) => t ? `<p>${B.md(t)}</p>` : '';
    let h = `<header class="adv-head"><p class="kicker">A Fortune and Glory fan adventure</p><h1>${esc(a.title)}</h1>${a.tagline ? `<p class="tagline">${B.md(a.tagline)}</p>` : ''}
      <dl class="meta">${[['Version', a.version],['Players', a.players], ['Mode', modesText(a)], ['Length', a.length], ['Difficulty', a.difficulty], ['Needs', (a.components || []).join(', ')], ['Designer', a.author]].filter(m => m[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></header>`;
    const au = B.audioSrc(a.storyAudio);
    if (a.story || au) h += `<section><h2>The story</h2>${au ? `<figure class="story-audio"><audio controls preload="none" src="${esc(au)}"></audio><figcaption>Listen to the story read aloud</figcaption></figure>` : ''}${a.story ? `<p class="story">${B.md(a.story)}</p>` : ''}</section>`;
    const steps = (a.setup || []).filter(Boolean); if (steps.length) h += `<section><h2>Setup</h2><ol>${steps.map(s => `<li>${B.md(s)}</li>`).join('')}</ol></section>`;
    const rules = (a.rules || []).filter(r => r && (r.title || r.text)); if (rules.length) h += `<section><h2>Special rules</h2>${rules.map(r => `${r.title ? `<h3>${esc(r.title)}</h3>` : ''}${p(r.text)}`).join('')}</section>`;
    (a.tables || []).filter(t => (t.rows || []).length).forEach(t => { h += `<section><h2>${esc(t.title || 'Table')}</h2><table class="dtable">${t.rows.map(r => `<tr><th>${esc(r.roll)}</th><td>${r.title ? `<strong>${esc(r.title)}</strong> – ` : ''}${B.md(r.text)}</td></tr>`).join('')}</table></section>`; });
    if (a.victory || a.defeat) h += `<section><h2>Winning and losing</h2>${a.victory ? `<h3>Victory</h3>${p(a.victory)}` : ''}${a.defeat ? `<h3>Defeat</h3>${p(a.defeat)}` : ''}</section>`;
    if (a.notes) h += `<section><h2>Designer notes</h2>${p(a.notes)}</section>`;
    return h;
  };
})();
