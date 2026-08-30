# LainaSuomi client

Interface web de la plateforme de financement LainaSuomi.

## Démarrage local

Depuis ce dossier :

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Le frontend est disponible sur `http://localhost:5173`.

## Configuration

`VITE_API_URL` indique l'URL du serveur API. En production, définir cette
variable avec l'URL HTTPS du backend avant le build.

```env
VITE_API_URL=https://api.example.com
```

## Pages

- `/` : accueil et simulateur ;
- `/demande` : formulaire en trois étapes (prérempli depuis le simulateur) ;
- `/suivi` : suivi d'un dossier ;
- `/mentions-legales` et `/confidentialite` : informations légales ;
- `/login` et `/admin` : espace équipe.

## Verification

```powershell
npm run build
npm run lint
```
