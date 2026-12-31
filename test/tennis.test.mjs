import { buildDraw, catOf } from '../scripts/tennis.mjs';
import assert from 'node:assert';
const M = (id, rid, rn, a, b, w) => ({ id, date: '2027-01-10T01:00Z', round: { id: rid, displayName: rn }, a, b, sdA: null, sdB: null, frA: false, frB: false, wA: w === a, wB: w === b, sets: w ? [[6, 4], [6, 3]] : [], sa: null, sb: null });
const ms = [M(1,5,'Quarterfinal','A','B','A'), M(2,5,'Quarterfinal','C','D','D'), M(3,5,'Quarterfinal','E','F','F'), M(4,5,'Quarterfinal','G','H','G'),
  M(6,6,'Semifinal','G','F'), M(5,6,'Semifinal','D','A'), M(7,7,'Final',null,null), M(9,11,'Qualifying 1st Round','X','Y')];
const d = buildDraw(ms);
assert.deepStrictEqual(d.map(r => r.label), ['Quarts', 'Demies', 'Finale']);
assert.deepStrictEqual(d[1].matches.map(m => [m.a, m.b]), [['A', 'D'], ['F', 'G']]);
assert.strictEqual(catOf('Australian Open', true, false), 'gc');
assert.strictEqual(catOf('Brisbane International presented by ANZ', false, true), 't500');
assert.strictEqual(catOf('Brisbane International presented by ANZ', false, false), 't250');
assert.strictEqual(catOf('BNP Paribas Open', false, false), 'm1000');
assert.strictEqual(catOf('United Cup', false, false), 'tfin');
console.log('tennis ok');
