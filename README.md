# Lifefit

Application fitness **mobile-first** (React + Vite) pilotée par une **API Node.js / TypeScript** et une base **MongoDB**. Les écrans reprennent la direction artistique des maquettes : thème sombre, vert néon, cartes arrondies, navigation inférieure à cinq onglets.

## Structure

- `client/` — interface React (écrans Accueil, Entraînements, Nutrition, Onboarding, Progress, Profil, Auth).
- `server/` — Express + Mongoose (auth, données écrans, nutrition, workout logs, metrics de progression, profil utilisateur).
- `DELIVERY_CHECKLIST.md` — checklist de vérification finale avant rendu.

## Authentification (nouveau)

- JWT avec endpoints : `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
- Refresh token rotatif : `POST /api/auth/refresh` et révocation via `POST /api/auth/logout`.
- Les endpoints `GET /api/screens/:key` sont maintenant protégés (`Authorization: Bearer <token>`).
- Le client gère la session (access + refresh en localStorage), protège les routes et redirige vers `/auth` si non connecté.

## Fonctionnalités produit incluses

- **Auth complète**: inscription, connexion, session persistée, refresh automatique, logout.
- **Profil & objectifs**: mise à jour des objectifs calories/macros, pas, hydratation, poids cible et fréquence d'entraînement.
- **Nutrition**: ajout/suppression de repas, total journalier calories/macros, progression vers objectifs.
- **Workouts**: log d'entraînement (durée, intensité, calories), historique récent et suppression.
- **Progression corporelle**: ajout de métriques (poids/bodyfat/muscle), résumé hebdomadaire et historique.
- **Design mobile-first**: UI sombre néon, bottom navigation et cartes inspirées des maquettes.

## Endpoints API métier

- `GET/PUT /api/profile`
- `GET /api/nutrition/summary`
- `POST /api/meals`
- `DELETE /api/meals/:id`
- `GET /api/workouts/logs`
- `POST /api/workouts/logs`
- `DELETE /api/workouts/logs/:id`
- `GET /api/progress/summary`
- `GET /api/progress/metrics`
- `POST /api/progress/metrics`

## Prérequis

- Node.js 20+
- MongoDB en local (par défaut `mongodb://127.0.0.1:27017/lifefit`) ou URI personnalisée.

## Démarrage

### 1. Base de données

Démarrez MongoDB, puis copiez la configuration serveur :

```bash
cd server
copy .env.example .env
npm install
npm run dev
```

Le serveur écoute sur **http://localhost:4000** et insère les documents manquants au premier lancement.
Définissez une vraie valeur `JWT_SECRET` dans `.env`.

### 2. Client

Dans un second terminal :

```bash
cd client
npm install
npm run dev
```

Ouvrez **http://localhost:5173**. Le proxy Vite redirige `/api` vers le port 4000.

- **Accueil** — `/`
- **Onboarding** (écran bienvenue) — `/welcome`
- **Entraînements** — `/workouts`
- **Nutrition** — `/nutrition`

### Commandes racine (optionnel)

Depuis la racine du projet :

```bash
npm run dev:server
npm run dev:client
npm run build
```

### Production build client

```bash
cd client
npm run build
npm run preview
```

Pour appeler une API hébergée ailleurs, définissez `VITE_API_BASE` (URL absolue, sans slash final).

## Contenu dynamique & HTML

- Les textes, chiffres, listes de repas et **HTML** de la carte « AI Insight » viennent de MongoDB via l’API.
- Les images utilisent des **URLs externes** (Unsplash) définies dans `server/src/seed/defaultPayloads.ts`. Vous pouvez les remplacer par vos propres liens ou héberger des fichiers statiques.

## Robustesse API

- Gestion centralisée des erreurs non prévues (réponse `500` JSON).
- Wrapping des handlers async pour éviter les promesses rejetées non gérées.
- Limite de payload JSON fixée à `100kb`.
- Secret JWT obligatoire via variable d'environnement (`JWT_SECRET`).

## Alternative MySQL / Java

Ce dépôt implémente la variante **Node + MongoDB** demandée. Pour **MySQL** ou **Spring**, gardez le même contrat JSON (`GET /api/screens/home|nutrition|workouts|onboarding`) et réimplémentez la couche persistance côté serveur.
