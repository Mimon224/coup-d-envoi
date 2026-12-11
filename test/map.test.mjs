import { mapEspnEvent, mapEspnStandings, mapF1, SOURCES } from '../scripts/fetch.mjs';
import assert from 'node:assert';
const l1 = SOURCES.find(s=>s.c==='l1'), nba = SOURCES.find(s=>s.c==='nba');
const ev = {id:'1',date:'2026-12-13T19:45Z',competitions:[{date:'2026-12-13T19:45Z',competitors:[
 {homeAway:'home',score:'2',team:{shortDisplayName:'Nantes',displayName:'FC Nantes',logo:'https://a/nantes.png'}},
 {homeAway:'away',score:'1',team:{shortDisplayName:'PSG',displayName:'Paris Saint-Germain',logo:'https://a/psg.png'}}],
 status:{type:{state:'post',shortDetail:'FT'}},broadcasts:[{names:['Ligue 1+']}]}]};
const m = mapEspnEvent(ev,l1); console.log(m);
assert.equal(m.a,'Nantes'); assert.equal(m.st,'post'); assert.equal(m.tv,'Ligue 1+');
const m2 = mapEspnEvent(ev,nba); assert.equal(m2.a,'PSG'); // US : extérieur d'abord
const st = mapEspnStandings({name:'Ligue 1',children:[{name:'Ligue 1',standings:{entries:[
 {team:{shortDisplayName:'Lens',logos:[{href:'x'}]},stats:[{name:'rank',value:2},{name:'points',value:30},{name:'gamesPlayed',value:15},{name:'wins',value:9},{name:'ties',value:3},{name:'losses',value:3},{name:'pointsFor',value:25},{name:'pointsAgainst',value:12}]},
 {team:{shortDisplayName:'PSG'},stats:[{name:'rank',value:1},{name:'points',value:34},{name:'gamesPlayed',value:15}]}]}}]},l1);
assert.equal(st.groups[0].rows[0].n,'PSG'); console.log(JSON.stringify(st.groups[0].rows[1]));
const f = mapF1([{season:'2027',round:'1',raceName:'Australian Grand Prix',date:'2027-03-14',time:'04:00:00Z',FirstPractice:{date:'2027-03-12',time:'01:30:00Z'},Qualifying:{date:'2027-03-13',time:'05:00:00Z'}}]);
console.log(f.map(x=>x.tn+' '+x.title+' '+x.s+' '+x.tag)); assert.equal(f.length,3);
console.log('tests ok');
