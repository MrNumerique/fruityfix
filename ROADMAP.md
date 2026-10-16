# FruityFix — Avancement du projet

## État actuel : Phase 3 complète ✓

---

## Phase 1 — Socle technique
> Objectif : avoir une base solide pour construire dessus.

- [x] Projet Next.js 15 / React 19 / Tailwind CSS v4
- [x] `GameContext` — état global (joueurs, gameState)
- [x] API `GET /api/game` + `POST /api/game` (persistance JSON)
- [x] Dockerfile (Node 20, build standalone)
- [x] Pipeline GitHub Actions → build & push GHCR (multi-arch amd64/arm64/arm/v7)
- [x] `CLAUDE.md` — contexte projet pour l'IA

---

## Phase 2 — Gestion de partie (admin + joueurs)
> Objectif : pouvoir démarrer une vraie partie avec de vrais joueurs.

- [x] Page d'accueil joueur — sélection d'identité (localStorage)
- [x] Interface admin `/admin` refactorisée (cartes joueurs)
  - [x] Créer / supprimer des joueurs (max 4)
  - [x] Attribuer / retirer des points manuellement
  - [x] Contrôle de la partie (démarrer / pause / terminer / reset avec modales)
  - [x] Token question et token action par joueur
  - [x] Niveau de difficulté par joueur (débutant / intermédiaire / avancé)
  - [x] Catégories d'action par joueur (téléphone / ordinateur)
  - [x] Validation des actions physiques directement sur la carte joueur
- [x] `GameProvider` au root layout — persistance complète dans `game.json`
- [x] Google Fonts supprimés (contrainte offline)
- [x] Favicon dragon 🐉
- [x] Modèle de données étendu (`pendingValidations`, `dragonParticipants`)

---

## Phase 3 — Système de quiz & actions
> Objectif : afficher des questions et actions aux joueurs, gérer les réponses.

- [x] Banque de questions par catégorie (`data/questions/`) — 4 fichiers thématiques
- [x] Banque d'actions (`data/actions/`) — téléphone, ordinateur, commun
- [x] API `/api/questions` + `/api/actions` — lecture des fichiers
- [x] API `/api/score` — mise à jour du score
- [x] API `/api/validations` — soumission et validation des actions physiques
- [x] Vue joueur `/game` — tirage aléatoire question ou action selon token
- [x] Filtrage par difficulté et catégorie au tirage
- [x] Feedback visuel réponse (vert/rouge) + attribution automatique des points
- [x] Toast si token absent ou aucune question disponible
- [x] Générateur de QR codes (`/admin/qrcodes`) — imprimable

---

## Phase 4 — Combat Dragon
> Objectif : conclure la partie avec un combat final.

- [x] Phase `dragon` — état de jeu dédié
- [x] Joueur choisit d'attaquer ou de passer
- [x] Admin voit les participants en temps réel
- [x] Résolution : dragon vaincu (pas de perte) ou dragon résiste (points perdus)
- [x] Classement final — seuls les participants au combat apparaissent
- [x] Page de classement final avec podium 🥇🥈🥉

---

## Phase 5 — Contenu
> Objectif : remplir le jeu avec des défis sur les thématiques numériques.

- [x] Questions par thématique (environnement numérique, internet, création de contenu, sécurité)
- [x] Actions téléphone, ordinateur, communes — niveaux débutant et intermédiaire
- [ ] Relecture et validation du contenu des questions
- [ ] Lier les actions aux cases du plateau physique (plan QR codes)

---

## Phase 6 — Finitions & déploiement Pi
> Objectif : le jeu tourne sans accroc sur le Raspberry Pi en conditions réelles.

- [ ] Vérifier l'absence de ressources externes (offline first)
- [ ] Test complet sur Raspberry Pi (WiFi AP + Docker)
- [ ] Optimisation mobile (UI joueur pensée pour écran vertical)
- [ ] Documentation de déploiement Pi (README mise à jour)
