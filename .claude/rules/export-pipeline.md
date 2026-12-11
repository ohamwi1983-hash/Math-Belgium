---
paths:
  - "src/lib/export/**"
  - "src/components/chapter/ExportSection.tsx"
---

# Export HTML (A4)

`ExportSection` (`components/chapter/ExportSection.tsx`), affiché en bas de chaque page de
chapitre, télécharge le chapitre en `.html` — seul format d'export du site (Word/PDF/PowerPoint
retirés, voir `.claude/rules/content-history.md`) — via `src/lib/export/` :

- `buildHtml.ts` (`buildHtmlBlob`) reste du vrai DOM/CSS, jamais rasterisé : clone `.page`, retire
  `.no-export`/`iframe`, copie l'intégralité du CSS du site (+ `katex.min.css`) et inline chaque
  police en `data:` URI (fichier autonome, ouvrable hors ligne). Réduit chaque diagramme autonome
  à 55% de sa taille réelle (`ECHELLE_DIAGRAMMES_HTML`/`STYLE_DIAGRAMMES`), à l'exclusion des
  mini-diagrammes groupés (`.diag-multi`, déjà réduits par leur colonne de grille). Ce 55% est une
  **règle générale indépendante** du reste du CSS mobile/écran du site (`.diagram-frame--compact`,
  le bump de police `fontSize` des composants d'illustration, `vector-effect: non-scaling-stroke`
  — tout ça reste écran uniquement) : calibrée empiriquement pour l'impression A4 seule, à ne
  jamais mélanger avec les règles de lisibilité mobile qui répondaient à un besoin différent
  (texte/traits trop petits sur petit écran, pas trop de place prise sur une feuille imprimée).
  40% rendait les graduations/étiquettes d'un diagramme nettement plus petites que le corps de
  texte environnant à l'impression ; 70% faisait prendre à un diagramme simple une hauteur de page
  disproportionnée. 55% (52 % depuis la mise en page compacte, voir plus bas) est le point où le texte du diagramme rejoint la taille du texte courant,
  vérifié par simulation d'impression A4 (viewport à la largeur de contenu A4, `emulateMedia:
  'print'`) sur un diagramme simple ET un diagramme dense à plusieurs étiquettes, puis confirmé sur
  le vrai fichier exporté (impact mesuré : page count inchangé sur un chapitre simple, +2 pages sur
  33 pour le chapitre le plus dense du site). Pagination A4 via CSS Paged Media (`@page`,
  numérotation `n / total`).
  **Mise en page compacte (demande utilisateur : trop de pages, garder juste la place de
  perforer)** : `@page` 9 mm haut / 11 mm bas / **17 mm à gauche et à droite** (trous ISO 838 à
  12 mm du bord, Ø 6 mm → bord du trou à 15 mm, 2 mm de garde) ; sous `@media print`, `.page` perd
  sa colonne d'écran (`max-width` 760 px, marges intérieures 56/24/96 px, qui s'AJOUTAIENT aux
  marges @page), espacements verticaux et marges intérieures des callouts/exemples/cadres resserrés ;
  seuls les blocs courts restent insécables (`figure`, `.diagram-frame`, tableau de signes, cartes,
  `.wrong-right`) — un exemple ou un callout long refusant de se couper laissait des demi-pages
  blanches — avec titres solidaires de la suite (`break-after: avoid`) et `orphans`/`widows` 3.
  Échelle des diagrammes ramenée de 55 à 52 % pour garder la même taille absolue (≈ 92 mm) dans la
  colonne élargie. Mesuré sur le PDF A4 réel du fichier exporté : trigonométrie 42 → 29 pages,
  second degré 20 → 16, nombres complexes 42 → 30, lieux géométriques 35 → 28.
- `downloadBlob.ts` — téléchargement natif du navigateur (`URL.createObjectURL` + `<a download>`).
- `buildHtmlBlob` est chargé à la demande (`import()` dynamique dans `runExport.ts`), pas au
  chargement de la page.
- Exception : le mode « Projeter en classe » a son propre « Télécharger en PowerPoint / en PDF », avec ou
  sans les annotations du professeur (`lib/projection/exportPptx.tsx::telechargerProjection`, `pptxgenjs` ou
  `jspdf` chargés à la demande), qui réutilise `toutesLesReglesCss` / `retirerPreferenceSombre` /
  `inlinerPolices` de `buildHtml.ts` (exportées pour lui) — voir `chapter-components.md`, « Mode
  projection » et « Projection annotée ». L'export du CHAPITRE reste HTML seulement.
  Traceur 3D (11/12/2026, autres solides et coniques) : même scène SVG dans la page blanche (surface ombrée = `<g opacity>`
  rastérisé comme le reste) ; notes du PowerPoint enrichies (« Plan sécant réglé (h = …, β = …°, d = …) : ellipse (…) »,
  « Section par le plan réglé … : cercle de rayon 2 ») — voir `chapter-components.md`, « Autres solides et sections d'un cône ».
  Lot 3 des traceurs 3D (11/12/2026) : même scène (ombre, trois plans, deux droites, patron à l'instant de l'export, tour
  automatique à l'angle atteint) avec ses boîtes d'information en texte SVG ; notes `notesLot3` (`espace.ts`) : « Ombre au soleil :
  hauteur du soleil α = 40°, direction θ = 240° », « Ombre du solide : polygone ABF′G′H′D… », « Piquet [P₀P] … ≈ 3,58 », « Trois
  plans : π1 : … → un seul point commun : I(1 ; 2 ; 3) », « Deux droites : … : gauches (distance : HK = 4, …) », « Patron : cube
  déplié à 50 % » ; texte invisible du PDF : `pourPdf` écrit aussi α → « alpha », θ → « theta », → → « -> ».
  Depuis le 01/12/2026 (« Projeter un exercice » = le VRAI générateur dans la scène, la version papier P1 du
  28/11/2026 et ses pages énoncé / corrigé exportées sont retirées), ce même export ajoute, juste après une diapo
  « S'entraîner », une page « Exercice du générateur — titre » par ÉCRAN du générateur où le professeur a écrit
  (`pagesAnnoteesExercice`, genre `exercice`, ordre exercice puis écran) : FOND BLANC + titre (« gen7 · exercice n° 1 ·
  étape 2 »), les traits par-dessus (`ScenePageGenerateur`), notes « Exercice du générateur — … — étape 2 — après « … » ».
  Choix : pas de capture de l'iframe — elle ne montre que l'écran du moment (souvent fermée à l'export) et une photo de
  chaque écran au moment où on le quitte serait lourde et fragile ; un écran sans trait n'est pas exporté. Plus aucun
  registre d'adaptateurs chargé par la projection. Séance P1 gardée : la page `x:<id>` (énoncé) part en page blanche
  titrée, les pages du corrigé `x:<id>:<k>` sont ignorées. Jamais les points de participation ni la vidéo — voir
  `chapter-components.md`, « Outils par-dessus ».
  **Depuis le 10/12/2026 (écran du générateur figé sous les traits)** : le choix ci-dessus est remplacé pour les écrans
  ANNOTÉS — chacun garde un instantané HTML de ce que montrait le générateur quand le professeur écrivait
  (`DonneesAnnotations.ecrans[clé de page]`, `EcranGenerateur` = `cadre` dans la scène + `inst` de `capturerZone` + `t`,
  capturé pendant la séance : `components/projection/instantanesEcrans.ts`, voir `chapter-components.md`, « Projeter un
  exercice »). `elementsAnnotes` le joint à l'élément `exercice` (`ecran`) ; `ScenePageGenerateur` le dessine
  (`.exo-export--ecran`, `DessinInstantane` posé au `cadre`, même échelle qu'au tableau — un trait qui barrait « f(x) = … »
  barre « f(x) = … ») ; sans écran figé (séance / publication d'avant, budget dépassé) : fond blanc + titre comme avant. Mêmes
  pièces partout : export annoté PowerPoint et PDF (image de fond rastérisée par le `<foreignObject>` habituel : les styles
  sont en ligne, KaTeX dans la feuille autonome), PDF publié (`leger`), « Revoir le cours » des élèves (`PageLecture`).
  Notes du PowerPoint : « Traits écrits sur le générateur projeté, sur l'écran tel qu'il était à ce moment-là. » + « Écran
  du générateur : <texte lisible> » (réponses tapées comprises) ; PDF : ce texte, invisible, sur l'écran (cherchable,
  Latin-1). Une séance sans générateur donne exactement les mêmes données et le même fichier qu'avant.
  Écran blanc enrichi (28/11/2026) : gabarits et morceaux collés sont rendus DANS le fond de leur page blanche
  (`ObjetsExport`, rastérisé avec elle : sous le surligneur et le stylo, sans hachures) ; aires, tangentes, points,
  vecteurs et courbes à paramètres (valeur du moment) dans le calque du stylo (`peindreCourbes(…, elements)` +
  `EtiquettesTraceur`) — voir `chapter-components.md`, « Écran blanc enrichi ».
  Lot 1 du traceur 2D (11/12/2026 : sécante, courbe de la dérivée, asymptotes, résolution graphique, rectangles) : même
  chemin, rien de nouveau à rastériser — dessin `peindreAvantAnalyse` / `peindreApresAnalyse` (`analysePeinture.ts`, appelés par
  `peindreCourbes`), étiquettes `etiquettesAnalyse` (appelée par `EtiquettesTraceur`), valeurs animées prises à l'instant de
  l'export ; notes du PowerPoint et texte invisible du PDF (à la suite des aires, en haut à gauche) = `notesAnalyse`
  (`analyse.ts` : « Résolution graphique de f(x) ≥ 4 : S = ]−∞ ; −2] ∪ [2 ; +∞[ », « 10 rectangles à gauche sous f de 0 à 3 :
  S = 7,695 (intégrale = 9) », « Asymptotes de h : AV x = 2 ; AH y = 0 », « Sécante à f en a = −2, h = 1 : taux de variation
  = −3 »…) ; `pourPdf` écrit aussi ∞, ∪, ∩, ∅, ℝ, ≤, ≥, ′ en Latin-1. Une page sans ces outils : mêmes notes, même fichier.
  Lot 2 du traceur 2D (11/12/2026 : nuage de points et droites d'ajustement, lois normale et binomiale) : même chemin — dessin
  `peindreAvantStat` / `peindreApresStat` (`statistiquePeinture.ts`, appelés par `peindreCourbes`), étiquettes `etiquettesStat`
  (appelée par `EtiquettesTraceur`), paramètres animés pris à l'instant de l'export ; notes et texte du PDF à la suite = `notesStat`
  (`statistique.ts` : « Nuage de 7 points ; point moyen G(4 ; 1,9) ; droite de Mayer y = 0,4x + 0,3 (G₁(2 ; 1,1), G₂(5,5 ; 2,5)) ;
  r ≈ 0,99 (corrélation positive très forte) », « Loi normale N(170 ; 8) ; P(X ≤ 180) ≈ 0,8944 ; repères μ ± σ (68,27 %)… »,
  « Loi binomiale B(100 ; 0,5) ; P(X ≤ 55) ≈ 0,8644 ; normale superposée N(50 ; 5), approximation avec correction de continuité
  ≈ 0,8643 ») ; `pourPdf` écrit aussi μ, σ en lettres (« mu », « sigma »). Une page sans ces outils : mêmes notes, même fichier.
  Lot 3 du traceur 2D (11/12/2026 : transformée, réciproque, fonction par morceaux, cercle et sinusoïde, noms des axes ; ajouts du
  professeur : courbe cachée, fonction construite à partir d'autres) : même chemin — dessin `peindreAvantFonctions` /
  `peindreApresFonctions` (`fonctionsPeinture.ts`, appelés par `peindreCourbes`, qui grise l'originale d'une transformée et ne dessine
  ni une courbe cachée ni ce qui s'appuie sur elle : `elementsAffiches`), étiquettes `etiquettesFonctions` (appelée par
  `EtiquettesTraceur`) ; les NOMS DES AXES sont dans le fond : `FondBlancTableau` reçoit `noms` (`nomsAxesDe(liste)`) aux deux endroits
  de l'export (page exportée, `PageLecture` de « Revoir le cours ») comme à l'écran (`FondPage`). Notes et texte du PDF à la suite =
  `notesFonctions` (`fonctionsOutils.ts` : « Transformée (translation) : g(x) = f(x − 2) + 1 = (x − 2)^2 + 1 ; P(0 ; 0) → P′(2 ; 1) »,
  « Réciproque f⁻¹ (symétrie par rapport à y = x) sur [0 ; 16] ; M(2 ; 4) et M′(4 ; 2) », « h(x) = 2x+3 si x < 2 ; 4x−5 si x >= 2 »,
  « h est discontinue en 2 : limite à gauche 7, limite à droite 3 », « Cercle trigonométrique et courbe de sin : x = π/2 rad,
  sin x = 1 », « Noms des axes : axe des x « temps (s) », axe des y « hauteur (m) » ») ; une fonction qui en appelle d'autres est
  notée TELLE QU'ELLE A ÉTÉ TAPÉE (« h(x) = f(x)/g(x) »), une courbe cachée suivie de « (cachée) » ; le registre des fonctions de la
  page (`enregistrerFonctionsPage`) est posé avant les notes. `pourPdf` écrit aussi ⁻¹ (« ^-1 ») et ≠ (« != »). Une page sans ces
  outils : mêmes notes, même fichier.
  Cadres déplaçables du traceur 2D (11/12/2026, `lib/projection/cadres.ts`) : la place choisie à la main d'une boîte d'information
  calculée est un élément `cadres` de la page ; `CalqueEtiquettes` (page exportée) et `PageLecture` (« Revoir le cours ») rendent les
  mêmes `EtiquettesTraceur` / `EtiquettesEquations` / `EtiquettesLieux`, qui la lisent : la boîte est exportée là où le professeur l'a
  posée (bornée à la page), SANS `ContexteCadres` (rien d'interactif, calque `aria-hidden` comme avant). Aucune note ajoutée ; une page
  sans élément `cadres` : même rendu, même fichier.
  Aire EXACTE (11/12/2026, `primitive.ts`) : rien de nouveau à rastériser (l'étiquette du tableau porte la valeur exacte et, si
  « Montrer le calcul » est coché, les rangées du calcul). Notes du PowerPoint et texte du PDF : `noteAire` donne la valeur exacte
  (« Aire sous f de 0 à 1 : = e − 1 ≈ 1,72 ») ; `notesCalculAire` (aireCourbes.ts) ajoute, SEULEMENT case cochée, une ligne par ligne
  de calcul (« Calcul : ∫ de 0 à 1 eˣ dx = [eˣ] de 0 à 1 = e¹ − e⁰ = e − 1 ») ; `texteDeLatex` lit aussi \int, [ ]ₐᵇ, e, ln, sin,
  cos, exposants, \cdot ; `pourPdf` écrit les exposants hors Latin-1 avec « ^ » (e⁰ → e^0, eˣ → e^x ; ¹ ² ³ seuls restent). Case
  décochée, ou aucune primitive simple : mêmes notes qu'avant (valeur exacte mise à part).
  Lot 1 des gabarits (11/12/2026 : Horner,
  triangle, loi de X, plan de Gauss, Pascal, tableau libre) : même chemin, rien de changé dans l'export ; un gabarit d'un type
  inconnu n'est pas exporté (`estObjet`). Lot 2 des gabarits (11/12/2026 : histogramme / bâtons, deux variables, dichotomie,
  composition, solutions sur le cercle, principe multiplicatif, cadres du cours) : même chemin, rien de changé dans l'export
  (barres, polygone cumulé, second point du cercle et cadres colorés sont des formes SVG du gabarit ; nom dans le texte de
  remplacement PowerPoint). Lot 3 (11/12/2026 : arbre plus grand / replié, Venn en probabilités, droites superposées) : même
  chemin, rien de changé (trois points des nœuds repliés, n / N et « ∩ » / « ∪ » font partie du gabarit ; les
  boutons « − / + » et « ✎ » sont des boutons de la sélection, jamais exportés).

## Impression des chapitres (bouton « Imprimer », Ctrl+P, fichier « Télécharger ce chapitre »)

Décisions de l'utilisateur (choix fait sur de vraies impressions A4 comparées) :
- **Police d'impression : Andika** (titres, texte, étiquettes, légendes, graduations des figures —
  `--sans`/`--serif`/`--mono` redéfinis sous `@media print` dans `index.css`) ; formules en KaTeX.
- **Paragraphes justifiés** à l'impression, coupure des mots en français (`hyphens: auto`).
- **Version aménagée** : menu « Imprimer » → « Chapitre — version aménagée »
  (`lib/imprimer.ts::imprimerChapitreAmenage`, classe `print-amenage` sur `body`) — Atkinson
  Hyperlegible 14 pt, interligne 1,8, NON justifiée (dyslexie), pas d'italique, contraste et encadrés
  renforcés, figures pleine largeur, une section par page. Même contenu, mise en page seule.
  Proposée PARTOUT où l'on imprime (demande de l'utilisateur) : menu « Imprimer » du sommaire, section
  de fin de chapitre « Imprimer ou télécharger ce chapitre » (`ExportSection` : Imprimer / Imprimer —
  version aménagée / HTML (A4) / HTML (A4) — version aménagée) et sous le formulaire. Le fichier HTML
  aménagé (`buildHtmlBlob(chapter, true)`, suffixe `-amenage.html`) porte `<body class="print-amenage">` :
  il s'affiche comme la version normale à l'écran et s'imprime en version aménagée.
- **Formulaire** : même règles (« Formulaire seul » en Andika, formules et conditions justifiées ;
  « Formulaire — version aménagée », classes `print-formulaire-only` + `print-amenage`, en une seule
  colonne). Accessible depuis le menu « Imprimer » et par les deux boutons sous le formulaire.
- Polices servies par le site (`@fontsource/andika`, `@fontsource/atkinson-hyperlegible`, sous-ensemble
  latin, importées dans `main.tsx`) — jamais Google Fonts : `buildHtml.ts` ne peut recopier et inliner
  que des `@font-face` de même origine. `imprimer.ts` les charge avant `window.print()` (et les
  précharge en tâche de fond à l'ouverture d'un chapitre) : sinon la première impression sortirait
  dans la police de secours. Il charge aussi TOUTES les polices KaTeX : la page de chapitre n'affiche
  qu'une vue à la fois (parcours, voir `chapter-components.md`), les formules masquées n'ont donc pas
  déclenché leur chargement — sans ça, 4 chapitres sortaient avec des formules mal composées.

## Panneau « Imprimer le chapitre » (professeur connecté seulement, maquette A du 05/12/2026)

**Décision du professeur** : le VISITEUR (élève, pas connecté) garde EXACTEMENT le menu d'avant (Imprimer, version
aménagée, formulaire seul / aménagé, fichiers HTML A4) sans aucune mention du panneau ; le panneau n'existe que pour un
professeur connecté — entrée « Plus de réglages d'impression… » du menu « Imprimer » (`OutilsChapitre`, `.lecture-menu-plus`)
et de la section du bas (`ExportSection`, `.export-plus`), route réservée `/{niveau}/{slug}/imprimer`
(`routes/ImpressionPage.tsx`, garde : `comptes.md`, « Panneau « Imprimer le chapitre » »). **Avec les réglages par défaut,
le document est IDENTIQUE à l'impression actuelle** « Imprimer » (et « version aménagée » quand on choisit Aménagée) : même
contenu, même mise en page, même nombre de pages, même texte (`pdftotext` comparé).

**Une seule chaîne** : le panneau rend le chapitre CACHÉ (`.imp-source` : `SiteHeader` + `ChapterPage impression`, même DOM
que la page du chapitre, corrections du cours appliquées par `useChapitreCorrige`) ; `lib/impression/document.ts::
construireDocument` en CLONE l'en-tête et `.page` puis applique les réglages ; le résultat est posé dans `.imp-sortie`
(affiché seulement à l'impression, `impression.css`) et les classes de `body` (`print-amenage`, `imp-taille-*`) sont posées
tant que le panneau est ouvert (règles `@media print` seules) : la page s'imprime telle quelle (bouton → `imprimer.ts::
imprimerPage`, qui charge Andika / Atkinson / toutes les KaTeX avant `window.print()`, comme le menu ; Ctrl+P aussi).
Fichier : `buildHtml.ts::buildHtmlBlobDepuis(page, titre, classesCorps)` (même fichier que `buildHtmlBlob`, qui l'appelle ;
classes du document portées par `.page`, celles de `body` recopiées).

**Réglages** (`lib/impression/reglages.ts`, PUR ; gardés par chapitre : `localStorage` `impression:{niveau}/{slug}`) :
- « Quoi imprimer ? » : chapitre entier (défaut) / points choisis (liste numéro + titre + pages estimées, Tout cocher / Tout
  décocher, « Les points de l'évaluation du jj/mm » si une évaluation annoncée cite des points du chapitre ; « En plus » :
  introduction, synthèse, formulaire, mots du cours) / l'essentiel (par point : titre, phrases `essentiel`, encadrés
  définition / rappel / méthode — seulement les encadrés si pas d'`essentiel` — puis le formulaire ;
  `MorceauxImpression.tsx::EssentielDocument`) / le formulaire (comme « Formulaire seul ») / les mots du cours (`lexique` :
  mot, définition, exemple, groupés par point si `etape`, sinon « Pour tout le chapitre » ; `LexiqueDocument`).
- « Dans chaque point » (texte du cours) : définitions et propriétés toujours ; exemples avec solution / sans (une
  DÉMONSTRATION — `exempleLibre` « Démonstration — … » — reste) ; méthodes ; attention et pièges (`attention` + `piege`) ;
  pour comprendre (`intuition`) ; « Le sais-tu ? » et « À quoi ça sert ? » DÉCOCHÉS (jamais imprimés avant : ils sont rendus
  à leur place en texte seul, `.imp-option`, seulement dans la source du panneau — contexte `ImpressionPanneau`) ; figures.
- « Chapitre à compléter » (décoché) : vides choisis AUTOMATIQUEMENT (`marquerVides`, ordre du chapitre entier) — mots en
  `**gras**` du texte du cours (jamais titres, étiquettes, exemples, tableaux, légendes) → trait ; formules `$…$` des
  encadrés définition / rappel → case ; solutions des exemples (`exemple` : énoncé et titres d'étapes gardés, lignes à la
  place du texte des étapes, case résultat vide). Taille de chaque vide MESURÉE dans un cadre de mesure (mot + 0,9 em,
  formule + 18 px, étapes ≥ 1,15 × leur hauteur, au moins 2 lignes ; « Place pour écrire : grande » ×1,45 / ×1,35 / ×1,6, 3
  lignes) ; la MÊME boîte dans les deux versions : élève = vide (texte retiré du document, pas seulement caché), professeur =
  rempli en violet (#5b2ea6 ; en noir et blanc : gras souligné) → même mise en page, mêmes pages. Texte non justifié.
  Versions : boutons « Imprimer la version élève / professeur » et « Télécharger le fichier élève / professeur » (au lieu de
  la bascule « Version professeur en plus » de la maquette : écart accepté) ; la version professeur n'est posée dans la page
  que le temps de l'impression.
- « Mise en page » : normale / aménagée ; taille petite / normale / grande (10 / 11,5 / 13,5 pt ; aménagée 12 / 14 / 16 pt) ;
  couleur / noir et blanc (`.imp-nb` : aucun fond, encadrés en traits noirs, figures en gris) ; chaque point sur une
  nouvelle page (défaut : non en normale, oui en aménagée — `sautPoints: null` = la règle de la version) ; page de garde avec
  sommaire ; ligne « Nom, classe, date » ; cartouche de l'école (profil). Le cartouche, la ligne « Nom » ou la page de garde
  remplacent l'en-tête du site en haut de la première page.

**Aperçu** (`lib/impression/apercu.ts`) : cadre `iframe` de même origine ; CSS = toutes les règles du site réécrites pour
l'écran comme l'impression les lit (`@media print` appliqués, `@media screen` ignorés, largeur évaluée à 794 px — mesuré :
les requêtes de largeur d'une impression A4 voient la FEUILLE —, thème sombre ignoré, sauts de page → sauts de colonne) ; le
document coule dans des colonnes de la zone imprimable A4 d'`index.css` (180 × 271 mm), rangées par trois (`column-wrap`,
sinon une rangée) : la pagination est celle du moteur du navigateur. Piège trouvé : une boîte `overflow: hidden` (exemple
résolu) se coupe entre deux pages à l'impression mais part entière dans une colonne → passée en `overflow: clip` +
`display: flow-root` dans l'aperçu (`rendreFragmentables`). Nombre affiché avec « ≈ ».

**Vérifications** (05/12/2026, dossier de travail `impression-panneau/` : `verif.mjs`, `commun.mjs`, `variante.mjs` ; Vite de
développement + faux client de `scripts/verif-espace/`, session stockée simulée, `window.print` relevé) : visiteur — menu
inchangé (4 entrées), aucune mention du panneau, `/…/imprimer` → `/connexion?retour=…` ; professeur — entrée du menu et de la
section du bas, panneau `noindex`, vouvoiement ; vrais PDF A4 (`emulateMedia print` + `page.pdf`) comparés à l'impression
ACTUELLE du visiteur : réglages par défaut 127 / 127 pages (5e (6h) « Limites et asymptotes »), 48 / 48 (6e « Nombres
complexes »), 27 / 27 (4e « Statistique descriptive »), texte `pdftotext` identique ; aménagée 198 / 198, 75 / 75, 43 / 43,
texte identique ; points choisis, lacunaire élève = professeur (15 / 15, 8 / 8 pages), noir et blanc (même nombre de pages que
la couleur), page de garde + cartouche + ligne « Nom » (en-tête du site remplacé), l'essentiel, mots du cours, fichier HTML
professeur ; aperçu « ≈ » égal au PDF dans 25 cas sur 27 (écart d'une page : l'essentiel de « Limites » 21 / 22, points +
mots du cours de « Statistique » 11 / 10 ; « sans exemples » de « Nombres complexes » 39 / 40) ; 1 280 px et 390 px : 0 erreur
console, 0 débordement horizontal, barre fixe en bas sur téléphone ; bouton « Les points de l'évaluation du 03/12 »
(5e (4h) « Suites », interro annoncée du faux client) qui coche les deux points annoncés, absent sans évaluation ; réglages
relus après rechargement ; « Le formulaire » = « Formulaire seul » du menu (2 / 2 pages, texte identique). Pré-rendu : 28 pages, sitemap 28 URLs, HTML des chapitres identique (hachages de fichiers mis à
part).
