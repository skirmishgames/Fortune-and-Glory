#!/usr/bin/env node
/*
  Publishes a fan submission to the Fan-made section.

  node tools/add-submission.js <submission.fang.json> [options]
    --summary "text"     one-line summary for the list (defaults to the adventure tagline)
    --credit "name"      override the credited name
    --playtested         mark as playtested
    --example            mark as a workshop example
    --id slug            choose the folder name
    --dry                check only, write nothing
    --designer-url URL   link on the designer's name (e.g. their BGG profile)
    --support-url URL    "Buy <name> some coffee" link (e.g. Buy Me a Coffee)
    --source-url URL     where the original release lives (e.g. the BGG file page)
    --art-credit "text"  who the pictures come from

  node tools/add-submission.js --feedback <id> [--version 1.1]
      record one playtest report; at 3 reports the entry becomes Playtested
  node tools/add-submission.js --remove <id>
  node tools/add-submission.js --list

  Pictures embedded in the file are written next to it as separate files so the list page stays light.
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const COM = path.join(ROOT, 'community');
const INDEX = path.join(COM, 'index.json');
const TYPES = ['danger', 'artifact', 'adventure', 'event', 'villainEvent', 'city', 'enemy', 'villain', 'gear', 'ally', 'common', 'mission', 'location', 'hero'];
const MAX_IMG = 4 * 1024 * 1024;

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
const loadIndex = () => (fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : { entries: [] });
const saveIndex = (ix) => { ix.updated = new Date().toISOString().slice(0, 10); fs.writeFileSync(INDEX, JSON.stringify(ix, null, 2) + '\n'); };
const slug = (s) => String(s || 'untitled').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'untitled';
const fail = (m) => { console.error('Error: ' + m); process.exit(1); };

if (opt('--list')) { loadIndex().entries.forEach(e => console.log(`${e.id}  ${e.kind}  "${e.title}" by ${e.author}${e.playtested ? '  [playtested]' : ''}`)); process.exit(0); }
if (opt('--feedback')) {
  const id = opt('--feedback'); const ix = loadIndex(); const e = ix.entries.find(x => x.id === id); if (!e) fail('No entry ' + id);
  const pf = path.join(COM, e.file); const pk = JSON.parse(fs.readFileSync(pf, 'utf8'));
  e.feedback = (e.feedback || 0) + 1; if (typeof opt('--version') === 'string') e.version = opt('--version');
  if (e.feedback >= 3) e.playtested = true;
  if (pk.adventure) { pk.adventure.playtest = Object.assign({ focus: [] }, pk.adventure.playtest || {}, { feedback: e.feedback, status: e.playtested ? 'playtested' : 'needs' }); if (e.version) pk.adventure.version = e.version; fs.writeFileSync(pf, JSON.stringify(pk)); }
  e.updated = new Date().toISOString().slice(0, 10); saveIndex(ix);
  console.log(`${e.title}: ${e.feedback} report(s)${e.playtested ? ', now Playtested' : ', needs ' + (3 - e.feedback) + ' more'}${e.version ? ', version ' + e.version : ''}.`); process.exit(0);
}
if (opt('--remove')) {
  const id = opt('--remove'); const ix = loadIndex(); const n = ix.entries.length; ix.entries = ix.entries.filter(e => e.id !== id);
  if (ix.entries.length === n) fail('No entry ' + id); saveIndex(ix);
  console.log(`Removed ${id} from the list. Delete the folder community/${id} as well.`); process.exit(0);
}

const file = args.find(a => !a.startsWith('--') && a.endsWith('.json')) || args[0];
if (!file || !fs.existsSync(file)) fail('Give the path to a .fang.json submission file.');
let o; try { o = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { fail('Not valid JSON: ' + e.message); }
if (o.format !== 'fang-workshop') fail('Not a Fortune and Glory workshop file.');

const warnings = [];
/* Strip control characters and anything that looks like markup from every string. */
const clean = (v) => {
  if (typeof v === 'string') return /^data:image\//.test(v) ? v : v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/<\/?[a-z][^>]*>/gi, '').slice(0, 5000);
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === 'object') { const out = {}; for (const [k, x] of Object.entries(v)) if (!k.startsWith('_')) out[k] = clean(x); return out; }
  return v;
};
const cards = (o.cards || []).filter(c => c && TYPES.includes(c.type)).map(clean);
if ((o.cards || []).length !== cards.length) warnings.push(`${(o.cards || []).length - cards.length} card(s) had an unknown type and were dropped.`);
const adventure = o.adventure ? clean(o.adventure) : null;
if (!adventure && !cards.length) fail('The file has no adventure and no cards.');
const sub = o.submission || {};
const title = (adventure && adventure.title) || o.title || 'Card set';
const author = opt('--credit') || sub.credit || (adventure && adventure.author) || o.author || 'Unknown';

const ix = loadIndex();
let id = typeof opt('--id') === 'string' ? opt('--id') : slug(title);
const existing = ix.entries.find(e => e.id === id);
if (existing && !opt('--id')) console.log(`Note: ${id} already exists and will be replaced (update of an earlier submission).`);
const dir = path.join(COM, id);

/* Move embedded pictures into files. */
let imgN = 0; const files = [];
const extract = (art, name) => {
  if (!art || !art.src || !/^data:image\//.test(art.src)) return;
  const m = art.src.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/); if (!m) { warnings.push('Skipped an unreadable picture.'); art.src = null; return; }
  const buf = Buffer.from(m[2], 'base64'); if (buf.length > MAX_IMG) warnings.push(`Picture ${name} is ${(buf.length / 1048576).toFixed(1)} MB; consider shrinking it.`);
  const fn = `${name || 'img-' + (++imgN)}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`; files.push([fn, buf]); art.src = fn;
};
cards.forEach((c, i) => {
  extract(c.art, `card-${i + 1}`); if (c.back) extract(c.back.art, `card-${i + 1}-back`);
  if (c.emblemImg && /^data:image\//.test(c.emblemImg)) { const a = { src: c.emblemImg }; extract(a, `card-${i + 1}-emblem`); c.emblemImg = a.src; }
  c.author = c.author || author;
});
let cover = null;
if (adventure) {
  if (adventure.cover) { extract(adventure.cover, 'cover'); cover = adventure.cover.src ? `${id}/${adventure.cover.src}` : null; }
  const ids = new Set(cards.map(c => c.id)); adventure.cardIds = (adventure.cardIds || []).filter(x => ids.has(x));
  adventure.author = adventure.author || author;
}

const pack = { format: 'fang-workshop', version: 1, kind: adventure ? 'adventure' : 'cards', title, author, adventure, cards };
const entry = {
  id, title, author, kind: pack.kind,
  summary: typeof opt('--summary') === 'string' ? opt('--summary') : (adventure && adventure.tagline) || o.summary || '',
  cards: cards.length, added: (existing && existing.added) || new Date().toISOString().slice(0, 10), updated: new Date().toISOString().slice(0, 10),
  playtested: !!opt('--playtested') || !!(adventure && adventure.playtest && adventure.playtest.status === 'playtested'),
  feedback: (existing && existing.feedback) || (adventure && adventure.playtest && adventure.playtest.feedback) || 0,
  version: (adventure && adventure.version) || (existing && existing.version) || '1.0',
  focus: (adventure && adventure.playtest && adventure.playtest.focus || []).filter(Boolean),
  example: !!opt('--example') || undefined,
  artCredit: (typeof opt('--art-credit') === 'string' ? opt('--art-credit') : sub.artCredit) || (existing && existing.artCredit) || undefined,
  designerUrl: (typeof opt('--designer-url') === 'string' ? opt('--designer-url') : '') || (existing && existing.designerUrl) || undefined,
  supportUrl: (typeof opt('--support-url') === 'string' ? opt('--support-url') : '') || (existing && existing.supportUrl) || undefined,
  sourceUrl: (typeof opt('--source-url') === 'string' ? opt('--source-url') : '') || (existing && existing.sourceUrl) || undefined, icon: adventure ? adventure.coverIcon : undefined, cover: cover || undefined,
  file: `${id}/package.json`
};

console.log(`\n${pack.kind === 'adventure' ? 'Adventure' : 'Card set'}: "${title}" by ${author}`);
console.log(`Cards: ${cards.length} (${TYPES.map(t => [t, cards.filter(c => c.type === t).length]).filter(x => x[1]).map(x => x.join(' ')).join(', ') || 'none'})`);
console.log(`Pictures: ${files.length}`);
if (sub.playtested) console.log(`Submitter says playtested: ${sub.playtested}`);
if (sub.artCredit) console.log(`Art: ${sub.artCredit}`); else warnings.push('No art source given. Ask the designer before publishing if the cards have pictures.');
if (sub.notes) console.log(`Notes: ${sub.notes}`);
if (!sub.agreed) warnings.push('The file was not made with the Submit form, so the publishing agreement was not ticked. Confirm by email.');
warnings.forEach(w => console.log('Warning: ' + w));

if (opt('--dry')) { console.log('\nDry run, nothing written.'); process.exit(0); }
fs.mkdirSync(dir, { recursive: true });
files.forEach(([fn, buf]) => fs.writeFileSync(path.join(dir, fn), buf));
fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pack));
ix.entries = ix.entries.filter(e => e.id !== id); ix.entries.unshift(JSON.parse(JSON.stringify(entry)));
saveIndex(ix);
console.log(`\nPublished to community/${id}/. Commit and push to put it live.`);
