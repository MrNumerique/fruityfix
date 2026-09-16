# FruityFix — Avancement du projet

## État actuel : Socle technique ✓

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
- [x] Interface admin `/admin`
  - [x] Créer / supprimer des joueurs
  - [x] Attribuer / retirer des points manuellement
  - [x] Contrôle de la partie (démarrer / pause / reset)
- [x] `GameProvider` déplacé au root layout (accès global)
- [x] Google Fonts supprimés (contrainte offline)
- [ ] Vue joueur `/game` — affichage nom + score + question en cours + réponses possibles
- [ ] Modèle de données étendu (`pendingValidations`)

---

## Phase 3 — Système de quiz
> Objectif : afficher des questions aux joueurs et gérer les réponses.

- [ ] Structure des questions (`data/questions.json`) — question, réponses, bonne réponse, points
- [ ] API `/api/questions` — lecture des questions
- [ ] Vue joueur `/game` — affichage de la question active avec les réponses possibles
- [ ] Logique de réponse — validation, attribution des points, passage à la question suivante
- [ ] API `/api/score` — mise à jour du score d'un joueur
- [ ] Contrôle admin — choisir / avancer la question active
- [ ] Générateur de QR codes — un QR code par question encodant son `id`, affichable et imprimable depuis l'admin

---

## Phase 4 — Contenu
> Objectif : remplir le jeu avec des défis sur les thématiques numériques.

- [ ] Définir les thématiques (ex. sécurité, email, réseaux sociaux, vie privée…)
- [ ] Écrire les premiers défis par thématique
- [ ] Lier les défis aux cases du plateau physique (plan QR codes)

---

## Phase 5 — Finitions & déploiement Pi
> Objectif : le jeu tourne sans accroc sur le Raspberry Pi en conditions réelles.

- [ ] Vérifier l'absence de ressources externes (offline first)
- [ ] Test complet sur Raspberry Pi (WiFi AP + Docker)
- [ ] Optimisation mobile (UI joueur pensée pour écran vertical)
- [ ] Documentation de déploiement Pi (README mise à jour)
