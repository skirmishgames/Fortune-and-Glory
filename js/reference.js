/* Quick reference sheets drawn as SVG: shown on the page, and rasterised into PDFs. */
(function () {
  const Q = FG.ref = {};
  const BANG = 'Bangers, Impact, sans-serif', OSW = 'Oswald, "Arial Narrow", sans-serif', SER = '"FnG Serif", Georgia, serif', SC = 'Cinzel, Georgia, serif';
  const INK = '#2a1a0a', RED = '#9e1a10';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let mctx = null;
  const measure = (t, font) => { if (!mctx) mctx = document.createElement('canvas').getContext('2d'); mctx.font = font; return mctx.measureText(t).width; };

  /* ---------- text ---------- */
  /* Splits **bold** runs and wraps into lines of {t, b} segments */
  const wrap = (text, w, size, fam, weight = 400) => {
    const out = []; String(text || '').split('\n').forEach(par => {
      const words = []; let b = false, gap = false;
      par.split(/(\*\*)/).forEach(p => { if (p === '**') { b = !b; return; } p.split(/(\s+)/).forEach(x => { if (!x) return; if (/^\s+$/.test(x)) { gap = true; return; } words.push({ t: x, b, glue: !gap && words.length > 0 }); gap = false; }); });
      let line = [], lw = 0; const sp = measure(' ', `${weight} ${size}px ${fam}`);
      words.forEach(wd => { const ww = measure(wd.t, `${wd.b ? 700 : weight} ${size}px ${fam}`); if (line.length && !wd.glue && lw + sp + ww > w) { out.push(line); line = []; lw = 0; } lw += (line.length && !wd.glue ? sp : 0) + ww; line.push(Object.assign({}, wd, { glue: line.length ? wd.glue : false })); });
      out.push(line);
    });
    return out;
  };
  const textBlock = (x, y, w, text, o = {}) => {
    const size = o.size || 15, fam = o.family || SER, lh = size * (o.lh || 1.22), weight = o.weight || 400;
    const lines = wrap(text, w, size, fam, weight);
    const anchor = o.align === 'center' ? 'middle' : o.align === 'right' ? 'end' : 'start';
    const ax = o.align === 'center' ? x + w / 2 : o.align === 'right' ? x + w : x;
    let s = `<text x="${ax}" y="${y + size * 0.9}" font-family='${fam}' font-size="${size}" font-weight="${weight}" fill="${o.color || INK}" text-anchor="${anchor}"${o.italic ? ' font-style="italic"' : ''}>`;
    lines.forEach((ln, i) => {
      s += `<tspan x="${ax}" dy="${i ? lh : 0}">` + ln.map((sg, j) => `${j && !sg.glue ? ' ' : ''}${sg.b ? `<tspan font-weight="700"${o.boldColor ? ` fill="${o.boldColor}"` : ''}>${esc(sg.t)}</tspan>` : esc(sg.t)}`).join('') + '</tspan>';
    });
    return { svg: s + '</text>', h: lines.length * lh };
  };
  const label = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-family='${o.family || OSW}' font-size="${o.size || 14}" font-weight="${o.weight || 700}" fill="${o.color || INK}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 3}" paint-order="stroke" stroke-linejoin="round"` : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(t)}</text>`;

  /* ---------- shared defs ---------- */
  const DEFS = `<defs>
    <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="blotch" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .33  0 0 0 0 .1  0 0 0 .5 -.12"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="torn" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#2a1404" flood-opacity=".45"/></filter>
    <radialGradient id="vig" cx="50%" cy="45%" r="70%"><stop offset="55%" stop-color="#5a3208" stop-opacity="0"/><stop offset="100%" stop-color="#4a2806" stop-opacity=".55"/></radialGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e39a"/><stop offset=".45" stop-color="#c9a24a"/><stop offset="1" stop-color="#7a561a"/></linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0f0ea"/><stop offset=".5" stop-color="#a9a9a2"/><stop offset="1" stop-color="#5b5b55"/></linearGradient>
    <linearGradient id="redg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2533a"/><stop offset="1" stop-color="#7a120a"/></linearGradient>
    <linearGradient id="greeng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc254"/><stop offset="1" stop-color="#2f6417"/></linearGradient>
    <linearGradient id="parch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#faf0d6"/><stop offset="1" stop-color="#e6d09c"/></linearGradient>
    <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3420"/><stop offset="1" stop-color="#1e140a"/></linearGradient>
    <marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 L2.5 5 z" fill="#3a2410"/></marker>
  </defs>`;
  const page = (w, h) => `<rect width="${w}" height="${h}" fill="#e8d3a2"/><rect width="${w}" height="${h}" filter="url(#blotch)"/><rect width="${w}" height="${h}" filter="url(#paper)"/><rect width="${w}" height="${h}" fill="url(#vig)"/>
    <rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="none" stroke="#5a3410" stroke-width="3"/><rect x="18" y="18" width="${w - 36}" height="${h - 36}" fill="none" stroke="#5a3410" stroke-width="1"/>`;
  const header = (w, title, sub) => `<g filter="url(#shadow)"><path d="M${w / 2 - 260} 30 h520 l18 26 l-18 26 h-520 l-18 -26z" fill="url(#brass)" stroke="#3a2604" stroke-width="2"/></g>
    <path d="M${w / 2 - 250} 36 h500" stroke="#fff6c8" stroke-opacity=".6" stroke-width="1.5"/>
    ${label(w / 2, 58, title, { family: BANG, size: 44, weight: 400, color: '#fffdf2', stroke: '#1a0f04', sw: 7, ls: 3 })}
    ${sub ? label(w / 2, 104, sub, { family: SER, size: 15, weight: 400, italic: true, color: '#3a2410' }) : ''}
    <text x="${w - 30}" y="${w > 900 ? 828 : 1080}" font-family='${OSW}' font-size="10" fill="#5a3410" text-anchor="end">Fan-made quick reference · fang.skirmishgames.app</text>`;
  const panel = (x, y, w, h, o = {}) => `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${o.fill || 'url(#parch)'}" stroke="${o.stroke || '#6b4518'}" stroke-width="${o.sw || 1.5}" filter="url(#torn)"/></g>`;
  const banner = (x, y, w, t, style = 'steel', size = 17) => {
    const fill = style === 'red' ? 'url(#redg)' : style === 'green' ? 'url(#greeng)' : style === 'brass' ? 'url(#brass)' : style === 'dark' ? 'url(#leather)' : 'url(#steel)';
    const col = style === 'steel' || style === 'brass' ? '#1a1208' : '#fffaf0';
    const h = 30;
    return `<g filter="url(#shadow)"><path d="M${x + 14} ${y} h${w - 28} l14 ${h / 2} l-14 ${h / 2} h-${w - 28} l-14 -${h / 2}z" fill="${fill}" stroke="#2a1a08" stroke-width="1.5"/></g>${label(x + w / 2, y + h / 2 + 1, t.toUpperCase(), { size, color: col, ls: 1.2, stroke: col === '#fffaf0' ? '#2a0a04' : null, sw: 2.5 })}`;
  };
  const numDisc = (x, y, n, r = 16, fill = 'url(#redg)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#f3e2b4" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="none" stroke="#2a0a04" stroke-width="1"/>${label(x, y + 1, String(n), { family: BANG, size: r * 1.3, weight: 400, color: '#fff' })}`;
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const die = (x, y, s, f, hit) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.18}" fill="${hit ? '#fbf3df' : '#d9cfb8'}" stroke="${hit ? '#9e1a10' : '#6b5a40'}" stroke-width="${hit ? 2.2 : 1.4}"/>` + PIPS[f].map(([a, b]) => `<circle cx="${x + s / 2 + a * s * 0.26}" cy="${y + s / 2 + b * s * 0.26}" r="${s * 0.09}" fill="${hit ? '#9e1a10' : '#4a3c28'}"/>`).join('');
  const icon = (name, x, y, s, color = INK) => { const ds = (FG.ICONS || {})[name] || []; return `<g transform="translate(${x} ${y}) scale(${s / 512})" fill="${color}">${ds.map(d => `<path d="${d}"/>`).join('')}</g>`; };
  const xmark = (x, y, s) => `<g transform="translate(${x} ${y}) rotate(45)"><rect x="${-s / 2}" y="${-s * 0.07}" width="${s}" height="${s * 0.14}" rx="2" fill="#5f80aa" stroke="#1e2c44" stroke-width="1"/></g><g transform="translate(${x} ${y}) rotate(-45)"><rect x="${-s / 2}" y="${-s * 0.07}" width="${s}" height="${s * 0.14}" rx="2" fill="#5f80aa" stroke="#1e2c44" stroke-width="1"/></g>`;

  /* flowchart nodes: kind = step | ask | bad | good | end */
  const node = (cx, cy, w, h, text, kind = 'step', o = {}) => {
    const x = cx - w / 2, y = cy - h / 2;
    const fill = { step: 'url(#parch)', ask: 'url(#brass)', bad: 'url(#redg)', good: 'url(#greeng)', end: 'url(#leather)' }[kind];
    const col = kind === 'bad' || kind === 'good' || kind === 'end' ? '#fffaf0' : INK;
    let shape;
    if (kind === 'ask') shape = `<path d="M${x + 16} ${y} h${w - 32} l16 ${h / 2} l-16 ${h / 2} h-${w - 32} l-16 -${h / 2}z" fill="${fill}" stroke="#3a2604" stroke-width="1.6"/>`;
    else shape = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${kind === 'end' ? h / 2 : 6}" fill="${fill}" stroke="${kind === 'step' ? '#6b4518' : '#2a0a04'}" stroke-width="1.6"/>`;
    let s = `<g filter="url(#shadow)">${shape}</g>`;
    if (o.title) {
      s += label(cx, y + 15, o.title, { family: BANG, size: 19, weight: 400, color: col === INK ? RED : '#fff6d8', stroke: col === INK ? null : '#2a0a04', sw: 3, ls: 1 });
      const tb = textBlock(x + 10, y + 26, w - 20, text, { size: o.size || 12.5, align: 'center', color: col, lh: 1.18 }); s += tb.svg;
    } else {
      const size = o.size || (kind === 'ask' ? 13.5 : 12.5); const fam = kind === 'ask' ? OSW : SER; const weight = kind === 'ask' ? 700 : 400;
      const lines = wrap(text, w - (kind === 'ask' ? 34 : 18), size, fam, weight); const lh = size * 1.18; const th = lines.length * lh;
      const tb = textBlock(x + (kind === 'ask' ? 17 : 9), cy - th / 2 - size * 0.08, w - (kind === 'ask' ? 34 : 18), text, { size, family: fam, weight, align: 'center', color: col, lh: 1.18 });
      s += tb.svg;
    }
    return s;
  };
  const line = (pts, o = {}) => `<path d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="${o.color || '#3a2410'}" stroke-width="${o.w || 2.2}"${o.dash ? ' stroke-dasharray="6 4"' : ''} marker-end="url(#arr)" stroke-linejoin="round"/>`;
  const tag = (x, y, t, good) => `<g><rect x="${x - 17}" y="${y - 9}" width="34" height="18" rx="9" fill="${good === false ? '#9e1a10' : good ? '#3f7a1c' : '#5a3410'}" stroke="#f3e2b4" stroke-width="1.2"/>${label(x, y + 0.5, t, { size: 11, color: '#fff' })}</g>`;

  /* ---------- sheet 1: fighting (portrait 850 x 1100) ---------- */
  const fighting = () => {
    const W = 850, H = 1100; let s = page(W, H) + header(W, 'FIGHTING', 'Fight rounds go on until the enemy is defeated, your hero is knocked out, or you escape.');
    // fight round
    s += panel(36, 128, 520, 500);
    s += banner(56, 140, 480, 'The fight round', 'red', 18);
    const steps = [
      ['Fight or escape?', 'At the start of every round, choose: **fight**, or take the **escape test** printed on the enemy card (see Escape).'],
      ['Roll fight dice', 'You roll dice equal to your **COMBAT** (plus Gear, Allies and cards). The enemy rolls its **FIGHT DICE**. Both roll at the same time.'],
      ['Count hits', 'Every die showing **4, 5 or 6** is **1 hit**.'],
      ['Defense', '**DEFENSE** stops that many hits every time hits are taken. Each hit left over is **1 wound**.'],
      ['Check', 'Enemy wounds equal its **HEALTH**: it is defeated, take its **GLORY** (even if you are KO\'d too). Your wounds equal your **HEALTH**: you are **KO\'d**. Neither: fight another round.']
    ];
    let y = 186;
    steps.forEach(([t, d], i) => {
      s += numDisc(76, y + 16, i + 1);
      s += label(102, y + 14, t.toUpperCase(), { anchor: 'start', size: 17, color: RED, family: BANG, weight: 400, ls: 1 });
      const tb = textBlock(102, y + 26, 300, d, { size: 14, lh: 1.2 }); s += tb.svg;
      if (i === 2) { [6, 5, 4].forEach((f, k) => { s += die(420 + k * 38, y + 10, 30, f, true); }); [3, 2, 1].forEach((f, k) => { s += die(420 + k * 38, y + 46, 30, f, false); }); s += label(480, y + 92, 'HIT          MISS', { size: 0.1, color: 'transparent' }); s += label(530, y + 25, 'HIT', { anchor: 'start', size: 13, color: RED }); s += label(530, y + 61, 'MISS', { anchor: 'start', size: 13, color: '#6b5a40' }); }
      if (i === 3) s += icon('round-shield' in FG.ICONS ? 'round-shield' : 'tribal-shield', 452, y + 8, 64, '#5a3410');
      if (i === 4) s += icon('skull-crossed-bones', 456, y + 10, 58, '#5a3410');
      y += Math.max(64, tb.h + 36) + (i === 2 ? 20 : 0);
      if (i < steps.length - 1) s += `<path d="M76 ${y - 18} v14" stroke="#7a4a18" stroke-width="2.5" marker-end="url(#arr)"/>`;
    });
    // loop arrow back
    s += `<path d="M48 ${y - 30} C 30 ${y - 30}, 30 200, 56 200" fill="none" stroke="#9e1a10" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#arr)"/>`;
    s += label(26, 420, 'NEXT ROUND', { size: 12, color: RED, family: OSW, weight: 700 }).replace('<text', '<text transform="rotate(-90 26 420)"');

    // example
    s += panel(574, 128, 240, 500, { fill: '#f6ecd3' });
    s += banner(586, 140, 216, 'Example', 'steel', 16);
    let ey = 186;
    const ex = (who, sub, faces) => {
      let o = label(694, ey, who, { family: BANG, size: 20, weight: 400, color: RED, ls: 1 }) + label(694, ey + 20, sub, { family: SER, size: 12.5, weight: 400 });
      faces.forEach((f, k) => { o += die(694 - faces.length * 19 + k * 38 + 4, ey + 34, 30, f, f >= 4); }); ey += 80; return o;
    };
    s += ex('HERO', 'Combat 4', [6, 4, 2, 1]);
    s += textBlock(590, ey - 4, 208, '**2 hits**. The enemy has Defense 0, so it takes **2 wounds**.', { size: 13, align: 'center' }).svg; ey += 50;
    s += label(694, ey, 'VS', { family: BANG, size: 26, weight: 400, color: '#5a3410' }); ey += 26;
    s += ex('ENEMY', 'Fight Dice 3', [5, 3, 1]);
    s += textBlock(590, ey - 4, 208, '**1 hit**. Your hero has Defense 1, so it is stopped: **no wounds**.', { size: 13, align: 'center' }).svg; ey += 58;
    s += textBlock(590, ey, 208, 'An enemy with Health 2 is defeated this round. Take its Glory.', { size: 13, align: 'center', italic: true, color: '#5a3410' }).svg;

    // lower panels
    const box = (x, y, w, h, title, style, body, ic) => {
      let o = panel(x, y, w, h) + banner(x + 12, y + 12, w - 24, title, style, 16);
      if (ic) o += icon(ic, x + w - 58, y + h - 58, 44, 'rgba(90,52,16,.22)');
      o += textBlock(x + 18, y + 54, w - 36, body, { size: 13.2, lh: 1.24 }).svg; return o;
    };
    const bw = 249, bh = 204, gx = 36, gy = 646;
    s += box(gx, gy, bw, bh, 'Escape', 'green', 'Instead of fighting, take the enemy\'s **escape test**.\n**Pass:** discard the enemy, no Glory, carry on with your turn. A figure on the board stays and you move to an adjacent space.\n**Fail:** the enemy rolls, you do not. Try again next round.', 'running-ninja' in FG.ICONS ? 'running-ninja' : 'compass');
    s += box(gx + bw + 14, gy, bw, bh, 'Fighting a villain', 'red', 'Only **one fight round**. The villain rolls its **COMBAT**.\nGain **1 Glory per hit** you do.\nYou **cannot escape**. At wounds equal to its Health the villain is KO\'d and leaves the board.\n**Bodyguards:** +1 Combat and +1 Health each. The first wounds past Defense remove them.', 'cowled');
    s += box(gx + 2 * (bw + 14), gy, bw, bh, 'Sneak test', 'dark', 'Pressing on past a villain at an adventure? First pick a number **1 to 6** and roll the villain\'s **SEARCH** dice.\nNo die shows it: carry on.\nEach die that does: **one fight round** against the villain.', 'spy');
    s += box(gx, gy + bh + 14, bw, bh, 'Exert', 'brass', 'On **cliffhanger** and **escape** tests: take **1 wound** for **1 extra die**, as often as you like, but you **cannot KO yourself**. That roll only.\nCo-op and team: heroes helping on an adventure may exert on any test.\n**Deadly** (red marks): one roll. Only **double-exert**: 2 wounds a die.', 'fist');
    s += box(gx + bw + 14, gy + bh + 14, bw, bh, 'Knocked out', 'red', 'Lay your hero down in your **starting city**. Lose any danger markers.\nRoll a die: discard that many in any mix of **Gear, Allies, Glory and Fortune**.\nRoll for each artifact: **1 to 3** it is lost.\nCo-op and team: no Fortune lost.\nBack up, fully healed, in the **End phase**.', 'skull-crossed-bones');
    s += box(gx + 2 * (bw + 14), gy + bh + 14, bw, bh, 'Henchmen and escorts', 'steel', '**Henchman figure** in your space: your move ends and you fight it at once.\n**Escorted:** draw another enemy card and add them together until a normal enemy turns up.\nCards that cannot be used during a round can be used between rounds.', 'crossed-swords');
    return { w: W, h: H, svg: s };
  };

  /* ---------- sheet 2: adventure phase flowchart (landscape 1100 x 850) ---------- */
  const adventure = () => {
    const W = 1100, H = 850; let s = page(W, H) + header(W, 'ADVENTURE PHASE', 'Each hero in turn order. Heroes in the same space may trade Artifacts, Common Items, Gear and Allies, but not Events, City cards or Glory.');
    // start
    s += node(550, 142, 300, 40, 'WHERE IS YOUR HERO?', 'end', { size: 15 });
    s += line([[430, 142], [180, 142], [180, 172]]) + line([[460, 162], [460, 172]]) + line([[670, 142], [830, 142], [830, 172]]);
    s += banner(40, 176, 280, 'City space', 'red', 17) + icon('modern-city', 46, 177, 28, '#fff3d6');
    s += banner(355, 176, 210, 'Land or sea', 'green', 17);
    s += banner(590, 176, 480, 'Artifact adventure', 'dark', 17) + icon('open-treasure-chest', 600, 178, 26, '#f6d77a');

    /* city column */
    s += node(180, 246, 250, 46, 'Cliffhanger from a City danger last turn?', 'ask');
    s += line([[150, 269], [110, 269], [110, 300]]) + tag(126, 269, 'NO');
    s += line([[250, 269], [258, 269], [258, 300]]) + tag(240, 269, 'YES', true);
    s += node(110, 342, 140, 78, 'Draw a **City** card. Secret cards (red !) go to your hand.');
    s += node(258, 342, 130, 78, 'Resolve it, you may exert (Deadly: double-exert only). Fail: **KO\'d**. Pass: visit the city.', 'bad', { size: 11.8 });
    s += line([[110, 381], [110, 408]]);
    s += node(110, 430, 140, 40, 'Is it a danger?', 'ask', { size: 13 });
    s += line([[180, 430], [192, 430]]) + tag(176, 456, 'YES', true);
    s += node(258, 438, 130, 92, 'Take its tests. Fail: **cliffhanger**, no city visit, turn ends.', 'step');
    s += line([[110, 450], [110, 512]]) + tag(126, 478, 'NO');
    s += `<path d="M323 342 H332 V500 H300 V510" fill="none" stroke="#3a2410" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arr)"/>`;
    s += line([[258, 484], [258, 512]]) + tag(242, 498, 'PASS', true);
    // visit the city
    s += panel(40, 514, 280, 296, { fill: '#f4e6c3' });
    s += banner(54, 524, 252, 'Visit the city', 'brass', 17);
    const vis = [['two-coins', 'Sell artifacts', 'Artifacts: their Fortune. Temple treasure: 3. Each **+1 Fortune** in a Major City.'],
      ['hand-bandage' in FG.ICONS ? 'hand-bandage' : 'old-lantern', 'Heal', '**1 Glory** per wound.'],
      ['knapsack', 'Buy Gear and Allies', '**5 Glory** each. Carry up to **3 Gear** and **3 Allies**.'],
      ['scroll-unfurled', 'Buy Common Items', 'At the price on the card. They return to the stack when discarded.']];
    let vy = 566;
    vis.forEach(([ic, t, d]) => { s += icon(FG.ICONS[ic] ? ic : 'compass', 52, vy, 36, '#7a4a18'); s += label(98, vy + 8, t.toUpperCase(), { anchor: 'start', family: BANG, weight: 400, size: 16, color: RED, ls: .8 }); const tb = textBlock(98, vy + 18, 210, d, { size: 12.5 }); s += tb.svg; vy += Math.max(52, tb.h + 30); });

    /* land or sea column */
    s += node(460, 246, 200, 46, 'No artifact here: roll 1 die', 'step', { size: 14 });
    s += line([[400, 269], [400, 300]]) + line([[460, 269], [460, 300]]) + line([[520, 269], [520, 300]]);
    const roll = (cx, faces, kind, text, y) => {
      let o = node(cx, y + 44, 64, 120, '', kind);
      faces.forEach((f, k) => { o += die(cx - 13, y - 8 + k * 30, 26, f, kind !== 'step'); });
      return o + textBlock(cx - 30, y + 74 - (faces.length - 1) * 0, 60, text, { size: 11, align: 'center', color: kind === 'step' ? INK : '#fffaf0', lh: 1.15 }).svg;
    };
    s += node(400, 360, 62, 110, '', 'bad') + die(387, 312, 26, 1, false) + textBlock(372, 344, 56, 'Draw an **Enemies** card and fight it', { size: 11, align: 'center', color: '#fffaf0', lh: 1.15 }).svg;
    s += node(460, 360, 54, 110, '', 'step') + die(447, 312, 26, 2, false) + die(447, 342, 26, 3, false) + textBlock(436, 378, 48, 'Nothing', { size: 11, align: 'center', lh: 1.15 }).svg;
    s += node(520, 360, 62, 110, '', 'good') + die(491, 312, 18, 4, false) + die(511, 312, 18, 5, false) + die(531, 312, 18, 6, false) + textBlock(492, 336, 56, 'Draw an **Event**. Keep it unless it says Play Immediately', { size: 10.5, align: 'center', color: '#fffaf0', lh: 1.12 }).svg;
    s += line([[400, 415], [400, 440], [460, 440]], {}) + line([[520, 415], [520, 440], [460, 440], [460, 462]]) + line([[460, 415], [460, 440]]);
    s += node(460, 484, 150, 38, 'End of turn', 'end', { size: 14 });
    // dangers and cliffhangers box
    s += panel(342, 520, 236, 290, { fill: '#efe0bb' });
    s += banner(354, 530, 212, 'Dangers & cliffhangers', 'brass', 15) + icon('skull-crossed-bones', 520, 752, 44, 'rgba(90,52,16,.22)');
    s += textBlock(358, 572, 206, '**Or** between tests: pick one. **And:** pass them all.\n**Fight** option: the danger is beaten if you defeat or escape the enemy. Defeat it: take the enemy\'s Glory. Escape: no Glory.\nNever look at the cliffhanger side until you fail.\n**On a cliffhanger** you cannot move away (still roll for a free Event on a 1). Next turn resolve it first.\nLeave or get KO\'d: lose your danger markers.', { size: 12.2, lh: 1.22 }).svg;
    s += textBlock(358, 764, 160, 'Teams, racing and the Zeppelin: see **More adventures**.', { size: 11.6, italic: true, color: '#5a3410' }).svg;

    /* artifact column */
    const X = 735, SX = 975;
    s += node(X, 246, 250, 46, 'Deep jungle, adventure not found yet?', 'ask');
    s += line([[X + 125, 246], [SX - 88, 246]]) + tag(SX - 108, 230, 'YES', true);
    s += node(SX, 258, 170, 92, 'Take an exploration marker. Roll **1 die per marker**. Any **4, 5 or 6**: found it. Otherwise your turn ends.', 'step', { title: 'EXPLORE', size: 11.6 });
    s += line([[SX, 304], [SX, 322], [X + 30, 322], [X + 30, 330]]) + tag(SX - 34, 322, 'FOUND', true);
    s += line([[X, 269], [X, 330]]) + tag(X - 18, 300, 'NO');
    s += node(X, 352, 230, 42, 'Cliffhanger waiting from last turn?', 'ask');
    s += line([[X + 115, 352], [SX - 88, 352]]) + tag(SX - 108, 340, 'YES', true);
    s += node(SX, 395, 176, 90, 'Resolve it, you may exert (Deadly: double-exert only). Fail: **KO\'d**. Pass: its Glory and 1 danger marker (temple: 1 Fortune), then press on or camp down.', 'step', { size: 11.6 });
    s += line([[X, 373], [X, 404]]) + tag(X - 18, 388, 'NO');
    s += node(X, 424, 230, 40, 'Draw a **DANGER** card. Take its tests.', 'step', { size: 13 });
    s += line([[X, 444], [X, 464]]);
    s += node(X, 484, 150, 38, 'Succeed?', 'ask', { size: 14 });
    s += line([[X + 75, 484], [SX - 88, 484]]) + tag(SX - 112, 470, 'NO', false);
    s += node(SX, 498, 176, 100, 'Flip the card. Turn ends. **No Glory** for the dangers you beat this turn. Temple: roll for collapse.', 'bad', { title: 'CLIFFHANGER!', size: 11.6 });
    s += line([[X, 503], [X, 530]]) + tag(X - 22, 516, 'YES', true);
    s += node(X, 550, 230, 40, 'Take **1 danger marker**. Temple: 1 Fortune instead.', 'step', { size: 12.5 });
    s += line([[X, 570], [X, 592]]);
    s += node(X, 614, 262, 48, 'Markers equal the danger value? (Temple: last Fortune taken?)', 'ask', { size: 12.6 });
    s += line([[X + 125, 614], [SX - 88, 614]]) + tag(SX - 110, 600, 'YES', true);
    s += node(SX, 620, 170, 92, 'Collect Glory and the artifact. Deep jungle: **+2 Fortune**.', 'good', { title: 'COMPLETE!', size: 11.8 });
    s += line([[X, 636], [X, 670]]) + tag(X - 18, 653, 'NO');
    s += node(X, 690, 150, 38, 'Press on?', 'ask', { size: 14 });
    s += line([[X + 75, 690], [X + 110, 690], [X + 110, 742], [SX - 88, 742]]) + tag(X + 128, 720, 'NO');
    s += node(SX, 752, 170, 86, 'Collect Glory for this turn\'s dangers. Fully heal. Turn ends.', 'step', { title: 'CAMP DOWN', size: 11.8 });
    s += line([[X - 75, 690], [X - 132, 690], [X - 132, 424], [X - 117, 424]], { color: '#3f7a1c', w: 2.6 }) + tag(X - 104, 676, 'YES', true);
    s += node(X - 31, 770, 216, 70, 'A villain at this adventure? Before you press on, take a **sneak test**: pick 1 to 6, roll its Search dice. One fight round per match.', 'step', { size: 11.4 });
    s += `<path d="M${X - 60} 737 L${X - 60} 708" stroke="#3a2410" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    return { w: W, h: H, svg: s };
  };

  /* ---------- sheet 3: villain phase (portrait 850 x 1100) ---------- */
  const villain = () => {
    const W = 850, H = 1100; let s = page(W, H) + header(W, 'VILLAIN PHASE', 'After every hero has adventured, the villains take their turn.');
    // competitive
    s += panel(36, 128, 778, 118, { fill: '#f4e6c3' });
    s += banner(52, 138, 300, 'Competitive game', 'steel', 16);
    s += numDisc(70, 196, 1) + label(96, 190, 'THE ZEPPELIN MOVES', { anchor: 'start', family: BANG, weight: 400, size: 18, color: RED, ls: 1 });
    s += textBlock(96, 200, 304, 'Draw a **Random Location**, roll a **D6** and move that far by the shortest path (First Player breaks ties). Add **1 Fortune**. If it arrived, place a **Nazi Soldier** (1 per space).', { size: 12, lh: 1.15 }).svg + icon('zeppelin', 372, 134, 44, '#6b4518');
    s += numDisc(420, 196, 2) + label(446, 190, 'VILLAINS ADVENTURE', { anchor: 'start', family: BANG, weight: 400, size: 18, color: RED, ls: 1 });
    s += textBlock(446, 200, 350, 'Every villain at an artifact adventure searches (see Villains adventure below).', { size: 13 }).svg;
    // co-op / vile organization
    s += panel(36, 262, 778, 404);
    s += banner(52, 272, 420, 'Cooperative game: vile organization', 'red', 16);
    s += numDisc(70, 330, 1) + label(96, 324, 'DRAW A VILLAIN EVENT', { anchor: 'start', family: BANG, weight: 400, size: 18, color: RED, ls: 1 });
    s += textBlock(96, 334, 300, 'Read it aloud. **Vile Tactics:** roll once on the organization\'s tactics chart. Random villain: shuffle the cards of all villains in play.', { size: 12.8 }).svg;
    s += numDisc(430, 330, 2) + label(456, 324, 'OUTPOST AND ZEPPELIN', { anchor: 'start', family: BANG, weight: 400, size: 18, color: RED, ls: 1 });
    s += textBlock(456, 334, 340, 'Roll a **D6** for each Mob HQ, Dark Sanctuary or Secret Base: on **4 to 6** its henchman arrives (Mobster Thug, Acolyte, Nazi Soldier). Each Mob Hideout gives the villains **+1 Fortune**. **Nazis:** the War Zeppelin also moves. Details on the Vile organizations sheet.', { size: 12.2, lh: 1.2 }).svg;
    s += numDisc(70, 420, 3) + label(96, 414, 'EACH VILLAIN TAKES ONE ACTION, LEFT TO RIGHT', { anchor: 'start', family: BANG, weight: 400, size: 18, color: RED, ls: 1 });
    // state cycle
    const st = [['KO\'d', 'Flip the villain card face up. Now **Delayed**.', 'bad', 'skull-crossed-bones'], ['Delayed', 'Stand the figure up. Now **Ready**.', 'step', 'hourglass'], ['Ready', 'Deploy to the artifact with no villain and the highest **printed Fortune**. Tie: lowest danger.', 'good', 'eagle-emblem'], ['Deployed', 'At an adventure: **search** for the artifact.', 'end', 'cowled']];
    const cx = [140, 320, 500, 680];
    st.forEach(([t, d, k, ic], i) => {
      s += node(cx[i], 530, 160, 160, '', k);
      s += icon(ic, cx[i] - 22, 456, 44, k === 'step' ? '#7a4a18' : 'rgba(255,245,220,.85)');
      s += label(cx[i], 518, t.toUpperCase(), { family: BANG, weight: 400, size: 22, color: k === 'step' ? RED : '#fff6d8', stroke: k === 'step' ? null : '#2a0a04', sw: 3, ls: 1 });
      s += textBlock(cx[i] - 70, 534, 140, d, { size: 12.6, align: 'center', color: k === 'step' ? INK : '#fffaf0' }).svg;
      if (i < 3) s += line([[cx[i] + 82, 530], [cx[i + 1] - 84, 530]], { w: 3 });
    });
    s += textBlock(60, 622, 740, 'States: **Deployed** = figure on the board. **Ready** = figure standing on its card. **Delayed** = figure lying on its card. **KO\'d** = lying on its card and the card turned upside down.', { size: 12.4, align: 'center', italic: true, color: '#5a3410' }).svg;

    // villains adventure
    s += panel(36, 682, 470, 380);
    s += banner(50, 692, 442, 'Villains adventure', 'dark', 16);
    s += textBlock(60, 734, 420, 'Roll dice equal to the villain\'s **SEARCH**, minus **1 die for each hero** in its space (not a Nazi villain with bodyguards).', { size: 13.5 }).svg;
    s += die(66, 768, 34, 6, true) + die(104, 768, 34, 4, true) + label(150, 785, 'Each 4, 5, 6: 1 danger marker', { anchor: 'start', size: 13.5, color: '#3f7a1c' });
    s += die(66, 812, 34, 1, false) + label(150, 829, 'Each 1: the villain takes 1 wound (ignores Defense)', { anchor: 'start', size: 13.5, color: RED });
    s += textBlock(60, 862, 430, 'Markers equal the danger value (not temples): the villain **takes the artifact** (special adventure text is ignored).\n**Temple:** each success also takes 1 Fortune. Any 1s: roll dice equal to the danger value, each 1 or 2 adds a collapse marker.\n**Deep jungle:** villains explore like heroes. A villain does not block movement and there is only 1 per space.', { size: 12.6, lh: 1.24 }).svg;

    // returning to base & track
    s += panel(520, 682, 294, 200, { fill: '#f4e6c3' });
    s += banner(532, 692, 270, 'Back to base', 'steel', 16);
    s += textBlock(538, 732, 262, 'A villain leaving the board is fully healed and goes back on its card:\n**KO\'d** by wounds: **KO\'d**.\n**Took the artifact:** **Ready**.\n**A hero took it** or the temple collapsed: **Delayed**.', { size: 12.6, lh: 1.26 }).svg;
    s += panel(520, 896, 294, 166, { fill: '#f1dcd2' });
    s += banner(532, 906, 270, 'Villain track', 'red', 16);
    s += textBlock(538, 946, 262, '**+2** villains recover an artifact.\n**+1** for every 3 Fortune they collect.\n**+1** a henchman must go where one already is, or none are left.\nReach the target on the setup chart: **the villains win**.', { size: 12.4, lh: 1.24 }).svg;
    return { w: W, h: H, svg: s };
  };

  /* ---------- sheet 4: temples (portrait 850 x 1100) ---------- */
  const temple = () => {
    const W = 850, H = 1100; let s = page(W, H) + header(W, 'TEMPLES', 'Temple artifacts pay out a coin at a time, and the whole place may come down on your head.');
    // setup strip
    s += panel(36, 128, 778, 150, { fill: '#f4e6c3' });
    s += banner(52, 138, 300, 'Placing a temple', 'brass', 16);
    s += icon('mayan-pyramid', 60, 178, 84, '#7a4a18');
    s += textBlock(160, 182, 620, 'A temple artifact has the **temple icon**. When it comes out, put the **temple figure** in its space with the skull marker, and place the **Fortune coins** listed on the artifact card onto the card. In **deep jungle**, add **2 more** Fortune.\nFor a temple, the **danger value** is not how many dangers you need. It sets how many collapse dice you roll and how many markers bring the temple down.', { size: 13.6, lh: 1.24 }).svg;
    // adventuring loop
    s += panel(36, 294, 778, 382);
    s += banner(52, 304, 300, 'Adventuring at a temple', 'dark', 15);
    s += node(150, 392, 200, 56, 'Draw a **DANGER** card and take its tests', 'step', { size: 13.5 });
    s += line([[250, 392], [322, 392]]) + tag(286, 376, 'PASS', true);
    s += node(440, 392, 230, 80, 'Take **1 Fortune** from the temple card.', 'good', { title: 'TREASURE!', size: 12.6 });
    s += line([[555, 392], [612, 392]]);
    s += node(705, 392, 180, 50, 'Last Fortune taken?', 'ask', { size: 14 });
    s += line([[705, 417], [705, 470]]) + tag(724, 444, 'YES', true);
    s += node(705, 530, 196, 112, 'Take the **temple figure**. It is your temple treasure: an artifact you can sell for **3 Fortune**.', 'good', { title: 'TREASURE TAKEN', size: 12.4 });
    s += `<path d="M705 367 C705 318, 150 318, 150 362" fill="none" stroke="#3f7a1c" stroke-width="2.4" stroke-dasharray="7 5" marker-end="url(#arr)"/>`;
    s += `<rect x="420" y="321" width="214" height="20" rx="10" fill="#f6ecd3" stroke="#3f7a1c" stroke-width="1.2"/>` + label(527, 332, 'NO: PRESS ON (OR CAMP DOWN)', { size: 12, color: '#3f7a1c' });
    s += line([[150, 420], [150, 470]]) + tag(170, 444, 'FAIL', false);
    s += node(150, 520, 200, 92, 'Flip the card. Turn ends. No Glory for this turn\'s dangers.', 'bad', { title: 'CLIFFHANGER!', size: 12.6 });
    s += line([[250, 520], [318, 520]]);
    s += node(440, 530, 230, 132, '', 'step');
    s += label(440, 480, 'COLLAPSE ROLL', { family: BANG, weight: 400, size: 19, color: RED, ls: 1 });
    s += textBlock(335, 490, 210, 'Roll dice equal to the temple\'s **danger value** (the number in the red shield). Each **1 or 2** adds a **collapse marker**.', { size: 12.6, align: 'center' }).svg;
    s += die(372, 538, 30, 1, true) + die(408, 538, 30, 2, true) + die(444, 538, 30, 5, false) + die(480, 538, 30, 3, false) + label(440, 582, '= 2 collapse markers', { size: 12, color: RED });
    s += line([[440, 596], [440, 640], [250, 640]], {}) + label(345, 628, 'MARKERS REACH DANGER?', { size: 11.5, color: RED });
    s += textBlock(52, 628, 190, 'Yes: the temple **collapses** (see below).', { size: 12.4, color: RED }).svg;
    // collapse
    s += panel(36, 692, 470, 370, { fill: '#f1dcd2' });
    s += banner(50, 702, 442, 'Collapse!', 'red', 18) + icon('castle-ruins', 420, 976, 70, 'rgba(110,30,10,.2)');
    const col = [['Discard', 'any Fortune still on the temple card.'], ['Remove', 'the temple figure from the board.'], ['Escape', 'Every hero there takes the **escape test** in the lower right of the temple artifact card. You may **exert** (Deadly: double-exert only). Fail: **KO\'d**.'], ['Villains', 'A villain there takes **D6 hits** with no escape test, leaves the board and goes back to base **Delayed**, or **KO\'d** if the hits KO it.']];
    let cy = 750;
    col.forEach(([t, d], i) => { s += numDisc(66, cy + 12, i + 1, 15); s += label(92, cy + 10, t.toUpperCase(), { anchor: 'start', family: BANG, weight: 400, size: 18, color: RED, ls: 1 }); const tb = textBlock(92, cy + 22, 390, d, { size: 13.4 }); s += tb.svg; cy += tb.h + 44; });
    // villains at temples + tips
    s += panel(520, 692, 294, 200, { fill: '#f4e6c3' });
    s += banner(532, 702, 270, 'Villains at a temple', 'dark', 15);
    s += textBlock(538, 742, 262, 'Each **success** on the villain\'s Search roll adds a danger marker and takes **1 Fortune** for the villains.\nAny **1s**: after taking wounds, the villain rolls for **collapse** too.\nTemple treasure the villains take moves the **villain track**.', { size: 12.6, lh: 1.24 }).svg;
    s += panel(520, 906, 294, 156, { fill: '#efe0bb' });
    s += banner(532, 916, 270, 'Tips', 'brass', 15);
    s += textBlock(538, 956, 262, 'Every danger pays out, so **camping down** never wastes a turn here.\nA high danger value rolls more dice but needs more markers, so those temples tend to stand longer.', { size: 12.8, lh: 1.24 }).svg;
    return { w: W, h: H, svg: s };
  };


  /* ---------- sheet 5: vile organizations (portrait 850 x 1100) ---------- */
  const vile = () => {
    const W = 850, H = 1100; let s = page(W, H) + header(W, 'VILE ORGANIZATIONS', 'Cooperative game: the rules on each organization\'s cards, side by side.');
    s += panel(36, 122, 778, 130, { fill: '#f4e6c3' });
    s += banner(52, 128, 400, 'Attacking an outpost', 'steel', 16);
    s += textBlock(58, 164, 724, '**Mob HQ or Hideout:** after your City card, before or after buying. **Dark Sanctuary or Secret Base:** instead of any other adventure in the space.\nThe Mob and Crimson Hand need a **sneak test** against the outpost\'s **Search**. Fight once for **every die that found you**, one at a time, with a free **Escape** between fights. Get through or win and it is **destroyed**. A Secret Base takes **3 Dangers** instead.\n**Reward:** steal an artifact the villains hold, or take their Fortune and move the villain track back **D3**.', { size: 12.6, lh: 1.17 }).svg;
    const colX = [52, 306, 560], colW = 240;
    const col = (i, y, head, text) => label(colX[i], y, head, { anchor: 'start', family: BANG, weight: 400, size: 16, color: RED, ls: 1 }) + textBlock(colX[i], y + 11, colW, text, { size: 12.4, lh: 1.17 }).svg;
    const org = (y, h, title, style, fill, a, b, c) => panel(36, y, 778, h, { fill }) + banner(52, y + 6, 330, title, style, 16) + col(0, y + 48, 'SPECIAL RULES', a) + col(1, y + 48, 'OUTPOST', b) + col(2, y + 48, 'TACTICS (D6)', c);
    s += org(260, 260, 'The Mob', 'dark', '#f1e6c9',
      '**Extortion:** Gear and Common Items cost **+2 Glory**.\n**Intimidation:** an Ally using **Activate** first passes a **Loyalty 4+** test, or the ability is cancelled and the Ally is discarded.\nThe Mob has **8** Mobster Thugs.',
      '**Mob HQ:** only one, starts in **Chicago**. If destroyed, it returns in a Random City next End phase. Roll a D6 each turn: **4 to 6** places a Mobster Thug in a Random City.\n**Hideouts:** start with one. Each gives the villains **+1 Fortune** a turn.\n**Attack:** Search **8**. Mobsters get **Defense +1**.',
      '**1 to 3 New Hideout:** limit 1 per City (re-draw if the HQ is there).\n**4 to 5 Kidnapping:** heroes with Allies roll off. The lowest loses their highest-Loyalty Ally. Destroy a Mob outpost to rescue one. Not rescued by the next Vile Tactics: removed, track +1. No Allies at all: track +1 and the top Ally card is taken.\n**6 Mob Hit:** everyone rolls off. The lowest discards an Ally or takes **D6 Hits**.');
    s += org(528, 270, 'Order of the Crimson Hand', 'red', '#f1dcd2',
      '**Dark Knowledge:** artifacts the villains hold give bonuses. Raised hands: Acolytes add **+1 success** a turn. Ankh: **+1** to Tactics rolls. Spiral: Crimson Hand villains and enemies get **+1 Fight Dice**. Skull: they get **+1 Wounds**.\n**Keep Your Friends Close:** one Ally a turn costs **2 less Glory** (minimum 1).\n**8** Acolytes (see More adventures).',
      '**Dark Sanctuary:** one starts in a Random Location. Place a new one at the start of a Villain phase if none is on the board. Roll a D6 per Sanctuary each turn: **4 to 6** places an Acolyte on the artifact adventure with the lowest Fortune and no Acolyte.\n**Attack:** Search **6**, pick **two numbers**. Cultists you fight here get **+2 Fight Dice** (not +1) for each wound they have taken.',
      '**Order\'s Influence** (every roll): a D6 per Ally. **1 to 3**: Influence token (**-1 Loyalty**) and roll again. **4 to 6**: it resists. At 0 the Ally is discarded and its hero loses **D3 Fortune**.\n**1 to 3** New Dark Sanctuary. **4 to 5** Dark Power: every hero fights Dark Creatures. **6+** Secret Society: a Random Villain joins until it takes an artifact or is KO\'d.');
    s += org(806, 258, 'The Nazis', 'steel', '#e9e6d6',
      '**Henchmen Guards:** each Nazi Villain arrives with **2 Nazi Soldiers**. **16** Soldiers.\n**War Zeppelin:** flip side of the Zeppelin sheet. Each Villain phase it moves toward a Random Location (D6, shortest path, First Player picks ties) and drops a Soldier on arrival. Nazis in or next to its space get **+2 Fight Dice**.',
      '**Secret Base:** one starts with a Soldier and the War Zeppelin in one Random Location. Roll a D6 per base each turn: **4 to 6** places a Soldier in a Random Location.\n**Attack a base:** beat **3 Dangers** like an artifact adventure.\n**War Zeppelin:** you can sneak aboard and destroy it (see More adventures).',
      '**1 to 2 New Secret Base:** limit 1 per space.\n**3 to 4 Blitz!:** place **2 Soldiers** in Random Locations. Heroes next to a Soldier fight Nazi Soldiers. Heroes in or next to a Villain\'s space fight it for one round instead.\n**5 to 6 Occupation:** a City touched by a Soldier is Occupied. A hero moving in stops and fights a Nazi Enemies card. Win to free it.');
    return { w: W, h: H, svg: s };
  };

  /* ---------- sheet 6: teams, racing, Zeppelin and Acolytes (portrait 850 x 1100) ---------- */
  const more = () => {
    const W = 850, H = 1100; let s = page(W, H) + header(W, 'MORE ADVENTURES', 'Working together, racing, the Zeppelin and Crimson Hand Acolytes.');
    const box = (y, h, title, style, fill, ic, body) => panel(36, y, 778, h, { fill }) + banner(52, y + 12, 440, title, style, 17) + icon(ic, 724, y + h - 84, 70, 'rgba(90,52,16,.2)') + textBlock(58, y + 56, 660, body, { size: 14.6, lh: 1.28 }).svg;
    s += box(128, 268, 'Working together (co-op and team)', 'green', '#f4e6c3', 'compass',
      'Heroes at the same artifact adventure draw **one Danger** for all of them and choose who takes each test. Heroes not taking the test **may exert**, even outside a cliffhanger.\nA failed test fails for **all of them**. Each hero collects the **full Glory**. Some may camp down while others press on. When the artifact is recovered, choose who carries it.\n**Fights:** take turns, one fight round each. Each hero decides whether to escape. A **villain** is fought by each hero alone.\n**Sneak tests:** each hero picks a number, then one roll covers everyone.');
    s += box(410, 150, 'Racing (competitive game)', 'red', '#f1dcd2', 'crossed-swords',
      'Heroes hunting the same artifact take turns drawing Dangers. If you press on, the next racer draws **before** your next Danger.\nIf someone else takes the artifact after you have pressed on, you must still draw and complete that Danger.');
    s += box(574, 252, 'Sneaking aboard the Zeppelin', 'dark', '#e9e6d6', 'zeppelin',
      'In its space, **instead of any other adventure**. Sneak test against **Search 5**, but pick **two numbers**.\nFight **Nazi Soldiers** once for every die that found you, one at a time, with a free **Escape** between fights. No **Guns** or **Explosives** aboard.\n**Zeppelin** (competitive): get through and steal **D6 Fortune**, up to the amount on board.\n**War Zeppelin** (Nazis): get through and it is destroyed. Take the outpost reward. It returns in a Random Location in the next End phase.');
    s += box(840, 222, 'Crimson Hand Acolytes', 'brass', '#efe0bb', 'cowled',
      'Acolytes are placed on artifact adventures and do not block movement.\nAt the start of each **End phase** each Acolyte adds **1 success** for the villains (added to a villain\'s total if one is there). Successes equal to the danger value: the villains take the artifact.\nBefore you can take an artifact, **fight or escape** every Acolyte on it.');
    return { w: W, h: H, svg: s };
  };

  /* ---------- sheets 7 and 8: major city epic events (portrait 850 x 1100) ---------- */
  const EPIC_ICON = { 'New York': 'statue-of-liberty', 'Washington D.C.': 'capitol', 'San Francisco': 'suspension-bridge', 'Chicago': 'thompson-m1928', 'London': 'clock-tower', 'Los Angeles': 'film-projector', 'Paris': 'eiffel-tower', 'Berlin': 'brandenburg-gate', 'Moscow': 'saint-basil-cathedral', 'Shanghai': 'pagoda', 'Hong Kong': 'small-fishing-sailboat', 'Tokyo': 'fuji' };
  const epic = (from) => () => {
    const W = 850, H = 1100; let s = page(W, H) + header(W, 'EPIC EVENTS', 'Rise of the Crimson Hand: what happens in the Major Cities.');
    s += panel(36, 122, 778, 50, { fill: '#f4e6c3' });
    s += textBlock(52, 131, 746, 'Drew **Just Another Day in the City** in a **Major City**? Resolve the card, then roll a **D6** for that city **before** you sell, buy or heal. X marks are the successes needed.', { size: 13.4, align: 'center' }).svg;
    FG.EPIC.slice(from, from + 6).forEach((c, i) => {
      const x = 36 + (i % 2) * 394, y = 184 + Math.floor(i / 2) * 294;
      const ic = EPIC_ICON[c.city] || 'globe';
      s += panel(x, y, 384, 286) + icon(ic, x + 232, y + 150, 128, 'rgba(110,30,10,.1)') + banner(x + 12, y + 8, 360, c.city, 'dark', 16) + icon(ic, x + 40, y + 10, 26, '#f6d77a') + icon(ic, x + 318, y + 10, 26, '#f6d77a');
      let ty = y + 48;
      c.rows.forEach(([t, d], k) => {
        s += label(x + 14, ty + 8, ['1-2', '3-4', '5-6'][k] + '  ' + t.toUpperCase(), { anchor: 'start', family: BANG, weight: 400, size: 15.5, color: RED, ls: 0.5 });
        const tb = textBlock(x + 14, ty + 18, 356, d, { size: 12.6, lh: 1.17 }); s += tb.svg; ty += tb.h + 27;
      });
    });
    return { w: W, h: H, svg: s };
  };

  Q.SHEETS = [{ id: 'fighting', title: 'Fighting', build: fighting }, { id: 'adventure', title: 'Adventure phase', build: adventure }, { id: 'temple', title: 'Temples', build: temple }, { id: 'villain', title: 'Villain phase', build: villain }, { id: 'vile', title: 'Vile organizations', build: vile }, { id: 'more', title: 'More adventures', build: more }, { id: 'epic1', title: 'Epic events: Americas and London', build: epic(0) }, { id: 'epic2', title: 'Epic events: Europe and Asia', build: epic(6) }];
  Q.svg = (id) => { const sh = Q.SHEETS.find(x => x.id === id).build(); return { w: sh.w, h: sh.h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sh.w} ${sh.h}" width="${sh.w}" height="${sh.h}" role="img" aria-label="${esc(id)} quick reference">${DEFS}${sh.svg}</svg>` }; };

  /* fonts embedded for rasterising (an SVG drawn as an image cannot use the page fonts) */
  const FONT_FILES = [['Bangers', 'normal', 400, 'bangers-latin-400-normal.woff2', ''], ['Oswald', 'normal', 700, 'oswald-latin-700-normal.woff2', ''], ['Oswald', 'normal', 500, 'oswald-latin-500-normal.woff2', ''],
    ['FnG Serif', 'normal', 400, 'goudy-bookletter-1911-latin-400-normal.woff2', 'unicode-range:U+0000-002F,U+003A-FFFF;'], ['FnG Serif', 'normal', 400, 'crimson-pro-latin-400-normal.woff2', 'unicode-range:U+0030-0039;size-adjust:112%;'],
    ['FnG Serif', 'italic', 400, 'sorts-mill-goudy-latin-400-italic.woff2', 'unicode-range:U+0000-002F,U+003A-FFFF;'], ['FnG Serif', 'italic', 400, 'crimson-pro-latin-400-italic.woff2', 'unicode-range:U+0030-0039;size-adjust:110%;'],
    ['FnG Serif', 'normal', 700, 'crimson-pro-latin-700-normal.woff2', '']];
  let fontCss = null;
  const embedFonts = async () => {
    if (fontCss) return fontCss;
    const parts = await Promise.all(FONT_FILES.map(async ([fam, style, w, file, extra]) => {
      const b = await (await fetch('assets/fonts/' + file)).blob();
      const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
      return `@font-face{font-family:"${fam}";font-style:${style};font-weight:${w};src:url(${url}) format("woff2");${extra}}`;
    }));
    return (fontCss = parts.join(''));
  };
  Q.rasterise = async (id, scale = 2.4) => {
    const { w, h, svg } = Q.svg(id); const css = await embedFonts();
    const full = svg.replace('<defs>', `<defs><style>${css}</style>`);
    const url = URL.createObjectURL(new Blob([full], { type: 'image/svg+xml' }));
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    await new Promise(r => setTimeout(r, 120));
    const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
    const ctx = c.getContext('2d'); ctx.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    return { canvas: c, w, h };
  };
  Q.pdf = async (ids, paper = 'letter') => {
    const Doc = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF; const P = FG.B.PAPER[paper] || FG.B.PAPER.letter; let doc = null;
    for (const id of ids) {
      const { canvas, w, h } = await Q.rasterise(id); const land = w > h; const pw = land ? P.h : P.w, ph = land ? P.w : P.h;
      const fmt = [P.w, P.h]; if (!doc) doc = new Doc({ orientation: land ? 'landscape' : 'portrait', unit: 'mm', format: fmt }); else doc.addPage(fmt, land ? 'landscape' : 'portrait');
      const k = Math.min(pw / w, ph / h); const dw = w * k, dh = h * k;
      doc.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', (pw - dw) / 2, (ph - dh) / 2, dw, dh, undefined, 'FAST');
    }
    return doc;
  };
})();
