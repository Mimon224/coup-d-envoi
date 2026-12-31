// Récupère calendriers, scores, logos et classements, puis écrit site/data/data.json.
// Sources publiques sans clé : ESPN (foot, NBA, NFL, NHL) et Jolpica (F1).
// Usage : node scripts/fetch.mjs [dossier_sortie]   (Node 20+)
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { winterEvents } from './winter.mjs';
import { wikiResults } from './wiki.mjs';
import { tennis } from './tennis.mjs';

const OUT = process.argv[2] || 'site/data';
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/';
const ESPN_ST = 'https://site.api.espn.com/apis/v2/sports/';
const JOLPICA = 'https://api.jolpi.ca/ergast/f1/';

// c = clé de compétition côté appli. dur = durée estimée en minutes.
export const SOURCES = [
  { c: 'l1', path: 'soccer/fra.1', dur: 115, kind: 'foot' },
  { c: 'pl', path: 'soccer/eng.1', dur: 115, kind: 'foot' },
  { c: 'liga', path: 'soccer/esp.1', dur: 115, kind: 'foot' },
  { c: 'sa', path: 'soccer/ita.1', dur: 115, kind: 'foot' },
  { c: 'bl', path: 'soccer/ger.1', dur: 115, kind: 'foot' },
  { c: 'ldc', path: 'soccer/uefa.champions', dur: 115, kind: 'foot' },
  { c: 'uel', path: 'soccer/uefa.europa', dur: 115, kind: 'foot' },
  { c: 'uecl', path: 'soccer/uefa.europa.conf', dur: 115, kind: 'foot' },
  { c: 'nba', path: 'basketball/nba', dur: 150, kind: 'wl' },
  { c: 'nfl', path: 'football/nfl', dur: 200, kind: 'nfl' },
  { c: 'nhl', path: 'hockey/nhl', dur: 150, kind: 'nhl' },
  // Coupes intercontinentales et continentales, sélections
  { c: 'fic', path: 'soccer/fifa.intercontinental_cup', dur: 115, kind: 'foot', noStandings: true },
  { c: 'lib', path: 'soccer/conmebol.libertadores', dur: 115, kind: 'foot', noStandings: true },
  { c: 'ccc', path: 'soccer/concacaf.champions', dur: 115, kind: 'foot', noStandings: true },
  { c: 'acl', path: 'soccer/afc.champions', dur: 115, kind: 'foot', noStandings: true },
  { c: 'cafcl', path: 'soccer/caf.champions', dur: 115, kind: 'foot', noStandings: true },
  { c: 'unl', path: 'soccer/uefa.nations', dur: 115, kind: 'foot', noStandings: true },
  { c: 'euroq', path: 'soccer/uefa.euroq', dur: 115, kind: 'foot', noStandings: true },
  { c: 'ami', path: 'soccer/fifa.friendly', dur: 115, kind: 'foot', noStandings: true },
  // Féminin
  { c: 'uwcl', path: 'soccer/uefa.wchampions', dur: 115, kind: 'foot' },
  { c: 'd1f', path: 'soccer/fra.w.1', dur: 115, kind: 'foot' },
  { c: 'wsl', path: 'soccer/eng.w.1', dur: 115, kind: 'foot' },
  { c: 'ligaf', path: 'soccer/esp.w.1', dur: 115, kind: 'foot' },
  { c: 'nwsl', path: 'soccer/usa.nwsl', dur: 115, kind: 'foot', noStandings: true },
  { c: 'wwc', path: 'soccer/fifa.wwc', dur: 115, kind: 'foot', noStandings: true },
  { c: 'wnl', path: 'soccer/uefa.w.nations', dur: 115, kind: 'foot', noStandings: true },
  { c: 'wnba', path: 'basketball/wnba', dur: 120, kind: 'wl' },
  // Coupe de France (à partir des 32es)
  { c: 'cdf', path: 'soccer/fra.coupe_de_france', dur: 115, kind: 'foot', noStandings: true },
  // Rugby : matchs seulement (le classement ESPN n'est pas à jour)
  { c: 't14', path: 'rugby/270559', dur: 110, kind: 'rug', noStandings: true, noCal: true },
  { c: 'cc', path: 'rugby/271937', dur: 110, kind: 'rug', noStandings: true, noCal: true },
];

let PAST_DAYS = 3; const NEXT_DAYS = 28, KEEP_DAYS = 90; // KEEP_DAYS : on garde les événements passés (archives) pour pouvoir les cocher « vus »
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJSON(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'coup-d-envoi (usage perso)' } });
      if (r.ok) return await r.json();
      if (r.status >= 400 && r.status < 500 && r.status !== 429) return null; // inutile de réessayer
      console.warn(`  ${r.status} sur ${url}`);
    } catch (e) { console.warn(`  erreur réseau sur ${url} : ${e.message}`); }
    await sleep(1500 * (i + 1));
  }
  return null;
}

const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
const stat = (stats, ...names) => {
  for (const n of names) { const s = stats.find(x => x.name === n || x.type === n); if (s) return s.value ?? Number(s.displayValue); }
  return null;
};
const logoOf = t => t?.logo || t?.logos?.[0]?.href || '';

// ---------- ESPN : matchs ----------
export function mapEspnEvent(ev, src) {
  const comp = ev.competitions?.[0];
  if (!comp) return null;
  const cs = comp.competitors || [];
  const home = cs.find(x => x.homeAway === 'home') || cs[0];
  const away = cs.find(x => x.homeAway === 'away') || cs[1];
  if (!home || !away) return null;
  const st = comp.status?.type || ev.status?.type || {};
  // En foot européen, on affiche « domicile – extérieur » ; en sports US, ESPN met l'extérieur en premier.
  const us = ['nba', 'nfl', 'nhl'].includes(src.c);
  const [A, B] = us ? [away, home] : [home, away];
  const note = comp.notes?.[0]?.headline || '';
  const tag = src.c === 'nfl' && ev.week?.number ? `Semaine ${ev.week.number}` : note;
  return {
    id: `${src.c}-${ev.id}`,
    c: src.c,
    s: comp.date || ev.date,
    dur: src.dur,
    a: A.team?.shortDisplayName || A.team?.displayName,
    b: B.team?.shortDisplayName || B.team?.displayName,
    la: logoOf(A.team), lb: logoOf(B.team),
    sa: A.score ?? null, sb: B.score ?? null,
    st: st.state || 'pre',            // pre | in | post
    det: st.shortDetail || st.detail || '',
    tag,
    tv: (comp.broadcasts || []).flatMap(b => b.names || []).slice(0, 2).join(' / '),
  };
}

async function espnEvents(src) {
  const out = [];
  const start = new Date(Date.now() - PAST_DAYS * 864e5);
  const seen = new Set();
  // Calendrier de la compétition : si ESPN donne la liste des jours de match, on ne demande que ceux-là
  const first = await getJSON(`${ESPN}${src.path}/scoreboard`, 2);
  const cal = first?.leagues?.[0]?.calendar;
  const end = new Date(start.getTime() + (PAST_DAYS + NEXT_DAYS) * 864e5);
  if (!src.noCal && Array.isArray(cal) && cal.length && typeof cal[0] === 'string') {
    const days = [...new Set(cal.map(d => ymd(new Date(d))))].filter(d => d >= ymd(start) && d <= ymd(end));
    for (const d of days) { const j = await getJSON(`${ESPN}${src.path}/scoreboard?dates=${d}`); for (const ev of j?.events || []) { const m = mapEspnEvent(ev, src); if (m && !seen.has(m.id)) { seen.add(m.id); out.push(m); } } await sleep(120); }
    return out;
  }
  const keep = j => { for (const ev of j?.events || []) { const m = mapEspnEvent(ev, src); if (m && !seen.has(m.id)) { seen.add(m.id); out.push(m); } } };
  for (let k = 0; k < Math.ceil((PAST_DAYS + NEXT_DAYS) / 7); k++) {
    const a = new Date(start.getTime() + k * 7 * 864e5), b = new Date(a.getTime() + 6 * 864e5);
    // D'abord la semaine en une requête ; si ESPN la refuse, jour par jour.
    const j = await getJSON(`${ESPN}${src.path}/scoreboard?dates=${ymd(a)}-${ymd(b)}`, 1);
    if (j && Array.isArray(j.events)) keep(j);
    else for (let d = 0; d < 7; d++) { keep(await getJSON(`${ESPN}${src.path}/scoreboard?dates=${ymd(new Date(a.getTime() + d * 864e5))}`)); await sleep(120); }
    await sleep(200);
  }
  return out;
}

// ---------- ESPN : classements ----------
export function mapEspnStandings(j, src) {
  if (!j) return null;
  const groups = [];
  const walk = (node, name) => {
    if (node.standings?.entries?.length) groups.push({ name: node.name || name || '', entries: node.standings.entries });
    for (const ch of node.children || []) walk(ch, ch.name);
  };
  walk(j, j.name);
  if (!groups.length) return null;
  return {
    groups: groups.map(g => {
      const rows = g.entries.map(e => {
        const s = e.stats || [];
        return {
          n: e.team?.shortDisplayName || e.team?.displayName,
          logo: logoOf(e.team),
          rank: stat(s, 'rank'),
          seed: stat(s, 'playoffSeed'),
          P: stat(s, 'gamesPlayed'),
          w: stat(s, 'wins'), d: stat(s, 'ties'), l: stat(s, 'losses'),
          otl: stat(s, 'otLosses', 'overtimeLosses'),
          gf: stat(s, 'pointsFor'), ga: stat(s, 'pointsAgainst'),
          pts: stat(s, 'points'),
          pct: stat(s, 'winPercent'),
        };
      });
      const key = src.kind === 'foot' ? r => (r.rank ?? 99) * 1e6 - (r.pts ?? 0) * 1e3 - ((r.gf ?? 0) - (r.ga ?? 0))
        : src.kind === 'nfl' ? r => (r.seed ?? 99) * 10 - (r.pct ?? 0)
        : src.kind === 'nhl' ? r => -(r.pts ?? 0) * 10 - (r.w ?? 0) / 100
        : r => -(r.pct ?? 0) * 1000 - (r.w ?? 0);
      rows.sort((x, y) => key(x) - key(y));
      return { name: g.name, rows };
    }),
  };
}

// ---------- F1 (Jolpica) ----------
const GP_FR = { Australian: "d'Australie", Chinese: 'de Chine', Japanese: 'du Japon', Bahrain: 'de Bahreïn', 'Saudi Arabian': "d'Arabie saoudite", Miami: 'de Miami', 'Emilia Romagna': "d'Émilie-Romagne", Monaco: 'de Monaco', Spanish: "d'Espagne", 'Barcelona-Catalunya': 'de Barcelone', Barcelona: 'de Barcelone', Madrid: 'de Madrid', Canadian: 'du Canada', Austrian: "d'Autriche", British: 'de Grande-Bretagne', Belgian: 'de Belgique', Hungarian: 'de Hongrie', Dutch: 'des Pays-Bas', Italian: "d'Italie", Azerbaijan: "d'Azerbaïdjan", Singapore: 'de Singapour', 'United States': 'des États-Unis', 'Mexico City': 'de Mexico', 'São Paulo': 'de São Paulo', 'Las Vegas': 'de Las Vegas', Qatar: 'du Qatar', 'Abu Dhabi': "d'Abu Dhabi" };
export function mapF1(races) {
  const out = [];
  const S = [['FirstPractice', 'Essais libres 1', 60, 1], ['SecondPractice', 'Essais libres 2', 60, 1], ['ThirdPractice', 'Essais libres 3', 60, 1],
    ['SprintQualifying', 'Qualifs sprint', 45, 1], ['Sprint', 'Sprint', 35, 2], ['Qualifying', 'Qualifications', 60, 2]];
  for (const r of races || []) {
    const gp = r.raceName.replace(/ Grand Prix$/, '').trim();
    const tn = 'GP ' + (GP_FR[gp] || gp);
    const tag = `Manche ${r.round}/${races.length}`;
    for (const [k, lab, dur, imp] of S) if (r[k]?.date) out.push({ id: `f1-${r.season}-${r.round}-${k}`, c: 'f1', s: `${r[k].date}T${r[k].time || '12:00:00Z'}`, dur, title: lab, imp, tag, tn, st: 'pre' });
    out.push({ id: `f1-${r.season}-${r.round}-race`, c: 'f1', s: `${r.date}T${r.time || '13:00:00Z'}`, dur: 120, title: 'Course', imp: 3, tag, tn, st: 'pre' });
  }
  return out;
}

async function f1() {
  // Saison en cours + saison suivante (en hiver, la prochaine saison est déjà publiée)
  const cal = await getJSON(`${JOLPICA}current.json`);
  const y = +(cal?.MRData?.RaceTable?.season || new Date().getUTCFullYear());
  const nxt = await getJSON(`${JOLPICA}${y + 1}.json`);
  const ds = await getJSON(`${JOLPICA}current/driverStandings.json`);
  const cs = await getJSON(`${JOLPICA}current/constructorStandings.json`);
  const season = cal?.MRData?.RaceTable?.season;
  const drivers = ds?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings?.map(d => ({
    n: `${d.Driver.givenName[0]}. ${d.Driver.familyName}`, x: d.Constructors?.[0]?.name || '', nat: d.Driver.nationality, pts: +d.points, wins: +d.wins,
  })) || [];
  const teams = cs?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings?.map(t => ({ n: t.Constructor.name, pts: +t.points, wins: +t.wins })) || [];
  return { season, events: [...mapF1(cal?.MRData?.RaceTable?.Races), ...mapF1(nxt?.MRData?.RaceTable?.Races)], drivers, teams };
}

// ---------- EuroLeague (flux officiel) ----------
const EL_GAMES = s => `https://feeds.incrowdsports.com/provider/euroleague-feeds/v2/competitions/E/seasons/E${s}/games`;
const EL_STAND = s => `https://api-live.euroleague.net/v1/standings?seasonCode=E${s}`;
const EL_FR = new Set(['PRS', 'ASV', 'MCO']);
export function mapEuroGames(list, now = Date.now()) {
  const out = [];
  for (const g of list || []) {
    const t = Date.parse(g.date); if (!t) continue;
    const st = /live|progress/i.test(g.status) ? 'in' : (/result|played|finished|closed/i.test(g.status) || (t < now - 3 * 36e5 && (g.home?.score || g.away?.score))) ? 'post' : 'pre';
    const rs = g.phaseType?.code === 'RS';
    out.push({ id: `euro-${g.identifier || g.code}`, c: 'euro', s: new Date(t).toISOString(), dur: 120,
      a: g.home?.abbreviatedName || g.home?.name, b: g.away?.abbreviatedName || g.away?.name,
      la: g.home?.imageUrls?.crest || '', lb: g.away?.imageUrls?.crest || '',
      sa: st === 'pre' ? null : String(g.home?.score ?? ''), sb: st === 'pre' ? null : String(g.away?.score ?? ''),
      st, det: st === 'in' && g.quarter ? `Q${g.quarter}` : '', tag: rs ? `J${g.round?.round}/38` : (g.phaseType?.name || g.round?.name || ''),
      frA: EL_FR.has(g.home?.code), frB: EL_FR.has(g.away?.code), hc: g.home?.code, ac: g.away?.code });
  }
  return out;
}
export function mapEuroStandings(xml, games) {
  if (!xml) return null;
  const meta = {}; for (const g of games) { meta[g.hc] = { n: g.a, logo: g.la }; meta[g.ac] = { n: g.b, logo: g.lb }; }
  const v = (b, k) => (b.match(new RegExp(`<${k}>([^<]*)</${k}>`)) || [])[1];
  const rows = [...xml.matchAll(/<team>([\s\S]*?)<\/team>/g)].map(m => { const b = m[1], code = v(b, 'code'); const w = +v(b, 'wins'), l = +v(b, 'losses');
    return { n: meta[code]?.n || v(b, 'name'), logo: meta[code]?.logo || '', rank: +v(b, 'ranking'), w, l, pct: w + l ? w / (w + l) : 0 }; });
  rows.sort((a, b) => a.rank - b.rank);
  return rows.length ? { kind: 'wl', groups: [{ name: 'Saison régulière', rows }] } : null;
}
async function euroleague() {
  const y = new Date().getUTCMonth() >= 7 ? new Date().getUTCFullYear() : new Date().getUTCFullYear() - 1;
  let xml = null; try { const r = await fetch(EL_STAND(y)); if (r.ok) xml = await r.text(); } catch {}
  // Le flux ne renvoie qu'une partie de la saison par défaut : on essaie une grande limite, sinon équipe par équipe.
  let raw = (await getJSON(EL_GAMES(y) + '?limit=1000', 1))?.data || [];
  console.log(`  euro : ${raw.length} matchs avec limit=1000`);
  if (raw.length < 300) {
    const codes = [...new Set([...(xml || '').matchAll(/<code>([^<]+)<\/code>/g)].map(m => m[1]))];
    const seen = new Map(raw.map(g => [g.identifier, g]));
    for (const c of codes) { for (const g of (await getJSON(`${EL_GAMES(y)}?teamCode=${c}`))?.data || []) seen.set(g.identifier, g); await sleep(150); }
    raw = [...seen.values()];
    console.log(`  euro : ${raw.length} matchs après ${codes.length} équipes`);
  }
  const all = mapEuroGames(raw);
  return { events: all, standings: mapEuroStandings(xml, all) };
}

// ---------- principal ----------
async function main() {
  const data = { updated: new Date().toISOString(), events: [], standings: {}, f1: null, errors: [], archived: true };
  let old = null; try { old = JSON.parse(await readFile(`${OUT}/data.json`, 'utf8')); } catch {}
  // Première fois : on rattrape le mois écoulé pour remplir les archives
  if (!old?.archived) { PAST_DAYS = 30; console.log('Rattrapage des 30 derniers jours'); }
  for (const src of SOURCES) {
    process.stdout.write(`${src.c}… `);
    const evs = await espnEvents(src);
    data.events.push(...evs);
    const st = src.noStandings ? null : mapEspnStandings(await getJSON(`${ESPN_ST}${src.path}/standings`), src);
    if (st) data.standings[src.c] = { kind: src.kind, ...st };
    if (!evs.length && !st) data.errors.push(src.c);
    console.log(`${evs.length} matchs${st ? ', classement ok' : ''}`);
  }
  try {
    const el = await euroleague(), now = Date.now();
    const evs = el.events.filter(e => { const t = Date.parse(e.s); return t > now - PAST_DAYS * 864e5 && t < now + NEXT_DAYS * 864e5; });
    data.events.push(...evs); if (el.standings) data.standings.euro = el.standings;
    data.frTeams = [...new Set(el.events.flatMap(e => [e.frA && e.a, e.frB && e.b]).filter(Boolean))];
    console.log(`euro… ${evs.length} matchs${el.standings ? ', classement ok' : ''}`);
  } catch (e) { data.errors.push('euro'); console.warn('euro :', e.message); }
  try {
    const f = await f1();
    data.f1 = { season: f.season, drivers: f.drivers, teams: f.teams };
    const now = Date.now();
    data.events.push(...f.events.filter(e => { const t = Date.parse(e.s); return t > now - PAST_DAYS * 864e5 && t < now + 120 * 864e5; }));
    console.log(`f1… ${f.events.length} séances, ${f.drivers.length} pilotes`);
  } catch (e) { data.errors.push('f1'); console.warn('f1 :', e.message); }
  try {
    const t = await tennis(PAST_DAYS, NEXT_DAYS);
    data.events.push(...t.events); data.tennis = { draws: t.draws, rankings: t.rankings, fr: t.fr };
    console.log(`tennis… ${t.tournaments} tournois, ${t.events.length} matchs, ${t.draws.length} tableaux, classements ${Object.keys(t.rankings).join('+') || 'absents'}`);
    console.log('tennis tableaux :', t.draws.map(d => d.n + ' [' + d.rounds.map(r => r.label + ':' + r.matches.filter(m => m.a && m.b).length + '/' + r.matches.length).join(' ') + ']').join(' | ').slice(0, 1500));
    if (t.rankings.atp) console.log('tennis ATP :', t.rankings.atp.slice(0, 5).map(r => `${r.n} ${r.x} ${r.pts}`).join(', '));
    if (!t.events.length && !t.draws.length) data.errors.push('tennis');
  } catch (e) { data.errors.push('tennis'); console.warn('tennis :', e.message); }

  // Sports d'hiver : calendriers saisis à la main (scripts/winter.mjs)
  const W = winterEvents();
  // Résultats lus sur Wikipédia : podiums et classement du biathlon, tableau de l'Ally Pally
  try {
    const wr = await wikiResults();
    if (wr.biathlon) {
      let n = 0;
      for (const r of wr.biathlon.results) { const e = W.find(x => x.id === `bia-${r.d}-${r.g}-${r.fmt}`); if (e) { e.podium = r.podium; e.st = 'post'; n++; } }
      data.biathlon = { standings: wr.biathlon.standings };
      console.log(`wiki biathlon… ${n} podiums, classement ${Object.keys(wr.biathlon.standings).join('+') || 'absent'}`);
    }
    if (wr.cx) {
      let n = 0;
      for (const r of wr.cx.results) { const e = W.find(x => x.id === `cx-${r.d}-${r.g}`); if (e) { e.podium = r.podium; e.st = 'post'; n++; } }
      data.cx = { standings: wr.cx.standings };
      console.log(`wiki cyclo-cross… ${n} podiums, classement ${Object.keys(wr.cx.standings).join('+') || 'absent'}`);
    }
    if (wr.darts?.length) { data.darts = wr.darts; console.log(`wiki fléchettes… ${wr.darts.map(r => r.label + ':' + r.matches.filter(m => m.sa != null).length + '/' + r.matches.length).join(' ')}`); }
  } catch (e) { data.errors.push('wiki'); console.warn('wiki :', e.message); }
  { const now = Date.now(); data.events.push(...W.filter(e => { const t = Date.parse(e.s); return t > now - KEEP_DAYS * 864e5 && t < now + 120 * 864e5; })); }

  // Si tout a échoué (source en panne), on garde le fichier précédent plutôt que d'afficher du vide.
  if (!data.events.length) {
    try { const old = JSON.parse(await readFile(`${OUT}/data.json`, 'utf8')); if (old.events?.length) { console.warn('Aucune donnée reçue : on garde le fichier précédent.'); return; } } catch {}
  }
  // Archives : on reprend les événements passés du fichier précédent qui ne sont plus dans la fenêtre récupérée
  if (old?.events?.length) {
    const now = Date.now(), have = new Set(data.events.map(e => e.id)); let n = 0;
    for (const e of old.events) { const t = Date.parse(e.s); if (e.id && !have.has(e.id) && t < now - 864e5 && t > now - KEEP_DAYS * 864e5) { data.events.push(e); have.add(e.id); n++; } }
    console.log(`archives : ${n} événements passés conservés`);
  }
  await mkdir(OUT, { recursive: true });
  await writeFile(`${OUT}/data.json`, JSON.stringify(data));
  console.log(`OK : ${data.events.length} événements écrits dans ${OUT}/data.json${data.errors.length ? ' (sans : ' + data.errors.join(', ') + ')' : ''}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
