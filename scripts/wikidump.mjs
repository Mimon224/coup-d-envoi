const pages = ['2026–27_UCI_Cyclo-cross_World_Cup', '2026–27_Superprestige', '2026–27_X2O_Badkamers_Trophy'];
for (const p of pages) {
  const r = await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(p)}&prop=wikitext&format=json&formatversion=2&redirects=1`, { headers: { 'user-agent': 'coup-d-envoi/1.0 (usage perso)' } });
  const j = await r.json(); const t = j.parse?.wikitext || ''; console.log(`\n##### ${p} : ${t.length} car. ${j.error ? j.error.info : ''}`);
  console.log('TITRES:', [...t.matchAll(/^(==+)\s*([^=]+?)\s*==+/gm)].map(m => m[1].length + ':' + m[2]).join(' | '));
  for (const re of [/Men'?s? elite|==\s*Men/i, /standings|ranking/i]) { const i = t.search(re); if (i >= 0) console.log(`--- ${re} @${i}\n` + t.slice(i, i + 1600)); }
}
