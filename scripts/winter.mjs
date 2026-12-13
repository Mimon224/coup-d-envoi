// Calendriers saisis à la main : Coupe du monde de ski alpin et de biathlon 2026-27.
// Sources : FIS (via guide-ski.fr) et IBU (via Wikipédia). Horaires indicatifs, heure de Paris.
const SKI = `2026-10-25|H|Sölden|GS
2026-11-15|H|Levi|SL
2026-11-22|H|Gurgl|SL
2026-11-29|H|Copper Mountain|GS
2026-12-04|H|Beaver Creek|DH
2026-12-05|H|Beaver Creek|SG
2026-12-06|H|Beaver Creek|GS
2026-12-12|H|Val d'Isère|GS
2026-12-13|H|Val d'Isère|SL
2026-12-17|H|Val Gardena|DH
2026-12-18|H|Val Gardena|SG
2026-12-19|H|Val Gardena|DH
2026-12-20|H|Alta Badia|GS
2026-12-21|H|Alta Badia|SL
2026-12-23|H|Madonna di Campiglio|SL
2026-12-28|H|Bormio|DH
2026-12-29|H|Bormio|SG
2027-01-02|H|Kranjska Gora|GS
2027-01-03|H|Kranjska Gora|SL
2027-01-09|H|Adelboden|GS
2027-01-10|H|Adelboden|SL
2027-01-15|H|Wengen|SG
2027-01-16|H|Wengen|DH
2027-01-17|H|Wengen|SL
2027-01-22|H|Kitzbühel|SG
2027-01-23|H|Kitzbühel|DH
2027-01-24|H|Kitzbühel|SL
2027-01-26|H|Schladming|GS
2027-01-27|H|Schladming|SL
2027-01-30|H|Chamonix – Les Houches|SL
2027-02-20|H|Garmisch-Partenkirchen|DH
2027-02-21|H|Garmisch-Partenkirchen|SG
2027-02-27|H|Saalbach|DH
2027-02-28|H|Saalbach|SG
2027-03-06|H|Kvitfjell|DH
2027-03-07|H|Kvitfjell|SG
2027-03-13|H|Åre|GS
2027-03-14|H|Åre|SL
2027-03-20|H|Sun Valley|DH
2027-03-21|H|Sun Valley|SG
2027-03-24|H|Sun Valley|GS
2027-03-25|H|Sun Valley|SL
2026-10-24|F|Sölden|GS
2026-11-14|F|Levi|SL
2026-11-21|F|Gurgl|SL
2026-11-28|F|Killington|GS
2026-11-29|F|Killington|SL
2026-12-11|F|Beaver Creek|DH
2026-12-12|F|Beaver Creek|DH
2026-12-13|F|Beaver Creek|SG
2026-12-18|F|St. Moritz|SG
2026-12-19|F|St. Moritz|SG
2026-12-20|F|St. Moritz|GS
2026-12-22|F|Courchevel|SL
2026-12-28|F|Dachstein West|GS
2026-12-29|F|Dachstein West|SL
2027-01-04|F|Flachau|GS
2027-01-05|F|Flachau|SL
2027-01-09|F|Val di Fassa|DH
2027-01-10|F|Val di Fassa|SG
2027-01-15|F|Cortina d'Ampezzo|DH
2027-01-16|F|Cortina d'Ampezzo|DH
2027-01-17|F|Cortina d'Ampezzo|SG
2027-01-19|F|Kronplatz|GS
2027-01-23|F|Jasná|GS
2027-01-24|F|Jasná|SL
2027-01-29|F|Kranjska Gora|GS
2027-01-30|F|Kranjska Gora|SL
2027-02-20|F|Lenzerheide|SG
2027-02-21|F|Lenzerheide|SG
2027-02-27|F|Garmisch-Partenkirchen|DH
2027-02-28|F|Garmisch-Partenkirchen|DH
2027-03-06|F|Soldeu|GS
2027-03-07|F|Soldeu|SL
2027-03-12|F|Kvitfjell|DH
2027-03-13|F|Kvitfjell|SG
2027-03-20|F|Sun Valley|DH
2027-03-21|F|Sun Valley|SG
2027-03-23|F|Sun Valley|GS
2027-03-25|F|Sun Valley|SL`;

const BIA = `2026-11-26|Kontiolahti|H|ind
2026-11-27|Kontiolahti|F|ind
2026-11-28|Kontiolahti|X|smr
2026-11-28|Kontiolahti|X|rel
2026-11-29|Kontiolahti|H|spr
2026-11-29|Kontiolahti|F|spr
2026-12-04|Hochfilzen|H|spr
2026-12-04|Hochfilzen|F|spr
2026-12-05|Hochfilzen|H|pur
2026-12-05|Hochfilzen|F|pur
2026-12-10|Le Grand-Bornand|F|spr
2026-12-11|Le Grand-Bornand|H|spr
2026-12-12|Le Grand-Bornand|H|pur
2026-12-12|Le Grand-Bornand|F|pur
2026-12-13|Le Grand-Bornand|H|mas
2026-12-13|Le Grand-Bornand|F|mas
2027-01-02|Pokljuka|H|spr
2027-01-02|Pokljuka|F|spr
2027-01-08|Ruhpolding|F|spr
2027-01-09|Ruhpolding|H|spr
2027-01-10|Ruhpolding|H|pur
2027-01-10|Ruhpolding|F|pur
2027-01-14|Antholz-Anterselva|H|ind
2027-01-15|Antholz-Anterselva|F|ind
2027-01-16|Antholz-Anterselva|X|smr
2027-01-16|Antholz-Anterselva|X|rel
2027-01-17|Antholz-Anterselva|H|mas
2027-01-17|Antholz-Anterselva|F|mas
2027-01-21|Nové Město|F|spr
2027-01-22|Nové Město|H|spr
2027-01-23|Nové Město|F|mas
2027-01-24|Nové Město|H|mas
2027-02-10|Otepää|X|rel|M
2027-02-12|Otepää|H|spr|M
2027-02-13|Otepää|F|spr|M
2027-02-14|Otepää|H|pur|M
2027-02-14|Otepää|F|pur|M
2027-02-16|Otepää|X|smr|M
2027-02-17|Otepää|H|ind|M
2027-02-18|Otepää|F|ind|M
2027-02-21|Otepää|H|mas|M
2027-02-21|Otepää|F|mas|M
2027-03-04|Oberhof|H|spr
2027-03-05|Oberhof|F|spr
2027-03-06|Oberhof|H|pur
2027-03-06|Oberhof|F|pur
2027-03-11|Östersund|F|ind
2027-03-12|Östersund|H|ind
2027-03-13|Östersund|X|smr
2027-03-13|Östersund|X|rel
2027-03-14|Östersund|H|mas
2027-03-14|Östersund|F|mas
2027-03-18|Oslo|H|spr
2027-03-19|Oslo|F|spr
2027-03-20|Oslo|H|pur
2027-03-20|Oslo|F|pur
2027-03-21|Oslo|H|mas
2027-03-21|Oslo|F|mas`;

// Cyclo-cross 2026-27 : Coupe du monde UCI (12 manches), Mondiaux d'Ostende, Superprestige et X2O Trofee
const CX = `2026-11-27|Ostrava|cx
2026-11-29|Tábor|cx
2026-12-13|Glasgow|cx
2026-12-19|Anvers|cx
2026-12-20|Coxyde|cx
2026-12-26|Gavere|cx
2026-12-27|Namur|cx
2026-12-29|Besançon|cx
2027-01-03|Zonhoven|cx
2027-01-17|Benidorm|cx
2027-01-23|Hamme|cx
2027-01-24|Hoogerheide|cx
2026-12-06|Ruddervoorde|sp
2026-12-25|Heusden-Zolder|sp
2026-12-30|Diegem|sp
2027-01-02|Gullegem|sp
2026-12-22|Hofstade|x2o
2026-12-23|Loenhout|x2o
2027-01-01|Baal|x2o
2027-02-07|Lille|x2o
2027-02-14|Bruxelles|x2o`;
// Fléchettes : Championnat du monde PDC 2026-27 (Ally Pally) et Premier League 2027. Heures de Paris.
const PDC = `2026-12-11|1er tour|E
2026-12-12|1er tour|AE
2026-12-13|1er tour|AE
2026-12-14|1er tour|E
2026-12-15|1er tour|AE
2026-12-16|1er tour|AE
2026-12-17|1er tour|AE
2026-12-18|1er tour|AE
2026-12-19|1er tour|AE
2026-12-20|2e tour|AE
2026-12-21|2e tour|AE
2026-12-22|2e tour|AE
2026-12-23|2e tour|AE
2026-12-27|3e tour|AE
2026-12-28|3e tour|AE
2026-12-29|3e et 4e tours|AE
2026-12-30|4e tour|AE
2027-01-01|Quarts de finale|AE
2027-01-02|Demi-finales|E
2027-01-03|Finale|F`;
const PL27 = `2027-02-04|Glasgow
2027-02-11|Berlin
2027-02-18|Newcastle
2027-02-25|Belfast
2027-03-04|Cardiff
2027-03-11|Nottingham
2027-03-18|Dublin
2027-03-25|Anvers
2027-04-01|Brighton
2027-04-08|Manchester
2027-04-15|Rotterdam
2027-04-22|Liverpool
2027-04-29|Birmingham
2027-05-06|Leeds
2027-05-13|Aberdeen
2027-05-20|Sheffield
2027-05-27|Londres`;
const DISC = { GS: 'Slalom géant', SL: 'Slalom', DH: 'Descente', SG: 'Super-G' };
const FMT = { ind: ['Individuel', 120], spr: ['Sprint', 75], pur: ['Poursuite', 50], mas: ['Mass start', 45], rel: ['Relais mixte', 75], smr: ['Single mixte', 40] };
const G = { H: 'messieurs', F: 'dames', X: '' };
const US = { 'Copper Mountain': 18, 'Beaver Creek': 18.5, 'Killington': 16, 'Sun Valley': 19 };
const FRV = new Set(["Val d'Isère", 'Courchevel', 'Chamonix – Les Houches', 'Le Grand-Bornand']);
const BIG = new Set(['Kitzbühel', 'Wengen', 'Sun Valley']);
// Heure de Paris "YYYY-MM-DD" + heure décimale -> ISO UTC (hiver = UTC+1)
const iso = (d, h) => new Date(`${d}T${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}:00+01:00`).toISOString();

export function winterEvents() {
  const out = [];
  for (const l of SKI.split('\n')) {
    const [d, g, v, k] = l.split('|');
    const tech = k === 'GS' || k === 'SL';
    let h = US[v] ?? (tech ? 10 : 11.5);
    const imp = BIG.has(v) && k === 'DH' ? 3 : FRV.has(v) || BIG.has(v) ? 2 : 1;
    out.push({ id: `ski-${d}-${g}-${k}`, c: 'skiwc', s: iso(d, h), dur: tech ? 270 : 90, title: `${DISC[k]} ${G[g]}${tech ? ' (2 manches)' : ''}`, imp, tag: 'Coupe du monde', tn: v, st: 'pre', approx: 1 });
  }
  const seen = {};
  for (const l of BIA.split('\n')) {
    const [d, v, g, f, m] = l.split('|');
    const n = (seen[d + v] = (seen[d + v] || 0) + 1);
    const h = n === 1 ? (f === 'mas' || f === 'pur' ? 12.75 : 14.25) : (f === 'mas' || f === 'pur' ? 15.25 : 16.75);
    const [lab, dur] = FMT[f];
    const imp = m ? (f === 'mas' || f === 'pur' ? 3 : 2) : v === 'Le Grand-Bornand' || f === 'mas' ? 2 : 1;
    out.push({ id: `bia-${d}-${g}-${f}`, c: m ? 'biamdx' : 'biawc', s: iso(d, h), dur, title: `${lab} ${G[g]}`.trim(), imp, tag: m ? 'Championnats du monde' : 'Coupe du monde', tn: m ? 'Mondiaux · Otepää' : v, st: 'pre', approx: 1 });
  }
  let rnd = 0;
  for (const l of CX.split('\n')) {
    const [d, v, k] = l.split('|');
    const wc = k === 'cx';
    if (wc) rnd++;
    const tag = wc ? `Coupe du monde · manche ${rnd}/12` : k === 'sp' ? 'Superprestige' : 'X2O Trofee';
    const imp = wc ? (v === 'Besançon' ? 2 : 1) : 1;
    out.push({ id: `cx-${d}-F`, c: wc ? 'cx' : 'cxo', s: iso(d, 13), dur: 60, title: 'Élite dames', imp, tag, tn: v, st: 'pre', approx: 1 });
    out.push({ id: `cx-${d}-H`, c: wc ? 'cx' : 'cxo', s: iso(d, 14.75), dur: 65, title: 'Élite messieurs', imp: wc ? Math.max(imp, 2) : 1, tag, tn: v, st: 'pre', approx: 1 });
  }
  for (const l of PDC.split('\n')) {
    const [d, r, k] = l.split('|');
    const big = /Quarts|Demi|Finale/.test(r);
    if (k.includes('A')) out.push({ id: `pdc-${d}-A`, c: 'pdcw', s: iso(d, 13.5), dur: 240, title: 'Session de l’après-midi', imp: big ? 2 : 1, tag: r, tn: 'Ally Pally', st: 'pre', approx: 1 });
    if (k.includes('E')) out.push({ id: `pdc-${d}-E`, c: 'pdcw', s: iso(d, 20), dur: 240, title: 'Session du soir', imp: big ? 3 : 2, tag: r, tn: 'Ally Pally', st: 'pre', approx: 1 });
    if (k === 'F') out.push({ id: `pdc-${d}-F`, c: 'pdcw', s: iso(d, 20), dur: 210, title: 'Finale', imp: 3, tag: r, tn: 'Ally Pally', st: 'pre', approx: 1 });
  }
  PL27.split('\n').forEach((l, i, a) => { const [d, v] = l.split('|'); const fin = i === a.length - 1;
    out.push({ id: `pdcpl-${d}`, c: 'pdcpl', s: iso(d, 20), dur: 240, title: fin ? 'Finals Night' : `Soirée ${i + 1}`, imp: fin ? 3 : 1, tag: fin ? 'Finale' : `Soirée ${i + 1}/16`, tn: v, st: 'pre', approx: 1 }); });
  out.push({ id: 'cx-wch-F', c: 'cx', s: iso('2027-01-30', 14.5), dur: 60, title: 'Élite dames', imp: 3, tag: 'Championnats du monde', tn: 'Mondiaux · Ostende', st: 'pre', approx: 1 });
  out.push({ id: 'cx-wch-H', c: 'cx', s: iso('2027-01-31', 15), dur: 65, title: 'Élite messieurs', imp: 3, tag: 'Championnats du monde', tn: 'Mondiaux · Ostende', st: 'pre', approx: 1 });
  return out;
}
