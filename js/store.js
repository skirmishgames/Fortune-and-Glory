/* Browser storage (IndexedDB) plus JSON backup and package files. */
(function () {
  const S = FG.store = {};
  const DB = 'fang-workshop', VER = 1, STORES = ['cards', 'adventures', 'settings'];
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, VER);
    r.onupgradeneeded = () => STORES.forEach(s => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode); const st = t.objectStore(store); let out;
      Promise.resolve(fn(st, (v) => { out = v; })).catch(rej);
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  };
  S.all = (store) => tx(store, 'readonly', (st, set) => { const r = st.getAll(); r.onsuccess = () => set(r.result || []); });
  S.get = (store, id) => tx(store, 'readonly', (st, set) => { const r = st.get(id); r.onsuccess = () => set(r.result); });
  S.put = (store, obj) => { obj.updated = Date.now(); return tx(store, 'readwrite', (st) => { st.put(obj); }); };
  S.del = (store, id) => tx(store, 'readwrite', (st) => { st.delete(id); });
  S.setting = async (k, v) => {
    if (v === undefined) { const r = await S.get('settings', k); return r ? r.value : undefined; }
    return tx('settings', 'readwrite', (st) => { st.put({ id: k, value: v }); });
  };

  /* Package format shared by backups, submissions and community files */
  S.FORMAT = 'fang-workshop';
  S.pack = (o) => Object.assign({ format: S.FORMAT, version: 1, exported: new Date().toISOString() }, o);

  S.backup = async () => S.pack({ kind: 'backup', cards: await S.all('cards'), adventures: await S.all('adventures'), backs: (await S.setting('backs')) || {} });

  /* Uploaded deck backs travel in backups. Only decks with no back of their own on this device take one. */
  S.restoreBacks = async (o) => {
    const mine = (await S.setting('backs')) || {}; const added = {};
    if (o && o.kind === 'backup' && o.backs) for (const [deck, src] of Object.entries(o.backs)) if (!mine[deck] && FG.DECKS[deck] && /^data:image\//.test(src)) added[deck] = src;
    if (Object.keys(added).length) await S.setting('backs', Object.assign(mine, added));
    return added;
  };

  /* A submission or share package: one adventure plus the cards it uses, or a set of cards. */
  S.packageFor = async ({ adventureId, cardIds, title, author }) => {
    const cards = await S.all('cards'); let adventure = null;
    if (adventureId) adventure = await S.get('adventures', adventureId);
    const ids = new Set(cardIds || (adventure && adventure.cardIds) || []);
    return S.pack({ kind: adventure ? 'adventure' : 'cards', title: title || (adventure && adventure.title) || 'Card set',
      author: author || (adventure && adventure.author) || '', adventure, cards: cards.filter(c => ids.has(c.id)) });
  };

  S.validate = (o) => {
    if (!o || typeof o !== 'object') throw new Error('This file is not a workshop file.');
    if (o.format !== S.FORMAT) throw new Error('This file was not made with the Fortune and Glory workshop.');
    const cards = Array.isArray(o.cards) ? o.cards.filter(c => c && FG.TYPES[c.type]) : [];
    const advs = (o.adventures || []).concat(o.adventure ? [o.adventure] : []).filter(a => a && a.title != null);
    return { cards, adventures: advs };
  };

  /* Import keeps ids so re-importing updates instead of duplicating. With fresh=true, new ids are issued. */
  S.importData = async (o, { fresh = false } = {}) => {
    const { cards, adventures } = S.validate(o);
    const map = {};
    for (const c of cards) { const nc = FG.clone(c); if (fresh) { map[c.id] = nc.id = FG.uid(); } await S.put('cards', nc); }
    for (const a of adventures) {
      const na = FG.clone(a); if (fresh) { na.id = FG.uid(); na.cardIds = (na.cardIds || []).map(id => map[id] || id); }
      await S.put('adventures', na);
    }
    return { cards: cards.length, adventures: adventures.length };
  };

  /* What an import would clash with. A clash is the same id with different content, or (twins) an adventure
     with the same title and designer under another id. */
  const stable = (v) => Array.isArray(v) ? '[' + v.map(stable).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => k !== 'updated' && v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'
    : JSON.stringify(v === undefined ? null : v);
  const same = (x, y) => stable(x) === stable(y);
  const nameKey = (a) => String(a.title || '').trim().toLowerCase() + '|' + String(a.author || '').trim().toLowerCase();

  S.clashes = async (o, { twins = false } = {}) => {
    const { cards, adventures } = S.validate(o);
    const haveC = new Map((await S.all('cards')).map(c => [c.id, c]));
    const haveA = new Map((await S.all('adventures')).map(a => [a.id, a]));
    const changed = (list, have) => list.filter(x => have.has(x.id) && !same(x, have.get(x.id))).length;
    const fresh = cards.filter(c => !haveC.has(c.id)).length + adventures.filter(a => !haveA.has(a.id)).length;
    const twinList = !twins ? [] : [...haveA.values()].filter(x => adventures.some(a => !haveA.has(a.id) && String(a.author || '').trim() && nameKey(a) === nameKey(x)));
    return { cards: changed(cards, haveC), adventures: changed(adventures, haveA), twins: twinList, fresh };
  };

  /* Keep both: identical items are left alone and anything that differs comes in as a copy under a new id. */
  S.importKeepingMine = async (o) => {
    const { cards, adventures } = S.validate(o);
    const haveC = new Map((await S.all('cards')).map(c => [c.id, c]));
    const advs = await S.all('adventures'); const haveA = new Map(advs.map(a => [a.id, a])); const names = new Set(advs.map(nameKey));
    const map = {}; let nc = 0, na = 0;
    for (const c of cards) {
      const mine = haveC.get(c.id); if (mine && same(c, mine)) continue;
      const n = FG.clone(c); if (mine) map[c.id] = n.id = FG.uid();
      await S.put('cards', n); nc++;
    }
    for (const a of adventures) {
      const n = FG.clone(a); if (n.cardIds) n.cardIds = n.cardIds.map(id => map[id] || id);
      const mine = haveA.get(a.id); if (mine && same(n, mine)) continue;
      if (mine) n.id = FG.uid();
      if (mine || names.has(nameKey(n))) n.title += ' (copy)';
      await S.put('adventures', n); na++;
    }
    return { cards: nc, adventures: na };
  };

  /* Removes an adventure and the cards no other adventure uses. Only for "replace my copy". */
  S.removeAdventure = async (id) => {
    const advs = await S.all('adventures'); const gone = advs.find(a => a.id === id); if (!gone) return;
    const used = new Set(advs.filter(a => a.id !== id).flatMap(a => a.cardIds || []));
    for (const c of gone.cardIds || []) if (!used.has(c)) await S.del('cards', c);
    await S.del('adventures', id);
  };

  S.download = (obj, name) => {
    const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  S.slug = (s) => String(s || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'untitled';

  /* Resize an uploaded picture so libraries stay small enough to back up and email. */
  S.readImage = (file, max = 1600) => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const png = /png|gif|webp/.test(file.type) && hasAlpha(c);
        res(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.88));
      };
      im.onerror = () => rej(new Error('Could not read that picture.')); im.src = fr.result;
    };
    fr.onerror = () => rej(fr.error); fr.readAsDataURL(file);
  });
  const hasAlpha = (c) => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < d.length; i += 4 * 97) if (d[i] < 250) return true; return false;
  };
})();
