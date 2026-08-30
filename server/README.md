# LainaSuomi API

API Express pour les demandes de financement et leur suivi.

## Architecture

Le point d'entrée est `server.js`. Les routes, contrôleurs, middlewares et le modèle MongoDB sont séparés.

En production, `JWT_SECRET` doit contenir au moins 32 caractères. `ADMIN_EMAIL` est obligatoire.

Depuis ce dossier :

```powershell
npm install
Copy-Item .env.example .env
npm start
```

Le serveur écoute par défaut sur `http://localhost:5000`.

MongoDB doit être accessible à l'adresse indiquée par `MONGO_URI`.

## Variables d'environnement

- `PORT` : port HTTP du serveur ;
- `MONGO_URI` : URI MongoDB ;
- `JWT_SECRET` : secret long et aléatoire pour les tokens admin ;
- `ADMIN_EMAIL` : adresse de connexion administrateur ;
- `ADMIN_PASSWORD_HASH` : hash bcrypt du mot de passe administrateur ;
- `CLIENT_ORIGINS` : origines frontend autorisées, séparées par des virgules ;
- `EMAIL_USER` / `EMAIL_PASS` : identifiants SMTP (optionnels) pour confirmer une demande ;
- `EMAIL_NOTIFY_TO` : destinataire des alertes équipe (par défaut `EMAIL_USER`).

Ne versionnez jamais `.env` et n'utilisez pas les valeurs d'exemple en production.

## Routes principales

- `GET /api` : disponibilité de l'API ;
- `GET /api/health` : état de l'API et de MongoDB ;
- `POST /api/loans` : création publique d'une demande ;
- `GET /api/loans/:id?email=...` : suivi public d'un dossier ;
- `POST /api/admin/login` : connexion administrateur ;
- `GET /api/admin/loans` : liste protégée des demandes ;
- `PATCH /api/admin/loans/:id/status` : modification protégée du statut ;
- `DELETE /api/admin/loans/:id` : suppression protégée d'une demande.

## Vérification

```powershell
node --check server.js
Invoke-RestMethod http://localhost:5000/api/health
```

En production, utilisez HTTPS, une base MongoDB protégée et des secrets propres à l'environnement.

## Déploiement Render

Le fichier `../render.yaml` décrit les deux services Render : l'API et le frontend statique.

1. Créez une base MongoDB Atlas et copiez l'URI.
2. Générez le hash administrateur :

```powershell
node scripts/hash-password.js "votre-mot-de-passe-admin"
```

3. Sur Render, importez le blueprint `render.yaml`, puis renseignez `MONGO_URI`, `ADMIN_EMAIL` et `ADMIN_PASSWORD_HASH`. Les e-mails (`EMAIL_USER`, `EMAIL_PASS`, `EMAIL_NOTIFY_TO`) sont optionnels.

Après création des services, vérifiez `https://lainasuomi-api.onrender.com/api/health` avant d'utiliser le frontend.
