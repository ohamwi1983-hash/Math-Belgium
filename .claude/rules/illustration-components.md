---
paths:
  - "src/components/illustrations/**"
---

# Composants d'illustration (`Illustration.tsx` + `IllustrationSpec`)

`Illustration` (`components/illustrations/Illustration.tsx`) enveloppe commune
figure/diagram-frame/figcaption pour toute illustration ; bascule sur `IllustrationSpec.kind` :

- `machine` — schéma "x entre, f(x) sort".
- `domainLine` — droite graduée d'un domaine de définition (segments acceptés, points exclus,
  bornes numériques). Paramétrée par valeurs réelles, pas par pixels câblés en dur.
- `compositionIntro` — schéma x→g→g(x)→f→f(g(x)) avec l'accolade "f∘g".
- `chain` — chaîne à N étages (décomposition d'une fonction composée), étage le plus extérieur
  mis en évidence.
- `compositionSchematic` — méthode de lecture graphique de (g∘f)(a) sur deux graphes abstraits.
- `compositionNumeric` — même méthode, avec des graphes gradués et des valeurs concrètes.
- `functionGraph` — trace la courbe réelle d'une fonction JS fournie (échantillonnage, pas une
  courbe approximative dessinée à la main) ; réutilisable pour de futurs chapitres (limites,
  asymptotes, dérivées) qui auront aussi besoin de tracer une fonction sur un intervalle.
- `curvePlot` — généralise `functionGraph` : plusieurs courbes superposées (tons `accent` /
  `faint` / `good` / `bad`), axe de symétrie, points marqués, racines sur l'axe des x, bande
  d'image ombrée, asymptotes horizontales, ligne de test horizontale (avec points
  d'intersection). Chaque courbe peut avoir son propre sous-intervalle d'échantillonnage
  (`xMin`/`xMax` par courbe) — utile pour une portion restreinte en accent sur fond de courbe
  complète en fané (ex. sin restreint à [−π/2 ; π/2] sur fond de sinusoïde complète). `xTickLabels`
  permet des étiquettes symboliques (ex. "π/2") plutôt que la valeur décimale brute. Couvre la
  quasi-totalité des besoins graphiques d'un chapitre sur les paraboles ou les fonctions
  trigonométriques sans dupliquer le moteur de tracé par cas d'usage. L'axe vertical se plante à
  x=0 réel (pas au bord gauche du cadre) : attention si on le retouche, l'échelle est calée sur
  `xMin`, pas sur un `xAxisMin` séparé comme dans `functionGraph`.
- `fencedEnclosure` — schéma géométrique (mur + enclos rectangulaire + clôture), pas une courbe ;
  reste un kind séparé plutôt que d'être forcé dans `curvePlot`, qui ne modélise que des fonctions.
- `setMapping` — diagramme d'application entre deux ensembles A et B (points + flèches), pour
  injectivité/surjectivité/bijectivité. Positions verticales en fraction relative (0–1) par
  point, flèches par indices. **Utilise `useId()` pour l'id du marqueur de flèche** (pas un id
  fixe) car ce kind apparaît typiquement plusieurs fois sur une même page (3 diagrammes
  comparés) — un id fixe collisionnerait. Les autres composants à flèche du dossier (`cp-arrow`,
  `chain-arrow`, `fg-arrow`, `domain-arrow`) utilisent encore un id fixe ; ça reste sans
  symptôme visible tant que tous les marqueurs partageant l'id ont un rendu identique, mais
  `useId()` est la bonne pratique à suivre pour tout nouveau composant à marqueur.
- `circleAngles` — place 1 à N points sur le cercle trigonométrique par leur angle, avec
  accessoires optionnels (corde/sécante étendue via `connectPoints`, projections sur les axes,
  quadrants, arcs d'angle, étiquettes libres, construction de la tangente). `points[].tone` :
  `'accent' | 'good' | 'bad' | 'plan' | 'sky' | 'ink' | 'rose'` — 7 couleurs distinctes, réutilisables pour
  coder n'importe quel regroupement visuel (ex. par angle de référence sur un diagramme à
  plusieurs points), pas seulement une paire ou un triplet sémantique good/bad ; `'ink'` pointe
  vers `.svg-ink-stroke` (jamais `.svg-ink`, fill-only). `points[].sublabel` ajoute une 2e ligne
  d'étiquette (`<tspan>`, ex. l'équivalent en radians d'un angle en degrés). `pointLabelStyle:
  'mono'` (défaut `'italic'`, jamais retouché) bascule vers IBM Plex Mono sans italique ET projette
  chaque étiquette RADIALEMENT (le long de l'angle du point, à un rayon élargi) plutôt que par
  décalage x/y de quadrant — nécessaire dès qu'un diagramme a beaucoup de points proches en angle
  (< 20° d'écart) avec des étiquettes à 2 lignes, sous peine de chevauchement entre points voisins.
- `vectorPlane.regions` (optionnel, 6e ch. 6) — zones ombrées sous le reste du dessin : `polygon` (coordonnées
  du plan) ou `ring` (couronne, `rInner: 0` = disque plein ; rayon moyenné comme `circles`), tons `accent` /
  `good` / `bad` (classes `svg-band*`). Aucun rendu existant ne change.
- `vectorPlane.circle`/`circles` — **ne peut jamais rendre une ellipse**, même sur un domaine
  anisotrope (`xMax-xMin ≠ yMax-yMin`) : `VectorPlane.tsx` calcule le rayon pixel en **moyennant**
  le rayon mis à l'échelle en x et celui mis à l'échelle en y, et dessine toujours un `<circle>` SVG
  vrai (rayon pixel unique). Pour illustrer visuellement un domaine affine/non orthonormé (où un
  cercle devrait paraître écrasé), utiliser `grid: true` à la place — les lignes de grille SONT
  mises à l'échelle x/y indépendamment et rendent fidèlement des cellules rectangulaires sur un
  domaine anisotrope (vérifié par capture d'écran, `lieux-geometriques`).
- `unitCircleArc` — cercle trigonométrique + rayon + arc + projection, pour arcsin/arccos/arctan.
  `mode` distingue une géométrie de projection réellement différente (horizontale sur l'axe y
  pour sin, verticale sur l'axe x pour cos, sur la tangente géométrique verticale pour tan) —
  pas juste une couleur qui change. Props FACULTATIVES (19/12/2026 ; absentes : rendu d'avant) : `axisNames`
  (`horizontal`, `vertical`, `tangente` — axes fléchés et nommés dans le cadre ; en sin ⁄ cos le nom horizontal est
  posé juste après le cercle, l'axe ne le dépassant que de 12 unités), `valueLabel` (défaut « x » en sin ⁄ cos, rien
  en tan ; donné en tan : sur la tangente, à droite du point), `valueLabelOffset` ⁄ `arcLabelOffset` (`dx`, `dy` en
  unités du dessin 190 × 190 ; le « x » par défaut sortait du cadre, à gauche en sin, en bas en cos).
- `polygonDiagonals` — polygone régulier avec TOUTES ses diagonales tracées (les diagonales sont
  énumérées par le composant, jamais saisies). Distinct de `circleDiagram.inscribedPolygon`, qui
  ne dessine que les côtés.
- `circularPermutation` — `n` objets en cercle + la symétrie qui les identifie : `mode:
  'rotation'` (arc, cas de la table) ou `'reflection'` (axe, cas du collier) — deux géométries
  réellement différentes, pas une couleur qui change.
- `groupPartition` — pool de jetons réparti dans des boîtes nommées de tailles fixées (largeur de
  boîte proportionnelle à la taille) : répartition multinomiale, personnes en groupes ou objets
  en boîtes numérotées.
- `letterTiles` — rangée de tuiles-lettres colorées par identité + légende des effectifs
  (permutation avec répétitions / anagrammes).
- `pascalTriangle` — triangle de Pascal, coefficients CALCULÉS par le composant ; `pascalRelation`
  met en évidence un coefficient et ses deux parents, reliés par les traits de la relation.
- `vectorPlane.points[].open` (optionnel, 6e ch. 9) — point CREUX (contour de la teinte, intérieur `--surface`) pour une
  extrémité exclue ou un point exclu d'un lieu ; absent : point plein, rendu inchangé. Rappel : un `vectorPlane` où un
  cercle ou un angle compte doit avoir un domaine au rapport 16/15 (viewBox 320 × 300).
- `stepFunction.pointsAuxSauts` (optionnel, 6e ch. 8) — point plein en haut de chaque saut (valeur de F en xᵢ) et
  point vide en bas (valeur juste avant) ; absent : rendu inchangé.
- `categoricalBarChart` — barres à catégories NOMMÉES (étiquettes textuelles), verticales ou
  horizontales, échelle linéaire ou logarithmique, une teinte par barre et la valeur affichée au
  bout. Distinct de `histogram`, dont les barres sont positionnées par `from`/`width` sur un axe
  numérique et qui ne sait ni mettre une barre en évidence ni étiqueter les valeurs — un seul kind
  couvre ainsi la comparaison à 2 catégories, les distributions indexées par k, et la comparaison
  log sur 3 ordres de grandeur.
- `sequenceOutcomes` — plusieurs séquences d'issues DÉPLIÉES (une ligne = un chemin complet, avec
  la probabilité de chaque tirage et celle du chemin), plus l'accolade regroupant les lignes
  équiprobables. Ce qu'un `weightedTree` (2 niveaux) ne peut pas représenter pour 3 tirages.
- `frequencyStabilization` — ligne brisée des fréquences relevées au fil des répétitions, avec la
  valeur limite en pointillés (probabilité expérimentale). Distinct de `sequencePlot`, qui
  étiquette CHAQUE point et affiche son rang sous l'axe — illisible pour plusieurs dizaines de
  relevés, alors que le grand nombre de répétitions EST le sujet ici.
- `universePartition` — rectangle Ω découpé en bandes verticales (la partition) traversé par un
  événement dessiné en ellipse ombrée : la figure de la loi des probabilités totales. Distinct de
  `vennDiagram` (2 cercles, univers non découpé) et de `groupPartition` (jetons en boîtes, sans
  événement transversal).
- `naturalFrequencies` — colonnes de MÊME hauteur, chacune redécoupée à sa propre échelle (chaque
  colonne est son propre 100 %), effectifs en regard : oppose visuellement deux conditionnements
  inverses (P(T⁺|malade) contre P(malade|T⁺)). Distinct de `categoricalBarChart`, dont chaque
  barre porte UNE valeur sur une échelle commune.
- `complementBar` — une seule barre de longueur 1 partagée en deux parts complémentaires, avec un
  contre-exemple barré optionnel. Distinct de `categoricalBarChart`, qui dessinerait deux barres
  séparées : ici c'est le partage d'UNE MÊME barre qui porte le sens.

- `scatterPlot` (5e ch. 6) — nuage de points d'une série à deux variables. Axes au bord gauche et au bord bas du cadre
  (un nuage statistique contient rarement l'origine), brisure d'axe dessinée quand `xMin > 0` ou `yMin > 0`. Options :
  `lines` (droites y = ax + b coupées au cadre ; l'étiquette se place du côté libre du trait — ancre « end » au-dessus
  d'une droite qui monte, « start » au-dessus d'une droite qui descend, l'inverse avec `labelPos: 'below'` — jamais
  centrée sur le trait), `marks` (cibles G, G₁, G₂ : anneau + point ; `labelPos` parmi 8 positions dont
  `'below-right'`… pour un point posé sur une droite), `residuals` (écarts verticaux ; `squares` : de VRAIS carrés à
  l'écran, côté = longueur en pixels de l'écart, à droite du segment sauf au bord droit), `quadrants` (axes pointillés
  par G, signes + / − dans les coins, `rectangles` verts / rouges selon le signe du produit des écarts), `bands`
  (bandes verticales, étiquette en bas de la bande), `compact` (petits nuages en `illustrationGroup`). Id du marqueur
  de flèche par `useId` (plusieurs nuages par page), `markerUnits="userSpaceOnUse"` compensé (strokeWidth 1,5).
  Graduations en « − » et virgule décimale ; étiquettes par `mathLabelTspans` (`G_1`). Seules classes du thème
  (`svg-accent`, `svg-band-good`…), aucun ajout à `index.css`. Piège relevé : un point remarquable au bord droit avec
  `labelPos: 'right'` sort du cadre — élargir `xMax` ou placer l'étiquette au-dessus.

Toutes les illustrations utilisent les classes CSS `svg-ink` / `svg-line` / `svg-accent` /
`svg-good` / `svg-bad` / `svg-faint` définies dans `src/index.css`, qui pointent vers les variables
de thème — elles s'adaptent donc automatiquement au thème sombre.

## Données de base d'un graphe (`curvePlot`, `vectorPlane`) — leçon du 19/12/2026

Demande du professeur (6e (6h) « Fonctions réciproques & cyclométriques ») : un graphe montre TOUJOURS ses axes nommés, ses points
particuliers marqués AVEC leurs coordonnées exactes quand le texte voisin s'en sert, le nom de chaque courbe dans sa couleur dès
qu'il y en a plusieurs (y = x comprise), ses asymptotes tracées ET nommées. Sans toucher aux composants :
- étiquette placée à la main (`textLabels`, ou `vectorPlane.points` avec `node: false`) plutôt que `labelPos`, qui tombe souvent
  sur une courbe ou un pointillé ; une graduation de `xTicks` ⁄ `yTicks` posée sur une asymptote, sur l'autre axe (« 0 ») ou
  sur un zéro de la courbe est barrée : la retirer, la vider (`xTickLabels: { [x]: '' }`) ou l'écrire à côté en `textLabels` ;
- le nom d'axe « x » est collé au bout de l'axe : borner la courbe (`xMax`) pour qu'elle n'y arrive pas ;
- figure avec y = x : repère ORTHONORMÉ, soit en `curvePlot` large une étendue en x égale à 2,35 × l'étendue en y
  (540 × 230 px), soit un `vectorPlane` au rapport 16⁄15 ;
- `setMapping` n'a aucun champ d'étiquette libre : tout ajout demande une extension du composant (`unitCircleArc` a reçu
  `axisNames` ⁄ `valueLabel` ⁄ décalages le même jour, voir son entrée).
- `circleDiagram` : `radiusLabel` SANS secteur trace le rayon (vers `startAngle`, 0 par défaut) et l'étiquette au-dessus
  (avant : rien n'était dessiné — « r = 15 » de la grande roue) ; avec un secteur, rendu inchangé (l'étiquette d'un secteur à
  `startAngle: 0` reste barrée par le rayon : à déplacer en contenu — 5e (6h)
  « Fonctions trigonométriques », roue du forain : `pointALabel: 'r=15'` au bout du rayon horizontal, court pour ne pas sortir
  du cadre de 300 ; jamais une figure en miroir qui contredirait le sens de rotation du modèle).
- `curvePlot` dans un `illustrationGroup` : d'après sa LARGEUR RÉELLE à l'écran (19/12/2026, ordinateur ET téléphone ; avant :
  téléphone seulement, par `(max-width: 480px)`). `CurvePlot` mesure son `<svg>` (`groupeIllustrations.ts::useLargeurRendue`,
  `useLayoutEffect` + `ResizeObserver` ; étape cachée = largeur inconnue = format écrit) et passe au format COMPACT sous 486 px
  (graduations 12,5 sur 640 : < 9,5 px) ; il pose `cp-groupe-adapte` et le groupe prend des colonnes d'au moins 290 px
  (`index.css`, `.diag-multi:has(.cp-groupe-adapte)`, écran seulement : deux colonnes sur ordinateur, une dans un encadré
  d'exemple ou sur téléphone ; graphe `compact` plus bridé à 50 % ; marge intérieure du cadre 10 px au-delà de 480 px).
  Mesures avant ⁄ après : `content-history.md`, puce « suite 3 » du 19/12/2026. **Rendu de référence** (format écrit dans le
  contenu, grille d'origine, AUCUNE classe) : pré-rendu (`window.__prerendu`), impression (`beforeprint` + media `print`, remis
  par `flushSync` avant la mise en page), fichier exporté (`buildHtml.ts` clone la page sous `avecFiguresDeReference`), chapitre
  caché du panneau « Imprimer le chapitre » (`FiguresDeReference.Provider` dans `ImpressionPage`) — empreintes SVG identiques à
  avant. Une étiquette posée pour le format large peut toucher la courbe au format compact (texte deux fois plus grand par
  rapport au dessin) : relire les captures à 1 280 ET 390 px.

## Indices dans les étiquettes (`mathLabel.tsx`)

Les labels d'illustration (`points[].label`, `yAxisLabel`, `textLabels[].text`, etc.) sont du texte
BRUT dans un `<text>` SVG — ils ne passent jamais par `RichText`/KaTeX (voir
`.claude/rules/content-authoring.md`). Pour un indice (ex. "u_n", notation très fréquente dans le
chapitre Suites), la convention LaTeX `_` est reconnue par `mathLabelTspans(text, fontSize)`
(`src/components/illustrations/mathLabel.tsx`) : elle découpe la chaîne en `<tspan>` SVG avec un
vrai décalage de ligne de base pour tout ce qui suit un `_` (`_n` un seul caractère, `_{...}` pour
plusieurs). Sans `_`, le texte ressort inchangé — fonction sans effet de bord sur les labels qui
n'en ont pas besoin. Appliquée dans `CurvePlot.tsx` et `SequencePlot.tsx` (les deux seuls
composants dont des chapitres déjà en production utilisent cette notation) ; à réutiliser pour tout
futur label d'illustration qui en aurait besoin ailleurs plutôt que de laisser passer un `_` brut.

## Marqueurs de flèche d'axe (`<marker markerUnits="userSpaceOnUse">`)

Les ~14 composants qui dessinent une flèche de bout d'axe (`cp-arrow`, `fg-arrow`, `domain-arrow`,
etc. — convention commune documentée dans `.claude/rules/content-history.md`) déclarent TOUJOURS
`markerUnits="userSpaceOnUse"` sur leur `<marker>`, jamais la valeur par défaut
(`markerUnits="strokeWidth"`, implicite si l'attribut est omis). Bug constaté à l'écran (signalé
par l'utilisateur sur un export A4 imprimé, chapitre `fonctions-logarithmes`) : avec la valeur par
défaut, le marqueur reste à une taille FIXE en pixels d'écran dès que `vector-effect:
non-scaling-stroke` est posé sur la ligne qui le référence (toutes les lignes d'axe du site, voir
plus haut) — il ne suit PAS la réduction CSS du cadre (`.diagram-frame { width: N% }`, utilisée à
la fois par l'export HTML A4 et par toute réduction manuelle d'un diagramme), devenant
disproportionné dès que le diagramme est nettement rétréci. `userSpaceOnUse` corrige ce
comportement, mais change aussi le calcul de taille du marqueur (il n'est plus multiplié par le
`strokeWidth` de la ligne) : pour garder un rendu identique à l'écran normal, `markerWidth`/
`markerHeight`/`refX`/`refY` et les coordonnées du `<path>` interne (quand le marker n'a pas son
propre `viewBox`) doivent être multipliés par le `strokeWidth` de la ligne qui le référence (ex.
`markerWidth="8"` × `strokeWidth="1.5"` → `markerWidth="12"`). Pour un marker qui a déjà son propre
`viewBox` (ex. `PlaneSketch.tsx`, `SolidCavaliere.tsx`), seuls `markerWidth`/`markerHeight` ont
besoin de cette compensation — `refX`/`refY`/le path interne restent dans le repère du `viewBox`,
indépendants de `markerUnits`. Tout nouveau marker d'axe doit suivre cette même convention dès sa
création, jamais la valeur par défaut.

**Id UNIQUE par figure (`useId`), jamais un id fixe** (19/12/2026) : une page de chapitre garde TOUTES ses étapes dans le
DOM (une seule visible) ; `url(#cp-arrow)` visait le PREMIER marqueur du document, souvent dans une étape cachée
(`display: none`) → aucune flèche dessinée dans les figures suivantes (5e (4h) « Trigonométrie », points 9 et suivants).
Mesuré sur 8 chapitres × 4 affichages : 148 vues de points sur 436 avaient des flèches cassées, 0 après. Corrigés :
`CurvePlot`, `FunctionGraph`, `DomainNumberLine`, `ChainDiagram`, `CompositionIntroDiagram`, `CompositionNumericDiagram`,
`MachineDiagram` (marqueurs) et `VennDiagram` (découpes `clipPath`), comme `ScatterPlot` ⁄ `SequencePlot` ⁄ `SetMapping`.
Les ids de React 19 (`_r_1_`) passent tels quels dans `url(#…)`. Même règle pour tout `<clipPath>`, `<pattern>`, dégradé.
