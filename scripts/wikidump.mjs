const H = { headers: { 'user-agent': 'coup-d-envoi/1.0 (usage perso)' } };
for (const q of ['2026–27 Superprestige', '2026–27 X2O', 'Superprestige 2026', 'X2O Badkamers Trophy 2026']) {
  const r = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=5&format=json`, H); console.log(q, '→', JSON.stringify((await r.json())[1]));
}
for (const q of ['Superprestige 2026-2027', 'X2O Badkamers Trofee 2026-2027']) {
  const r = await fetch(`https://nl.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=5&format=json`, H); console.log('nl:', q, '→', JSON.stringify((await r.json())[1]));
}
const p = '2026–27_UCI_Cyclo-cross_World_Cup';
const t = (await (await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(p)}&prop=wikitext&format=json&formatversion=2`, H)).json()).parse.wikitext;
const i = t.indexOf('====World Cup Standings===='); const k = t.indexOf('\n|-', t.indexOf('[[Grand Pr', i)); console.log(t.slice(k, k + 1500));
const e = t.indexOf('===Elite Men==='); console.log(t.slice(e, e + 1400));
