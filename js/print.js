/* PDF output: card sheets with shared-edge crop marks, optional duplex backs, and adventure booklets. */
(function () {
  const P = FG.print = {};
  const PAPER = () => FG.B.PAPER;
  const jsPDFCtor = () => (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;

  /* How many cards of a size fit on a page, centred. Hero sheets go one per landscape page. */
  const grid = (size, paper) => {
    const pp = PAPER()[paper]; const s = FG.SIZES[size]; const margin = /^org/.test(size) ? 3 : 9;
    let pw = pp.w, ph = pp.h, orient = 'portrait';
    if (size === 'hero') { pw = pp.h; ph = pp.w; orient = 'landscape'; }
    const cols = Math.max(1, Math.floor((pw - 2 * margin) / s.w)), rows = Math.max(1, Math.floor((ph - 2 * margin) / s.h));
    return { cols, rows, per: cols * rows, pw, ph, orient, ox: (pw - cols * s.w) / 2, oy: (ph - rows * s.h) / 2, w: s.w, h: s.h };
  };

  const cropMarks = (doc, g, n) => {
    const rows = Math.ceil(n / g.cols), cols = Math.min(g.cols, n);
    doc.setDrawColor(0); doc.setLineWidth(0.15); const len = 5, gap = 1.2;
    for (let c = 0; c <= cols; c++) { const x = g.ox + c * g.w; doc.line(x, g.oy - gap - len, x, g.oy - gap); doc.line(x, g.oy + rows * g.h + gap, x, g.oy + rows * g.h + gap + len); }
    for (let r = 0; r <= rows; r++) { const y = g.oy + r * g.h; doc.line(g.ox - gap - len, y, g.ox - gap, y); doc.line(g.ox + cols * g.w + gap, y, g.ox + cols * g.w + gap + len, y); }
  };

  const tick = () => new Promise(r => setTimeout(r, 0));

  /* items: [{card, side}] already expanded by copies. */
  P.cards = async (cards, opt = {}) => {
    const paper = opt.paper || 'letter', dpi = opt.dpi || 300, backs = opt.backs !== false; const progress = opt.progress || (() => {});
    await FG.R.fontsReady(); for (const c of cards) await FG.R.loadCard(c);
    const Doc = jsPDFCtor(); if (!Doc) throw new Error('PDF library failed to load.');
    let doc = null; let done = 0; const total = cards.reduce((a, c) => a + Math.max(0, c.copies == null ? 1 : +c.copies) * (backs && c.type !== 'hero' && c.type !== 'standee' ? 2 : 1), 0);
    const bySize = {};
    cards.forEach(c => { const n = c.copies == null ? 1 : +c.copies; const sz = FG.TYPES[c.type].size; for (let i = 0; i < n; i++) (bySize[sz] = bySize[sz] || []).push(c); });
    const canvas = document.createElement('canvas');
    const addPage = (g) => { if (!doc) doc = new Doc({ orientation: g.orient, unit: 'mm', format: [g.pw, g.ph].sort((a, b) => g.orient === 'landscape' ? b - a : a - b) }); else doc.addPage([g.pw, g.ph].sort((a, b) => g.orient === 'landscape' ? b - a : a - b), g.orient); };
    for (const size of ['poker', 'wide', 'org', 'orgWide', 'hero', 'token', 'standee']) {
      const list = bySize[size]; if (!list) continue; const g = grid(size, paper);
      for (let p = 0; p < list.length; p += g.per) {
        const page = list.slice(p, p + g.per);
        for (const pass of backs && size !== 'hero' && size !== 'standee' ? ['front', 'back'] : ['front']) {
          addPage(g);
          for (let i = 0; i < page.length; i++) {
            const c = page[i]; let col = i % g.cols; const row = Math.floor(i / g.cols);
            if (pass === 'back') col = g.cols - 1 - col; // mirrored for long-edge duplex
            const side = pass === 'front' ? 'front' : (FG.TYPES[c.type].twoSided ? 'back' : 'deckback');
            FG.R.canvas(c, side, dpi, canvas);
            doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', g.ox + col * g.w, g.oy + row * g.h, g.w, g.h, undefined, 'FAST');
            done++; progress(done / total); await tick();
          }
          if (opt.crop !== false) cropMarks(doc, pass === 'back' ? Object.assign({}, g) : g, pass === 'back' ? g.cols * Math.ceil(page.length / g.cols) : page.length);
          doc.setFontSize(6); doc.setTextColor(110);
          doc.text(`Fortune and Glory fan workshop - ${pass === 'front' ? 'fronts' : 'backs (print on the reverse, flip on the long edge)'} - print at 100% (actual size)`, g.pw / 2, g.ph - 3, { align: 'center' });
        }
      }
    }
    if (!doc) throw new Error('Nothing to print. Set copies to 1 or more.');
    return doc;
  };

  P.booklet = async (adv, cards, opt = {}) => {
    const paper = opt.paper || 'letter'; const pp = PAPER()[paper];
    const pages = await FG.B.pages(adv, cards, paper, opt.dpi || 170);
    const Doc = jsPDFCtor(); const doc = new Doc({ unit: 'mm', format: [pp.w, pp.h] });
    pages.forEach((c, i) => { if (i) doc.addPage([pp.w, pp.h], 'portrait'); doc.addImage(c.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pp.w, pp.h, undefined, 'FAST'); });
    return doc;
  };

  P.save = (doc, name) => doc.save(name);
})();
