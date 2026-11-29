# Antre en ligne

**Un jeu de plateau « phygital » pour apprendre le numérique en s'amusant.**

Antre en ligne a été imaginé et fabriqué de A à Z par **la Numéri'Team**, un groupe de jeunes de 18 à 26 ans accompagnés par la Mission Locale et le PLIE du Vermandois, au Tiers-Lieu **La Co'Cotte**. Le projet fait partie d'**En Terre Connectée**, porté par l'**AVES** (Association Vermandois Emploi Solidarité). Au départ, ils n'avaient aucune expérience en conception de jeu, en développement ou en fabrication.

Le jeu associe un vrai plateau, fabriqué au FabLab, et une application web : les joueurs avancent sur le plateau avec leurs pions et leurs dés, et répondent aux défis sur leur téléphone.

- Voir le projet : <https://antreenligne.nelsonlab.fr/projet>
- Suivre la Numéri'Team : [Instagram](https://www.instagram.com/la_numeriteam_)

> Ce dépôt s'appelle encore `fruityfix`, le nom de travail du projet.

---

## Sommaire

1. [Comment se joue une partie](#comment-se-joue-une-partie)
2. [Ce qu'il faut pour reproduire le jeu](#ce-quil-faut-pour-reproduire-le-jeu)
3. [Installer l'application](#installer-lapplication)
4. [Le contenu du jeu](#le-contenu-du-jeu)
5. [Licence : ce que vous pouvez faire](#licence--ce-que-vous-pouvez-faire)
6. [Pour les développeurs](#pour-les-développeurs)

---

## Comment se joue une partie

- **2 à 4 joueurs** et **un animateur** (le maître du jeu).
- Sur le plateau : des pions personnalisés, deux dés et un chemin à suivre, en 3 phases.
- Chaque joueur ouvre le jeu sur son téléphone en scannant un QR code, puis choisit son personnage.
- Quand un joueur tombe sur une case, l'animateur lui donne depuis son interface un jeton :
  - **Question** : un QCM sur l'un des 4 thèmes du jeu ;
  - **Vrai ou Faux** : une affirmation sur la culture web, avec son explication ;
  - **Action** : un défi à réaliser pour de vrai sur un téléphone ou un ordinateur (faire une capture d'écran, ajouter un favori…), validé par l'animateur.
- L'animateur choisit à l'avance **le niveau de chaque joueur** : débutant, intermédiaire ou avancé.
- La partie se termine par un **combat contre le dragon** : une série de questions éclair, le « Burger de la mort ». Les joueurs décident s'ils attaquent ou non, et risquent de perdre des points.
- Un **écran commun** (télé ou vidéoprojecteur) affiche le défi en cours, pour que tout le monde suive.

## Ce qu'il faut pour reproduire le jeu

### Le plateau

| Élément | Détail |
|---|---|
| Plateau | 60 × 60 cm, gravé à la découpeuse laser sur un support de récupération |
| Pions et modules | Imprimés en 3D (environ 1 kg de filament) |
| Dés | Deux dés classiques |
| QR codes | Générés et imprimés depuis l'application (`/admin/qrcodes`) |
| Coût matériel | **Environ 20 €**, en utilisant de la récup, des fins de bobines et la peinture en stock |

> **Les fichiers de fabrication (SVG pour la découpe laser, STL pour l'impression 3D) seront bientôt ajoutés à ce dépôt.**

### L'application

- Un serveur avec **Docker**, accessible en ligne.
- Un téléphone par joueur, avec un navigateur web.
- Un ordinateur ou une tablette pour l'animateur.
- En option, une télé ou un vidéoprojecteur pour l'écran commun.

## Installer l'application

C'est ce que fait La Co'Cotte sur <https://antreenligne.nelsonlab.fr>. Les joueurs n'ont besoin que d'une connexion internet.

### Avec l'image Docker déjà construite

```bash
docker pull ghcr.io/mrnumerique/fruityfix:latest
docker run -d -p 3000:3000 --restart unless-stopped \
  -e STATE_DIR=/app/etat -v antre_etat:/app/etat \
  ghcr.io/mrnumerique/fruityfix:latest
```

### En construisant l'image vous-même

C'est la méthode à suivre si vous avez modifié le contenu du jeu.

```bash
git clone https://github.com/mrnumerique/fruityfix.git
cd fruityfix
docker build -t antreenligne .
docker run -d -p 3000:3000 --restart unless-stopped \
  -e STATE_DIR=/app/etat -v antre_etat:/app/etat \
  antreenligne
```

Placez ensuite l'application derrière votre reverse proxy habituel (Traefik, Caddy, Nginx…). Le fichier `docker-compose.yml` du dépôt montre un exemple avec Traefik.

> ⚠️ **L'interface de l'animateur (`/admin`) n'a pas de mot de passe.** Protégez `/admin` au niveau du reverse proxy (mot de passe, restriction d'adresse IP…).

### Le volume `/app/etat`

L'état de la partie (joueurs, scores, tirages déjà faits) est enregistré dans le dossier indiqué par `STATE_DIR`. Montez-le dans un volume Docker pour qu'une partie en cours survive à un redémarrage.

### Les pages de l'application

| Adresse | Pour qui | Rôle |
|---|---|---|
| `/` | Joueurs | Accueil et choix du joueur |
| `/game` | Joueurs | Le jeu sur le téléphone |
| `/admin` | Animateur | Créer les joueurs, donner les jetons, valider les actions, lancer la partie |
| `/admin/qrcodes` | Animateur | QR codes à imprimer |
| `/ecran` | Tout le monde | Écran commun à projeter |
| `/projet` | Tout le monde | Présentation du projet |

## Le contenu du jeu

Tout le contenu se trouve dans le dossier `data/`, sous forme de fichiers JSON faciles à lire.

| Dossier | Contenu | Nombre |
|---|---|---|
| `data/questions/` | QCM sur 4 thèmes : environnement numérique, se repérer sur internet, création de contenu, sécurité et confidentialité | 194 |
| `data/vrai-faux/` | Affirmations avec explication, sur 6 thèmes : origines, internet, jeux vidéo, matériel, IA, sécurité | 105 |
| `data/actions/` | Défis pratiques sur téléphone, sur ordinateur ou sur les deux | 66 |
| `data/dragon/` | Questions éclair du combat final | 100 |

Chaque question, affirmation et action a un niveau : `debutant`, `intermediaire` ou `avance`.

Exemple de question (`data/questions/`) :

```json
{
  "id": "env-num-01",
  "category": "environnement-numerique",
  "difficulty": "debutant",
  "text": "Qu'est-ce qu'un système d'exploitation ?",
  "answers": [
    { "id": "a", "label": "Le programme principal qui gère le matériel et les autres logiciels" },
    { "id": "b", "label": "Un logiciel de montage vidéo" },
    { "id": "c", "label": "Une pièce physique à l'intérieur de l'ordinateur" }
  ],
  "correctId": "a",
  "points": 10
}
```

Exemple de vrai ou faux (`data/vrai-faux/`) :

```json
{
  "id": "vf-mat-01",
  "category": "materiel-et-hardware",
  "difficulty": "debutant",
  "text": "Le QR code a été inventé en 2010 pour être scanné avec les smartphones.",
  "answer": false,
  "explanation": "Il a été inventé au Japon en 1994 pour suivre les pièces détachées dans les usines automobiles du groupe Toyota.",
  "points": 5
}
```

**Vous voulez adapter le jeu à un autre thème**, comme la recherche d'emploi ? Le contenu est séparé du code : il suffit de modifier ou de remplacer ces fichiers en gardant le même format, puis de reconstruire l'image Docker. La licence vous y autorise ; pensez seulement à citer les auteurs (voir ci-dessous).

## Licence : ce que vous pouvez faire

Antre en ligne est diffusé sous licence **[Creative Commons BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr)** (Attribution, Pas d'utilisation commerciale, Partage dans les mêmes conditions). Le texte complet est dans le fichier [`LICENSE`](./LICENSE).

| | |
|---|---|
| ✅ **Vous pouvez** | utiliser le jeu dans vos ateliers, l'installer, le copier et le partager, gratuitement. |
| ✅ **Vous pouvez** | le modifier et diffuser votre version : autres questions, autre thème, autre graphisme… |
| ☝️ **À condition de** | toujours citer les auteurs (voir ci-dessous), avec un lien vers ce dépôt, et d'indiquer si vous avez fait des modifications. |
| ☝️ **À condition de** | diffuser votre version modifiée sous la même licence (CC BY-NC-SA 4.0). |
| ❌ **Vous ne pouvez pas** | en faire un usage commercial : le vendre, le facturer ou l'intégrer à une prestation payante. |

**Mention à reprendre :**

> *Antre en ligne, créé par la Numéri'Team au Tiers-Lieu La Co'Cotte, dans le cadre du projet En Terre Connectée porté par l'AVES (Association Vermandois Emploi Solidarité). <https://github.com/mrnumerique/fruityfix>*

Vous avez adapté le jeu ? Racontez-le-nous : ouvrez une [issue sur ce dépôt](https://github.com/mrnumerique/fruityfix/issues) ou écrivez à la Numéri'Team sur [Instagram](https://www.instagram.com/la_numeriteam_).

## Pour les développeurs

### Technologies

- [Next.js 15](https://nextjs.org) (App Router) et React 19
- Tailwind CSS v4
- Pas de base de données : l'état de la partie est enregistré dans des fichiers JSON
- Image Docker construite et publiée sur GHCR par GitHub Actions à chaque push sur `main`

### Lancer en développement

```bash
npm install
npm run dev
```

L'application est accessible sur <http://localhost:3000>.

### Structure

```
src/app/
├── page.js          → Accueil et choix du joueur
├── game/            → Le jeu côté joueur
├── admin/           → Interface de l'animateur (et qrcodes/)
├── ecran/           → Écran commun
├── projet/          → Présentation du projet
└── api/             → Routes API (partie, scores, tirages, validations…)

data/
├── questions/       → QCM
├── vrai-faux/       → Vrai ou faux
├── actions/         → Défis pratiques
└── dragon/          → Questions du combat final
```

L'avancement du projet est suivi dans [ROADMAP.md](./ROADMAP.md).

---

*Antre en ligne, créé par la Numéri'Team au Tiers-Lieu La Co'Cotte, projet En Terre Connectée porté par l'AVES.*
