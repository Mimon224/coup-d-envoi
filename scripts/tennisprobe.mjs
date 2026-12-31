// Diagnostic tennis ESPN : structure des tournois / groupings / matchs.
const H = { 'user-agent': 'coup-d-envoi (usage perso)' };
const j = async u => { const r = await fetch(u, { headers: H }); console.log('\n###', r.status, u); return r.ok ? r.json() : null; };
for (const tour of ['atp', 'wta']) {
  for (const d of ['', '?dates=20270102', '?dates=20270105', '?dates=20270120']) {
    const x = await j(`https://site.api.espn.com/apis/site/v2/sports/tennis/${tour}/scoreboard${d}`);
    if (!x) continue;
    const L = x.leagues?.[0]; console.log('league', L?.name, 'calendar', JSON.stringify(L?.calendar)?.slice(0, 1500));
    for (const ev of x.events || []) {
      console.log('EVENT', ev.id, ev.name, ev.date, ev.endDate, 'major:', ev.major, JSON.stringify(ev.venue || ev.competitions?.[0]?.venue)?.slice(0, 150));
      console.log('  keys', Object.keys(ev).join(','));
      for (const g of ev.groupings || []) {
        console.log('  GROUP', g.grouping?.slug, g.grouping?.displayName, (g.competitions || []).length);
        const c = (g.competitions || [])[0]; if (c) console.log('   ex', JSON.stringify(c).slice(0, 1800));
      }
    }
  }
}
