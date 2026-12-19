---
paths:
  - "src/content/**"
  - "src/lib/generatorLink.ts"
  - "src/components/Math.tsx"
  - "src/lib/lectureFormules.ts"
  - "src/lib/katexAccessible.ts"
  - "src/entrainement/components/KatexAccessible.tsx"
  - "scripts/*lecture-formules*"
  - "src/lib/lienChapitre.ts"
  - "src/lib/prerequisChapitre.ts"
  - "scripts/verifier-liens-chapitres.mjs"
  - "src/lib/motsDuCours.ts"
  - "src/components/motsDuCoursContexte.tsx"
  - "scripts/controle-lisibilite.mjs"
  - "scripts/lisibilite/**"
  - "src/lib/correspondancePoints*.ts"
  - "scripts/verifier-correspondance-points.mjs"
  - "scripts/verif-revision-points/**"
---

# Conventions de rédaction du contenu (`ChapterContent`)

## Programme : notions hors programme à ne jamais employer

- **4e : pas de radian** (décision de l'utilisateur) : le radian est une matière de 5e. En 4e, tous les
  angles sont en degrés — cours, générateurs (variantes, consignes, saisies acceptées, aides, corrigés,
  barèmes), quiz, ateliers et énoncés de démonstration. Seule mention admise : le piège de la
  calculatrice réglée en mode RAD au lieu de DEG (sans enseigner ce qu'est un radian), et le renvoi
  « les radians arrivent en 5e ».

- **4e : pas de « déterminant »** (décision de l'utilisateur). Le déterminant relève du calcul
  matriciel, absent du programme de 4e. Pour la colinéarité de deux vecteurs, dire « critère de
  colinéarité » : $x_u \cdot y_v - y_u \cdot x_v = 0$, autrement dit « les produits en croix sont
  égaux ». Vaut pour le cours, les générateurs (consignes, aides, corrigés, barèmes, quiz) et les
  énoncés de démonstration de la 4e.

## Schéma `ChapterContent`

Un chapitre a un en-tête (niveau, numéro, titre, lede), une intro optionnelle ("mise en
contexte"), puis une liste de `ChapterSection` numérotées. Chaque section est une liste ordonnée
de `Block` — le même bloc peut apparaître dans n'importe quel ordre selon le besoin pédagogique :

| `Block.kind`    | Rendu                                                                 |
| ---------------- | ---------------------------------------------------------------------- |
| `para`           | Paragraphe de prose (texte riche, voir ci-dessous)                     |
| `subheading`     | Sous-titre de sous-section (`h3`)                                      |
| `list`           | Liste à puces simple, hors callout (`ul.plain`)                       |
| `rappel`         | Callout neutre "Rappel"                                                |
| `methode`        | Callout "Méthode", liste d'étapes numérotées                          |
| `attention`      | Callout "⚠ Attention"                                                  |
| `astuce`         | Callout "💡 Astuce" (+ liste optionnelle)                              |
| `piege`          | Callout "Piège classique"                                              |
| `intuition`      | Callout violet "image concrète / analogie / pourquoi", distinct des autres callouts — voir plus bas |
| `definition`     | Callout "Définitions" — paragraphes de définition formelle, pas une liste à puces |
| `exemple`        | "Exemple résolu" : badge, formule, étapes tagguées, résultat encadré  |
| `exempleLibre`   | "Exemple résolu" en forme libre : blocs imbriqués quelconques (prose, chaîne...), quand le raisonnement ne se découpe pas en étapes/résultat rigides |
| `wrongRight`     | Comparaison côte-à-côte ✗ incorrect / ✓ correct                       |
| `illustration`   | Figure SVG autonome (voir `.claude/rules/illustration-components.md`) |
| `illustrationGroup` | Plusieurs illustrations compactes côte à côte (grille `diag-multi`) |
| `signTable`      | Tableau de signes / de variation (lignes alignées colonne par colonne) |
| `featureTable`   | Tableau à en-tête fixe (colonnes nommées, lignes de données) — forme différente de `signTable` |
| `operationChain` | Chaîne de valeurs reliées par des opérations nommées sur les flèches (HTML/flexbox, pas SVG — les nœuds contiennent du texte riche/KaTeX) |
| `tablePhi`       | Table COMPLÈTE de la loi normale centrée réduite Φ (z de 0,00 à 3,49), `caption?` en RichText — composant du cours `components/TablePhi.tsx` (classes `.table-phi-cours*` ; le générateur a le sien, `entrainement/components/TablePhi.tsx`), valeurs de `lib/tablePhi.ts` (même source que les générateurs et l'annexe papier ; voir l'en-tête de `lib/tablePhi.ts`) |
| `video`          | Placeholder "vidéo à venir" (exclu de l'export)                        |
| `entrainement`   | Carte "S'entraîner" en fin de section, avec lien vers le générateur (voir `widgetTag` ci-dessous) |
| `atelier`        | Atelier interactif libre "Manipule toi-même" (widget porté, voir ci-dessous) |

Ne jamais écrire de JSX dans les fichiers de contenu : tout passe par la mini-syntaxe `RichText`
ci-dessous.

`ChapterContent.recap.items` est optionnel : une synthèse peut être purement tabulaire
(`recap.table`, même forme que `featureTable`) sans liste à puces — cas rencontré dès qu'un
chapitre récapitule plusieurs fonctions/objets comparables plutôt qu'une liste de principes.

### Synthèses en KaTeX (décision de l'utilisateur)

Toute la synthèse « Ce qu'il faut retenir » (`recap.items`, `recap.table` — **en-têtes compris** —,
`recap.checklist.items`, `recap.forward`) est en KaTeX, jamais en notation clavier ni en Unicode
« à la main » : `$]0\,;+\infty[$`, `$\ln(1)=0$`, `$\dfrac{1}{x}$`, `$x \neq 0$`, `$180^\circ - \theta$`,
`$0{,}3$`, `$P(A\mid B)$`, `$\lim\limits_{x \to a}$`… Un nom de variable isolé dans une phrase aussi
(« le signe de $a$ », « en $x$ »). Un titre en gras qui contient une variable : `**Coefficient**
$\boldsymbol{a}$` (jamais `**Coefficient a**`, jamais `**…$a$…**`). Les connecteurs entre mots
(« racines → signe de $a$ », « Horizontale ⟺ $f'(a)=0$ ») et les formules en mots
(« Milieu = moyenne des coordonnées ») restent du texte. Rendu : `RecapFinal` passe le tableau à
`FeatureTable synthese` — en-têtes par `RichText` (seule exception à la règle « en-têtes de
`featureTable` en texte brut », qui vaut toujours dans le corps du cours) et police de lecture
(`feature-table--synthese`) au lieu de la monospace des tableaux de signes. Restent en texte BRUT :
`recap.checklist.label` et la carte `recap.entrainement` (titre, description). Contrôle : script de
`.claude/rules/content-history.md` (« Synthèses en KaTeX ») — KaTeX strict, ni `$$`, ni `$` orphelin,
ni `*` simple, ni `^`/`sqrt`/`a/b`/`<=`/`>=`/`!=`/`->` hors `$…$`.

## Champs facultatifs du parcours (`ChapterSection`) — page « une étape par écran »

La page de chapitre est un parcours (carte → une étape par écran → Réviser, voir
`.claude/rules/chapter-components.md`). Cinq champs FACULTATIFS par section l'enrichissent ; un
chapitre sans eux fonctionne tel quel (une seule liste d'étapes, pas d'encadré « L'essentiel », pas de
cartes « Teste-toi »). Aucun n'est imprimé ni exporté : le chapitre imprimé ne change pas.

- `titreCourt?: string` — texte BRUT (pas de `$…$`) : carte du chapitre, boutons « étape suivante »,
  « tu as vu : … », fiche de révision. Court (2 à 4 mots : « Relation de Chasles »). Absent : `title`.
- `partie?: string` — texte BRUT : les sections CONSÉCUTIVES de même `partie` sont groupées sous ce
  titre sur la carte (ex. 4e ch. 6 : « Sans repère : des flèches et une règle » 1–7, « Dans un
  repère : les composantes » 8–15, « Comparer, appliquer, réviser » 16–18).
- `essentiel?: string[]` — RichText, 1 à 3 phrases courtes : ce qu'un élève doit retenir de l'étape.
  Encadré orange en tête d'étape ET ligne de « La fiche du chapitre » (onglet Réviser). Reprendre le
  cours mot pour mot (relire la section avant d'écrire), jamais une notion absente de la section ;
  rien n'est déduit automatiquement du texte.
- `enTroisPhrases?: string[]` (29/11/2026, « Je n'ai pas compris ce point », réponse « Je ne sais pas dire
  quoi ») — RichText, **exactement 3 phrases**, placé juste après `essentiel`. Rempli pour les 199 sections
  de tous les chapitres (4e, 5e 4h, 5e 6h, 6e 6h). Du plus simple au plus précis : (1) de quoi parle le point,
  en mots de tous les jours (« Une **médiane** coupe la série rangée en deux moitiés. ») ; (2) ce qu'on fait /
  la règle principale ; (3) le détail ou le piège à retenir. Chaque phrase ≤ 15 mots visé, **jamais plus de
  20** (mesure de `scripts/lisibilite/mesure.mjs` : une formule = un mot). Reprendre l'`essentiel` et le texte
  du point, jamais une notion absente du point, mêmes mots du cours (ceux du `lexique` tels quels) ; liste
  noire `scripts/lisibilite/mots-de-manuel.json` respectée même hors chapitre déclaré (« plan en plus, qui
  sert d'outil » pour « auxiliaire », « la force totale » pour « résultante », « n'importe quel triangle »…) ;
  « point », jamais « étape », pour une section ; pas de lien `[[…]]`. Section de révision sans notion
  propre : (1) « Ce point reprend tout le chapitre… », (2) ce qu'on y révise, (3) le conseil utile (lire la
  justification, conditions d'existence…). Absent : le panneau montre « L'essentiel » à la place. Jamais
  imprimé ni exporté.
- `cartes?: { question: string; reponse: string }[]` — RichText, 2 à 4 par section : questions de
  restitution ou de reconnaissance, réponse courte (une formule, une phrase). Elles forment le paquet
  « Teste-toi » de l'onglet Réviser (« Je savais » / « À revoir », mémorisé dans le navigateur).
  Aucune carte dans le chapitre : le bloc n'apparaît pas.

Mêmes règles que partout : KaTeX `$…$`, « − », virgule décimale, `**gras**` jamais autour de `$…$`,
pas de « déterminant » ni de radian en 4e. Pilote : `4e/calcul-vectoriel.ts`.

Durée affichée d'une étape : CALCULÉE (mots / 180 par minute + 1 min par atelier, arrondie,
`dureeEtape` dans `src/lib/parcoursChapitre.ts`), jamais saisie.

## `ChapterContent.formulaire` — formulaire de fin de chapitre

Champ optionnel, sibling de `recap`, rendu après lui par `Formulaire`
(`components/chapter/Formulaire.tsx`) — "fiche de référence" dense (perforation, 2 colonnes),
design choisi par l'utilisateur parmi 4 propositions (voir `.claude/rules/content-history.md`).
Contrairement à `recap` (synthèse narrative "ce qu'il faut retenir"), le formulaire ne rassemble
QUE les formules effectivement nécessaires pour répondre aux questions des générateurs du
chapitre — groupées par thème mathématique (`groups[].title` + `groups[].formulas`), jamais par
générateur (une même formule sert souvent à plusieurs générateurs à la fois). `formulas[].text`
et `formulas[].condition` passent par `RichText` (mêmes pièges `$...$`/`**gras**` que partout
ailleurs) ; `groups[].title` est rendu en texte BRUT (comme les autres titres/labels listés
ci-dessus), jamais de LaTeX dedans.

## Mini-syntaxe `RichText` (KaTeX + gras)

Le texte de tous les champs `text`/`items`/`formula` supporte une mini-syntaxe : `$latex$` pour
une formule KaTeX inline, `**gras**` pour l'emphase — voir `RichText`/`MathInline`/`RichParagraph`
dans `src/components/Math.tsx`.

**Piège vérifié en pratique** : l'emphase à un seul astérisque (`*mot*`, convention Markdown
courante) n'est **jamais** interprétée — `TOKEN_RE` ne reconnaît que `$latex$` et `**gras**`, rien
d'autre. Un seul astérisque s'affiche donc verbatim à l'écran (ex. `*exactement*`) — détecté
uniquement au rendu navigateur, jamais par `tsc`/`build`/`lint`. Toujours écrire `**gras**`, jamais
`*mot*`, y compris pour un mot isolé (terme latin, mise en relief d'un seul mot). Bug latent
retrouvé dans plusieurs chapitres déjà en production (`caracteristiques-fonctions-reference.ts`,
`statistique-descriptive.ts`) — à corriger au passage si l'un de ces fichiers est retouché.

**Piège vérifié en pratique** : `$latex$` imbriqué à l'intérieur de `**gras**` (ex.
`'**$a > 0$**'`) n'est PAS reparsé — le tokenizer capture tout le texte entre `**...**` comme
gras littéral, dollars compris, et KaTeX ne s'exécute jamais dessus. Toujours écrire le gras et
le math comme deux segments adjacents, jamais l'un dans l'autre.

**Piège vérifié en pratique** : il n'existe **aucune** syntaxe de math "display"/bloc — `$$latex$$`
n'est pas un délimiteur reconnu. `TOKEN_RE` (`/\$([^$]+)\$|\*\*([^*]+)\*\*/g`) ne matche que des
paires `$...$` dont le contenu ne contient aucun `$` : sur `$$y^2=2px$$`, le moteur ne peut pas
matcher depuis le tout premier `$` (le caractère suivant est aussi `$`, donc `[^$]+` échoue) ; il
matche en revanche depuis le **second** `$` jusqu'à l'avant-dernier, laissant le tout premier et le
tout dernier `$` comme texte littéral non reconnu — deux `$` isolés qui s'affichent verbatim de
part et d'autre de la formule (repéré au premier rendu réel : `$$` dupliqués sur toute la
maquette). Toujours écrire une seule paire `$...$`, même pour une équation qu'on voudrait "mise en
avant" (elle reste inline, sur sa propre ligne si elle est seule dans un `para`/`exemple`/`step`) —
jamais `$$...$$`.

**Piège confirmé en pratique** : seuls `text`/`items`/`formula`/`caption` passent par `RichText`.
Les `label` de callout, `badge` et `tag` d'exemple, `kicker` de section, `description` de bloc
`entrainement` et en-têtes de `featureTable` (sauf `recap.table`, voir « Synthèses en KaTeX ») sont rendus en texte BRUT — y écrire `$...$` affiche
les dollars littéralement (détecté uniquement au rendu navigateur, jamais par `tsc`). Y mettre des
caractères Unicode (2ⁿ, x², ×, −), jamais du LaTeX.

## Vocabulaire : « point », jamais « étape », pour une partie du chapitre (28/11/2026)

Décision du professeur : les parties numérotées d'un chapitre (les `sections`) s'appellent des **points** partout où
l'élève les lit (« le point 3 », « au point 3 », « du point 3 », « ce point », « 7 / 14 points compris », « Tu en es
au point 8 sur 14 », « Point suivant », « Revoir le point 2 »). Dans le texte du cours : « (point 7) », « comme
annoncé au point 2 », « la formule de ce point », « à la fin du point », lien nommé `[[…#section|point 7]]`.
Renvois des générateurs vers le cours : « (cours, point 4) », « Méthode du cours (point 4) ».
**« étape » reste** pour tout ce qui n'est PAS une section : étapes d'un calcul, d'une méthode, d'une démonstration
(« **Étape 1 —** »), d'un exemple résolu pas à pas (« Montrer l'étape suivante », « Écouter l'étape n » d'un exemple,
« Exemple résolu · 4 étapes »), d'un algorithme ou d'une construction répétée (« à chaque étape », « après n
étapes »), les écrans d'un générateur (« Étape 2 / 3 » de `BarreGenerateur`) et les étapes du corrigé papier
(« Étape n — consigne »). Les identifiants de code, fichiers, clés `localStorage`, paramètres d'URL (`etapes=`) et
types (`etape`, `EtapePubliee`…) ne changent pas. Les `label` / `badge` d'exemples ne changent pas non plus (clés
de `ENONCES_DEMONSTRATION`) : « Exemple résolu — la série des sections 3 et 4 » (4e statistique) est gardé tel quel.

**Aussi côté professeur et dans les générateurs** (même jour, le professeur a dit oui) : jamais « étape n », « § n »
ni « section n » pour une partie du chapitre, nulle part où on LIT le texte (écran, `aria-label`, `title`, texte lu,
copié, imprimé, exporté).
- Projection : diapo de titre « Point n · partie », notes « Point n : titre », fil de la barre « chapitre · point n ·
  titre court » (choix : « point n » plutôt que « n. titre », qui se confondait avec le numéro de chapitre), vignettes
  et étiquette de copie « Point n », lanceur « Points à projeter » (lien « Tous » / « Aucun »), « Coche au moins un
  point. », « n diapos · k points », « … dans ces points », « choisis moins de points », « choisis au moins un
  point », vidéo « Changements de point (chapitres YouTube) », « chapitres d'après les points montrés ».
- Espace professeur : tableau de bord « — point n » / « , point n », « Choisir les points », vue d'ensemble « , point n »,
  « n points sur N vus », « Points vus dans … » ; « Matière vue à noter » « Points projetés », « Point n — titre »,
  « vu en partie », « Suites, points 7 et 8 » ; « Noter la séance » « Coche un point entier… », parties de l'évaluation
  « n. titre » (plus « § n »), « coche les points évalués » ; carte de séance et texte pour l'agenda scolaire
  « — points 2 et 3 », « • Point 3 : titre » (rubrique « Vu en classe ») ; semaine « · points 6 et 7 » ; « dernière
  fois : Suites, point 3 « titre » » ; « 4 / 9 points », « points commencés », « + 3 points » ; agenda d'une période
  « (n points) » ; page des élèves « points du chapitre » ; panneau des évaluations « n points, … ces points »,
  « Question de démonstration (point 3) », « Afficher les titres des points du cours ». Aide :
  `components/carnet/outilsCarnet.ts::listePoints` (« point 3 », « points 2 et 3 », « points 1, 2 et 4 »).
- Générateurs : « (cours, point 4) », « Cours, point 1 : … », « (cours, points 1 et 4) » (ancien « § 1 et § 4 »,
  « §§ 4 et 5 », « § 4–5 »), « du point 1 du cours », « un par point du cours », « Je fais le point » : colonne
  « Point n — titre ». Remplacés HORS commentaires seulement (lexer qui ignore `//` et `/* */`) ; les commentaires
  gardent leurs « § n » (historique).
- **Restent** (ce ne sont pas des sections) : « Trois étapes » de l'annonce (Quand / Sur quoi / Publier), les étapes de
  « Premiers pas », les étapes de RÉVÉLATION d'une diapo (« étape 2 / 4 » de la vue du professeur, « Prochain clic :
  étape suivante de cette diapo », « Exemples résolus (une étape par clic) », « · étape 2 sur 4 » d'un exemple),
  « Corrigé : n étapes » du panneau, « Une section par classe » de l'agenda (section du document imprimé), « Émojis de
  section » (rubriques du texte), la « section » GÉOMÉTRIQUE (section plane d'un solide, points de section, aire de
  la section d'une gouttière…), et le « § » SENTINELLE du code (`lectureValeurTrigo.ts` « $1§ »,
  `SAISIE_NON_DEFINIE = "§non-definie"`, `join("§")` de `grilleCorrection.ts`). Les clés (`cle: 'Retour au § 1'`
  d'`evaluationPayload.ts`) ne changent pas. Les anciennes séances gardent leur texte enregistré.
- Contrôle d'un reste : chercher `§` et `[Ss]ections? +[0-9]` hors commentaires dans `src/entrainement`, `src/lib`,
  `src/components`, `src/routes` (seuls les sentinelles ci-dessus doivent rester).

## Renvoi à un point du MÊME chapitre : `point [[#idSection]]` (renumérotation, 12/12/2026)

Décision du professeur : avec « Mon ordre des points » (`comptes.md`, section 0023), les points sont RENUMÉROTÉS dans
l'ordre du professeur (pour lui et ses élèves qui ont le code ; visiteur et pré-rendu : numéros du site). Un renvoi écrit
« au point 7 » serait faux : **tout renvoi numéroté à un point du même chapitre s'écrit avec un renvoi calculé**, dans
N'IMPORTE quel champ de texte (RichText, `tag`, `description`, cellules `rows`, lexique…) :
- `au point [[#suites-geometriques]]` → « au point 8 » ; `(point [[#definition]])` ; `Point [[#resoudre]] :` ;
- liste : `points [[#a,#b]]` → « 2 et 3 », `[[#a,#b,#c]]` → « 4, 8 et 9 », `point [[#a,#b,#c|ou]]` → « 1, 2 ou 3 » ;
- plage : `points [[#a..#c]]` → « 7 à 9 » (tous les points du SITE de a à c) ;
- seule la partie NUMÉRO est calculée : le mot « point(s) » reste écrit tel quel. Après réordonnancement, une liste est
  triée et une plage devenue non contiguë s'écrit en liste (« 2, 5 et 6 ») ; un point MASQUÉ est nommé par son titre
  court : « au point « Résoudre une équation » ». Dans l'ordre du site, le rendu est EXACTEMENT le texte d'avant (vérifié :
  données de tous les chapitres identiques octet pour octet, pages pré-rendues identiques).
- Mécanisme (`lib/renvoisPoints.ts`) : `chaptersIndex.ts` OUVRE chaque chapitre une fois avec les numéros du site — tout
  ce qui lit `LEVELS` / `findChapter` (pré-rendu, voix, recherche, documents, contrôles de lisibilité et de lecture) voit le
  texte d'avant ; `ordrePoints.ts::chapitreDuSite` / `chapitreDansMonOrdre` recalcule les textes qui avaient un renvoi
  (table « texte du site → texte brut ») avec la numérotation du professeur. `LEVELS_BRUTS` = chapitres tels qu'écrits
  (contrôles du build seulement).
- JAMAIS dans un champ servant de clé ou de titre (`label`, `badge`, `title`, `titreCourt`, `kicker`, `partie`…) : le
  numéro y reste écrit en clair (clés de `ENONCES_DEMONSTRATION`) et figure aux exceptions.
- Contrôle au build (`scripts/verifier-liens-chapitres.mjs`, texte écrit) : chaque `[[#…]]` vise des sections du chapitre ;
  aucun « point(s) n » en clair hors exceptions justifiées de `scripts/renvois-points-exceptions.json` (points du plan
  « les points 1, z, z² », étapes d'une démonstration, labels / badges) ; jamais un renvoi suivi d'un numéro en clair
  (« [[#a]] et 5 » : liste à moitié convertie) ; jamais dans un champ-clé.
- Renvoi à un point d'un AUTRE chapitre : lien nommé `[[niveau/slug#section]]` (« « Titre », point n », numérotation de CE
  chapitre-là) ; un texte choisi « point 7 » (`[[…#section|point 7]]`, 7 = numéro du site de la cible, contrôlé) suit
  aussi la numérotation ; tout autre texte choisi est gardé.
- Générateurs : leurs « (cours, point 4) », « Cours, point 4 : … », « (cours, points 2 et 3) », « cours (point 4) »,
  « « Titre exact d'un chapitre », point 3 » restent écrits avec le numéro du SITE ; ils sont TRADUITS À L'AFFICHAGE sur la
  page d'un générateur quand un réglage s'applique (`lib/traductionRenvoisCours.ts`). Un nouveau renvoi de générateur
  s'écrit dans une de ces formes, d'un seul nœud de texte (jamais « point {n} » coupé en deux par JSX).

## Redécouper un chapitre : correspondance des anciens points (15/12/2026)

Un chapitre EN LIGNE peut être redécoupé (un point long coupé en plusieurs, pilote : 4e « Cercle trigonométrique et
triangles quelconques », ancien point `triangle` → `loi-sinus`, `loi-cosinus`, `quelle-formule`, `aire-triangle`).
Priorité absolue : **rien ne se perd** pour les élèves et les professeurs. Aucune donnée n'est migrée ni réécrite (base,
navigateur) : tout est TRADUIT À LA LECTURE par un mécanisme générique.

**Données** (`ChapterSection`, `types.ts`) :
- `anciensIds?: string[]` — sur l'héritier PRINCIPAL (un seul par ancien id) : l'adresse `#ancien`, la dernière étape, le
  choix d'UN point y mènent ;
- `origineBlocs?: (string | null)[]` — une entrée par bloc de `blocks` : `'ancien:rang'` (rang dans l'ancien point) ou
  `null` (bloc nouveau) ;
- `origineCartes?: (string | null)[]` — idem pour `cartes` (`'ancien:indice'`).
Règles (contrôle bloquant `scripts/verifier-correspondance-points.mjs`, lancé par `npm run build`) : un ancien id n'existe
plus comme point ; chaque rang (bloc, carte) de l'ancien point apparaît exactement une fois ; un point qui GARDE son id
garde ses blocs aux mêmes rangs (il ne gagne des blocs qu'à la fin : sinon « id:rang » deviendrait ambigu) ; plus aucune
table du site ne cite l'ancien id (générateurs du panneau, thèmes vrai/faux, « Formule », compréhension, démonstrations,
lexique, liens et `utilise` des autres chapitres, renvois `[[#…]]`).

**Module** `lib/correspondancePoints.ts` (pur ; `correspondancePointsSite.ts` pour une donnée qui ne porte que des slugs) :
`pointActuel` (héritier principal), `pointsActuels` (tous les héritiers, ordre du chapitre), `traduireIdsPoints`,
`blocActuel(ch, id, rang)`, `carteActuelle(ch, 'id:n')`, `ancienPoint` (l'ancien point reconstitué), `traduireCleDiapo`.
Règle de traduction : un point VU / compris / coché / masqué → tous ses héritiers ; un point CHOISI seul (dernière étape,
« Reprendre », adresse) → le principal ; un bloc, une carte, un passage, une annotation → leur place exacte ; « L'essentiel »
et le titre → le principal.

**Inventaire des données traduites** (où → comment ; preuve : `scripts/verif-revision-points/purs.mjs`, Playwright
`scripts/verif-revision-points/navigateur.mjs`) :
- adresse `/{niveau}/{slug}#ancien` (liens partagés, QR, anciennes pages de classe) → `ChapterPage` remplace le fragment
  par le principal ; `?etape=` du lanceur de projection (UN point : celui du tableau de bord) → le principal ;
  `?etapes=` de la projection et du plan de révision → héritiers ;
- navigateur de l'élève : `parcours:{niveau}/{slug}` (lues → héritiers, dernière → principal), `cartes:…` (`carteActuelle`),
  `parcours:derniere-etape`, `pasCompris:v1` (passages à leur nouveau point et rang, question gardée une fois, « déjà
  signalé » pour chaque héritier, lot sur le principal), `suivi:plan:v1` (étapes et tâches faites ; signature de l'interro
  annoncée comparée après traduction), `projection:{niveau}/{slug}`, `impression:{niveau}/{slug}` ;
- compte (Supabase, LECTURE seulement) : séances du carnet `parties` / `evaluation_parties` (`carnet.ts::traduireParties` :
  point entier → héritiers, sous-partie `ancien/slug` → la même sous-partie dans son nouveau point), évaluations annoncées
  (`choixDepuisStockage`), « Mon ordre des points » 0023 (`ordrePoints.ts::reglageTraduit` : héritiers à la place de
  l'ancien, masqués avec lui ; aussi l'ordre reçu par l'élève avec le code), annotations de projection (navigateur,
  compte 0020, cours publiés : clés de diapo `ancien:rang` → `point:rang`, pages blanches et exercices fusionnés),
  signalements « pas encore compris » (carte du professeur, `traduireSignalement`), corrections du cours 0018
  (`traduireCibleCorrection` : cible de bloc, ajout, masquage, carte ; autre champ → principal, sinon « mise de côté ») ;
- plans d'évaluation (coffre, navigateur, partage « nouveaux exercices ») : `evaluationPayload.ts::traduireLignesAnciennes`
  au rechargement (exercice → point du générateur, vrai/faux → point du thème, questions choisies → point dont la banque
  les contient, tirage au hasard réparti) ; `?matiere=` d'un ancien lien → héritiers ; résumé du coffre (nature d'une
  question ouverte retrouvée par numéro ET titre) ;
- page de classe déjà publiée : liens d'étapes et « Je prépare mon interro » passent par l'adresse et le plan (traduits) ;
  le carnet republie seul la version traduite à la prochaine ouverture.
**Ce qui ne se traduit pas (voulu)** : documents déjà générés et plans rejoués à l'identique (titre et numéro de section
figés dans `series`, comme sur le papier imprimé) ; texte déjà copié dans Smartschool ; choix de pages partagées de la
séance en cours (`sessionStorage`, une séance) ; proposition « Matière vue » de fin de projection gardée 14 jours (la séance
qu'elle crée est traduite à la relecture).

**Mode d'emploi** pour redécouper un autre chapitre :
1. garder les ids des points qui ne bougent pas ; nouveaux ids pour les points nés du découpage ; l'ancien id sur
   l'héritier principal (`anciensIds`) ;
2. déplacer les blocs (script de découpage plutôt qu'à la main) et écrire `origineBlocs` / `origineCartes` ; nouveaux blocs
   (`null`) seulement là où il manque quelque chose ; nouveaux encarts en fin de point ;
3. suivre les tables : `generateursPilote.ts`, `QUIZ_THEMES_EVALUATION_PILOTE`, `ENONCES_DEMONSTRATION` (clés = labels :
   ne pas renommer), `QUESTIONS_COMPREHENSION`, `questionsFormules/` (ids gardés), lexique (`etape`), liens nommés et
   `utilise` des autres chapitres (vers le BON héritier), renvois « (cours, point n) » des générateurs (tous les numéros
   à partir du premier point découpé), renvois `[[#…]]` du chapitre ;
4. `node scripts/verifier-correspondance-points.mjs`, `scripts/verifier-liens-chapitres.mjs`, `controle:lisibilite`,
   `controle:lecture`, puis adapter `scripts/verif-revision-points/purs.mjs` (commit de référence, ancien id, héritiers,
   retouches annoncées) et `navigateur.mjs`.

Leçons du deuxième redécoupage (6e (6h) « Nombres complexes », 9 → 15 points, 3 anciens points éclatés) :
- un point qu'on voudrait « garder » mais qui PERD des blocs au profit d'autres points (ou en reçoit ailleurs qu'à la fin)
  doit changer d'id : son ancien id va sur l'héritier qui garde son début (`formetrigonometrique` → `module-argument`) ;
- plusieurs anciens points à la fois : un `anciensIds` par ancien point, chacun sur son héritier principal ; un même
  héritier peut recevoir des blocs de deux anciens points (`origineBlocs` mélangés, chaque ancien rang une fois) ;
- un script de construction qui part du fichier du commit de référence (`git show`), affecte chaque ancien bloc / carte
  EXACTEMENT une fois et applique chaque retouche une fois (assertions), plutôt qu'un déplacement à la main ;
- renvois des générateurs : réattribuer PAR SENS (une addition vers le point « addition », un quotient vers « inverse et
  quotient »), pas par simple décalage de numéro — y compris les renvois groupés (`cours(n)` de 6gen42) ;
- tests par chapitre : copier `purs.mjs` / `navigateur.mjs` en `purs-<chapitre>.mjs` / `navigateur-<chapitre>.mjs` (ceux
  du 4e restent valables) ; `chapitre.mjs` lit `CHAPITRE_VERIF` (`4e` par défaut, `complexes`, `probabilites`, `integrales`, `combinatoire`, `variables-aleatoires`, `lieux`, `coniques`, `logarithmes`, `reciproques`, `exponentielles`, `geometrie-analytique`, `geometrie-espace`, `second-degre`, `equations-second-degre`, `fonctions-reference`, `statistique`, `limites`, `derivees`, `composees`, `trigo`, `suites`) et découpe
  les captures en tranches de 7 500 px.

Leçons du troisième redécoupage (6e (6h) « Les probabilités », 4 → 12 points, 3 anciens points éclatés sur 4) :
- un point du manuel trop large (« modéliser » : arbre, Venn, grille, tableau) peut devenir PLUSIEURS points ; une
  démonstration qui s'appuie sur une notion venue plus tard (le produit le long d'un chemin ← $P(B|A)$) part avec cette
  notion, et l'ancien endroit garde une phrase de renvoi `[[#…]]` (bloc nouveau) ;
- chercher `ci-dessus`, `plus haut`, `plus bas`, `l'exemple` dans les blocs déplacés : un renvoi qui visait un bloc parti
  dans un autre point devient « l'exemple des 40 personnes (point [[#proprietes]]) » (retouche annoncée) ; un paragraphe qui
  ne se lit pas sans un tableau resté ailleurs reçoit une COPIE courte du tableau (bloc nouveau : une étape par écran) ;
- renvois des corrigés par CONSTANTES (`COURS_*`) : retirer l'ancienne constante (`COURS_ENSEMBLES`) pour que `tsc` signale
  chaque usage, en créer une par point, et choisir selon le cas quand une même étape sert deux notions
  (`e.mode === "arbrePartiel" ? COURS_ARBRES : COURS_CONDITIONNELLE`) ;
- thèmes vrai/faux : au point de la carte de leur générateur, `label` = l'ancien nom du thème ;
- écrire les blocs NOUVEAUX avec `R` devant un gabarit entre accents graves (`const R = String.raw` en tête du
  chapitre) : le script de construction les recopie sans double échappement ;
- `purs-*.mjs` écrit des copies temporaires `__ancien__…` dans `src/` : ne jamais le lancer pendant `npm run build`.

Leçons du quatrième redécoupage (6e (6h) « Intégrales et primitives », 7 → 17 points, 2 anciens points éclatés en 12) :
- **ne jamais renommer un `subheading` déplacé** : son slug est la clé des sous-parties cochées dans le carnet
  (`ancien/slug-du-titre`, traduit par `carnet.ts::traduireParties` d'après le texte ACTUEL) ; renommé, la sous-partie n'est
  plus retrouvée. Un titre qui ne convient plus se complète par un `para` nouveau, pas par une retouche ;
- un point né du redécoupage SANS aucun bloc d'origine n'est héritier de rien : un ancien « Mon ordre des points » (0023) le
  range à la fin du chapitre, comme une section ajoutée plus tard. Lui donner au moins un ancien bloc qui lui revient par
  le sens (`changement-variable` ← l'exemple « changement de variable x = φ(u) ») ;
- un nouvel id qui COMMENCE par un ancien id (`primitives-usuelles` ⁄ `primitives`) : `verifier-correspondance-points.mjs`
  exige maintenant la fin de l'id (`(?![a-z0-9-])`) avant de signaler un reste ;
- un point gardé peut changer de `partie` (les « Applications » regroupées) : seuls ses blocs et leurs rangs sont figés ;
- un `utilise` d'un AUTRE chapitre déjà redécoupé (complexes → `#primitives`) se suit vers l'héritier : adapter alors la
  comparaison « inchangé » du `purs-*.mjs` de cet autre chapitre (`purs-complexes.mjs`, fonction `suivi`).

Leçons du redécoupage des « Lieux géométriques » (6e (6h), 6 → 10 points, 2 anciens points éclatés en 6, 16/12/2026) :
- l'héritier PRINCIPAL se choisit par le sens quand le début de l'ancien point part ailleurs : `points-droites-remarquables`
  → `triangle-coordonnees` (titre, « L'essentiel », la plupart des blocs, les cartes des générateurs), pas `choisir-repere` qui
  ne reçoit que la vidéo 1/2 ; un lien partagé `#ancien` mène ainsi au contenu que le professeur visait ;
- un point GARDÉ peut recevoir à la fin une MÉTHODE récapitulative (« Récapitulatif — la méthode de traduction en 4 étapes »)
  et une définition de vocabulaire, pas seulement des exemples : `purs-*.mjs` accepte alors `definition` ⁄ `methode` ⁄
  `illustration` en fin de point ; le bloc se présente comme un récapitulatif, puisqu'il vient après les cartes « S'entraîner » ;
- un titre de VIDÉO (« suite de la vidéo de la section 5 ») est un texte lu : il suit la numérotation comme un renvoi (retouche
  annoncée) ; chercher aussi `section [0-9]` dans les champs `title` ;
- un nouveau badge ⁄ label d'exemple ne doit pas CONTENIR une clé d'`ENONCES_DEMONSTRATION` déjà présente dans le même point
  (« l'astroïde », « cercle par 3 points ») : l'appariement est une recherche de sous-chaîne, deux blocs trouvés = énoncé orphelin ;
- un mot du lexique écrit seulement en **gras** n'est jamais repéré (le contrôle échoue) : l'écrire au moins une fois hors gras ;
- `chapitre.mjs` : `CHAPITRE_VERIF=lieux`.

Leçons du cinquième redécoupage (6e (6h) « Analyse combinatoire », 6 → 14 points, 3 anciens points éclatés en 11) :
- un id nouveau ne reprend pas l'id d'une section d'un chapitre COPIÉ d'une autre année (6e (4h) `combinatoire` : `groupements`,
  `triangle-pascal`, `reconnaitre-groupement`…) : `scripts/verif-6e4h/ch6-B-panneau.ts` exige des sections de générateurs
  distinctes entre les deux années ; d'où `denombrer-groupements`, `triangle-de-pascal`, `choisir-groupement` ;
- un bloc qui dit « la même formule que plus haut » fixe l'ORDRE des notions : les groupes nommés suivent les permutations avec
  répétitions dans le même point (pas de renvoi en avant), même si le plan proposé les mettait plus loin ;
- un point peut recevoir des blocs de DEUX anciens points (`combinaisons-repetition` ← dénombrement fondamental et dénombrement
  combiné) : il figure parmi les héritiers des deux ; un « Mon ordre des points » traduit le place au rang du PREMIER ancien
  point cité, puis les autres héritiers suivent sans doublon (vérifié dans `navigateur-combinatoire.mjs`) ;
- un sous-titre gardé qui devient le PREMIER bloc d'un point (« … contraste direct avec l'exemple précédent ») garde son texte
  (clé du carnet) ; un paragraphe nouveau placé avant lui rétablit le contexte ;
- deux preuves d'un même résultat qui partent dans deux points (2ⁿ par le binôme ⁄ par les parties) : celle qui utilise une
  notion venue plus tard suit cette notion, l'autre renvoie à elle (retouche annoncée) ;
- renvois des corrigés : RENOMMER aussi une constante dont seul le numéro change de sens (`COURS_BINOME` → `COURS_BINOME_NEWTON`
  et `COURS_TRIANGLE_PASCAL`) pour que `tsc` force la revue de chaque usage ; les renvois écrits en clair se cherchent aussi
  dans les formats (`ui6e/format*.ts`) et le modèle du détective (`moteur6e/modeleDetective*.ts`), pas seulement les corrigés.

Leçons du sixième redécoupage (6e (6h) « Variables aléatoires et lois de probabilités », 8 → 13 points, 4 anciens points éclatés) :
- la copie 6e (4h) (`lois-probabilite`) avait déjà pris presque tous les ids « naturels » (`loi-binomiale`, `loi-normale`,
  `approximation-normale`…) : choisir des ids qui disent le CONTENU du point (`bernoulli-binomiale`, `courbe-de-gauss`,
  `calculer-avec-phi`, `binomiale-vers-normale`) et les comparer à la liste des sections de l'autre année avant d'écrire ;
- un point GARDÉ peut gagner des cartes « Teste-toi » à la fin comme des blocs (clés `id:indice` inchangées) : `purs-*.mjs`
  compare alors la TRANCHE de départ, pas la liste entière ;
- une notion « en contraste » (loi hypergéométrique ⁄ tirage sans remise) suit la notion qu'elle éclaire (la binomiale), même
  si le manuel la range ailleurs ; l'ancien endroit qui la citait « ci-dessus » reçoit un renvoi `[[#…]]` (retouche) ;
- un lien d'un AUTRE chapitre redécoupé plus tôt (`analyse-combinatoire.ts` → `#loinormale`) change de cible : normaliser cette
  cible dans le `purs-*.mjs` de l'autre chapitre (`purs-combinatoire.mjs`, `suiviVA`), comme `suivi` dans `purs-complexes.mjs` ;
- une constante `COURS(n)` d'un format (`formatFonctionRepartition` : `COURS(3)`) se suit comme les constantes nommées : chercher
  aussi `COURS(` dans `ui6e/format*.ts`, pas seulement les textes « (cours, point n) » ;
- tableur : le manuel peut dater (noms Excel d'avant 2010) ou se tromper (LOI.NORMALE « non cumulative » ne donne pas une
  probabilité) ; donner le nom actuel ET l'ancien, et dire ce que la fonction renvoie vraiment.

Leçons du huitième redécoupage (6e (6h) « Les coniques », 6 → 10 points, 3 anciens points éclatés et 1 renommé) :
- un point qui ne perd AUCUN bloc mais en reçoit un au MILIEU (démonstration insérée après la propriété qu'elle prouve) change
  d'id comme un point éclaté (`optique` → `proprietes-optiques`, `anciensIds`) : sinon les rangs `id:n` d'après l'insertion
  deviendraient ambigus ;
- un renvoi de générateur qui dépend de la conique tirée s'écrit en gabarit dans UN nœud de texte (`` `(cours, point ${ell ?
  2 : 3})` ``, helper `coursConique(type)`) : la traduction à l'affichage lit le texte rendu ; garder la forme « (cours, point
  n) » complète dans le gabarit ;
- la fixture des corrections du cours (`scripts/verif-corrections/donnees-admin.ts`) écrit ses cibles avec les ids ACTUELS
  (`lireTexte` ne traduit pas) : la mettre à jour quand son chapitre est redécoupé (`s:identifier/blocks/5` →
  `s:caracteriser-parabole/blocks/1`) ;
- la légende d'un atelier n'est lue comme RichText que dans le parcours (`ContenuEtape`) ; `BlockRenderer` (impression, où les
  ateliers ne sortent pas) la rend brute : un renvoi `[[#…]]` y est permis, mais vérifier le rendu dans le parcours ;
- un bloc qui cite un AUTRE chapitre redécoupé en parallèle dans une autre branche (« Lieux géométriques ») est laissé tel quel
  (texte ET `utilise`), même s'il dit « plus bas » : la branche qui redécoupe la cible le met à jour, la fusion réconcilie ;
- `chapitre.mjs` : `CHAPITRE_VERIF=coniques`.

Leçons du redécoupage des « Fonctions logarithmes » (6e (6h), 10 → 16 points, 3 anciens points éclatés en 9, 16/12/2026) :
- l'ORDRE des points suit ce que les blocs gardés écrivent, pas seulement le manuel : les équations et inéquations (points
  gardés) écrivent déjà $\ln$, donc le point « logarithme népérien » vient AVANT elles (choix dit dans l'historique) ;
- ce chapitre est celui des tests de l'espace professeur (`scripts/verif-espace/` : `donnees.mjs`, `verif.mjs`,
  `verif-classe-eleve.mjs`, `verif-ordre-points.mjs`) : les fixtures et les attentes décrivent des points PRÉCIS (point 2 masqué,
  « 10 segments », séance « commencée »). Les réécrire avec les points d'aujourd'hui en gardant le scénario (un point vu en entier
  ET un point commencé, le point 5 du site en tête, le point 2 masqué) ; la lecture des anciennes données reste prouvée par
  `navigateur-<chapitre>.mjs`. Un ancien sous-titre devenu le SEUL sous-titre d'un point se lit « point vu en entier » (le
  « commencée » d'avant disparaît : voulu) ;
- `verifier-correspondance-points.mjs` cherchait un ancien id dans tout renvoi `[[…#id]]` : un lien nommé vers un AUTRE chapitre
  qui a une section du même nom (`[[6e-6h/fonctions-exponentielles#derivee]]`) était signalé à tort ; seuls les renvois internes
  `[[#…]]` comptent maintenant ;
- une constante de renvoi importée par les copies d'une AUTRE année (6e (4h) : `COURS_PROPRIETES`… de `corrigeLogarithmes1.ts`)
  ne se retire pas : garder l'ancienne constante pour elles, en créer une par point pour l'année redécoupée et remplacer chaque
  usage de cette année (`tsc` ne force rien ici : tout chercher) ;
- dans `navigateur-<chapitre>.mjs`, une annotation de projection se pose sur un bloc qui EST une diapo (un `exemple`, pas une
  démonstration `exempleLibre`) ; le contrôle « aucun lien vers un ancien point » ne regarde que les liens de CE chapitre (la carte
  « Ce chapitre utilise… » mène à d'autres chapitres qui ont un `#derivee`) ;
- figures semi-logarithmiques (`curvePlot`, `yTickLabels` en puissances de 10) : `xMin: 0` pour que l'axe horizontal ne
  barre pas l'étiquette du bas (« 1 », « 10⁵ ») et des courbes qui commencent à la valeur 1 ; une étiquette de courbe au-dessus
  du trait, jamais dessus ;
- `chapitre.mjs` : `CHAPITRE_VERIF=logarithmes`.

Leçons du redécoupage des « Fonctions réciproques & cyclométriques » (6e (6h), 6 → 11 points, 2 anciens points éclatés en 7, 17/12/2026) :
- le manuel présente les arcfonctions UNE PAR UNE (arcsin, arccos, arctan : définition, caractérisation, graphe, dérivée) ; les
  blocs du site les traitaient ENSEMBLE (un tableau, une caractérisation à trois lignes, trois graphes côte à côte). Un bloc ne
  se coupe jamais : quand les blocs gardés sont communs aux objets du manuel, découper par THÈME (définir, propriétés,
  composer) plutôt que par objet, et le dire dans l'historique ;
- un point peut GARDER son id en ne changeant que des renvois (`equations`, `derivees` : `[[#cyclometriques]]` →
  `[[#definir-arcfonctions]]`) : mêmes blocs aux mêmes rangs ; `purs-*.mjs` déclare ces retouches `id:rang` comme les autres ;
- ses démonstrations fixent la place d'un point gardé : les dérivées des arcfonctions s'appuient sur l'identité arcsin + arccos
  = π⁄2 (point des équations) et sur cos(arcsin x) = √(1 − x²) (point « composer ») ; le point des dérivées reste donc APRÈS
  eux, même si le manuel met chaque dérivée avec sa fonction ;
- « (point précédent) », « au point suivant », « vue plus bas » sont des renvois numérotés déguisés : les remplacer par
  `[[#…]]` (avec « Mon ordre des points », ils deviendraient faux) ;
- ce chapitre n'a pas de section « quiz » : le quiz vrai ⁄ faux (6gen64) est la carte `recap.entrainement`, sans id de point ;
- les constantes `COURS_*` de `ui6e/corrigeReciproques.ts` n'étaient importées par aucune copie 6e (4h) : retirées (tsc signale
  chaque usage) et remplacées par une constante par point (`COURS_DEFINIR_RECIPROQUE` … `COURS_ETUDE_ARC`) ;
- un lien d'un AUTRE chapitre déjà redécoupé vers celui-ci, dans un point GARDÉ de cet autre chapitre (logarithmes
  `hyperboliques`, complexes `problemesavances`), fait échouer la comparaison « `utilise` inchangé » de son `purs-*.mjs` : y
  ajouter la cible suivie (`suiviRecip` de `purs-logarithmes.mjs`, `suivi` de `purs-complexes.mjs`) ;
- `purs-*.mjs` écrit ET efface ses copies `__ancien__…` dans `src/` : deux `purs-*.mjs` lancés en même temps se cassent l'un
  l'autre (fichier effacé pendant le chargement) — toujours les lancer l'un après l'autre ;
- `chapitre.mjs` : `CHAPITRE_VERIF=reciproques`.

Leçons du redécoupage des « Fonctions exponentielles » (6e (6h), 7 → 12 points, 3 anciens points éclatés, 17/12/2026) :
- un ancien point 1 « fourre-tout » (définition, graphique, puissances ET limites) s'éclate en plusieurs points ; son héritier
  PRINCIPAL est celui qui garde son titre, sa vidéo et ses cartes de générateurs (`limites` → `calcul-limites`, point 8), même s'il
  vient loin dans le nouvel ordre : un lien partagé `#limites` mène ainsi aux limites ;
- un point peut ENTRELACER les blocs de deux anciens points (`calcul-limites` : dominance de `limites`, puis « Retour aux limites » et
  L'Hôpital de `derivee`, puis les cartes de `limites`) : seul l'ordre relatif de chaque ancien point compte ; les renvois « au point
  [[#derivee]] » devenus internes s'écrivent « plus bas dans ce point » ⁄ « au début de ce point » (retouches annoncées) ;
- liens d'AUTRES chapitres vers un point éclaté : réattribués PAR SENS vers plusieurs héritiers (règles des puissances, dominance,
  modèle…) ; le `purs-*.mjs` du chapitre qui porte ces liens les ramène à l'ancien id avant de comparer (`versAvantExp` dans
  `purs-logarithmes.mjs`) ;
- renvois des corrigés : quand les copies 6e (4h) importent les anciennes constantes (`COURS_DERIVEE`, `COURS_INEQUATIONS`), créer un
  JEU COMPLET de constantes suffixées par point (`COURS_*_EXP`, une par point), retirer toutes les autres anciennes et remplacer chaque
  usage de l'année redécoupée ligne par ligne (script avec une table « ligne → constante » et assertions) ; le même renvoi « (cours,
  point 4) » peut garder son numéro tout en changeant de sens (positivité : ancien point « équations », nouveau point « puissances ») ;
- un point gardé peut recevoir un encart « À quoi ça sert ? » à la fin (`application`) : `purs-*.mjs` l'accepte ; des questions de
  compréhension NOUVELLES dans des héritiers se listent à part (`COMPREHENSION_NOUVELLES`) pour que la comparaison « toutes
  retrouvées, aucune en plus » reste stricte ;
- `chapitre.mjs` : `CHAPITRE_VERIF=exponentielles`.

Leçons du redécoupage de la 4e « Géométrie analytique plane » (11 → 15 points, 3 anciens points éclatés, 17/12/2026) :
- une MÉTHODE qui donne deux critères à la fois (« Parallèles ⟺ … ; Perpendiculaires ⟺ … ») ne se coupe pas : elle reste dans le
  premier héritier (`paralleles`, avec la vidéo et les exemples du parallélisme) ; le premier héritier reçoit une phrase nouvelle
  qui renvoie au second (« … sont au point [[#perpendiculaires]] »), et le second commence par un paragraphe nouveau qui redit SON
  critère (produit scalaire nul, $m \cdot m' = -1$) : chaque point se lit seul ;
- « les deux points précédents » dans un point GARDÉ (`lieux`) est un renvoi numéroté déguisé, faux dès qu'un point est éclaté
  avant lui : le remplacer par `[[#cercle,#equation-parabole]]` (retouche annoncée) ; même chose pour « l'exemple précédent »
  écrit dans l'ÉNONCÉ (`formula`) d'un exemple qui visait un exemple d'un autre point (« l'exemple « perpendiculaire par un
  point » (point [[#perpendiculaires]]) ») — le `badge` (clé) ne change pas ;
- renvois des corrigés répartis dans TROIS modules (`corrigeAnalytique1.ts`, `corrigeAnalytique2.ts`, `corrigeLotG.ts`) et des
  constantes locales (`COURS_INT`, `COURS_REL`, `COURS`…) : un seul jeu `COURS_*` (un par point) dans `corrigeAnalytique1.ts`,
  réexporté par les deux autres ; toutes les anciennes constantes retirées (tsc signale chaque usage). Un fichier peut importer
  des `COURS_*` de DEUX de ces modules : le script de réécriture recalcule chaque `import { … }` qui contient `COURS_` ;
- un renvoi qui dépend de la FORME de la donnée se calcule dans un seul nœud de texte : `coursForme(d)` (paramétrique → point 1,
  `y = mx + p` → point 4, implicite ou `x = ny + q` → point 2) ; un renvoi qui couvre deux points éclatés devient une constante
  groupée (`COURS_PARALLELES_PERPENDICULAIRES` = « (cours, points 6 et 7) ») ; les textes « (point 9) » sans « cours » ne sont pas
  traduits à l'affichage mais se mettent quand même à jour ;
- contrôle de lisibilité : une phrase qui COMMENCE par une lettre minuscule (« a et b ne sont jamais nuls… ») n'est pas coupée de
  la précédente (« … particulière. a et b … » = une seule phrase de 34 mots) ; commencer par un mot (« Les nombres a et b… ») ;
- 4e : la classe de test est la 4e C (`C4C`, code `T4R9GQ` de `navigateur.mjs`) ; les fixtures de `verif-espace` ne citaient pas
  ce chapitre (rien à réécrire) ; `purs-coniques.mjs` ramène le lien suivi `#foyer-directrice` à `#parabole` avant de comparer
  (`versAvantGeo`) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=geometrie-analytique`.

Leçons du redécoupage de la « Géométrie dans l'espace » (4e, 13 → 14 points, 1 ancien point coupé en 2, 17/12/2026) :
- un point qui ne perd que des blocs de FIN garderait ses rangs, mais sa carte « S'entraîner » (dernier bloc) part ou se
  déplace : dès qu'un bloc gardé change de rang, les DEUX moitiés prennent un nouvel id et l'ancien va sur l'héritier qui garde
  le titre, « L'essentiel » et la première carte (`percee` → `point-de-percee`) ;
- dans un point NÉ du découpage, les blocs nouveaux peuvent se placer AVANT la carte « S'entraîner » (aucun rang à garder) ;
  dans un point gardé, ils restent après elle ;
- un sous-titre gardé qui devient le titre d'un point (« Intersection de deux plans ») reste tel quel en premier bloc : le
  titre du point le répète, c'est voulu (clé du carnet) ;
- chercher aussi les `sectionId` écrits en dur dans les adaptateurs papier (`titrePapier` de gen103 et gen134 : « Je fais le
  point » retrouve la section par son id) et les renvois « (cours, point n) » écrits en clair hors des constantes ;
- un exemple ou une démonstration NOUVEAU dans un chapitre de `CHAPITRES_ENONCES_VERIFIES` exige son énoncé dans
  `ENONCES_DEMONSTRATION`, sous l'id ACTUEL du point (le build échoue sinon) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=geometrie-espace` (option `ouvrir` : blocs repliés ouverts avant chaque capture).

Leçons du redécoupage de « La fonction du second degré » (4e, 4 → 14 points, 3 anciens points éclatés, 17/12/2026) :
- un chapitre de 4e est aussi cité par des chapitres d'AUTRES années (5e (4h) ⁄ 5e (6h) « Statistique à deux variables » :
  « sommet d'une parabole … (4e, [[4e/fonction-second-degre#etudier]]) ») : chercher `niveau/slug#ancien` dans TOUT `src/content`,
  pas seulement dans la même année (`verifier-correspondance-points.mjs` les signale) ;
- les renvois écrits des générateurs ne sont pas tous tapés pareil : « (cours, point 1) » avec une espace INSÉCABLE (U+00A0) dans
  `formatDetectiveFonction.ts`, `associerParaboles`, les constantes locales de `troisEcritures`, une espace ordinaire ailleurs ;
  un script de remplacement doit accepter les deux (et garder celle d'origine) ;
- une étape de corrigé qui sert deux notions désormais séparées reçoit une constante « points n et m » (`COURS_ALLURE_ET_AXE`
  « points 1 et 2 », `COURS_LIRE_ET_ZEROS` « points 2 et 6 ») : la traduction à l'affichage lit les listes ;
- un thème vrai ⁄ faux à `label: ''` prend le titre de son point : redécoupé, il afficherait le titre du NOUVEAU point ; lui
  donner un libellé explicite (« Optimisation ») ;
- une carte « S'entraîner » placée à la fin de l'ancien point peut rejoindre un héritier PLUS TÔT par le sens (gen9 « forme
  canonique », ancien rang 42, à la fin du point « forme canonique » qui garde les rangs 17 à 32) : seul l'ordre relatif des blocs
  d'un même ancien point compte dans chaque héritier ;
- ce chapitre sert de décor à beaucoup de vérifications (guide, projection, nouvelle année : `#etudier`, `?etapes=etudier`,
  annotations `d:etudier:titre`) : les anciennes adresses sont traduites, ces scripts n'ont pas à changer ; seules les fixtures
  qui écrivent des CIBLES exactes (`verif-corrections/donnees-admin.ts`) ou un scénario de points (`verif-espace/donnees.mjs`) suivent ;
- la légende (`caption`) d'un `featureTable` nouveau est rendue en texte BRUT : un `$y = x^2$` y montrait ses « $ » (seul
  `chapitre.mjs` l'a vu, pas `tsc`) ; écrire « y = x² » en Unicode. Relire aussi les captures des blocs nouveaux : une étiquette de
  `curvePlot` posée à droite d'un point traversait la courbe montante (« 50 km/h : 10 m ») — l'ancrer du côté où la courbe est basse ;
- `chapitre.mjs` : `CHAPITRE_VERIF=second-degre`.
Leçons du redécoupage des « Fonctions de référence » (4e « Caractéristiques d'une fonction et fonctions de référence », intro
+ 4 → 16 points, 17/12/2026) — premier chapitre dont l'INTRODUCTION devient des points :
- une `intro` n'est pas un point (ni rang, ni progression, ni carte, ni projection, ni carnet) : seules les corrections du cours
  (cible `intro/blocks/n`, 0018) et l'impression (« Introduction ») la citent. Pour la faire entrer dans des points, ses blocs
  portent l'origine `intro:n` (pseudo-id d'ancien point `intro`, `ANCIENNE_INTRODUCTION` de `correspondancePoints.ts`) et
  l'héritier principal porte `anciensIds: ['intro']` ; le chapitre n'a PLUS d'introduction du tout (sinon `intro/blocks/n`
  serait ambigu entre ancien et nouveau bloc — contrôle de `verifier-correspondance-points.mjs`) ;
- `traduireCibleCorrection` relit `intro/…` comme `s:intro/…` quand le chapitre n'a plus d'`intro` (texte, ajout, masquage) ;
  `correctionsCoursListe.ts::decrireCible` traduit la cible avant de la décrire (aussi pour une mise de côté) ;
- « Mon ordre des points » : un ordre enregistré avant ne contenait pas l'introduction. `placerHeritiersIntroduction` range
  chaque point né de l'introduction juste APRÈS le point le plus proche qui le précède dans le site et figure dans l'ordre (en
  tête sinon) : l'ordre du site d'avant redonne l'ordre du site d'après ; un ordre réglé garde les points nés de
  l'introduction près de leurs voisins (vérifié dans `purs-` et `navigateur-fonctions-reference.mjs`) ;
- un point nouveau fait SEULEMENT de blocs de l'introduction n'hérite d'aucune progression ni d'aucune séance du carnet (rien
  n'était enregistré pour l'introduction) : voulu, à dire au professeur ;
- un point qui garde son id peut CHANGER DE PLACE (numéro, partie) sans rien perdre (`algebrique` passe du point 2 au point 12) :
  les liens d'autres chapitres vers lui ne changent pas ; mais ne DÉPLACER aucune ligne de table (thème vrai ⁄ faux, question
  « Formule ») d'un point gardé vers un point nouveau : un plan d'évaluation enregistré avec ce point retrouve sa ligne par
  (point, clé) — `traduireLignesAnciennes` ne traduit que les ANCIENS ids ; la ligne serait perdue. Les thèmes « 6 fonctions »,
  « carré et cube »… restent donc sur `algebrique` ;
- de même, une question « Formule » choisie dans un plan d'avant ne se retrouve que dans un HÉRITIER de son ancien point : la
  question « paire / impaire » de `lire` va sur `image-zeros` (héritier, qui garde la liste des définitions), pas sur `parite`
  (né de l'introduction) ;
- un titre de vidéo qui dit « Avant de commencer » se retouche quand l'introduction disparaît (retouche annoncée) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=fonctions-reference` (option `ouvrir`).

Leçons du redécoupage de la 4e « Équations et inéquations du second degré » (8 → 13 points, 2 anciens points éclatés, 17/12/2026) :
- une carte de générateur qui demande PLUSIEURS notions (gen1 « méthode la plus rapide » : raccourcis ET cas général ; gen113 :
  raccourcis, racine évidente ET discriminant) va au point où la DERNIÈRE de ces notions est vue (points 2 et 3) ; l'héritier
  principal (le début de l'ancien point, point 1) peut alors n'avoir aucune carte ;
- un exemple NOUVEAU placé en tête d'un point né du découpage change le sens de « le tout premier exemple », « dans le premier
  exemple » d'un bloc d'avant du même point : chercher aussi ces tournures (retouche : « l'exemple « mise en évidence — c = 0 », plus
  haut ») ;
- un ancien point très long (65 blocs) se coupe à ses SOUS-TITRES (chacun reste en tête de son morceau, clé du carnet) ; un morceau
  trop court (le cas caché, 4 blocs) rejoint le point voisin qui lui va par le sens, à la fin (ordre relatif gardé) ;
- d'autres scripts que `verif-revision-points/` citent les ids du chapitre (`verif-series/repartition.test.ts`,
  `verif-panneau-eval/purs.test.ts`, `verif-projection/verif-annotations-classe.mjs`, `verif-renumerotation/verif-projection-generateur.mjs`
  qui attend le renvoi « (cours, point 5) » de gen4) : chercher le SLUG dans `scripts/` et y reporter les nouveaux ids et numéros ;
  un test qui demandait un point RICHE (3 démonstrations, 6 questions « Formule » dans l'ancien `resoudre`) peut ne plus trouver de
  point assez fourni : `repartition.test.ts` prend ses démonstrations au « Calcul vectoriel » (`orthogonalite`) et tire une formule
  par série au lieu de deux ;
- un comparateur d'un AUTRE chapitre peut avoir été oublié par un redécoupage précédent (`ajouts-calcul-vectoriel.mjs` échouait
  depuis celui de la géométrie analytique) : relancer TOUS les `purs*.mjs` et `ajouts-*.mjs`, et normaliser chaque lien suivi ;
- un mot du cours écrit pour la première fois dans un bloc nouveau (« ordonnée ») fait échouer le contrôle de lisibilité tant qu'il
  n'est pas au lexique : l'expliquer sur place (« une ordonnée (une valeur de y) ») et l'ajouter avec son `etape` ;
- deux chapitres qui se citent, redécoupés EN PARALLÈLE (fonction du second degré ⁄ équations du second degré) : après la fusion, la
  seconde branche met à jour les liens de l'autre chapitre vers elle (commit séparé) et chaque `purs-*.mjs` ramène les ids NOUVEAUX
  de l'autre chapitre à ses anciens points avant de comparer (`versAvantEq`, `versAvantFsd`, many-to-one : table « ancien → nouveaux ») ;
- dans `navigateur-<chapitre>.mjs`, le lanceur de projection affiche les titres COURTS (`titreCourt` : « Le discriminant »), pas le
  `title` : y chercher une case par son titre court (`label.lanceur-etape`) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=equations-second-degre`.

Leçons du redécoupage de la 4e « Statistique descriptive à une variable » (introduction + 9 → 15 points, 17/12/2026) :
- un « Mon ordre des points » enregistré avant (souvent l'ordre du site d'alors) place les héritiers d'un ancien point À SA PLACE :
  si le nouvel ordre fait passer un héritier avant un point gardé qui le suivait (l'étendue, née de `dispersion`, avant la boîte),
  l'ancien ordre traduit ne redonne plus l'ordre du site. Choisir l'ordre des points pour qu'il le redonne (boîte 9, étendue 10,
  au lieu de l'ordre S8 ⁄ S9 du manuel) et le dire ; `purs-*.mjs` le vérifie (« l'ordre du site d'avant donne l'ordre du site
  d'après ») ;
- l'héritier principal reprend MOT POUR MOT les phrases de « L'essentiel » de l'ancien point qui le concernent (mêmes rangs) : une
  correction du cours 0018 posée sur `s:ancien/essentiel/n` (traduite vers le principal) s'applique encore au lieu d'être mise de
  côté ; les autres phrases vont, réécrites, aux autres héritiers ;
- un point GARDÉ peut recevoir un exemple nouveau à la fin : ses blocs n'ont pas d'`origineBlocs`, donc `purs-*.mjs` compte les
  exemples nouveaux d'après la liste des blocs ajoutés, pas d'après `origineBlocs === null` ;
- ce chapitre est le décor de plusieurs tests (« pas encore compris », corrections du cours) : les tests de logique PURE qui
  demandaient un point riche (`tests-pas-compris.ts`) prennent l'ancien point reconstitué (`ancienPoint` + blocs actuels) ; les
  scénarios Playwright (`verif-espace/verif-pas-compris.mjs`) sont réécrits sur le principal (rangs des passages, « point n ») ;
  les fixtures qui écrivent une CIBLE exacte (`verif-corrections/donnees-admin.ts`) ou un numéro de point (`liste.test.ts`,
  `verif-admin.mjs` : « Point 4 · paragraphe 1 ») suivent ;
- unités dans un gabarit de construction : écrire l'espace insécable par un jeton (`~~` → U+00A0 au moment de la construction)
  plutôt que de taper le caractère ; dans une formule, `$20\text{ m}^2$` ;
- un sujet où le manuel suit une AUTRE convention que le site (médiane d'un effectif pair : demi-somme des deux valeurs du milieu,
  contre la règle du seuil) : garder la règle du site, signaler l'autre dans une mise en garde, et choisir des exemples où les deux
  donnent le même résultat ;
- `chapitre.mjs` : `CHAPITRE_VERIF=statistique` (option `ouvrir`).

Leçons du redécoupage du 5e (4h) « Limites et asymptotes » (5 → 14 points, 2 anciens points éclatés, 18/12/2026) — premier de la 5e (4h) :
- un texte d'avant qui énonce une règle FAUSSE (« numérateur nul aussi ⟹ point vide », reprise du manuel) se corrige pendant le
  redécoupage, sans toucher aux rangs : retouche annoncée du bloc (formules identiques ; un renvoi `[[#…]]` n'est pas une formule),
  « L'essentiel » d'un point GARDÉ réécrit (`purs-*.mjs` : `CHAMPS_CHANGES`), corrigés de compréhension comparés sans leur corrigé
  (`COMPREHENSION_CORRIGEES`), et le `rappel` d'un `utilise` d'un autre chapitre qui recopiait la phrase. Chercher la phrase partout
  (`grep` sur un morceau : cours, synthèse, liste de contrôle, compréhension, `utilise`, générateurs) ;
- l'en-tête d'un point gardé qui change (« L'essentiel ») ne passe pas par `@@tete:id@@` : le script de préparation du gabarit le
  copie depuis le commit de référence avec un remplacement vérifié (`assert … count == 1`) ; ses cartes restent des jetons
  `@@c:id:a-b@@`, sinon la construction croit que le point gardé perd ses cartes ;
- un `utilise` d'un autre chapitre dont le `rappel` couvre DEUX héritiers (définition de la limite ET formes indéterminées) se
  scinde en deux entrées, une par héritier, plutôt que de viser un seul point ;
- un ancien point sans aucun `subheading` n'a pas de sous-partie au carnet : `purs-*.mjs` le vérifie (`sousParties.length === 0`)
  et ne teste que le point entier ;
- 5e (4h) : la classe de test est la 5e A (`C5A`, code `B3C5DE`), qui a DÉJÀ une page de classe dans `verif-espace/donnees.mjs` :
  la modifier (`Object.assign`) au lieu d'en ajouter une seconde ; ses séances sur les « Suites » sont plus anciennes que celle du
  scénario (25/11), donc le carnet montre bien le chapitre redécoupé ;
- `chapitre.mjs` : `CHAPITRE_VERIF=limites` (option `ouvrir`).

Leçons du redécoupage du 5e (4h) « Dérivées et applications » (11 → 18 points, 4 anciens points éclatés, 19/12/2026) :
- un point NOUVEAU placé en tête (le taux de variation, S1) doit hériter de l'ancien point de tête pour qu'un « Mon ordre des points »
  d'avant redonne l'ordre du site : lui donner un bloc de ce point (l'application « radar »), quitte à faire changer d'id un point
  qui ne perdait que son dernier bloc (`definition-derivee` → `derivee-en-un-point`) ; un point né de DEUX anciens points
  (`taux-moyen`, `derivabilite`) prend le rang du premier cité — choisir ses blocs pour que l'ordre traduit tombe juste
  (`purs-*.mjs` le vérifie) ;
- un renvoi numéroté écrit EN CLAIR sous une autre forme que « point n » (« coût marginal (section 9) » dans une cellule de
  `featureTable`) échappe au contrôle de `verifier-liens-chapitres.mjs` : chercher aussi `section [0-9]` dans les cellules et le
  remplacer par `(point [[#…]])` (retouche annoncée) ;
- un `label` de démonstration qui cite « (point 1) » est la clé de sa question (id = label, `normaliserCle`) : le changer ferait
  perdre ce choix dans les plans enregistrés ; il reste tel quel (exception écrite) et le numéro faux est signalé au professeur ;
- renvois des corrigés : un seul jeu de constantes dans `corrigeDerivees1.ts`, RÉEXPORTÉ par `corrigeDerivees2.ts`
  (`export { … } from`), anciennes retirées ; le script de réécriture (table « dossier + ancienne constante → nouvelle », exceptions
  par ligne, assertion que chaque exception sert) FUSIONNE le nouvel import avec l'import existant du même module, et accepte les
  imports sur plusieurs lignes ;
- dans `evaluationPayload.ts`, `ENONCES_DEMONSTRATION` indente ses points de 2 espaces et `QUESTIONS_COMPREHENSION` de 4 : un script
  qui réécrit les deux doit lire l'indentation ; un énoncé nouveau écrit dans une chaîne « "…" » double ses barres obliques
  (`\\dfrac`) ;
- un mot du cours écrit pour la première fois dans un bloc nouveau (« fonction de référence ») : l'expliquer sur place et l'ajouter
  au lexique (le contrôle de lisibilité échoue sinon) ;
- figures `curvePlot` nouvelles : `fixedYRange` NE coupe PAS ce qui dépasse (le `<svg>` est en `overflow: visible`, malgré le
  commentaire de `types.ts`) ; borner chaque courbe par son `xMin` ⁄ `xMax` pour qu'elle reste dans la fenêtre. Un petit segment
  vertical (Δy, « +4 ») se trace comme une courbe presque verticale sur `[a − 0,001 ; a]` ; une étiquette de point posée par
  `labelPos` tombe souvent sur la courbe : la remplacer par un `textLabels` placé à la main (seul `chapitre.mjs` + la relecture
  des captures le montrent) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=derivees` (option `ouvrir`).

Leçons du redécoupage du 5e (4h) « Fonctions : rappels et compléments » (introduction + 5 → 10 points, 3 anciens points éclatés, 19/12/2026) :
- une introduction qui couvre EXACTEMENT une synthèse (le vocabulaire S1) devient le point 1 tout entière, blocs aux mêmes rangs, plus
  des définitions à la fin (option A) ; placée en tête, elle est rangée en tête d'un « Mon ordre des points » d'avant
  (`placerHeritiersIntroduction`), sans rien hériter (progression, séances : « non vu ») ;
- un point né de DEUX anciens points (`ordre-composition` ← `decomposer` et `composer`) prend le rang du premier cité : placer les
  points pour que l'ordre d'avant traduit redonne l'ordre du site (la décomposition AVANT le domaine d'une composée, sinon 3, 5, 6, 4)
  — `purs-*.mjs` le vérifie ;
- une synthèse du manuel sans aucun bloc d'avant (S3, somme ⁄ produit ⁄ quotient) peut quand même devenir un point : lui donner un
  ancien bloc qui lui revient par le SENS (la démonstration du bidon le moins coûteux, minimum d'une SOMME de deux aires) ; il hérite
  alors de ce point (`contexte`) et se range à sa place, entre ses autres héritiers, au lieu de la fin du chapitre ;
- aucun texte d'avant à retoucher quand chaque « ci-dessus » garde son voisin (piège « 5 et 9 » et atelier qui le cite dans le même
  point) : `purs-*.mjs` déclare alors `RETOUCHES` vide et vérifie 100 % de blocs identiques ;
- constantes de renvoi dont la VALEUR porte une espace insécable (`"(cours, point\u00a01)"`) : le script de réécriture accepte les deux
  espaces ; deux anciennes constantes importées par des copies 5e (6h) (`COURS_DOMAINE`, `COURS_DECOMPOSER`) restent, commentées, et
  le jeu de la 5e (4h) prend des noms nouveaux (`COURS_DOMAINE_DEFINITION`…) ; un renvoi peut garder son numéro en changeant de sens
  (5gen59 « (cours, point 1) » : la projection sur les axes est au nouveau point 1) ;
- écrire du LaTeX par un script Python : jamais dans une chaîne Python ordinaire (`"\right"` devient un retour chariot, `"\neq"` un
  saut de ligne) et `open()` cache le `\r` (lecture « universal newlines ») : chaînes brutes `r'…'` ou gabarit `` R`…` `` du chapitre,
  puis chercher les caractères de contrôle (`open(…, newline='')`) dans chaque fichier touché ;
- lecture en mots : `(f + g)(x)` se lisait « …, fin de parenthèse, fois x » ; une notation nouvelle d'un chapitre se relit avec
  `lireFormule` (règle `operationDeFonctions` ajoutée, cas figés dans `lecture-formules-cas.json`) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=composees` (option `ouvrir`).

Leçons du redécoupage du 5e (4h) « Trigonométrie » (8 → 18 points, 4 anciens points éclatés, 19/12/2026) :
- les ids « naturels » peuvent déjà appartenir à une COPIE d'une autre année (5e (6h) « Fonctions trigonométriques » : `encadrer-pi` ;
  « Équations et inéquations trigonométriques » : `equations-elementaires`) : comparer la liste des sections des copies avant d'écrire
  (`encadrer-nombre-pi`, `equations-de-base`). Un script qui renomme ou déplace des clés dans `evaluationPayload.ts` se limite au BLOC
  du chapitre (les copies 5e (6h) ont les mêmes clés de points dans leurs propres blocs) ;
- des blocs qui présentent plusieurs objets du manuel ENSEMBLE (tableau sin ⁄ cos ⁄ tan, une vidéo) mais en gardant un bloc par objet
  (une courbe par fonction) permettent un point par objet (S5, S6, S7) : le bloc commun reste au PREMIER (la fonction sinus) et les
  autres points commencent par un paragraphe nouveau qui dit leur objet ; un point très court est permis s'il correspond à une synthèse ;
- l'ordre du site prime quand ses blocs l'exigent : les équations restent AVANT la modélisation (l'inéquation et le choix de φ s'en
  servent), même si le manuel met S10 avant S11 ;
- une clé d'`ENONCES_DEMONSTRATION` qui contient une apostrophe s'écrit entre guillemets doubles (`cle: "le rayon d'un plat cassé"`) :
  un script Python qui écrit `'…'` casse le fichier (seul `tsc` le voit) ;
- une fonction de renvoi qui CALCULE le numéro par variante (`sectionCours(e)` du détective 5gen50) se suit comme une constante : une
  branche par notion désormais séparée (équation → 15, produit nul → 16) ;
- un tableau-aiguillage (« Quelle méthode ? », colonne « exemple de référence ») qui part dans un autre point que ses exemples reçoit
  « (point [[#…]]) » dans ses cellules (retouche annoncée) ;
- un même thème vrai ⁄ faux sur un point GARDÉ et sur un ancien point (`geometrieEtModelisation` : `geometrie-cercle` et `modeliser`) :
  seule la ligne de l'ancien point suit son héritier (libellé explicite), celle du point gardé ne bouge pas ;
- vocabulaire du manuel qui contredit celui du site (S10 : « phase à l'origine » pour φ, « déphasage » pour −φ⁄ω en secondes) : garder
  les mots du site et ajouter une mise en garde qui dit ce que l'élève lira ailleurs ;
- figures : sur une courbe de sin ET de cos, chaque graduation multiple de $\dfrac{\pi}{2}$ est un zéro de l'une des deux, et l'étiquette
  posée sous l'axe touche une courbe ; étiquettes vides (`xTickLabels: { [x]: '' }`) et `textLabels` posés à la main dans le quart
  vide, à gauche de la graduation. Sur un `circleAngles` avec `horizontalLine`, les étiquettes des points sont barrées par la droite :
  les mettre en `freeLabels`, sous la droite et hors du cercle. L'intervalle $]-\pi\,;\pi]$ s'écrit `]{-\pi}\,;\pi]` (sinon KaTeX
  lit « − » comme une soustraction et l'espace : « ] − π ; π] ») ;
- formules qui défilent : mesurer TOUT le chapitre, pas seulement les points ouverts — onglet Réviser (formulaire, mots du cours),
  chaque carte « Teste-toi » réponse montrée, légendes d'ateliers dans la colonne de droite à 1 280 px (le formulaire défilait
  même à 1 280 px) ; un ensemble de solutions qu'on ne peut pas couper sans casser l'accolade passe de `\dfrac` à `\frac` (même
  lecture en mots) ;
- `chapitre.mjs` : `CHAPITRE_VERIF=trigo` (option `ouvrir`).

Leçons du redécoupage du 5e (4h) « Suites » (6 → 14 points, 3 anciens points éclatés, 19/12/2026) :
- un bloc qui porte DEUX synthèses du manuel à la fois (le rappel « formule générale » dit aussi comment VÉRIFIER qu'une suite est
  arithmétique ou géométrique : S2 et S4 ; S6 et S8) ne se coupe pas : les synthèses « reconnaître » et « formules » restent dans un
  seul point par famille, et le graphique (S3, S7) les rejoint ; le dire dans l'historique ;
- un sous-titre qui annonce DEUX notions envoyées dans deux points (« Moyenne arithmétique et somme des termes ») part avec la plus
  grosse part de sa sous-partie (la somme) : une séance d'avant qui l'avait cochée retrouve la somme ; l'autre notion reçoit un
  sous-titre NOUVEAU dans son point (« Moyenne arithmétique »), et le point qui garde le sous-titre commence par un paragraphe qui
  renvoie à l'autre (« La moyenne arithmétique est au point [[#…]] ») ;
- un point né du découpage peut hériter de DEUX anciens points en tête du chapitre (`suite-numerique` ← l'ancien point 1 et le
  sous-titre « Définir et reconnaître » de l'ancien point 2) : un « Mon ordre des points » d'avant le range au rang du premier
  (vérifié), une seule fois ;
- les copies 5e (6h) importent TOUTES les constantes de renvoi de `corrigeSuites1.ts` ⁄ `corrigeSuites2.ts` : jeu complet de
  constantes nouvelles (une par point, `COURS_SUITE_NUMERIQUE` … `COURS_RECURRENTE_AFFINE`, plus `COURS_ARITH_ET_GEO`) défini dans
  `corrigeSuites1.ts` et réexporté par `corrigeSuites2.ts` ; anciennes gardées pour les copies ; table « fichier + ligne → constante »
  avec assertions, imports recalculés ; un renvoi qui dépend de la donnée se calcule (`cours(e, "raison" | "terme" | "somme")` du
  modèle de 5gen47, `renvoi(e)` du détective selon `e.support`, étape de 5gen45 selon la phase) ;
- une affirmation du site fausse pour une partie des cas (moyenne géométrique $u_n = \sqrt{u_{n-1}u_{n+1}}$, vraie seulement pour des
  termes positifs) se corrige comme une règle fausse : retouche annoncée du bloc qui AJOUTE une formule (`purs-*.mjs` :
  `FORMULES_CHANGEES`), formulaire, corrigé de compréhension (`COMPREHENSION_CORRIGEES`) ;
- lecture en mots : une liste de termes écrite en UNE formule entre parenthèses (`$(3\,;2\,;0)$`) se lit « le couple 3 ; 2 ; 0 » ;
  écrire les termes séparément (« $3$ ; $2$ ; $0$ ») ;
- `chapitre.mjs` : `CHAPITRE_VERIF=suites` (option `ouvrir`).

## Chapitres autonomes : jamais de numéro de chapitre, liens nommés, champ `utilise`

Décision du professeur (25/11/2026, carte des prérequis validée) : les professeurs ne suivent pas tous
l'ordre des chapitres du site — chaque chapitre doit se lire seul, quel que soit l'ordre suivi.

- **Aucun numéro de chapitre dans le texte** (cours, synthèses, quiz, corrigés, énoncés, questions
  « Formule », énoncés de démonstration) : ni « au chapitre 2 », ni « ch. 3 », ni « chapitre précédent /
  suivant / prochain ». On NOMME ce qu'on cite. Les numéros internes au même chapitre (« point 3 », « § 3 »,
  « section 3 ») restent permis. Les annonces vers la suite (« tu le retrouveras… ») sont gardées, en lien
  nommé. Contrôle au build : `scripts/verifier-liens-chapitres.mjs` (chapitres + questions « Formule ») ;
  générateurs et `evaluationPayload.ts` : recherche `chapitre [0-9]` / `ch\. ?[0-9]` / « chapitre
  précédent… » hors commentaires (les sous-titres « Chapitre n — Titre » des pages de générateurs relèvent
  de « Mon ordre des chapitres »).
- **Nommer une année est PERMIS et souhaité** (décision du professeur, 01/12/2026) : « vu en 4e », « depuis la
  4e », « comme en 4e », « (4e, [[4e/…]]) », « tu le verras en 6e ». Seuls les numéros de chapitre sont interdits.
  Un chapitre réécrit en français simple GARDE ces mentions (et leurs liens nommés) : ne jamais les retirer.
- **Lien nommé** (champs RichText seulement : `text`, `items`, `formula`, `caption`, `forward`, `essentiel`,
  `cartes`, `rappel`…) :
  - `[[4e/equations-inequations-second-degre#sans-discriminant]]` → « « Équations et inéquations du second degré »,
    point 1 » (lien interne, info-bulle = titre court de l'étape) ;
  - `[[4e/geometrie-analytique-plane]]` → « « Géométrie analytique plane » » (carte du chapitre) ;
  - `[[4e/calcul-vectoriel#norme|la norme]]` → « la norme » (texte choisi, en clair : utile en début de
    phrase, où « « Titre », point n » se lit mal — préférer « En probabilités ([[…]]), … »).
  Résolution par `chaptersIndex.ts` (`lib/lienChapitre.ts`) ; lien cassé = ÉCHEC du build. Jamais dans
  un `**gras**` (non reparsé : `**binôme de Newton** ([[…]])`, pas `**… [[…]]**`), jamais dans un champ en
  texte BRUT (`label`, `kicker`, `badge`, `tag`, `titreCourt`, `partie`, titres, `description` de carte) :
  là, le nom du chapitre en clair (« Pour la suite — la géométrie analytique ») ou rien. Même règle dans les
  générateurs, quiz, corrigés et énoncés : nom en clair, sans lien (« (voir « Équations et inéquations du
  second degré », point 1) », « via la formule des exponentielles »). Rendu : `Math.tsx::LienChapitre`
  (React Router `Link`, même onglet ; nouvel onglet dans « Je bloque », texte seul dans les diapos de
  projection — contexte `ModeLiensChapitre`) ; à l'impression le texte seul (`.lien-chapitre` sans couleur
  ni soulignement), dans l'export HTML le lien est remplacé par son texte (`buildHtml.ts`) ; texte brut
  (méta, notes de projection, carnet, recherche, questions reprises des exemples) : `texteSansLiens`.
- **Champ `utilise` d'une section** (étapes d'AUTRES chapitres dont elle se sert) :
  `utilise: [{ cible: '4e/calcul-vectoriel#norme', poids: 'indispensable', rappel: '…' }, …]` — `poids`
  `indispensable` (l'étape ne se comprend pas sans) ou `utile` ; `rappel` RichText, 1 à 3 phrases reprises
  du cours cité (absent : « L'essentiel » de l'étape citée) ; `jeBloque: ['gen24']` = générateurs de
  l'étape pour lesquels « Je bloque » montre ce prérequis même s'il n'est qu'utile. Rendu
  (`components/chapter/Prerequis.tsx`) : encadré replié « Ce chapitre utilise… » sur la carte (toutes les
  entrées, par chapitre), « Ce point utilise » en tête d'étape (indispensables, rappel dépliable),
  « Tu as besoin de… » dans « Je bloque ». Jamais imprimé ni exporté. Contrôle au build : cible connue,
  autre chapitre, pas de doublon, générateur `jeBloque` présent dans l'étape. Limité à la MÊME année
  (décision 5 : les acquis des années précédentes ne sont pas listés pour l'instant). Source : carte des
  prérequis du 25/11/2026 (99 entrées dans 65 étapes de 15 chapitres, 44 indispensables), voir
  `.claude/rules/content-history.md`, « Chapitres autonomes ».

## Lecture en mots des formules (`aria-label`, future lecture à voix haute)

Chaque formule rendue porte sa lecture en français parlé : `role="img"` + `aria-label` sur le
conteneur (la sortie HTML de KaTeX reste `aria-hidden`), présente dès le HTML pré-rendu. Lecteur
MAISON `src/lib/lectureFormules.ts` (`lireFormule(tex)`, `analyserLecture(tex)` pour le diagnostic) :
jetons → arbre → texte, jamais des regex en chaîne ; décision du professeur, pas de MathML + Speech Rule
Engine. Branché dans `MathInline` (`components/Math.tsx`, cours), `entrainement/components/KatexAccessible.tsx`
(remplaçants à l'identique de `InlineMath`/`BlockMath` de react-katex, utilisés par les trois `Katex.tsx`
et `CorrigeDetailleEcran`) et `lib/katexAccessible.ts` (`htmlKatexAccessible` : attributs posés sur la
racine d'un HTML `katex.renderToString` — corrigés en chaîne HTML, ateliers via `interactive/katex-shadow.js`).
Les exports papier (Word, PDF, feuilles) n'en ont pas besoin et ne changent pas.

Conventions (maquette planche 08) : « u indice n plus 1 égale 3 fois u indice n » (u₍ₙ₊₁₎), mais
« u indice n, plus 1 égale … » (uₙ + 1) — décision du professeur : un indice ou exposant SIMPLE suivi d'un
opérateur prend une virgule (« x au carré, plus 1 »), un exposant composé suivi d'un opérateur se ferme
(« x exposant n plus 1, fin d'exposant, plus 1 ») ; « u indice n égale u indice 1, plus, parenthèse, n moins 1,
fin de parenthèse, fois r », « S indice n égale : fraction, n fois, parenthèse, u indice 1, plus u indice n,
fin de parenthèse, sur 2, fin de fraction », « l n de x » et « log de x » (comme les professeurs le disent), « 3 sur 4 » (fraction
simple : numérateur nombre/lettre/produit simple, dénominateur d'un seul tenant), « racine carrée de 3, sur 2 »,
« x au carré », « x puissance n », « x exposant moins 1 », « e exposant x », « f prime de x », « f réciproque de x »,
« l'intervalle ouvert en moins l'infini, fermé en moins 2 », « R privé de 2 et 3 », « probabilité de A sachant B »,
« X suit la loi binomiale de paramètres n et p », « C n k », « factorielle n », « A de coordonnées 2 ; moins 3 »,
« vecteur A B de composantes 3 ; moins 4 », « limite quand x tend vers 0 par la droite, de … », « intégrale de a
à b, de f de x d x », « 3 virgule 5 », « 1000 » (milliers sans espace : la voix dit « mille »), « y » → « i grec ».
« parenthèse … fin de parenthèse » seulement quand le contenu est composé (« 2 fois moins 3 », « (−3)² » garde
ses parenthèses). Les virgules et deux-points sont des PAUSES pour la voix, pas de la décoration.

Ajouter une notation LaTeX nouvelle au site = vérifier sa lecture : `npm run controle:lecture` (toutes les
formules des chapitres + adaptateurs papier ; échoue sur une commande inconnue, une lecture vide ou contenant
`\`, `{`, `_`, `^`) et `npm run test:lecture` (cas figés de `scripts/lecture-formules-cas.json` ; `-- --ecrire`
les réécrit, à RELIRE : une lecture doit se comprendre à l'oreille sans voir la formule). Une commande
inconnue n'est jamais lue (ni « backslash », ni son nom) : seul son contenu l'est.

## Correspondances (`\htmlClass{m1}{…}`) — option élève « Couleurs et soulignés qui se correspondent »

Planche 09 (lot A2, `.claude/rules/cote-eleve.md`) : dans QUELQUES exemples clés seulement — ceux où l'œil
doit relier deux lignes (ce qu'on remplace par sa valeur) —, les morceaux qui se correspondent portent la
même classe : `\htmlClass{m1}{…}` (trait plein), `m2` (tirets), `m3` (double trait). Avec l'option, chaque
paire a la même couleur ET le même trait (jamais la couleur seule) ; sans l'option, le rendu est
**strictement identique** (KaTeX ne fait qu'entourer le groupe d'un `<span class="enclosing m1">`, transparent
pour ses espacements). `MathInline` n'admet que ces trois classes (`trust` limité, `strict` muet pour
`htmlExtension`) ; ailleurs (générateurs, papier) `\htmlClass` n'est jamais écrit. La lecture en mots les
ignore ; `evaluationPayload.ts::parseRichText` les retire (exemples repris en questions ouvertes).

Exemple (5e Suites, étape 1) :

```ts
formula: 'Le premier terme … vaut $\\htmlClass{m2}{u_1} = \\htmlClass{m2}{7}$. Son sixième terme vaut $\\htmlClass{m1}{u_6} = \\htmlClass{m1}{22}$. …',
correspondances: [['u_6', '22'], ['u_1', '7'], ['(6-1)', '5']],   // légende m1, m2, m3 (LaTeX sans $)
steps: [{ tag: '…', text: '$\\htmlClass{m1}{u_6} = \\htmlClass{m2}{u_1} + \\htmlClass{m3}{(6-1)}r \\implies \\htmlClass{m1}{22} = \\htmlClass{m2}{7} + \\htmlClass{m3}{5}r$' }],
```

Règles :
- Champ `correspondances` du bloc `exemple` = légende « u₆ → 22 (trait plein) · … », montrée sous l'énoncé
  du pas à pas SEULEMENT avec l'option (au plus 3 paires, dans l'ordre m1, m2, m3).
- **Jamais un signe au début du groupe** : `(-\htmlClass{m2}{10})^2`, pas `(\htmlClass{m2}{-10})^2` — le « − »
  changerait de nature (binaire → signe) et le rendu sans option ne serait plus identique (mesuré : 9 px
  d'écart). De même `2x^2 - \htmlClass{m2}{10}x`, jamais `\htmlClass{m2}{-10}x`.
- Contrôle : `scratchpad/eleve-A2/identite.mjs` (rend chaque formule annotée et sa version d'origine, compare
  la position de chaque glyphe) — à relancer après une annotation nouvelle.
- Exemples annotés (4) : 5e Suites « retrouver la raison » (arithmétique, 3 paires ; géométrique, 2 paires),
  4e Second degré « cas général » (a → 2, b → −10, c → 8), 6e Variables aléatoires « effectif attendu »
  (μ → 170, σ → 8). Ne pas en annoter davantage sans raison : 3 à 6 dans tout le site (décision du lot).

## Callout `intuition` — apports pédagogiques (image concrète, analogie, "pourquoi")

`{ kind: 'intuition', label?, text }` — callout teinté violet (réutilise `--plan`/`--plan-soft`,
déjà utilisé pour la géométrie dans l'espace ; les deux usages ne se rencontrent jamais dans le
même callout, seulement parfois sur la même page). Sert à ajouter, à côté du contenu existant, un
des quatre types d'aide pédagogique validés avec l'utilisateur :

1. une image concrète ou une analogie **avant** la définition formelle (ex. le distributeur de
   boissons avant "une fonction associe...") ;
2. le **pourquoi** d'une règle, avant de la donner (ex. pourquoi un dénominateur à 0 ou une racine
   d'un négatif posent problème, pas seulement la règle "il faut que...") ;
3. une analogie mémorable pour un point qui se retient mal (ex. chaussettes-avant-chaussures pour
   l'ordre de composition de fonctions) ;
4. un pont explicite vers une notion déjà connue (ex. rappeler que f(x) est déjà connu depuis un
   chapitre antérieur, avant d'aller plus loin).

**Ne jamais** utiliser "Ajout pédagogique" (ou toute variante methodologique/meta) comme `label` —
ce texte n'a de sens qu'en interne, jamais pour l'élève qui lit la page. Toujours donner un `label`
naturel et spécifique au contenu du bloc (ex. "Pourquoi ça marche ?", "Pour visualiser",
"Ce que tu sais déjà", ou tout autre titre à hauteur d'élève) — jamais le label par défaut
générique "Intuition" laissé tel quel si un titre plus parlant est possible.

Ce callout est un **ajout**, jamais une réécriture de contenu existant : il ne remplace ni un
`rappel`, ni un `methode`, ni aucun autre bloc déjà présent — il vient en plus, à l'endroit où il
aide le plus (typiquement juste avant une définition dense, ou juste après une règle dont le
"pourquoi" n'est pas déjà expliqué ailleurs). Un chapitre n'en a pas besoin à chaque section : 3 à
6 par chapitre, aux endroits qui en profitent vraiment, valent mieux qu'un bloc systématique par
section qui finit par se banaliser et alourdir la lecture.

## Convention de lien vers un générateur

Le routing n'est **pas uniforme entre chantiers** — vérifié sur le déploiement réel, pas supposé :

- `4e` : générateurs à la racine → `https://plateforme-maths.vercel.app/{idGenerateur}`
- `5e-4h`, `6e-6h` : générateurs dans un dossier → `https://plateforme-maths.vercel.app/{chantier}/{idGenerateur}`

Voir `src/lib/generatorLink.ts`, qui encapsule ce cas spécial : l'authoring d'un chapitre pose
toujours `chantier` = `levelSlug` (ex. `'4e'`, `'5e-4h'`), la fonction se charge de générer la
bonne forme d'URL selon le chantier.

## Widgets interactifs portés — côté contenu

Certains chapitres embarquent des Web Components JS vanilla portés depuis un artifact d'origine
(implémentation complète : `.claude/rules/interactive-widgets.md`). Côté fichier de contenu, deux
kinds de `Block` :

- `{ kind: 'atelier', tag, label, caption?, attributs? }` — atelier libre "Manipule toi-même", sans notion de
  correction ni de score, sans générateur `genN` équivalent (rien à lier en plus du widget). `attributs`
  (facultatif, typé `AttributsAtelier`) : attributs HTML posés sur le widget pour l'adapter à un chapitre sans le
  copier — ex. 6e (4h) « Intégrales et primitives » : `attributs: { 'sans-rondelle': true }` sur
  `solide-revolution-widget` (pas de préréglage « Rondelle »). Légende (`caption`) à accorder : elle ne doit pas
  citer ce qui a été retiré. Mécanisme : `.claude/rules/interactive-widgets.md`, « Attributs d'un atelier ».
- `{ kind: 'entrainement', ..., widgetTag? }` — extension additive de l'`entrainement` existant :
  un widget gradé serait monté AU-DESSUS de la description, dans `CarteEntrainement`, le lien
  "S'entraîner ↗" restant affiché en dessous. **Aucune carte ne s'en sert** : le portage de
  `gen7-widget` / `gen8-widget` n'a jamais été fusionné, et l'utilisateur a décidé de ne pas les
  porter (audit du 4e ch. 1) — ne pas poser de `widgetTag` sur les cartes gen7 / gen8.

## Français simple et mots du cours (pilote : 4e « Statistique descriptive », 28/11/2026)

Constat du professeur : des élèves de 4e (lecteurs moyens à faibles, certains « dys ») ne comprennent pas le cours
en le lisant (« mots compliqués ») et demandent à une IA de leur expliquer le texte. Démarche validée sur UN
chapitre pilote ; si le résultat convient, elle sera étendue à toute la 4e, la 5e et la 6e. Un chapitre est « en
français simple » quand il est déclaré dans `scripts/lisibilite/chapitres-francais-simple.json` : son contrôle
bloque alors le build.

**Règles d'écriture** (tout texte que l'élève lit : `para`, encadrés, items, étapes et résultats d'exemples,
légendes, `essentiel`, `cartes`, descriptions des cartes « À toi », synthèse) :
- une idée par phrase ; viser 20 mots au plus, **jamais plus de 25** (hors exception écrite dans le fichier des
  chapitres déclarés : énumération, formule longue) ; casser les incises « — … — » et les chaînes « donc …, puisque
  … » en phrases courtes ; « — » ne sert plus que d'étiquette (« **Moyenne** : … », « Médiane — seuil … » dans un
  exemple, synthèse) ;
- mots de tous les jours à la place des mots de manuel (liste noire réutilisable
  `scripts/lisibilite/mots-de-manuel.json`, avec ce qu'on écrit à la place : « les deux côtés de l'égalité » pour
  « les deux membres », « n'importe quel » pour « quelconque », « dans l'autre sens » pour « réciproquement »,
  « valeur approchée » pour « approximation », « qui se suivent » pour « consécutifs »…). Un mot de la liste
  nécessaire au cours (« strictement », « représentatif ») est GARDÉ s'il est au lexique ET expliqué sur place ;
- les vrais mots du cours (programme FWB) sont GARDÉS, expliqués en une phrase à leur première apparition dans
  l'étape où ils servent (« Une classe va d'une borne inférieure (son début) à une borne supérieure (sa fin). ») et
  mis au lexique ;
- tutoiement, ton, exactitude : rien de faux, rien de retiré du contenu exigé, aucun exemple / résultat / formule
  changé ; typographie (« − », virgule décimale, insécables), gras d'insistance en minuscules (jamais « ET »,
  « EXACTEMENT ») ; dire « point n » (jamais « étape n » ni « section n » : c'est ce que l'écran affiche, voir « Vocabulaire : « point » ») ;
- **structure intacte** : mêmes ids de sections, même nombre et même ordre de blocs, mêmes cartes « Teste-toi »
  (clés `idSection:indice`), mêmes générateurs / ateliers / figures ; les `badge` / `label` d'exemples ne changent
  pas (clés de `ENONCES_DEMONSTRATION`, `evaluationPayload.ts`). La progression des élèves, les annotations de
  projection (étape + rang du bloc) et les exports en dépendent. Contrôle de la réécriture : comparer avant / après
  (mêmes champs non textuels, mêmes formules `$…$` bloc par bloc) — script `structure.mjs` du dossier de travail
  `francais-simple/`, à reprendre pour chaque chapitre.

**Lexique** (« mots du cours ») : champ `ChapterContent.lexique?: MotDuCours[]` (`types.ts`), données dans
`src/content/lexiques/{niveau}/{slug}.ts`, importées par le fichier du chapitre (`lexique: lexiqueStatistiqueDescriptive`).
Par mot : `mot` (texte brut), `formes` (pluriel, féminin, variantes, « Q1 »…), `definition` (RichText, 1 ou 2
phrases courtes), `exemple` (RichText, concret, tiré du chapitre si possible), `etape` (section où il est expliqué :
bouton « Revoir le point n » ; absent pour « Avant de commencer »), `pasDans` (expressions où le mot a son sens courant
et ne doit pas être souligné : « toute la classe », « une classe de 40 élèves », « en moyenne », « mode statistique »).
Repérage automatique (`src/lib/motsDuCours.ts`, pur) : mots entiers, sans casse ni accents, la forme la plus longue
gagne (« effectif cumulé » avant « effectif »), jamais dans une formule, un gras (le mot y est souvent DÉFINI), un
lien, un titre, un tableau, une légende de figure ou une consigne d'atelier. Un mot est souligné **une fois par
bloc** (première chaîne du bloc qui le contient, calcul pur sur les données) et partout où il revient dans le
chapitre. Rendu : `components/chapter/MotsDuCours.tsx` (voir `chapter-components.md`, « Mots du cours »).

**Contrôle** : `npm run controle:lisibilite` (`scripts/controle-lisibilite.mjs`, logique pure dans
`scripts/lisibilite/mesure.mjs`), branché dans `npm run build` après `verifier-liens-chapitres.mjs`. Pour un chapitre
déclaré : phrase de plus de 25 mots sans exception écrite, mot de la liste noire hors lexique, mot du cours d'un
thème du chapitre (`scripts/lisibilite/vocabulaire-cours.json`, par thème : `statistique`…) absent du lexique, mot du
lexique jamais repéré (forme mal écrite), étape inconnue, définition de plus de 2 phrases → ÉCHEC. Les autres
chapitres ne bloquent jamais : `-- --rapport` (tableau de tous les chapitres), `-- --json f.json` (rapport complet),
`-- --plus 20 4e/slug` (phrases de plus de 20 mots d'un chapitre, pour la réécriture). Mesure : un jeton avec une
lettre = un mot, une formule = un mot, une suite de nombres (« 3, 5, 3, 7 ») = un mot ; phrases coupées après
« . ! ? … » suivis d'une majuscule, d'un chiffre ou d'une formule ; texte mesuré = tout ce que l'élève lit (pas les
titres, étiquettes, tableaux de données ni légendes de photos).

**Étendre à un chapitre** : (1) `-- --plus 20 niveau/slug` et la liste noire pour repérer ; (2) réécrire les textes
seulement ; (3) écrire `src/content/lexiques/{niveau}/{slug}.ts` et l'importer ; (4) ajouter le thème de
vocabulaire s'il manque ; (5) déclarer le chapitre ; (6) `npm run controle:lisibilite`, `npm run controle:lecture`,
comparaison de structure avant / après, `npm run build`.

