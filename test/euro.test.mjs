import { mapEuroGames, mapEuroStandings } from '../scripts/fetch.mjs';
const g=[{identifier:'E2026_375',code:375,phaseType:{code:'RS'},round:{round:17},date:'2026-12-17T19:45:00.000Z',status:'confirmed',home:{code:'PRS',abbreviatedName:'Paris',score:0,imageUrls:{crest:'x'}},away:{code:'MUN',abbreviatedName:'Bayern Munich',score:0,imageUrls:{crest:'y'}}},
{identifier:'E2026_300',code:300,phaseType:{code:'RS'},round:{round:16},date:'2026-12-10T19:45:00.000Z',status:'result',home:{code:'OLY',abbreviatedName:'Olympiacos',score:88,imageUrls:{crest:'o'}},away:{code:'ASV',abbreviatedName:'ASVEL',score:79,imageUrls:{crest:'a'}}}];
const m=mapEuroGames(g);console.log(m.map(x=>[x.a,x.b,x.st,x.sa,x.sb,x.tag,x.frA,x.frB].join(' ')));
const xml='<standings><group><team><name>Olympiacos Piraeus</name><code>OLY</code><ranking>1</ranking><wins>12</wins><losses>4</losses></team><team><name>Paris Basketball</name><code>PRS</code><ranking>2</ranking><wins>11</wins><losses>5</losses></team></group></standings>';
console.log(JSON.stringify(mapEuroStandings(xml,m)));
