/* Views, forms and routing for the workshop. */
(function () {
  const S = FG.store, R = FG.R, B = FG.B;
  const view = document.getElementById('view');
  const esc = B.esc;
  const CONTACT = 'skirmishgames.app@gmail.com';
  const A = FG.app = { cards: [], adventures: [], paper: 'letter' };

  /* ---------- small helpers ---------- */
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v; else if (k === 'checked') el.checked = !!v; else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => { if (k == null || k === false) return; el.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k); });
    return el;
  };
  const svgIcon = (name) => { const ds = (FG.ICONS || {})[name] || []; return `<svg viewBox="0 0 512 512" aria-hidden="true">${ds.map(d => `<path d="${d}"/>`).join('')}</svg>`; };
  const ic = (name) => h('span', { html: svgIcon(name), style: 'display:contents' });
  const toastEl = document.getElementById('toast'); let toastT;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  const modal = document.getElementById('modal');
  let modalDone = null, opener = null;
  const openModal = (content, big, done) => {
    modalDone = done || null; if (modal.hidden) opener = document.activeElement;
    const b = modal.querySelector('.modal-body'); b.innerHTML = ''; b.appendChild(content);
    modal.querySelector('.modal-box').classList.toggle('big', !!big); modal.hidden = false; modal.querySelector('.modal-x').focus();
  };
  const closeModal = () => { modal.hidden = true; modal.querySelector('.modal-body').innerHTML = ''; const d = modalDone; modalDone = null; if (opener && opener.isConnected) opener.focus(); if (d) d(); };
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.modal-x')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const go = (hash) => { location.hash = hash; };
  const pickFile = (accept) => new Promise((res) => { const i = h('input', { type: 'file', accept, style: 'display:none' }); i.onchange = () => { res(i.files[0]); i.remove(); }; document.body.appendChild(i); i.click(); });
  const readJSON = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => { try { res(JSON.parse(fr.result)); } catch (e) { rej(new Error('That file is not valid JSON.')); } }; fr.onerror = () => rej(fr.error); fr.readAsText(file); });

  /* ---------- data ---------- */
  A.load = async () => { A.cards = await S.all('cards'); A.adventures = await S.all('adventures'); };
  A.card = (id) => A.cards.find(c => c.id === id);
  /* Work lives only in this browser: ask it to keep the storage, and remember whether a backup is due. */
  let askedToKeep = false;
  const noteEdit = () => {
    if (!askedToKeep && navigator.storage && navigator.storage.persist) { askedToKeep = true; navigator.storage.persist().catch(() => {}); }
    A.lastEdit = Date.now(); S.setting('lastEdit', A.lastEdit);
  };
  A.saveCard = async (c) => { noteEdit(); await S.put('cards', c); const i = A.cards.findIndex(x => x.id === c.id); if (i < 0) A.cards.push(c); else A.cards[i] = c; };
  A.saveAdv = async (a) => { noteEdit(); await S.put('adventures', a); const i = A.adventures.findIndex(x => x.id === a.id); if (i < 0) A.adventures.push(a); else A.adventures[i] = a; };

  /* import, asking first when it would change something already in the workshop. Resolves null on cancel. */
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const askImport = async (o, opts) => {
    const k = await S.clashes(o, opts);
    if (!k.cards && !k.adventures && !k.twins.length) {
      const r = await S.importData(o); await A.load(); return Object.assign(r, { nothingNew: !k.fresh });
    }
    const choice = await new Promise((res) => {
      let picked = null;
      const pick = (v) => () => { picked = v; closeModal(); };
      const what = [k.cards && count(k.cards, 'card'), k.adventures && count(k.adventures, 'adventure')].filter(Boolean).join(' and ');
      openModal(h('div', {}, h('h2', {}, 'You already have some of this'),
        what ? h('p', {}, `${what} in your workshop ${k.cards + k.adventures === 1 ? 'differs' : 'differ'} from this file, because you edited ${k.cards + k.adventures === 1 ? 'it' : 'them'} or the file is newer.`) : null,
        k.twins.length ? h('p', {}, `You already have an adventure called "${k.twins[0].title}". Replacing removes that copy and any of its cards no other adventure uses.`) : null,
        h('p', {}, 'Keep both adds the incoming versions as copies and leaves yours as they are.'),
        h('div', { class: 'row end' }, h('button', { class: 'btn ghost', type: 'button', onclick: pick(null) }, 'Cancel'),
          h('button', { class: 'btn danger', type: 'button', onclick: pick('replace') }, 'Replace mine'),
          h('button', { class: 'btn', type: 'button', onclick: pick('both') }, 'Keep both'))), false, () => res(picked));
    });
    if (!choice) return null;
    let r;
    if (choice === 'replace') { for (const t of k.twins) await S.removeAdventure(t.id); r = await S.importData(o); }
    else r = await S.importKeepingMine(o);
    thumbs.clear(); await A.load(); return r;
  };
  const restoreBacks = async (o) => {
    const added = await S.restoreBacks(o); Object.assign(R.customBacks, added);
    await Promise.all(Object.values(added).map(R.loadImage)); if (Object.keys(added).length) thumbs.clear();
  };

  /* thumbnails */
  const thumbs = new Map();
  const thumb = async (c, side = 'front', dpi = 80) => {
    const key = c.id + side + c.updated + dpi; if (thumbs.has(key)) return thumbs.get(key);
    await R.loadCard(c); const url = R.canvas(c, side, dpi).toDataURL('image/jpeg', 0.85); thumbs.set(key, url); return url;
  };
  const lazyThumb = (c, imgEl, side) => { requestAnimationFrame(async () => { imgEl.src = await thumb(c, side); }); };

  /* ---------- theme ---------- */
  const setTheme = (t) => { document.documentElement.dataset.theme = t; try { localStorage.setItem('fang-theme', t); } catch (e) { } };
  document.getElementById('themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  /* ---------- print dialog ---------- */
  const printDialog = (title, run) => {
    const paper = h('select', {}, ...Object.entries(B.PAPER).map(([k, v]) => h('option', { value: k, selected: A.paper === k }, v.label)));
    const backs = h('input', { type: 'checkbox', checked: true }); const crop = h('input', { type: 'checkbox', checked: true });
    const bar = h('div'); const prog = h('div', { class: 'progress', hidden: true }, bar);
    const btn = h('button', { class: 'btn', type: 'button' }, 'Make PDF');
    const box = h('div', {}, h('h2', {}, title),
      h('label', { class: 'f' }, h('span', {}, 'Paper'), paper),
      run.cards ? h('label', { class: 'check' }, backs, 'Include backs (print double-sided, flip on the long edge)') : null,
      run.cards ? h('label', { class: 'check' }, crop, 'Crop marks') : null,
      h('p', { class: 'hint' }, 'Print at 100% or "actual size". Do not use "fit to page".'),
      prog, h('div', { class: 'row end' }, btn));
    btn.onclick = async () => {
      btn.disabled = true; prog.hidden = false; A.paper = paper.value; S.setting('paper', A.paper);
      try { await run({ paper: paper.value, backs: backs.checked, crop: crop.checked, progress: (p) => { bar.style.width = Math.round(p * 100) + '%'; } }); closeModal(); toast('PDF ready'); }
      catch (e) { console.error(e); toast(e.message || 'Could not make the PDF'); btn.disabled = false; }
    };
    openModal(box);
  };
  const printCards = (cards, name) => printDialog(`Print ${cards.length} card design${cards.length === 1 ? '' : 's'}`, Object.assign(async (o) => {
    const doc = await FG.print.cards(cards, o); FG.print.save(doc, `${S.slug(name || 'cards')}-cards.pdf`);
  }, { cards: true }));
  const printBooklet = (a, cards) => printDialog('Print the adventure booklet', async (o) => {
    o.progress(0.3); const doc = await FG.print.booklet(a, cards, o); o.progress(1); FG.print.save(doc, `${S.slug(a.title)}-booklet.pdf`);
  });

  const zoomCard = async (c) => {
    const wrap = h('div', {}, h('h2', {}, c.name || 'Card'));
    const sides = R.sides(c).concat(FG.TYPES[c.type].twoSided || c.type === 'hero' || c.type === 'standee' ? [] : ['deckback']);
    const row = h('div', { class: 'row', style: 'align-items:flex-start' }); wrap.appendChild(row);
    for (const s of sides) { const im = h('img', { alt: '', style: `width:${c.type === 'hero' ? '100%' : '300px'};max-width:100%;border-radius:10px` }); row.appendChild(im); im.src = await thumb(c, s, 200); }
    openModal(wrap, true);
  };

  /* makes a clickable card picture work from the keyboard too */
  const pressable = (el, label) => {
    el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'Enlarge ' + (label || 'card'));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
    return el;
  };

  /* ---------- form controls ---------- */
  const field = (label, input, hint) => h('label', { class: 'f' }, h('span', {}, label), input, hint ? h('div', { class: 'hint', style: 'margin:4px 0 0' }, hint) : null);
  const iconPicker = (value, names, onPick) => {
    const det = h('details', { class: 'picker' });
    const sum = h('summary', { html: `${svgIcon(value)}<span>${esc(value || 'None')}</span> <span class="pick-change">Change</span>` });
    const grid = h('div', { class: 'icon-grid' });
    names.forEach(n => grid.appendChild(h('button', { type: 'button', class: 'icon-btn' + (n === value ? ' on' : ''), title: n || 'none', html: n ? svgIcon(n) : '<span class="small">None</span>', onclick: () => {
      grid.querySelectorAll('.on').forEach(b => b.classList.remove('on')); grid.querySelector(`[title="${n || 'none'}"]`).classList.add('on');
      sum.innerHTML = `${svgIcon(n)}<span>${esc(n || 'None')}</span> <span class="pick-change">Change</span>`; det.open = false; onPick(n);
    } })));
    det.append(sum, grid); return det;
  };
  const iconMulti = (values, names, max, onChange) => {
    const sel = (values || []).slice(); const grid = h('div', { class: 'icon-grid' });
    names.forEach(n => { const b = h('button', { type: 'button', class: 'icon-btn' + (sel.includes(n) ? ' on' : ''), title: n, html: svgIcon(n) });
      b.onclick = () => { const i = sel.indexOf(n); if (i >= 0) sel.splice(i, 1); else { if (sel.length >= max) { toast(`Up to ${max} icons`); return; } sel.push(n); } b.classList.toggle('on', sel.includes(n)); onChange(sel.slice()); };
      grid.appendChild(b); });
    return grid;
  };
  const numSel = (v, from, to, suffix = '') => h('select', {}, ...Array.from({ length: to - from + 1 }, (_, i) => h('option', { value: from + i, selected: +v === from + i }, (from + i) + suffix)));

  const testRow = (t, onChange, onRemove, allowNone) => {
    t = t || { skill: 'agility', target: 5, succ: 1 };
    const sk = h('select', {}, allowNone ? h('option', { value: '' }, 'No test') : null, ...FG.TEST_SKILLS.map(([k, l]) => h('option', { value: k, selected: t.skill === k }, l)));
    const tg = numSel(t.target || 5, 1, 6, t.skill === 'sneak' ? '' : '+'); const sc = numSel(t.succ || 1, 1, 6, ' X');
    const dd = h('input', { type: 'checkbox', checked: !!t.deadly });
    const note = h('input', { type: 'text', value: t.note || '', placeholder: 'Note, e.g. (Driving)' });
    const cl = h('input', { type: 'text', value: t.label || '', placeholder: 'Label, e.g. Any skill' });
    const box = h('div', { class: 'test-row' },
      h('div', {}, h('span', { class: 'mini' }, 'Skill'), sk), h('div', {}, h('span', { class: 'mini' }, t.skill === 'sneak' ? 'Search dice' : 'Target'), tg),
      h('div', { style: t.skill === 'sneak' ? 'visibility:hidden' : '' }, h('span', { class: 'mini' }, 'Successes'), sc, h('label', { class: 'mini', style: 'display:flex;gap:.3rem;align-items:center;margin-top:.25rem', title: 'Deadly test: red marks. One roll only (no rerolls), no normal exert, double-exert allowed' }, dd, 'Deadly (red)')),
      onRemove ? h('button', { type: 'button', class: 'btn danger small', onclick: onRemove, 'aria-label': 'Remove test' }, '✕') : h('span'),
      t.skill === 'custom' ? h('div', { class: 'clabel' }, cl) : null, t.skill ? h('div', { class: 'note' }, note) : null);
    const emit = () => onChange(sk.value ? { skill: sk.value, target: +tg.value, succ: +sc.value, deadly: dd.checked || undefined, note: note.value || undefined, label: cl.value || undefined } : null);
    [tg, sc, note, cl].forEach(e => e.addEventListener('input', emit)); dd.addEventListener('change', emit); sk.addEventListener('change', () => { emit(); });
    return box;
  };

  /* Builds the card form. onChange(rebuild) is called after each edit. */
  const cardForm = (card, onChange) => {
    const t = FG.TYPES[card.type]; const form = h('div');
    const kwList = h('datalist', { id: 'kw-list' }, ...FG.KEYWORDS.map(k => h('option', { value: k })));
    const cityList = h('datalist', { id: 'city-list' }, ...FG.CITIES.map(k => h('option', { value: k })));
    form.append(kwList, cityList);
    const set = (k, v, rebuild) => { FG.set(card, k, v); onChange(rebuild); };
    t.fields.forEach(f => {
      if (f.show && !FG.get(card, f.show)) return;
      const v = f.k ? FG.get(card, f.k) : null;
      switch (f.kind) {
        case 'head': form.appendChild(h('div', { class: 'sec-head' }, f.label)); break;
        case 'text': { const i = h('input', { type: 'text', value: v || '', list: f.list === 'cities' ? 'city-list' : null }); i.oninput = () => set(f.k, i.value); form.appendChild(field(f.label, i)); break; }
        case 'area': { const i = h('textarea', { rows: 3 }, ''); i.value = v || ''; i.oninput = () => set(f.k, i.value);
          form.appendChild(field(f.label, i, f.k.endsWith('text') || f.k === 'objective' || f.k === 'reward' ? 'Use **bold**, *italic*, {combat} {agility} {cunning} {lore} for coloured skill words {x} for a success mark and {dx} for a deadly (red) one.' : null)); break; }
        case 'num': { const i = h('input', { type: 'number', value: v == null ? '' : v, min: f.min, max: f.max, inputmode: 'numeric' }); i.oninput = () => set(f.k, i.value === '' ? '' : +i.value); form.appendChild(field(f.label, i)); break; }
        case 'select': { const i = h('select', {}, ...f.opts.map(([a, b]) => h('option', { value: a, selected: v === a }, b))); i.onchange = () => set(f.k, i.value); form.appendChild(field(f.label, i)); break; }
        case 'check': { const i = h('input', { type: 'checkbox', checked: !!v }); i.onchange = () => set(f.k, i.checked, true); form.appendChild(h('label', { class: 'check' }, i, f.label)); break; }
        case 'keywords': {
          const i = h('input', { type: 'text', value: v || '', placeholder: 'Comma separated' }); i.oninput = () => set(f.k, i.value);
          const chips = h('div', { class: 'chips' }, ...FG.KEYWORDS.slice(0, 18).map(k => h('button', { type: 'button', class: 'chip', onclick: () => { const parts = i.value.split(',').map(s => s.trim()).filter(Boolean); if (!parts.includes(k)) parts.push(k); i.value = parts.join(', '); set(f.k, i.value); } }, k)));
          form.append(field(f.label, i), chips); break;
        }
        case 'flags': {
          const cur = (v || []).slice(); const row = h('div', { class: 'row' });
          f.opts.forEach(([k, l]) => { const cb = h('input', { type: 'checkbox', checked: cur.includes(k) }); cb.onchange = () => { const nv = f.opts.map(o => o[0]).filter(o => o === k ? cb.checked : cur.includes(o)); cur.length = 0; cur.push(...nv); set(f.k, nv.slice()); }; row.appendChild(h('label', { class: 'check', style: 'margin:0 14px 6px 0' }, cb, l)); });
          form.appendChild(h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label), row)); break;
        }
        case 'back': form.appendChild(artControl(f.label, v ? { src: v } : null, (a) => set(f.k, a ? a.src : null, true), true)); break;
        case 'icon': { const names = (f.none ? [''] : []).concat(f.set === 'emblems' ? FG.EMBLEMS : FG.ART_ICONS); form.appendChild(h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label), iconPicker(v, names, (n) => set(f.k, n)))); break; }
        case 'icons': { const names = f.set === 'terrain' ? FG.TERRAIN : FG.ART_ICONS; form.appendChild(h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label), iconMulti(v, names, f.max || 4, (sel) => set(f.k, sel)))); break; }
        case 'art': form.appendChild(artControl(f.label, v, (a, soft) => set(f.k, a, !soft))); break;
        case 'test': form.appendChild(h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label), h('div', { class: 'list-item' }, testRow(v, (nt) => set(f.k, nt || {}, nt == null || (v && nt.skill !== v.skill)), null, true)))); break;
        case 'tests': {
          const list = (v || []).slice(); const wrap = h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label));
          list.forEach((tt, i) => wrap.appendChild(h('div', { class: 'list-item' }, testRow(tt, (nt) => { const rebuild = !nt || nt.skill !== tt.skill; list[i] = nt; set(f.k, list.slice(), rebuild); }, () => { list.splice(i, 1); set(f.k, list.slice(), true); }))));
          if (list.length < 3) wrap.appendChild(h('button', { type: 'button', class: 'btn alt small', onclick: () => { list.push({ skill: 'cunning', target: 5, succ: 1 }); set(f.k, list.slice(), true); } }, '+ Add test'));
          form.appendChild(wrap); break;
        }
        case 'fight': form.appendChild(fightControl(f.label, v || { mode: 'none' }, (nv, rb) => set(f.k, nv, rb))); break;
        case 'abilities': {
          const list = (v || []).slice(); const wrap = h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label));
          list.forEach((a, i) => {
            const n = h('input', { type: 'text', value: a.name || '', placeholder: 'Ability name' }); const tx = h('textarea', { rows: 2 }); tx.value = a.text || '';
            const upd = () => { list[i] = { name: n.value, text: tx.value }; set(f.k, list.slice()); }; n.oninput = upd; tx.oninput = upd;
            wrap.appendChild(h('div', { class: 'list-item' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, n), h('button', { type: 'button', class: 'btn danger small', onclick: () => { list.splice(i, 1); set(f.k, list.slice(), true); } }, '✕')), h('div', { style: 'margin-top:6px' }, tx)));
          });
          if (list.length < 5) wrap.appendChild(h('button', { type: 'button', class: 'btn alt small', onclick: () => { list.push({ name: '', text: '' }); set(f.k, list.slice(), true); } }, '+ Add ability'));
          form.appendChild(wrap); break;
        }
        case 'sections': case 'rows': {
          const rows = f.kind === 'rows'; const list = (v || []).slice(); const wrap = h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label));
          list.forEach((a, i) => {
            const roll = rows ? h('input', { type: 'text', value: a.roll || '', placeholder: '1-2', style: 'max-width:90px' }) : null;
            const ti = h('input', { type: 'text', value: a.title || '', placeholder: rows ? 'Result title' : 'Section title' });
            const fl = h('input', { type: 'text', value: a.flavour || '', placeholder: 'Colour text in italics (optional)' });
            const tx = h('textarea', { rows: 3, placeholder: 'Rules. Use **bold**, *italic*, {x} and {combat} style tags.' }); tx.value = a.text || '';
            const upd = () => { list[i] = Object.assign({}, a, { title: ti.value, flavour: fl.value, text: tx.value }, rows ? { roll: roll.value } : {}); set(f.k, list.slice()); };
            [roll, ti, fl, tx].filter(Boolean).forEach(x => { x.oninput = upd; });
            const mv = (d) => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; set(f.k, list.slice(), true); };
            wrap.appendChild(h('div', { class: 'list-item' }, h('div', { class: 'row' }, roll, h('div', { class: 'grow' }, ti),
              h('button', { type: 'button', class: 'btn ghost small', title: 'Move up', onclick: () => mv(-1) }, '↑'), h('button', { type: 'button', class: 'btn ghost small', title: 'Move down', onclick: () => mv(1) }, '↓'),
              h('button', { type: 'button', class: 'btn danger small', onclick: () => { list.splice(i, 1); set(f.k, list.slice(), true); } }, '✕')),
              h('div', { style: 'margin-top:6px' }, fl), h('div', { style: 'margin-top:6px' }, tx)));
          });
          if (list.length < (f.max || 6)) wrap.appendChild(h('button', { type: 'button', class: 'btn alt small', onclick: () => { list.push(rows ? { roll: '', title: '', text: '' } : { title: '', text: '' }); set(f.k, list.slice(), true); } }, rows ? '+ Add result' : '+ Add section'));
          form.appendChild(wrap); break;
        }
        case 'bonuses': {
          const list = (v || []).slice(); const wrap = h('div', { class: 'f' }, h('span', { class: 'f-label' }, f.label));
          list.forEach((b, i) => {
            const sk = h('select', {}, ...Object.entries(FG.SKILLS).map(([k, s]) => h('option', { value: k, selected: b.skill === k }, s.label)));
            const val = h('input', { type: 'number', value: b.value, min: -3, max: 6 });
            const upd = () => { list[i] = { skill: sk.value, value: +val.value }; set(f.k, list.slice()); }; sk.onchange = upd; val.oninput = upd;
            wrap.appendChild(h('div', { class: 'list-item row' }, h('div', { class: 'grow' }, sk), val, h('button', { type: 'button', class: 'btn danger small', onclick: () => { list.splice(i, 1); set(f.k, list.slice(), true); } }, '✕')));
          });
          if (list.length < 4) wrap.appendChild(h('button', { type: 'button', class: 'btn alt small', onclick: () => { list.push({ skill: 'combat', value: 1 }); set(f.k, list.slice(), true); } }, '+ Add bonus'));
          form.appendChild(wrap); break;
        }
      }
    });
    if (card.type === 'villain' || /^vile/.test(card.type)) form.insertBefore(artControl('Custom emblem picture (optional, replaces the emblem icon)', card.emblemImg ? { src: card.emblemImg } : null, (a) => { card.emblemImg = a && a.src; onChange(true); }, true), form.children[2] || null);
    return form;
  };

  const fightControl = (label, v, emit) => {
    const box = h('div', { class: 'list-item' });
    const mode = h('select', {}, h('option', { value: 'none', selected: v.mode === 'none' }, 'No fight option'), h('option', { value: 'draw', selected: v.mode === 'draw' }, 'Fight: draw an enemy card'), h('option', { value: 'stats', selected: v.mode === 'stats' }, 'Fight: a printed enemy'));
    mode.onchange = () => emit(Object.assign({}, v, { mode: mode.value }), true);
    box.appendChild(mode);
    const up = (k, val) => { v = Object.assign({}, v, { [k]: val }); emit(v); };
    if (v.mode === 'draw') {
      const d = h('input', { type: 'text', value: v.deck || 'Enemies' }); d.oninput = () => up('deck', d.value);
      const x = h('input', { type: 'text', value: v.extra || '', placeholder: 'Optional, e.g. It gains +2 Fight Dice.' }); x.oninput = () => up('extra', x.value);
      box.append(h('div', { style: 'margin-top:8px' }), field('Deck to draw from', d), field('Extra text', x));
    } else if (v.mode === 'stats') {
      const n = h('input', { type: 'text', value: v.name || '', placeholder: 'Enemy name (optional)' }); n.oninput = () => up('name', n.value);
      const dc = h('input', { type: 'number', value: v.dice || 3, min: 0, max: 12 }); dc.oninput = () => up('dice', +dc.value);
      const w = h('input', { type: 'number', value: v.wounds || 3, min: 1, max: 12 }); w.oninput = () => up('wounds', +w.value);
      const df = h('input', { type: 'number', value: v.defense || 0, min: 0, max: 5 }); df.oninput = () => up('defense', +df.value);
      const x = h('input', { type: 'text', value: v.extra || '' }); x.oninput = () => up('extra', x.value);
      box.append(h('div', { style: 'margin-top:8px' }), field('Name', n), h('div', { class: 'row' }, field('Fight dice', dc), field('Wounds', w), field('Defense', df)),
        h('span', { class: 'f-label' }, 'Escape test'), testRow(v.escape, (nt) => { v = Object.assign({}, v, { escape: nt }); emit(v, !!nt !== !!(v.escape)); }, null, true), h('div', { style: 'margin-top:8px' }), field('Extra text', x));
    }
    return h('div', { class: 'f' }, h('span', { class: 'f-label' }, label), box);
  };

  const artControl = (label, art, emit, simple) => {
    art = art ? Object.assign({ zoom: 1, x: 0, y: 0 }, art) : null;
    const box = h('div', { class: 'art-box' }, h('span', { class: 'f-label' }, label));
    const up = h('button', { type: 'button', class: 'btn alt small' }, art ? 'Replace picture' : 'Upload picture');
    up.onclick = async () => { const f = await pickFile('image/*'); if (!f) return; try { const src = await S.readImage(f); await R.loadImage(src); emit({ src, zoom: 1, x: 0, y: 0 }); } catch (e) { toast(e.message); } };
    const row = h('div', { class: 'row' }, art ? h('img', { class: 'thumb', src: art.src, alt: '' }) : null, up, art ? h('button', { type: 'button', class: 'btn danger small', onclick: () => emit(null) }, 'Remove') : null);
    box.appendChild(row);
    if (art && !simple) {
      const sl = (k, min, max, step, lbl) => { const i = h('input', { type: 'range', min, max, step, value: art[k] }); i.oninput = () => { art[k] = +i.value; emitSoft(); }; return h('label', { class: 'f', style: 'margin:8px 0 0' }, h('span', {}, lbl), i); };
      const emitSoft = () => emit(Object.assign({}, art), true);
      box.append(sl('zoom', 1, 4, 0.01, 'Zoom'), sl('x', -1, 1, 0.01, 'Left and right'), sl('y', -1, 1, 0.01, 'Up and down'));
    }
    if (!art) box.appendChild(h('p', { class: 'hint', style: 'margin:8px 0 0' }, 'Use your own photos, your own artwork, or public domain pictures.'));
    return box;
  };

  /* ---------- views ---------- */
  const tabBar = document.getElementById('tabs');
  const tabEdges = () => {
    tabBar.classList.toggle('more-l', tabBar.scrollLeft > 4);
    tabBar.classList.toggle('more-r', tabBar.scrollLeft + tabBar.clientWidth < tabBar.scrollWidth - 4);
  };
  tabBar.addEventListener('scroll', tabEdges, { passive: true }); window.addEventListener('resize', tabEdges);
  const tab = (name) => {
    tabBar.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.tab === name));
    const on = tabBar.querySelector('a.on');
    if (on) { const r = on.getBoundingClientRect(), b = tabBar.getBoundingClientRect(); tabBar.scrollLeft += r.left - b.left - (b.width - r.width) / 2; }
    tabEdges();
  };

  const V = {};
  let routeNo = 0; // bumped on every navigation, so a view that was still loading knows it has been left
  V.home = () => {
    tab('home');
    const nTips = FG.TIPS.reduce((n, g) => n + g.items.length, 0), nFaq = FG.FAQ.reduce((n, g) => n + g.items.length, 0);
    view.append(
      h('section', { class: 'hero-band' }, h('div', { class: 'hero-text' }, h('h1', {}, 'Your next cliffhanger starts here'),
        h('p', {}, 'Design new dangers and cliffhangers, artifacts, villains, heroes and every other card type for Fortune and Glory: The Cliffhanger Game. Write whole adventures with setup, special rules and dice tables, print them at home, and share them with other fans. Need a rules answer or a setup for tonight? The Setup guide, Quick reference and FAQ are below.'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/cards/new' }, 'Make a card'), h('a', { class: 'btn alt', href: '#/adventures/new' }, 'Write an adventure'))),
        h('figure', { class: 'hero-art' }, h('img', { src: 'docs/game-contents.jpg', width: 1400, height: 907, alt: 'The Fortune and Glory Revised Edition box with the board, cards, heroes, villains, miniatures, coins and dice laid out on a table' }),
          h('figcaption', {}, 'Fortune and Glory: The Cliffhanger Game, Revised Edition. Photo \u00a9 Flying Frog Productions.'))),
      h('div', { class: 'tiles' },
        tile('#/cards', 'skull-crossed-bones', 'Card maker', `${FG.TYPE_ORDER.length} card types, two-sided dangers, deck backs, print-ready PDFs with crop marks.`),
        tile('#/adventures', 'treasure-map', 'Adventure builder', 'Story, setup, special rules, dice tables and victory conditions, laid out as a printable booklet.'),
        tile('#/community', 'open-treasure-chest', 'Fan-made', 'Browse adventures and cards made by other fans and add them to your workshop.'),
        tile('#/setup', 'scroll-unfurled', 'Setup guide', 'Step-by-step setup for competitive, team, cooperative and solo games, with the victory chart.'),
        tile('#/players', 'spell-book', 'Players guide', 'A community guide with every hero and villain, and a full cooperative turn played out, as a web page. Author unknown.'),
        tile('#/reference', 'mayan-pyramid', 'Quick reference', 'Fighting, the adventure phase, temples, the villain phase, the Vile organizations, team play, the Zeppelin and Major City epic events as printable sheets.'),
        tile('#/guide', 'compass', 'Design guide', 'How each card works, balancing tests with exact odds, and tips for good adventures.'),
        tile('#/tips', 'torch', 'Table tips', `${nTips} ways to make a game faster, friendlier, tougher or more cinematic, with ready-made sets.`),
        tile('#/faq', 'crystal-ball', 'FAQ', `${nFaq} answers on tests, fights, villains, the Vile organizations and the workshop. Searchable.`)),
      h('section', { class: 'panel parch' }, h('h2', {}, 'Your workshop'),
        h('p', {}, `You have ${A.cards.length} card design${A.cards.length === 1 ? '' : 's'} and ${A.adventures.length} adventure${A.adventures.length === 1 ? '' : 's'}. Everything is saved in this browser on this device. Download a backup now and then, and use it to move your work to another device.`),
        h('p', { class: 'small muted' }, A.lastBackup ? `Last backup: ${new Date(A.lastBackup).toLocaleDateString('en-CA')}.` : 'No backup downloaded yet.'),
        h('div', { class: 'row' }, h('button', { class: 'btn alt', type: 'button', onclick: doBackup }, 'Download backup'), h('button', { class: 'btn alt', type: 'button', onclick: doImport }, 'Restore or import a file'))),
      h('section', { class: 'panel' }, h('h2', {}, 'Share your work'),
        h('p', {}, 'Made something you are proud of? Send it in and it can be published in the Fan-made section with your name on it.'),
        h('a', { class: 'btn', href: '#/submit' }, 'How to submit')));
  };
  const tile = (href, icon, title, text) => h('a', { class: 'tile', href, html: `${svgIcon(icon)}<h3>${esc(title)}</h3><p>${esc(text)}</p>` });

  const doBackup = async () => { S.download(await S.backup(), `fortune-and-glory-workshop-backup-${new Date().toISOString().slice(0, 10)}.json`); A.lastBackup = Date.now(); await S.setting('lastBackup', A.lastBackup); toast('Backup downloaded'); document.querySelectorAll('.backup-due').forEach(e => e.remove()); };
  const doImport = async () => {
    const f = await pickFile('.json,application/json'); if (!f) return;
    try { const o = await readJSON(f); const r = await askImport(o); if (!r) return; await restoreBacks(o); noteEdit(); toast(r.nothingNew ? 'Already in your workshop' : `Imported ${count(r.cards, 'card')} and ${count(r.adventures, 'adventure')}`); route(); }
    catch (e) { toast(e.message); }
  };

  const backupDue = () => A.lastEdit && A.lastEdit > (A.lastBackup || 0) && Date.now() - (A.lastBackup || 0) > 7 * 864e5;
  const backupNote = () => !backupDue() ? null : h('div', { class: 'panel row backup-due' },
    h('span', { class: 'grow' }, A.lastBackup ? 'You have changes made since your last backup.' : 'Your work is saved in this browser only, and you have not downloaded a backup yet.'),
    h('button', { class: 'btn small', type: 'button', onclick: doBackup }, 'Download backup'));

  /* card library */
  const filt = { type: '', set: '', q: '' }; const selected = new Set();
  V.cards = () => {
    tab('cards');
    const sets = [...new Set(A.cards.map(c => c.set).filter(Boolean))].sort();
    const typeSel = h('select', { 'aria-label': 'Card type' }, h('option', { value: '' }, 'All card types'), ...FG.TYPE_ORDER.map(t => h('option', { value: t, selected: filt.type === t }, FG.TYPES[t].label)));
    const setSel = h('select', { 'aria-label': 'Card set' }, h('option', { value: '' }, 'All sets'), ...sets.map(s => h('option', { value: s, selected: filt.set === s }, s)));
    const q = h('input', { type: 'search', placeholder: 'Search titles', 'aria-label': 'Search titles', value: filt.q });
    const grid = h('div', { class: 'card-grid' });
    const selInfo = h('span', { class: 'small muted' });
    const shown = () => A.cards.filter(c => (!filt.type || c.type === filt.type) && (!filt.set || c.set === filt.set) && (!filt.q || (c.name || '').toLowerCase().includes(filt.q.toLowerCase())))
      .sort((a, b) => FG.TYPE_ORDER.indexOf(a.type) - FG.TYPE_ORDER.indexOf(b.type) || (a.name || '').localeCompare(b.name || ''));
    const upSel = () => { selInfo.textContent = selected.size ? `${selected.size} selected` : ''; };
    const draw = () => {
      grid.innerHTML = ''; const list = shown();
      if (!list.length) grid.appendChild(h('div', { class: 'empty', style: 'grid-column:1/-1', html: `${svgIcon('treasure-map')}<p>No cards here yet.</p>` }));
      list.forEach(c => {
        const img = h('img', { alt: '' }); const cb = h('input', { type: 'checkbox', checked: selected.has(c.id), 'aria-label': 'Select ' + (c.name || 'card') });
        cb.onclick = (e) => { e.stopPropagation(); if (cb.checked) selected.add(c.id); else selected.delete(c.id); upSel(); };
        const t = h('div', { class: 'ctile', onclick: () => go('#/card/' + c.id) }, h('label', { class: 'sel', onclick: (e) => e.stopPropagation() }, cb),
          h('div', { class: 'img', style: FG.TYPES[c.type].size === 'poker' ? '' : `aspect-ratio:${FG.SIZES[FG.TYPES[c.type].size].w}/${FG.SIZES[FG.TYPES[c.type].size].h}` }, img),
          h('a', { class: 'nm', href: '#/card/' + c.id, onclick: (e) => e.stopPropagation() }, c.name || 'Untitled'), h('div', { class: 'tp' }, FG.TYPES[c.type].label + (c.set ? ' · ' + c.set : '')));
        grid.appendChild(t); lazyThumb(c, img);
      });
      upSel();
    };
    typeSel.onchange = () => { filt.type = typeSel.value; draw(); }; setSel.onchange = () => { filt.set = setSel.value; draw(); }; q.oninput = () => { filt.q = q.value; draw(); };
    const chosen = () => { const ids = selected.size ? [...selected] : shown().map(c => c.id); return A.cards.filter(c => ids.includes(c.id)); };
    view.append(
      h('div', { class: 'crumbs' }, h('h1', {}, 'Cards'), h('span', { class: 'grow' }), h('a', { class: 'btn', href: '#/cards/new' }, '+ New card')),
      backupNote() || '',
      h('div', { class: 'toolbar' }, typeSel, setSel, q),
      h('div', { class: 'toolbar' },
        h('button', { class: 'btn alt small', type: 'button', onclick: () => { shown().forEach(c => selected.add(c.id)); draw(); } }, 'Select all shown'),
        h('button', { class: 'btn alt small', type: 'button', onclick: () => { selected.clear(); draw(); } }, 'Clear'),
        selInfo, h('span', { class: 'grow' }),
        h('button', { class: 'btn small', type: 'button', onclick: () => { const l = chosen(); if (!l.length) return toast('No cards to print'); printCards(l, filt.set || 'cards'); } }, 'Print'),
        h('button', { class: 'btn alt small', type: 'button', onclick: async () => { const l = chosen(); if (!l.length) return toast('No cards to export'); S.download(await S.packageFor({ cardIds: l.map(c => c.id), title: filt.set || 'Card set' }), `${S.slug(filt.set || 'cards')}.fang.json`); } }, 'Export'),
        h('button', { class: 'btn alt small', type: 'button', onclick: doImport }, 'Import')),
      h('p', { class: 'hint' }, 'Print and Export use the selected cards, or every card shown when nothing is selected.'),
      grid, backsPanel());
    draw();
  };
  const BACK_DECKS = ['event', 'villainEvent', 'city', 'enemy', 'villain', 'gear', 'ally', 'common', 'mission', 'location', 'artifact', 'adventure', 'vile'];
  const backsPanel = () => {
    const det = h('details', { class: 'panel', style: 'margin-top:20px' }, h('summary', { style: 'cursor:pointer;font-weight:700' }, 'Card backs used when printing'));
    const grid = h('div', { class: 'card-grid', style: 'margin-top:12px' });
    det.append(h('p', { class: 'hint', style: 'margin-top:10px' }, 'Each deck prints with the matching back. Upload a picture to use your own back for a whole deck on this device; a back set on a single card wins over this.'), grid);
    const draw = async () => {
      grid.innerHTML = '';
      for (const d of BACK_DECKS) {
        const type = Object.keys(FG.TYPES).find(t => FG.TYPES[t].deck === d); const dummy = FG.newCard(type); dummy.id = 'back-' + d; dummy.updated = JSON.stringify(R.customBacks[d] || '').length;
        const im = h('img', { alt: '' }); const custom = !!R.customBacks[d];
        grid.appendChild(h('div', { class: 'ctile', style: 'cursor:default' }, h('div', { class: 'img', style: FG.TYPES[type].size === 'poker' ? '' : `aspect-ratio:${FG.SIZES[FG.TYPES[type].size].w}/${FG.SIZES[FG.TYPES[type].size].h}` }, im),
          h('div', { class: 'nm' }, FG.DECKS[d].label), h('div', { class: 'row' },
            h('button', { class: 'btn alt small', type: 'button', onclick: async () => { const f = await pickFile('image/*'); if (!f) return; const src = await S.readImage(f, 1400); R.customBacks[d] = src; await R.loadImage(src); await S.setting('backs', R.customBacks); thumbs.clear(); draw(); } }, 'Upload'),
            custom ? h('button', { class: 'btn ghost small', type: 'button', onclick: async () => { delete R.customBacks[d]; await S.setting('backs', R.customBacks); thumbs.clear(); draw(); } }, 'Reset') : null)));
        thumb(dummy, 'deckback').then(u => { im.src = u; });
      }
    };
    det.addEventListener('toggle', () => { if (det.open && !grid.children.length) draw(); });
    return det;
  };

  V.newCard = (preset = {}) => {
    tab('cards');
    const grid = h('div', { class: 'type-grid' });
    FG.TYPE_ORDER.forEach(t => {
      const T = FG.TYPES[t]; const d = FG.DECKS[T.deck];
      grid.appendChild(h('button', { type: 'button', class: 'type-btn', onclick: async () => {
        const c = FG.newCard(t); c.name = ''; if (preset.set) c.set = preset.set; if (preset.author) c.author = preset.author; c.name = FG.TYPES[t].defaults.name;
        await A.saveCard(c);
        if (preset.adv) { const a = A.adventures.find(x => x.id === preset.adv); if (a) { a.cardIds = (a.cardIds || []).concat(c.id); await A.saveAdv(a); } }
        go('#/card/' + c.id + (preset.adv ? '?back=' + preset.adv : ''));
      } }, h('span', { class: 'sw', style: `background:linear-gradient(${d.frame},${d.frame2})` }), h('span', {}, h('b', {}, T.label), h('small', {}, T.blurb))));
    });
    view.append(h('div', { class: 'crumbs' }, h('a', { class: 'btn ghost small', href: preset.adv ? '#/adventure/' + preset.adv : '#/cards' }, '← Back'), h('h1', {}, 'New card')),
      h('p', {}, 'Pick a card type. It starts with example text so you can see where everything goes.'), grid);
  };

  V.card = async (id, params) => {
    tab('cards');
    const c = A.card(id); if (!c) { view.append(h('p', {}, 'Card not found. '), h('a', { href: '#/cards' }, 'Back to cards')); return; }
    const me = routeNo;
    await R.fontsReady(); await R.loadCard(c);
    if (me !== routeNo) return;
    const t = FG.TYPES[c.type]; const isHero = c.type === 'hero', wide = t.size === 'wide';
    let side = 'front';
    const canvas = h('canvas'); const saved = h('span', { class: 'saved' });
    const sides = R.sides(c).concat(FG.TYPES[c.type].twoSided || c.type === 'hero' || c.type === 'standee' ? [] : ['deckback']);
    const labels = { front: c.type === 'danger' ? 'Danger' : 'Front', back: c.type === 'danger' ? 'Cliffhanger' : 'Back', deckback: 'Card back' };
    const st = h('div', { class: 'side-tabs' }, ...sides.map(s => h('button', { type: 'button', class: s === side ? 'on' : '', onclick: (e) => { side = s; st.querySelectorAll('button').forEach(b => b.classList.remove('on')); e.target.classList.add('on'); paint(); } }, labels[s])));
    const paint = () => R.canvas(c, side, isHero ? 110 : /^org/.test(t.size) ? 140 : 200, canvas);
    let raf = 0; const repaint = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
    const save = debounce(async () => { c.updated = Date.now(); await A.saveCard(c); saved.textContent = 'Saved'; setTimeout(() => { saved.textContent = ''; }, 1500); }, 400);
    const formWrap = h('div', { class: 'panel' });
    const build = () => { formWrap.innerHTML = ''; formWrap.appendChild(cardForm(c, (rebuild) => { if (rebuild) { R.loadCard(c).then(() => { build(); paint(); }); } else repaint(); save(); })); };
    build();
    const back = params.get('back');
    const actions = h('div', { class: 'row', style: 'margin-top:10px' },
      h('button', { class: 'btn alt small', type: 'button', onclick: () => { const a = document.createElement('a'); a.download = `${S.slug(c.name)}-${side}.png`; a.href = R.canvas(c, side, 300).toDataURL('image/png'); a.click(); } }, 'Download PNG'),
      h('button', { class: 'btn alt small', type: 'button', onclick: () => printCards([c], c.name) }, 'Print'),
      h('button', { class: 'btn alt small', type: 'button', onclick: async () => { const n = FG.clone(c); n.id = FG.uid(); n.name = (c.name || '') + ' (copy)'; await A.saveCard(n); go('#/card/' + n.id); } }, 'Duplicate'),
      h('button', { class: 'btn danger small', type: 'button', onclick: async () => { if (!confirm(`Delete "${c.name}"? This cannot be undone.`)) return; await S.del('cards', c.id); A.cards = A.cards.filter(x => x.id !== c.id); for (const a of A.adventures) if ((a.cardIds || []).includes(c.id)) { a.cardIds = a.cardIds.filter(x => x !== c.id); await A.saveAdv(a); } go(back ? '#/adventure/' + back : '#/cards'); } }, 'Delete'));
    view.append(
      h('div', { class: 'crumbs' }, h('a', { class: 'btn ghost small', href: back ? '#/adventure/' + back : '#/cards' }, '← ' + (back ? 'Adventure' : 'Cards')), h('h1', {}, t.label), saved),
      h('div', { class: 'editor' + (isHero ? ' hero-ed' : wide ? ' wide-ed' : '') },
        h('div', { class: 'preview' + (wide || isHero ? ' wide' : '') }, sides.length > 1 ? st : null, canvas, actions, h('p', { class: 'hint', style: 'margin-top:10px' }, t.blurb)),
        formWrap));
    paint();
  };

  /* adventures */
  V.adventures = () => {
    tab('adventures');
    const grid = h('div', { class: 'adv-grid' });
    if (!A.adventures.length) grid.appendChild(h('div', { class: 'empty', style: 'grid-column:1/-1', html: `${svgIcon('treasure-map')}<p>No adventures yet.</p>` }));
    A.adventures.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0)).forEach(a => grid.appendChild(advTile(a, [
      h('a', { class: 'btn small', href: '#/adventure/' + a.id }, 'Edit'), h('a', { class: 'btn alt small', href: '#/read/' + a.id }, 'Read')])));
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Adventures'), h('span', { class: 'grow' }), h('button', { class: 'btn alt', type: 'button', onclick: doImport }, 'Import'), h('a', { class: 'btn', href: '#/adventures/new' }, '+ New adventure')),
      h('p', {}, 'An adventure is a scenario for Fortune and Glory: a story, setup, special rules, tables and new cards, printed as a booklet.'), backupNote() || '', grid);
  };
  const advTile = (a, buttons) => {
    const cov = h('div', { class: 'cov', html: a.cover && a.cover.src ? '' : svgIcon(a.coverIcon || 'treasure-map') });
    if (a.cover && a.cover.src) cov.style.backgroundImage = `url("${a.cover.src}")`;
    return h('div', { class: 'adv-tile' }, cov, h('div', { class: 'bd' }, h('h3', {}, a.title || 'Untitled'), a.tagline ? h('p', {}, a.tagline) : null,
      h('p', { class: 'small' }, [a.players && a.players + ' players', a.length, a.author && 'by ' + a.author].filter(Boolean).join(' · ')), h('div', { class: 'row' }, ...buttons)));
  };
  V.newAdventure = async () => { const a = FG.newAdventure(); await A.saveAdv(a); location.replace('#/adventure/' + a.id); };

  const listEditor = (items, make, blank, addLabel, onChange, max = 30) => {
    const wrap = h('div');
    const draw = () => {
      wrap.innerHTML = '';
      items.forEach((it, i) => {
        const ctrls = h('div', { class: 'row', style: 'justify-content:flex-end;margin-top:6px' },
          i > 0 ? h('button', { type: 'button', class: 'btn ghost small', 'aria-label': 'Move up', onclick: () => { [items[i - 1], items[i]] = [items[i], items[i - 1]]; onChange(); draw(); } }, '↑') : null,
          h('button', { type: 'button', class: 'btn danger small', onclick: () => { items.splice(i, 1); onChange(); draw(); } }, 'Remove'));
        wrap.appendChild(h('div', { class: 'list-item' }, make(it, i, (v) => { items[i] = v; onChange(); }), ctrls));
      });
      if (items.length < max) wrap.appendChild(h('button', { type: 'button', class: 'btn alt small', onclick: () => { items.push(blank()); onChange(); draw(); } }, addLabel));
    };
    draw(); return wrap;
  };

  const playtestEditor = (a, save) => {
    a.playtest = ptOf(a); if (!a.version) a.version = '1.0';
    const ver = h('input', { type: 'text', value: a.version, style: 'max-width:120px' }); ver.oninput = () => { a.version = ver.value; save(); };
    const st = h('select', {}, h('option', { value: 'needs', selected: a.playtest.status !== 'playtested' }, 'Needs playtest'), h('option', { value: 'playtested', selected: a.playtest.status === 'playtested' }, 'Playtested'));
    st.onchange = () => { a.playtest.status = st.value; save(); };
    const fb = h('input', { type: 'number', min: 0, max: 99, value: a.playtest.feedback || 0 }); fb.oninput = () => { a.playtest.feedback = +fb.value; if (a.playtest.feedback >= PT_NEEDED) { a.playtest.status = 'playtested'; st.value = 'playtested'; } save(); };
    const focus = listEditor(a.playtest.focus, (it, i, set) => { const t = h('input', { type: 'text', value: it, placeholder: 'e.g. Is the villain too strong with 2 heroes?' }); t.oninput = () => set(t.value); return t; }, () => '', '+ Add a question', save, 10);
    return h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Playtesting'),
      h('p', { class: 'hint' }, `New adventures start at version 1.0 and need playtesting. After ${PT_NEEDED} playtest reports they count as Playtested. Bump the version (1.1, 1.2) each time you change the rules after feedback.`),
      h('div', { class: 'row' }, field('Version', ver), field('Status', st), field('Reports received', fb)),
      h('span', { class: 'f-label' }, 'What should playtesters pay attention to?'), focus);
  };

  V.adventure = async (id) => {
    tab('adventures');
    const a = A.adventures.find(x => x.id === id); if (!a) { view.append(h('p', {}, 'Adventure not found.')); return; }
    const saved = h('span', { class: 'saved' });
    const save = debounce(async () => { await A.saveAdv(a); saved.textContent = 'Saved'; setTimeout(() => { saved.textContent = ''; }, 1500); }, 400);
    const txt = (k, label, area, hint) => { const i = area ? h('textarea', { rows: area }) : h('input', { type: 'text' }); i.value = a[k] || ''; i.oninput = () => { a[k] = i.value; save(); }; return field(label, i, hint); };
    const modes = h('div', { class: 'row' }, ...FG.MODES.map(([k, l]) => { const cb = h('input', { type: 'checkbox', checked: (a.modes || []).includes(k) }); cb.onchange = () => { a.modes = FG.MODES.map(m => m[0]).filter(m => m === k ? cb.checked : (a.modes || []).includes(m)); save(); }; return h('label', { class: 'check', style: 'margin:0 12px 0 0' }, cb, l); }));
    const comps = h('div', { class: 'row' }, ...FG.EXPANSIONS.map(x => { const cb = h('input', { type: 'checkbox', checked: (a.components || []).includes(x) }); cb.onchange = () => { a.components = FG.EXPANSIONS.filter(e => e === x ? cb.checked : (a.components || []).includes(e)); save(); }; return h('label', { class: 'check', style: 'margin:0 12px 6px 0' }, cb, x); }));
    const diff = h('select', {}, ...['Easy', 'Normal', 'Hard', 'Deadly'].map(d => h('option', { selected: a.difficulty === d }, d))); diff.onchange = () => { a.difficulty = diff.value; save(); };
    const coverWrap = h('div');
    const drawCover = () => { coverWrap.innerHTML = ''; coverWrap.append(artControl('Cover picture', a.cover, (v, soft) => { a.cover = v; save(); if (!soft) drawCover(); }, false),
      h('div', { class: 'f' }, h('span', { class: 'f-label' }, 'Cover icon (used when there is no picture)'), iconPicker(a.coverIcon || 'treasure-map', FG.ART_ICONS, (n) => { a.coverIcon = n; save(); }))); };
    drawCover();
    a.setup = a.setup || []; a.rules = a.rules || []; a.tables = a.tables || []; a.cardIds = a.cardIds || [];
    const setupEd = listEditor(a.setup, (it, i, set) => { const t = h('textarea', { rows: 2 }); t.value = it; t.oninput = () => set(t.value); return h('div', {}, h('span', { class: 'mini' }, `Step ${i + 1}`), t); }, () => '', '+ Add step', save);
    const rulesEd = listEditor(a.rules, (it, i, set) => { const n = h('input', { type: 'text', value: it.title || '', placeholder: 'Rule name' }); const t = h('textarea', { rows: 3 }); t.value = it.text || ''; const u = () => set({ title: n.value, text: t.value }); n.oninput = u; t.oninput = u; return h('div', {}, n, h('div', { style: 'margin-top:6px' }, t)); }, () => ({ title: '', text: '' }), '+ Add rule', save);
    const tablesEd = listEditor(a.tables, (tb, i, set) => {
      const n = h('input', { type: 'text', value: tb.title || '', placeholder: 'Table name, e.g. Radio table' }); n.oninput = () => { tb.title = n.value; set(tb); };
      tb.rows = tb.rows || [];
      const rowsEd = listEditor(tb.rows, (r, j, setR) => {
        const roll = h('input', { type: 'text', value: r.roll || '', placeholder: 'Roll', style: 'max-width:80px' }); const tt = h('input', { type: 'text', value: r.title || '', placeholder: 'Result name' }); const tx = h('textarea', { rows: 2 }); tx.value = r.text || '';
        const u = () => setR({ roll: roll.value, title: tt.value, text: tx.value }); [roll, tt, tx].forEach(e => e.oninput = u);
        return h('div', {}, h('div', { class: 'row' }, roll, h('div', { class: 'grow' }, tt)), h('div', { style: 'margin-top:6px' }, tx));
      }, () => ({ roll: String(tb.rows.length + 1), title: '', text: '' }), '+ Add row', () => set(tb), 12);
      return h('div', {}, n, h('div', { style: 'margin-top:8px' }, rowsEd));
    }, () => ({ title: 'D6 table', rows: [1, 2, 3, 4, 5, 6].map(n => ({ roll: String(n), title: '', text: '' })) }), '+ Add dice table', save, 6);

    const cardsBox = h('div');
    const drawCards = () => {
      cardsBox.innerHTML = '';
      const mine = A.cards.filter(c => a.cardIds.includes(c.id)); const others = A.cards.filter(c => !a.cardIds.includes(c.id));
      const g = h('div', { class: 'card-grid' });
      mine.forEach(c => { const img = h('img', { alt: '' }); lazyThumb(c, img);
        g.appendChild(h('div', { class: 'ctile', onclick: () => go(`#/card/${c.id}?back=${a.id}`) }, h('div', { class: 'img' }, img), h('a', { class: 'nm', href: `#/card/${c.id}?back=${a.id}`, onclick: (e) => e.stopPropagation() }, c.name || 'Untitled'), h('div', { class: 'tp' }, FG.TYPES[c.type].label),
          h('button', { type: 'button', class: 'btn ghost small', onclick: (e) => { e.stopPropagation(); a.cardIds = a.cardIds.filter(x => x !== c.id); save(); drawCards(); } }, 'Remove from adventure'))); });
      if (!mine.length) g.appendChild(h('p', { class: 'muted', style: 'grid-column:1/-1' }, 'No cards yet. New cards made here are tagged with this adventure as their set.'));
      const addSel = h('select', {}, h('option', { value: '' }, 'Add an existing card...'), ...others.map(c => h('option', { value: c.id }, `${c.name} (${FG.TYPES[c.type].label}${c.set ? ', ' + c.set : ''})`)));
      addSel.onchange = () => { if (!addSel.value) return; a.cardIds.push(addSel.value); save(); drawCards(); };
      cardsBox.append(g, h('div', { class: 'row', style: 'margin-top:12px' }, h('a', { class: 'btn small', href: `#/cards/new?adv=${a.id}&set=${encodeURIComponent(a.title || '')}&author=${encodeURIComponent(a.author || '')}` }, '+ New card for this adventure'), others.length ? h('div', { class: 'grow' }, addSel) : null));
    };
    drawCards();
    const pages = h('div', { class: 'pages' });
    const advCards = () => A.cards.filter(c => a.cardIds.includes(c.id));
    const preview = async () => { pages.innerHTML = '<p class="muted">Laying out pages...</p>'; await A.saveAdv(a); const ps = await B.pages(a, advCards(), A.paper, 60); pages.innerHTML = ''; ps.forEach(p => pages.appendChild(p)); };
    view.append(
      h('div', { class: 'crumbs' }, h('a', { class: 'btn ghost small', href: '#/adventures' }, '← Adventures'), h('h1', {}, 'Edit adventure'), saved),
      h('div', { class: 'panel', style: 'position:sticky;top:104px;z-index:5;padding:10px 12px' }, h('div', { class: 'row' },
        h('a', { class: 'btn small', href: '#/read/' + a.id }, 'Read'),
        h('button', { class: 'btn small', type: 'button', onclick: () => printBooklet(a, advCards()) }, 'Booklet PDF'),
        h('button', { class: 'btn small', type: 'button', onclick: () => { const l = advCards(); if (!l.length) return toast('This adventure has no cards yet'); printCards(l, a.title); } }, 'Cards PDF'),
        h('button', { class: 'btn alt small', type: 'button', onclick: async () => { await A.saveAdv(a); S.download(await S.packageFor({ adventureId: a.id }), `${S.slug(a.title)}.fang.json`); } }, 'Export'),
        h('a', { class: 'btn alt small', href: '#/submit?adv=' + a.id }, 'Submit'),
        h('span', { class: 'grow' }),
        h('button', { class: 'btn alt small', type: 'button', onclick: async () => { const n = FG.clone(a); n.id = FG.uid(); n.title += ' (copy)'; await A.saveAdv(n); go('#/adventure/' + n.id); } }, 'Duplicate'),
        h('button', { class: 'btn danger small', type: 'button', onclick: async () => { if (!confirm(`Delete "${a.title}"? Its cards stay in your card library.`)) return; await S.del('adventures', a.id); A.adventures = A.adventures.filter(x => x.id !== a.id); go('#/adventures'); } }, 'Delete'))),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Title and overview'), txt('title', 'Title'), txt('tagline', 'Tagline', 2), txt('author', 'Designer (your name as you want it credited)'),
        h('div', { class: 'row' }, h('div', { class: 'grow' }, txt('players', 'Players')), h('div', { class: 'grow' }, txt('length', 'Playing time')), h('div', { class: 'grow' }, field('Difficulty', diff))),
        h('span', { class: 'f-label' }, 'Game modes'), modes, h('span', { class: 'f-label', style: 'margin-top:10px' }, 'Boxes needed'), comps,
        h('div', { style: 'margin-top:12px' }, coverWrap)),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Story'), txt('story', 'Introduction read aloud before play', 5),
        txt('storyAudio', 'Story audio (optional)', 0, 'A link to an MP3 of the story read aloud, starting with https://')),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Setup'), h('p', { class: 'hint' }, 'Write the changes to normal setup, one step at a time.'), setupEd),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Special rules'), rulesEd),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Dice tables'), h('p', { class: 'hint' }, 'Random events, plot charts, capture charts. Rolls can be single numbers or ranges like 2-3.'), tablesEd),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Winning and losing'), txt('victory', 'Victory', 3), txt('defeat', 'Defeat', 3)),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'New cards'), cardsBox),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Designer notes'), txt('notes', 'Notes, playtest history, thanks', 4)),
      playtestEditor(a, save),
      h('div', { class: 'panel' }, h('div', { class: 'sec-head' }, 'Booklet preview'), h('button', { class: 'btn alt small', type: 'button', onclick: preview }, 'Show pages'), pages));
  };

  /* Playtesting: status tag, what to test, and a feedback email */
  const PT_NEEDED = 3;
  const ptOf = (a) => Object.assign({ status: 'needs', feedback: 0, focus: [] }, (a && a.playtest) || {});
  const ptBadge = (a) => { const p = ptOf(a); return p.status === 'playtested' ? h('span', { class: 'badge green' }, 'Playtested') : h('span', { class: 'badge red' }, 'Needs playtest'); };
  const feedbackHref = (title, version, focus, author) => {
    const qs = (focus || []).filter(Boolean).map((f, i) => `${i + 1}. ${f}\n   Answer:\n`).join('\n');
    const body = `Adventure: ${title}${version ? ' (version ' + version + ')' : ''}${author ? '\nDesigner: ' + author : ''}\n\nNumber of heroes:\nMode (cooperative, solo, competitive):\nHeroes used:\nHow long it took:\nResult (won or lost, and how):\n\n` +
      (qs ? `WHAT TO TEST\n${qs}\n` : '') + `ANYTHING ELSE\nRules that were unclear:\nCards that felt too strong or too weak:\nTypos or printing problems:\nWould you play it again?\n`;
    return `mailto:${CONTACT}?subject=${encodeURIComponent(`Playtest feedback: ${title}${version ? ' v' + version : ''}`)}&body=${encodeURIComponent(body)}`;
  };
  const playtestPanel = (a) => {
    const p = ptOf(a); const left = Math.max(0, PT_NEEDED - (p.feedback || 0));
    return h('div', { class: 'panel playtest' },
      h('div', { class: 'row' }, ptBadge(a), a.version ? h('span', { class: 'badge grey' }, 'Version ' + a.version) : null,
        h('span', { class: 'small muted' }, p.status === 'playtested' ? `Played and reported on ${p.feedback || PT_NEEDED} times.` : `${p.feedback || 0} of ${PT_NEEDED} playtest reports so far. ${left} more to go.`)),
      p.status !== 'playtested' ? h('p', { style: 'margin:10px 0 6px' }, 'This adventure has not been tested enough yet. Play it, then tell the designer how it went. ', h('strong', {}, `It becomes Playtested after ${PT_NEEDED} reports.`)) : null,
      p.focus.filter(Boolean).length ? h('div', {}, h('h3', { style: 'margin:10px 0 6px' }, 'What to pay attention to'), h('ul', { class: 'checklist' }, ...p.focus.filter(Boolean).map(f => h('li', {}, f)))) : null,
      h('a', { class: 'btn', href: feedbackHref(a.title, a.version, p.focus, a.author) }, 'Send playtest feedback'),
      h('p', { class: 'hint', style: 'margin:8px 0 0' }, 'Opens an email to ' + CONTACT + ' with the questions filled in.'));
  };

  /* Reader used by your own adventures and fan-made ones */
  const readerView = (a, cards, actions) => {
    const wrap = h('div', { class: 'reader' });
    wrap.appendChild(h('div', { class: 'panel parch', html: B.html(a, cards) }));
    wrap.appendChild(playtestPanel(a));
    if (cards.length) {
      const g = h('div', { class: 'gallery' });
      cards.forEach(c => { const im = h('img', { alt: c.name, title: c.name, onclick: () => zoomCard(c) }); g.appendChild(pressable(im, c.name)); thumb(c, 'front', 110).then(u => { im.src = u; }); });
      wrap.appendChild(h('div', { class: 'panel' }, h('h2', {}, 'New cards'), h('p', { class: 'hint' }, 'Tap a card to see both sides.'), g));
    }
    if (actions) wrap.appendChild(h('div', { class: 'panel row' }, ...actions));
    return wrap;
  };
  V.read = (id) => {
    tab('adventures');
    const a = A.adventures.find(x => x.id === id); if (!a) { view.append(h('p', {}, 'Adventure not found.')); return; }
    const cards = A.cards.filter(c => (a.cardIds || []).includes(c.id));
    view.append(h('div', { class: 'crumbs' }, h('a', { class: 'btn ghost small', href: '#/adventure/' + a.id }, '← Edit')),
      readerView(a, cards, [h('button', { class: 'btn', type: 'button', onclick: () => printBooklet(a, cards) }, 'Booklet PDF'), cards.length ? h('button', { class: 'btn', type: 'button', onclick: () => printCards(cards, a.title) }, 'Cards PDF') : null]));
  };

  /* fan-made section */
  let comIndex = null;
  const loadIndex = async () => { if (comIndex) return comIndex; const r = await fetch('community/index.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('Could not load the fan-made list.'); comIndex = await r.json(); return comIndex; };
  const loadPack = async (entry) => {
    const r = await fetch('community/' + entry.file, { cache: 'no-cache' }); if (!r.ok) throw new Error('Could not load that entry.'); const o = await r.json();
    const base = 'community/' + entry.file.replace(/[^/]+$/, '');
    // pictures are stored as files next to the package; turn them back into embedded data for import
    const fix = async (art) => { if (art && art.src && !/^data:/.test(art.src)) art.src = await toData(base + art.src); };
    for (const c of o.cards || []) { await fix(c.art); if (c.back) await fix(c.back.art); if (c.emblemImg && !/^data:/.test(c.emblemImg)) c.emblemImg = await toData(base + c.emblemImg); if (c.setIconImg && !/^data:/.test(c.setIconImg)) c.setIconImg = await toData(base + c.setIconImg); }
    if (o.adventure) await fix(o.adventure.cover);
    return o;
  };
  const toData = async (url) => { const b = await (await fetch(url)).blob(); return new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }); };

  V.community = async () => {
    tab('community');
    const list = h('div', { class: 'com-list' }, h('p', { class: 'muted' }, 'Loading...'));
    const kind = h('select', { 'aria-label': 'Kind of entry' }, h('option', { value: '' }, 'Everything'), h('option', { value: 'adventure' }, 'Adventures'), h('option', { value: 'cards' }, 'Card sets'));
    const play = h('select', { 'aria-label': 'Playtest status' }, h('option', { value: '' }, 'Played or not'), h('option', { value: 'yes' }, 'Playtested'), h('option', { value: 'no' }, 'Needs playtest'));
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Fan-made adventures and cards'), h('span', { class: 'grow' }), h('a', { class: 'btn', href: '#/submit' }, 'Submit yours')),
      h('p', {}, 'Made by fans, credited to their designers, free to play. Read anything here, print it, or add it to your workshop to change it.'),
      h('div', { class: 'toolbar' }, kind, play), list);
    let idx; try { idx = await loadIndex(); } catch (e) { list.innerHTML = ''; list.appendChild(h('p', {}, e.message)); return; }
    const draw = () => {
      list.innerHTML = '';
      const items = (idx.entries || []).filter(e => (!kind.value || e.kind === kind.value) && (!play.value || (play.value === 'yes') === !!e.playtested));
      if (!items.length) { list.appendChild(h('div', { class: 'empty', html: `${svgIcon('open-treasure-chest')}<p>Nothing here yet. Be the first: <a href="#/submit">submit your adventure or cards</a>.</p>` })); return; }
      items.forEach(e => {
        const icb = h('div', { class: 'ic', html: e.cover ? '' : svgIcon(e.icon || (e.kind === 'adventure' ? 'treasure-map' : 'skull-crossed-bones')) });
        if (e.cover) icb.style.backgroundImage = `url("community/${e.cover}")`;
        list.appendChild(h('div', { class: 'com-item' }, icb, h('div', {},
          h('h3', {}, h('a', { href: '#/community/' + e.id }, e.title)),
          h('p', { class: 'small muted', style: 'margin:0 0 6px' }, [`by ${e.author || 'unknown'}`, e.kind === 'adventure' ? 'Adventure' : 'Card set', e.cards ? `${e.cards} card designs` : null, e.added].filter(Boolean).join(' · ')),
          e.summary ? h('p', { style: 'margin:0 0 6px' }, e.summary) : null,
          h('div', { class: 'row' }, e.playtested ? h('span', { class: 'badge green' }, 'Playtested') : h('span', { class: 'badge red' }, 'Needs playtest'), e.version ? h('span', { class: 'badge grey' }, 'v' + e.version) : null,
            !e.playtested && e.feedback ? h('span', { class: 'small muted' }, `${e.feedback} of ${PT_NEEDED} reports`) : null, e.example ? h('span', { class: 'badge' }, 'Example') : null, e.audio ? h('span', { class: 'badge grey' }, 'Narrated story') : null))));
      });
    };
    kind.onchange = draw; play.onchange = draw; draw();
  };

  V.communityItem = async (id) => {
    tab('community');
    const status = h('p', { class: 'muted' }, 'Loading...'); view.append(h('div', { class: 'crumbs' }, h('a', { class: 'btn ghost small', href: '#/community' }, '← Fan-made')), status);
    const me = routeNo;
    let e, o; try { const idx = await loadIndex(); e = (idx.entries || []).find(x => x.id === id); if (!e) throw new Error('Not found.'); o = await loadPack(e); } catch (err) { status.textContent = err.message; return; }
    status.remove(); await R.fontsReady();
    if (me !== routeNo) return;
    const cards = o.cards || [];
    const add = h('button', { class: 'btn', type: 'button', onclick: async () => { const r = await askImport(o, { twins: true }); if (!r) return; if (!r.nothingNew) noteEdit(); toast(r.nothingNew ? 'Already in your workshop' : `Added ${r.adventures ? 'the adventure and ' : ''}${count(r.cards, 'card')} to your workshop`); } }, 'Add to my workshop');
    const actions = [add, o.adventure ? h('button', { class: 'btn alt', type: 'button', onclick: () => printBooklet(o.adventure, cards) }, 'Booklet PDF') : null,
      cards.length ? h('button', { class: 'btn alt', type: 'button', onclick: () => printCards(cards, e.title) }, 'Cards PDF') : null,
      o.adventure ? null : h('a', { class: 'btn ghost', href: feedbackHref(e.title, e.version, e.focus, e.author) }, 'Send playtest feedback')];
    const who = e.designerUrl ? h('a', { href: e.designerUrl, target: '_blank', rel: 'noopener' }, e.author || 'unknown') : (e.author || 'unknown');
    const credit = h('div', { class: 'panel' }, h('p', { style: 'margin:0' }, h('strong', {}, e.title), ' by ', who, '. ', e.playtested ? 'Playtested. ' : 'Needs playtesting: your feedback helps. ', e.license || 'Shared for free, personal use.'),
      e.sourceUrl ? h('p', { class: 'small', style: 'margin:6px 0 0' }, h('a', { href: e.sourceUrl, target: '_blank', rel: 'noopener' }, 'Original release')) : null,
      e.artCredit ? h('p', { class: 'small muted', style: 'margin:6px 0 0' }, 'Art: ' + e.artCredit) : null,
      e.supportUrl ? h('p', { style: 'margin:10px 0 0' }, h('a', { class: 'btn small', href: e.supportUrl, target: '_blank', rel: 'noopener' }, `Buy ${(e.author || 'the designer').split(' (')[0]} some coffee`)) : null);
    if (o.adventure) view.append(credit, readerView(o.adventure, cards, actions));
    else {
      const g = h('div', { class: 'gallery' }); cards.forEach(c => { const im = h('img', { alt: c.name, onclick: () => zoomCard(c) }); g.appendChild(pressable(im, c.name)); thumb(c, 'front', 110).then(u => { im.src = u; }); });
      view.append(credit, h('div', { class: 'panel' }, h('h1', {}, e.title), e.summary ? h('p', {}, e.summary) : null, g), h('div', { class: 'panel row' }, ...actions));
    }
  };

  V.submit = async (params) => {
    tab('submit');
    const advSel = h('select', {}, h('option', { value: '' }, 'Choose...'), ...A.adventures.map(a => h('option', { value: 'a:' + a.id, selected: params.get('adv') === a.id }, 'Adventure: ' + (a.title || 'Untitled'))),
      ...[...new Set(A.cards.map(c => c.set).filter(Boolean))].map(s => h('option', { value: 's:' + s }, 'Card set: ' + s)));
    const name = h('input', { type: 'text', placeholder: 'How you want to be credited' });
    const art = h('input', { type: 'text', placeholder: 'e.g. my own photos, public domain from Wikimedia Commons' });
    const tested = h('select', {}, ...['Not yet', 'Once', '2 or 3 times', 'Many times'].map(t => h('option', {}, t)));
    const notes = h('textarea', { rows: 3, placeholder: 'Anything I should know' });
    const ok1 = h('input', { type: 'checkbox' }), ok2 = h('input', { type: 'checkbox' }), ok3 = h('input', { type: 'checkbox' });
    const dl = h('button', { class: 'btn', type: 'button' }, 'Download submission file');
    let lastTitle = '';
    dl.onclick = async () => {
      if (!advSel.value) return toast('Choose what to submit');
      if (!name.value.trim()) return toast('Add the name to credit');
      if (!(ok1.checked && ok2.checked && ok3.checked)) return toast('Please tick the three boxes');
      const [k, v] = [advSel.value.slice(0, 1), advSel.value.slice(2)];
      const pack = k === 'a' ? await S.packageFor({ adventureId: v }) : await S.packageFor({ cardIds: A.cards.filter(c => c.set === v).map(c => c.id), title: v });
      pack.submission = { credit: name.value.trim(), artCredit: art.value.trim(), playtested: tested.value, notes: notes.value.trim(), agreed: true, date: new Date().toISOString().slice(0, 10) };
      lastTitle = pack.title; S.download(pack, `submission-${S.slug(pack.title)}.fang.json`);
      mail.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Fortune and Glory submission: ' + pack.title)}&body=${encodeURIComponent(`Hi Ivan,\n\nAttached is my submission for the Fortune and Glory fan-made section.\n\nTitle: ${pack.title}\nCredit as: ${name.value.trim()}\nArt: ${art.value.trim() || '-'}\nPlaytested: ${tested.value}\n\nNotes: ${notes.value.trim() || '-'}\n\n(Remember to attach the file you just downloaded.)\n`)}`;
      mail.hidden = false; toast('File downloaded. Now attach it to an email.');
    };
    const mail = h('a', { class: 'btn', hidden: true }, 'Open an email to ' + CONTACT);
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Submit your adventure or cards')),
      h('div', { class: 'panel parch' }, h('p', {}, 'Fan-made adventures and cards can be published in the Fan-made section, credited to you, for every fan to read, print and play. Submissions are sent by email and reviewed by hand before they go up.'),
        h('ol', { class: 'steps' },
          h('li', {}, h('strong', {}, 'Build it here. '), 'Make your cards and, if it is a full adventure, write it in the Adventures section and add your cards to it. Give your cards a set name if you are sending cards only.'),
          h('li', {}, h('strong', {}, 'Download a submission file. '), 'Use the form below. It packs your adventure, its cards and your pictures into one file ending in .fang.json.'),
          h('li', {}, h('strong', {}, 'Email it. '), 'Attach the file to an email to ', h('a', { href: 'mailto:' + CONTACT }, CONTACT), '. The button below fills in the subject and details for you; you still need to attach the file.'),
          h('li', {}, h('strong', {}, 'Wait for the review. '), 'I read every submission, check the cards print correctly, and reply if anything needs changing. Accepted entries appear under Fan-made with your name.'))),
      h('div', { class: 'panel' }, h('h2', {}, 'Make your submission file'),
        field('What are you submitting?', advSel, A.adventures.length || A.cards.length ? null : 'You have nothing in your workshop yet.'),
        field('Credit me as', name), field('Where the pictures come from', art), field('How many times has it been played?', tested), field('Notes for the reviewer', notes),
        h('label', { class: 'check' }, ok1, 'This is my own work, or I have permission from everyone who made it.'),
        h('label', { class: 'check' }, ok2, 'The pictures are mine, public domain, or used with permission, and none are copied from official card illustrations.'),
        h('label', { class: 'check' }, ok3, 'I agree it can be published for free on this site with my name, and edited for layout or typos.'),
        h('div', { class: 'row' }, dl, mail)),
      h('div', { class: 'panel' }, h('h2', {}, 'Before you send'), h('ul', { class: 'checklist' },
        h('li', {}, 'Play it at least once. Untested entries are welcome but are marked "Not playtested yet".'),
        h('li', {}, 'Print one sheet and check it at actual size: text readable, nothing cut off.'),
        h('li', {}, 'Keep files reasonable: the email should be under 20 MB. Large photos are shrunk automatically when you upload them.'),
        h('li', {}, 'Write tests and rules in the game\'s own terms so players can follow them without asking you.'))));
  };

  /* guide */
  V.guide = async () => {
    tab('guide'); const me = routeNo; await R.fontsReady(); if (me !== routeNo) return;
    const dice = numSel(3, 1, 10), target = numSel(5, 2, 6, '+'), need = numSel(2, 1, 6, ' X'); const deadly = h('input', { type: 'checkbox' });
    const out = h('div', { class: 'odds-out' }); const sug = h('p', { class: 'muted' });
    const tbl = h('div', { style: 'overflow-x:auto' });
    const calc = () => {
      const pass = deadly.checked ? FG.odds.passDeadly : FG.odds.pass;
      const p = pass(+dice.value, +target.value, +need.value);
      out.textContent = FG.odds.pct(p) + ' to pass';
      const p3 = pass(3, +target.value, +need.value); sug.textContent = `An average hero rolls about 3 dice. At 3 dice this test passes ${FG.odds.pct(p3)} of the time, which suits about ${FG.odds.glory(p3)} Glory.${deadly.checked ? ' Deadly tests allow one roll only, so the numbers are much lower than the same test with rerolls.' : ''}`;
      let html = `<table class="odds"><tr><th>Dice</th>${[1, 2, 3, 4, 5].map(n => `<th>${n} X</th>`).join('')}</tr>`;
      for (let d = 1; d <= 8; d++) html += `<tr><th>${d}</th>${[1, 2, 3, 4, 5].map(n => `<td>${FG.odds.pct(pass(d, +target.value, n))}</td>`).join('')}</tr>`;
      tbl.innerHTML = html + '</table>';
    };
    [dice, target, need].forEach(s => s.onchange = calc); deadly.onchange = calc;
    const sec = (id, title, ...body) => h('section', { class: 'panel', id }, h('h2', {}, title), ...body);
    const P = (t) => h('p', { html: B.md(t) });
    const samples = ['danger', 'artifact', 'adventure', 'event', 'villain', 'enemy'];
    for (const t of samples) await R.loadCard(FG.newCard(t));
    if (me !== routeNo) return;
    const anat = (type, side, text) => { const c = FG.newCard(type); const cv = R.canvas(c, side || 'front', 110); return h('div', { class: 'anat' + (FG.TYPES[type].size !== 'poker' ? ' w' : '') }, cv, h('div', {}, h('h3', {}, FG.TYPES[type].label + (side === 'back' ? ' (cliffhanger side)' : '')), ...text.map(P))); };
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Design guide')),
      h('nav', { class: 'guide-nav' }, ...[['g-start', 'Getting started'], ['g-cards', 'Card types'], ['g-tests', 'Tests and odds'], ['g-adv', 'Writing adventures'], ['g-print', 'Printing'], ['g-art', 'Pictures']].map(([i, t]) => h('a', { class: 'btn alt small', href: '#/guide', onclick: (e) => { e.preventDefault(); document.getElementById(i).scrollIntoView({ behavior: 'smooth' }); } }, t))),
      sec('g-start', 'Getting started',
        P('Everything you make is saved in this browser. Nothing is uploaded unless you choose to submit it. Use **Download backup** on the Home page to keep a copy or move to another device.'),
        P('Start with a **card set** name for every card you make for one project, for example *The Snows of Nepal*. The set name is printed small at the foot of each card, and it lets you filter, print and export the set together. Leave it empty to print nothing.'),
        P('In rules text you can write **bold** with double stars, *italic* with single stars, {combat}, {agility}, {cunning} and {lore} for coloured skill words, {x} for a success mark and {dx} for a deadly (red) one.')),
      sec('g-cards', 'Card types',
        anat('danger', 'front', ['The heart of every adventure. The danger side shows the Glory earned, a line of flavour and one or more tests joined by **or** (hero chooses) or **and** (pass all). You can offer a fight instead, either against a card drawn from a deck or against an enemy printed right on the card.', 'Keywords matter: other cards refer to them (Chase, Trap, Animal, Underground). Put **Danger** first.']),
        anat('danger', 'back', ['Players only see this side after failing the danger. It is resolved on their next turn, and failing it knocks the hero out, so it should feel tense but fair. Cliffhangers usually give slightly more Glory than their danger.']),
        anat('artifact', null, ['The treasure. Its title starts with "The" and reads together with the adventure card beside it: *The Jade Idol of the Sunken Monastery*. The coin shows its Fortune value when sold. The side icons mark it as a Relic, Armor, Weapon or Temple; temple artifacts carry Fortune coins on the temple and an escape test for when it collapses.']),
        anat('adventure', null, ['Pairs with an artifact. Its title starts with "of". The shield is the danger value: how many dangers must be overcome to recover the artifact. The side icons are Myth, Fate, Magik and Death, which other cards refer to. The colour text sets the scene and the strip at the bottom holds the special adventure rules.']),
        anat('event', null, ['Held in hand and played when its text says so. Many events offer a choice: type the first option in **Rules text**, then the other in **Second option**. The card prints a centred, underlined **or** between them, like "It Belongs in a Museum!" and "With My Eyes Closed". Leave Second option empty for a single-effect card. Villain Events have the same field.']),
        anat('villain', null, ['Villains race the heroes for artifacts using Search, and fight one round at a time with Combat. Give each villain one ability that changes how heroes play around them.']),
        anat('enemy', null, ['Enemies are fought to the finish. The first keyword is the enemy type. The escape test at the bottom lets a hero run instead. A good starting point is fight dice equal to wounds plus one, and Glory equal to wounds.']),
        P('**Events** are kept in hand and played any time unless marked *Play immediately*. **Villain events** move the vile organisation forward. **City** cards can be events, secrets (red ! icon, kept in hand) or dangers. **Gear** and **Allies** cost 5 Glory in a city and give skill bonuses; allies can desert on a failed Loyalty test. **Common items** show their own price. **Personal missions** (from the Treasure Hunters expansion) are private goals: each hero starts with two, keeps one, and holds only one at a time. A mission has an **Objective** and a **Reward**. Keep objectives short and checkable, and make the reward something small the hero keeps, like +2 Combat or a few Glory. **Hero sheets** are full characters with four skills, wounds, defense and up to five abilities. **Vile Organizations** are the large 4 x 6 inch cards for the cooperative game: the organization card with its henchmen and special rules, a D6 **Tactics** chart, an **Outpost** card, and a two-sided landscape sheet for a vehicle or lair like the Zeppelin. Pick an emblem and it appears on the title bar and the card back.')),
      sec('g-tests', 'Tests and odds',
        P('A test names a skill, a target number and the successes needed. The hero rolls dice equal to their skill. Every die at or above the target is a success, and as long as a roll scores at least one success the hero rolls again. The test passes once the successes add up.'),
        P('That reroll rule makes tests easier than they look, so check the odds before you set the Glory.'),
        h('div', { class: 'panel parch' }, h('div', { class: 'row' }, field('Dice rolled', dice), field('Target', target), field('Successes needed', need)), h('label', { class: 'mini', style: 'display:flex;gap:.4rem;align-items:center;margin:.4rem 0' }, deadly, 'Deadly test (red marks): one roll, no rerolls'), out, sug, tbl),
        P('**Deadly tests** show glowing red success marks. The hero gets one roll only, so every success must come on that roll. They cannot exert normally but may **double-exert**: take 2 wounds for 1 extra die, as often as they can afford. A test on the card editor can be set to Deadly with the red checkbox.'),
        P('**Sneak tests** work differently: the player picks a number, rolls dice equal to the Search value, and fails if any die shows that number. With 3 Search dice a sneak test passes 58% of the time; with 5 it is 40%.')),
      sec('g-adv', 'Writing adventures',
        P('**Start with one twist.** A good fan adventure changes one big thing about the normal game: a hidden artifact found through clues, a villain who hunts the heroes, a race against a timer. Everything else should support that twist.'),
        P('**Write setup as changes.** Players already know normal setup. List only what is different, in the order they should do it.'),
        P('**Name things exactly.** Say "draw an Enemies card" or "move the Villain Track 1 space", using the names printed on the components, so nobody has to guess.'),
        P('**Give an end.** Every adventure needs a clear victory and, for cooperative games, a clear defeat.'),
        P('**Use dice tables** for random events, capture charts and plot twists. Six rows on a D6 is the classic shape; ranges like 2-3 let you weight common results.'),
        P('**Playtest.** Play it once solo before you share it. Most problems show up in the first game.')),
      sec('g-print', 'Printing',
        P('Print PDFs at **100% or actual size**, never "fit to page". Cards come out at standard size (63.5 by 88.9 mm) so they sleeve with the originals. Artifact and adventure cards are landscape at the same size. Hero sheets print one per page.'),
        P('For cards with backs, print double-sided and flip on the **long edge**. The back pages are mirrored so each back lands behind its front. If your printer shifts, print the fronts only and glue them onto the backs.'),
        P('Crop marks sit outside the grid, and cards share edges, so one straight cut separates two cards. A paper trimmer and 200 to 250 gsm card stock work well.')),
      sec('g-art', 'Pictures',
        P('Use your own photos and artwork, public domain pictures (Wikimedia Commons, old pulp magazine covers whose copyright has expired, government archives), or pictures you have permission to use. Do not reuse the illustrations from official cards in submissions.'),
        P('Every card takes its own picture, and every card can also have its own back picture. The deck backs used for printing can be changed for the whole deck under Cards, "Card backs used when printing".'),
        P('Upload a picture, then use the zoom and position sliders to frame it. Pictures are shrunk to a sensible size when uploaded. When there is no picture, the card shows a sunburst with an icon, which also prints well.')));
    calc();
  };

  /* quick reference sheets */
  V.reference = async (params) => {
    tab('reference'); const me = routeNo; await R.fontsReady(); if (me !== routeNo) return;
    const sheets = FG.ref.SHEETS; let cur = params.get('s') && sheets.find(x => x.id === params.get('s')) ? params.get('s') : sheets[0].id;
    const wrapEl = h('div', { class: 'ref-wrap' });
    const tabs = h('div', { class: 'side-tabs', role: 'tablist' });
    const paper = h('select', { 'aria-label': 'Paper' }, ...Object.entries(B.PAPER).map(([k, v]) => h('option', { value: k, selected: A.paper === k }, v.label)));
    const busy = (btn, fn) => async () => { const t = btn.textContent; btn.disabled = true; btn.textContent = 'Making PDF...'; try { await fn(); toast('PDF ready'); } catch (e) { console.error(e); toast('Could not make the PDF'); } btn.disabled = false; btn.textContent = t; };
    const one = h('button', { class: 'btn', type: 'button' }, 'PDF of this sheet');
    const all = h('button', { class: 'btn alt', type: 'button' }, 'PDF of all sheets');
    one.onclick = busy(one, async () => { const d = await FG.ref.pdf([cur], paper.value); d.save(`fortune-and-glory-${cur}-reference.pdf`); });
    all.onclick = busy(all, async () => { const d = await FG.ref.pdf(sheets.map(x => x.id), paper.value); d.save('fortune-and-glory-quick-reference.pdf'); });
    const show = () => {
      tabs.innerHTML = '';
      sheets.forEach(x => tabs.appendChild(h('button', { type: 'button', role: 'tab', 'aria-selected': x.id === cur ? 'true' : 'false', class: x.id === cur ? 'on' : '', onclick: () => { cur = x.id; history.replaceState(null, '', '#/reference?s=' + cur); show(); } }, x.title)));
      const sv = FG.ref.svg(cur); wrapEl.innerHTML = `<div class="ref-sheet${sv.w > sv.h ? ' land' : ''}">${sv.svg}</div>`;
    };
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Quick reference')),
      h('p', {}, 'Rules at a glance for the table. Pick a sheet to read it here, or print them all for your game box.'),
      tabs, h('div', { class: 'row', style: 'margin:4px 0 12px' }, one, all, h('label', { class: 'row small' }, 'Paper', paper)), wrapEl,
      h('p', { class: 'hint', style: 'margin-top:10px' }, 'Summaries written for this site from the rules. When a card or the rulebook says otherwise, the rulebook wins.'));
    show();
  };

  /* setup guide */
  V.setup = (params) => {
    tab('setup');
    const D = FG.SETUP; const ids = D.modes.map(m => m.id);
    let cur = ids.includes(params.get('m')) ? params.get('m') : ids[0];
    const tabs = h('div', { class: 'side-tabs', role: 'tablist' }); const body = h('div');
    const md = (t) => B.md(t).replace(/\n/g, '<br>');
    const show = () => {
      tabs.innerHTML = ''; body.innerHTML = '';
      D.modes.forEach(m => tabs.appendChild(h('button', { type: 'button', role: 'tab', 'aria-selected': m.id === cur ? 'true' : 'false', class: m.id === cur ? 'on' : '', onclick: () => { cur = m.id; history.replaceState(null, '', '#/setup?m=' + cur); show(); } }, m.title)));
      const m = D.modes.find(x => x.id === cur);
      body.append(h('section', { class: 'panel' }, h('h2', {}, m.title), h('p', { class: 'small muted', style: 'margin-top:0' }, m.who), h('p', { html: md(m.goal) }),
        h('dl', { class: 'setup-facts' }, ...m.facts.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]))));
      const done = h('span', { class: 'small muted' }); const list = h('ol', { class: 'setup-steps' });
      const upd = () => { const all = list.querySelectorAll('input'); const n = [...all].filter(x => x.checked).length; done.textContent = `${n} of ${all.length} done`; };
      m.steps.forEach((st, i) => list.appendChild(h('li', {}, h('label', {}, h('input', { type: 'checkbox', onchange: (e) => { e.target.closest('li').classList.toggle('done', e.target.checked); upd(); } }), h('span', { class: 'step-t' }, st.t)), h('p', { html: md(st.d) }))));
      const reset = h('button', { class: 'btn alt small', type: 'button', onclick: () => { list.querySelectorAll('input').forEach(x => { x.checked = false; x.closest('li').classList.remove('done'); }); upd(); } }, 'Clear ticks');
      const prt = h('button', { class: 'btn alt small', type: 'button', onclick: () => window.print() }, 'Print this page');
      body.append(h('section', { class: 'panel' }, h('h2', {}, 'Set up, step by step'), h('div', { class: 'row', style: 'margin-bottom:8px;gap:10px;align-items:center' }, done, reset, prt), list));
      if (m.chart) {
        const sel = h('select', { 'aria-label': 'Number of heroes' }, ...D.chartRows.map(r => h('option', { value: r[0] }, r[0] + (r[0] === 1 ? ' hero' : ' heroes'))));
        const tbl = h('table', { class: 'setup-chart' }, h('thead', {}, h('tr', {}, ...['Heroes', 'Fortune to win', 'Active Villains', 'Villain Track to lose'].map(x => h('th', {}, x)))), h('tbody', {}, ...D.chartRows.map(r => h('tr', { 'data-n': r[0] }, ...r.map(x => h('td', {}, String(x)))))));
        const hi = () => tbl.querySelectorAll('tbody tr').forEach(tr => tr.classList.toggle('on', tr.dataset.n === sel.value));
        sel.onchange = hi; sel.value = '3'; hi();
        body.append(h('section', { class: 'panel' }, h('h2', {}, 'Cooperative victory chart'), h('p', { class: 'muted', style: 'margin-top:0' }, 'Pick the number of heroes in play to highlight your row.'), sel, tbl));
      }
      if (m.orgs) body.append(h('section', { class: 'panel' }, h('h2', {}, 'Starting outposts and henchmen'), h('p', { class: 'muted', style: 'margin-top:0' }, 'From each organization\'s cards.'),
        h('table', { class: 'setup-chart' }, h('thead', {}, h('tr', {}, ...['Organization', 'Starts with', 'Henchmen pool'].map(x => h('th', {}, x)))), h('tbody', {}, ...D.orgsTable.map(o => h('tr', {}, h('td', {}, o.org), h('td', { html: B.md(o.start) }), h('td', {}, o.pool)))))));
      body.append(h('section', { class: 'panel' }, h('h2', {}, 'Good to know'), h('ul', {}, ...m.notes.map(n => h('li', { html: B.md(n) })))));
    };
    const opts = h('section', { class: 'panel' }, h('h2', {}, 'Optional rules from the rulebook'), h('p', { class: 'muted', style: 'margin-top:0' }, 'Use any of these if everyone agrees before the game begins.'),
      ...D.options.map(([q, a]) => h('details', { class: 'faq' }, h('summary', {}, q), h('div', { class: 'faq-a', html: `<p>${B.md(a)}</p>` }))));
    const exp = h('section', { class: 'panel' }, h('h2', {}, 'Expansion add-ons'), h('p', { class: 'muted', style: 'margin-top:0' }, 'From the Rise of the Crimson Hand and Treasure Hunters rulebooks. Add any of them one at a time.'),
      ...D.expansions.map(([q, a]) => h('details', { class: 'faq' }, h('summary', {}, q), h('div', { class: 'faq-a', html: `<p>${md(a)}</p>` }))));
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Setup guide')),
      h('p', {}, 'Pick how you are playing and follow the steps. Summaries of the Revised Edition rulebook, the official Vile Organization cards and the Rise of the Crimson Hand and Treasure Hunters rulebooks: when they say otherwise, they win.'),
      tabs, body, opts, exp,
      h('div', { class: 'panel' }, h('p', { style: 'margin:0' }, 'Once you are set up, the ', h('a', { href: '#/reference' }, 'Quick reference'), ' sheets cover each round, and the ', h('a', { href: '#/faq' }, 'FAQ'), ' covers the rest.')));
    show();
  };

  /* Players guide (community guide, author unknown) as a web page */
  V.players = (params) => {
    tab('players');
    const D = FG.PLAYERS_GUIDE;
    const md = (t) => h('p', { html: B.md(t) });
    const sec = (id) => `pg-${id}`;
    const chips = (names, vals) => h('div', { class: 'pg-stats' }, ...names.map((n, i) => h('span', { class: 'pg-stat' }, h('b', {}, vals[i]), h('i', {}, n))));
    const person = (o, kind) => h('article', { class: 'pg-card', id: sec((kind === 'hero' ? 'hero-' : 'villain-') + o.id) },
      h('img', { src: `docs/guide/h-${o.id}.jpg`, alt: `${o.name}, ${o.role}`, width: 220, height: 240 }),
      h('div', { class: 'pg-card-body' },
        h('h3', {}, o.name, h('span', {}, o.role)),
        kind === 'hero' ? h('p', { class: 'pg-meta' }, 'Starts in ', h('b', {}, o.start), o.kw ? ' \u00b7 ' + o.kw : '') : h('p', { class: 'pg-meta' }, h('b', {}, o.org === 'Crimson Hand' ? 'Order of the Crimson Hand' : o.org === 'Nazi' ? 'Nazis' : 'The Mob')),
        kind === 'hero' ? chips(['Combat', 'Agility', 'Cunning', 'Lore', 'Defense', 'Wounds'], o.st) : chips(['Search', 'Combat', 'Defense', 'Wounds'], o.st),
        o.rules ? h('dl', { class: 'pg-rules' }, ...o.rules.flatMap(([n, d]) => [h('dt', {}, n), h('dd', {}, d)])) : h('p', { class: 'pg-abil' }, h('span', {}, 'Abilities'), ' ', o.ab.join(', ')),
        ...o.bio.map(md), o.off ? h('p', { class: 'pg-off' }, h('b', {}, 'Official profile: '), o.off) : null, ...o.play.map(t => h('p', { class: 'pg-play', html: B.md(t) }))));
    const table = (t) => {
      const el = h('table', { class: 'pg-table ' + (t.cls || '') }, t.cap ? h('caption', {}, t.cap) : null,
        h('thead', {}, h('tr', {}, ...t.head.map(x => h('th', {}, x)))),
        h('tbody', {}, ...t.rows.map(r => h('tr', {}, ...r.map((c, i) => h('td', { class: t.num && i > (t.hero ? 1 : 0) && /^\d+$/.test(c) ? 'n' : null, 'data-label': t.head[i] }, c))))));
      return h('div', { class: 'pg-scroll' }, el);
    };
    const avg = (rows, i) => (rows.reduce((a, r) => a + r[i], 0) / rows.length).toFixed(2);
    const heroTable = () => {
      const rows = D.heroes.map(x => [x.name, x.start, ...x.st]);
      const head = ['Name', 'Starting location', 'Combat', 'Agility', 'Cunning', 'Lore', 'Defense', 'Wounds'];
      const t = table({ cap: 'Hero table', head, rows: rows.map(r => r.map(String)), num: true, hero: false });
      t.querySelector('tbody').append(h('tr', { class: 'pg-avg' }, h('td', {}, 'Averages'), h('td', {}), ...[2, 3, 4, 5, 6, 7].map(i => h('td', { class: 'n' }, avg(rows, i)))));
      return t;
    };
    const villainTable = () => {
      const rows = D.villains.map(x => [x.name, x.org, ...x.st, x.ab.join(', ')]);
      const t = table({ cap: 'Villain table', head: ['Name', 'Faction', 'Search', 'Combat', 'Defense', 'Wounds', 'Abilities'], rows: rows.map(r => r.map(String)) });
      t.querySelectorAll('tbody tr').forEach(tr => [2, 3, 4, 5].forEach(i => tr.children[i].classList.add('n')));
      t.querySelector('tbody').append(h('tr', { class: 'pg-avg' }, h('td', {}, 'Averages'), h('td', {}), ...[2, 3, 4, 5].map(i => h('td', { class: 'n' }, avg(rows, i))), h('td', {})));
      return t;
    };
    const img = (i, small) => h('figure', { class: 'pg-fig' + (small ? ' sm' : '') }, h('img', { src: i.src, alt: i.alt }), i.cap ? h('figcaption', {}, i.cap) : null);
    const list = (rows) => h('ul', { class: 'pg-steps' }, ...rows.map(r => h('li', {}, r[0])));
    const block = (b) => {
      if (b.p) return md(b.p);
      if (b.h) return h('h3', {}, b.h);
      if (b.tip) return h('p', { class: 'pg-tip', html: B.md(b.tip) });
      if (b.note) return h('p', { class: 'pg-note', html: B.md(b.note) });
      if (b.quote) return h('blockquote', { class: 'pg-quote' }, h('p', {}, b.quote), h('p', {}, b.more));
      if (b.img) return img(b.img);
      if (b.imgs) return h('div', { class: 'pg-figs' }, ...b.imgs.map(i => img(i, b.small)));
      if (b.table) return table(b.table);
      if (b.heroes) return h('div', { class: 'pg-cards' }, ...D.heroes.map(x => person(x, 'hero')));
      if (b.villains) return h('div', { class: 'pg-cards' }, ...D.villains.filter(x => x.org === b.villains).map(x => person(x, 'villain')));
      if (b.herotable) return heroTable();
      if (b.villaintable) return villainTable();
      if (b.terrain) return h('div', { class: 'pg-terrain' }, ...b.terrain.map(([ic, t, d]) => h('div', { class: 'pg-ter' }, h('img', { src: `docs/guide/t-${ic}.png`, alt: '', width: 56, height: 56 }), h('div', {}, h('b', {}, t), ' ', d))));
      if (b.arts) return h('div', { class: 'pg-arts' }, ...b.arts.map(([loc, name, fs, f, d]) => h('div', { class: 'pg-art' }, h('div', { class: 'pg-art-h' }, h('b', {}, name), h('span', {}, loc)), h('div', { class: 'pg-art-img' }, ...fs.map(f2 => h('img', { src: G(f2), alt: '' }))), h('div', { class: 'pg-art-f' }, `Fortune ${f}, Dangers ${d}`))));
      if (b.phases) return h('div', { class: 'pg-phases' }, ...b.phases.map(ph => h('div', { class: 'pg-phase' },
        h('h3', {}, h('span', { class: 'pg-num' }, ph.n), ph.t), ph.sub ? h('p', { class: 'pg-sub' }, ph.sub) : null,
        ph.rows ? list(ph.rows) : null,
        ...(ph.parts || []).map(pt => h('div', { class: 'pg-part' }, h('h4', {}, pt.t), list(pt.rows))))));
      if (b.log) return h('div', { class: 'pg-log' }, h('h4', {}, b.log.t), ...b.log.lines.map(md));
      if (b.adv) return h('div', {}, ...b.adv.map(a => h('div', { class: 'pg-adv' }, h('h4', {}, a.who), h('dl', {}, ...a.rows.flatMap(r => [h('dt', {}, r[0]), h('dd', {}, r[1])])), a.after ? h('p', { class: 'pg-after' }, a.after) : null)));
      return null;
    };
    const G = (f) => 'docs/guide/' + f;

    /* contents */
    const groups = []; D.sections.forEach(s => { let g = groups.find(x => x.name === s.group); if (!g) groups.push(g = { name: s.group, items: [] }); g.items.push(s); });
    groups.push({ name: 'About this version', items: [{ id: 'notes', title: 'What changed and what checks out' }] });
    const subsOf = (s) => s.id === 'heroes' ? D.heroes.map(x => ['hero-' + x.id, x.name]) : s.blocks && s.blocks.some(b => b.villains) ? D.villains.filter(v => v.org === s.blocks.find(b => b.villains).villains).map(x => ['villain-' + x.id, x.name]) : [];
    const links = [];
    const navLink = (id, text, cls) => { const a = h('a', { href: `#/players?s=${id}`, 'data-s': id, class: cls }, text); links.push(a); return a; };
    const navItem = (s) => { const sb = subsOf(s); return h('li', {}, navLink(s.id, s.title), sb.length ? h('ul', { class: 'pg-sub-nav' }, ...sb.map(([i, t]) => h('li', {}, navLink(i, t)))) : null); };
    const nav = h('details', { class: 'pg-nav' }, h('summary', {}, 'Contents'),
      h('nav', { 'aria-label': 'Players guide contents' }, ...groups.map(g => h('div', { class: 'pg-ng' }, h('h4', {}, g.name), h('ul', {}, ...g.items.map(navItem))))));

    let moved = false; ['wheel', 'touchmove', 'keydown'].forEach(ev => window.addEventListener(ev, () => { moved = true; }, { passive: true }));
    const go = (id) => {
      const el = document.getElementById(sec(id)); if (!el) return;
      moved = false;
      el.scrollIntoView({ block: 'start' });
      /* images above the target may still be loading and push it down, so re-align a couple of times */
      [400, 1200].forEach(ms => setTimeout(() => { if (!moved && document.getElementById(sec(id))) el.scrollIntoView({ block: 'start' }); }, ms));
      history.replaceState(null, '', `#/players?s=${id}`);
      if (window.matchMedia('(max-width: 900px)').matches) nav.open = false;
    };
    nav.addEventListener('click', (e) => { const a = e.target.closest('a[data-s]'); if (a) { e.preventDefault(); go(a.dataset.s); } });
    nav.open = !window.matchMedia('(max-width: 900px)').matches;

    const main = h('div', { class: 'pg-main' },
      ...D.sections.map(s => h('section', { class: 'panel pg-sec', id: sec(s.id) }, h('h2', {}, s.title), ...s.blocks.map(block))),
      h('section', { class: 'panel pg-sec', id: sec('notes') }, h('h2', {}, 'What changed and what checks out'),
        h('p', {}, 'This page is a lightly modified version of the original guide. The original PDF is kept as published and can be downloaded above.'),
        h('h3', {}, 'What was changed'), h('ul', {}, ...D.changes.map(t => h('li', {}, t))),
        h('h3', {}, 'What checks out'), h('ul', {}, ...D.checks.map(t => h('li', {}, t))),
        h('h3', {}, 'Things to know before you rely on it'), h('ul', {}, ...D.cautions.map(t => h('li', {}, t)))),
      h('div', { class: 'panel' }, h('p', { style: 'margin:0', html: 'Shared as a free community document. Fortune and Glory, its artwork and its characters belong to Flying Frog Productions. For the official rules, see the Revised Edition rulebook; the <a href="#/setup">Setup guide</a>, <a href="#/reference">Quick reference</a> and <a href="#/faq">FAQ</a> follow it.' })));

    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Players guide')),
      h('section', { class: 'panel pg-head' },
        h('a', { href: D.file, target: '_blank', rel: 'noopener', class: 'pg-cover' }, h('img', { src: D.cover, alt: 'First page of the original PDF' })),
        h('div', {},
          h('h2', { style: 'margin-top:0' }, 'Players guide and illustrated example of play'),
          h('p', {}, 'A community guide to the game, the twelve Heroes and the three Vile Organizations, followed by a full cooperative turn played out with the dice rolls and odds shown. It works well next to the rulebook.'),
          h('p', { html: `<strong>Author unknown.</strong> The original file carries no credit, and its properties show only a computer user name and a December 2015 date. If you wrote it, or know who did, email <a href="mailto:${CONTACT}">${CONTACT}</a> and it will be credited or removed, whichever you prefer.` }),
          h('p', { html: `<strong>This is a slightly modified version.</strong> Names, typos and a few details are corrected (<a href="#/players?s=notes" data-s="notes">see what changed</a>). The original PDF is unchanged.` }),
          h('div', { class: 'row' }, h('a', { class: 'btn alt', href: D.file, download: 'Fortune_and_Glory_Players_Guide_original.pdf' }, 'Download the original PDF'), h('a', { class: 'btn alt', href: D.file, target: '_blank', rel: 'noopener' }, 'Open it'), h('span', { class: 'small muted' }, `${D.pages} pages, ${D.size}`)))),
      h('div', { class: 'pg-wrap' }, nav, main));
    view.querySelector('.pg-head a[data-s]').addEventListener('click', (e) => { e.preventDefault(); go('notes'); });

    /* highlight the section being read */
    const byId = new Map(links.map(a => [a.dataset.s, a]));
    const targets = links.map(a => document.getElementById(sec(a.dataset.s))).filter(Boolean);
    let tick = false;
    const spy = () => {
      tick = false; if (!view.contains(nav)) { window.removeEventListener('scroll', onScroll); return; }
      let cur = null; for (const el of targets) { if (el.getBoundingClientRect().top <= 150) cur = el; else break; }
      links.forEach(a => a.classList.toggle('on', !!cur && a === byId.get(cur.id.slice(3))));
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(spy); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    const s = params && params.get('s'); if (s) requestAnimationFrame(() => go(s));
  };

  /* FAQ */
  V.faq = (params) => {
    tab('faq');
    const q = h('input', { type: 'search', placeholder: 'Search questions, e.g. exert, temple, print', 'aria-label': 'Search the FAQ' });
    const list = h('div'); const count = h('p', { class: 'small muted' });
    const nav = h('nav', { class: 'guide-nav' }, ...FG.FAQ.map(g => h('a', { class: 'btn alt small', href: '#/faq', onclick: (e) => { e.preventDefault(); const el = document.getElementById('faq-' + g.id); if (el) el.scrollIntoView({ behavior: 'smooth' }); } }, g.title)));
    const draw = () => {
      const term = q.value.trim().toLowerCase(); list.innerHTML = ''; let n = 0;
      FG.FAQ.forEach(g => {
        const items = g.items.filter(it => !term || (it.q + ' ' + it.a).toLowerCase().includes(term)); if (!items.length) return; n += items.length;
        list.appendChild(h('section', { class: 'panel faq-group', id: 'faq-' + g.id }, h('h2', {}, g.title),
          ...items.map(it => { const d = h('details', { class: 'faq' }, h('summary', {}, it.q), h('div', { class: 'faq-a', html: `<p>${B.md(it.a).replace(/\n/g, '<br>')}</p>` })); if (term) d.open = true; return d; })));
      });
      count.textContent = term ? `${n} answer${n === 1 ? '' : 's'} found` : '';
      if (!n) list.appendChild(h('div', { class: 'empty', html: `${svgIcon('treasure-map')}<p>Nothing found. Try another word, or email <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>` }));
    };
    q.oninput = draw;
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Frequently asked questions')),
      h('p', {}, 'Rules questions that come up at the table, and how to get the most out of the workshop. Rules answers are summaries: when a card or the rulebook says otherwise, they win.'),
      h('div', { class: 'toolbar' }, q), nav, count, list,
      h('div', { class: 'panel' }, h('p', { style: 'margin:0' }, 'More rules at a glance on the ', h('a', { href: '#/reference' }, 'Quick reference'), ' sheets. Card design help in the ', h('a', { href: '#/guide' }, 'Design guide'), '.')));
    if (params.get('q')) { q.value = params.get('q'); }
    draw();
  };

  V.tips = (params) => {
    tab('tips');
    const MODE = { any: 'Any game', competitive: 'Competitive', coop: 'Co-op and solo' };
    const GOAL = { story: 'Story', faster: 'Faster', easier: 'Easier', harder: 'Harder' };
    const byId = {}; FG.TIPS.forEach(g => g.items.forEach(it => { byId[it.id] = it; }));
    const mode = h('select', { 'aria-label': 'Game type' }, h('option', { value: '' }, 'All games'), h('option', { value: 'competitive' }, 'Competitive'), h('option', { value: 'coop' }, 'Co-op and solo'));
    const goal = h('select', { 'aria-label': 'Goal' }, h('option', { value: '' }, 'Any goal'), ...Object.entries(GOAL).map(([k, v]) => h('option', { value: k }, k === 'story' ? 'More story' : v + ' games')));
    const list = h('div'); const count = h('p', { class: 'small muted' });
    const jump = (id) => { const el = document.getElementById(id); if (!el) return; if (el.tagName === 'DETAILS') el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const nav = h('nav', { class: 'guide-nav' }, ...FG.TIPS.map(g => h('a', { class: 'btn alt small', href: '#/tips', onclick: (e) => { e.preventDefault(); jump('tips-' + g.id); } }, g.title)),
      h('a', { class: 'btn alt small', href: '#/tips', onclick: (e) => { e.preventDefault(); jump('tips-presets'); } }, 'Ready-made sets'),
      h('a', { class: 'btn alt small', href: '#/tips', onclick: (e) => { e.preventDefault(); jump('tips-myths'); } }, 'Already in the rules'));
    const badges = (it) => h('span', { class: 'tip-tags' }, h('span', { class: 'tag src-' + it.source.toLowerCase() }, it.source === 'Official' ? 'Official option' : it.source === 'Workshop' ? 'Table tip' : 'House rule'),
      ...it.modes.map(m => h('span', { class: 'tag' }, MODE[m])), ...it.goals.map(g => h('span', { class: 'tag goal' }, GOAL[g])));
    const item = (it) => h('details', { class: 'faq tip', id: 'tip-' + it.id }, h('summary', {}, h('span', { class: 'tip-title' }, it.title), badges(it)),
      h('div', { class: 'faq-a' },
        h('p', { class: 'tip-why', html: `<strong>Why:</strong> ${B.md(it.why)}` }),
        h('div', { class: 'tip-rule', html: it.rule.split('\n\n').map(p => `<p>${B.md(p)}</p>`).join('') }),
        it.watch ? h('p', { class: 'tip-watch', html: `<strong>Watch out:</strong> ${B.md(it.watch)}` }) : null));
    const draw = () => {
      list.innerHTML = ''; let n = 0;
      FG.TIPS.forEach(g => {
        const items = g.items.filter(it => (!mode.value || it.modes.includes(mode.value) || it.modes.includes('any')) && (!goal.value || it.goals.includes(goal.value)));
        if (!items.length) return; n += items.length;
        list.appendChild(h('section', { class: 'panel faq-group', id: 'tips-' + g.id }, h('h2', {}, g.title), h('p', { class: 'muted', style: 'margin-top:0' }, g.blurb), ...items.map(item)));
      });
      count.textContent = mode.value || goal.value ? `${n} tip${n === 1 ? '' : 's'} shown` : '';
    };
    mode.onchange = draw; goal.onchange = draw;
    const presets = h('section', { class: 'panel faq-group', id: 'tips-presets' }, h('h2', {}, 'Ready-made sets'),
      h('p', { class: 'muted', style: 'margin-top:0' }, 'Not sure where to start? Pick a set, agree on it before setup, and change one thing at a time after that.'),
      h('div', { class: 'preset-grid' }, ...FG.TIPS_PRESETS.map(pr => h('div', { class: 'preset' }, h('h3', {}, pr.title), h('p', { class: 'small muted' }, pr.who),
        h('ul', {}, ...pr.ids.map(id => h('li', {}, h('a', { href: '#/tips', onclick: (e) => { e.preventDefault(); mode.value = ''; goal.value = ''; draw(); jump('tip-' + id); } }, byId[id] ? byId[id].title : id))))))));
    const myths = h('section', { class: 'panel faq-group', id: 'tips-myths' }, h('h2', {}, 'Already in the rules'),
      h('p', { class: 'muted', style: 'margin-top:0' }, 'Popular house rules that fix something the Revised Edition or an official expansion already handles.'),
      ...FG.TIPS_MYTHS.map(m => h('details', { class: 'faq' }, h('summary', {}, m.q), h('div', { class: 'faq-a', html: `<p>${B.md(m.a)}</p>` }))));
    const printBtn = h('button', { class: 'btn alt small', type: 'button', onclick: () => { document.querySelectorAll('details.tip, #tips-myths details').forEach(d => { d.open = true; }); window.print(); } }, 'Print this page');
    view.append(h('div', { class: 'crumbs' }, h('h1', {}, 'Table tips and house rules')),
      h('p', {}, 'Ways to make Fortune and Glory faster, friendlier, tougher or more like a movie. Table tips change nothing in the rules. House rules do, so agree on them before setup. Everything here was checked against the Revised Edition rulebook, and the rulebook\'s own optional rules are marked.'),
      h('div', { class: 'toolbar' }, mode, goal, printBtn), nav, count, list, presets, myths,
      h('div', { class: 'panel' }, h('p', { style: 'margin:0', html: `Have a house rule your group swears by? Email <a href="mailto:${CONTACT}">${CONTACT}</a> and it may end up here.` })));
    draw();
    if (params.get('t')) setTimeout(() => jump('tip-' + params.get('t')), 50);
  };

  V.about = () => {
    tab('about');
    view.append(h('div', { class: 'panel parch reader' },
      h('h1', {}, 'About'),
      h('p', {}, 'A free fan project for players of Fortune and Glory: The Cliffhanger Game. The game has a generous fan community that has made new dangers, villains, heroes and whole expansions for years. This workshop makes that easier: design cards and adventures in your browser, print them at home, and share them.'),
      h('figure', { class: 'about-art' }, h('img', { src: 'docs/game-contents.jpg', loading: 'lazy', alt: 'Everything in the Revised Edition box, laid out on a table' }), h('figcaption', {}, 'What is in the Revised Edition box. Photo \u00a9 Flying Frog Productions.')),
      h('h2', {}, 'Credits'),
      h('p', {}, 'Fortune and Glory: The Cliffhanger Game was designed by Jason C. Hill and published by Flying Frog Productions. This site is not affiliated with or endorsed by Flying Frog Productions. Card frames, backs and symbols come from the official cards and the fan community templates, used for non-commercial fan content in the same way fans have shared new cards for years. They remain the property of Flying Frog Productions, and will be removed on request.'),
      h('p', { html: 'Get the game and its expansions from the <a href="https://flyingfrogproductions.mybigcommerce.com/fortune-and-glory/" target="_blank" rel="noopener">official Flying Frog Productions store</a>.' }),
      h('p', { html: 'Icons from <a href="https://game-icons.net">game-icons.net</a> by Lorc, Delapouite and contributors, under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Fonts: Alfa Slab One, Bangers, Cinzel, Crimson Pro, Goudy Bookletter 1911, IM Fell English, Oswald, Rye, Sorts Mill Goudy and Source Sans 3, under the SIL Open Font License. PDFs are made with jsPDF.' }),
      h('p', {}, 'Fan-made entries belong to their designers and are credited on each page.'),
      h('p', { html: 'The <a href="#/players">Players guide</a> is a community document by an unknown author, shared here as a slightly corrected web version, with the original PDF available to download.' }),
      h('h2', {}, 'Contact'),
      h('p', { html: `Made by <a href="https://boardgamegeek.com/profile/slyfoxbgg">Ivan</a>. Questions, ideas, bugs and submissions: <a href="mailto:${CONTACT}">${CONTACT}</a>.` }),
      h('p', { html: 'More tools for skirmish and adventure games at <a href="https://skirmishgames.app">skirmishgames.app</a>.' }),
      h('p', {}, 'This workshop is free. If it saved you time at the table, you can help cover the domain and the hours behind it.'),
      h('p', { style: 'margin:10px 0 0' }, h('a', { class: 'btn small', href: 'https://buymeacoffee.com/skirmishgames', target: '_blank', rel: 'noopener' }, 'Buy me a coffee'))));
  };

  /* ---------- router ---------- */
  const route = async () => {
    routeNo++;
    const raw = location.hash.replace(/^#\/?/, ''); const [path, qs] = raw.split('?'); const params = new URLSearchParams(qs || '');
    const parts = path.split('/').filter(Boolean);
    view.innerHTML = ''; window.scrollTo(0, 0);
    try {
      if (!parts.length) V.home();
      else if (parts[0] === 'cards' && parts[1] === 'new') V.newCard({ adv: params.get('adv'), set: params.get('set'), author: params.get('author') });
      else if (parts[0] === 'cards') V.cards();
      else if (parts[0] === 'card') await V.card(parts[1], params);
      else if (parts[0] === 'adventures' && parts[1] === 'new') await V.newAdventure();
      else if (parts[0] === 'adventures') V.adventures();
      else if (parts[0] === 'adventure') await V.adventure(parts[1]);
      else if (parts[0] === 'read') V.read(parts[1]);
      else if (parts[0] === 'community' && parts[1]) await V.communityItem(parts[1]);
      else if (parts[0] === 'community') await V.community();
      else if (parts[0] === 'submit') await V.submit(params);
      else if (parts[0] === 'guide') await V.guide();
      else if (parts[0] === 'reference') await V.reference(params);
      else if (parts[0] === 'setup') V.setup(params);
      else if (parts[0] === 'players') V.players(params);
      else if (parts[0] === 'faq') V.faq(params);
      else if (parts[0] === 'tips') V.tips(params);
      else if (parts[0] === 'about') V.about();
      else V.home();
    } catch (e) { console.error(e); view.appendChild(h('p', {}, 'Something went wrong: ' + e.message)); }
    view.focus({ preventScroll: true });
  };
  window.addEventListener('hashchange', route);

  (async () => {
    try {
      await A.load();
      const p = await S.setting('paper'); if (p) A.paper = p;
      A.lastEdit = await S.setting('lastEdit'); A.lastBackup = await S.setting('lastBackup');
      const bk = await S.setting('backs'); if (bk) { R.customBacks = bk; await Promise.all(Object.values(bk).map(R.loadImage)); }
      if (!(await S.setting('seeded')) && !A.cards.length && !A.adventures.length) {
        try {
          const r = await fetch('community/the-crowe-expedition/package.json', { cache: 'no-cache' });
          if (r.ok) { await S.importData(await r.json()); await S.setting('seeded', true); await A.load(); }
        } catch (e) { console.warn('Sample adventure not loaded; it will be tried again next visit.', e); }
      }
    } catch (e) { console.error(e); toast('Browser storage is not available, so work will not be saved.'); }
    await R.fontsReady(); thumbs.clear();
    route();
    document.title = document.title; window.FG_READY = true;
  })();
})();
