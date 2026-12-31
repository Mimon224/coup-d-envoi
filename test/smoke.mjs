// Contrôle : fait tourner l'appli (sans navigateur) sur les vraies données et affiche un résumé.
import { readFileSync } from 'node:fs';
const html = readFileSync('site/index.html', 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const data = JSON.parse(readFileSync(process.argv[2] || 'site/data/data.json', 'utf8'));
console.log('événements :', data.events.length, '| classements :', Object.entries(data.standings).map(([c, s]) => `${c}(${s.groups.map(g => g.name + ':' + g.rows.length).join(',')})`).join(' '));
for (const c of ['l1', 'nba', 'nfl']) { const e = data.events.find(x => x.c === c); if (e) console.log('exemple', c, JSON.stringify(e).slice(0, 300)); }
for (const c of ['l1', 'nfl', 'nhl']) { const r = data.standings[c]?.groups?.[0]?.rows?.[0]; if (r) console.log('1re ligne', c, JSON.stringify(r).slice(0, 200)); }
const els = {}, errs = [];
const mk = () => ({ innerHTML: '', textContent: '', classList: { add() {}, remove() {}, toggle() { return true }, contains() { return false } }, style: { setProperty() {} }, setAttribute() {}, removeAttribute() {}, focus() {} });
let hc, clk;
globalThis.document = { getElementById: id => els[id] || (els[id] = mk()), querySelectorAll: () => [], addEventListener: (n, f) => { if (n === 'click') clk = f } };
globalThis.location = { hash: '' }; globalThis.addEventListener = (n, f) => { hc = f }; globalThis.setInterval = () => 0; globalThis.scrollTo = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.fetch = async () => ({ ok: true, json: async () => data });
try { eval(code); } catch (e) { errs.push('init: ' + e.message); }
await new Promise(r => setTimeout(r, 50));
for (const v of ['maintenant', 'agenda', 'semaine', 'saisons', 'classements', 'moi']) {
  try { location.hash = '#' + v; hc(); const t = els.view.innerHTML; console.log(v.padEnd(12), t.length, 'car.,', (t.match(/data-id=/g) || []).length, 'matchs affichés'); } catch (e) { errs.push(v + ': ' + e.message); }
}
try { location.hash = '#semaine'; hc(); const ids = [...els.view.innerHTML.matchAll(/data-id="(\d+)"/g)].map(x => x[1]).slice(0, 60); for (const id of ids) clk({ target: { closest: () => ({ dataset: { id } }) } }); console.log('fiches ouvertes :', ids.length); } catch (e) { errs.push('fiche: ' + e.message); }
try { for (const t of ['l1', 'pl', 'ldc', 'afc', 'nfc', 'f1', 'f1-t', 'bia-h', 'pdcw', 'euro']) clk({ target: { closest: () => ({ dataset: { rk: t } }) } }); location.hash = '#classements'; hc(); console.log('classements ok'); } catch (e) { errs.push('classements: ' + e.message); }
try { if (data.tennis) { clk({ target: { closest: () => ({ dataset: { rk: 'td-1-h' } }) } }); location.hash = '#classements'; hc(); const h = els.view.innerHTML; console.log('tableau tennis :', (h.match(/class="mt/g) || []).length, 'matchs,', /Sinner/.test(h) ? 'Sinner ok' : 'Sinner absent'); clk({ target: { closest: () => ({ dataset: { rk: 'atp' } }) } }); hc(); if (!/Alcaraz/.test(els.view.innerHTML)) errs.push('classement ATP vide'); } } catch (e) { errs.push('tennis: ' + e.message); }
try { if (data.darts) { clk({ target: { closest: () => ({ dataset: { rk: 'pdcw' } }) } }); location.hash = '#classements'; hc(); const h = els.view.innerHTML; console.log('tableau fléchettes :', (h.match(/class="mt/g) || []).length, 'matchs affichés'); if (!/class="mt/.test(h) && !/no spoil/.test(h)) errs.push('tableau fléchettes vide'); } } catch (e) { errs.push('fléchettes: ' + e.message); }
console.log('source affichée :', els.src?.textContent);
if (errs.length) { console.log('ERREURS :\n' + errs.join('\n')); process.exitCode = 1; } else console.log('Aucune erreur.');
