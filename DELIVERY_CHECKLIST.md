# Lifefit - Checklist de livraison

## 1) Vérification technique avant rendu

- [ ] `npm --prefix server install`
- [ ] `npm --prefix client install`
- [ ] `npm run build` (à la racine)
- [ ] API accessible sur `http://localhost:4000/api/health`
- [ ] Client accessible sur `http://localhost:5173`
- [ ] Parcours démo fonctionnel: inscription -> connexion -> nutrition/workout/progress -> logout

## 2) Vérification sécurité/propreté

- [ ] Aucun secret commité (`.env` non versionné)
- [ ] `server/.env.example` complet et à jour
- [ ] `node_modules` absent du dépôt distant
- [ ] README à jour (setup, endpoints, stack)

## 3) Rendu demandé par le professeur

- [ ] Vidéo MP4 <= 3 minutes prête
- [ ] La vidéo présente: objectif, méthodologie, principaux résultats
- [ ] Code poussé sur GitHub
- [ ] Enseignant invité en collaborateur sur le dépôt

## 4) Contenu recommandé pour la vidéo (ordre simple)

1. Contexte + objectif du projet (20-30s)
2. Architecture (front React, API Node/TS, MongoDB) (40-50s)
3. Démonstration utilisateur (auth + 2 ou 3 fonctionnalités) (90-110s)
4. Résultats et limites/axes d'amélioration (20-30s)
