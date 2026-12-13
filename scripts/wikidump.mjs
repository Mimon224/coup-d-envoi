// Diagnostic : affiche des extraits du wikitexte de pages Wikipédia.
const pages = ['2027_PDC_World_Darts_Championship', '2026–27_Biathlon_World_Cup', '2026–27_FIS_Alpine_Ski_World_Cup'];
for (const p of pages) {
  const r = await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(p)}&prop=wikitext&format=json&formatversion=2`, { headers: { 'user-agent': 'coup-d-envoi/1.0 (usage perso)' } });
  const j = await r.json(); const t = j.parse?.wikitext || '';
  console.log(`\n##### ${p} : ${t.length} car.`);
  const show = (re, n = 1800) => { const i = t.search(re); if (i >= 0) console.log(`--- ${re} @${i}\n` + t.slice(i, i + n)); else console.log(`--- ${re} introuvable`); };
  if (p.includes('Darts')) { show(/TeamBracket/); show(/RD2-team01/, 600); show(/==\s*Final\s*==/, 900); }
  else { show(/==\s*Calendar|==\s*Men/); show(/==\s*Standings|Overall/); show(/flagathlete|flagIOCathlete/, 900); }
}
