# Audit de la page admin — points à traiter

Audit de `src/app/admin/page.js` du 21/11/2026. Mis à jour le 22/11/2026.

## À traiter

- [ ] **3. Score modifiable seulement point par point.** Les boutons − et + changent le score de 1. Pour retirer 10 points, il faut cliquer 10 fois.
  *Piste :* ajouter des boutons −5 / +5, ou permettre de saisir le score directement.

- [ ] **4. Limite de 4 joueurs vérifiée seulement dans la page.** Le serveur (`addPlayer` dans `src/app/api/game/route.js`) accepte un 5e joueur, par exemple si l'admin est ouvert dans deux onglets. Les couleurs des joueurs recommencent alors au bleu.
  *Piste :* refuser l'ajout côté serveur au-delà de 4 joueurs.

- [ ] **6. « Libérer session » ne met pas la page à jour tout de suite.** Le bouton appelle `/api/session` directement, sans passer par `GameContext`. Le statut « Connecté » reste affiché jusqu'au rafraîchissement suivant, soit 3 secondes au plus.
  *Piste :* passer par `GameContext`, ou relire l'état juste après l'appel.

- [ ] **12. Un seul composant de plus de 570 lignes.** Les fenêtres « Combat Dragon » et « Terminer » sont presque identiques.
  *Piste :* créer un composant « choisir des joueurs » commun aux deux fenêtres, et séparer la carte joueur et le panneau du dragon dans leurs propres composants.

## Laissé tel quel (décision)

- **2. Points proposés pour valider une action.** Le champ est toujours pré-rempli à 20 points, alors que les actions valent 15 (débutant) ou 25 (intermédiaire). Décision du 22/11/2026 : on garde ce fonctionnement, l'animateur ajuste à la main si besoin.

## Fait

- [x] **1. Suppression d'un joueur sans confirmation.** Une fenêtre de confirmation s'affiche maintenant avant la suppression.
- [x] **5. Restes d'un joueur supprimé.** Ses actions en attente et sa participation au dragon sont retirées avec lui.
- [x] **7. Classes CSS contradictoires** laissées par la conversion au style pixel.
- [x] **8. Fenêtres de confirmation** sans cadre pixel.
- [x] **9. Boutons −, + et ✕ trop petits** pour le doigt : ils font maintenant 44 px.
- [x] **10. Double sens de « En attente ».** Le statut du joueur affiche désormais « Connecté » ou « Pas connecté ».
- [x] **11. Emojis dans les boutons**, qui ne s'affichent pas sur tous les appareils.
- [x] **13. Commentaires inutiles** dans le JSX.

## Autres sujets en suspens (hors admin)

- **Admin sans mot de passe.** L'application est accessible sur internet (`antreenligne.nelsonlab.fr`). Décision : on laisse ouvert pour l'instant.
- **Routes joueur faciles à tricher.** `POST /api/score` accepte n'importe quel nombre de points, et `GET /api/game` expose les `sessionToken` des joueurs. Décision : on verra plus tard.
- **Documentation à jour à faire.** `README.md`, `CLAUDE.md` et `ROADMAP.md` parlent encore du Raspberry Pi, de l'image ghcr, de la route `/defi/[slug]` et du dossier `data/defis/`.
- **`data/game.json` versionné** avec une partie de test. Il devrait être ignoré, comme `screen.json` et `drawn.json`.
