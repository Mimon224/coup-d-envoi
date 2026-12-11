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
mkdirSync('/tmp/fx/data', { recursive: true }); writeFileSync('/tmp/fx/data/data.json', JSON.stringify(data)); console.log('fixture ok', data.events.length);
