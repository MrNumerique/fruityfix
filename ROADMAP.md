# FruityFix — Avancement du projet

## État actuel : Phase 6 en cours — relecture du contenu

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
  - [x] Token question, token action et token vrai/faux par joueur
  - [x] Niveau de difficulté par joueur (débutant / intermédiaire / avancé)
  - [x] Catégories d'action par joueur (téléphone / ordinateur)
  - [x] Validation des actions physiques directement sur la carte joueur
  - [x] Renommer un joueur en cours de partie + nom de personnage
- [x] `GameProvider` au root layout — persistance complète dans `game.json`
- [x] `POST /api/game` par opérations (`{ op, ... }`) appliquées côté serveur — l'admin n'écrase plus les connexions, scores et actions des joueurs
- [x] Écriture atomique de `game.json` (fichier temporaire + rename)
- [x] Google Fonts supprimés (contrainte offline)
- [x] Favicon dragon 🐉
- [x] Modèle de données étendu (`pendingValidations`, `dragonParticipants`)

---

## Phase 3 — Système de quiz, vrai/faux & actions
> Objectif : afficher des questions, vrai/faux et actions aux joueurs, gérer les réponses.

- [x] Banque de questions par catégorie (`data/questions/`) — 4 fichiers thématiques
- [x] Banque d'actions (`data/actions/`) — téléphone, ordinateur, commun
- [x] Banque de vrai/faux (`data/vrai-faux/`) — 6 fichiers thématiques, avec explication
- [x] API `/api/questions` + `/api/actions` + `/api/vrai-faux` — lecture des fichiers
- [x] API `/api/score` — mise à jour du score
- [x] API `/api/validations` — soumission et validation des actions physiques
- [x] Vue joueur `/game` — tirage aléatoire question, action ou vrai/faux selon token
- [x] Filtrage par difficulté et catégorie au tirage
- [x] Historique des tirages par joueur (`/api/drawn`) — pas de doublon pendant une partie, vidé au reset
- [x] Feedback visuel réponse (vert/rouge) + attribution automatique des points
- [x] Toast si token absent ou si tout le niveau a été tiré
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

## Phase 5 — Écran commun & identité
> Objectif : partager la partie sur un grand écran et lui donner son univers.

- [x] Page `/ecran` (télé / vidéoprojecteur) — affiche la question, l'action ou le vrai/faux en cours
- [x] API `/api/screen` — dernier tirage, vidé au reset
- [x] Nom du jeu « Antre en ligne » côté interface
- [x] Noms de personnage affichés sur `/game`, `/ecran` et le classement final

---

## Phase 6 — Contenu
> Objectif : remplir le jeu avec des défis sur les thématiques numériques.

- [x] Questions par thématique (environnement numérique, internet, création de contenu, sécurité)
- [x] Actions téléphone, ordinateur, communes — niveaux débutant et intermédiaire
- [x] Vrai/faux — 105 affirmations, 35 par niveau (6 thèmes : origines, internet, jeux vidéo, matériel, IA, sécurité)
- [ ] Relecture et validation du contenu des questions
- [ ] Relecture des vrai/faux — en priorité les 39 nouvelles affirmations et les versions « faussées »
- [ ] Lier les actions aux cases du plateau physique (plan QR codes)

---

## Phase 7 — Finitions & déploiement Pi
> Objectif : le jeu tourne sans accroc sur le Raspberry Pi en conditions réelles.

- [ ] Vérifier l'absence de ressources externes (offline first)
- [ ] Test complet sur Raspberry Pi (WiFi AP + Docker), avec l'écran commun
- [ ] Optimisation mobile (UI joueur pensée pour écran vertical)
- [ ] Documentation de déploiement Pi (README mise à jour)
