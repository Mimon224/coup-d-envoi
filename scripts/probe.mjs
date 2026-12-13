// Teste des sources candidates et affiche statut + extrait (diagnostic, lancé à la main).
const URLS = process.argv.slice(2).length ? process.argv.slice(2) : [
  'https://api-live.euroleague.net/v1/schedules?seasonCode=E2026',
  'https://api-live.euroleague.net/v1/standings?seasonCode=E2026',
  'https://api-live.euroleague.net/v3/competitions/E/seasons/E2026/games',
  'https://api-live.euroleague.net/v3/competitions/E/seasons/E2026/rounds',
  'https://feeds.incrowdsports.com/provider/euroleague-feeds/v2/competitions/E/seasons/E2026/games',
  'https://feeds.incrowdsports.com/provider/euroleague-feeds/v3/competitions/E/seasons/E2026/standings',
  'https://site.api.espn.com/apis/site/v2/sports/basketball/euroleague/scoreboard',
  'https://site.api.espn.com/apis/site/v2/sports/rugby/270559/scoreboard',
  'https://site.api.espn.com/apis/site/v2/sports/rugby/271937/scoreboard',
  'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard',
  'https://en.wikipedia.org/w/api.php?action=parse&page=2027_PDC_World_Darts_Championship&prop=sections&format=json',
];
for (const u of URLS) {
  try {
    const r = await fetch(u, { headers: { 'user-agent': 'coup-d-envoi (usage perso)', accept: 'application/json' } });
    const t = await r.text();
    console.log(`\n=== ${r.status} ${u}\n${t.slice(0, URLS.length <= 2 ? 3500 : 700).replace(/\s+/g, ' ')}`);
  } catch (e) { console.log(`\n=== ERR ${u} ${e.message}`); }
}
