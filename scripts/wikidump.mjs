const p = '2026–27_Biathlon_World_Cup';
const r = await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(p)}&prop=wikitext&format=json&formatversion=2`, { headers: { 'user-agent': 'coup-d-envoi/1.0 (usage perso)' } });
const t = (await r.json()).parse?.wikitext || '';
console.log('TITRES:', [...t.matchAll(/^(==+)\s*([^=]+?)\s*==+/gm)].map(m => m[1].length + ':' + m[2]).join(' | '));
for (const re of [/==\s*Men\s*==/, /==\s*Women\s*==/, /Standings/]) { const i = t.search(re); console.log(`\n--- ${re} @${i}\n` + (i >= 0 ? t.slice(i, i + 2600) : '')); }
