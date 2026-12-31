// Diagnostic tennis ESPN : rounds par tableau, ordre des ids, classements.
const H = { 'user-agent': 'coup-d-envoi (usage perso)' };
const j = async u => { const r = await fetch(u, { headers: H }); console.log('\n###', r.status, u); return r.ok ? r.json() : null; };
for (const d of ['20270102', '20270105', '20270120', '20261210']) {
  const x = await j(`https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard?dates=${d}`); if (!x) continue;
  for (const ev of x.events || []) for (const g of ev.groupings || []) {
    if (!/singles/.test(g.grouping?.slug)) continue;
    const by = {};
    for (const c of g.competitions) { const k = c.round?.id + ':' + c.round?.displayName + ':' + (c.type?.text||''); (by[k] = by[k] || []).push(c); }
    console.log('EV', ev.name, g.grouping.slug, Object.entries(by).map(([k, v]) => k + '=' + v.length + ' ids ' + v.slice(0,3).map(c=>c.id+'('+c.competitors.map(p=>(p.athlete?.shortName||'?')+(p.curatedRank?'#'+p.curatedRank.current:'')+(p.winner?'W':'')).join(' v ')+')').join(' ')).join(' | '));
  }
}
for (const u of ['https://site.api.espn.com/apis/site/v2/sports/tennis/atp/rankings', 'https://site.api.espn.com/apis/site/v2/sports/tennis/wta/rankings', 'https://sports.core.api.espn.com/v2/sports/tennis/leagues/atp/rankings']) {
  const x = await j(u); if (x) console.log(JSON.stringify(x).slice(0, 1500));
}
