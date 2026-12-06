# Capsules vocales — format du script et fichiers produits

Outil de l'administrateur : `/admin/capsules` (page réservée, non indexée, jamais pré-rendue). Le professeur charge le
script d'une capsule vidéo écrit **scène par scène**, le lit sur un prompteur qui surligne le texte à vitesse réglable,
enregistre sa voix scène par scène, puis télécharge un `.zip` (audios + durées mesurées). Tout se passe dans le
navigateur : rien n'est envoyé sur le réseau, les prises restent sur l'appareil (IndexedDB).

Ce document décrit ce qu'une autre session doit produire (le script JSON) et ce qu'elle recevra en retour (le `.zip`).
Code : `src/lib/capsules/script.ts` (lecture, validation, rythme), `src/lib/capsules/zip.ts`,
`src/components/capsules/CapsulesVocales.tsx`.

## 1. Le script (JSON)

```json
{
  "version": 1,
  "titre": "Le domaine de définition",
  "niveau": "5e (6h)",
  "chapitre": "limites-et-asymptotes",
  "etape": "domaine-operations",
  "scenes": [
    { "id": 1, "titre": "Accroche",
      "ecran": "Une calculatrice qui affiche « Erreur » pour 1 ÷ 0 puis pour √(−4).",
      "texte": "Imagine que tu demandes à ta calculatrice : un divisé par zéro. [1s] Elle refuse. Et la racine carrée de moins quatre ? [1s] Elle refuse aussi." },
    { "id": 2, "titre": "C'est quoi dom f ?",
      "ecran": "« dom f = ensemble des x pour lesquels on peut calculer f(x) » ; le sigle CE apparaît.",
      "texte": "Le domaine de f, qu'on écrit dom f, c'est l'ensemble de tous les x pour lesquels on peut calculer f de x. [1.5s] Chacune de ces opérations impose une condition d'existence, qu'on abrège C E." }
  ]
}
```

| Champ | Obligatoire | Règle |
| --- | --- | --- |
| `version` | oui | vaut exactement `1` (nombre). |
| `titre` | conseillé | titre de la capsule (texte). Sert à l'identifiant et au nom du `.zip`. |
| `niveau` | non | texte libre (« 5e (6h) »), affiché seulement. |
| `chapitre` | conseillé | slug du chapitre du site (`limites-et-asymptotes`). Sert à l'identifiant. |
| `etape` | conseillé | id de l'étape (section) du chapitre (`domaine-operations`). Sert à l'identifiant. |
| `scenes` | oui | liste NON vide de scènes, dans l'ordre de la vidéo. |
| `scenes[].id` | oui | entier ≥ 1, UNIQUE dans le script. Donne le nom du fichier audio (`scene-01`…). |
| `scenes[].titre` | oui | texte non vide (onglet de la scène, `durees.json`). |
| `scenes[].ecran` | non | rappel de ce qui est À L'ÉCRAN pendant la scène, affiché au-dessus du prompteur. Texte BRUT : pas de HTML, pas de Markdown, pas de KaTeX (les symboles Unicode `√ ÷ ≠ ≥ ∪ ∞ −` sont bienvenus). |
| `scenes[].texte` | oui | texte à DIRE, avec des pastilles de silence (ci-dessous). Doit contenir au moins un mot. |

Un champ inconnu est ignoré. Un script invalide est refusé avec la liste des problèmes (en français) et ne change rien
à ce qui était chargé. Messages possibles : JSON mal formé, `version` ≠ 1, `scenes` vide, `id` non entier / < 1 /
en double, `titre` ou `texte` vide, pastille mal formée, scène sans aucun mot.

### Pastilles de silence `[Xs]`

- `[1s]`, `[0.8s]`, `[1.5s]` : un silence de X secondes, **non lu**, affiché en pastille « ⏸ 1,5 s ».
- Point décimal (`[1.5s]`, jamais `[1,5s]`), suivi de `s`, sans espace à l'intérieur, et **séparée des mots par des
  espaces** (`zéro. [1s] Elle` — jamais `zéro.[1s]`).
- Durée strictement positive, 30 s au plus.
- La durée est EXACTE, indépendante de la vitesse du prompteur : c'est le temps laissé à l'élève pour lire l'écran.
- Tout `[` ou `]` qui n'est pas une pastille bien formée est refusé (« pastille mal formée »).

### Règles d'écriture du `texte`

Le `texte` est lu à voix haute tel quel par le professeur : il doit se DIRE sans réfléchir.

- **Formules écrites en toutes lettres**, comme on les prononce : « f de x égale racine de deux x plus six, divisée par
  x moins un », « x supérieur ou égal à moins trois », « l'intervalle fermé en moins trois, ouvert en un ». Jamais de
  symbole (`√`, `≥`, `∪`, `f(x)`, `1/2`) ni de chiffres à décoder dans le texte à dire ; les symboles vont dans `ecran`.
- Nombres en lettres quand ils se disent (« moins quatre », « deux x ») ; les sigles épelés espacés (« C E »).
- Phrases courtes, une idée par phrase ; la ponctuation règle le rythme (voir le modèle ci-dessous) : `.` `!` `?` `…`
  donnent une vraie respiration, `:` `;` une moyenne, `,` une petite.
- Une pastille `[1s]` à `[1.5s]` après chaque moment où l'élève doit regarder l'écran (formule qui apparaît, résultat).
- Tutoiement de l'élève (« Imagine que tu… ») : la capsule s'adresse aux élèves.
- Une scène = un écran de l'animation ; viser 10 à 30 secondes par scène.

### Identifiant du script

Les prises sont rangées sous un identifiant, pour que les prises de deux capsules ne se mélangent jamais :

- `chapitre/etape/slug-du-titre` quand `chapitre`, `etape` et `titre` sont tous donnés
  (`limites-et-asymptotes/domaine-operations/le-domaine-de-definition`) ;
- sinon `h-<hachage>` (FNV-1a 32 bits) du script relu (titre, niveau, chapitre, étape et scènes).

Conséquence : avec `chapitre` + `etape` + `titre`, corriger le texte d'une scène GARDE les prises déjà faites (la liste
des prises signale alors « Le texte de cette scène a changé depuis la prise ») ; changer le titre, le chapitre ou
l'étape repart de zéro. Sans eux, la moindre modification du script repart de zéro. Le dernier script chargé est
retenu dans le navigateur et revient au rechargement de la page.

## 2. Le modèle de rythme (prompteur)

Identique au prototype validé par le professeur ; les durées estimées servent de **cible** pour l'animation.

- Vitesse réglable de 90 à 190 mots/min (pas de 5, défaut 140) ; `k = wpm / 150`.
- Le texte est coupé aux espaces ; chaque morceau est un « mot » (ponctuation collée comprise ; un `?` isolé, comme dans
  « quatre ? », compte comme un mot de 0 lettre).
- Durée d'un mot : `(0,065 × n + 0,15) / k`, n = nombre de lettres et chiffres (`\p{L}`, `\p{N}`) du mot.
- Silence après le mot : `0,55 / k` s'il finit par `.` `!` `?` `…` ; `0,35 / k` par `:` `;` ; `0,25 / k` par `,` ; puis
  `0,1 / k` de plus après une fin de phrase (`.` `!` `?` `…`).
- Pastille `[Xs]` : X secondes exactes, quelle que soit la vitesse.
- Durée estimée d'une scène = somme de tout cela ; durée de la capsule = somme des scènes.

Exemple (scène 1 ci-dessus) : ≈ 16,4 s à 140 mots/min, ≈ 12,6 s à 190 mots/min.

## 3. L'enregistrement

- Compte à rebours 3-2-1 (900 ms par chiffre), puis l'enregistreur (`MediaRecorder`, morceaux de 250 ms) démarre EN
  MÊME TEMPS que le surlignage ; à la fin du texte (durée estimée + 0,3 s), 0,6 s de silence puis arrêt.
- **Durée mesurée** = `performance.now()` entre le démarrage et l'arrêt de l'enregistreur, **temps de pause exclu**
  (la pause met l'enregistreur en pause : l'audio ne contient pas ce temps-là). Elle n'est pas lue dans le fichier audio.
- Format : le premier accepté par le navigateur parmi `audio/webm;codecs=opus`, `audio/mp4`, `audio/ogg;codecs=opus`
  (sinon celui par défaut). Chrome / Android / Firefox : WebM (Opus) ; Safari (iPhone) : MP4 (AAC).
- Une seule prise gardée par scène : la dernière (« Refaire » la supprime ; « Arrêter » abandonne la prise en cours).

## 4. Le `.zip` téléchargé

Nom : `capsule-<slug>-voix.zip`, slug tiré du `titre` (sans accents, minuscules, tirets), à défaut de l'identifiant.
Archive « stored » (sans compression), noms en UTF-8. Contenu :

- `scene-01.webm`, `scene-02.webm`… — une prise par scène enregistrée (la dernière). **Numéro = `id` de la scène** sur
  deux chiffres (au moins : `scene-120` pour l'id 120), PAS sa position dans la liste. Extension selon le format reçu :
  `webm`, `m4a` (MP4/AAC) ou `ogg`. Les scènes pas encore enregistrées sont simplement absentes.
- `durees.json` :

```json
{
  "titre": "Le domaine de définition",
  "chapitre": "limites-et-asymptotes",
  "etape": "domaine-operations",
  "wpm": 140,
  "prises": [
    { "scene": 1, "titre": "Accroche", "fichier": "scene-01.webm", "duree_s": 17.31, "cible_s": 16.4, "wpm": 140 }
  ]
}
```

| Champ | Sens |
| --- | --- |
| `wpm` (racine) | vitesse réglée au moment du téléchargement. |
| `prises[]` | une entrée par scène enregistrée, dans l'ordre du script. |
| `scene` | `id` de la scène. |
| `fichier` | nom du fichier audio dans l'archive. |
| `duree_s` | durée MESURÉE de la prise, pauses exclues (2 décimales). C'est elle qui cale l'animation. |
| `cible_s` | durée estimée par le modèle de rythme à la vitesse de CETTE prise (1 décimale). |
| `wpm` (prise) | vitesse du prompteur pendant cette prise (peut différer d'une scène à l'autre). |

La durée mesurée dépasse normalement la cible d'environ 0,9 s (0,3 s de fin de surlignage + 0,6 s de silence final).
