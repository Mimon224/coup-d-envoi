// Tennis via ESPN : tournois ATP/WTA (simples), matchs, tableaux et classements mondiaux.
// Une réponse scoreboard contient tout le tableau des tournois en cours ce jour-là :
// on interroge donc un jour sur trois et on dédoublonne par tournoi.
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/tennis/';
const H = { 'user-agent': 'coup-d-envoi (usage perso)', accept: 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
async function get(u) { try { const r = await fetch(u, { headers: H }); return r.ok ? r.json() : null; } catch { return null; } }

// Catégories (noms ESPN, insensibles à la casse). Par défaut : 250.
const FIN = /atp finals|wta finals|next gen|united cup|davis cup|billie jean king|laver cup|hopman/i;
const M1000 = { m: /indian wells|bnp paribas open|miami open|monte.?carlo|madrid|internazionali|italian open|national bank open|canadian open|cincinnati|shanghai|paris masters|rolex paris/i,
  w: /qatar|doha|dubai|indian wells|bnp paribas open|miami open|madrid|internazionali|italian open|national bank open|canadian open|cincinnati|china open|wuhan/i };
const T500 = { m: /rotterdam|abn amro|qatar|doha|rio open|dubai|abierto mexicano|acapulco|barcelona|munich|bmw open|halle|terra wortmann|queen'?s|hamburg|washington|mubadala citi|china open|japan open|kinoshita|swiss indoors|basel|erste bank|vienna/i,
  w: /brisbane|adelaide|abu dhabi|linz|charleston|credit one|stuttgart|porsche|berlin|queen'?s|eastbourne|bad homburg|washington|mubadala citi|san diego|seoul|korea open|toray|pan pacific|tokyo|ningbo|merida|strasbourg/i };
export function catOf(name, major, women) {
  if (major) return 'gc';
  if (FIN.test(name)) return 'tfin';
  const g = women ? 'w' : 'm';
  if (M1000[g].test(name)) return 'm1000';
  if (T500[g].test(name)) return 't500';
  return 't250';
}
const shortName = n => n.replace(/\s+presented by.*$/i, '').replace(/^(Bank of China|Workday|Mutua|Rolex|Western & Southern|BNP Paribas)\s+/i, '').trim();
const FRC = { France: 'France', Italy: 'Italie', Spain: 'Espagne', Germany: 'Allemagne', 'United States': 'États-Unis', USA: 'États-Unis', 'Great Britain': 'Grande-Bretagne', Russia: 'Russie', Belarus: 'Biélorussie', Australia: 'Australie', Canada: 'Canada', Poland: 'Pologne', Czechia: 'Tchéquie', 'Czech Republic': 'Tchéquie', Greece: 'Grèce', Norway: 'Norvège', Denmark: 'Danemark', Kazakhstan: 'Kazakhstan', China: 'Chine', Japan: 'Japon', Switzerland: 'Suisse', Belgium: 'Belgique', Netherlands: 'Pays-Bas', Argentina: 'Argentine', Brazil: 'Brésil', Chile: 'Chili', Serbia: 'Serbie', Croatia: 'Croatie', Ukraine: 'Ukraine', Latvia: 'Lettonie', Tunisia: 'Tunisie', Portugal: 'Portugal', Hungary: 'Hongrie', Bulgaria: 'Bulgarie', Romania: 'Roumanie', Austria: 'Autriche', Sweden: 'Suède', Finland: 'Finlande' };
const ROUNDS = ['Finale', 'Demies', 'Quarts', '8es', '16es', '32es', '64es'];

const isTBD = p => !p || !p.athlete || p.athlete.displayName === 'TBD' || +p.id < 0;
const nm = p => p.athlete?.displayName || '?';

// Une compétition ESPN -> match normalisé
function mapMatch(c) {
  const cs = c.competitors || [], A = cs.find(x => x.order === 1) || cs[0], B = cs.find(x => x.order === 2) || cs[1];
  const st = c.status?.type || {};
  const sets = (A?.linescores || []).map((l, i) => [l.value, B?.linescores?.[i]?.value]).filter(s => s[0] != null && s[1] != null);
  const won = side => sets.filter(s => side ? s[1] > s[0] : s[0] > s[1]).length;
  return {
    id: c.id, date: c.date, timeValid: c.timeValid !== false, st: st.state || 'pre', det: st.shortDetail || '',
    a: isTBD(A) ? null : nm(A), b: isTBD(B) ? null : nm(B),
    sdA: A?.curatedRank?.current ?? null, sdB: B?.curatedRank?.current ?? null,
    frA: A?.athlete?.flag?.alt === 'France', frB: B?.athlete?.flag?.alt === 'France',
    wA: !!A?.winner, wB: !!B?.winner,
    sets, sa: sets.length ? won(0) : null, sb: sets.length ? won(1) : null,
    round: c.round || {}, court: c.venue?.court || '',
  };
}

// Tableau : les 4 derniers tours, ordonnés pour que le match i du tour r+1 soit alimenté par 2i et 2i+1
export function buildDraw(matches) {
  const main = matches.filter(m => !/qualif|group/i.test(m.round.displayName || ''));
  const byR = {}; main.forEach(m => (byR[m.round.id] = byR[m.round.id] || []).push(m));
  const ids = Object.keys(byR).sort((x, y) => +x - +y);
  // on garde une suite de tours de tailles 2^k décroissantes jusqu'à la finale
  const seq = ids.map(i => byR[i]).filter(r => r.length && (r.length & (r.length - 1)) === 0);
  const fin = seq.findIndex(r => r.length === 1); if (fin < 0) return null;
  let rounds = seq.slice(0, fin + 1); rounds = rounds.slice(Math.max(0, rounds.length - 4));
  if (rounds.length < 2 || rounds[0].length !== 2 ** (rounds.length - 1)) return null;
  const ordered = [rounds[0].slice()];
  for (let r = 1; r < rounds.length; r++) {
    const prev = ordered[r - 1], slots = new Array(rounds[r].length).fill(null), rest = [];
    const feederIdx = p => prev.findIndex(f => p && (f.a === p || f.b === p));
    for (const m of rounds[r]) {
      let k = -1; for (const p of [m.a, m.b]) { const i = feederIdx(p); if (i >= 0) { k = i >> 1; break; } }
      if (k >= 0 && !slots[k]) slots[k] = m; else rest.push(m);
    }
    for (let i = 0; i < slots.length; i++) if (!slots[i]) slots[i] = rest.shift();
    // côté a/b : le joueur issu du match 2i à gauche
    slots.forEach((m, i) => { const fa = prev[2 * i]; if (m.b && fa && (fa.a === m.b || fa.b === m.b)) { [m.a, m.b] = [m.b, m.a]; [m.sdA, m.sdB] = [m.sdB, m.sdA]; [m.frA, m.frB] = [m.frB, m.frA]; [m.wA, m.wB] = [m.wB, m.wA]; [m.sa, m.sb] = [m.sb, m.sa]; m.sets = m.sets.map(s => [s[1], s[0]]); } });
    ordered.push(slots);
  }
  const n = ordered.length;
  return ordered.map((r, ri) => ({ label: ROUNDS[n - 1 - ri] || r[0].round.displayName, matches: r.map(m => ({ a: m.a, b: m.b, seedA: m.sdA, seedB: m.sdB, sets: m.sets, wA: m.wA, wB: m.wB, date: m.date })) }));
}

function roundLabel(m, all) {
  const d = m.round.displayName || '';
  if (/qualif/i.test(d)) return 'Qualifications';
  if (/group/i.test(d)) return 'Phase de groupes';
  if (/^final$/i.test(d)) return 'Finale';
  if (/semi/i.test(d)) return 'Demies';
  if (/quarter/i.test(d)) return 'Quarts';
  const n = all.filter(x => x.round.id === m.round.id).length;
  return n === 8 ? '8es de finale' : n === 16 ? '16es de finale' : n === 32 ? '32es de finale' : n === 64 ? '1er tour' : d.replace(/^Round (\d)$/, '$1e tour').replace(/^1e/, '1er');
}

function impOf(cat, lab, m) {
  const fin = lab === 'Finale', semi = lab === 'Demies', qf = lab === 'Quarts', r16 = lab === '8es de finale';
  let i = 1;
  if (cat === 'gc') i = fin || semi ? 3 : qf || r16 ? 2 : 1;
  else if (cat === 'm1000' || cat === 'tfin') i = fin ? 3 : semi || qf ? 2 : 1;
  else i = fin ? 2 : 1;
  if ((m.frA || m.frB) && i < 2 && (cat === 'gc' || cat === 'm1000')) i = 2;
  return i;
}

export async function tennis(pastDays, nextDays) {
  const now = Date.now(), from = now - pastDays * 864e5, to = now + nextDays * 864e5;
  const evs = new Map();
  for (const tour of ['atp', 'wta']) {
    for (let t = from; t <= to; t += 3 * 864e5) {
      const j = await get(`${ESPN}${tour}/scoreboard?dates=${ymd(new Date(t))}`);
      for (const ev of j?.events || []) if (!evs.has(ev.id)) evs.set(ev.id, ev);
      await sleep(120);
    }
  }
  const events = [], draws = [], fr = new Set(), ctry = {};
  for (const ev of evs.values()) {
    const tn = shortName(ev.name || ''), venue = ev.venue?.displayName || '';
    for (const g of ev.groupings || []) {
      const slug = g.grouping?.slug || ''; if (!/singles/.test(slug) || /mixed/.test(slug)) continue;
      const women = /women/.test(slug), cat = catOf(ev.name || '', ev.major, women), gen = women ? 'Dames' : 'Messieurs';
      (g.competitions || []).forEach(c => (c.competitors || []).forEach(p => { const a = p.athlete; if (a?.displayName && a.flag?.alt) ctry[a.displayName] = a.flag.alt; }));
      const ms = (g.competitions || []).map(mapMatch);
      ms.forEach(m => { if (m.frA) fr.add(m.a); if (m.frB) fr.add(m.b); });
      const dr = buildDraw(ms.map(m => ({ ...m, sets: m.sets.slice() })));
      const did = dr ? `td-${ev.id}-${women ? 'f' : 'h'}` : '';
      if (dr) draws.push({ id: did, c: cat, n: `${tn} · ${gen}`, tn, rounds: dr });
      for (const m of ms) {
        if (!m.a || !m.b || !m.timeValid) continue;
        const t = Date.parse(m.date); if (!(t > from && t < to)) continue;
        const lab = roundLabel(m, ms);
        if (lab === 'Qualifications') continue;
        // Pour ne pas noyer l'agenda : tout à partir des 8es, avant seulement les Français et les 16 premières têtes de série
        const late = /8es|Quarts|Demies|Finale|groupes/.test(lab), top = (m.sdA && m.sdA <= 16) || (m.sdB && m.sdB <= 16);
        if (!late && !top && !m.frA && !m.frB) continue;
        const sd = (n, s) => s && s < 40 ? `${n} (${s})` : n;
        events.push({
          id: `ten-${m.id}`, c: cat, s: new Date(t).toISOString(), dur: cat === 'gc' && !women ? 180 : 120,
          a: m.a, b: m.b, sa: m.sa, sb: m.sb, st: m.st, det: m.sets.length ? m.sets.map(s => s.join('-')).join(' ') : m.det,
          tag: `${gen} · ${lab}`, tn: tn + (m.court ? ' · ' + m.court : ''), imp: impOf(cat, lab, m), draw: did || undefined,
          seeds: [m.sdA, m.sdB], frA: m.frA, frB: m.frB, venue,
        });
      }
    }
  }
  // Classements mondiaux (top 100)
  const rankings = {};
  for (const tour of ['atp', 'wta']) {
    const j = await get(`${ESPN}${tour}/rankings`);
    const rk = j?.rankings?.[0]?.ranks || [];
    if (rk.length) rankings[tour] = rk.slice(0, 100).map(r => { const n = r.athlete?.displayName || '?', x = r.athlete?.flag?.alt || ctry[n] || ''; return { n, x: FRC[x] || x, pts: Math.round(r.points ?? 0), fr: x === 'France' }; });
  }
  return { events, draws, rankings, fr: [...fr], tournaments: evs.size };
}
