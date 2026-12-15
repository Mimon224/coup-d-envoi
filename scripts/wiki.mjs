// Résultats lus sur Wikipédia (API gratuite) : biathlon (podiums + classement général)
// et tableau du Championnat du monde de fléchettes.
const API = p => `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(p)}&prop=wikitext&format=json&formatversion=2`;
const MONTHS = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };

export async function wikitext(page) {
  const r = await fetch(API(page), { headers: { 'user-agent': 'coup-d-envoi/1.0 (appli perso)' } });
  if (!r.ok) return '';
  return (await r.json()).parse?.wikitext || '';
}

// [[Lien|Affiché]] ou [[Nom]] -> texte affiché ; {{flagicon|FRA}} -> FRA
const linkText = s => { const m = s.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/); return m ? (m[2] || m[1]).trim() : ''; };
const flagOf = s => { const m = s.match(/\{\{\s*flag ?icon\s*\|\s*([^}|]+)/i); return m ? m[1].trim() : ''; };
const sectionOf = (t, title, level = 2) => {
  const eq = '='.repeat(level), re = new RegExp(`^${eq}\\s*${title}\\s*${eq}\\s*$`, 'm');
  const i = t.search(re); if (i < 0) return '';
  const rest = t.slice(t.indexOf('\n', i) + 1), j = rest.search(new RegExp(`^={2,${level}}[^=]`, 'm'));
  return j < 0 ? rest : rest.slice(0, j);
};
const FMT = { IND: 'ind', SPR: 'spr', PUR: 'pur', MSS: 'mas' };
const ATH = c => /flag ?icon/i.test(c) && /\[\[/.test(c) && !/<small>\(/.test(c);

// ---------- Biathlon ----------
export function parseBiathlon(t) {
  const out = { results: [], standings: {} };
  for (const [sec, g] of [['Men', 'H'], ['Women', 'F']]) {
    const s = sectionOf(t, sec, 2); if (!s) continue;
    const cal = sectionOf(s, 'Calendar', 3);
    for (const row of cal.split(/\n\|-/).slice(1)) {
      const cells = row.split('\n').filter(l => l.startsWith('|')).map(l => l.replace(/^\|\s*/, ''));
      const date = row.match(/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/);
      const disc = cells.find(c => /\b(IND|SPR|PUR|MSS)\b/.test(c));
      if (!date || !disc) continue;
      const pod = cells.filter(ATH).slice(0, 3).map(c => ({ n: linkText(c), nat: flagOf(c) })).filter(p => p.n);
      if (!pod.length) continue;
      const d = `${date[3]}-${String(MONTHS[date[2]]).padStart(2, '0')}-${date[1].padStart(2, '0')}`;
      out.results.push({ g, d, fmt: FMT[disc.match(/\b(IND|SPR|PUR|MSS)\b/)[1]], podium: pod });
    }
    const ov = sectionOf(sectionOf(s, 'Standings', 3), 'Overall', 4);
    const note = (ov.match(/standings after (\d+) of (\d+) events/) || []);
    const rows = [...ov.matchAll(/^\|\s*align=center\|\s*(\d+)\s*\|\|(.+?)\|\|\s*align=center\|\s*(\d+)/gm)]
      .map(m => ({ rank: +m[1], n: linkText(m[2]), nat: flagOf(m[2]), pts: +m[3] })).filter(r => r.n);
    if (rows.length) out.standings[g] = { rows, after: note[1] ? `après ${note[1]} courses sur ${note[2]}` : '' };
  }
  return out;
}

// ---------- Fléchettes : tableau ----------
const RFR = { 'First round': '1er tour', 'Second round': '2e tour', 'Third round': '3e tour', 'Fourth round': '4e tour', 'Quarter-finals': 'Quarts', 'Semi-finals': 'Demies', 'Final': 'Finale' };
export function parseDartsBracket(t) {
  const blocks = [...t.matchAll(/\{\{(?:#invoke:bracket\|)?(?:\d+|[A-Za-z]*)TeamBracket[^\n]*([\s\S]*?)\n\}\}/g)].map(m => [m[0], null, m[1]]);
  const byRound = new Map();
  for (const b of blocks) {
    const body = b[2], p = {};
    for (const m of body.matchAll(/^\|[ \t]*(RD\d+(?:-(?:team|score|seed)\d+)?)[ \t]*=[ \t]*(.*)$/gm)) p[m[1]] = m[2].trim();
    for (let r = 1; p[`RD${r}`] !== undefined; r++) {
      const lab = Object.keys(RFR).find(k => p[`RD${r}`].includes(k)) || '';
      const label = RFR[lab] || `Tour ${r}`;
      const teams = Object.keys(p).filter(k => new RegExp(`^RD${r}-team\\d+$`).test(k)).sort((x, y) => +x.match(/\d+$/)[0] - +y.match(/\d+$/)[0]);
      const list = byRound.get(label) || [];
      for (let i = 0; i + 1 < teams.length; i += 2) {
        const num = k => k.match(/\d+$/)[0], A = teams[i], B = teams[i + 1];
        const nm = k => (p[k].match(/PDCFlag\|([^|}]*)/) || [])[1]?.trim() || '';
        const sc = k => { const v = (p[`RD${r}-score${num(k)}`] || '').replace(/'''/g, '').trim(); return /^\d+$/.test(v) ? +v : null; };
        const sd = k => (p[`RD${r}-seed${num(k)}`] || '').replace(/&nbsp;/g, '').trim();
        list.push({ a: nm(A), b: nm(B), sa: sc(A), sb: sc(B), seedA: sd(A), seedB: sd(B) });
      }
      byRound.set(label, list);
    }
  }
  const order = ['1er tour', '2e tour', '3e tour', '4e tour', 'Quarts', 'Demies', 'Finale'];
  return order.filter(l => byRound.has(l)).map(l => ({ label: l, matches: byRound.get(l) }));
}

// ---------- Cyclo-cross : Coupe du monde UCI (podiums + classement) ----------
export function parseCX(t) {
  const out = { results: [], standings: {} };
  for (const [sec, g] of [['Elite Women', 'F'], ['Elite Men', 'H']]) {
    const s = sectionOf(t, sec, 3); if (!s) continue;
    for (const row of sectionOf(s, 'Race results', 4).split(/\n\|-/).slice(1)) {
      const dm = row.match(/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)/);
      const pod = [...row.matchAll(/\{\{flagathlete\|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]\|([A-Z]{3})\}\}/g)].slice(0, 3).map(m => ({ n: (m[2] || m[1]).trim(), nat: m[3] }));
      if (!dm || !pod.length) continue;
      const mo = MONTHS[dm[2]], y = mo >= 8 ? 2026 : 2027;
      out.results.push({ g, d: `${y}-${String(mo).padStart(2, '0')}-${dm[1].padStart(2, '0')}`, podium: pod });
    }
    const rows = [];
    for (const row of sectionOf(s, 'World Cup Standings', 4).split(/\n\|-/).slice(1)) {
      const rk = row.match(/^\|[^\n]*\|\s*(\d+)\s*$/m), rider = row.split('\n').find(l => /flag ?icon/i.test(l) && /\[\[/.test(l)), tot = row.match(/^!\s*(\d+)/m);
      if (rk && rider && tot) rows.push({ rank: +rk[1], n: linkText(rider), nat: flagOf(rider), pts: +tot[1] });
    }
    if (rows.length) out.standings[g] = { rows, after: `après ${out.results.filter(r => r.g === g).length} manches sur 12` };
  }
  return out;
}

export async function wikiResults() {
  const res = { biathlon: null, darts: null, cx: null };
  try { const t = await wikitext('2026–27_Biathlon_World_Cup'); if (t) res.biathlon = parseBiathlon(t); } catch (e) { console.warn('wiki biathlon :', e.message); }
  try { const t = await wikitext('2027_PDC_World_Darts_Championship'); if (t) res.darts = parseDartsBracket(t); } catch (e) { console.warn('wiki fléchettes :', e.message); }
  try { const t = await wikitext('2026–27_UCI_Cyclo-cross_World_Cup'); if (t) res.cx = parseCX(t); } catch (e) { console.warn('wiki cyclo-cross :', e.message); }
  return res;
}
