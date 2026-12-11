# Coup d'envoi

Le calendrier de tous les sports à regarder, en web app pour iPhone.

- **Données réelles** : foot (Ligue 1, Premier League, Liga, Serie A, Bundesliga, LDC, Ligue Europa, Ligue Conférence), NBA, NFL, NHL (via ESPN, avec logos, scores et classements) et F1 (via Jolpica). Aucune clé API.
- **Autres sports** (tennis, fléchettes, rugby, cyclisme, WRC, MotoGP, badminton, ping) : les grands rendez-vous viennent du calendrier des saisons, sans le détail match par match pour l'instant.
- Les données sont mises à jour **toutes les 20 minutes** par GitHub Actions, qui republie le site sur GitHub Pages.

## Mise en route (une seule fois)

1. Dans le dépôt sur GitHub : **Settings → Pages → Build and deployment → Source : « GitHub Actions »**.
2. Onglet **Actions** : si GitHub le demande, autorise les workflows, puis ouvre « Mise à jour des données » → **Run workflow**.
3. Au bout de 1 à 2 minutes, l'appli est en ligne sur `https://<ton-pseudo>.github.io/coup-d-envoi/`.

## Sur l'iPhone

Ouvre l'adresse dans **Safari** → bouton Partager → **Sur l'écran d'accueil**. L'appli s'ouvre alors en plein écran avec son icône, et reste consultable hors ligne avec les dernières données.

## Bon à savoir

- GitHub met en pause les tâches planifiées d'un dépôt sans activité depuis 60 jours : un mail prévient, il suffit de cliquer pour réactiver.
- Les données ESPN ne sont pas une API officiellement documentée et Jolpica est un projet communautaire : si une source tombe, l'appli garde les dernières données reçues.
- Pour tester en local : `node scripts/fetch.mjs site/data` puis `npx serve site`.
