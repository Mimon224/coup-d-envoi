// Génère un data.json de test (faux retours ESPN/Jolpica passés dans les vraies fonctions de mapping)
import { mapEspnEvent, mapEspnStandings, mapF1, SOURCES } from '../scripts/fetch.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const src = c => SOURCES.find(s => s.c === c);
const logo = col => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="${col}"/></svg>`);
const now = Date.now(), at = h => new Date(now + h * 36e5).toISOString();
const ev = (id, date, h, a, state, sa, sb, det, note) => ({ id, date, competitions: [{ date, notes: note ? [{ headline: note }] : [], competitors: [
  { homeAway: 'home', score: sa, team: { shortDisplayName: h, logo: logo('#c33') } }, { homeAway: 'away', score: sb, team: { shortDisplayName: a, logo: logo('#36c') } }],
  status: { type: { state, shortDetail: det } }, broadcasts: [] }] });
const events = [
  mapEspnEvent(ev('1', at(-20), 'Nantes', 'PSG', 'post', '2', '1', 'FT'), src('l1')),
  mapEspnEvent(ev('2', at(4), 'Lens', 'OM', 'pre', null, null, '20:45'), src('l1')),
  mapEspnEvent(ev('3', at(-0.6), 'Arsenal', 'Chelsea', 'in', '1', '0', "52'"), src('pl')),
  mapEspnEvent(ev('4', at(30), 'Real Madrid', 'Barcelona', 'pre', null, null, ''), src('liga')),
  mapEspnEvent(ev('5', at(52), 'Bayern Munich', 'Paris SG', 'pre', null, null, '', 'League Phase - Matchday 7'), src('ldc')),
  mapEspnEvent(ev('6', at(-1), 'Celtics', 'Lakers', 'in', '88', '91', 'Q4 3:12'), src('nba')),
  mapEspnEvent(ev('7', at(11), 'Chiefs', 'Bills', 'pre', null, null, ''), src('nfl')),
].map((e, i) => (e.tv = ['Ligue 1+', 'Ligue 1+', 'Canal+', 'beIN Sports', 'Canal+', 'beIN Sports', 'beIN Sports'][i], e));
const team = (n, rank, pts, P, w, d, l, gf, ga) => ({ team: { shortDisplayName: n, logo: logo('#999') }, stats: [{ name: 'rank', value: rank }, { name: 'points', value: pts }, { name: 'gamesPlayed', value: P }, { name: 'wins', value: w }, { name: 'ties', value: d }, { name: 'losses', value: l }, { name: 'pointsFor', value: gf }, { name: 'pointsAgainst', value: ga }] });
const l1 = mapEspnStandings({ children: [{ name: 'Ligue 1', standings: { entries: ['PSG', 'Lens', 'OM', 'Lille', 'Lyon', 'Monaco', 'Strasbourg', 'Nice', 'Rennes', 'Toulouse', 'Brest', 'Lorient', 'Paris FC', 'Nantes', 'Angers', 'Le Havre', 'Auxerre', 'Metz'].map((n, i) => team(n, i + 1, 40 - 2 * i, 15, 12 - i % 10, 2, 1, 30 - i, 10 + i)) } }] }, src('l1'));
const pl = mapEspnStandings({ children: [{ name: 'Premier League', standings: { entries: ['Arsenal', 'Man City', 'Liverpool', 'Chelsea'].map((n, i) => team(n, i + 1, 35 - 3 * i, 15, 10, 3, 2, 30, 12)) } }] }, src('pl'));
const nbaT = (n, w, l) => ({ team: { shortDisplayName: n }, stats: [{ name: 'wins', value: w }, { name: 'losses', value: l }, { name: 'winPercent', value: w / (w + l) }] });
const nba = mapEspnStandings({ children: [{ name: 'Eastern Conference', standings: { entries: [nbaT('Celtics', 18, 7), nbaT('Knicks', 16, 9)] } }, { name: 'Western Conference', standings: { entries: [nbaT('Lakers', 15, 10), nbaT('Thunder', 21, 4)] } }] }, src('nba'));
const f1ev = mapF1([{ season: '2027', round: '1', raceName: 'Australian Grand Prix', date: '2027-03-14', time: '04:00:00Z', Qualifying: { date: '2027-03-13', time: '05:00:00Z' } }]);
const data = { updated: new Date().toISOString(), events: [...events, ...f1ev], standings: { l1: { kind: 'foot', ...l1 }, pl: { kind: 'foot', ...pl }, nba: { kind: 'wl', ...nba } },
  f1: { season: '2026', drivers: [{ n: 'G. Russell', x: 'Mercedes', nat: 'British', pts: 410 }, { n: 'P. Gasly', x: 'Alpine', nat: 'French', pts: 80 }], teams: [{ n: 'Mercedes', pts: 700 }, { n: 'Alpine', pts: 100 }] }, errors: [] };
// Tennis : tableau, matchs et classements
{ const { buildDraw } = await import('../scripts/tennis.mjs');
  const M = (id, rid, rn, a, b, w, h) => ({ id, date: at(h), round: { id: rid, displayName: rn }, a, b, sdA: 1, sdB: null, frA: a === 'G. Mpetshi Perricard', frB: false, wA: w === a, wB: w === b, sets: w ? [[6, 4], [3, 6], [7, 6]] : [], sa: null, sb: null });
  const ms = [M(1,5,'Quarterfinal','J. Sinner','B. Shelton','J. Sinner',-30), M(2,5,'Quarterfinal','C. Alcaraz','G. Mpetshi Perricard',null,2), M(3,5,'Quarterfinal','A. Zverev','T. Fritz','T. Fritz',-28), M(4,5,'Quarterfinal','N. Djokovic','A. de Minaur',null,5), M(5,6,'Semifinal','J. Sinner',null,null,20), M(6,6,'Semifinal','T. Fritz',null,null,22), M(7,7,'Final',null,null,null,48)];
  data.tennis = { draws: [{ id: 'td-1-h', c: 'gc', n: 'Australian Open · Messieurs', tn: 'Australian Open', rounds: buildDraw(ms) }], fr: ['G. Mpetshi Perricard'],
    rankings: { atp: [{ n: 'J. Sinner', x: 'Italy', pts: 11000 }, { n: 'C. Alcaraz', x: 'Spain', pts: 10000 }, { n: 'G. Mpetshi Perricard', x: 'France', pts: 1500, fr: true }], wta: [{ n: 'A. Sabalenka', x: 'Belarus', pts: 9000 }] } };
  data.events.push({ id: 'ten-1', c: 'gc', s: at(2), dur: 180, a: 'C. Alcaraz', b: 'G. Mpetshi Perricard', st: 'pre', sa: null, sb: null, det: '', tag: 'Messieurs · Quarts', tn: 'Australian Open · Rod Laver Arena', imp: 2, draw: 'td-1-h' },
    { id: 'ten-2', c: 'gc', s: at(-30), dur: 180, a: 'J. Sinner', b: 'B. Shelton', st: 'post', sa: 2, sb: 1, det: '6-4 3-6 7-6', tag: 'Messieurs · Quarts', tn: 'Australian Open', imp: 2, draw: 'td-1-h' }); }
mkdirSync('/tmp/fx/data', { recursive: true }); writeFileSync('/tmp/fx/data/data.json', JSON.stringify(data)); console.log('fixture ok', data.events.length);
