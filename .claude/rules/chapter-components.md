---
paths:
  - "src/components/chapter/**"
---

# Composants réutilisables du gabarit de chapitre

- `ChapterPage` (`components/chapter/ChapterPage.tsx`) — le gabarit lui-même, en **parcours « une
  étape par écran »** (décision de l'utilisateur du 22/11/2026, maquettes ACarte / Main / AExemple /
  APC / CReviser ; téléphone d'abord). Voir la section « Parcours » ci-dessous.
- `BlockRenderer` / `BlockList` (`components/chapter/BlockRenderer.tsx`) — bascule sur
  `Block.kind` pour rendre chaque bloc de contenu.
- `Rappel`, `Methode`, `Attention`, `Astuce`, `PiegeClassique`, `Intuition`
  (`components/chapter/Callouts.tsx`) — callouts stylés distinctement (couleur + icône propres à
  chacun, cohérentes sur tout le site). `Intuition` (violet, réutilise `--plan`) est le plus
  récent : voir `.claude/rules/content-authoring.md` pour son rôle exact (image concrète, analogie,
  "pourquoi" — jamais un `label` méta comme "Ajout pédagogique").
- `ExempleResolu`, `WrongRight`, `CarteEntrainement`, `RecapFinal`, `ChecklistRelecture` (dossier
  `components/chapter/`) — `ChecklistRelecture` est un composant à part entière (fichier propre),
  distinct de `RecapFinal` : l'un résume la théorie ("Ce qu'il faut retenir"), l'autre est la
  liste de vérifications de méthode à se poser avant de rendre sa copie. `RecapFinal` l'utilise en
  composition quand `recap.checklist` est fourni.
- `SignTable` (`components/chapter/SignTable.tsx`) — tableau de signes/variation, lignes alignées
  colonne par colonne (`tone: 'zero' | 'pos' | 'neg' | 'plain'` par cellule). Lu case par case par
  `LectureTableau` (voir « Tableau de signes lu case par case » en fin de fichier).
- `FeatureTable` (`components/chapter/FeatureTable.tsx`) — tableau à en-tête fixe (colonnes
  nommées, ex. "Fonction | Domaine | Image"), réutilisé tel quel pour `recap.table`.
- `OperationChain` (`components/chapter/OperationChain.tsx`) — chaîne HTML/flexbox (pas SVG) de
  valeurs KaTeX reliées par des opérations nommées sur les flèches, `direction: 'forward' |
  'backward'` pour une chaîne qui se lit à l'envers (ex. "défaire" une composition).

Voir `.claude/rules/interactive-widgets.md` pour `InteractiveWidget.tsx` (montage des Web
Components portés, utilisé par `BlockRenderer` et `CarteEntrainement`) — et
`.claude/rules/content-history.md` pour l'historique des bugs/corrections apportés à ces
composants au fil des migrations de chapitres (ex. le bug du cadre vide dans `ExempleResolu`).

## Parcours « une étape par écran » (`ChapterPage`)

**Une seule route** `/{niveau}/{chapitre}` ; la vue vient du fragment de l'URL (`useLocation`) :
aucun → **carte** (onglet Apprendre), `#<sectionId>` → **étape** (les liens `…#sectionId` du carnet,
de Smartschool, de « Retour à la section » ouvrent la bonne étape), `#reviser`, `#entrainer` → onglets.
Chaque changement passe par `navigate()` : le bouton retour ramène à la vue précédente ; haut de page
et focus sur le titre de l'étape à chaque navigation.

**Tout le chapitre reste dans le DOM** (ordre de la vue « Mon ordre des points » depuis le 12/12/2026 — professeur connecté,
élève avec le code ; visiteur et pré-rendu : ordre du site ; point masqué du professeur `no-export`, voir `comptes.md`,
« Renumérotation dans l'ordre du professeur »), avec le balisage d'avant (en-tête, intro,
sections, `RecapFinal`, `Formulaire`) : la vue ne fait que MASQUER le reste à l'écran
(`.chapter-layout.parcours[data-vue]`, règles toutes sous `@media screen` dans `index.css`). Raisons :
pré-rendu SEO (texte de toutes les sections dans `dist/{route}/index.html`, même DOM que les
visiteurs, pas de page spéciale robots, pas de flash), impression et export HTML strictement
inchangés (l'ancêtre `.chapter-layout` est hors de `.page`, seul nœud cloné par `buildHtml.ts` ; à
l'impression aucune règle d'écran ne s'applique). Vérifié : texte `pdftotext` des PDF A4 des 23
chapitres (normal), du pilote (aménagé) et de l'export HTML identique à avant. **Ne jamais** mettre
une règle de masquage sans `@media screen` + `.parcours` ; tout élément propre à l'écran porte
`no-export`. Piège trouvé : les formules masquées ne chargent pas les polices KaTeX —
`imprimer.ts::chargerPolicesImpression` les charge toutes avant l'impression (et en tâche de fond).

Composants :
- `CarteChapitre.tsx` — `OngletsChapitre` (`tablist`, flèches/Début/Fin ; depuis le 27/11/2026 sous-titrés « Le
  cours · point par point », « Réviser · teste-toi », « Exercices · corrigés »), `BlocReprendre` (« Tu en es au point
  n sur N » + durée + barre de position + « Continuer : titre › » / « Commencer », « k / N points compris » ; depuis le
  12/12/2026 « Continuer » = premier point pas encore compris, tous compris → « Chapitre terminé » + Réviser /
  S'entraîner / « Chapitre suivant » (`chapitreSuivant`) — `cote-eleve.md`, « Parcours élève, chantier B »),
  `ListeEtapes` (parties, pastille lue ✓ / en cours / numéro, pastilles « en cours » et « à revoir » — prop `aRevoir`,
  calculée par `ChapterPage` depuis `suiviChapitres.ts` —, `aria-current="step"`, durée ; variante `cote` pour la
  colonne de gauche d'une étape sur ordinateur ; prop `pasCompris` : ligne rose « pas encore compris »), `LienVue` (vrai
  `<a href="#…">` intercepté). `FinEtape.tsx` : fin de l'étape affichée (« Tu as fini le point n », « Tout est clair dans
  ce point ? », M'entraîner sur ce point, Point suivant ; exporte `LienGenerateur`, option `nouvelOnglet`).
  `PanneauPasCompris.tsx` (+ `pasCompris.css`) : panneau « Qu'est-ce qui coince ? » de « Je n'ai pas compris ce point »,
  chargé à la demande par `ChapterPage` (état `pasCompris` relu à `pasCompris:modifie` / `storage`, `marquer` qui retire
  aussi le point des « pas encore compris », `?aides=1#section` ouvre le panneau) — détail : `cote-eleve.md`, « Je n'ai
  pas compris ce point ». « Montre-moi ce que tu n'as pas compris » (30/11/2026) : état `designation` de `ChapterPage`
  (contexte `DesignationPassage`, `designationPassage.ts`, prop `designer` du panneau) — pendant que l'élève touche un
  passage, `ContenuEtape` pose `<span hidden data-pc-repere={rang du bloc}>` avant chaque bloc du fil (dans un `Fragment`
  à la même clé que le bloc : aucun remontage), `data-pc-bloc` sur `CarteManipuler`, `Tiroir` (exemples, vraie vie, « Le
  sais-tu ? », vidéos), `TiroirVideo` / `CarteVideo`, `ColonneDroite` et `Essentiel` (prop `repere`, −1, posée par
  `EtapeSection`) ; seulement pour le point affiché, et AUCUN attribut le reste du temps (pré-rendu, impression, export
  inchangés). Piège rencontré : `ContenuEtape` a un `rang` local (ordre des tiroirs) dans `segments.map` — la fonction du
  rang de bloc s'appelle `rangBloc` (sinon elle est masquée et des numéros fuient dans le pré-rendu). Liste et libellés
  des passages : `lib/passagesPoint.ts`. Vocabulaire « point » (jamais
  « étape » pour une section, côté élève) : `content-authoring.md`, « Vocabulaire : « point » ». Détail : `cote-eleve.md`,
  « Côté élève plus clair ».
- `ContenuEtape.tsx` — contenu d'une étape (et de l'intro « Avant de commencer », repliée sur la
  carte). Blocs dans l'ordre écrit ; les exemples sont rendus à leur place avec `en-tiroir` (imprimés,
  masqués à l'écran) et relus dans un **tiroir** (`button` + `aria-expanded`) pas à pas (« Montrer
  l'étape suivante », « Tout montrer »). Chaque partie de l'étape (jusqu'au prochain `subheading`) se
  termine par ses cartes **Manipuler** puis ses tiroirs (exemples, « Dans la vraie vie », « Le
  sais-tu ? ») ; l'étape se termine par ses vidéos (lecteur chargé à l'ouverture) et ses cartes
  **À toi**. ≥ 1200 px : Manipuler, Vidéo et À toi passent dans la colonne de droite (`ColonneDroite`).
  `historique`, `application`, `video`, `atelier`, `entrainement` (tous `no-export`) ne sont plus
  rendus dans le fil. `Essentiel` : encadré orange (champ `essentiel`).
- `NavEtape` (`ChapterPage.tsx`) — barre « ‹ n−1 · J'ai compris · n+1. titre › ». Jamais de titre
  coupé au milieu d'un mot (retour utilisateur : « 5. Soustraire u… » sur iPhone) : chaque lien porte
  `.nav-long` (« n. titre ») et `.nav-court` (« n ») ; si `.nav-long` ne tient pas en entier, classe
  `nav-compacte` → seulement « n › » (« Réviser › » pour la dernière étape). Mesure en
  `useLayoutEffect` (rétablir, mesurer `scrollWidth`/`Range`, replier), relancée par un
  `ResizeObserver` (largeur de la barre) et `document.fonts.ready`. Titre complet dans `aria-label` et
  `title`. Téléphone : le précédent reste « ‹ n » ; ordinateur : même règle pour les deux liens.
- `PanneauModal.tsx` — atelier ou vidéo dans un `<dialog>` natif (`showModal` : focus piégé, Échap,
  retour du focus) : plein écran sur téléphone, grand panneau (≤ 1100 px) sur ordinateur ; page
  verrouillée (`html.panneau-ouvert`), widget monté à l'ouverture, figures sans défilement tactile
  (`InteractiveWidget figuresTactiles`), épinglage de la figure propre au panneau
  (`InteractiveWidget panneau` : jamais par-dessus un réglage ou une consigne, voir
  `interactive-widgets.md`).
- `ReviserVue.tsx` — « Teste-toi » (champ `cartes`, « à revoir » remises en fin de paquet ; depuis le 12/12/2026 cartes
  des points lus seulement, « Tout le chapitre » en bouton, prop `etat`), « La fiche
  du chapitre » (une ligne par `essentiel`), liens vers synthèse / formulaire / quiz / impression
  (rendus ensuite par `ChapterPage`, visibles dans l'onglet Réviser).
- `Prerequis.tsx` (chapitres autonomes, 25/11/2026 ; données : champ `utilise` des sections, voir
  `content-authoring.md`, « Chapitres autonomes ») — `CeChapitreUtilise` : sur la CARTE, après les onglets
  et avant « Avant de commencer », encadré REPLIÉ (`button` + `aria-expanded`, ≥ 52 px) « Ce chapitre
  utilise… · n points de k autres chapitres » ; déplié : une phrase d'explication, puis par chapitre cité
  (titre = lien vers sa carte, année entre parenthèses si autre année) une ligne par étape citée (lien
  « Point n · titre court » ≥ 44 px, même onglet — on est sur la carte, rien à perdre ; « indispensable » /
  « utile · pour les points 3, 5 »). Classe `.ce-chapitre-utilise` ajoutée aux listes « ce que chaque vue
  montre » (carte seulement). `EtapeUtilise` : dans le corps de l'étape, juste sous « L'essentiel », pour les
  entrées `indispensable` seulement : « Ce point utilise » puis une ligne-bouton par prérequis (titre
  court + « « Chapitre », point n », pastille « Rappel » / « Fermer », ≥ 48 px) qui déplie SUR PLACE le
  rappel (`rappel`, sinon « L'essentiel » de l'étape citée) et « Revoir le point (nouvel onglet) » — nouvel
  onglet choisi pour ne pas perdre la lecture de l'étape en cours. Résolution : `lib/prerequisChapitre.ts`
  (`resoudreUtilise`, `phrasesRappel`, `prerequisJeBloque`). Les deux sont `no-export` (ni impression ni
  export HTML), jetons du site seulement (clair, sombre, thèmes du panneau « Aa »).
- Liens nommés `[[niveau/slug#section]]` dans le texte (`Math.tsx::LienChapitre`, React Router `Link`) :
  `ChapterRoute` donne `key={path}` à `ChapterPage`, qui se remonte donc en changeant de chapitre (haut de
  page, état de la carte remis à zéro).
- `src/lib/parcoursChapitre.ts` — progression et cartes en `localStorage` (clés
  `parcours:{niveau}/{slug}`, `cartes:{niveau}/{slug}`, try/catch partout, rien envoyé au serveur),
  `dureeEtape`, `titreCourt`. Clé GLOBALE `parcours:derniere-etape` (`{ "4e": { chapitre, section,
  quand }, … }`, une entrée par année) écrite par `ouvrir` à chaque étape ouverte, en plus de la clé du
  chapitre (inchangée) : lue par l'accueil (`lireDernieresEtapes`, bandeau « Reprendre ») et par le
  script en ligne d'`index.html`. `lireParcours(chapter)` est exporté (progression sans abonnement).

Lecture (écran seulement) : corps, encadrés, légendes, tiroirs en Andika via le jeton `--lecture`
(sur `.chapter-layout.parcours`), titres en Fraunces, interface en Work Sans ; 17 px, interligne
1,6 ; fond uni ; légendes à gauche ; formules `nowrap` qui défilent dans `.math-inline`. Quatre rôles
d'encadrés : orange (essentiel, définition, méthode, rappel), rouge (attention, piège), bleu
(exemple), violet (À toi) ; astuce/intuition en neutre clair. Ordinateur (≥ 760 px) : étape = carte
des étapes à gauche + article ≤ 760 px ; ≥ 1200 px : + colonne de droite. `OutilsChapitre`
(Feuilles, Carnet, Projeter — ces deux-là professeur connecté seulement —, Imprimer) : bas de la carte et colonne de gauche d'une étape.
Menu « Imprimer » : Chapitre entier · Chapitre — version aménagée · Formulaire seul · Formulaire — version aménagée (les deux
derniers si le chapitre a un formulaire) — EXACTEMENT ça pour un visiteur ; un professeur connecté (`useCompte()` sans
`demarrer`, profil actif, même règle que « Carnet ») a en plus, en dernière ligne sous un filet, **« Plus de réglages
d'impression… »** (`.lecture-menu-plus`, lien vers `/{niveau}/{slug}/imprimer`) ; même lien dans la section du bas
« Imprimer ou télécharger ce chapitre » (`ExportSection`, `.export-plus`). Rien de tout ça au pré-rendu. Panneau :
`export-pipeline.md`, « Panneau « Imprimer le chapitre » ». Contexte `impressionContexte.tsx::ImpressionPanneau` (FAUX
partout sauf dans la source cachée du panneau) : `ContenuEtape` y rend « Le sais-tu ? » / « À quoi ça sert ? » à leur place en
encadré imprimable (`EncadreImpression`, `.imp-option`) ; `ChapterPage` prop `impression` (source du panneau : jamais de mode
correction).
Confort de lecture (25/11/2026) : « Lecture » en tête d'`OutilsChapitre`, « Aa » dans `EnteteEtape`,
corrections « fait d'office » (sous-titre, étiquettes sans capitales, colonne ≈ 68 signes) et réglages de
l'élève : voir `.claude/rules/cote-eleve.md`.

## Mode projection « Projeter en classe » (maquettes du 24/11/2026)

Maquettes validées Main (lanceur, téléphone d'abord), Titre, Essentiel, Exemple, Teste (diapos
1 280 × 720). **Réservé au professeur connecté** (décision de l'utilisateur) : bouton, lanceur, page de
projection, fenêtre des diapos et PowerPoint. Rien n'est enregistré côté serveur, sauf (09/12/2026, 0020) les annotations du professeur, par classe, dans son compte (« Projection annotée »).

**Où** : deux morceaux, choisis pour ne rien changer à la page pré-rendue.
- Lanceur = vue `#projeter` de la page du chapitre (même mécanisme que `#reviser`, `Vue` gagne
  `'projeter'`) : `components/projection/LanceurProjection.tsx` (chargé à la demande, `lazy`), rendu
  SEULEMENT quand le fragment vaut `#projeter` — le pré-rendu (sans fragment, sans session) n'en contient
  rien ; règle d'écran `.parcours[data-vue="projeter"] .page > :not(.lanceur-projection)` masquée.
  Bouton « Projeter » dans `OutilsChapitre` (bas de la carte, colonne de gauche d'une étape) : comme
  « Carnet », seulement si `useCompte()` (sans `demarrer`) est `connecte` avec profil actif → absent du
  pré-rendu et pour un visiteur (supabase-js non téléchargé).
- Diapos = route dédiée `/{niveau}/{chapitre}/projeter?etapes=…&inclure=…[&role=diapos|prof][&repli=1]`
  (`components/projection/ProjectionPage.tsx`, `lazy` dans `App.tsx`, absente de `scripts/routes.mjs`,
  `usePageNonIndexee`). Route plutôt que fragment : plein cadre sans `SiteHeader` ni le DOM du chapitre
  entier, une URL à donner à `window.open` (deux écrans), un morceau de code chargé seulement en classe.
- Garde : `GardeProfesseur` (même règle que `PageReservee` : `useCompte({ demarrer: true })`, profil
  actif) SANS redirection : « Connecte-toi pour projeter ce chapitre » + lien
  `/connexion?retour=<page demandée, fragment compris>`. Lanceur, route et fenêtre des diapos (même
  navigateur, même session) passent tous par elle.

**Données → diapos** (`lib/projection/diapos.ts`, PUR) : `construireDiapos(chapter, choix)`, aucune
donnée réécrite. Par étape cochée, dans l'ordre : `titre` (niveau · chapitre, « Point n · partie »,
`title`, `kicker`, intertitres en puces) ; `essentiel` (champ `essentiel`, + première figure de
l'étape à côté — sauf phrases longues, > 300 caractères : la figure passe sur sa propre diapo, le texte
resterait sinon sous 28 px) ; puis dans l'ordre écrit : `figure` (chaque `illustration`/`illustrationGroup`, titre = dernier
`subheading`), `exemple` (formule = énoncé, étapes + résultat révélés une à une), `libre` (`exempleLibre`
bloc par bloc ; `demo` si son label commence par « Démonstration »), `atelier` (widget monté en
direct) ; puis, comme dans le cours (fin de l'étape : vidéos puis cartes « À toi »), les `video` et les
`entrainement` de l'étape dans leur ordre d'écriture ; enfin une diapo `teste` par carte (`cartes` :
question, minuteur 1 min, réponse au clic). Cases du lanceur (`INCLUSIONS`) : L'essentiel, Figures,
Exemples, Teste-toi, Ateliers, Cartes « S'entraîner », Vidéos (cochées) et Démonstrations (décochée) ;
un choix mémorisé avant le 25/11/2026 (sans `v: 2`) reçoit une fois les deux nouvelles cases. Chaque diapo porte ses `notes` (corrigé, réponse, légende : vue du
professeur et notes PowerPoint) et son nombre d'étapes de révélation `pas`. Choix mémorisé par
chapitre (`localStorage` `projection:{niveau}/{slug}`, try/catch) ; défaut : la dernière étape ouverte.

**Rendu** (`Diapo.tsx` + `projection.css`) : 1 280 × 720 px logiques, mis à l'échelle par `Scene`
(`transform: scale`, mesures toujours en px logiques). Composants du site réutilisés tels quels
(`RichText`, `Illustration`, `BlockRenderer`, `InteractiveWidget sansEpingle` — atelier disposé et
mis à l'échelle par `dispositionAtelier.ts`, voir « Atelier » ci-dessous). Fond clair dans les deux thèmes : `.theme-clair`
recopie les jetons CLAIRS de `:root` (figures, encadrés, KaTeX) — à tenir à jour si un jeton de couleur
est ajouté à `index.css`. Tailles en `calc(N * var(--echelle))` : corps 32 px (exemple), 30–32 px
(essentiel), 28 px (démonstration), titres 42–76 px. Une étiquette d'étape longue (> 16 caractères)
passe au-dessus du texte ; PAS de `text-transform: uppercase` sur les étiquettes (« n→+∞ » deviendrait
« N→+∞ »). Énoncé / question longs : titre réduit (`est-long`).
- **Découpage** (`Paginateur.tsx`) : chaque exemple / démonstration est rendu hors écran tout révélé ;
  ses lignes (blocs) sont réparties sans coupure sur autant de diapos que nécessaire (« · suite »),
  avec 12 % de tolérance (absorbée par l'ajustement, jamais sous 28 px pour le corps de 32 px) ; jamais
  le résultat seul sur une page. Même calcul dans les deux fenêtres et dans le PowerPoint.
- **Ajustement** (`useAjustement`) : si le contenu déborde encore, `--echelle` descend par pas de 0,04
  (dernier recours ; mesuré : voir Vérifications).
- **Atelier** (retour du professeur du 25/11/2026 : « une petite cadre au milieu de la diapo » — l'ancien
  `zoom` plafonné à 1,5, calé sur la hauteur et jamais sous 0,8 laissait 8 ateliers sur 10 à ×0,8 avec
  défilement, 31 % de la diapo) : titre réduit à UNE ligne (« ATELIER » + label, bouton « Plein écran »),
  zone = presque toute la diapo (1 208 × 596 px logiques, 60 px gardés en bas pour la barre).
  `components/projection/dispositionAtelier.ts` (`disposerAtelier`, aucun widget modifié) MESURE trois
  dispositions et garde la plus grande figure (aire × zoom²) : `pile` (l'atelier tel quel, mais calé sur
  son contenu RÉEL — union des textes au plus près, figures, contrôles, encadrés colorés —, pas sur les
  760 px de l'hôte ; tenu en largeur ET en hauteur, zoom ≤ 3, centré) ; `cote` (bloc figure = plus grand
  ancêtre de la plus grande `svg`/`canvas` — à défaut le plus grand `table` — sans contrôle, comme
  l'épinglage de la page ; son parent devient une grille par une feuille adoptée + attributs
  `data-proj-cote` / `data-proj-fig` / `data-proj-large` : figure en colonne 1 sur toute la hauteur,
  `grid-template-rows: repeat(n, auto) 1fr`, réglages en colonne 2 de 340 / 440 / 560 px ; refusée si
  la grille ne prend pas ou ne raccourcit pas l'atelier ; doit battre `pile` de 15 % d'aire) ; `defile`
  (dernier recours, figure ×1,6 en aire : zoom pour que tout jusqu'au bas de la figure ET du premier
  réglage qui la suit tienne ; le reste défile en douceur, pastille « ↓ La suite de l'atelier » tant
  qu'on n'est pas en bas). Enveloppe `.diapo-atelier-place` en absolu (non zoomée) + hôte zoomé (`zoom`,
  texte net, pointeurs justes). Remesure : nouvelle disposition si la zone change (plein écran) ; même
  disposition, zoom recalculé si l'atelier change de taille (`ResizeObserver`, `MutationObserver` qui
  repose la grille si le widget reconstruit son DOM). Mesuré sur 10 ateliers (4e, 5e, 6e, dont
  `condition-initiale-widget` « choisis la bonne piste ») : figure à 1 920 × 1 080 de 456–672 px de
  large à 827–1 134 px (×1,5 à ×1,9) ; 7 en `cote`, 2 en `pile` (déjà larges), 1 en `defile`
  (`multiplication-k-widget` : repère + curseur k en ×1,53, tableau et lecture dessous).
  **Clignotement (09/12/2026)** — « des ateliers qui clignotent sur la diapo » : détecteur
  `scripts/verif-projection/verif-ateliers-clignotement.mjs` (chaque diapo d'atelier de chaque chapitre,
  `?inclure=ateliers`, 1 280 × 720 / 1 920 × 1 080 / 870 × 400 ; 6 s au repos avec la barre du bas qui se masque puis
  revient, puis les deux premiers curseurs poussés min / max / milieu ; MutationObserver sur l'opacité de
  `.diapo-atelier-place`, le `zoom` de l'hôte, la position, `data-disposition`, `defile`). Barres de défilement
  CLASSIQUES (Chrome / Edge sous Windows) : `--hide-scrollbars`, mis d'office par Playwright en headless, est retiré —
  sinon la première boucle ne se voit pas (c'est pourquoi les vérifications d'avant ne l'avaient jamais vue). Avant :
  sur 1 050 diapos (350 × 3 tailles), 18 clignotaient AU REPOS (6 ateliers, aux trois tailles : `resultante-vecteurs`,
  `traversee-riviere`, `fibonacci-nombre-d-or` ×2 — ≈ 30–36 recalculs complets en 6 s, atelier blanc une image sur deux
  — ; `cercles-deux-points`, `reduire-translation` — 170–370 changements de zoom en 6 s, à chaque image) et 215 de plus
  dès qu'on touchait un curseur (73 diapos, 57 ateliers ; 209 fois un recalcul complet, atelier blanc, pendant le glissé). Deux causes :
  1. **Boucle zone ↔ barre de défilement** : le zoom arrondi au centième peut dépasser d'un cheveu (≤ 0,5 %) la hauteur
     → `tient` faux → classe `defile` (`overflow-y: auto`) → la barre apparaît → la boîte intérieure de la zone
     rétrécit de 15 px → `roZone` relançait `choisir()` (opacité à 0, zoom 1) → le choix fait SANS la barre tient → plus
     de `defile` → la barre part → `roZone` → … toutes les ≈ 175 ms. Un curseur qui change un peu la taille du contenu
     (`reajuster`) y faisait entrer presque n'importe quel atelier.
  2. **Rétroaction du zoom** : la taille mesurée (non zoomée) dépend du zoom lui-même (lignes qui passent ou non à la
     ligne selon l'arrondi des polices : `cercles-deux-points` mesure 720 px de haut à ×0,80 et 749 px à ×0,83) →
     `reajuster` alternait ×0,80 / ×0,83 à chaque image (aussi sans barre classique : macOS, tablettes).
  Correction (aucun widget modifié) : `pile` et `cote` tiennent PAR CONSTRUCTION (jamais `defile` pour un arrondi) ;
  surface utile `tailleZone(mode)` = taille extérieure moins les bordures, indépendante de la barre (identique à
  `clientWidth` d'avant quand il n'y a pas de barre), la barre classique (`largeurBarre`, sonde mesurée une fois) étant
  toujours retirée en `defile` ; `roZone` observe la `border-box`, ne relance `choisir()` que si la taille extérieure a
  changé d'au moins 2 px depuis le dernier choix (plein écran, fenêtre), anti-rebond de 100 ms ; `overflow-x: hidden`
  en `defile` (pas de barre horizontale) ; `reajuster` : le zoom baisse dès qu'il le faut mais ne remonte que pour un
  gain ≥ 4 % (hystérésis ; libre pendant la 1,5 s qui suit un choix complet, comme avant), et plus du tout après 4
  changements en 2 s (plafond `fige` : baisse seule = converge) jusqu'au prochain choix complet. Le critère du détecteur
  pour un « va-et-vient » du défilement : deux bascules à moins de 200 ms (une bascule par cran de curseur, ≥ 250 ms,
  suit le contenu : `bayes-test-medical`, `pascal-vivant`, légitime). Après : 0 clignotement au repos, 0 aux curseurs
  sur les 1 050 diapos. Mode + zoom identiques diapo par diapo pour 811 des 817 diapos qui ne clignotaient pas ; les 6
  autres = `binomiale-positions` (`defile`, ×2,13 → ×2,11 : la barre classique est désormais retirée de la largeur dès le
  choix : le contenu ne passe plus sous elle ; identique sans barre classique) ; 162 diapos (38 ateliers, `cote` / `pile`) perdent
  seulement une classe `defile` inutile due à l'arrondi (barre de défilement pour quelques pixels). Les 6 ateliers qui clignotaient gardent
  leur mode (zoom à ±0,03, la valeur basse de leur ancienne oscillation). Plein écran de l'atelier toujours
  recalculé (`resultante-vecteurs` ×0,74 → ×0,89 → ×0,74, aucun recalcul au repos).
  **Plein écran de l'atelier** (`EtatProjection.atelierPlein`, partagé ; retombe à faux en changeant de
  diapo) : l'atelier seul sur toute la diapo (`.diapo[data-plein]` : ni titre ni filet, marge 6 px,
  nouvelle disposition mesurée), API Fullscreen demandée dans la fenêtre où l'on clique si la page n'y est
  pas déjà (sinon le calque plein cadre de la projection suffit), rendue à la sortie ; sortir du plein
  écran du navigateur fait sortir l'atelier. Barre masquée, revenue seulement à l'approche du bas
  (96 px : on manipule à la souris), bouton flottant « Quitter le plein écran » (en haut à gauche,
  visible au mouvement), Échap. Vue du professeur : bouton « Atelier en plein écran » (écran de la
  classe).
- **S'entraîner** (bloc `entrainement`) : surtitre « S'entraîner · générateur genN », titre,
  description, « Plateforme → … », bouton « Ouvrir le générateur ↗ » (`<a target="_blank"
  rel="noopener">`, lien de `generatorLink` : nouvel onglet dans la fenêtre où l'on clique, la
  projection ne bouge pas) ; à droite, QR code de 350 px logiques (`entrainement/export/qrSvg.ts`, celui
  des feuilles) vers l'adresse PUBLIQUE (`SITE_PUBLIC` + `/entrainement/…` pour un générateur rapatrié,
  sinon l'URL plateforme-maths) — jamais `localhost` : les élèves le scannent —, adresse courte dessous.
- **Vidéo** (bloc `video`) : titre + lecteur 16:9 aussi grand que la zone ; avec `youtubeId`, vignette
  (`i.ytimg.com`) + bouton de lecture, `youtube-nocookie.com/embed/…?autoplay=1` chargé AU CLIC
  seulement, dans la fenêtre cliquée (l'autre écran garde la même diapo) ; sans `youtubeId`, « Vidéo à
  venir — titre » comme le cours. Vue d'ensemble / diapo suivante : simple image (jamais un bouton dans
  le bouton de la vignette).

**Projection** (`ProjectionPage.tsx`) : `useProjection` = état `{ index, pas, blanc, debut, minuteur, fond, blanches, vues, atelierPlein }`
partagé par `BroadcastChannel` (`math-belgium-projection:{niveau}/{slug}`) : chaque changement local est
diffusé, un état reçu appliqué sans rediffusion ; une fenêtre qui s'ouvre demande l'état, seule une
fenêtre « active » répond. Avancer = étape de révélation suivante, puis diapo suivante (reculer : la
diapo précédente revient ENTIÈRE). Clavier (écouteur posé par cette page seulement, rien ailleurs) :
→ ↓ Page suiv. Espace Entrée → suivant ; ← ↑ Page préc. Retour arrière ; Début / Fin ; B ou « . » écran
blanc ; G vue d'ensemble ; Échap ferme ce qui est ouvert sinon ouvre la vue d'ensemble ; S stylo ;
H surligneur ; Q équerre ; C compas ; K calculatrice ; Ctrl/Cmd+Z annuler ; Ctrl/Cmd+Y ou Ctrl/Cmd+Maj+Z rétablir ;
« ? » planche des raccourcis (12/12/2026, voir plus bas) ; F / F5 plein écran (aucune de ces lettres n'était prise). Une touche dans un champ ou un atelier (Shadow DOM compris,
`composedPath`) lui revient ; sur un bouton, seules les lettres restent des raccourcis. Clic ou appui sur la diapo : RIEN (décision du professeur du 01/12/2026 — on passait à la diapo suivante par mégarde en voulant écrire ou déplacer un objet ; ne pas le remettre ; avancer = clavier / télécommande, flèches de la barre, glisser au doigt) ;
glisser au doigt = suivant / précédent.
- Barre du bas (`BarreOutils`) : fil « chapitre · point n · titre court », stylo, équerre, compas,
  calculatrice, minuteur (1/2/3/5/10 min, affiché en haut à droite, rouge clignotant à 0), écran blanc,
  vue d'ensemble (grille de vignettes `mode="vignette"`, atelier non monté), télécharger (palette
  PowerPoint / PDF annotés, nouvelle séance — « Projection annotée »), plein écran (Fullscreen
  API, refus ou absence → message « utilise F11 »), ‹ n / N ›, quitter (→ `#projeter`). Masquée (et le
  curseur) après 3 s sans mouvement — stylo en main compris depuis le 27/11/2026 (la pastille du dessin,
  elle, reste) ; pas tant qu'une palette est dépliée (colonne, nuancier, menu du fond, minuteur,
  télécharger). Palettes centrées au-dessus (`.projection-palettes`) : minuteur et télécharger seulement ;
  le dessin, l'équerre et l'écran blanc ont leurs palettes REPLIÉES à gauche (voir « Pastilles, zoom du
  repère, nuancier »). Infobulles = nom + raccourci.

**Aide de la projection (12/12/2026, chantier « Guide et aides » G3, maquette 05)** — `AideProjection.tsx` +
`aide-projection.css`, état LOCAL à la vue qui pilote (`useAideProjection` : un écran, ou vue du professeur) : jamais dans
`EtatProjection`, jamais sur le canal des deux écrans (vérifié : 0 message en ouvrant / fermant), jamais montée par l'écran de
la classe (`role=diapos` : ni bouton, ni touche « ? », ni visite).
- **Planche « Raccourcis et outils »** : touche « ? » (`useClavier` : action `aide` ; « ? » permis sur un bouton comme les
  lettres) et bouton « ? » (`BoutonAideProjection`, `data-aide-projection` : dans la barre du bas après le traceur réduit,
  `BarreOutils` prop `boutonAide` ; dans l'en-tête de la vue du professeur, après « Écoulé · Diapo » — parmi les boutons, il faisait passer « Quitter » sur une
  ligne de plus à 1 280 px et la diapo projetée rapetissait) l'ouvrent et la referment ; Échap
  la ferme en PREMIER (avant tout le reste de la chaîne d'Échap ; jamais la vue d'ensemble), « × » aussi, focus rendu au bouton.
  Raccourcis RELEVÉS dans le code (`useClavier`, Ctrl+Z / Ctrl+Y de `Tableau.tsx`, flèches / Origine de `CadresDeplacables`,
  Maj / Suppr de `Posees`) ; « ⌘ » au lieu de « Ctrl » sur Mac ; outils dans l'ORDRE RÉEL des boutons (un écran : barre du
  bas, contrôlé par la vérification ; vue du professeur : diapo projetée puis en-tête). Pied : « Un seul écran : la classe voit
  aussi cette planche… » (décision du professeur : gardée même avec un seul écran) / « Deux écrans : seul votre écran… »,
  « Revoir la visite », fiches du guide `/guide/professeur/instruments` et `/guide/professeur/preparer-projeter` (nouvel
  onglet). Non modale, panneau sombre à couleurs fixes, z-index 8 (au-dessus des palettes, sous l'accueil), défile seule
  (téléphone : une colonne) ; elle ne capte que ses propres gestes (`stopPropagation`, `projection-interactif` : un trait
  commencé dessus n'existe pas, pas de diapo suivante), le stylo marche à côté ; fermée, rien n'est monté. La barre du bas ne
  se cache pas tant qu'elle (ou la visite) est ouverte.
- **Rétablir** (`MagasinAnnotations.retablir`, pile `refaits` par page) : `annuler` passe par `defaire` (règles d'avant
  INCHANGÉES) qui dit comment refaire — remettre l'élément retiré en fin de liste, re-retirer (`retirerEpingle`) l'élément remis,
  ou remettre l'état d'après des éléments modifiés en notant de nouveau leur état d'avant (`noterModifs` : le pas refait
  redevient annulable). Toute nouvelle action sur la page (ajouter, commencer un trait, retirer, `noterModif(s)`, effacer,
  `remplacer` qui CHANGE l'élément, ou message de l'autre fenêtre) vide la pile ; un rejeu (`rejeu`) ne la vide pas. Pile
  locale à la fenêtre, actions diffusées comme les autres : la classe suit (et l'inverse). Clavier dans `Tableau.tsx`
  (Ctrl/Cmd+Y, Ctrl/Cmd+Maj+Z ; dans un champ : le champ garde la main), bouton « Rétablir » (pictogramme `retablir`) juste
  après « Annuler » dans la colonne du dessin (événement `projection:retablir`). Vaut pour tout ce qui passe par la pile :
  traits, courbes et outils du traceur, cadres déplaçables, gabarits, textes / formes, morceaux copiés.
- **Visite** (`VisiteProjection`, 5 bulles — un écran : barre du bas, écran blanc et traceur, stylo et instruments, deux
  écrans (bouton « Quitter » : le choix se fait au lanceur), touche « ? » ; vue du professeur : ses boutons, écran blanc,
  `.prof-stylo`, surtitre « deux écrans », « ? ») : à la première projection sur l'appareil (1 s après les diapos ; clé
  `projection:visite` = `1`, try/catch), par `?visite=projection`, ou « Revoir la visite » ; bulles fixes non modales sans
  voile, cible entourée, « Passer » / Échap. Les suites Playwright de la projection la marquent vue d'office
  (`commun.mjs::contexte`, option `visite: true` pour la tester).
- Vérification : `scripts/verif-projection/verif-planche-aide.mjs` (103 vérifications : planche, Échap, ordre des outils,
  liens, gestes, deux écrans dans les deux sens et canal, Rétablir sur trait / courbe / cadre / gabarit, nouvelle action qui
  vide la pile, bouton, visite à la première projection, mémorisée, relancée, iPhone 13, sombre, 0 erreur console). Suites
  relancées une par une : `verif-ecran-blanc` 83, `verif-deux-ecrans` 18, `verif-traceur-curseurs` 97, `verif-cadres-deplacables` 56,
  `verif-reduire-barre` 196, `verif-traceur-fonctions` 129, `verif-gabarits-lot1` 128 — celle-ci s'arrête à 74 sur la machine
  chargée, AUSSI sur le code d'avant (capture de 2,9 s : la barre du bas se cache avant « Nouvelle page ») ; 128 / 128 avec un
  mouvement de souris avant « Nouvelle page ».

**Outils de dessin et instruments** (décision du 24/11/2026 « toutes tes propositions » ; maquettes D1
palette, D2 équerre, D3 compas + calculatrice). Pointer events partout (souris, doigt, stylet, tableau
interactif ; `touch-action: none` sur ce qui se manipule, classe `.projection-interactif` = jamais
« diapo suivante » au clic ni au glisser).
- `Tableau.tsx` (`Annotations`) par-dessus la diapo, en px logiques 1 280 × 720 : canvas **fluo**
  dessous (`mix-blend-mode: multiply` — le conteneur `.projection-tableau` ne doit créer AUCUN contexte
  d'empilement, sinon le fluo ne se fond plus avec la diapo) puis canvas **stylo** (traits, arcs) ; la
  gomme (44 px, `destination-out`) passe sur les deux. Colonne du dessin `ColonneDessin`
  (`Pastilles.tsx`, ouverte depuis la pastille) : stylo 4 couleurs, fluo 4 couleurs pastel (jaune, vert,
  rose, bleu ; trait 22 px, bouts plats) + les 3 dernières couleurs du nuancier, 3 épaisseurs
  (`EPAISSEURS` : 3 / 5 / 9 px, aussi pour les arcs), gomme, annuler, tout effacer, « Nuancier ».
- **Gardées par PAGE, dans le navigateur** (depuis le 27/11/2026, voir « Projection annotée » plus bas) :
  `MagasinAnnotations` (`magasinAnnotations.ts`) = `Map<clé de page, ElementAnnotation[]>` (traits, arcs,
  résultats épinglés, courbes) ; clé STABLE `d:<clé de diapo>` / `b:<id de page blanche>` (jamais l'index) ;
  conservée en IndexedDB, par classe, et dans le compte du professeur depuis le 09/12/2026 (« Projection annotée ») ; on la retrouve en revenant sur la diapo,
  après un rechargement ou le lendemain. « Annuler » (bouton, Ctrl/Cmd+Z hors champ)
  retire le dernier élément de la page courante (un trait de gomme annulé fait réapparaître ce qu'il
  effaçait) ; « Tout effacer » vaut pour la page courante.
- **Synchronisation** (deux écrans, même `BroadcastChannel`) : `trait` + `point` (tracé libre), `element`
  (ajout OU remplacement par id : trait à l'équerre, arc en cours, étiquette déplacée), `retirer`, `effacer`,
  `annotations` (tout, en réponse à la `demande` d'une fenêtre qui s'ouvre ou se recharge : la fenêtre
  des diapos ouverte après coup reçoit ce qui était déjà écrit ; toujours envoyée, même vide), `instruments`.
  Chaque message d'annotation porte la clé `page` (texte). Pages de l'écran blanc dans `EtatProjection`
  (`blanches`, `vues`, `fond` = fond proposé pour une nouvelle page).
- **Instruments** (`instruments.ts`, magasin externe `useSyncExternalStore` partagé entre fenêtres :
  un déplacement ne redessine que l'instrument, jamais la diapo ; indépendants de la diapo, comme un
  instrument posé au tableau) :
  - **Équerre Aristo** (Q) : triangle rectangle isocèle transparent, hypoténuse de 13 carreaux graduée
    en carreaux (0 au milieu, demi-graduations), rapporteur demi-cercle (traits tous les 5°,
    étiquettes 30/45/60 de chaque côté), axe médian pointillé. Poignée ronde = tourner autour du 0,
    angle affiché en direct (sens mathématique) avec cran à ±3° sur les multiples de 30° et de 45°.
    Re-clic = masquée.
    **Tracer directement** (décision du 25/11/2026) — règle d'appui sur l'équerre (`surEquerre`) : à
    ≤ seuil d'un des trois bords, dedans ou dehors (`seuilBord` : 12 px logiques à la souris / au
    stylet, 20 au doigt, jamais moins de 10 / 22 px RÉELS — vue réduite du professeur —, plafond 30) =
    **tracer** le long de ce bord, SANS activer le stylo, dans la couleur et l'épaisseur du stylo courant
    (fluo si le surligneur est l'outil actif) ; gomme ou compas actifs gardent la main ; ailleurs dans
    le triangle = **déplacer** ; juste autour mais au-delà du seuil = l'outil actif s'il y en a un, sinon
    rien. Zone d'appui = polygone `.eq-zone` transparent (le triangle + un trait de 2 × seuil au doigt) ;
    curseur choisi au survol (`crosshair` près d'un bord, `move` ailleurs). Le trait n'est ajouté qu'après
    4 px réels de mouvement (un simple appui ne laisse rien et ne fait pas « diapo suivante ») ; le clic
    qui suit le relâchement de TOUT geste est avalé (il tombait sinon sur la diapo = diapo suivante).
    Réglages de l'équerre = trois boutons COLLÉS à elle (`BoutonsEquerre` de `Tableau.tsx`, depuis le
    27/11/2026 ; plus de palette au-dessus de la barre), état PARTAGÉ dans `EtatEquerre` : **Segment** (borné
    au bord) / **Droite** (prolongée jusqu'aux bords de la diapo, `droiteDansDiapo`) ; **cadenas** =
    rotation verrouillée (`verrou` : poignée remplacée par un cadenas, la tirer déplace) pour faire
    glisser l'équerre et tracer des parallèles. **Perpendiculaire** : les deux côtés de l'angle droit
    sont perpendiculaires (vérifié : 90,000°) — côté gauche posé sur une droite, tracer le long du côté
    droit. **Graduation** : en segment le long de l'hypoténuse, extrémités accrochées au demi-carreau à
    ≤ 4 px ; pendant le tracé, petits traits aux extrémités (couleur du trait) et longueur sous
    l'hypoténuse (`EtatEquerre.mesure`, donc visibles sur l'autre écran) dans l'unité du compas
    (« 2,5 carreaux » sur quadrillage / repère, sinon « 2,5 u ») ; retirés au relâchement. Annuler,
    annotations par diapo et deux écrans : comme les autres traits (`element` ajout / remplacement).
  - **Compas** (C, outil de la palette : couleur et épaisseur du stylo) : appuyer sur le centre et
    écarter (rayon), relâcher ; appuyer ensuite loin du centre et tourner = arc (angles « déroulés »,
    tour complet possible) ; appuyer près du centre = nouveau centre. Rayon affiché dans UNE unité
    fixe, 1 carreau = 40 px logiques (32 × 18 sur la diapo, la même que la graduation de l'équerre) :
    « r = 6 carreaux » quand le quadrillage / repère est affiché (centre aimanté sur un nœud à 10 px,
    rayon sur le demi-carreau à 4 px), sinon « r = 6,3 u » — même nombre dans les deux cas, choisi
    parce que la diapo n'a pas d'échelle réelle (pas de « cm » honnête possible).
  - **Calculatrice** (K, `Calculatrice.tsx` + `lib/projection/calculatrice.ts` PUR) : générique (aucune
    apparence de marque), flottante, déplaçable par sa barre de titre, en px logiques (même place sur
    les deux écrans ; dans la vue réduite du professeur agrandie jusqu'à 80 % de la taille réelle, sans
    dépasser la diapo). Saisie libre au clavier JAMAIS bloquée (`type="text"`, pas d'`inputMode`, seul
    `normaliserSigneMoins`) + touches (2nde → sin⁻¹…, ln, log, xʸ, e, sin, cos, tan, √, x², chiffres,
    + − × ÷, parenthèses, π, virgule, Ans, =). Parseur MAISON (descente récursive, jamais
    `eval`/`Function`) : multiplication implicite, −2² = −4, puissances à droite, parenthèses non fermées
    fermées d'office, angles remarquables exacts en DEG. Affichage KaTeX : écho de l'expression (sin(40°)
    en DEG), valeur à 10 chiffres significatifs (virgule, espaces fines, « − »), « ≈ » si arrondie ;
    « Exact » = forme reconnue par la valeur à 10⁻¹¹ près quand le décimal est arrondi (fraction q ≤ 1 000,
    multiple de π q ≤ 60, ±a√b/q), sinon décimal. Erreurs en clair (« « abc » n'est pas reconnu »,
    « Division par zéro », hors du domaine), rien n'est effacé. « Épingler le résultat » pose
    « expression = valeur » (KaTeX) sur la page courante : étiquette déplaçable, annulable ; plusieurs
    résultats sont empilés vers le haut, jamais l'un sur l'autre. Deux écrans : bouton « Masquer à la
    classe » (vue du professeur seulement) — la calculatrice n'est plus affichée sur l'écran projeté.
    **Bug « Épingler reste grisé » (25/11/2026)** — causes réelles reproduites (le bouton marchait au clic
    sur « = » à l'écran, souris comme doigt, une ou deux fenêtres) : taper « 3*4= » au clavier donnait
    « Caractère « = » non reconnu » (l'aide disait « puis « = » ») → `calculer` ignore les « = » finaux et
    un « = » tapé en fin de saisie calcule ; à l'ouverture le champ n'avait pas le focus (frappe perdue,
    Entrée = diapo suivante) → focus donné à l'ouverture (souris / clavier, pas au doigt : clavier
    virtuel ; seulement si la fenêtre a le focus) et chiffres / opérateurs frappés hors d'un champ
    renvoyés dans celui de la calculatrice (écouteur en capture : « . » n'éteint plus l'écran tant
    qu'elle est ouverte) ; le bouton exigeait un « = » préalable → « Épingler le résultat » calcule
    lui-même la saisie en cours (erreur affichée sinon). Désactivé (`aria-disabled`, cliquable : un
    `disabled` n'affiche pas son infobulle partout) seulement sans aucun calcul, infobulle « Rien à épingler
    pour l'instant : tape un calcul… ». **Punaise** (barre de titre, `EtatCalculatrice.garde`, partagée) :
    sans elle la calculatrice se ferme au changement de diapo (pas à l'écran blanc) ; avec, elle reste
    ouverte, à sa place, jusqu'à ce qu'on la ferme. `MagasinInstruments.calc` ne diffuse rien si rien ne
    change (les deux fenêtres ferment la calculatrice au même changement de diapo).
    **× des étiquettes** (demande du professeur du 25/11/2026) : toujours présent (avant : seulement avec
    la gomme), `aria-label` « Retirer ce résultat », cible ≥ 44 px RÉELS (`--cible` = max(44, 44 /
    échelle) px logiques : vue réduite du professeur comprise), pastille discrète de 26 px — à la souris
    visible au survol de l'étiquette, au doigt toujours visible (`(hover: none)` / `(pointer: coarse)` ou
    `data-tactile` posé au premier toucher) ; le glisser de l'étiquette ignore le bouton. Retrait diffusé
    (`retirer`) et annulable : pile `retraits` par page (élément + nombre d'éléments juste après) —
    Ctrl/Cmd+Z / « Annuler » le remet (diffusé en `element`) si rien n'a été ajouté depuis, sinon retire
    d'abord ces ajouts. Écran de la CLASSE (deux écrans, `role=diapos`) : pas de × (affichage seulement),
    sauf avec la gomme comme avant.
- **Écran blanc** : PLUSIEURS pages par diapo (voir « Projection annotée »), chacune son fond « uni /
  quadrillé / repère » (menu « fond ▾ » de la petite barre en haut à gauche, `OutilsBlanc`), partagé ;
  quadrillage de 40 px, repère = axes gradués à l'échelle de la VUE (zoom, déplacement : voir plus bas),
  origine au centre à la vue de départ (`FondBlancTableau`). Les instruments marchent dessus.
- Vue du professeur : stylo + équerre / compas / calculatrice au-dessus de la diapo projetée ; pastille,
  colonne, nuancier, petite barre de l'écran blanc et traceur POSÉS sur la diapo projetée
  (`.prof-scene-zone`, même principe qu'à l'écran de la classe) ; tout ce qui y est écrit apparaît au
  tableau, et inversement.
- **Un écran** : « Lancer » demande le plein écran DANS le clic (la navigation interne le garde).
  **Deux écrans** : `window.open` DANS le clic (`lib/projection/fenetre.ts`, nom fixe) → fenêtre
  `role=diapos` (accueil « Plein écran / Continuer sans ») ; la page courante devient la vue du
  professeur (`role=prof`) : diapo projetée (stylo qui écrit aussi au tableau ; atelier en vignette, il
  se manipule sur l'écran projeté), suivante (prochaine étape ou diapo), notes, minuteur, temps écoulé,
  écran blanc, vue d'ensemble, « Ouvrir la fenêtre des diapos » si elle est fermée. Fenêtre bloquée →
  un écran (`repli=1`) avec message.

**PowerPoint** (carte S'entraîner : QR code dans l'image, adresse en zone de texte CLIQUABLE ; vidéo :
cadre + lien YouTube cliquable — un iframe ne se capture pas ; `data-pptx-lien` → `hyperlink` du run)
(`lib/projection/exportPptx.tsx`, chargé à la demande avec `pptxgenjs` 4.0.1 —
l'ancien `buildPptx`/html2canvas avait été retiré en septembre, voir `export-pipeline.md`) : mêmes
diapos (même découpage), état final. Textes sans formule ni figure (surtitre, titre, phrases de
l'essentiel, question, réponse) = vraies zones de texte modifiables (Georgia / Calibri / Consolas, à
leur place mesurée) ; le reste = image de fond 1 920 × 1 080 (SVG `<foreignObject>` autonome : CSS du
site + polices Fraunces / Work Sans / Plex Mono — lues depuis la feuille Google Fonts — et KaTeX en
`data:`, woff2 latin / latin-ext seulement ; Shadow DOM des ateliers aplati) ; notes = `notes` en texte
(`texteBrut` / `latexEnTexte`). Une diapo par diapo finale, jamais une par étape de révélation.
Les instruments ne sont jamais exportés. Avec annotations (27/11/2026) : voir « Projection annotée » ;
nom du fichier « Titre.pptx » (ASCII, voir plus bas), PDF au même rendu.

**Projection annotée** (décision du professeur du 27/11/2026 : « oui » à PowerPoint / PDF annotés, pages
blanches multiples, traceur de fonctions ; dossier de travail `projection-annotee/`).
- **Clés stables** (`lib/projection/annotations.ts`) : une diapo = `d:<cle>` ; la clé d'une diapo
  (`diapos.ts`) est `<id étape>:titre`, `:essentiel`, `:<rang du bloc dans l'étape>`, `:carte<n>`, plus
  `~<n° de page>` pour un exemple découpé — elle ne dépend que du contenu, pas des étapes / inclusions
  choisies. Une sélection différente au lancement ne perd rien : les annotations d'une diapo absente
  restent dans le magasin et dans le navigateur, et réapparaissent quand elle revient (l'export ne prend
  que les diapos choisies ; le lanceur résume « … dans ces points » via `resumeDansSelection`, qui couvre
  aussi les pages `~n`).
- **Conservation** (`useConservation`) : IndexedDB `math-belgium-projection` / `annotations`, clé
  `<niveau>/<slug>` → `DonneesAnnotations` (`pages` non vides, `blanches`, `vues`, `fond`) ; repli
  `localStorage` `projection-annotations:<niveau>/<slug>` ; try/catch partout, lecture tolérante
  (`valider`). Enregistrée 600 ms après le dernier changement et tout de suite à `pagehide` /
  page cachée ; lue PENDANT le découpage des diapos (`Projection` attend les deux). Deux fenêtres :
  chacune enregistre la même chose ; une fenêtre qui s'ouvre lit la conservation PUIS reçoit
  `annotations` + `etat` de la fenêtre active (plus récents). Depuis le 09/12/2026 : PAR CLASSE et aussi
  dans le compte (ci-dessous).
- **Par classe, gardées dans le compte** (demande du professeur du 09/12/2026 : « la 4Gb et la 4Ge auront leurs
  propres annotations ? » — oui ; « ne pas les perdre si je passe à un autre navigateur » ; migration 0020, côté
  serveur : `comptes.md`, « Annotations de projection par classe, cours projetés et séances de l'année (0020) ») :
  - **Clé** (`synchroAnnotations.ts::cleConservation`, `annotations.ts::lireAnnotations(chapitre, classe)`) :
    `<niveau>/<slug>` pour « Sans classe » — EXACTEMENT la clé d'avant, les annotations déjà gardées y restent et
    sont relues à l'identique — et `<niveau>/<slug>@<id de la classe>` pour une classe du carnet. Même règle pour le
    repli `localStorage` `projection-annotations:<clé>`.
  - **Classe de la projection** : `EtatProjection.classe` (PARTAGÉE : en deux écrans, la fenêtre de la classe suit ;
    elle enregistre sous la clé de la classe reçue) ; adresse `&classe=<id>` (lue une fois, puis tenue à jour par
    `history.replaceState` dans les deux fenêtres : rechargement et « Ouvrir la fenêtre des diapos » gardent la classe).
    Lanceur : sélecteur « Classe » (`AnnotationsClasse.tsx::ChoixClasseLanceur`, classes du carnet de l'ANNÉE du
    chapitre + « Sans classe ») ; proposée d'office (`useClasseLanceur`, `classeProposee`) : la classe de l'heure en
    cours (`creneauDeLaProjection`, cours commencé ou qui commence dans les 10 minutes, heures supprimées par
    l'agenda exclues — même logique que « Matière vue proposée »), sinon la dernière choisie pour ce chapitre
    (`localStorage` `projection-classe:<niveau>/<slug>`, `'aucune'` = « Sans classe »), sinon « Sans classe ».
    Pendant la projection : petit sélecteur « Classe » en tête de la palette Télécharger (`ChoixClasse` ; vue du
    professeur : menu « Télécharger » de l'en-tête, et « · 4Gb » dans le surtitre) ; jamais sur l'écran de la
    classe. Changer = enregistrer tout de suite l'ancienne classe, lire la nouvelle, la poser SUR PLACE
    (`projection.remplacerDonnees` + `annotations.remplacerTout`, diffusés à l'autre fenêtre). « Nouvelle séance »
    n'efface que la classe choisie (« … pour la 4Gb (les autres classes ne changent pas) »). Export, résumé et
    « Matière vue proposée » (`propositionDepuisSuivi(…, classe)` : les créneaux de cette classe seulement) suivent
    la classe choisie. Visiteur : la garde d'avant (aucun choix) ; professeur sans classe de l'année : pas de
    sélecteur, « Sans classe » comme avant.
  - **Compte** (`lib/projection/synchroCompte.ts`, un moteur par professeur et par onglet, partagé lanceur /
    projection ; seule la fenêtre qui pilote envoie) : le navigateur reste la source immédiate ; chaque
    enregistrement local est signalé (`useConservation(…, surSauve)`), envoyé 5 s après le dernier changement (au
    plus 30 s après le premier non envoyé), tout de suite quand la page se cache et en quittant, et à la fermeture
    par `fetch` keepalive (≤ 60 Ko, `annotationsCompte.ts::envoyerALaSortie`). Encodage gzip + base64
    (`encoderAnnotations`, repli JSON), borne 2 Mo (au-delà : « Trop volumineuses pour votre compte (2,3 Mo, 2 Mo au
    plus) : gardées dans ce navigateur »). Un envoi filtre sur la `version` lue : il n'écrase jamais une version qu'il
    n'a pas vue. Panne réseau : « En attente de connexion », réessai 15 s → 5 min et au retour en ligne, rien de
    bloquant. Lancement (lanceur, puis projection si le lanceur n'a pas lu le compte il y a moins d'une minute) :
    `reconcilier` → `decider` (EMPREINTE du contenu, jamais l'heure : compte plus récent et navigateur inchangé →
    le compte ; navigateur changé → envoi ; LES DEUX ont changé → on garde le plus récent et l'autre est MIS DE CÔTÉ
    dans ce navigateur, clé IndexedDB `autre:<clé>`) ; boîte `DialogueConflit` « Une autre version de vos annotations
    existe (modifiée le … sur un autre appareil) : Garder celle-ci / Reprendre l'autre » (vue qui pilote ; au
    lanceur, encadré dans la page) — jamais de perte silencieuse ; une version du compte arrivée alors que la page a
    déjà changé est mise de côté, jamais posée par-dessus. Indicateur discret (`EtatCompteAnnotations`) dans la
    palette et le surtitre de la vue du professeur : « Annotations gardées dans votre compte ✓ », « Enregistrement
    dans votre compte… », « En attente de connexion… », « Gardées dans ce navigateur (… migration 0020) ».
  - **Publier en quittant** (`usePublication`, `BlocPublier`) : projection faite pour une classe, avec des
    annotations, 0020 présente : la boîte de fin EXISTANTE (« Matière vue proposée » ou « Télécharger vos
    annotations ? ») gagne « Publier ces annotations sur la page de la 4Gb ? Oui, publier / Pas cette fois » — rien
    sans accord. « Oui » : PDF allégé fabriqué sur l'appareil du professeur (`telechargerProjection(…, { sortie:
    'blob', leger: true })` : images 1 280 × 720, JPEG 0,72) puis `publicationsCours.ts::publierCours` (copie figée).
  - **Revoir le cours** (élèves, `/classe/cours/:id`, `RevoirCours.tsx`) : diapos du chapitre refaites avec les
    points / inclusions publiés, puis `exportPptx.tsx::elementsAnnotes` (chaque diapo, ses pages blanches écrites, ses
    écrans de générateur annotés) et `PageLecture` (diapo VIVANTE — ateliers manipulables, tout révélé — ou page
    blanche, annotations peintes par-dessus : `CalquesPeints` = courbes, surligneur en `multiply`, stylo ; étiquettes
    `CalqueEtiquettes`) ; ‹ › / flèches / glisser, aucun outil d'écriture, rien d'enregistré ; « Télécharger en PDF »
    (fabriqué sur l'appareil de l'élève) et « PDF du professeur » (URL signée).
- **« Ma préparation » : préparer à l'avance, pour toutes ses classes** (demande d'un collègue du 26/12/2026 : préparer ses
  diapos chez lui — annotations, graphiques, pages d'exemples résolus — et que la MÊME préparation serve à ses deux 4e ;
  maquettes 1 à 4 validées « Ça me convient, go » ; dossier de travail `maq-prep/`). Logique PURE `lib/projection/preparation.ts`,
  React `components/projection/Preparation.tsx` + `preparation.css` ; côté serveur, AUCUNE migration (`comptes.md`, section 0020) :
  - **Une préparation par chapitre et par professeur**, valable pour toutes ses classes de l'année du chapitre (la clé contient le
    niveau) et reprise l'année suivante sans rien faire. Clé `<niveau>/<slug>--preparation` dans le navigateur (IndexedDB, repli
    `projection-annotations:<clé>`) ET comme `chapitre` du compte (classe NULL) ; aucun slug ne contient « -- » et la clé respecte la
    contrainte de 0020 (contrôle au build dans `verifier-liens-chapitres.mjs`). « Sans classe » (`<niveau>/<slug>`) et les classes
    (`…@<id>`) gardent leur clé d'avant, relues à l'identique.
  - **Mode préparation** (`&preparation=1`, bouton « ✎ Préparer ou modifier à l'avance » du lanceur, un écran, sans plein écran) : la
    « classe » de la projection vaut la SENTINELLE `CLASSE_PREPARATION` (`'preparation'`, jamais un uuid : `classeDepuisUrl` ne peut
    pas la fabriquer) — `cleConservation`, `cibleDe`, `lireAnnotations` / `enregistrerAnnotations` la traduisent en clé de
    préparation : tout le moteur d'avant (conservation, synchronisation, conflit, borne 2 Mo, 0020 absente → navigateur) sert tel
    quel. Une seule couche ; bandeau « ✎ Préparation à l'avance · vaut pour toutes vos classes de 4e : 4Gb, 4Ge » + « Terminer la
    préparation » (retour au lanceur, sans boîte de fin), fil de la barre « Préparation · point n · … ». Ni « Matière vue proposée »
    (`useMatiereProjection` en rôle `diapos`), ni publication (`usePublication.disponible` faux), ni choix de classe, ni « Nouvelle
    séance » ; `&classe=` n'est jamais écrit dans l'adresse.
  - **En classe : DEUX COUCHES dans le même magasin** (professeur connecté — la projection l'exige déjà ; visiteur : rien ne change).
    Au lancement, `Projection` lit le jour (classe ou « Sans classe ») ET la préparation, puis `fusionner(prep, jour)` : chaque
    élément, page ajoutée (`PageBlanche`) et exercice projeté (`PageExercice`) de la préparation porte la marque `prep: true`
    TANT QU'IL VIT DANS LA PROJECTION (jamais dans ce qui est gardé : `separer` la retire) ; dans chaque page, les éléments de la
    préparation passent AVANT ceux du jour (dessinés dessous) ; ses pages ajoutées et ses exercices passent avant ceux de la classe
    dans le fil de la diapo. Sans préparation (absente, vide, cachée) : les données du jour TELLES QUELLES (même objet), rendu
    d'avant. Pourquoi un seul magasin marqué plutôt que deux magasins : ≈ 280 lecteurs (traceurs, gabarits, textes, cadres, export,
    choix des pages, lecture seule) lisent `annotations.liste(page)` — tous montrent ainsi les deux couches sans changer.
  - **Pages ajoutées et graphiques** : une page ajoutée de la préparation apparaît dans le fil en classe ; la classe peut écrire
    dessus (ses éléments, non marqués, sont gardés dans SA couche sous la clé `b:<id>` de la page) et ajouter ses propres pages
    (après celles de la préparation au rechargement). Sur une page ou un exercice de la CLASSE, « Ma préparation » ne peut pas
    écrire (`coucheEcriture` → jour ; la page n'existe pas pour les autres classes) : choix grisé + « Page ajoutée pour cette classe :
    on y écrit pour aujourd'hui. ». Une page de la préparation ne se supprime qu'en écrivant dans la préparation (menu « fond ▾ » :
    « Page de « Ma préparation » »). Réglages d'une page de la préparation (fond, zoom, angles) et objets modifiés en classe
    (curseur, déplacement) : modifiés dans la préparation (ils restent dans leur couche). Graphiques (courbes, gabarits, 3D…) =
    éléments comme les autres. Écrans du générateur figés : gardés avec la couche qui a écrit sur cette page (les deux si besoin).
  - **« J'écris dans »** (`EtatProjection.couches` PARTAGÉ : `{ afficher, ecriture }`, `null` en mode préparation ;
    `MagasinAnnotations.couche` posé à chaque rendu = `coucheEcriture(etat, diapos)`) : tout élément ajouté (stylo, fluo, gomme,
    texte, formes, compas, courbes, gabarits, collage) prend la marque de la couche ; un élément remplacé garde SA couche même
    reconstruit sans la marque. Gomme (trait `gomme`), × d'un élément et « Annuler » / « Rétablir » / « Tout effacer sur cette
    page » n'agissent QUE sur la couche choisie : piles d'annulation par couche (`<page>\u0001prep`), `retirer` d'un élément de
    l'autre couche refusé avec un message (« Cet élément fait partie de « Ma préparation » : choisissez … »), message `effacer` avec
    `couche` pour l'autre fenêtre. Peinture (`peinture.ts::peindreTraits`) : s'il y a une gomme dans la couche du jour, cette couche
    est peinte sur deux toiles à part puis posée par-dessus (fluo en `multiply`) — la gomme du jour n'efface jamais la préparation ;
    sinon un seul passage, rendu identique à avant (export, PDF publié et lecture seule des élèves passent par la même peinture).
  - **« Afficher ma préparation »** (interrupteur) : départ = case du lanceur, mémorisée par chapitre (`localStorage`
    `projection-preparation-afficher:<niveau>/<slug>`, try/catch, cochée d'office). Cacher : la préparation est gardée d'abord, puis
    les données affichées deviennent la couche du jour seule (`poserFusion` : écran blanc et générateur gardés si leur page existe
    encore) ; diffusé (l'écran de la classe la cache aussi) ; « Ma préparation » indisponible dans « J'écris dans ». Montrer :
    fusion de nouveau.
  - **Interface** (vue qui pilote seulement) : `ChoixCouche` — rangée à droite de la pastille du stylo quand sa palette est ouverte
    (« J'écris dans » `role="radiogroup"`, deux boutons `role="radio"` « 4Ge · aujourd'hui » / « Ma préparation », flèches du clavier,
    focus visible, 44 px ; interrupteur `role="switch"`) ; `LegendeCouches` en haut à droite (carré = préparation, rond = aujourd'hui,
    formes neutres : aucune couleur imposée, la préparation garde les couleurs choisies ; la couche où l'on écrit en gras ; suit la
    barre du bas en un écran, descend sous le minuteur ; affichée si la préparation a du contenu ou qu'on y écrit) ; jamais à l'écran
    de la classe en deux écrans.
  - **Conservation** (`useConservation(…, couches)`) : la fenêtre qui pilote SÉPARE (`separer` avec les jumeaux) et garde la couche du
    jour sous la clé de la classe, la préparation sous la sienne SEULEMENT si son contenu a changé (empreinte ; sa date avec : naviguer
    en classe ne la « modifie » pas — vues et fond de la préparation repris de la version lue) ; avec des couches, la fenêtre de la
    classe ne garde plus rien (elle seule ne connaît pas les jumeaux d'une autre classe). Compte : même `SynchroCompte` (une attente
    par clé), lecture du compte au lancement (`useCouchePreparation`, sauf si le lanceur l'a lue il y a moins d'une minute :
    `luRecemment`), version reçue posée dessous sans toucher au jour, conflit propre (« Deux versions de vos annotations (Ma
    préparation) »), `SynchroCompte.ecouterRemplacement` (plusieurs écouteurs : jour et préparation).
  - **Changer de classe** (`useClasseProjection(…, fusion)`) : la préparation affichée (séparée de ce qui est à l'écran) est remise
    sous les données de la nouvelle classe ; idem pour une version du compte ou « Reprendre l'autre ».
  - **Fin du cours ⁄ « Nouvelle séance »** : n'efface que la couche du jour (« Les annotations d'aujourd'hui et les pages ajoutées
    pour la 4Ge … seront effacées. Votre préparation reste. ») ; boîte de fin EXISTANTE (« Télécharger vos annotations ? » ou
    « Matière vue ») + « Les annotations d'aujourd'hui sont gardées pour la 4Ge seulement. **Votre préparation n'a pas changé** : la
    4Gb la retrouvera telle quelle. » (écrite pendant ce cours : « … a été modifiée pendant ce cours : la 4Gb la retrouvera ainsi. » ;
    autres classes de l'année, `phrasePreparationFin`) ; « Publier sur la page de la 4Ge ? Les élèves verront votre préparation et
    les annotations du jour, en un seul PDF. »
  - **Export, résumé, choix des pages, publication** : ce qui est affiché — les DEUX couches quand la préparation est affichée
    (préparation dessous), seulement le jour quand elle est cachée. La copie publiée est FIGÉE (elle garde les marques : la lecture
    seule peint la gomme du jour comme en classe) ; une retouche ultérieure de la préparation ne la change pas. Lanceur : « Avec mes
    annotations » télécharge la préparation dessous si la case « Afficher » est cochée.
  - **Lanceur** (`BlocPreparationLanceur`, sous « Classe », pastille « Nouveau ») : « Préparation prête pour ce chapitre » + « 9
    diapos annotées · 2 pages ajoutées · 1 graphique · modifiée le 26/12/2026 » (`texteResumePreparation` : graphique = page avec une
    courbe ou une scène 3D), ou « Pas encore de préparation pour ce chapitre » ; case « Afficher ma préparation pendant le cours »
    (« Elle vaut pour toutes vos classes de 4e (4Gb, 4Ge). Ce que vous écrivez en classe reste propre à la classe choisie. ») ;
    « ✎ Préparer ou modifier à l'avance » ; « Faire des annotations de la 4Ge ma préparation » quand la classe choisie a des
    annotations — copie avec les MÊMES ids, confirmation dans la page si une préparation existe (« Remplacer votre préparation
    actuelle ? »). **Jumeaux** : un élément / une page / un exercice du jour qui porte l'id d'un objet de la préparation n'est pas
    montré tant qu'elle est affichée (la classe source ne voit rien deux fois) ; il reste gardé tel quel (`separer` le rend).
  - **Limites** : une page ajoutée par la classe sur une diapo revient APRÈS les pages de la préparation au rechargement ; zoom ⁄ fond
    d'une page de la préparation changés en classe = changés pour toutes les classes ; en deux écrans, si la vue du professeur est
    fermée, la fenêtre de la classe ne garde plus rien ; « Mes documents › Projections annotées » ne liste pas les préparations.
  - Vérifications : `node scripts/verif-projection/tester-preparation.mjs` (202 tests purs : clés sans collision sur les 41 chapitres,
    contrainte 0020, fusion ⁄ séparation à l'identique, jumeaux, exercices, magasin par couche — ordre, annuler, rétablir, refus,
    modifier, tout effacer, deux fenêtres —, export à deux couches, textes, nouvelle année) ;
    `scripts/verif-projection/verif-preparation.mjs <build de test> <captures> [captures du professeur]` (87 vérifications Playwright,
    faux Supabase, 4Gb ⁄ 4Ge).
- **Choisir les pages à partager** (demande du professeur du 13/12/2026 : « qu'on puisse décider de choisir les diapos et
  feuilles ajoutées lorsqu'on partage la projection » ; toutes les recommandations acceptées) — logique PURE
  `lib/projection/choixPages.ts` (`Element` et `elementsAnnotes` y vivent, réexportés par `exportPptx.tsx`), côté React
  `ChoixPages.tsx` (léger : `usePagesPartagees`, `BoutonChoixPages`, `HotePanneauChoixPages`, `choix-pages.css`) et
  `PanneauChoixPages.tsx` (chargé À LA DEMANDE, `lazy`) :
  - **Une page** = ce que l'export produit (`elementsAnnotes`, même ordre) : chaque diapo (`d:<clé>`), chaque feuille ajoutée
    ÉCRITE (`b:<id>`), chaque écran de générateur annoté (`x:<id>…`). Le choix = ensemble de clés RETIRÉES : vide d'office
    (TOUT coché = le comportement d'avant, rien ne change si le professeur ne touche à rien) ; une page ajoutée après coup
    arrive cochée ; seules les clés des pages qui existent sont gardées (`retireesExistantes`).
  - **Le MÊME choix** vaut pour les PowerPoint / PDF annotés téléchargés (`useExportAnnote(…, retirees)` →
    `telechargerProjection(…, { garder })`, option `garder(page)` qui filtre `elementsAnnotes` ; aucune page → erreur
    « Aucune page choisie ») ET pour « Publier sur la page de la classe » (`usePublication({ …, retirees })` : copie
    `donneesPartagees`, `choixAPublier`, PDF allégé filtré) — jamais les annotations gardées (navigateur, compte), qui ne
    changent pas.
  - **Où** (jamais une boîte de plus) : bouton « Choisir les pages… · 14 pages sur 14 » dans la palette « Télécharger » (barre
    du bas ; menu « Télécharger » de la vue du professeur en deux écrans — le choix se fait là, jamais à l'écran de la classe),
    lien dans la boîte « Télécharger vos annotations ? » (au-dessus de « Publier… ») et dans la boîte de fin « Matière vue »
    (sous le résumé des annotations). Désactivé pendant un export ou une publication.
  - **Panneau** (`role="dialog"`, `aria-modal`, posé dans `document.body`, z-index 1000, boîte TOUJOURS claire comme les
    autres boîtes de la projection) : « Choisir les pages à partager », phrase « Ce choix vaut pour le PowerPoint, le PDF et la
    publication sur la page de la 4e C. Vos annotations ne changent pas… » (« Sans classe » : « … pour le PowerPoint et le PDF
    annotés »), « Tout cocher », « Seulement ce que j'ai annoté »
    (`retireesSaufAnnotees` : diapos sans trait retirées ; feuilles et écrans gardés), « n pages sur m » (`aria-live`) ; une
    section par point (« Point 3 · Titre », numéro du professeur) avec « Tout le point » (case indéterminée à moitié) et
    « k / n » ; une carte par page = vraie `<input type="checkbox">` dont l'étiquette est le libellé complet (« Diapo 3 —
    L'essentiel », « Feuille ajoutée 1 après la diapo 3 », « Écran du générateur gen7 n° 2 (étape 2) après la diapo 5 » ;
    atelier : « Atelier — titre » sans « Manipule toi-même »), la vignette (`inert`, `aria-hidden`) et « Annotée » / « Feuille
    ajoutée » / « Écran du générateur » / « Pas partagée » (carte décochée : pointillés, vignette grisée). Pied : message,
    « Annuler », « Valider · n pages sur m » (désactivé à 0 page : « Choisissez au moins une page. »). BROUILLON : Valider
    garde, Annuler / Échap laissent le choix d'avant. Focus sur « Tout cocher » à l'ouverture, Tab / Maj+Tab piégés, focus
    ramené dedans s'il sort, rendu à l'élément qui l'a ouvert (bouton de la palette, lien de la boîte). Toutes les touches
    s'arrêtent au panneau (écouteur `keydown` sur le panneau, `stopPropagation` : ni →, ni G, ni B pour la projection) ; les
    écouteurs Échap EN CAPTURE posés plus tôt sur `window` (boîtes de fin `DialogueQuitter` / `DialogueFinProjection`,
    `Posees`, `Copier`, `ObjetsPage`) testent `panneauChoixPagesOuvert()` (compteur du module) et laissent faire. Le voile
    arrête clic / pointeur (la palette ne se referme pas, pas de « glisser » de diapo).
  - **Vignettes** : `PageLecture(…, vignette)` (la lecture seule des élèves : diapo en mode `vignette` — atelier non monté —,
    feuille avec son fond, écran du générateur figé, annotations peintes par-dessus), toiles RÉDUITES (`CalquesPeints` `k` =
    0,36 → 461 × 259 px au lieu de 2 560 × 1 440 : une trentaine de vignettes ne pèsent rien), mises à l'échelle par requête de
    conteneur (`100cqw / 1280px`, comme la vue d'ensemble), rendues quand elles approchent de la zone visible
    (`IntersectionObserver`, marge 300 px).
  - **Mémoire de la séance** : `sessionStorage` `projection-pages-partagees:<clé de conservation>` (chapitre et classe : une
    autre classe a son propre choix), try/catch ; rouvrir le panneau ou recharger la page retrouve les cases ; « Nouvelle
    séance » l'oublie.
  - **Publication** (0020, AUCUNE migration — `comptes.md`) : clé `choix.pages` = `{ sauf: [...] }` ou `{ seulement: [...] }`
    (la plus courte, clés stables), absente si tout est gardé (`choix` identique à avant) ; un point sans aucune page gardée
    quitte `etapes` ; les annotations des pages retirées quittent la copie (`donneesPartagees` : traits d'une diapo retirée,
    feuille ajoutée retirée et sa vue, écran figé et exercice sans écran gardé). Séance démesurée : si la liste « sauf »
    dépasse 8 000 octets, les clés `b:` / `x:` (déjà absentes de la copie) la quittent. Mesuré : pire chapitre du site
    (5e-6h « Dérivées et applications », 421 pages, une sur deux décochée) 5 684 octets.
  - **Lecture seule des élèves** (`RevoirCours.tsx`) : `filtreChoixPublie(cours.choix?.pages)` sur `elementsAnnotes`, à l'écran
    ET pour « Télécharger en PDF » (`garder`) ; publication d'avant (sans clé) ou clé abîmée (`lireChoixPages` tolérant, 1 500
    clés au plus) : tout, comme avant.
  - Vérifications : `node scripts/verif-projection/tester-choix-pages.mjs` (63 tests purs, chargés par `vite.ssrLoadModule` :
    `chaptersIndex.ts` tire le registre des générateurs, qu'esbuild seul n'empaquette plus) ;
    `scripts/verif-projection/verif-choix-pages.mjs <build de test> <captures>` (Playwright, séance SEMÉE dans IndexedDB :
    2 diapos annotées, 2 feuilles, gen7 avec 2 écrans figés ; 80 vérifications : défaut identique à avant, palette, panneau,
    focus / Échap / touches, vignettes encrées, rechargement, « Seulement ce que j'ai annoté », « Tout le point », pages
    décochées absentes du PDF / PowerPoint téléchargés, de la copie, du PDF publié, de la lecture seule et du PDF de l'élève,
    ancienne publication, clé abîmée, 1 280 / 1 024 px, clair / sombre, cibles ≥ 44 px, vue du professeur, 0 erreur console).
- **« Nouvelle séance »** (palette Télécharger) : confirmation DANS la palette (« Tout effacer » /
  « Annuler ») → `toutEffacer` (diffusé) + `oublierPagesBlanches` + enregistrement immédiat (entrée
  supprimée) — de la classe choisie seulement.
- **Pages de l'écran blanc** (`EtatProjection.blanches[cléDiapo]`, `vues[cléDiapo]`, `PageBlanche` :
  `id`, `fond`, `ex`, `ey`, `angle`, `marques`) : B ouvre la DERNIÈRE page vue de la diapo, ou en crée
  une (fond = le dernier choisi) ; petite barre en haut à gauche ‹ 2 / 3 › (`allerPage`), « + » nouvelle page (vierge,
  même fond / échelle, insérée après la page affichée), supprimer (menu « fond ▾ », confirmation dans le menu ; la
  dernière page est remplacée par une page vierge ; ses annotations partent : `oublierPage`). Chaque page
  a ses annotations, son annulation, son « Tout effacer ». Clavier : → ← et B gardent leur rôle ; quitter
  la diapo (→ ←, vignette) REFERME l'écran blanc (ses pages sont rattachées à la diapo) ; Page préc. /
  Page suiv. passent d'une page blanche à l'autre tant que l'écran blanc est affiché (sur la dernière :
  rien), sinon leur rôle d'avant. La calculatrice (sans punaise) ne se ferme pas en passant d'une page
  blanche à l'autre.
- **Traceur** (`Traceur.tsx` + `lib/projection/traceur.ts` PUR ; bouton f(x) de la petite barre de
  l'écran blanc pour replier / déplier — `OutilsLocaux.traceur`, LOCAL : replié au départ, déplié quand on
  choisit le fond « repère », replié dès qu'une courbe est tracée ou qu'on écrit) : « f(x) = » (nom suivant
  libre : f, g, h, k, m, p…) en saisie libre jamais bloquée (`type="text"`, seul `normaliserSigneMoins`),
  aperçu KaTeX en direct, « Tracer » ou Entrée ; erreurs du parseur en clair, rien effacé. Parseur de la
  calculatrice étendu (`analyser(s, { variable: true })` : jeton x, `|…|` — une barre FERME à
  l'intérieur d'une valeur absolue — et `abs(…)` ; `evaluer` refuse x ; `enLatex(…, { fractions: true })` :
  a/b en `\dfrac`, `rac` en exposant) ; « f(x) = » / « y = » en tête acceptés. Angles en RADIANS par
  défaut (choix de l'élève de 4e–6e en analyse ; DEG / RAD visibles, par page, les courbes sont
  recalculées). Couleurs = stylo (bleu, rouge, vert, noir, la première libre), épaisseur = stylo (≥ 4 px).
  Une courbe est un ÉLÉMENT de la page (`Courbe` : expression, jamais les pixels) : annuler, ×, tout
  effacer, deux écrans, export, conservation. Échelle par axe (`ECHELLES`, « 1 carreau = ») : réglage de
  la VUE (`avecEchelle`), graduations et courbes recalculées, annotations attachées. Tracé (`echantillonner`) : un échantillon par pixel logique, bissection (14 niveaux) là où
  l'écart dépasse 6 px ; écart qui ne se résorbe pas (> 30 px) = discontinuité → polyligne coupée (1/x,
  tan x) ; NaN / hors domaine → bord approché par bissection (√x part de l'origine) ; canvas découpé au
  cadre, ordonnées bornées ; tracés mémorisés (`traceMemorise`). Dessin : canvas `--courbes` SOUS le fluo
  et le stylo (on écrit par-dessus) ; la gomme ne touche pas les courbes. Étiquettes (`EtiquettesCourbes`,
  même composant à l'écran et à l'export) : nom près de la courbe (`placeEtiquette`), points cochés —
  Zéros, Sommet / extremums, Intersections — avec coordonnées KaTeX : décimal exact court (≤ 3
  décimales) tel quel, sinon forme reconnue comme la calculatrice (`formeExacte` : fraction, multiple de π,
  a√b/q ; extremums « aimantés » sur une fraction de dénominateur ≤ 12 ou un multiple de π/12 s'ils sont
  au moins aussi extrêmes), sinon « ≈ » et 0,01 ; zéro double = extremum nul ; 12 points au plus par genre
  et par courbe ; étiquettes placées sans se chevaucher ni sortir du cadre.
- **Télécharger** : bouton de la barre (pictogramme « télécharger », infobulle) → palette « PowerPoint
  annoté · PDF annoté · résumé · Nouvelle séance » (absente de la fenêtre de la classe en deux écrans) ;
  vue du professeur : bouton « Télécharger » de l'en-tête. **Quitter** avec des annotations (au moins une
  diapo annotée ou une page blanche écrite ; pas sur l'écran de la classe) : boîte « Télécharger tes
  annotations ? PowerPoint · PDF · Quitter sans télécharger · Rester » (Échap = rester ; après un
  téléchargement réussi, on quitte ; « elles restent gardées dans ce navigateur »). Lanceur : « Télécharger
  en PowerPoint » / « en PDF » + case « Avec mes annotations » (cochée d'office, seulement s'il y en a) —
  l'export « sans annotations » d'avant reste (case décochée ou rien de gardé).
  **Matière vue proposée** (chantier M, 27/11/2026) : pendant une heure de cours de l'horaire d'une classe de l'année du
  chapitre, Quitter ouvre une boîte « Noter la séance de la 5e A ? » (points montrés, générateurs ouverts par « Ouvrir
  le générateur » — `data-generateur` —, « vu en partie ») qui reprend aussi le téléchargement des annotations ; sinon la
  boîte ci-dessus, inchangée. Vue du professeur seulement. Détail : `.claude/rules/comptes.md`, « Matière vue proposée en
  fin de projection ».
- **Export annoté** (`telechargerProjection(chapter, choix, { format, annotations, diapos, progression })`,
  `telechargerPptx` gardé) : mêmes diapos (depuis la projection : les diapos déjà découpées), et juste
  après chaque diapo ses pages blanches ÉCRITES (une page vierge — écran blanc ouvert pour masquer — n'est
  pas exportée), dans l'ordre, fond rendu par `FondBlancTableau` (échelle comprise). Calques à 1 920 ×
  1 080 (`calques`, peinture commune `lib/projection/peinture.ts`) : **fluo** = le fond MULTIPLIÉ par le
  surligneur dans les zones surlignées (rendu exact du `multiply`), transparent ailleurs, posé SOUS les
  zones de texte PowerPoint (texte noir et modifiable par-dessus) — une image transparente « normale » ne
  peut pas reproduire un multiply ; **stylo** = courbes + traits + arcs + étiquettes KaTeX (calque
  `.pptx-calque` rastérisé sans fond), image transparente par-dessus. Ordre des objets d'une diapo :
  fond, fluo, zones de texte, stylo — chaque annotation est un objet à part que le professeur peut
  supprimer (`altText` « Annotations du professeur (surligneur) » / « Annotations du professeur »).
  Notes d'une page blanche : « Page blanche n (repère) — après « titre » » + `f(x) = …` en texte.
  **PDF** (`jspdf` déjà présent, chargé à la demande, jamais dans le paquet principal) : 720 × 405 pt
  (16:9), une page par diapo, fond JPEG (qualité 0,88, textes compris), UNE image PNG transparente
  d'annotation (fluo cuit sur le fond avec son texte + stylo), textes simples (ceux des zones de texte
  PowerPoint) en texte INVISIBLE Helvetica par-dessus : sélectionnables et cherchables, ramenés au
  Latin-1 (’ → ', — → -, œ → oe ; les polices standard de jsPDF perdent le reste) — sans police
  embarquée (≈ 100 ko par page). Noms : « Chapitre 3 - Titre - annote.pptx » / « Titre.pdf » = `libelleChapitre`
  (numéro du professeur, jamais celui du site) + « — annoté », écrits en ASCII (`nomFichier` : un accent
  ou un tiret long dans `download` fait perdre le nom dans Chromium — le fichier s'appelait « download »).

**Pastilles, zoom du repère, nuancier** (décision du professeur du 27/11/2026, captures à l'appui : les palettes
pleine largeur prenaient le tiers, voire la moitié inférieure de l'écran ; maquettes « pastilles » 1–5 validées,
réponses : pastilles à GAUCHE, repli automatique dès qu'on écrit ; dossier de travail `projection-pastilles/`).
- **Dessin** (`Pastilles.tsx`) : prendre un outil (stylo, fluo, compas : bouton ou S / H / C) ne fait apparaître
  QUE la pastille ronde en bas à gauche, au-dessus de la barre (`PastilleDessin` : couleur, épaisseur,
  pictogramme de l'outil ; `aria-expanded`, `aria-controls`, infobulle) — toute la diapo reste libre (maquette 1 ;
  ouvrir la colonne d'office la faisait couvrir le texte de gauche, où le professeur écrit). La toucher ouvre la
  colonne étroite (`ColonneDessin`, 154 px, grille de 3 × 44 px, défile si l'écran est bas) ; choisir une couleur
  la GARDE ouverte ; elle se replie au premier trait (`surEcrire` d'`Annotations` : trait, règle de l'équerre,
  compas), à Échap (puis Échap range l'outil, comme avant) ou en re-touchant la pastille. La pastille reste visible
  tant qu'un outil est actif, même barre masquée. État ouvert / fermé (`OutilsLocaux.palette`, `nuancier`,
  `menuFond`, `traceur`) LOCAL à chaque fenêtre : rien ne s'ouvre sur l'écran de la classe quand le professeur
  ouvre une palette chez lui. Colonne, traceur et menu du fond s'excluent (jamais l'un sur l'autre).
- **Hauteur insuffisante** (écran bas en paysage ≈ 870 × 400 — l'appareil du professeur —, vue du professeur à
  1 280 × 720 ; retouche du 27/11/2026) : JAMAIS de défilement. `useCompacte` (`useCompacte.ts`) mesure avant
  l'affichage : contenu qui déborde → disposition compacte (hauteur normale retenue), retour à la normale dès que la
  hauteur offerte (`hauteurAuDessus`, `hauteurTraceur`) la permet. Colonne : deux colonnes côte à côte (stylo + fluo en
  grilles de 4 | trait, gomme, annuler, effacer, Nuancier), 352 × 248 px avec 3 + 3 couleurs récentes à 870 × 400.
  Nuancier : en GRAND à la place de la colonne (masquée, revient à la fermeture), grille de 8 et réglage fin à droite
  (656 × 212). Traceur : trois blocs côte à côte (saisie + liste | RAD / DEG, « x : » et « y : » sur une rangée —
  « 1 carreau = » en infobulle | Zéros, Sommet, Intersections), 760 × 164 avec deux courbes. Ailleurs (1 024 × 768,
  1 280 × 720 et plus en un écran) : la colonne étroite et le panneau de 300 px d'avant.
- **Nuancier** (`Nuancier`, à droite de la colonne ; `lib/projection/couleurs.ts` PUR) : onglets Stylo / Fluo.
  Stylo : 24 teintes (11 teintes × 2 clartés + 2 gris), toutes à un contraste ≥ 3 sur la diapo claire (#fbfaf7,
  trait épais = « gros caractère ») + réglage fin teinte / clarté (curseurs `range` de 44 px, aperçu, « Prendre
  cette couleur ») : une couleur trop claire est ASSOMBRIE jusqu'au contraste 3 (`couleurStylo`). Fluo : 12 pastels
  (`hsl(h, 100 %, 76 %)`, posés en multiply) + réglage de teinte. Une couleur prise rejoint les couleurs rapides (3
  dernières par genre, `localStorage` `projection:couleurs-recentes`, try/catch) ; la pastille la montre ; fermé au
  premier trait. La couleur est dans l'élément : deux écrans, export, conservation inchangés.
- **Équerre** : Segment / Droite / cadenas = trois boutons collés à l'équerre (`--cible` = 44 px RÉELS, vue réduite
  du professeur comprise), jamais tournés (toujours à l'endroit), placés au-delà du coin droit, sinon du coin gauche,
  sinon sous l'hypoténuse — le premier qui tient dans la diapo, sinon recalés dedans. Visibles sur les deux écrans.
- **Écran blanc** (`OutilsBlanc`) : UNE petite barre en haut à gauche — ‹ n / N › · + (nouvelle page) · « fond ▾ »
  (menu `role="menu"` : uni, quadrillé, repère en `menuitemradio`, « Supprimer cette page… » avec confirmation DANS le
  menu ; fermé au clic ailleurs) · f(x) (repère) · −, +, recentrer (repère). Masquée avec la barre du bas après
  3 s (sauf menu / traceur dépliés). Traceur = panneau de 300 px sous elle (défile si besoin), replié sur f(x) dès
  qu'une courbe est tracée (la liste avec × revient en le rouvrant).
- **Zoom du repère** (`lib/projection/vue.ts` PUR) : `PageBlanche.vue` = `{ ex, ey, cx, cy }` (unités pour 40 px
  d'écran par axe, point du repère au centre de l'écran ; absente = vue de départ `{ page.ex, page.ey, 0, 0 }`).
  Trois repères : ÉCRAN (px logiques), PAGE (px de la page à sa vue de départ — les traits, arcs et résultats
  épinglés y sont STOCKÉS : `versPage` à la saisie, `transfoPage` / `versEcran` à l'affichage, à l'export, dans
  l'autre fenêtre) et REPÈRE (courbes, points, graduations : `repereVue`, `Repere.cx / cy` de `traceur.ts`). Une
  flèche dessinée vers un sommet le suit donc au zoom, au déplacement et au réglage « 1 carreau = » ; les marqueurs
  (zéros, sommet, intersections) et étiquettes sont recalculés pour la fenêtre visible ; les courbes sont
  ré-échantillonnées (nettes, jamais une image agrandie). Épaisseurs des annotations × racine carrée du zoom
  (`Transfo.s` : ×2 → ×1,41 ; la gomme suit le même facteur) ; épaisseur des courbes fixe. Arc tracé sur des axes
  d'échelles différentes : `Arc.ry` (ellipse dans la page, cercle à l'écran). Droite tracée à l'équerre :
  `Trait.droite`, prolongée jusqu'aux bords de l'écran à l'affichage. Gestes : pincer / glisser à DEUX doigts
  (écouteurs `pointer*` en capture sur la fenêtre : le deuxième doigt ANNULE ce que le premier écrivait et n'écrit
  rien) ; molette SEULE = zoom autour du pointeur (comme GeoGebra / Desmos ; Ctrl + molette = pincer au pavé tactile,
  pas plus fin) ; glisser à la souris ou à un doigt SANS outil = déplacer la vue (calque `.projection-vue`,
  `projection-interactif` : sur une page repère, un clic ne passe plus à la diapo suivante — les flèches et la barre,
  si) ; un doigt / la souris AVEC un outil écrit toujours ; boutons −, + (×1,5) et recentrer (vue de départ, grisé
  quand on y est). Graduations (`graduations`, `pasGraduation`) : plus petit pas 1 / 2 / 5 × 10ᵏ à ≥ 40 px dont les
  étiquettes (mono 14 px, 8,5 px par caractère + 4) ne se touchent pas, quadrillage aux graduations, nombre coupé par
  le bord non écrit, axe hors écran → ses nombres au bord ; zoom borné (`ECHELLE_MIN` 0,002 – `ECHELLE_MAX` 5 000
  unités / 40 px, même facteur sur les deux axes). « 1 carreau = » (traceur) : PILOTE la vue (`avecEchelle`, centre
  gardé), bouton coché seulement si la vue vaut exactement cette échelle — le plus simple pour le professeur : un seul
  état (la vue), pas de deuxième échelle cachée. Vue PARTAGÉE (deux écrans : `majVue` l'applique tout de suite et la
  diffuse au plus une fois par image), gardée par page (conservation, `valider`), exportée telle qu'elle est vue.
  « + » (nouvelle page) : même échelle que la vue, origine au centre. Instruments jamais zoomés ; compas sur un repère
  aux axes de même échelle : « r = 1,5 unités » (rayon en unités du repère, centre aimanté aux nœuds de la VUE, rayon
  à la demi-graduation), sinon comme avant ; équerre : « carreaux » seulement si la grille fait 40 px.
- Vérifications (27/11/2026, `projection-pastilles/verif.mjs` + `verif-ancien.mjs` = `verif.mjs` de
  `projection-annotee/` adapté à la nouvelle interface — mêmes 77 vérifications) : Vite de développement + faux client
  connecté, 4e ch. 6 — pastille seule à la prise du stylo, colonne (154 px, cibles 44 px), repli au premier trait / à
  Échap / à la pastille, barre masquée et pastille restante, nuancier (24 teintes au contraste ≥ 3, jaune clair
  assombri, pastel → fluo, pastille et trait de la couleur choisie, couleurs gardées après rechargement), équerre et
  ses boutons (suivent le déplacement, la rotation à −90°, recalés au bord, Droite / cadenas), écran blanc 3 pages
  (‹ ›, menu du fond, suppression confirmée), repère + 2 courbes + flèche vers le sommet, deux doigts stylo en main
  (aucun trait), pincer ×2 + glisser (sommet et flèche suivis au pixel, pas 1 → 0,5, aucun chevauchement, courbe de
  6 px), molette, glisser sans outil, +, recentrer, « 1 carreau = 2 » (flèche suivie), compas « r = 1 unité »,
  rechargement (vue revenue), PowerPoint et PDF de la page zoomée (relus), 1 280 × 720 / 1 024 × 768 / 1 920 × 1 080 /
  870 × 400 (téléphone paysage : colonne et traceur défilent, rien coupé), thème sombre (palettes claires), deux
  écrans (pastille et barre posées sur la diapo du professeur, rien chez la classe, trait reçu, boutons de l'équerre
  ≥ 44 px réels, zoom du professeur reçu au tableau, molette au tableau reçue chez le professeur), puis la retouche
  « hauteur insuffisante » (colonne, nuancier, traceur avec deux courbes : entiers sans défilement à 870 × 400 et dans la
  vue du professeur, une seule colonne à 1 024 × 768 et 1 920 × 1 080, cibles ≥ 44 px) — 129 + 77
  vérifications, 0 erreur console.

**Écran blanc enrichi : gabarits, traceur enrichi, copier sur une page blanche** (planches P2, P3, P4 validées le
28/11/2026, chantier « écran blanc » ; le chantier « outils par-dessus » fait P1, P5, P6). Tout est un ÉLÉMENT de la page
(`ElementEcranBlanc` d'`annotations.ts` : des données, jamais une image) : annuler, deux écrans, conservation, export,
zoom du repère comme les courbes. Code chargé avec la projection seulement (jamais dans le paquet principal).
- **Gabarits** (P2, `lib/projection/gabarits.ts` PUR + `components/projection/ObjetsPage.tsx`) : bouton « Gabarit ▾ » de
  la petite barre de l'écran blanc, après « fond ▾ » (`BoutonsGabaritColler`, menu `MenuGabarit`, `OutilsLocaux.menuGabarit`,
  fermé au clic ailleurs, replié dès qu'on écrit) : tableau de signes (facteurs, valeurs qui annulent, ligne du produit),
  de variations (intervalles, ligne de f′), arbre (2 ou 3 niveaux, 2 ou 3 branches — 3 × 3 refusé : 27 feuilles), Venn (2 ou
  3 ensembles), droite graduée (de, à, pas), tableau statistique (colonnes, lignes, « Total »), tableau de valeurs ; aperçu
  réel du gabarit, réglages retenus (`localStorage` `projection:gabarit-reglages`, try/catch). `Gabarit` = type, réglages,
  coin (px de la PAGE), échelle `k`, `cases` (texte tapé ; absent = texte par défaut). `disposer(g)` = traits SVG + cases
  (px à l'échelle 1). Posé sous la petite barre (le clavier trouve sa place dessous), sélectionné.
  **Interaction** (`CalqueObjets`, rendu SOUS le canvas des courbes, du fluo et du stylo : le stylo écrit par-dessus, un
  outil pris rend les objets inertes) : toucher = sélectionner (cadre pointillé bleu, 4 poignées de `--cible` = 44 px
  réels, proportions gardées), glisser = déplacer, petite barre (Déplacer, + colonne, + ligne, retirer — jamais sous la
  petite barre de l'écran blanc), toucher ailleurs / Échap = désélectionner ; sélection et clavier LOCAUX à la fenêtre.
  Toucher une case = petit clavier (`ClavierCase`, trois rangées de dix : chiffres, x, fraction, virgule, ±, ±∞, signes
  + − 0 ‖ ↗ ↘ qui REMPLACENT le contenu, ⌫, ← case, case →, OK) + champ libre jamais bloqué (seul
  `normaliserSigneMoins`, Entrée = OK, Tab = case suivante, Échap) ; placé sous / sur / à côté de l'objet, sinon dans le
  coin qui ne cache pas la case touchée, jamais sous la barre du bas. `saisieVersLatex` : signes, ±∞ (« -inf »), « non A » →
  Ā, expression lue par le parseur de la calculatrice (fractions, virgule), sinon texte (`\text{}`). Cases vides hachurées
  (jamais exportées), cases de probabilité en pointillé tant qu'elles sont vides ; rien n'est jamais calculé à la place de
  la classe. Droite graduée (décision du professeur) : PAS de hachures — gardé = bloc vert bleuté `#009E73` (opacité 0,34),
  exclu = vermillon `#D55E00` (0,3), sans bords, centrés sur la droite, de la hauteur des graduations, mots « gardé » /
  « exclu » au-dessus ; crochets comme le cours (« [ » tourné vers l'intérieur = compris) ; éditeur sous la droite
  sélectionnée (`EditeurDroite` : bornes tapées dont ±∞, crochets à toucher, jusqu'à 3 intervalles, réunion /
  intersection, « de … à …, pas … ») ; borne illisible : message, saisie gardée.
  **Annuler** : `MagasinAnnotations.noterModif(page, avant)` (une étape par saisie de case, glisser, agrandissement,
  « + colonne ») mêlée aux retraits (`n` = ordre des actions) ; × = `retirerEpingle` généralisé (annulable).
  **Retours du 02/12/2026 — tableau statistique tourné, tableau de variations avec f″.** **Tableau statistique** : la
  disposition d'avant (une COLONNE par valeur, les caractéristiques x_i, n_i… en lignes) s'appelle « Horizontal » ; la
  nouvelle, « Vertical » (une LIGNE par valeur, les caractéristiques en colonnes, « Total » en bas). `r.orientationStat`
  (`'horizontal' | 'vertical'`, absent = horizontal : une ancienne séance se relit à l'identique) ; réglage « Disposition »
  du menu (`gabarit-segments`, aperçu réel, retenu ; « Colonnes » → « Lignes (valeurs) », « Colonne / Ligne « Total » »
  suivent) et bouton « Tourner » de la petite barre (`tournerStat`, annulable, deux écrans). Les deux dispositions
  (`tableauLignes` / `tableauColonnes`) ont les MÊMES identifiants de cases (`l-<caractéristique>`, `c-<caractéristique>-j`,
  `t-<caractéristique>`) : tourner transpose ce qui est tapé sans rien recopier. Coin haut gauche gardé ; s'il ne tient
  plus dans la page, réduit et ramené dedans (`kVoulu` / `kAuto`, comme le cercle : le retourner lui rend sa taille si le
  professeur ne l'a pas changée). « + colonne » / « + ligne » gardent leur sens GÉOMÉTRIQUE : une valeur de plus (colonne
  en horizontal, ligne en vertical) ou la caractéristique suivante pas encore montrée (`prochaineLigneStat` : ligne en
  horizontal, colonne en vertical ; titre du bouton `aideAjoutStat` : « Ajouter « Effectif cumulé » ») — « + ligne » existe
  donc maintenant aussi pour le tableau statistique. **Tableau de variations** : ligne « f″(x) » facultative
  (`r.derivee2`, absent = sans : les dispositions d'avant restent identiques octet pour octet, empreinte dans
  `purs-gabarits.test.ts`), sous celle de f′ : cases `ld2`, `d2-j` (signe, hachuré), `d2z-j` (0 / ‖ sur la barre) et, dans
  la ligne de f, une case à mi-hauteur `fm-j` sous chaque valeur intérieure (point d'inflexion). Interrupteur « Ligne du
  signe de f″ (concavité) » du menu ; après la pose, « + ligne f″ » (petite barre) et × à droite de la ligne
  (`basculerDerivee2` ; retirer GARDE ce qui y était tapé, caché : la remettre le fait revenir ; Ctrl+Z défait les deux) ;
  le « + ligne » des variations s'appelle « + ligne f′ ». Présentation des manuels belges de 6e : lignes x, f′(x), f″(x),
  f(x), les FLÈCHES COURBÉES dans la ligne de f (croissante convexe / concave, décroissante convexe / concave), « P.I. » au
  point d'inflexion, et ∪ / ∩ dans la ligne de f″ (seuls ou après le signe : « + ∪ ») — pas de ligne « concavité » à part
  (la flèche courbée porte déjà sens de variation ET concavité). **Symboles** (`SYMBOLES_VARIATION`, `lireSymbole`,
  `cheminsSymbole` PURS ; `SymboleCase` de `ObjetsPage.tsx`) : dessinés en SVG 48 × 48 (trait 4,6–5, bouts ronds,
  `currentColor`, ≈ 70 px de haut dans une case de flèche à 1 280 × 720 ; pointe = triangle plein dans le sens de la fin de la
  courbe), JAMAIS en KaTeX (trop fin de loin) ; les quatre flèches se distinguent par leur FORME (finit raide ou à plat,
  monte ou descend), sans la couleur. Ajout du professeur (même jour) : quatre flèches EN S, qui changent de courbure en
  passant par un point d'inflexion (croissante, concave puis convexe / convexe puis concave ; décroissante, idem) —
  Bézier cubique, raide → à plat → raide ou à plat → raide → à plat, petit rond creux au point d'inflexion
  (`cheminsSymbole(...).inflexion`) ; `role="img"` + `aria-label` (« croissante et convexe »), attribut `data-symbole` (tests),
  `data-tex` de repli (`\cup`, `\nearrow_{\cup}`…). Même rendu à l'écran, dans l'aperçu du menu et à l'export (le SVG est
  rastérisé avec la page : PowerPoint et PDF). Petit clavier (`ClavierCase`, prop `variations`) : QUATRIÈME rangée pour le
  tableau de variations seulement (une rangée de plus : les dix symboles ; « P.I. » et un « OK » d'une case au bout de la
  troisième rangée, pour rester à QUATRE rangées) — ∪, ∩ et les huit flèches REMPLACENT le contenu (comme ↗ ↘, qui restent) et s'écrivent
  en clair dans le champ (« ↗ convexe », « ↘ convexe puis concave », « ∩ ») ; « P.I. » s'AJOUTE à ce qui est tapé (« 2 P.I. ») ; place du clavier
  calculée sur quatre rangées, jamais sous la petite barre de l'écran blanc tant que la hauteur le permet. Saisie libre (`saisieVersLatex` → `lireSymbole`, documenté) : « cvx » = ∪, « ccv » = ∩ (signe
  devant permis : « −ccv »), « /cvx », « /ccv », « \cvx », « \ccv » (ou « ↗ convexe »…) pour les flèches ; deux
  courbures différentes, dans l'ordre, pour une flèche en S (« /ccv cvx », « \cvx-ccv », « ↗∩∪ », « ↗ concave puis convexe ») ; les mots en toutes
  lettres (« convexe », « croissante convexe ») restent du TEXTE ; « P.I. » / « 2 (P.I.) » → \text{P.I.}. Rien n'est calculé à
  la place de la classe. Vérifications : `purs-gabarits.test.ts` (25 tests, dont transposition, + colonne / + ligne dans
  chaque orientation, réduction / taille rendue, dispositions avec / sans f″, empreinte des dispositions d'avant, symboles,
  flèches en S et sens des pointes) et `verif-gabarits-0212.mjs` (parcours complet à 1 280 × 720 dsf 2, rechargement, export PDF + PowerPoint
  rendus en PNG, 1 024 × 768, 870 × 400, sombre, deux écrans).
- **Nouveaux gabarits** (planche 1 de « projection 2 », validée le 29/11/2026 avec toutes ses propositions ; même magasin,
  annuler, deux écrans, conservation, export PowerPoint / PDF que les sept autres) : trois entrées À LA FIN du menu, sous un
  trait (`NOUVEAUX_GABARITS`), pastille « nouveau » jusqu'à la première pose (`estNouveau` / `marquerVu`, `localStorage`
  `projection:nouveautes-vues`, try/catch). Mécanismes ajoutés à `disposer` : case `inerte` (étiquette KaTeX, pas de
  `data-case` donc pas de clavier, hors de l'ordre « case → »), `latex` imposé (valeur calculée), `calcule` (gris italique +
  petit « calculé »), `teinte`, `poignees` (point à glisser, ≥ 44 px réels) ; `data-tex` sur chaque case (tests).
  **Boîte à moustaches** (`moustaches`, réglages `axeDe` / `axeA` / `axePas` / `series`) : cinq cases tapées par série
  (`a0…a4`, `b0…b4`) ; dessinée dès que les cinq sont lisibles et rangés (`lireCinq` : attente / « … n'est pas un
  nombre » / « en croissant » / « sort de l'axe »), rien n'est calculé ; série B verte, A bleue, médiane orange, lettre A / B
  à gauche (jamais la couleur seule) ; barre : « + série B », « Effacer les nombres », « Axe : de … à … » (`EditeurAxe`).
  **Tableau à double entrée** (`doubleEntree`, `lignesDE` / `colonnesDE` 2 à 6, « + ligne » / « + colonne », × par ligne (à
  droite) et par colonne (dessous) : `retirerLigneDE` / `retirerColonneDE` décalent les cases) : SEULE exception à « rien
  n'est calculé » (décision du professeur) — `totaux` « calculés » (défaut, `totauxDE`, seulement quand la ligne est
  complète), « vérifier » (la classe tape, coche verte si juste, rien si faux) ou « pas calculés » ; vue « probabilités »
  (`vueDE`) : n / N en fraction non simplifiée ou en décimal (`formatProba`), « N = … » sous le tableau ; en-têtes A, non A
  (A₁, A₂… au-delà de 2) renommables, bouton « Noms ».
  **Cercle trigonométrique** (`cercle`, `gradCercle`, `angle` TAPÉ, `unite`, `voir`) : panneau `EditeurCercle` à côté
  (angle libre, degrés ; « radians » seulement hors 4e — `chapter.levelSlug`), graduations, quatre cases cosinus / sinus /
  tangente (axe x = 1) / cotangente (axe y = 1) — Okabe-Ito ET traits distincts (`COULEURS_TRIGO`, `TIRETS_TRIGO` : plein,
  tirets, trait-point, points ronds) —, angle associé (M′ du premier quadrant), valeurs exactes (multiples de 30° / 45°,
  sinon ≈ ; « pas défini » pour tan 90°, cot 0°… : `valeursTrigo`). M se glisse (`angleAccroche` : graduations à 6° près,
  sinon au degré). Tangente / cotangente agrandissent le cadre (`cadreCercle`) : centre gardé, cercle réduit et gardé
  au-dessus de la barre du bas. Toucher la page vide fait « diapo suivante » : dans les tests, désélectionner par Échap.
  **Fonds** (menu « fond ▾ ») : « Repère » s'appelle « Repère (traceur) » ; « Papier pointé » (`pointe`, motif SVG) et
  « Repère vierge » (`repereVierge`, une unité par carreau, origine sur le nœud le plus proche du centre, sans traceur ni
  zoom) à la fin ; « Taille des carreaux » petits / moyens / grands (28 / 40 / 56 px, `PageBlanche.carreau`, pour la PAGE,
  `FONDS_CARREAUX`) ; le compas compte les carreaux de la page. ATTENTION : la lecture tolérante (`valider`
  d'`annotations.ts`) doit connaître chaque fond (`FONDS_CONNUS`), sinon il redevient « uni » au rechargement.
  Vérifications : `scripts/verif-projection/purs-gabarits.test.ts` (15 tests, dont les dispositions des sept gabarits
  d'avant inchangées) et `verif-gabarits-p1.mjs` (80 vérifications, dsf 3, rechargement, export, 4e sans radians) ; suites
  d'avant relancées : 83 + 18 + 95 + 98 (outils O), 0 échec.
- **Lot 1 des gabarits de « projection 3 »** (décision du professeur du 10/12/2026, feu vert le 11/12 ; lots suivants :
  histogramme, deux variables, dichotomie, composition, solutions sur le cercle, principe multiplicatif, cadres du cours,
  puis arbre plus grand, Venn avec probabilités, trois droites) : six types ajoutés À LA FIN de `TypeGabarit` /
  `NOMS_GABARITS` (`TYPES_GABARITS` garde les dix d'avant en tête), même magasin, annuler, deux écrans, conservation,
  export (rien à changer : `ObjetsExport` les dessine comme les autres, nom dans le texte de remplacement PowerPoint).
  **Menu** : seize gabarits → `GROUPES_MENU` (quatre groupes titrés : « Fonctions et algèbre », « Statistique et
  probabilités », « Géométrie et nombres », « Autres » — ce dernier accueillera les cadres du cours), deux colonnes par
  groupe (`.gabarit-groupe-items`), le trait des « nouveaux » est supprimé ; pastille « nouveau » (`NOUVEAUX_GABARITS`, les
  trois du 29/11 + les six) posée sur le coin du petit dessin ; fenêtre ≤ 900 px de large et vue du professeur : liste de
  340 px sans petits dessins (sinon la colonne des réglages était coupée en 768 × 1 024). **Lecture tolérante** :
  `typeConnu` — un gabarit d'un type inconnu est ignoré (`estObjet` d'`ObjetsPage.tsx`), `disposer` rend une disposition
  vide au lieu d'une erreur. **Nouveaux réglages** (`ReglagesGabarit`, tous lus par `reglagesComplets`, absents = défaut :
  une ancienne séance se relit à l'identique, empreinte `a8c45935` inchangée sur la liste FIGÉE des dix types d'avant).
  **Petit clavier** : rangée « maths » (`rangeeClavier` : triangle, Gauss, loi, tableau libre ; ° √ π i ² α β γ cos sin, qui
  S'AJOUTENT) — quatre rangées, place calculée comme pour les variations. **`saisieVersLatex`** (texte libre) : lettres
  grecques (« α », ou « alpha » seul), « ° » → ^{\circ}, « √13 » / « √(…) », « ² » « ³ », « · » « × », « z̄ » (macron) →
  \overline{z}, sin cos tan cot arg ln log exp droits ; une saisie avec une MAJUSCULE ne passe plus par le parseur (« E(X) »,
  « P(A) » étaient lus e·x, p·a).
  **Grille de Horner** (`horner`, `degreHorner` 1–6) : coefficients `c-j` (j = 0 le plus haut degré, pointillés), racine
  `r` à gauche, produits `p-j` (pas sous le premier), sommes `s-j` ; barre verticale après la racine, barre horizontale avant
  les sommes, coin du reste `s-n` (fond `#fff1e2`, cadre orangé 3,5) ; « + colonne » = un degré de plus. Rien n'est calculé.
  **Triangle annoté** (`triangle`, `formeTriangle` acutangle / obtusangle / rectangle — un schéma, jamais à l'échelle) :
  cases `A` `B` `C`, `a` `b` `c` (côté opposé), `alpha` `beta` `gamma` (défauts α β γ, case de l'angle plus loin du sommet
  quand l'angle est étroit), tout ramené dans le cadre. Rectangle en A : carré de l'angle droit ; `angleTriangle` B / C /
  aucun : étiquettes inertes « hypoténuse », « côté opposé à B̂ », « côté adjacent à B̂ » (le chapeau suit le nom tapé du
  sommet), du côté du nom du côté, glissées le long du côté ; côtés colorés comme leur étiquette (mots + couleur), arc de
  l'angle de référence orange. Barre : « Forme : … » et « Opposé / adjacent : angle … » (cases gardées : mêmes identifiants).
  **Tableau de la loi de X** (`loi` ; `colonnesLoi` 2–10, `esperanceLoi`, `varianceLoi`, `sommeLoi`, `controleLoi`,
  `orientationLoi`) : réutilise `tableauLignes` / `tableauColonnes` (MÊMES identifiants que le tableau statistique :
  `l-x`, `c-p-j`, `t-xp`…), en-tête « Σ » inerte à la place de « Total » ; « Tourner » (`tournerStat` accepte `loi`), « + colonne
  » / « + ligne » au sens géométrique (une valeur, ou xᵢ·P puis xᵢ²·P : `aideAjoutLoi`). SEULE exception de calcul, en option
  (bouton « Contrôle Σ P = 1 » ou case du menu, décochée d'office) : `controleLoi(g)` — somme des probabilités seulement si
  TOUTES sont lisibles (sinon rien), écrite en gris « calculé » dans `t-p` (inerte), coche verte si elle vaut 1, phrase sous le
  tableau (« vaut 0,9 : elle doit valoir 1 », ou « dès que toutes les probabilités sont tapées ») — rangée réservée, le tableau
  ne saute pas pendant la saisie. Les Σ xᵢ·P, Σ xᵢ²·P restent à remplir.
  **Plan de Gauss** (`gauss` ; `gaussMax` 2–10, `gaussModule`, `gaussArgument`, `gaussConjugue` ; `Gabarit.zRe` / `zIm`
  TEXTE) : axes Re / Im gradués, quadrillage léger ; le point z n'existe que si les deux coordonnées TAPÉES sont lisibles
  (`pointGauss` : null / « dehors » / point) — éditeur « Placer le point » (`EditeurGauss`, ouvert d'office tant qu'aucune
  coordonnée n'est tapée, bouton « Placer le point » de la barre, caché quand le clavier est ouvert, posé par `placePanneau` :
  à droite, à gauche, dessous, sinon là où il cache le moins de cases) ou poignée `Z` glissée (`placerGauss` : demi-carreau,
  dans les axes). Projections en pointillé, module = segment [Oz], argument = arc depuis l'axe réel, conjugué = rond creux vert
  + case `nzb` (défaut « z̄ »), nom du point `nz`. À côté : « z = a + bi », cases `a`, `b`, `mod`, `arg`, `trig` — JAMAIS
  calculées (placer n'est pas calculer). Posé à gauche, k ≈ 0,9, pour que l'éditeur tienne à droite.
  **Triangle de Pascal** (`pascal` ; `lignesPascal` 1–10, `numerosPascal`, `evidencePascal` −1…, `formePascal` triangle /
  tableau, `rempliesPascal` décochée) : une case `k<n>-<p>` par coefficient (cadre léger : visible à l'export), numéros
  « n = … » (et « p = … » en tableau) inertes ; ligne en évidence = fond orangé doux + cadre (bouton « Ligne en évidence : … »
  : aucune → 0 → … → aucune, `evidenceSuivante`) ; « + ligne ». Rien n'est rempli d'office (option « lignes 0 et 1 remplies de
  1 » seulement si cochée).
  **Tableau libre** (`libre` ; `lignesLibre` / `colonnesLibre` 1–12, `enteteLigneLibre` (oui), `enteteColonneLibre`) :
  cases `c<i>-<j>`, en-têtes sur fond `#f1f5f8` et trait épais, non hachurés ; barre : « En-tête en haut », « En-tête à
  gauche », « + colonne », « + ligne ». Pas de × par rang (Ctrl+Z).
  Vérifications : `purs-gabarits.test.ts` (38 tests : dispositions, identifiants, options, lecture tolérante, Σ P = 1
  lisible / illisible / juste / faux, point tapé / glissé, empreinte d'avant) ; `verif-gabarits-lot1.mjs` (128 vérifications :
  menu en groupes, chaque gabarit posé vide puis rempli au clavier, annuler, déplacer / agrandir, rechargement, export PDF
  (31 pages rendues) + PowerPoint relus, 1 024 × 768, 768 × 1 024, 844 × 390, sombre, deux écrans, 0 erreur console) ; suites
  d'avant relancées : `verif-gabarits-p1` 82, `verif-gabarits-0212` 111, `verif-ecran-blanc` 83, 0 échec.
- **Lot 2 des gabarits de « projection 3 »** (11/12/2026 ; lot 3 fait le même jour : arbre plus grand, Venn avec probabilités,
  trois droites) : sept types ajoutés À LA FIN de `TypeGabarit` / `NOMS_GABARITS` (après les six du lot 1), mêmes mécanismes (magasin,
  annuler, deux écrans, conservation, export inchangé, pastille « nouveau » : `NOUVEAUX_GABARITS` = seize types). Nouveaux
  réglages tous lus par `reglagesComplets` (absents = défaut, abîmés = bornés) ; empreinte `a8c45935` des dix types d'avant
  INCHANGÉE (`purs-gabarits.test.ts`). **Menu** : vingt-trois gabarits, mêmes quatre groupes (`GROUPES_MENU` : composition et
  dichotomie dans « Fonctions et algèbre », histogramme, deux variables et principe multiplicatif dans « Statistique et
  probabilités », solutions sur le cercle dans « Géométrie et nombres », cadre du cours dans « Autres ») ; TROIS colonnes par
  groupe quand la fenêtre a ≥ 1 100 px de large et > 560 px de haut (liste de 612 px : neuf rangées, comme au lot 1, tout
  visible sans défiler à 1 280 × 720) ; deux colonnes ailleurs (tablette, téléphone, vue du professeur : règles du lot 1).
  `CaseGabarit.gauche` (texte aligné à gauche, classe `.gauche` ; absent = centré). Rangée « maths » du petit clavier aussi
  pour deux variables, composition, solutions, cadre (cadre : petit clavier remplacé le 13/12/2026 par son éditeur de texte). **`saisieVersLatex`** (texte libre seulement) : élision (« l’hypoténuse »,
  « d'un » → `\text{l’}`) et ordinal (« 2e », « 1er ») en texte ; « f'(x) » (prime) inchangé.
  **Histogramme / bâtons** (`histogramme` ; `modeHisto` histogramme (défaut) / bâtons, `colonnesHisto` 2–10, `maxHisto` /
  `pasHisto` (axe vertical de 0 à …, ≤ 40 graduations), `cumulHisto` décochée) : notations du chapitre de statistique de 4e
  (xᵢ, nᵢ, classes [a ; b[) ; axes nommés (`ay` « nᵢ », `ax` « xᵢ »), graduations et quadrillage léger ; tableau sous le
  graphique ALIGNÉ sur les barres — histogramme : bornes des classes `b-0…b-n` sous l'axe, ligne « Effectif nᵢ » (`n-j`) ;
  bâtons : lignes « Valeur xᵢ » (`v-j`) et « Effectif nᵢ » (mêmes `n-j` : changer de forme garde les effectifs). Les barres
  (collées, bleu translucide) ou bâtons (12 px, séparés) se DESSINENT depuis les effectifs TAPÉS (`lireHisto` : vide = rien,
  illisible / négatif / au-dessus de l'axe = pas de barre et message clair sous le tableau, saisie gardée) — dessiner n'est pas
  calculer. SEULE exception (option « Polygone cumulé », histogramme seulement, décochée d'office) : `cumulsHisto` — ligne
  « Effectif cumulé » CALCULÉE (gris « calculé », inerte) et polygone orange aux bornes supérieures (départ 0 sur la première
  borne), seulement quand TOUS les effectifs sont lisibles ; cumuls au-dessus de l'axe : message « agrandissez-le », pas de
  polygone. Barre : « Forme : … », « Polygone cumulé », « Axe : jusqu'à … » (`EditeurAxeHisto`, haut et pas), « + colonne ».
  **Tableau à deux variables** (`deuxVariables` ; `points2V` 2–12, `xy2V`, `x22V` (oui), `y22V`, `somme2V`, `orientation2V`
  VERTICAL d'office — une ligne par point, colonnes xᵢ, yᵢ, xᵢ·yᵢ, xᵢ²) : `tableauColonnes` / `tableauLignes` (identifiants du
  tableau statistique : `l-x`, `c-y-2`, `t-x2`…), en-tête « Σ » inerte ; « Tourner » (`tournerStat`), « + colonne » / « + ligne »
  au sens géométrique (`aideAjout2V` : un point, ou xᵢyᵢ → xᵢ² → yᵢ²). Rien n'est calculé.
  **Tableau de dichotomie** (`dichotomie` ; `etapesDicho` 1–12, `fonctionDicho` (oui), `longueurDicho`) : ligne « f(x) = [fx] sur
  [i0] » (option), colonnes a, b, m, f(m), signe de f(m), nouvel intervalle (+ b − a) — en-têtes `h-<col>` renommables, cases
  `<col>-<i>` hachurées, numéro d'étape inerte ; « + ligne », « Ligne f(x) », « Colonne b − a ». Rien n'est calculé.
  **Chaîne de composition** (`composition` ; `ordreCompo` f∘g / g∘f, `troisCompo`, `domainesCompo` (oui)) : comme l'illustration
  du cours (x → g → g(x) → f → f(g(x))) — entrée `e-0` (« x » ou un nombre), machines (boîtes, la dernière orange, nom `nom-k`
  renommable), flèches, résultats `e-k` (vides, nom symbolique au-dessus qui SUIT les noms tapés : « v(u(x)) »), sous chaque machine
  « g(x) = » `expr-k` et « dom g = » `dom-k`, accolade pointillée puis « (f∘g)(x) = » `compo` et « dom (f∘g) = » `domc`. Cases par
  POSITION (ordre où les machines agissent, `nomsMachines`) : changer l'ordre garde ce qui est tapé. Rien n'est calculé.
  **Solutions sur le cercle** (`solutions` ; `equationCercle` sin / cos / tan ; `angle` / `unite` comme le cercle) : EXTENSION du
  cercle trigonométrique (même `cercle()` sans lignes trigonométriques : axes, graduations, M = α tapé ou glissé — même poignée
  `M`, `angleAccroche` —, arc orange) + second point placé et relié (`angleSolution` : π − α, même hauteur, trait horizontal ;
  −α, même abscisse, trait vertical ; α + π, diamétralement opposé, droite jusqu'à l'axe des tangentes), rayons bleu / vert,
  étiquettes « α » et « π − α » (« 180° − α » en degrés), case `va` de la valeur a sur l'axe (jamais sur le nom α), et à droite
  « sin x = sin α ⇔ x = [x1] + k·360° ou x = [x2] + k·360°, k ∈ ℤ » (« + 2kπ » en radians ; tangente : une famille « + kπ »).
  Placer n'est pas calculer : les solutions restent à écrire. Panneau `EditeurCercle` (prop `solutions` : équation, angle α,
  unité, graduations ; « radians » seulement hors 4e). Le type `cercle` n'est pas touché : une ancienne séance se relit à
  l'identique (empreinte).
  **Principe multiplicatif** (`multiplicatif` ; `casesMulti` 2–8, `libellesMulti`) : « _ × _ × _ » (cases `s-j` soulignées,
  hachurées), libellé de chaque étape au-dessus (`e-j`, option), « nombre de choix » `n-j` sous chaque case (× entre eux), « = »
  et produit `p` (cadre orangé) ; « + colonne ». Rien n'est calculé.
  **Cadre du cours** (`cadre` ; `sorteCadre`, `lignesCadre` 1–10, `titreCadre` (oui)) : `SORTES_CADRE` aux couleurs des encadrés
  (jetons CLAIRS d'`index.css`, fonds éclaircis) — Définition vert (`--good`), Propriété violet (`--plan`), Méthode orange
  (`--accent`), Attention rouge (`--bad`, comme sur la page du cours, « ⚠ »), Exemple bleu (`--sky`) ; mot écrit en gras (jamais
  la couleur seule), case du titre `titre`, lignes `t-i` alignées à gauche (`gauche`) ; barre : « Cadre : … » (sorte suivante,
  texte gardé), « Titre », « + ligne ».
  Vérifications : `purs-gabarits.test.ts` (50 tests : + dispositions, identifiants, options, barres depuis les cases (lisible /
  illisible / négatif / au-dessus), cumuls, deux variables tournées, composition (ordre, noms), second point du cercle (sin / cos /
  tan, a jamais sur α), lecture tolérante, élision ; empreinte d'avant) et `verif-gabarits-lot2.mjs` (136 vérifications, dsf 2 :
  menu en trois colonnes, chaque gabarit posé vide puis rempli au clavier, annuler, déplacer / réduire, point α glissé,
  rechargement, export PDF + PowerPoint relus, 1 024 × 768, 768 × 1 024, 844 × 390, sombre, deux écrans, 0 erreur console) ;
  suites d'avant relancées SEULES (comptes du menu passés à 23, trois colonnes, seize pastilles) : `verif-gabarits-lot1` 128,
  `verif-gabarits-p1` 82 (`nouvellePage` bouge d'abord la souris : sur une machine chargée, une capture dépassait 3 s et les
  barres se masquaient — échec reproduit aussi sur le build du lot 1), `verif-gabarits-0212` 111, `verif-ecran-blanc` 83, 0 échec.
- **Lot 3 des gabarits de « projection 3 »** (11/12/2026 ; propositions 14, 15, 16 du professeur) : AMÉLIORATIONS de trois
  gabarits existants (aucun type ajouté, pas de pastille « nouveau » : `NOUVEAUX_GABARITS` inchangé, seize). Mêmes mécanismes
  (magasin, annuler, deux écrans, conservation, export inchangé). Réglages ajoutés à `ReglagesGabarit` (lus par
  `reglagesComplets`, absents = le gabarit d'avant) : `produitArbre` (oui), `vueVenn` / `formatVenn` (effectifs, fraction),
  `droitesNb` (1), `resultatDroite` (« aucun ») ; champs ajoutés à `Gabarit` : `replies` (arbre), `autresDroites`, `resultat`
  (droite), tous relus avec tolérance (`repliesDe`, `intervallesValides` : donnée abîmée ignorée). **Une ancienne séance se
  relit à l'identique** : arbre 2 × 2 / 2 × 3 / 3 × 2 sans repli (`arbreAncien` → `arbrePetit`, le code d'avant), Venn en
  effectifs, droite seule sans dernière droite (`droite`, traits extraits dans `traitsDroite` sans rien changer) — empreinte
  `dc489e7a` (relevée sur ada689e : 3 arbres, 2 Venn, 16 droites avec cases tapées) ET empreinte `a8c45935` inchangées.
  **Arbre plus grand** (`arbreGrand`) : `niveaux` 2–4, `branches` 2–3, 3 × 3 = 27 chemins permis, 4 niveaux toujours à 2 branches
  (16 chemins ; 4 × 3 = 81 refusé, menu compris). Mêmes identifiants (`n<niveau>-<rang>`, `p…`, `f…`) : changer un réglage garde
  ce qui est tapé dans les cases qui existent encore. Lisible de loin : la hauteur (660 à l'échelle 1, posé en 560 px de haut)
  est partagée entre les chemins VISIBLES, cases et texte suivent la place de chaque nœud ; au-delà de 9 chemins visibles la
  probabilité de la branche se met juste AVANT le nœud, sur la branche (jamais deux cases l'une sur l'autre), sinon au milieu
  comme avant. **Branches repliables** : « − » / « + » (`.objet-replier`, `data-noeud`, ≥ 44 px, boutons de la sélection) à
  droite de chaque nœud intérieur (`noeudsRepliables`, arbres de 3 niveaux et plus) → `basculerRepli` (annulable, partagé au
  tableau, exporté) ; nœud replié = trois points après lui, ce qui était tapé dans ses branches reste (caché) ; l'arbre regrandit
  (27 chemins dépliés : texte ≈ 12 px à l'écran ; deux nœuds du premier niveau repliés : ≈ 20 px). Petite barre : « Produits »
  (case « produit » au bout de chaque chemin, vide, JAMAIS calculée ; décochée = colonne retirée), « Tout déplier ». Notations du
  cours (P(B|A), P_A(B), P(A ∩ B)) tapées telles quelles ; rangée « probabilités » du petit clavier (arbre et Venn : P( ) | ∩ ∪
  × = Ω non %).
  **Venn avec probabilités** (`vennProbabilites`, faite comme la vue « probabilités » du tableau à double entrée — même exception
  de calcul) : réglage « Zones : Effectifs / Probabilités » (menu, petite barre) et « Écriture : fraction / décimal » ; zones
  vides d'office ; n / N (fraction non simplifiée `latexProba`, ou décimal) seulement quand l'effectif de CHAQUE zone est tapé
  (`effectifsVenn` : N = somme des zones, hors-ensembles compris), sinon zones vides et « Tapez d'abord l'effectif de chaque
  zone. » ; phrase « Chaque zone divisée par l'effectif total N = … » sous le diagramme (+ 60 px). Zones inertes dans cette vue
  (on tape les effectifs dans l'autre) ; mêmes places et identifiants : rien ne saute.
  **Droites superposées** (`droites`, dès que `droitesNb` ≥ 2 ou `resultatDroite` ≠ « aucun » : `droitesSuperposees`) : 1 à 3
  droites sur la MÊME graduation (`rangsDroites`), case du nom de la condition à gauche (`cond-i`, vide, hachurée ; rangée
  « conditions » du petit clavier : < > ≤ ≥ = ≠ et ou ∩ ∪ ; `saisieVersLatex` lit aussi <=, >=, !=), blocs gardé / exclu et
  crochets de la droite d'avant (`traitsDroite`), JAMAIS de pointillés verticaux aux bornes (retirés le 11/12/2026 à la demande
  du professeur : ils souffleraient la réponse) ; droite 1 =
  `intervalles` / `combinaison` d'avant, droites 2–3 = `autresDroites` (réunion, 2 intervalles au plus, intervalle proposé
  `DEFAUTS_DROITES`). Dernière droite « ∩ » ou « ∪ » (étiquette inerte `etq-op`) VIDE d'office : la classe la remplit (intervalles
  tapés dans son éditeur, ou au stylo) — rien n'est calculé ; la cacher puis la remettre garde ce qui y était tapé
  (`changerResultatDroite`). Édition : « ✎ » au bout de chaque droite (`.objet-crayon`, `data-droite`) ouvre l'éditeur de CETTE
  droite, une ligne posée juste dessous (bornes, crochets, « + intervalle », « Retirer la droite i » — `retirerDroite` : les
  suivantes remontent, noms compris —, « OK ») ; petite barre : « + droite » (`ajouterDroite`), « Dernière droite : aucune / ∩ /
  ∪ », graduation ; posées à y ≥ 140 (la petite barre tient au-dessus, le nom de la première condition reste à toucher). La
  droite seule garde son éditeur d'avant, avec « + droite » et « + droite ∩ / ∪ » en plus. Menu : « Droites » 1–3, « Dernière
  droite ». La règle CSS qui cachait toute case de la droite est retirée (la droite d'avant n'en a pas). Vue du professeur (scène
  réduite) : si la petite barre tombe dans l'objet, elle est décalée après la colonne des noms (`barreX`).
  Vérifications : `purs-gabarits.test.ts` (57 tests : + empreinte d'avant `dc489e7a` (aussi sans les nouveaux réglages),
  réglages absents / abîmés, 3 × 3 et 4 niveaux (cases, identifiants, aucun recouvrement, lisibilité, dans la page), produit en
  option, replis (cases gardées, arbre qui regrandit, lecture tolérante), Venn n / N (vide tant qu'une zone manque, fraction /
  décimal, trois ensembles), droites (graduations alignées, dernière droite vide puis remplie, aucun pointillé aux bornes, ajouter / retirer,
  données abîmées, ≤ ≥ ≠)) et `verif-gabarits-lot3.mjs` (136 vérifications, dsf 2 : menu, réglages d'avant identiques (arbre
  3 × 2 876 × 660, Venn 560 × 390, droite 1 140 × 170 sans case), chaque amélioration posée et remplie au clavier, replier /
  déplier / « Tout déplier » / « Produits », Ctrl+Z, déplacer / réduire, « ✎ » et éditeur d'une droite, rechargement, export PDF
  + PowerPoint relus, 1 024 × 768, 768 × 1 024, 844 × 390, sombre, deux écrans, 0 erreur console) ; suites d'avant relancées
  SEULES : `verif-gabarits-lot2` 136, `verif-gabarits-lot1` 128, `verif-gabarits-p1` 82, `verif-gabarits-0212` 111,
  `verif-ecran-blanc` 83, 0 échec.
- **Cadre du cours comme une zone de texte + page « Symboles »** (retour du professeur du 13/12/2026 : « dans le cadre du
  cours, on devrait pouvoir écrire du texte et des formules, pas le clavier des tableaux de signes » ; « pourquoi pas tan et les
  autres ? le = ou le E à l'envers barré »). **Cadre** : une case du cadre (`titre`, `t-i`) s'ouvre dans `EditeurCadre`
  (`components/projection/EditeurCadre.tsx`, à la place de `ClavierCase` pour ce seul gabarit) — champ `type="text"` sans
  `inputMode`, jamais filtré (même pas `normaliserSigneMoins`, comme l'outil « Texte ») ; MÊME règle de rendu que le texte posé
  (`renduTexte` / `ContenuTexte` de `Posees.tsx`, aucun second moteur) : phrase avec `$…$` (formule) et `**…**` (gras), ou
  bascule **Formule** (toute la ligne en maths, `formuleEnLatex`) ; aperçu en direct dans l'éditeur ET dans la case ; boutons
  `$…$` et **G** (entourent la sélection, curseur au milieu sinon), « ← ligne » / « ligne → » (Tab / Maj+Tab), « OK ⏎ » (Entrée),
  Échap = fermer (écouteur du calque) ; « + ligne » de la petite barre inchangé. Hauteur d'un clavier de quatre rangées (place
  calculée comme avant), largeur du petit clavier. **Au doigt** : `focusClavier` est VRAI pour le cadre (le clavier de la
  tablette s'ouvre) ; les autres gabarits gardent leur règle (pas de focus au toucher). **Compatibilité** (règle retenue) :
  champ `Gabarit.rendus?: Record<id, 'phrase' | 'formule'>`, posé pour une case à sa PREMIÈRE modification avec l'éditeur
  (frappe, symbole, `$…$`, G, bascule Formule) ; `renduCaseCadre(g, id)` (lecture tolérante : autre type, valeur abîmée = null)
  → null = rendu d'avant (`saisieVersLatex`, `MathInline`) À L'IDENTIQUE : un cadre d'avant (annotations du navigateur, du
  compte, cours publiés, exports) s'affiche exactement comme avant ; ouvrir une ancienne ligne, passer à la suivante ou fermer
  n'écrit rien (l'éditeur dit « Ligne écrite avant : elle garde son rendu tant que vous ne la modifiez pas », aperçu = rendu
  d'avant) ; Ctrl+Z rend la ligne ET son rendu. Dessin : `DessinGabarit` (écran, aperçu du menu, `ObjetsExport` → PDF /
  PowerPoint, « Revoir le cours ») rend `ContenuTexte` quand `rendu` existe (classes `texte-phrase` / `texte-formule`,
  `data-rendu`, `data-tex` = LaTeX de la formule entière) — même rendu partout. `ContenuTexte` enveloppe la phrase dans un
  `span.contenu-phrase` (dans un parent flex, les espaces entre les morceaux disparaissaient — défaut aussi corrigé dans
  l'aperçu de l'outil « Texte »). **Page « Symboles »** (`lib/projection/symboles.ts` PUR : `FAMILLES_SYMBOLES`,
  `insererSymbole` ; `components/projection/PageSymboles.tsx` : UN composant pour les trois usages) : six familles —
  Fonctions (sin cos tan cot arcsin arccos arctan ln log exp e lim |x| √ ∛ puissance indice ′ ∘ ∫), Relations (= ≠ < > ≤ ≥ ≈ ≡),
  Ensembles (∈ ∉ ⊂ ⊄ ∪ ∩ ∖ ∅ ℕ ℤ ℚ ℝ ℂ ℝ₀ [ ] ; { }), Logique (⇒ ⇐ ⇔ ∀ ∃ ∄ ∃! ¬ ∧ ∨ et ou), Grec (α β γ δ ε θ λ μ π ρ σ τ φ
  ω Δ Π Σ Ω), Divers (∞ ± × · ÷ ° % ( ) → ↦ ⊥ ∥ ∠ ! …) ; vingt au plus par famille (onglets = première rangée, `aria-pressed`,
  libellés courts « f(x) », « = ≠ », « ∈ ℝ », « ⇒ ∀ », « α β », « ∞ ± » + nom complet ; chaque touche a un nom français :
  « tangente », « il n’existe pas », « ensemble des réels »…) ; famille reprise le temps de la séance ; touches sans focus
  (`pointerdown` empêché : le curseur reste dans le champ). **Petits claviers** (`ClavierCase`, tous les gabarits sauf le
  cadre) : bouton « αβ… » dans la ligne du champ (entre le champ et la poignée : la grille ne change pas, les 27 / 37 touches
  d'avant restent) → la grille devient la page (rangée 1 : six familles + ⌫, ← case, case →, OK ; puis les symboles), MÊME
  taille de clavier (3 ou 4 rangées) ; le bouton devient « 123 » (retour aux touches habituelles). La rangée « maths » n'a pas
  gagné « tan » (pleine : dix touches) — tan est dans la page. Dans une case, la touche écrit son TEXTE (« ∈ », « tan »,
  « ℝ₀ »…) que `saisieVersLatex` lit : `SYMBOLES_TEXTE` (∈ → `\in`, ℝ → `\mathbb{R}`, ∄ → `\nexists`, ⇒ → `\Rightarrow`…),
  ₀…₉ → indice, ∛ → `\sqrt[3]{}`, ′ → prime, √ / ∛ seuls → signe seul ; mots droits tapés au clavier : sin cos tan cot arg ln
  log exp + arcsin arccos arctan lim (« arcsin x » ne passe plus par le parseur de la calculatrice, qui l'écrivait sin⁻¹ ; c'est
  le seul rendu d'avant qui change, voulu). Saisies sans ces symboles : LaTeX inchangé (59 relevées sur d65f997,
  `purs-symboles.test.ts`). « ‰ » écarté (KaTeX ne l'a pas : avertissement). **Éditeur du cadre** : « αβ… » remplace
  l'aperçu par la page (même taille d'éditeur). **Outil « Texte »** (`EditeurTexte`) : « αβ… » après « Formule », page sous la
  deuxième ligne de l'éditeur (locale à la fenêtre, deux écrans : la classe ne voit que le texte posé). **Règle d'insertion**
  (cadre et Texte, `insererSymbole`) : « Formule » (sans `$`) → LaTeX tel quel ; phrase → curseur dans une formule (nombre impair
  de `$` non échappés avant lui) : tel quel ; juste après une formule (`…$x$|`) : le symbole la rejoint (« $x \in \mathbb{R}$ »
  en deux touches) ; sinon `$…$` neuf, curseur après (modèles `\sqrt{}`, `^{}`, `_{}`, `||` : curseur dedans) ; une commande
  en lettres est suivie d'une espace. La sélection est remplacée ; rien d'autre n'est retiré. Vérifications :
  `scripts/verif-projection/purs-symboles.test.ts` (10 tests : 59 saisies d'avant inchangées, chaque symbole rendu par KaTeX
  en mode strict — touche, LaTeX inséré, case seule et entre deux valeurs —, rendus ℝ ∄ ⇒ tan arcsin = ℝ₀ ∛ ∘ ≈ ∃! ′ ∖ →,
  sens d'avant de ∞ / ‖ / ∪, insertion case / formule / phrase, règle de compatibilité) et `verif-cadre-symboles.mjs`
  (106 vérifications, dsf 2 : ancien cadre injecté (lignes d'avant sans « rendus ») rendu au LaTeX relevé sur d65f997, ouvert /
  Tab / Échap sans rien écrire, seule la ligne modifiée change, Ctrl+Z ; nouveau cadre au clavier — phrase avec
  `$\frac{1}{x}$` et `**gras**`, ligne en « Formule », aperçu, Tab / Maj+Tab / « ligne → », page Symboles (∈ ℝ₀ réunis dans
  une formule, ∄), « G », Entrée, Échap puis Échap, rechargement ; tableau de signes : page Symboles (même taille de clavier,
  ∄ / tan / ℝ / = insérés et rendus, « 123 », « tan » tapé) ; outil « Texte » (Formule, phrase, insertion au curseur, sélection
  remplacée, Échap, posé) ; au DOIGT (hasTouch) 1 024 × 600 clair et sombre : le champ du cadre reçoit le focus et accepte du
  texte, le petit clavier des signes ne le prend toujours pas ; 1 280 × 720 sombre ; deux écrans (page Symboles et éditeurs
  chez le professeur seulement, texte et ligne du cadre reçus au tableau) ; cibles ≥ 44 px, aucun défilement horizontal,
  0 erreur console). Suites relancées : `verif-gabarits-lot2` 136 (adaptée : le cadre s'écrit dans l'éditeur, une ligne en
  « Formule » sert de témoin au rechargement), `verif-gabarits-lot1` 128 (une fois 74 sur la machine chargée, échec connu,
  128 relancée seule), `verif-gabarits-lot3` 136, `verif-gabarits-p1` 82, `verif-gabarits-0212` 111, `verif-ecran-blanc` 83,
  `verif-deux-ecrans` 18, `verif-tailles` 95, `verif-galeries` 225, `verif-guide` 1 272, tous les `purs-*.test.ts` ;
  `verif-outils-p5` 45 / 49 : ses 4 échecs (rang du bouton « Texte » dans la barre, formes de la palette) viennent de la barre
  et de la palette réorganisées depuis le 30/11, pas de ce chantier (toutes ses vérifications du texte passent). Capture du
  guide `ga-ins-texte` refaite (bouton « αβ… »)).
- **Traceur enrichi** (P3, `lib/projection/traceurEnrichi.ts` PUR + `TraceurEnrichi.tsx`) : onglets Courbes / Points /
  Tangente / Aire du panneau (`OutilsLocaux.ongletTraceur`, panneau remonté à chaque onglet : sa disposition compacte est
  remesurée) ; jamais imposés, pour toutes les années. **Paramètres** : `analyser(…, { parametres: true })` — toute lettre
  isolée autre que x devient `{ t: 'param' }` (« e », « π » restent des nombres) ; `Courbe.params` (valeur 1, de −5 à 5, pas
  0,5 ; bornes et pas en touchant la valeur), curseurs `range`, ▶ / ⏸ : `Courbe.animation = { nom, debut }`, valeur
  calculée dans CHAQUE fenêtre (`valeurAnimee`, aller-retour en 6 s, départ à la valeur actuelle) — rien n'est diffusé
  image par image, le tableau et le professeur animent ensemble ; `useBoucleAnimation` repeint les courbes à chaque image et
  les étiquettes 10 fois par seconde. « Laisser une trace » : famille en gris clair (`traces`, passages de l'animation gardés
  à l'arrêt). Étiquette « a = 1,5 : f(x) = 1,5(x − 2)² − 1 » (`latexSubstitue` : 1(…) → (…), + −1 → − 1, valeurs arrondies
  au pas). **Tangente** (`Tangente` : courbe, x, triangle) : case à cocher, « en x = » (calculatrice), toucher une courbe
  (onglet ouvert : tracé invisible épais) ou glisser le point (pas de 1/10 de graduation) ; dérivée numérique (Richardson),
  angle / tangente verticale / hors domaine dits en clair ; équation exacte (`reconnaitre` : entier, décimal court,
  fraction ≤ 60, multiple de π, racine) sinon « ≈ » 0,01 ; triangle « +1 / +m » (pas de 1, 10, 0,1… ≥ 40 px). **Aire**
  (`Aire` : courbe, a, b, intégrale) : Simpson 4 000 pas, orange translucide `#e0913f` (0,38) SOUS les courbes et le stylo,
  bornes en pointillé, poignées a / b sur l'axe (accrochées à la demi-graduation à 10 px), valeur exacte + approchée, partie
  sous l'axe dite en clair (« Intégrale » au lieu d'« Aire »), « Écrire l'intégrale » (décoché) ajoute ∫. **Points**
  (`PointRepere`, `Liaison` vecteur / segment / droite entre points NOMMÉS) : « D(−1,5 ; 2,5 » (parenthèse fermée d'office,
  « ; » entre les coordonnées — « (1,5) » ambigu : message), « vecteur AB », « segment BC », « droite AC », « [BC] », « (AC) » ;
  point déplacé au doigt, accroché aux nœuds de la grille ; vecteur = VRAIE pointe (triangle plein qui s'arrête au bord de
  B) + composantes en pointillé. Dessin : `peindreCourbes(…, elements)` (aires et famille avant les courbes, tangentes,
  liaisons, points après) ; étiquettes KaTeX `EtiquettesTraceur` ; poignées `PoigneesTraceur` (SVG transparent au-dessus du
  déplacement de la vue, sous le stylo).
  **Traceur « comme une application Windows » (maquette B retenue le 11/12/2026, RÈGLE ACTUELLE — remplace le panneau réduit
  « curseurs seuls » dans un coin décrit plus bas, que le professeur prenait pour un élément du graphique)** (`FenetreTraceur.tsx`).
  Le panneau du traceur 2D ET 3D est dans une FENÊTRE (`FenetreTraceur`, montée par `OutilsBlanc` autour de `PaletteTraceur` /
  `PaletteEspace`, porte l'`id` du panneau) : barre de titre foncée `#1b2733` (pastille « f(x) » / « 3D », « Traceur de fonctions » /
  « Traceur 3D », « — » orange = réduire, « × » = fermer ; 44 px, compacte sous 560 px de haut). Plus de case « Réduire » dans la
  grille des onglets (2D : neuf onglets, trois rangées de trois ; compacte : deux colonnes, le 9e seul prend les deux) ni sous les
  onglets 3D. « — » → `OutilsLocaux.traceurReduit` (LOCAL comme avant, jamais dans l'élément) : la fenêtre reste MONTÉE, cachée
  (`.reduite` : `visibility: hidden`, `inert`, sortie du flux à sa taille d'avant via `--fenetre-l/h/y`) → même onglet, même saisie,
  même défilement à la réouverture ; elle rétrécit et glisse vers son bouton (Web Animations, 200 ms ; rien si
  `prefers-reduced-motion`). Le bouton (`BoutonTacheTraceur`, « Traceur réduit : rouvrir » / « Traceur 3D réduit : rouvrir »,
  `aria-expanded="false"`, trait orange `#b65c1f` en `::after`) est DANS la barre du bas (`BarreOutils` prop `tache`, après
  `outilsO`) ; vue du professeur en deux écrans (pas de barre du bas) : au bout de sa barre « Au tableau » (`.prof-stylo`). Clavier :
  « — » donne le focus au bouton, le bouton le rend à « — » ; barre du bas masquée mais focus dedans : elle reste (`:focus-within`).
  Le f(x) / 3D de la petite barre rouvre aussi une fenêtre réduite (`ouvrirTraceur` ; `aria-expanded` = ouverte et non réduite) :
  jamais deux traceurs ; choisir le fond repère / espace ouvre la fenêtre non réduite. **Bande des curseurs** (`BandeTraceur` ;
  2D `BandeCurseurs` dans `TraceurEnrichi.tsx`, 3D `BandeEspace` dans `Traceur3D.tsx` = objets + œil, ombre/patron, plan de
  section, paramètres, k, points) : collée au-dessus de la barre du bas (`bottom: 56px` via `:has(> .projection-barre)`), toute la
  largeur, fond `#eef1f4`, filet foncé, étiquette « Curseurs » / « Objets et curseurs », groupée par courbe (nom dans sa couleur,
  filet entre deux), plusieurs rangées si besoin (max 45 %, défile), descend avec la barre quand elle se masque
  (`translateY(56px)`) ; sans rien à montrer : pas de bande, le bouton seul. Son « × » la masque seulement
  (`OutilsLocaux.bandeMasquee`, remis à faux à chaque réduction) : le bouton reste et rouvre la fenêtre. Sa hauteur est publiée sur
  le conteneur (`--bande-traceur`) : pastille du dessin, colonne, nuancier, palettes de la barre, vues 3D, barre du solide de
  révolution, pastille des points passent au-dessus ; les boîtes « a = … : f(x) = … » aussi, À L'ÉCRAN seulement
  (`EtiquettesTraceur` `basLibre` ← `useHautBande` dans `Tableau.tsx` ; l'export garde la place d'avant). Le solide de révolution
  s'arrête au-dessus de la bande. « Changer de coin » et `coinCurseurs` n'existent plus (`meilleurCoin` reste dans la lib, testé).
  Code qui cherchait le conteneur par `panneau.parentElement.offsetParent` : `conteneurScene(el)`. Vérification :
  `scripts/verif-projection/verif-reduire-barre.mjs` (2D, 3D, tailles, sombre, mouvement réduit, deux écrans).
  **(Historique) Retours du 02/12/2026 — curseurs sans le grand panneau, courbe modifiée** (capture du professeur : le panneau prenait
  presque la moitié de l'écran ; il fallait supprimer une courbe pour en changer l'expression). **Panneau réduit** : bouton
  « Réduire » = 8e case de la grille des onglets (`.traceur-reduire`, HORS de la liste des onglets : `.traceur-onglets-liste`
  en `display: contents`) → `OutilsLocaux.traceurReduit` (LOCAL, état de la fenêtre seulement, jamais dans l'élément ; f(x)
  rouvre la forme retenue). `CurseursSeuls` (`TraceurEnrichi.tsx`) remplace le panneau : petite barre posée À PART (hôte
  `.projection-blanc-outils.traceur-reduit-hote` : mêmes exclusions que la petite barre pour le zoom à deux doigts, la
  désélection et l'enregistrement, mais jamais masquée après 3 s), « Rouvrir le panneau » (focus rendu à « Réduire »),
  « Changer de coin » (`OutilsLocaux.coinCurseurs`), × (masquer ; f(x) les rouvre) ; par courbe à paramètres, son nom dans sa
  couleur et une ligne par lettre (`LigneParametre`, partagée avec le panneau : ▶ / ⏸, curseur 44 px, valeur à toucher pour
  les bornes — pas pour `t` d'une paramétrée, ses bornes restent dans son bloc) ; sans paramètre, un seul bouton « Rouvrir le
  panneau ». Coin choisi d'office (`meilleurCoin`, PUR) : en haut à droite, en bas à droite ou en haut à gauche (jamais en bas
  à gauche : la pastille du dessin ; pas en haut à gauche sous un menu ou la colonne ouverts, pas en bas à droite sous le
  nuancier), celui où tombent le moins d'échantillons des courbes (`polylignesCourbe`), d'axes (poids ½) et d'étiquettes
  (boîtes « a = 1 : f(x) = … », noms, minuteur) ; sous la petite barre si elle s'étend jusqu'à droite (fenêtre étroite) ; un
  coin où le panneau devrait défiler ne vient qu'en dernier recours. Recalculé quand les courbes, la vue (après 350 ms), la
  page, les menus ou la fenêtre changent — JAMAIS quand un curseur bouge (le panneau ne fuit pas sous le doigt). Écran bas
  (870 × 400) : `traceur-reduit--serre`, boutons en colonne à droite, entier sans défilement (5 curseurs dans 268 px). Le
  panneau réduit RESTE quand on écrit, prend un outil ou ouvre la colonne (`replierPalettes`, `pris`, `basculerTexte`,
  pastille, menu du fond) : on écrit à côté en gardant les curseurs ; « Copier » et le menu « Gabarit » le ferment encore
  (code d'autres chantiers). Écran de la classe : comme le panneau (rien de diffusé, la classe ne voit que la courbe). Un curseur
  `range` ou une case à cocher qui garde le focus ne retient plus la barre du bas (`useInactivite` : seulement les champs de
  saisie). **Onglets du traceur sur téléphone (09/12/2026, demandé par le professeur)** : panneau compact en GRILLE (onglets en 1re colonne sur
  toute la hauteur, tous les blocs en 2e colonne, `row-gap: 0` + marge sous chaque bloc pour que les rangées vides ne comptent pas) — avant,
  les blocs passés à la ligne glissaient sous la colonne d'onglets collée (réglages ⁄ « Extremums » de Courbes, Points, Lieu cachés) ;
  largeur des onglets Lieu, Valeurs, Points, Tangente plafonnée comme Aire ⁄ Suite ; échelles qui passent à la ligne. Test :
  `verif-onglets-traceur-telephone.mjs`. **Barre du bas sur téléphone (07/12/2026, signalé par le professeur : « le menu en bas à droite dépasse la largeur de
  l'écran »)** : les boutons de `BarreOutils` sont dans `.projection-barre-defile` (défile à l'horizontale, barre de défilement
  cachée, fondu sur le bord quand des boutons sont cachés : `useBoutsCaches`) ; les palettes restent HORS du cadre (sinon
  coupées) ; sous 820 px le fil « chapitre · point » est masqué. Test : `verif-barre-telephone.mjs` (844 × 390, 390 × 844, 1 280).
  **Courbe modifiée** : toucher l'expression d'une fonction dans la liste (`.traceur-editer`, petit crayon) ou le
  crayon d'une équation / paramétrée (`.traceur-modifier`) remet son texte dans la case (`texteCourbe`, « (x(t) ; y(t)) » pour
  une paramétrée), « Modifier » (orange) à la place de « Tracer », puce entourée, ligne « Modifier f : Entrée remplace, Échap
  annule » + « Annuler » ; Échap (case ou panneau) rend le brouillon d'avant. `lireModification` (equations.ts) lit comme à la
  création ; illisible → message, saisie gardée ; autre famille (fonction ↔ équation ↔ paramétrée ; équation ↔ inéquation
  permis) → message ; sinon `courbeModifiee` (traceurEnrichi.ts, PUR) : MÊME élément (id, nom, couleur, épaisseur, options :
  tangente, aire, lieu, tableau de valeurs la désignent par son id et sont recalculés seuls), paramètres de même nom gardés
  (valeur, bornes, pas), nouveaux à `PARAMETRE_DEFAUT`, disparus retirés, animation arrêtée (`arreterAnimation`, valeur atteinte
  sur un cran), famille effacée (« Laisser une trace » repart de la courbe actuelle), point M d'une conique oublié. Écrit par
  `noterModif` + `remplacer` : une étape d'annuler, deux écrans, conservation, export (note « f(x) = … ») sans nouvelle
  donnée. Panneau compact (870 × 400) : la case reste à côté des onglets (largeur selon `--largeur-scene`, bouton dessous si
  besoin) — elle passait sous les onglets collés en haut. Vérifications : `purs-curseurs.test.ts` (8 tests purs) et
  `verif-traceur-curseurs.mjs` (92 vérifications, dsf 2 : 1 280 × 720 au doigt et au clavier, 1 024 × 768, 870 × 400, sombre,
  deux écrans, annuler, rechargement, PowerPoint) ; `PORT_VERIF` (commun.mjs) pour lancer plusieurs suites à la fois.
  **Aire entre courbes (03/12/2026)** (demande du professeur : « représenter et calculer l'aire entre 2 courbes, voire entre 3 » ;
  décision : les deux modes). `lib/projection/aireCourbes.ts` (PUR) ; l'onglet Aire a trois modes (`OutilsLocaux.modeAire`,
  LOCAL ; boutons radio `.aire-modes`) : **Sous une courbe** (d'office, EXACTEMENT l'écran d'avant, `AireSous`), **Entre deux
  courbes**, **Toucher une zone**. MÊME élément `Aire`, champs FACULTATIFS : `mode` ('entre' | 'zone' ; absent = sous une
  courbe), `courbe2`, `point` (zone : point touché, repère), `axe` (zone ; absent = oui), `couleur`, `rang` (A₁, A₂…). Une
  ancienne séance se relit et s'affiche à l'identique (`valider` ne touche pas aux éléments ; l'aire sans `mode` garde son
  dessin, son étiquette « Aire = … », ses poignées). **Entre deux courbes** (courbes y = f(x) non cachées, `courbesBords`) :
  deux courbes → f et g d'office, trois et plus → lignes « entre » / « et » ; points d'intersection sur la fenêtre
  (`intersectionsCourbes` : `racines` + `extremums` de f − g, exportés de `traceur.ts` ; une tangence compte ; un saut
  d'asymptote non, |f − g| vérifié ; valeurs aimantées) dits en clair et proposés comme bornes (« de −1 à 2 », couples
  consécutifs) ; poignées a / b d'avant, accrochées d'abord aux intersections (10 px). `calculerAireEntre` : découpage aux
  intersections STRICTEMENT entre a et b, morceaux voisins de même signe réunis (un contact ne coupe rien), Simpson par morceau,
  ∫ (haut − bas) ≥ 0, total = somme ; panneau : « A₁ = 19/3 ≈ 6,33 » puis, par morceau, « de −2 à −1 : f au-dessus, g en
  dessous » et son intégrale. **Toucher une zone** : « L'axe des x compte comme un bord » COCHÉ d'office (en classe, « la région
  délimitée par la courbe et l'axe des x » est le cas le plus courant ; sans lui une zone sous une seule courbe serait « pas
  fermée » ; une zone entre deux courbes que l'axe coupe se voit coupée — décocher, ou le mode « Entre deux courbes » qui ignore
  l'axe) ; la case vaut pour la prochaine zone ET pour les zones de la page. Toucher le repère (`rect.poignee-zone` de
  `PoigneesTraceur`, onglet Aire ouvert en mode zone, panneau non réduit ; il prend aussi le glisser : déplacer la vue → changer
  d'onglet) → `regionTouchee` : balayage par colonnes (2 560 sur la fenêtre), intervalle entre le bord juste en dessous et juste
  au-dessus, propagation à gauche et à droite en suivant l'IDENTITÉ des deux bords ; une courbe qui entre dans l'intervalle
  (par le bas / le haut) devient le bord ; les deux bords qui se croisent (bissection, saut refusé) ou se TOUCHENT (minimum nul
  de l'écart : x² sur l'axe en 0) referment la zone ; bord de la fenêtre atteint, rien au-dessus / en dessous, fin du domaine
  d'un bord sans que l'écart soit nul → « Cette zone n'est pas fermée dans la fenêtre : … » (message du panneau, rien
  d'ajouté). **Équations comme bords (07/12/2026, signalé par le professeur : « f(x) = x, la droite x = 3 : ça ne sélectionne pas
  l'aire », même avec y = 0)** : `equationsBords` + `bordsEquation` — une équation qui ne dépend pas de y (« x = 3 », « x² = 4 »)
  donne des MURS verticaux (racines de F(x ; 0) dans la fenêtre, aimantées) qui referment la zone (`Mur`, `demiBalayage` s'arrête
  au mur ; croisement des bords dans le même pas : au croisement) ; une équation affine en y (« y = 0 », « 2y = x + 1 ») donne un
  bord y = −F(x ; 0) ⁄ (F(x ; 1) − F(x ; 0)) ; cercle, ellipse… : rien. Mur nommé dans « zone entre … » ; point touché SUR un mur →
  « Touchez l'intérieur ». Tests : `purs-aire-courbes.test.ts` (21–24), `verif-aire-droite-verticale.mjs`. Changements de bord situés par bissection, morceaux = intervalles entre deux changements, ∫ (haut − bas)
  (« f(x) », « (−f(x)) » sous l'axe). Toucher une zone déjà coloriée (point dans son contour) : dit, rien en double ; × d'une
  zone et décocher « Aire entre » = `retirerEpingle` (Annuler les remet). **Résolution** `resoudreAire(aire, éléments, page,
  instant)` (mémoire de 40 résultats, clé = aire + vue + courbes et valeurs des paramètres) : appelée par le dessin, les
  étiquettes, le panneau et l'export → tout suit les curseurs animés et `courbeModifiee` (deux écrans : chaque fenêtre recalcule,
  rien n'est diffusé image par image) ; courbe retirée / zone devenue ouverte : rien de dessiné ni d'écrit au tableau, message
  dans le panneau. **Dessin** `peindreAiresCourbes` (appelée par `peindreCourbes` juste après `peindreAvantCourbes`, qui saute
  désormais les aires à `mode`) : contour (haut de gauche à droite, bas de droite à gauche, remplissage `nonzero` : les lobes
  d'une aire découpée sont tous deux remplis) à 0,38 ; bornes « entre » en pointillé entre les deux courbes. **Couleurs**
  `COULEURS_AIRES` orange (celui d'avant) / violet / turquoise / rose, distinctes des courbes, première libre de la page (une
  aire d'avant compte orange) ; jamais la couleur seule : étiquette « A₁ = \frac{9}{2} = 4{,}5 » (`latexValeurAire` : entier,
  fraction de dénominateur ≤ 8 (+ décimal exact ou ≈), décimal court, π / racine via `reconnaitre`, sinon ≈ 0,01) au centre
  de la zone si elle y tient, sinon à droite, au-dessus, en dessous, à gauche, jamais sur l'étiquette d'une autre aire ;
  « Écrire l'intégrale » : la décomposition, un morceau par ligne (`latexEtiquetteRepere`, `aligned` + `\textstyle`). Notation
  neutre au tableau, vouvoiement dans le panneau. **Export** : notes du PowerPoint et texte invisible du PDF (en haut à gauche de
  la page, Latin-1 : ∫ → « intégrale ») = `noteAire` (exportPptx.tsx), aussi pour l'aire sous une courbe (« Aire sous f de 0 à
  2 : 8/3 ≈ 2,67 »). Disposition compacte (870 × 400) : l'onglet plafonné comme la case de saisie (clamp 180–330 px selon
  `--largeur-scene`, sinon le panneau défilait en largeur et le contenu passait sous les onglets), modes en `auto-fit`
  (une colonne quand c'est étroit). `CurseursSeuls` inchangé (les aires restent au tableau, le panneau réduit n'y touche pas).
  Vérifications : `purs-aire-courbes.test.ts` (20 tests : intersections x² / x + 2, sin / cos, tangence, aucune, asymptote ;
  9/2, découpage 11/6 + 9/2 = 19/3, 2√2 ; zone x², 2 − x, axe = 5/6 recalculée à la main, triangle de droites, zones non
  fermées ; paramètre ; ancienne aire relue) et `verif-aire-courbes.mjs` (71 vérifications, dsf 2 : bornes proposées,
  découpage, intégrale sur plusieurs lignes, borne glissée et accrochée, zone de trois courbes, zone non fermée, deux couleurs,
  étiquettes sans chevauchement, annuler, g modifiée puis k animé, rechargement, ancienne aire, PDF + PowerPoint relus,
  1 024 × 768, 870 × 400 au doigt, sombre, clavier, deux écrans). Limites : courbes y = f(x) seulement (pas les équations,
  régions ni paramétrées) ; zone limitée à la fenêtre visible (dézoomer pour une zone plus grande) ; balayage au 1/2 560 de la
  fenêtre (deux croisements dans la même colonne échappent).
  **Aire / intégrale EXACTE (11/12/2026)** (demande du professeur : « peut-on avoir une aire exacte lorsque c'est possible ? » ;
  décision : par une PRIMITIVE SYMBOLIQUE, calcul « sur demande »). `lib/projection/primitive.ts` (PUR, sans dépendance) :
  primitive à partir de l'arbre de la calculatrice, arbre FERMÉ (`fermer` : chaque curseur remplacé par son cran, décimal à 6 chiffres
  au plus ; une valeur d'animation → pas d'exacte ; fonction construite à partir d'autres : arbre développé de `resoudreAppels`) —
  linéarité, polynômes (produits et puissances entières développés, quotient par une constante), xⁿ (n rationnel ≠ −1), 1/x → ln|x|,
  pour u = ax + b : uⁿ (forme (ax + b)ⁿ⁺¹ ⁄ (a(n + 1)) GARDÉE), 1/u, √u, 1/√u, e^u, sin u, cos u, ln u (→ u ln u − u), polynôme ⁄ xᵏ,
  u′·eᵘ, u′·uⁿ, u′⁄u, u′⁄uⁿ SEULEMENT quand le facteur est exactement k·u′ (égalité de polynômes). PAS de primitive : x·eˣ et toute
  intégration par parties, tan, |x|, e^(x²), fonctions par morceaux, toute trigonométrie en DEG (`primitiveDe` → null : comportement
  d'avant). Valeur F(b) − F(a) EXACTE (`Exact` : sommes de monômes c · π^k · √s · e^r · ln p, rationnels BigInt, p premier — ln 4 − ln 2
  = ln 2 —, sin / cos des multiples de π/6 et π/4) ; bornes lues exactes (`borneExacte` : rationnel q ≤ 1 000 ou décimal court, multiple
  de π, ±√(p/q), multiple de ln n, e^r ; tapée : à 10⁻¹² près ; intersection, changement de signe : à 10⁻⁹ près comme `reconnaitre`).
  CONTRÔLE TOUJOURS : `integrerExact` → `controleIntegrale` (Simpson ADAPTATIF, écart < 10⁻⁷ × ∫|f|) + `domaineSur` (u ne s'annule ni
  ne change de signe sous un ln ou une puissance négative) ; un désaccord (1/(x − 1) sur [0 ; 2], ln sur [−1 ; 1], 1/x sur [−1 ; 2]…)
  → null, la valeur d'avant reste : une valeur exacte fausse ne s'affiche JAMAIS. Écriture trop longue (coefficients > 10⁷…) : null.
  **Affichage** : « = e − 1 ≈ 1,72 » (`latexValeurExacte` ; entier, décimal court seuls comme avant ; une valeur déjà reconnue par
  `reconnaitre` s'écrit EXACTEMENT comme avant) ; `calculerAire(f, a, b, source?)` (traceurEnrichi.ts) : sans `source`, l'ancien
  calcul ; `calculerAireCourbe(c, page, a, b)` donne la source (`arbreCourbe`, `latexIntegrande`) — appelée par `AireSous`, les
  étiquettes et `noteAire`. Entre courbes / zone touchée : `exactiser` (aireCourbes.ts) — primitive de (haut − bas) sur CHAQUE morceau
  (`calculMorceau`) ; tous exacts → valeurs exactes des morceaux et du total ; un bord qui est une équation (« y = 2 ») → valeurs
  d'avant (un mur « x = 3 » n'est qu'une borne). **« Montrer le calcul »** : case DÉCOCHÉE d'office, sous le résultat (les trois
  modes ; `components/projection/AireCalcul.tsx`), champ FACULTATIF `Aire.calcul` (absent = décoché : une séance d'avant se relit à
  l'identique ; décocher retire le champ) — donnée de la page : écran de la classe, rechargement, annuler, export. Sans primitive
  simple : case grisée (`.traceur-case.grise`) + note « Pas de primitive simple : valeur approchée. », rien d'autre. Lignes
  (`ResultatAire.calcul`, `AireResolue.calcul`) : « ∫ₐᵇ f(x) dx = [F(x)]ₐᵇ = F(b) − F(a) = … » (F(b) écrit avec la VALEUR de u
  substituée : e¹ − e⁰, cos(π/2) ; ln|u| seulement si u < 0 sur l'intervalle) ; f qui CHANGE DE SIGNE entre a et b (abscisses
  reconnues exactes) : une ligne par morceau puis « Aire = ¼ + |−¼| = ½ » (la valeur affichée reste l'intégrale, comme avant) ;
  entre courbes : une ligne par morceau (primitive de g − f), puis « A₁ = … + … = … » (au tableau, case cochée, ces lignes
  remplacent la décomposition de « Écrire l'intégrale » : elles la contiennent). Au panneau et au tableau, chaque ligne en
  rangées alignées sur « = » (`rangeesCalcul` : « ∫ … = [F]ₐᵇ » puis « = F(b) − F(a) = … », `\textstyle`) ; étiquette =
  `\begin{array}{l} valeur \\ aligned \end{array}` (`latexAvecCalcul`). Vérifications : `purs-primitive.test.ts` (25 tests : les
  cas du professeur, refus, curseur, DEG, aire coupée, entre courbes, zone, bornes, écritures, notes, 400 tirages comparés à un
  Simpson fin, valeur fausse refusée, < 30 ms) et `verif-aire-exacte.mjs` (35 vérifications, dsf 2 : eˣ sans puis avec le calcul,
  1/x, sin sur [0 ; π] borne « π », x³ − x, x·eˣ grisé, rechargement, entre x² et x, entre eˣ et 1, PowerPoint et PDF relus, deux
  écrans, aucune formule KaTeX en erreur, 0 erreur console).
  **Volumes de révolution (03/12/2026)** (demande du professeur : « voir un volume généré par la rotation de l'aire sous une
  courbe ou entre des courbes autour d'un axe » ; décision : axe des x, droite y = k, axe des y). Mots du cours de 6e
  (« Primitives et intégrales », point « Volumes de révolution ») : méthode des disques, des rondelles (rayon extérieur /
  intérieur, « on soustrait les carrés »), et des cylindres pour l'axe des y. Fichiers : `lib/projection/volumes.ts` (PUR :
  région, découpage, intégrales, écritures, tranche, géométrie du maillage), `vueRevolution.ts` (LÉGER, lu par la conservation :
  types, vue, animation, `aireRevolution`), `revolutionPeinture.ts` (canvas), `components/projection/Revolution.tsx`
  (`PanneauRotation`, `CalqueRevolution`, `BarreRevolution`, `SceneRevolution`, `SolideExport`) + `revolution.css`.
  **Données** : la ROTATION est un champ FACULTATIF de l'aire (`Aire.rotation = { axe: 'x' | 'k' | 'y', k?, integrale? }`,
  lecture tolérante `rotationDe`) — poser, changer d'axe, « Écrire l'intégrale », retirer = `noterModif` + `remplacer` (Ctrl+Z,
  deux écrans, conservation ; une ancienne aire sans `rotation` est inchangée) ; la VUE est un réglage de la page
  (`PageBlanche.revolution = { aire, ouverte, theta, phi, zoom, angle, debut?, tranche? }`, `projection.majRevolution(v, differe)`),
  MÊME RÈGLE que la vue du traceur 3D : partagée avec l'autre écran (au plus une fois par image pendant un geste), non annulable ;
  l'animation est une donnée (`debut` : l'angle avance de 360° en `DUREE_TOUR` = 6 s puis s'arrête au solide complet ; chaque
  fenêtre calcule le même angle) ; `validerVueRevolution` la relit (animation arrêtée à l'angle atteint au rechargement).
  **Panneau** (onglet Aire, sous chaque aire, les trois modes) : « Faire tourner … » → « axe des x », « droite y = k » (champ
  `k =` libre, jamais filtré, seul `normaliserSigneMoins`, lu par la calculatrice ; Entrée applique ; illisible : message, saisie
  gardée), « axe des y » ; poser une rotation ouvre la vue 3D et lance l'animation ; « V = 8π ≈ 25,13 » (data-tex), « Méthode des
  disques, autour de l'axe des x », l'intégrale, morceaux nommés (« de 0 à 1 : rayon extérieur g(x), rayon intérieur f(x) »),
  pièges en clair, « Écrire l'intégrale (au tableau) », « Voir le solide » / « Revenir au repère 2D », « Retirer la rotation ».
  **Vue 3D À LA PLACE du repère 2D** (choix : toute la scène, pas un panneau — le solide doit se voir de loin, sur l'écran de la
  classe aussi ; retour simple par « Repère 2D » de la barre ou « Revenir au repère 2D » du panneau, et d'office quand la rotation
  ou l'aire disparaît, Ctrl+Z compris) : `aireRevolution(page, éléments)` décide ; `Tableau.tsx` cache alors le canvas des courbes,
  les étiquettes, le tableau de valeurs et les poignées 2D (`repere2d`) et ignore la molette / le pincement du repère ; le stylo,
  les textes et les épingles restent par-dessus ; −, + et recentrer de la petite barre règlent la vue du solide. Gestes
  (`CalqueRevolution`) : glisser (souris, un doigt) = pivoter (0,4° par px, comme le traceur 3D), deux doigts / molette = zoom,
  clavier sur la scène focalisable (flèches 5°, Maj 15°, + / −, Début = vue de départ ; touches arrêtées : pas de diapo
  suivante). Barre du solide (`BarreRevolution`, en bas au centre comme la barre des vues 3D, masquée avec la petite barre, JAMAIS
  sur l'écran de la classe — `OutilsBlanc.classe`) : « Repère 2D », ▶ / ⏸ (« Rejouer » à 360°), curseur d'angle 0–360°,
  « Tranche » + curseur de son abscisse. **Dessin** (pas de bibliothèque 3D, moteur maison comme le traceur 3D) : projection
  orthographique θ / φ (`projeter`), contour de la région (`contourRegion`, ≈ 100 points) tourné en 48 pas pour un tour
  (≈ 4 800 facettes), algorithme du peintre, ombrage doux deux faces ; maillage peint OPAQUE sur une toile annexe puis posé à 80 %
  (translucide sans coutures), méridiens tous les 90°, profil de départ en pointillé, PROFIL GÉNÉRATEUR à l'angle atteint
  (couleur de l'aire 0,42 + trait épais), axe de rotation en tirets foncés fléché et nommé (« x », « y », « y = 2 »), repère
  discret ; cadrage par la boîte du solide COMPLET (rien ne saute pendant l'animation). Cadre : à droite du panneau du traceur et
  au-dessus de la barre, à gauche des boîtes, mesurés toutes les 500 ms (`cadreSolide`) ; boîtes sous la petite barre quand elle
  s'étend jusqu'à elles (870 × 400) ; au-dessus de la bande des curseurs du traceur réduit (11/12/2026, `.traceur-bande`) ; sans panneau (classe, export) : `CADRE_SOLIDE`. Boucle `requestAnimationFrame` seulement
  pendant l'animation ou un curseur animé (repeinte du canvas à chaque image, étiquettes 10 fois par seconde), arrêtée ensuite.
  **Boîtes au tableau** (notation neutre) : « rotation autour de l'axe des x », « V = 8π ≈ 25,13 » (avec l'intégrale : une ligne
  par morceau), « on soustrait les carrés : R² − r², jamais (R − r)² » (rondelles), « la région traverse l'axe : volume du solide
  réel » ; tranche : « x = 1 », « rayon f(x) = 1 » / « rayon extérieur … », « rayon intérieur … » / « rayon x = 1 », « hauteur
  f(x) = 1 », « épaisseur dx » ; tranche dessinée d'épaisseur visible (1/40 de la région), balayée comme le solide, rayons R / r
  (ou x et la hauteur) dans le plan de départ. **Calcul** (`calculerVolume`) : la région est une suite de BANDES verticales
  (aire sous une courbe : f et l'axe ; entre deux courbes et zone touchée : les morceaux de `resoudreAire`, donc « par morceaux,
  comme la décomposition de l'aire »). Axe y = k (k = 0 : axe des x) : découpage aux points où les bords se croisent, croisent
  l'axe, ou où les deux rayons s'égalent ; par morceau π∫(R² − r²) avec des courbes NOMMÉES, rayon écrit positif (« f(x) − 2 »,
  « 2 − f(x) », « −f(x) »), carrés comme au cours « [f(x)]² » ; disque si l'autre bord est l'axe des x. Axe des y : 2π∫ x (haut − bas)
  dx, région à gauche : (−x) (dit). Intégration tanh-sinh (précise même avec √x en 0), valeur `latexValeurVolume` (multiple de π
  jusqu'au dénominateur 60 : « 8π/3 ≈ 8,38 », sinon forme exacte de `reconnaitre`, sinon « ≈ » 0,01). **Pièges dits en clair** :
  région qui TRAVERSE l'axe de rotation — choix : le volume du SOLIDE RÉEL, jamais refusé, jamais la somme (axe horizontal : à
  chaque x, disque plein du rayon de la partie la plus éloignée, toujours écrit en intégrales nommées ; axe des y : à chaque
  distance ρ, réunion des segments en x = ρ et x = −ρ, Simpson, « pas d'intégrale simple : prenez des bornes d'un seul côté ») —
  car le solide existe bel et bien et la classe le voit ; courbes qui se croisent (rayons qui s'échangent, courbe du dessus qui
  change) : « En x = 1, … Le calcul est découpé en morceaux » ; rappel « on soustrait les carrés » en mode rondelles
  (`volumeDifferenceAuCarre` donne le nombre faux, pour les vérifications seulement). Mémoire de 30 résultats (`resoudreVolume`,
  clé = aire + courbes et valeurs des paramètres (+ vue pour une zone)) : suit les curseurs animés et `courbeModifiee`, deux
  écrans (chaque fenêtre calcule et dessine). **Export** : la page montrée en 3D est exportée avec le solide (`SolideExport` dans
  le fond, canvas → image nette 1 920 × 1 080, boîtes comprises ; pas de courbes 2D ni d'étiquettes du repère) ; notes du
  PowerPoint et texte invisible du PDF : `noteVolume` (« V (rotation de l'aire sous f autour de l'axe des x, méthode des disques)
  : π ∫ de 0 à 4 [f(x)]² dx = 8π ≈ 25,13 », aussi quand la page est restée en 2D). Vérifications : `purs-volumes.test.ts`
  (20 tests : √x → 8π, cône 9π, boule 32π/3, rondelles 18π et « (f − g)² » = 9π, croisement 4π, y = 3 → 28π/3 et y = −1 → 8π
  recalculés à la main, région qui traverse (4π, π, partielle), cylindres 8π, à gauche, entre deux courbes π/6, axe des y
  traversé 8π et 4π, zone 8π/15, ancienne aire, vue relue, animation, maillage) et `verif-volumes.mjs` (88 vérifications, dsf 2 :
  axes, animation ▶ / ⏸ / curseur / fin, pivoter souris + clavier + doigt, zoom, tranche disque / cylindre / rondelle, intégrale,
  cylindres 128π/5, y = −1 → 56π/3, y = 1 traversé 23π/6, k illisible, annuler, retirer, repère 2D, rechargement, PDF +
  PowerPoint relus, curseur animé, 1 024 × 768, 870 × 400 au doigt, sombre, deux écrans). Limites : courbes y = f(x) seulement
  (comme l'aire) ; pas d'axe vertical x = k autre que l'axe des y ; solide opaque dans sa propre épaisseur (l'intérieur d'une
  rondelle se voit par les bouts ou en cours d'animation, pas à travers la paroi) ; zone touchée calculée dans la fenêtre 2D
  gardée ; (avant le 11/12/2026 : les curseurs seuls posés en bas à droite pouvaient toucher le bout de cette barre ; depuis, la
  barre du solide passe au-dessus de la bande des curseurs, `--bande-traceur`).
  **Lot 1 du traceur 2D (11/12/2026)** (décision du professeur : toutes les propositions retenues, livrées en trois lots ; ce lot :
  cinq outils). Fichiers : `lib/projection/analyse.ts` (PUR : calculs, types, lecture tolérante, notes de l'export),
  `analysePeinture.ts` (canvas, appelé par `peindreCourbes` : `peindreAvantAnalyse` après les aires, `peindreApresAnalyse` après
  les tangentes), `components/projection/TraceurAnalyse.tsx` (panneaux), `EtiquettesAnalyse.tsx` (étiquettes, appelée par
  `EtiquettesTraceur` : même calque à l'écran, au tableau, à l'export, dans « Revoir le cours »), `champsTraceur.tsx` (`ChoixCourbe`,
  `ChampValeur`, `useChoixCourbe`, `xDepart`, `lireValeur`, `texteNb` SORTIS de `TraceurEnrichi.tsx` pour être partagés sans
  import circulaire). Pastilles « nouveau » (`estNouveau` / `marquerVu`, clés `traceur:secante`, `traceur:derivee`,
  `traceur:rectangles`, `traceur:asymptotes`, `traceur:resoudre` — un point orange sur l'onglet Résoudre, trop étroit pour le mot).
  **Où sont les commandes** : onglet Tangente → trois modes (`OutilsLocaux.modeTangente`, LOCAL ; `.tangente-modes`) « Tangente »
  (d'office : EXACTEMENT l'écran d'avant), « Sécante → tangente », « Courbe de f′ » ; onglet Aire, « Sous une courbe », une fois
  l'aire cochée → case « Rectangles sous la courbe » ; onglet Courbes → bloc `traceur-bloc--asymptotes`, une case « Asymptotes de f »
  par fonction, DÉCOCHÉE d'office ; nouvel onglet « Résoudre » À LA FIN (huit onglets + « Réduire » seul sur la dernière rangée,
  pleine largeur ; en disposition compacte, deux colonnes, « Réduire » sur les deux). Toucher une courbe, onglet Tangente : pose la
  tangente (mode Tangente) ou le point A de la sécante (mode Sécante) ; rien en mode « Courbe de f′ ».
  **Sécante → tangente** (élément `Secante` : courbe, a, h, `animation: { debut, de } | null`) : A(a ; f(a)), B(a + h ; f(a + h)),
  sécante violette `#6a3d9a` sur toute la fenêtre, accroissements h et f(a + h) − f(a) en pointillé, étiquette
  « [f(1,5) − f(1)] / 0,5 = 2,5 » (`latexQuotient`, taux exact via `reconnaitre`, sinon « ≈ » 0,01). h : curseur −5 → 5 (pas 0,01),
  champ « h = » (saisie libre), « Changer de côté » (h → −h) ; h = 0 INTERDIT (`hPermis` : ±0,01 du côté d'où l'on vient, |h| ≤ 5) ;
  ▶ = h va vers 0 en 6 s (`hSecante` : décroissance géométrique, même temps par décade, même côté), puis reste à ±0,01 ; à la
  limite (`aLaLimite`) la tangente en a apparaît, MÊME couleur / style / rond de contact que l'outil Tangente (`calculerTangente`),
  avec son équation et « pente f′(1) = 2 ». A et B se glissent (poignées : A le long de la courbe, B change h, jamais 0).
  **Courbe de la dérivée** (élément `Derivee` : courbe, de, a, x, seconde, `animation: { debut, depart } | null`) : le point M glisse
  de `de` à `a` (bords de la vue à la pose, marge 2 %) en 8 s (`xDerivee`), sa tangente en rouge, le point (x ; f′(x)) magenta
  `#b0307a` relié à M en pointillé laisse sa trace (`traceDerivee` : dérivée numérique de Richardson, `deriveeEn` ; NaN = pas de
  tangente : point anguleux, bord du domaine, pente > 10⁷ → trace coupée ; saut repéré par bissection → coupée) ; « f″ aussi » : la
  tangente à f′ en tirets et la trace de f″ (`derivee2En`) sarcelle `#0f7c80`. Panneau : ▶ / ⏸ (« Redessiner » au bout), curseur x
  (posé au dixième de graduation), « Recommencer » (reprend les bords de la vue), « f′(1) = 2 » ; le point M se glisse aussi sur le
  repère (l'animation s'arrête). Noms f′ / f″ au premier point VISIBLE de chaque trace.
  **Asymptotes** (`Courbe.asymptotes?: true`, absent = décochée ; `asymptotesCourbe`, mémorisé) : tirets dans la couleur de la courbe,
  équation sur le repère (AV en haut de la droite, AH / AO près du bord où elles sont asymptotes) et dans le panneau (« AV x = 2 »,
  « AH (en −∞) y = 0 »). Fonctions reconnues : **fractions rationnelles** (`rationnel` : arbre → P/Q à coefficients numériques,
  paramètres à leur valeur, exposants entiers ≤ 8, degré ≤ 16) — AV = racines réelles du dénominateur (`racinesPoly`, multiples
  comprises) OÙ |f| tend vers l'infini (`verifierAV` : (x² − 1)/(x − 1) n'en a PAS), AH / AO par la division euclidienne
  (degré du numérateur ≤ degré du dénominateur + 1 ; reste nul = la fonction est un polynôme hors de ses trous : rien), équations
  EXACTES ; **autres expressions** (exp, ln, racines, trigonométrie) : AV candidates = zéros des dénominateurs, des bases à exposant
  négatif, des arguments de ln / log, des cosinus des tangentes (polynôme : toutes ses racines ; sinon ses zéros DANS LA FENÊTRE),
  chacune VÉRIFIÉE numériquement (|f| croît sans s'éteindre en s'approchant à 10⁻², 10⁻⁴, 10⁻⁶, 10⁻⁸ : 1/x, ln x, e^(1/x) oui ;
  sin(x)/x, x·ln x non ; côté gauche / droit / les deux) ; AH / AO en ±∞ par une **détection numérique prudente**
  (`asymptoteInfinie` : valeurs en 10², …, 10⁶ dont les écarts décroissent jusqu'à < 10⁻³, limite extrapolée de Richardson,
  contrôle en 1,618·10⁶ — une fonction périodique, ln x, x + sin x ne passent pas ; oblique : pentes et ordonnées à l'origine entre
  points lointains qui convergent) ; équation exacte seulement si `reconnaitre` la trouve avec une tolérance tirée du résidu, sinon
  « ≈ » ; un côté seulement si l'autre diffère (eˣ : y = 0 en −∞ ; √(x² + 1) : y = −x en −∞, y = x en +∞). Rien n'est affiché plutôt
  qu'une fausse asymptote. Limites : AV d'une expression non rationnelle seulement dans la fenêtre ; ln(ln x), x^(1/3)… trop lents
  pour la vérification (non affichées).
  **Résolution graphique** (élément `Resolution` : f, relation `<` `<=` `>` `>=` `=`, g OU k tapé — un seul par page) : onglet
  « Résoudre » — courbe de gauche (si plusieurs), relation (cinq boutons KaTeX, noms lus « supérieur ou égal »…), à droite « un
  nombre » (champ k libre, lu par la calculatrice : « √2 », « −1/2 ») ou « une courbe » ; « Colorier les solutions » pose
  l'élément, ensuite chaque réglage le modifie (une étape d'annuler) ; × l'efface (Ctrl+Z le remet). Calcul
  (`resoudreGraphiquement`) sur la fenêtre : intersections (`intersectionsCourbes`, tangences comprises), bords du domaine et
  coupures (asymptotes) par bissection, statut de chaque morceau ; prolongé à ±∞ quand le statut est le même jusqu'à 10⁶ au-delà
  des bords (un débordement 10³⁰⁸ après des valeurs énormes n'est pas un bord du domaine) — sinon « S ∩ [−16 ; 16] = … »
  (sin x ≥ 1/2). Bornes comprises quand f et g y sont définies et vérifient la relation ; exactes (`formeBorne` : `reconnaitre` puis
  (p ± k√r)/d — 1 ± √2, (−1 + √5)/2 —, vérifiées) sinon arrondies (« S ≈ … »). Dessin : bandes de la droite graduée des gabarits sur
  l'axe des x (`VERT_GARDE` 0,34 = solutions, `ROUGE_EXCLU` 0,3 = le reste, 26 px), crochets `#b65c1f` (« [ » tourné vers
  l'intérieur = compris), repère pointillé de l'axe au point de la courbe (plein = compris, creux = exclu), bornes en gras sous
  l'axe ; « = » : points pleins sur l'axe, S = {−1 ; 0 ; 1}. Ensemble en haut à droite : « f(x) ⩾ 4 : S = ]−∞ ; −2] ∪ [2 ; +∞[ ».
  **Rectangles sous la courbe** (champ FACULTATIF `Aire.rectangles = { n, methode, animation? }`, aire « sous une courbe »
  seulement ; `rectanglesDe` lit avec tolérance) : à gauche / à droite / au milieu / trapèzes entre les bornes a et b de l'aire (leurs
  poignées), n de 1 à 100 (curseur ; ▶ : n grandit géométriquement jusqu'à 100 en 8 s), bleu `#2f6fb5` 0,24 + trait, point
  d'échantillon jusqu'à 40 rectangles ; « S₁₀ = 0,285 (10 rectangles à gauche) » sous l'étiquette de l'aire (valeur de l'intégrale
  par `calculerAire`, comme avant) ; panneau : somme, intégrale, écart. Une partie sous l'axe compte négativement ; f non définie en
  un point d'échantillon : message, rien dessiné.
  **Commun** : toute animation est une donnée (`debut`) ; `animationAnalyse` (prolongée de 400 ms : la dernière image est peinte avec
  la valeur d'arrivée, h = 0,01 et la tangente limite) relance la boucle de `Tableau.tsx` ; curseurs = `remplacer` seul (comme les
  paramètres), actions = `noterModif` + `remplacer` (une étape d'annuler). Lecture tolérante : `valider` ne touche pas aux éléments ;
  `secanteLisible`, `deriveeLisible`, `resolutionLisible`, `rectanglesDe` écartent un élément abîmé (ni dessin, ni étiquette, ni
  note, ni erreur). Rien ne change pour une page sans ces outils (mêmes données, même export, `aDesElementsEnrichis` étendu aux
  trois genres). Vérifications : `purs-analyse.test.ts` (33 tests) et `verif-traceur-analyse.mjs` (77 vérifications, dsf 2 :
  chaque outil réglé et capturé, h tapé / 0 refusé / animé jusqu'à la tangente limite, B glissé + Ctrl+Z, f′ puis f″, asymptotes
  et « aucune » pour (x² − 1)/(x − 1), x² ≥ 4 / x² < 2 / x² = x + 2, effacer + Ctrl+Z, 6 rectangles 6,875, trapèzes 9,125, n animé
  jusqu'à 100, conservation, rechargement, PDF + PowerPoint relus, éléments abîmés ignorés, deux écrans — l'animation tourne au
  tableau —, 390 × 844, 870 × 400, sombre, 0 erreur console). Suites d'avant relancées : `verif-traceur-curseurs` 92,
  `verif-aire-courbes` 71, `verif-ecran-blanc` 83, `verif-traceur-p3` 107, `verif-deux-ecrans` 18, `verif-onglets-traceur-telephone`
  0 défaut (assertions « sept onglets » passées à huit).
  **Lot 2 du traceur 2D (11/12/2026, statistique et probabilités ; propositions 9 et 10)**. Fichiers : `lib/projection/statistique.ts`
  (PUR : série, régressions, Φ, binomiale, élément, lecture tolérante, cadrage, notes de l'export), `statistiquePeinture.ts` (canvas,
  appelé par `peindreCourbes` : `peindreAvantStat` après `peindreAvantAnalyse`, `peindreApresStat` après `peindreApresAnalyse`),
  `components/projection/TraceurStat.tsx` (panneau), `EtiquettesStat.tsx` (`etiquettesStat`, appelée par `EtiquettesTraceur` après
  `etiquettesAnalyse`). **Où sont les commandes** : 9e onglet « Stat » (titre « Statistique et probabilités… », point « nouveau »
  `traceur:stat` jusqu'à la première ouverture) ; « Stat » et « Réduire » partagent la dernière rangée (« Réduire » `flex: 3 1 60%` ;
  en disposition compacte, côte à côte dans la grille de deux colonnes). Trois modes (`OutilsLocaux.modeStat`, LOCAL ; `.stat-modes`) :
  « Nuage de points » (d'office), « Loi normale », « Loi binomiale ». Téléphone en portrait (`@media (max-width: 600px)`) : l'onglet Stat
  garde l'empilement (onglets en haut, collés, panneau qui défile en hauteur) même quand la palette est « compacte » (la grille à deux
  colonnes n'y avait pas la largeur). Un élément par page et par outil ; réglage = `noterModif` + `remplacer` (une étape d'annuler),
  curseurs = `remplacer` seul ; × = `retirerEpingle` (Ctrl+Z le remet).
  **Nuage** (élément `Nuage` : `points: [x, y][]` — des nombres —, options `pointMoyen`, `moindresCarres`, `mayer`, `correlation`
  absentes = décochées, `estimation: x | null`) : tableau de saisie libre (rang, xᵢ, yᵢ ; cases de 44 px ; une ligne vide toujours
  ajoutée au bout ; jamais de blocage : seule `normaliserSigneMoins` ; cellule illisible signalée « Ligne 3 : x (« 1,2,3 ») n'est pas
  un nombre — ligne ignorée », jamais effacée) ; « Tracer le nuage » (grisé tant que vide ; « Exemple du cours » = les six élèves),
  ensuite chaque case quittée / Entrée met la série à jour. **Collage** (`lireSerie`) : coller dans une case (Ctrl+V d'un tableur :
  dès qu'il y a retour à la ligne, tabulation, « ; » ou « ( ») remplit le tableau à partir de cette ligne, ou zone « Coller toute la
  série » (`<details>`) — tabulations, points-virgules (CSV belge), « , » + espace, espaces ; sans séparateur, une virgule seule sépare
  deux entiers et trois virgules deux décimaux belges ; virgule ou point décimal, espaces des milliers, « − » ; première ligne sans
  nombre = en-tête sautée ; étiquette en tête de ligne retirée ; deux lignes de ≥ 3 nombres = tableau en lignes ; couples du cours
  « (1 ; 8), (2 ; 9) » ; message « 8 couples collés (en-tête sauté ; ligne 5 ignorée) ». Cellule : nombre, sinon expression de la
  calculatrice (« 1/3 », « √2 ») ; un mot ou « 1,2,3 » = illisible. **Calculs (conventions du chapitre 5e (6h) « Statistique à deux
  variables »)** : σ et covariance divisent par n ; G(x̄ ; ȳ) ; moindres carrés a = Cov/V(x), b = ȳ − a x̄ ; Mayer : tri selon x (à x
  égal selon y), n = 2k + 1 → k données dans le PREMIER groupe, k + 1 dans le second, G₁, G₂, b par G₁ avec la pente non arrondie
  (G₁G₂ verticale : message) ; r = Cov/(σx σy) et l'intensité du tableau du cours (nulle < 0,35 ≤ faible < 0,60 ≤ moyenne < 0,80 ≤
  forte < 0,98 ≤ très forte < 1 = parfaite). **Arrondis** (`nombreStat`, `equationDroite`) : valeur « simple » (≤ 4 décimales) écrite
  exacte (« y = 0,6x + 2,2 », G(37,625…)), sinon arrondie selon la taille — |v| ≥ 1 → 0,01 ; 0,1 ≤ |v| < 1 → 0,001 ; plus petit → trois
  chiffres significatifs — avec « ≈ » pour toute l'équation (« y ≈ 0,0267x + 2,79 », « y ≈ 0,212x + 77,88 » : les valeurs du cours) ;
  décimales jamais groupées, partie entière groupée par trois ; r à 0,01 sauf si l'arrondi changerait sa ligne du tableau (0,977 ;
  0,99996) ; valeur estimée calculée avec a et b NON arrondis (110 ch → y ≈ 5,73). Panneau : n, G, équations (bord rouge / violet),
  « calculatrice : a ≈ 0,0267003, b ≈ 2,79134 » (six chiffres), G₁ · G₂ et « groupes de 3 et 4 données (n impair : une de moins dans
  le premier) », r + intensité, « x = » (champ libre) → y lu sur chaque droite cochée (cocher l'estimation coche les moindres carrés
  si aucune droite ne l'est). Dessin : points bleus `#1d4f91` (rayon 7, 5 au-delà de 50 points, 4 au-delà de 150), droite des moindres
  carrés rouge `#b23a3a`, Mayer violet `#6a3d9a` (en tirets si les deux sont tracées) + trait pointillé du partage entre les deux
  groupes, croix de G orange `#b65c1f` et de G₁, G₂ violettes (cerclées de blanc), lecture de l'estimation en tirets verts `#00684c`
  (axe des x → droite → axe des y). Étiquettes : équations, r, estimations empilées à droite — en bas pour un nuage qui monte
  (covariance ≥ 0 ; dernière au-dessus de 600 px : la barre du bas ne la cache pas), en haut pour un nuage qui descend ; « G(3 ; 4) » près de sa croix,
  « G₁ », « G₂ ». **Cadrage** (`cadrageNuage`, à la pose, au collage, « Cadrer la vue », et quand le point estimé sortirait de la vue) :
  la vue montre la série (+ x estimé et ses y) avec 10 % de marge, à DROITE du panneau (son bord droit mesuré dans la scène + 28 px,
  borné à 40–700 px logiques ; 370 sans panneau) ; 0 compris sur un axe quand il est proche (sinon l'axe « commence » plus loin, comme
  la brisure des figures du cours).
  **Lois** (élément `Loi` : `loi: 'normale' | 'binomiale'`, `params` = `Parametre` du traceur enrichi — μ, σ ou n, p —, `animation`,
  `calcul: { type: 'entre' | 'gauche' | 'droite' | 'egal', a, b } | null`, `reperes`, `normale`) : l'élément a la forme
  `AvecParametres` → `LigneParametre` (▶ / ⏸, bornes et pas en touchant la valeur, prop `entier` ajoutée pour n : valeur animée
  arrondie), `valeursCourbe`, `basculerAnimation` sont ceux des courbes ; `animationStat` relance la boucle de `Tableau.tsx`. Champs
  « μ = », « σ = » / « n = », « p = » (libres ; valeur tapée → `parametreAjuste` recentre le curseur pour que la valeur soit sur un cran,
  animation arrêtée, vue recadrée) ; `parametresSains` à chaque écriture (n entier de 1 à 100, p ∈ [0 ; 1], σ > 0). Notations du cours de
  6e : X ∼ 𝒩(μ ; σ) (σ = ÉCART-TYPE), 𝓑(n ; p), P(a ≤ X ≤ b) avec `\leq`. **Normale** : Φ par erf (série à termes positifs) / erfc
  (fraction continue de Laplace au-delà de 3), précision ≈ 1e−15 ; queue droite calculée par Φ(−z) (pas de perte) ; P coloriée sous la
  cloche (orange `#e0913f` 0,5, bornes en trait plein, bornes infinies jusqu'au bord de la vue), valeur à quatre décimales (« ≈ 0,6827 »,
  toujours quatre ; exacte si ≤ 4 décimales ; < 5·10⁻⁵ en écriture scientifique), détail « = Φ(1) − Φ(−1) » (z au centième, comme la
  table) ; « Repères μ ± σ, μ ± 2σ, μ ± 3σ » (décochés d'office) : traits en tirets gris de l'axe à la cloche, noms sous les nombres de
  l'axe (μ au-dessus du sommet), 68,27 % · 95,45 % · 99,73 % dans le panneau. **Binomiale** : P(X = k) par la
  méthode de Loader (`stirlerr` + `bd0` : les grands termes se compensent sans être calculés — précision ≈ 1e−15 en relatif, n = 10⁶
  compris ; k = 0, n et p = 0, 1 à part) ; barre de k sur [k − 0,5 ; k + 0,5] (bleu pâle, celles du calcul orange), E(X) = np,
  σ(X) = √(np(1 − p)) ; « Normale superposée 𝒩(np ; √(np(1 − p))) » (décochée d'office ; magenta `#b0307a`) + approximation AVEC
  correction de continuité (barre = [k − 0,5 ; k + 0,5]) et les conditions du cours (n > 30 et 0,3 < p < 0,7 : « remplies / non
  remplies ») ; k non entier, a > b : message. Étiquettes en haut à droite : « X ∼ 𝒩(170 ; 8) » (paramètre animé à une décimale de plus
  que son pas), « P(X ≤ 180) ≈ 0,8944 », « 𝒩(50 ; 5) : P(X ≤ 55) ≈ 0,8643 ». **Cadrage** (`cadrageLoi`, à la pose, à chaque valeur
  tapée, « Cadrer la vue ») : μ ± 4σ et de −0,14 à 1,2 fois le sommet ; binomiale : 0 … n (au-delà de 30 : np ± 4,5σ), même zone que
  le nuage. `ECHELLE_MIN` de `vue.ts` passe de 0,002 à 1e−5 (la cloche d'un σ large : 𝒩(500 ; 100) culmine à 0,004).
  **Commun** : lecture tolérante (`valider` ne touche pas aux éléments ; `nuageLisible`, `loiLisible`, `pointsDe`, `calculDe` écartent
  un élément / un couple / un calcul abîmé : ni dessin, ni étiquette, ni note, ni erreur) ; rien ne change pour une page sans ces outils
  (`aDesElementsEnrichis` étendu à `nuage` et `loi`). Limites : un nuage, une loi normale et une loi binomiale par page ; pas de point
  du nuage glissé au doigt (le tableau sert à corriger) ; pas d'ajustement non affine ; n ≤ 100 au panneau (les calculs purs acceptent
  bien plus) ; la vue cadrée laisse vide la place du panneau sur l'écran de la classe. Vérifications : `purs-statistique.test.ts`
  (32 tests : collages, séries du cours — y = 0,6x + 2,2, r ≈ 0,77, voitures y ≈ 0,0267x + 2,79 et 5,73, Mayer pair / impair —, erf,
  Φ(1,96), 0,6827, 252/1024, sommes = 1 jusqu'à n = 10 000, C(10⁶ ; 5·10⁵)/2^(10⁶) exact à 1e−14 près, approximation 0,8643,
  lecture tolérante, notes) et `verif-traceur-stat.mjs` (96 vérifications, dsf 2 : neuf onglets et pastille, saisie libre, série tapée,
  collage tableur dans une case et zone de collage, options, × + Ctrl+Z, cadrage à droite du panneau, 𝒩(0 ; 1) puis 𝒩(170 ; 8),
  animation de σ, 𝓑(10 ; 0,5), 𝓑(100 ; 0,5) + normale, animation de p et de n, conservation, rechargement, PDF + PowerPoint relus,
  éléments abîmés, deux écrans, 390 × 844, 870 × 400, sombre, 0 erreur console). Suites d'avant relancées (assertions « huit onglets »
  passées à neuf) : `verif-traceur-analyse` 77, `verif-traceur-curseurs` 92, `verif-ecran-blanc` 83, `verif-deux-ecrans` 18,
  `verif-traceur-p3` 107, `verif-onglets-traceur-telephone` 0 défaut.
  **Lot 3 du traceur 2D (11/12/2026, propositions 6, 7, 8, 11, 12)**. Fichiers : `lib/projection/fonctionsOutils.ts` (PUR : transformée,
  réciproque, morceaux, cercle ↔ sinusoïde, noms des axes, lecture tolérante, notes), `fonctionsPeinture.ts` (canvas, appelé par
  `peindreCourbes` : `peindreAvantFonctions` après `peindreAvantStat`, `peindreApresFonctions` après `peindreApresStat`),
  `components/projection/TraceurFonctions.tsx` (panneaux, `ModesCourbes`, `NomsDesAxes`), `EtiquettesFonctions.tsx` (`etiquettesFonctions`,
  appelée par `EtiquettesTraceur` après `etiquettesStat`). **Où sont les commandes** : PAS de dixième onglet — l'onglet Courbes a cinq
  modes (`OutilsLocaux.modeCourbes`, LOCAL ; `.courbes-modes`, `.traceur-bloc--modes`) : « Tracer » (d'office : l'écran d'avant),
  « Transformer », « Réciproque », « Par morceaux », « Cercle et sinus » (pastilles « nouveau » `traceur:transformer`, `traceur:reciproque`,
  `traceur:morceaux`, `traceur:cercle`) ; « Noms des axes » dans les réglages du mode Tracer (bouton qui déplie deux champs, pastille
  `traceur:noms-axes`). Disposition compacte (870 × 400) : modes sur deux colonnes et, en mode Tracer, la case f(x) reste EN TÊTE
  (`order` CSS : les modes viennent juste après) ; téléphone en portrait (≤ 600 px) : l'onglet Courbes prend la disposition
  d'empilement de l'onglet Stat (à côté des onglets, la colonne des réglages n'avait que ≈ 44 px).
  **Transformer** (élément `Transformee` : `courbe`, `transformation` — pas `sorte`, champ des courbes —, `params` = curseurs du traceur
  enrichi a, b / k, `animation`, `point` (abscisse choisie, absente = point caractéristique), `nom` (g, h… : `nomLibre`), `couleur` = celle
  de l'originale) : notations du cours de 4e (« Une autre notation possible ») f(x − a) + b (translation de vecteur v(a ; b)), −f(x)
  (symétrie d'axe Ox), f(−x) (symétrie d'axe Oy), k·f(x) (étirement / compression vertical), |f(x)| ; a, b de −5 à 5 (pas 0,5), k de −3 à
  3 (pas 0,25), `LigneParametre` (▶ / ⏸, bornes). L'ORIGINALE passe en gris tiretée (`originalesGrisees`, dans `peindreCourbes` ; son nom
  aussi, `EtiquettesCourbes` reçoit `elements`) ; la transformée prend sa couleur. Point caractéristique (`abscisseCaracteristique`) :
  extremum visible le plus proche du centre (sommet), sinon x = 0 (inflexion de x³, début de √x), 1, −1 ; P se glisse le long de
  l'originale (poignée, Ctrl+Z), « Point caractéristique » le remet. Flèche orange `#b65c1f` de P vers P′ (pointe pleine) ; symétrie :
  axe souligné en tirets et marque d'angle droit où la flèche le traverse. Au tableau : « g(x) = f(x − 2) + 1 = (x − 2)² + 1 » en haut à
  droite (`latexTransformee` : x remplacé dans l'arbre de la calculatrice, constante finale réunie avec b), P / P′ sous / au-dessus de
  leur point, « v(2 ; 1) » à côté de la flèche, nom g près de la courbe.
  **Réciproque** (élément `Reciproque` : `courbe`, `de` / `jusqua` = restriction TAPÉE, vide = bord de la vue, `params.a` = abscisse de M
  animable, `couleur` sarcelle `#0f7c80`) : notations du cours de 6e (f⁻¹, bijective, restreindre). `analyserBijection` sur la partie
  visible (abscisses ET ordonnées de la vue, puisque f⁻¹ les échange) : morceaux continus (coupés aux trous et aux sauts), chacun
  strictement monotone, images deux à deux disjointes (1/x : oui ; tan x, x² : non) ; sinon « f n'est pas bijective sur [−16 ; 16] :
  f change de sens de variation… » et des boutons « Restreindre à x ≤ 0 » / « x ≥ 0 » (entre les tournants ; un bord de la vue reste
  vide). f⁻¹ = points (f(x) ; x) affinés à 5 px ; droite y = x en tirets ; partie gardée de f soulignée quand une restriction est tapée ;
  M(a ; f(a)) et M′(f(a) ; a) reliés en pointillé, marque d'angle droit sur y = x ; curseur de M sur la plage où le point se voit
  (`parametreM`) ; M se glisse (poignée). Axes d'échelles différentes : message + « Même échelle ».
  **Par morceaux** (élément `ParMorceaux` : `nom`, `couleur`, `epaisseur`, `morceaux: { expr, cond }[]` TELS QUE TAPÉS, `continuite`
  décochée d'office) : saisie libre « x² si x < 1 ; 2x − 1 sinon » DANS LA CASE f(x) du mode Tracer (`ressembleMorceaux` : « si » /
  « sinon ») ou dans le panneau, + « Tableau morceau / condition » (une ligne par morceau, « + Ajouter un morceau », le tableau réécrit la
  saisie) ; séparateurs « ; », retour à la ligne, « , » + espace devant un morceau qui a son « si » (« 0,5x » reste un nombre) ;
  conditions x < 1, x ≤ 1 (≤, <=, =<), 1 ≤ x < 3, 3 > x, x = 0, x ≠ 0, π/2 et fractions lues par la calculatrice, « sinon » /
  « autrement » en dernier ; illisible : message, saisie gardée. Domaine de chaque morceau = sa condition privée des précédentes (le
  premier qui convient l'emporte, `reconstruire`). Tracé : chaque intervalle à part (jamais de trait vertical au raccord) ; points CREUX
  (fond blanc) puis PLEINS (couleur) aux bornes finies — plein si la borne est comprise et le morceau défini, creux sinon (limite du
  morceau, `limiteCote` : valeur, extrapolation, ±∞) ; un point isolé (x = 0) est plein. Continuité (`raccordsMorceaux`) aux raccords où
  la fonction est définie des deux côtés : limites à gauche, à droite et valeur (exactes si `reconnaitre` les trouve) → « f est continue
  en 1 », « f est discontinue en 2 » avec « lim(x→2⁻) f(x) = 7 ≠ 3 = lim(x→2⁺) f(x) », « lim f(x) = 1 ≠ f(0) = 2 », « f n'est pas définie
  en 1 » ; dans le panneau toujours, au tableau (en haut à droite) si la case est cochée. Listée avec les courbes (crayon → mode Par
  morceaux, ×) ; « Nouvelle fonction » ; plusieurs par page. Pas d'outils dessus (tangente, aire…) : ce ne sont pas des `Courbe`.
  **Cercle et sinus** (élément `CercleSinus` : `fonction` sin | cos, `x` à l'arrêt, `fin` 2π (case « Deux tours » : 4π), `centre` −1,6,
  `animation: { debut, depart }`) : notations du cours de 5e (radians). Le point tourne (2π en 8 s, `DUREE_TOUR`), s'arrête à la fin ;
  ▶ repart de 0 ; curseur 0 → fin (posé sur un multiple de π/12 tout près), champ « x = » (« π/3 »), poignée sur le cercle. Dessin :
  cercle et ses diamètres, arc parcouru (violet `#6a3d9a`) et chemin [0 ; x] de même longueur sur l'axe, angle orienté (spirale fléchée),
  rayon, courbe qui SE DÉROULE de 0 à x (bleu `#1d52a8`), valeur en rouge sur le cercle et sous la courbe ; sin : pointillé horizontal
  du point du cercle au point de la courbe ; cos : pied reporté sur le diamètre vertical par un quart de cercle pointillé, puis
  l'horizontale. Graduations π/2, π, 3π/2, 2π… (`graduationsRadians`) ; « x = π/2 rad : sin x = 1 » en haut à droite. Vue cadrée axes de
  MÊME échelle à droite du panneau (`vueCercleSinus`).
  **Noms des axes** (élément `NomsAxes` : `x`, `y`, 40 caractères au plus ; vides = élément retiré) : écrits par le FOND
  (`FondBlancTableau` prop `noms`, `.rp-nom-axe` : texte droit, liseré blanc) à la place de « x » / « y » ; `nomsAxesDe` lit le dernier
  élément lisible ; une page sans eux : la même. **Commun** : toute animation est une donnée (`animationFonctions` relance la boucle de
  `Tableau.tsx`) ; réglages = `noterModif` + `remplacer`, curseurs = `remplacer` seul ; × = `retirerEpingle` ; lecture tolérante
  (`transformeeLisible`, `reciproqueLisible`, `parMorceauxLisible`, `cercleSinusLisible`, `nomsAxesDe`) ; `aDesElementsEnrichis` étendu.
  **Ajouts du professeur au lot 3 (11/12/2026, `lib/projection/appelsFonctions.ts`)** : (A) **cacher une courbe sans la supprimer** —
  bouton œil sur chaque courbe de la liste (`.traceur-oeil`, « Cacher f » / « Réafficher f », `Courbe.masquee`, absent = visible ; une
  étape d'annuler, deux écrans) ; cachée : ni dessinée ni nommée (`courbeCachee` l'inclut), et `elementsAffiches` (appelée par
  `peindreCourbes`, `EtiquettesTraceur`, `EtiquettesEquations`, `EtiquettesLieux`, `PoigneesTraceur`) écarte TOUT ce qui s'appuie sur elle
  (`courbe`, `courbe2`, `f`, `g` d'un élément : tangente, aire, sécante, dérivée, rectangles, résolution, transformée, réciproque, lieu,
  tableau de valeurs) — choix : l'outil d'une courbe cachée est caché avec elle (il réapparaît avec elle) ; la courbe reste grisée dans la
  liste ; une fonction qui l'APPELLE reste tracée. (B) **fonction construite à partir d'autres** — dans la case f(x), le nom d'une
  courbe-fonction de la page suivi de « ( » est un APPEL : « f(x)/g(x) », « f(x − 1) », « 2f(x) + g(x) », « −f(x) », « f(g(x)) »,
  « f(x)² », « f′(x) » (dérivée numérique, Richardson ; f′ ou f' tapé). Les noms appelés sont GARDÉS dans l'élément (`Courbe.appels`,
  posé au tracé / à la modification) : une ANCIENNE page (sans ce champ) se relit exactement comme avant (« a(x + 1) » avec un curseur
  a, et même « f(x + 1) » avec un curseur f, restent des produits) ; les noms appelés ne sont pas des curseurs (`parametresAppels`).
  Calcul (`resoudreAppels`) sur l'arbre de la calculatrice (produits ×, ÷, implicites lus à gauche d'abord : « f(x)/g(x) » =
  f(x) ÷ g(x)) : chaque appel remplacé par l'expression de la fonction citée (x → argument, ses curseurs à leur valeur du moment —
  animation comprise) puis compilé comme toute courbe ; avec f′, compilation par morceaux. Dépendance VIVANTE : registre des fonctions
  de la page (`enregistrerFonctionsPage`, posé par le magasin à chaque changement, `peindreCourbes`, `EtiquettesTraceur`, le panneau,
  l'export) ; `fonctionCourbe`, `polylignesCourbe`, `EtiquettesCourbes`, les poignées et les asymptotes (arbre développé) en tiennent compte
  → tangente, aire, résolution… marchent sur h. Messages (jamais de blocage de frappe) : boucle « h utilise h : impossible. » / « f utilise
  g, qui utilise f : impossible. » (`boucleAppels`, refus du tracé, saisie gardée) ; lettre de fonction (f, g, h, k, m…) suivie de « ( »
  qui n'est pas une courbe : « m n'existe pas sur cette page : la lettre est lue comme un curseur (produit), comme avant » (lecture
  d'avant gardée — « k(x − 2)² + 1 » avec un curseur k est courant) ; fonction citée retirée : « g n'existe plus sur cette page : h n'est
  pas tracée. » sous h dans la liste et au tableau (Ctrl+Z la remet, h revient). Liste et aperçu : `latexAppels` (« \dfrac{f(x)}{g(x)} »).
  Export : expression TELLE QUE TAPÉE, « (cachée) ». Limites : pas d'appel d'une fonction par morceaux ni d'une équation / paramétrée ;
  asymptotes d'une fonction avec f′ non cherchées ; on ne cache pas une fonction par morceaux.
  Vérifications : `purs-fonctions.test.ts` (37 tests), `purs-appels.test.ts` (14 tests : cachée et ses outils, lectures, ambiguïtés
  a(x + 1) / k(x − 2)², calculs 1/e, composition, f′, curseurs, dépendance, boucles, fonction retirée, asymptote de 1/f, anciennes pages) et
  `verif-traceur-fonctions.mjs` (129 vérifications, dsf 2 : modes et pastilles, chaque outil réglé et capturé, animations, P et M glissés + Ctrl+Z, morceaux tapés dans la case f(x) et le tableau, raccords pleins / creux, f cachée + Ctrl+Z, h = f/g suit f, f′, boucle, g retirée puis retracée, conservation, rechargement, PDF + PowerPoint relus, éléments abîmés, deux écrans, 390 × 844, 870 × 400, sombre, 0 erreur console). Suites d’avant relancées une par une : `verif-traceur-analyse` 77, `verif-traceur-stat` 96, `verif-traceur-curseurs` 92, `verif-ecran-blanc` 83, `verif-deux-ecrans` 18 ; purs `statistique` 32, `analyse` 33, `curseurs` 8.
- **Cadres d'informations calculées DÉPLAÇABLES** (demande du professeur du 11/12/2026, `lib/projection/cadres.ts`,
  `components/projection/CadresDeplacables.tsx`) : toute boîte encadrée posée par `boite(...)` des trois calques d'étiquettes du
  repère 2D se fait glisser — `EtiquettesTraceur` (tangente, aire et rectangles, paramètres du moment, et les lots 1 à 3 via
  `PoseEtiquettes` : sécante, résolution, droites d'ajustement / r / estimation, lois, transformée, verdicts de continuité, « x = π/2 :
  sin x = 1 », « g n'existe plus sur cette page… »), `EtiquettesEquations` (paramètres d'une équation, rayons focaux, excentricité,
  paramétrée) et `EtiquettesLieux` (lieu, coordonnées, équation, légende d'une suite, limites ℓ, « (x ; y) n'est pas sur la courbe »).
  **Restent fixes** : les étiquettes libres (noms de points, coordonnées, graduations, P / P′…), les marques a / b de l'aire (poignées),
  l'encart de la suite, le tableau de valeurs ; les boîtes du traceur 3D (`Traceur3D.tsx`, `BoitesInfos`) et du solide de révolution
  (colonne `.revolution-boites`, qui cadre le solide) — autre mécanisme, laissés pour un lot suivant.
  **Donnée de la page** : un élément `cadres` (`CadresPage` : `positions: Record<clé, [x, y]>`, coin haut gauche en coordonnées de la
  page 1 280 × 720, entiers ; même principe que `NomsAxes`), dernier élément lisible = celui qui compte (`cadresDe`, lecture tolérante,
  200 clés au plus). Clé d'une boîte : `<calque>:<clé React de la boîte>` (`tr:` / `eq:` / `li:` + p. ex. `aa1` = aire `a1`, `cc1` =
  paramètres de la courbe `c1`, `nmcn1` = moindres carrés du nuage `n1`, `tftf1` = transformée `tf1`) : élément + rôle, STABLE d'un rendu
  à l'autre (ne pas renommer ces clés : une séance gardée perdrait ses places). Absent (toute séance d'avant) = place automatique, à
  l'identique. Rendu : `placeCadre` = position gardée sinon place automatique, puis `bornerCadre` (4 px des bords, bas à 700 px, avec la
  taille estimée `largeur`) — une boîte qui s'allonge garde son coin et reste dans l'écran. **La pile garde ses places** : les autres
  boîtes empilées (et l'évitement des lieux / des aires) se calculent toujours sur la place AUTOMATIQUE, rien ne saute quand une boîte est
  sortie de la pile (choix le plus calme ; le trou reste). Boîte disparue (outil retiré, courbe cachée) : sa position est GARDÉE (l'outil
  remis par « Annuler », la courbe réaffichée la retrouvent) ; au-delà de 100 positions (`SEUIL_NETTOYAGE`), celles des boîtes absentes
  de la page (clés `data-cadre` montrées) sont oubliées à l'écriture suivante (`avecPosition(…, presentes)`).
  **Gestes** (`CadreTraceur`, contexte `ContexteCadres` fourni par `Tableau.tsx` aux trois calques, sur les DEUX écrans ; absent à
  l'export et dans « Revoir le cours » = boîtes inertes, calque `aria-hidden` comme avant) : stylo POSÉ (comme les gabarits, les textes
  posés, les épingles) → la boîte se saisit (souris, doigt, stylet ; `pointer-events` sur la seule boîte) ; stylo pris → le calque du
  stylo est au-dessus, on écrit par-dessus comme avant (boîte sans rôle ni focus). Glisser au-delà de 5 px réels : relief
  (`.traceur-boite--glisse`, curseur « grabbing »), élément `cadres` créé (`ajouter`) ou remplacé à chaque mouvement (l'autre écran
  suit en direct) ; relâché : UNE étape d'« Annuler » (`noterModif(avant)` ; élément créé : « Annuler » le retire). Simple toucher : rien
  (le clic est avalé : pas de diapo suivante). Double-clic / double toucher (400 ms, 24 px) sur la boîte : place automatique (une
  étape). Échap pendant le glissement : la boîte revient, rien d'écrit. Clavier (rôle `button`, `aria-roledescription` « cadre
  déplaçable », nom « Cadre : <texte lu> — déplaçable » par `nomCadre`, bulle « Glisser pour déplacer · double-clic : place d'origine ») :
  flèches = 10 px, Maj = 1 px (une étape par appui, une touche tenue = une étape), Origine = place automatique ; ces touches ne vont plus
  aux raccourcis de la projection. Les étiquettes libres et les traits / encarts du calque sont `aria-hidden` un à un.
  Poignées (`PoigneesTraceur`, `PoigneesLieux`, toucher une zone, poser une tangente) restent AU-DESSUS des boîtes et gardent la main.
  Vérifications : `purs-cadres.test.ts` (12 tests : lecture tolérante, écriture, retour à la place automatique, nettoyage, `valider`,
  « Annuler » avec le vrai magasin, bornage, boîte qui s'allonge, clés préfixées, nom accessible) et `verif-cadres-deplacables.mjs`
  (56 vérifications, dsf 2 : aire, paramètres, droite d'ajustement, transformée glissées, pile intacte, simple toucher, Ctrl+Z,
  double-clic + Ctrl+Z, Échap, bornage, clavier, stylo, rechargement, clés stables et uniques, rôle / nom, deux écrans dans les deux
  sens, export PDF relu au pixel, 870 × 400, 390 × 844, sombre, 0 erreur console).
- **Traceur : équations, coniques, régions, paramétrées** (planche 2 de « projection 2 », validée le 29/11/2026 avec toutes
  ses propositions ; `lib/projection/equations.ts` PUR + `equationsPeinture.ts` (canvas) + `components/projection/TraceurEquations.tsx`).
  **Une seule case** (onglet Courbes, rien d'ajouté aux onglets) : `lireCourbe` reconnaît seule le genre — y = f(x) / sans
  « = » : fonction, EXACTEMENT comme avant (`lireFonction`, repli du panneau, nom f, g…) ; une équation F(x ; y) = 0
  (« x² + y² = 9 », « x*y = k ») ; une inéquation (`<=`, `≥`, `⩽`, `=<` acceptés : région) ; un « ; » = courbe paramétrée
  (« (3cos t ; 2sin t) », « x = 3cos t ; y = 2sin t », « M(t) = (… ; …) »). Badge du genre sous l'aperçu (`BadgeGenre`, x et y
  en KaTeX), « f(x) = » seulement pour une fonction ; « y » sans « = » : message. Parseur de la calculatrice INCHANGÉ : y et t
  y sont des `param` que `compilerXY(n, mode, valeurs, 'y' | null, 't' | null)` (traceur.ts, le `compiler` d'avant en dépend)
  traite en variables ; toute autre lettre reste un curseur (`params`, animation, trace de la famille : xy = k). LaTeX
  adouci (`adoucir` : x*y → xy ; `allege` : 3 cos t). Une `Courbe` garde son genre : `sorte` (absent = fonction), `saisie`
  (équation / inéquation entière, ou x(t)), `saisieY`, `tDe` / `tA` (textes tapés, « 2π »), `pointTrace`, `cartesienne`,
  `commentaires`, `pointM` ; nom « C1, C2… » (les lettres f, g… restent aux fonctions). Tangente, aire, points remarquables,
  noms sur le repère, `fonctionCourbe` : fonctions SEULEMENT (`estFonction`). Tracé de tout genre : `polylignesCourbe` (mémo).
  **Équation** (`tracerImplicite`) : marching squares, grille de 4 px logiques (suit le zoom), passage affiné par bissection
  (12 pas) par arête, selles tranchées au centre, segments raccordés en polylignes (une boucle fermée pour un cercle) ; arête
  où |F| ne s'effondre pas = pôle (y − 1/x, tan) : rejetée, pas de faux trait ; ≈ 10 ms par tracé (tests purs). Limite :
  une racine double (courbe qui touche sans traverser, (x − y)² = 0) n'est pas dessinée.
  **Coniques** (`developper` → polynôme exact, `coefficientsConique`, `reconnaitreConique`) : cercle, ellipse, hyperbole (axes
  x ou y, translatées), parabole (4 sens), hyperbole équilatère (x − h)(y − k) = m ; axes inclinés (B ≠ 0 sauf l'équilatère),
  dégénérées, vide, droite : raison en clair (`conique-raison`), aucun commentaire. Panneau de la courbe choisie (toucher son
  nom dans la liste ; d'office la dernière tracée), bloc à part `traceur-bloc--details` (une colonne de plus en disposition
  compacte) : résumé (« Ellipse · a = 4, b = 3 », « c = √7 ≈ 2,65 ») et cinq commentaires TOUS DÉCOCHÉS d'office (sommets —
  « Centre et rayon » pour un cercle —, foyers et rayons focaux, directrices, excentricité, asymptotes), grisés avec la raison
  (« pas pour une ellipse »). Valeurs exactes par `reconnaitre` (√7/4, 16√7/7) + approchée (`exactApproche`, `egal`).
  Dessin : sommets verts, foyers orange, directrices violettes en tirets (« d ≡ x = … »), asymptotes en tirets (« a₁ ≡ y = 4/3 x »),
  boîte de l'excentricité en haut à droite ; point M (`pointM`, poignée `.poignee-m` de `PoigneesTraceur`, glissé sur la
  courbe : `pointsConique` / `pointSurConique`, annulable) : « MF ≈ …, MF′ ≈ … MF + MF′ = 8 = 2a » (hyperbole |MF − MF′|,
  parabole MF = MH avec H sur la directrice) — boîtes empilées en bas au centre (`EtiquettesEquations`, y ≤ 590 : jamais sous
  la barre du bas).
  **Régions** : gardé ⇔ G ≤ 0 (`G` = gauche − droite, ou l'inverse pour > / ≥) ; système « les deux (et) » = max,
  « l'une ou l'autre (ou) » = min (`combiner`), réglage de la PAGE `PageBlanche.regions = { ou, sansExclu }` (lu par
  `nouvellePageBlancheDepuis` ; deux écrans par `majPage`). `polygonesRegion` : cases pleines regroupées par rangée + cases
  du bord découpées le long de la courbe, un seul chemin rempli d'un coup (aucune couture) ; motifs (`motif`, mis en cache,
  4× plus fins que la page) : gardé vert bleuté `#009E73` translucide HACHURÉ, exclu vermillon `#D55E00` translucide À
  POINTS (« Montrer aussi l'exclu » coché d'office), quadrillage visible au travers ; bord plein si ≤ / ≥, pointillé si < / >
  (`tiretsCourbe`, pastille de la liste en tirets) ; mots « gardé » / « exclu » posés au point le plus profond (`pointsProfonds` :
  distance au bord, au cadre et aux axes) ; légende dans le panneau (`PanneauRegions`).
  **Paramétrées** (`PanneauParametree`) : x(t), y(t), « t de … à … » (« 2π », « pi » ; mauvais ordre : message, saisie
  gardée), curseur de t (`params.t`, pas 0,01, d'office à la fin : toute la courbe), ▶ : t AVANCE en dent de scie
  (`valeurAnimeeDe` / `debutAnimationDe` de traceurEnrichi : seul « t » d'une paramétrée ; les autres lettres font
  l'aller-retour et gardent leur curseur, `CurseursParametres(exclure = ['t'])`) ; « Point M(t) et sa trace » (coché) :
  trace de la borne de départ jusqu'à t, petites pointes du sens de parcours, projections en pointillé, OM gris, « t = 2,1 » /
  « t ≈ … » ; « Équation cartésienne » (décochée) seulement quand `equationCartesienne` la CONNAÎT (cos / sin du même argument
  → ellipse ou cercle ; polynômes en t de degré ≤ 2 dont un de degré 1 → droite, parabole) : superposée en tirets + boîte ;
  sinon case grisée « pas connue ici » (rien d'inventé). Échantillonnage adaptatif (`echantillonnerParametree`, coupé aux trous).
  Vérifications (29/11/2026) : `scripts/verif-projection/purs-p2.test.ts` (23 tests purs : genres, LaTeX, coniques et
  éléments exacts, rayons focaux, tracé implicite — boucle fermée, asymptotes sans faux trait, zoom, vitesse —, régions —
  aire 9π, système et / ou, mots —, paramétrées, équation cartésienne, dent de scie) et `verif-traceur-p2.mjs` (84
  vérifications, dsf 3 : pixels du canvas mesurés, M glissé + Ctrl+Z, pointillé mesuré, rechargement, PowerPoint / PDF rendus,
  deux écrans) ; suites d'avant relancées. Dans Chromium sans carte graphique, une animation tourne à ≈ 7 images / s en
  dsf 3 — autant qu'une fonction animée du traceur d'avant : la suite compare les deux plutôt qu'un seuil fixe.
- **Traceur : lieu avec trace, suites, tableau de valeurs relié à la courbe** (planche 3 de « projection 2 », validée le
  29/11/2026 avec toutes ses propositions ; `lib/projection/lieux.ts` + `suites.ts` PURS, `lieuxPeinture.ts` (canvas, appelé
  par `peindreCourbes` : positions passées avant les courbes, le reste après), `components/projection/TraceurLieux.tsx`).
  Onglets **Lieu**, **Suite**, **Valeurs** À LA FIN (`OutilsLocaux.ongletTraceur`) ; sept onglets sur deux rangées dans le
  panneau étroit (disposition compacte : DEUX colonnes de 150 px collées en haut — `position: sticky`, elles restent visibles quand
  le contenu défile —, blocs de 330 px À CÔTÉ ; panneau toujours ≤ 55 % DE LA SCÈNE : `--largeur-scene` mesurée par
  `useLargeurScene`, car un « 55 % » CSS se rapportait au conteneur large comme la petite barre et passait les blocs dessous). Trois éléments de page
  (`ElementEcranBlanc`) : `Lieu`, `Suite`, `TableValeurs` — annuler, deux écrans, export, conservation comme le reste ;
  `aDesElementsEnrichis` les compte (export). **Lieu** : M se pose sur une courbe DÉJÀ tracée (`supportDe` : fonction, droite
  « x + y = 4 » / « x = 3 », cercle et ellipse — fermés, u en degrés, 110° au départ comme la maquette —, parabole,
  paramétrée ; hyperbole refusée), choix par boutons KaTeX ; curseur + ▶ (`Lieu.animation = { debut, depart }` : un tour en
  8 s, aller-retour en 6 s sur une courbe ouverte, calculé dans chaque fenêtre) ; M glissé au doigt (`PoigneesLieux`,
  annulable) ; `uDepuisCurseur` : pas de saut au passage 360° → 0°. Trace = intervalle balayé `Lieu.balaye` (`balayeA`),
  orange épais, positions passées du segment de construction en gris très clair (tous les 10°) ; changer de construction,
  décocher / recocher « Trace de P » ou « Effacer » la remet à zéro. Constructions (`preparer`, champs libres de la phrase,
  points de l'onglet Points ou coordonnées « (10 ; 0) ») : milieu de [A] et [M], symétrique (point ou droite « (AB) », « Ox »,
  « Oy »), projeté orthogonal sur une droite, P sur [AM) avec MP = d, génératrices d₁ = (AM) ∩ d₂ par B (⟂ à d₁ ou ∥ à
  (OM)) ; message clair sinon. **Coordonnées de P** (décochées) : constructions affines (vérifiées numériquement) sur un
  support écrit (`Support.base` : 1, cos t, sin t / t, t² / t, f(t)) → « P = (3 + 2 cos t ; 2 sin t) », sinon case grisée
  « pas écrites ici ». **Équation du lieu** (décochée, CACHÉE jusqu'au clic) : `equationLieu` ajuste une droite puis une
  conique (noyau 6 × 6, Jacobi) sur ≈ 240 positions de P, coefficients ENTIERS retrouvés (`entiers`, dénominateur ≤ 60),
  écrite en forme réduite (cercle (x − 3)² + y² = 4 « cercle de centre (3 ; 0) et de rayon 2 », ellipse / hyperbole
  translatées, parabole y = a(x − h)² + k, droite y = mx + p / x = c, équilatère) ; rien d'inventé : sinon case grisée
  « pas reconnue ici » + la raison (conchoïde : « ni une droite ni une conique »). Équation tapée par le professeur
  (« Dessiner », pointillé vert) : `colleALaTrace` dit « elle passe (ne passe pas) par toute la trace ». Sur le repère :
  boîtes empilées en haut à droite (construction, coordonnées, équations ; doublon tapé = reconnu masqué), M et P nommés.
  **Suite** (`lireSuite` : « 0,7u+3 », « un », « u_n », « u(n+1) = … » en tête ; forme explicite « 2×1,5^n » → « uₙ = »,
  points seulement ; lettres permises u et n) : u₀ … u_n montrés, 5 suivants en gris clair ; **un pas par clic** (« Terme
  suivant », annulable ; pas d'animation : proposition retenue), « jusqu'à n = 5 », « Recommencer », « Cadrer la vue »
  (`vueSuite`, même unité sur les deux axes) ; vue points / toile / les deux (d'office : toile dans la moitié droite +
  petit repère (n ; uₙ) en bas à gauche, `EncartSuite`) ; toile y = f(x), y = x (partie visible seulement), marches
  orange, pointillés vers l'axe, u₀ … u_n TOUS au-dessus de l'axe (`placerTermes` : une rangée, sinon deux en alternance, puis 26 → 15 px, en dernier
  recours décalés avec un petit trait) ; étiquettes « y = x » et « y = 0,7x + 3 » posées le long de leur droite sans rien
  chevaucher (`lelong` : étiquettes déjà posées, traits du dessin, axes, petit repère) — « y = f(x) » LOIN du croisement des
  deux droites, au bord de la zone visible ; « Limite » (grisée si la suite ne converge
  pas : `limiteSuite`, 3 000 termes) : ℓ = 10 (exact via `reconnaitre`), pointillé vert ; termes « = » quand ils ont au plus
  deux décimales, sinon « ≈ » au centième (`latexTerme`). **Valeurs** : tableau posé sur la page (à droite, haut 496 px,
  cellules 92 × 48, `TableauValeursPage` : interactif sauf stylo pris, fixe dans l'export ; cadrage `cadrageValeurs` : les points
  ET les points faux tapés au-dessus du tableau ; un point faux qui tombe derrière le tableau quand les points faux changent →
  vue recadrée, `TableauValeursPage.cadrer` ; un déplacement de vue à la main n'est jamais contré) ; de / à / pas modifiables (13 colonnes au plus) ; images « par la classe » (cellule touchée → champ
  libre, Entrée = cellule suivante, Échap) ou « d'office » (exactes) ; image jugée (`jugerImage`, un centième près pour une
  image non décimale) : juste = point bleu, fausse = ⊗ rouge hors de la courbe + boîte « (2 ; −5) n'est pas sur la courbe »
  (au-dessus du tableau) + chiffre rouge ; colonne touchée ↔ point allumé (orange, pointillés vers les axes ; poignées
  `poignee-valeur`) ; « Placer les points tapés » (coché), « Courbe cachée au début » (`courbeCachee` : ni tracé ni nom),
  hachures hors domaine. Vérifications (30/11/2026) : `scripts/verif-projection/purs-p3.test.ts` (17 tests purs : supports,
  curseur, animation et trace, objets, cinq constructions, équation de la maquette et autres lieux — symétrique, projeté
  → y = 0, droite, parabole, génératrices → cercle de diamètre [AB] —, refus, entiers, suites de la maquette, toile,
  tableau, cadrage avec points faux) et `verif-traceur-p3.mjs` (107 vérifications, dsf 3 : pixels du canvas, animation, M glissé + Ctrl+Z, équation
  cachée puis montrée, rechargement, PowerPoint / PDF rendus, deux écrans — la trace avance aussi au tableau ; correctifs du 30/11/2026 : boîtes des étiquettes de la suite disjointes,
  u₀ … u₉ tous présents, onglets en 1 280 × 560, point faux (3 ; −40) jamais caché) ; suites
  d'avant relancées (`verif-traceur-p2` et `verif-ecran-blanc` comptent maintenant les quatre onglets d'avant EN TÊTE).
  **Plusieurs suites sur le même graphique (08/12/2026)** (demande du professeur : comparer une géométrique et une arithmétique ;
  construit directement). Jusqu'à QUATRE `Suite` par page, nommées `u`, `v`, `w`, `t` (`Suite.nom`, ABSENT = u : une page d'avant
  n'a aucun champ nouveau), chacune à sa couleur (`PALETTE_SUITES` = palette des courbes, bleu d'abord) et à sa forme de point
  (`FORMES_SUITES` : rond, carré, triangle, losange ; `formePoint` au canvas, `FormeSvg` / `MarqueSuite` en SVG). **Une suite
  seule = exactement comme avant** (panneau, `vue` points / toile / les deux, rendu) — `verif-suites-ancienne.mjs` relit la
  conservation faite par le build d'AVANT et compare les rendus au pixel près (les trois vues) ; seul ajout au panneau : « Ajouter
  une suite ». **Plusieurs** (`etatSuites` de `lieuxPeinture.ts`, `plusieurs` = au moins deux suites, même cachées) : liste
  (forme, relation, crayon « Modifier » comme une courbe — Entrée remplace, Échap / « Annuler » —, œil `Suite.cachee`, ×
  annulable par `retirerEpingle`) ; légende de chaque suite montrée en haut à droite (forme + relation) ; termes de toutes en points
  sur le repère (n ; uₙ), fantômes à leur forme ; deux points d'un même rang qui se toucheraient (moins de 18 px) écartés de 16 px
  (`decalagesPoints`) ; « Terme suivant pour toutes » (UN Ctrl+Z : `noterModifs` du magasin, modifications groupées par leur
  numéro) et « Terme suivant de v » (suite choisie) ; tableau des termes côte à côte (`tableauTermes`, n | uₙ | vₙ…, cases vides
  au-delà du n de chaque suite, défile, en-tête collé) ; « Limite » par suite (pointillé et boîte `\ell_{v}` de sa couleur, boîtes
  de limites voisines l'une sous l'autre) ; **toile par suite** (`Suite.toile`, case « Toile » : une seule à la fois — cocher
  l'une décoche l'autre —, grisée pour une forme explicite ; la toile prend le repère en vue « les deux », les points de TOUTES
  vont dans le petit repère `EncartSuite`) ; vue recadrée (`cadrageSuites`, `vueSuites`) à l'ajout, au retrait, quand la toile
  apparaît ou disparaît. Saisie : `lireSuite(…, nom)` / `normaliserSuite(…, nom)` lisent v, w, t comme u (« 1,2vn », « v(n+1) = »,
  « vₙ = 3 + 0,5n »), sans prendre une fin de mot pour le terme (« sqrt n » pour t) ; lettre d'une autre suite → « Lettre u :
  cette case est celle de la suite v… ». Une nouvelle suite part au rang des autres. Téléphone 844 × 390 : bloc de l'onglet
  plafonné à ce qui reste de 55 % de la scène (comme l'onglet Aire ; à 330 px il passait SOUS les onglets collés). Vérifications :
  `purs-suites.test.ts` (12 tests purs : noms, couleurs, formes, saisies v / w / t, messages, suite d'avant inchangée, exemple —
  la géométrique dépasse l'arithmétique à n = 13 —, décalages, tableau, vues, état de la page, annuler groupé),
  `verif-suites-plusieurs.mjs` (65 vérifications, dsf 2 : légendes, couleurs, formes, n = 13, Ctrl+Z groupé, pixels du canvas,
  points écartés, œil, Modifier, toile de u + petit repère, quatre suites, deux limites égales sans chevauchement, cibles,
  rechargement, PowerPoint / PDF, téléphone clair / sombre au doigt, deux écrans) et `verif-suites-ancienne.mjs` (8, deux builds) ;
  `verif-traceur-p3` (107), `purs-p3` relancés. Limite : onglets Lieu et Valeurs gardent leurs 330 px à 844 × 390.
- **Traceur 3D** (planche 4 de « projection 2 », validée le 29/11/2026 avec toutes ses propositions ; `lib/projection/espace.ts`
  PUR, `vueEspace.ts` (vue seule, LÉGER : lu par la conservation), `components/projection/Traceur3D.tsx` + `espace3d.css`).
  **Ouverture** : fond « Espace (3D) » À LA FIN du menu « fond ▾ » (pastille « nouveau », `FONDS_NOUVEAUX`), le bouton f(x)
  devient « 3D » (`.blanc-3d`, même drapeau LOCAL `OutilsLocaux.traceur`, déplié au choix du fond) ; −, +, recentrer règlent le
  zoom 3D. Pas de bibliothèque 3D : projection et SVG maison, chargés avec la projection. **Données** : UN élément `Espace`
  (`genre: 'espace'`) par page — objets tapés (`ObjetEspace` : point `{c}` / `{milieu}` / `{arete, t}`, vecteur `{c}` / `{de,a}`,
  droite `{par}` / `{point, dir}`, plan `{par}` / `{eq}`), solide (`cube` / `pave` / `pyramide` / `tetraedre`, dimensions),
  section (`{noms}` ou `{plan}`), `sectionMode` « coup » / « faces », `sectionPas`, `nature`, `axes`, `lecture`, `masquees`
  (cartes cachées) — chaque changement par `noterModif` + `remplacer` (Ctrl+Z, deux écrans, conservation, export) ; la VUE est un
  réglage de la page (`PageBlanche.espace = { mode, theta, phi, zoom }`, `majEspace` différé à une image comme `majVue`),
  partagée avec l'autre écran ; `valider` la relit (`validerVueEspace`), `FONDS_CONNUS` connaît « espace ». **Repère du cours** :
  x vers l'observateur, y à droite, z en haut. **Vues** (barre en bas au centre, `.espace-vues`, masquée avec la barre) : de
  départ la CAVALIÈRE (45°, ½, `projeterPoint3D` des générateurs), libre (orthographique θ / φ : glisser à la souris ou à un
  doigt SANS outil = tourner (un simple toucher ne fait rien et ne passe pas à la diapo suivante), départ de la vue libre la plus proche de la vue figée, `anglesDepuis`), face (le long de x),
  dessus, côté droit (deux sommets l'un derrière l'autre : un seul nom « E, H »), « les quatre » (quatre cadres, la section dans
  chacun, noms seulement dans la cavalière, comme la maquette) ; vue simple dans `CADRE_VUE` (sous la petite barre, au-dessus de
  la barre des vues, un peu à droite : le panneau est à gauche ; poignées et export dans le même cadre). À l'écran, la ZONE
  UTILE est mesurée (`CalqueEspace` → `cadreVue(zone)`, `ZoneUtile` : bas de `.projection-blanc-barre`, haut de `.espace-vues`,
  en px de la diapo, relu toutes les 500 ms et au redimensionnement) : la figure se cadre entre les deux barres (bas du cadre =
  haut de la barre des vues − 36, place des noms), « les quatre » aussi — sur un écran très bas (870 × 400) les barres, de
  taille fixe à l'écran, prennent une grande part de la diapo ; sans barre (export, écran de la classe) : `CADRE_VUE` ; zoom : molette, deux doigts, − / +. Mise à
  l'échelle par la sphère englobante : rien ne saute pendant la rotation. **Saisie libre** (jamais filtrée, seul
  `normaliserSigneMoins`, aperçu KaTeX, message clair et saisie gardée) : « A(2 ; 1 ; 3) », « vecteur u(1 ; 2 ; −1) », « vecteur
  AB », « droite AB », « (AB) », « d : A + k·u », « (x ; y ; z) = (2 ; 1 ; 3) + k(1 ; 2 ; −1) », « plan ABC », « π1 : x + y + z = 3 »
  (REFUSÉE en 4e : « plan ABC » à la place, `chapter.levelSlug`), « I milieu de [AB] », « J sur [BC], BJ = 1 » (ou CJ ; sans
  distance : au milieu, à glisser au doigt — poignée ≥ 44 px réels, annulable). Poser un solide (`poserSolide`) : un point déjà
  nommé comme un sommet (A(2 ; 1 ; 3) avant le cube) devient A′ partout où il sert (`renommerPoint`), sinon « I milieu de [AB] »
  prendrait le mauvais A ; changer de solide retire les points posés sur l'ancien et la section. **Géométrie réutilisée des générateurs de 4e
  (inchangés)** : gabarits et nommage des solides (`GABARITS_SOLIDE3D`, ramenés au repère par `versRepere` : A devant à gauche,
  D derrière), opérations vectorielles, droite ∩ plan, droite ∩ droite, `calculerPolygoneSection` (cas transversal ; repli
  robuste quand le plan passe par un sommet, une arête ou contient une face), `normaleExterieureFace` ; `pointCacheParSolide`
  reprise avec la direction de vue en paramètre (`pointCache`). **Dessin** (`scene()` → primitives, `SceneEspaceSvg`) : axes
  gradués + sol quadrillé (cachés d'office quand un solide est posé, case « Axes du repère »), plans translucides coupés à la
  boîte du repère (chacun sa couleur, œil pour cacher), arêtes cachées en pointillé (faces dont la normale ne regarde pas
  l'observateur), droites coupées à la boîte et découpées vu / caché par le solide, vecteurs à vraie pointe (depuis le point de
  la droite qui les utilise), pointillés de lecture des coordonnées, lettres en KaTeX_Math italique. **Placement des
  étiquettes** (`placerEtiquettes`, dernière passe de `scene()`, correctif du 30/11/2026 : A′ touchait d) : chaque nom de point
  (sommets, points posés, sommets de la section ; champ `de` de la primitive) garde sa place de départ si elle est libre, sinon
  la plus libre de 32 places autour du point — coût : segment traversé (arête, droite, vecteur, axe : 100 ; lecture / appui 25 ;
  bord de plan 15 ; sol 1), point ou autre texte recouvert (100), hors du cadre (60), plus un petit écart à la direction de
  départ ; les noms déjà placés deviennent des obstacles. **Droite d'intersection de deux plans** : étiquette « droite
  d’intersection » (sans empattement, 22 px, liseré clair) — ou le nom d'une droite posée confondue avec elle — écrite LE LONG
  de la droite surlignée (texte tourné, champ `long`, lu de gauche à droite), placée après les noms de points : 11 positions le
  long × 2 côtés × 3 distances, puis 80 % de la taille ; chevaucher un texte coûte 1 000, chaque obstacle compté une fois (le
  texte tourné est découpé en cellules dont les boîtes droites couvrent tout le rectangle) ; cachée avec la carte
  (`masquees`), absente des petites vues des « quatre ». **Positions relatives**
  (onglet Positions, `cartesPositions`) : chaque paire de droites / plans montrés — plans sécants (droite écrite
  « (1 ; 0 ; 2) + k(0 ; 1 ; −1) » : direction entière première, une coordonnée nulle), parallèles (distincts), confondus ; droite
  et plan : point de percée (exact : fractions), parallèles, droite dans le plan ; deux droites : sécantes, parallèles,
  confondues, gauches ; intersection SURLIGNÉE (trait épais / point entouré) tant que la carte est montrée — une carte se cache
  d'un clic (`masquees`) pour faire chercher d'abord. **Section** (onglet Solides) : « Section par le plan [IJK] » (les trois
  derniers points proposés, ou le nom d'un plan), polygone orange translucide, côtés cachés en pointillé (face cachée),
  nouveaux sommets nommés L, M, N… ; « d'un coup » ou « face par face » : « Suivant » trace UN côté de plus avec sa raison
  (`etapesSection` : deux points connus d'une face → on les joint ; face parallèle à une face déjà coupée → parallèle ; sinon
  point d'appui X = prolongement d'un côté tracé ∩ droite d'une arête commune, dessiné en violet), « Recommencer » ; la
  section n'est coloriée qu'une fois complète. Nature sur demande (`natureSection` : triangle équilatéral / isocèle /
  rectangle, carré, rectangle, losange, parallélogramme, trapèze, pentagone, hexagone (régulier)) dans une boîte en haut à
  droite (en haut, au niveau de la petite barre : jamais sur les noms du solide). Panneau : onglets verticaux, largeur
  ≤ 55 % de la SCÈNE mesurée en JS (un `max-width: 55%` CSS se rapporterait à la petite colonne des outils), onglet gardé
  quand on replie ; face par face, la raison du dernier côté passe avant la liste des points. **Export** : `SceneEspaceSvg` dans le fond de la page blanche (`exportPptx.tsx`, image nette 1 920 × 1 080) ; notes :
  solide, objets et section en texte. Vérifications (30/11/2026) : `scripts/verif-projection/purs-p4.test.ts` (15 tests purs :
  repère et nommage, cavalière et arêtes cachées DA / DC / DH, vues, saisies, plan ∩ plan / droite ∩ plan / droite ∩ droite,
  cartes, hexagone RÉGULIER de IJK (milieux de [AB], [BC], [CG]) identique au moteur du générateur, triangle, rectangle, carré,
  trapèze, pentagone, face entière, vide / point, tétraèdre, face par face avec point d'appui (0 ; 6 ; 0), parties cachées,
  renommage A′) et `verif-traceur-3d.mjs` (70 vérifications, dsf 3 : menu, panneau, vues, rotation, zoom, objets, 4e sans équations, cube, section
  d'un coup / face par face, P glissé + Ctrl+Z, les quatre, cibles, rechargement, PowerPoint / PDF, plans et positions en 6e,
  870 × 400, deux écrans) ; suites d'avant relancées (`verif-gabarits-p1` compte maintenant « Espace (3D) » en dernier et
  trois pastilles « nouveau »). Correctifs du 30/11/2026 (81 vérifications) : figure (arêtes, points, noms, section) disjointe
  de la barre des vues en 1 280 × 720 (vue simple et les quatre) et en 870 × 400 (cube, puis un point posé), et de la petite
  barre en 870 × 400 ; aucune étiquette de point sur une droite / un vecteur ni sur une autre étiquette (cube + A′ + d + u + I,
  J, K, quadrilatères tournés comparés par SAT), A′ près de son point ; deux « droite d’intersection » (π₁ ∩ π₂, π₂ ∩ π₃) sans
  chevauchement, parallèles à leur droite et à moins de 75 px, la carte cachée cache son étiquette.
  **Surfaces z = f(x ; y) (08/12/2026)** (demande du professeur, construit directement ; `lib/projection/surfaces.ts` PUR,
  `components/projection/SurfacesEspace.tsx`). **Données** : champ FACULTATIF `Espace.surfaces` (`SurfaceEspace` : `nom` f, g…,
  `saisie` en x et y, `teinte` vif / feu / vert / violet, `domaine` [xmin, xmax, ymin, ymax] (défaut [−3 ; 3]²), `cache`,
  `params` + `animation` comme une courbe, `coupe` `{axe x | y | z, params.k, animation}`, `niveaux`, `points` `{nom, params.x,
  params.y, animation, tangent}`), toujours lu par `surfacesDe` (lecture tolérante : donnée abîmée ignorée) — une page SANS
  surface est relue et dessinée À L'IDENTIQUE (toute la nouveauté de `scene()` est gardée par « surfaces montrées » ; contrôlé
  contre la version d'avant : 100 scènes égales). **Saisie** : même champ (« Objets » et onglet « Surfaces », `lireSaisieEspace`
  autour de `lireSaisie`, inchangé) : « z = x² − y² », « f(x ; y) = sin(x)·cos(y) », « f(x,y) = … », l'expression seule
  (« x² − y² »), « P(1 ; 2) sur f » ; « z = x + y » (premier degré SANS paramètre) reste un PLAN comme avant (refusé en 4e) ;
  toute autre lettre que x, y = paramètre ; mode des angles de la page ; message clair, saisie gardée. Placer une surface
  ouvre l'onglet « Surfaces » (À LA FIN des onglets : Objets, Solides, Positions, Surfaces) : carte par surface (pastille du
  dégradé, KaTeX, œil, × qui retire aussi coupe et points), domaine en deux champs (« −3 ; 3 », `lireIntervalle`), curseurs
  des paramètres, « Couper par » aucune / x = k / y = k / z = k + curseur k, « Lignes de niveau », points (curseurs x et y,
  « z = f(1 ; 2) = −3 », case « Plan tangent en P » et son équation), « + Point sur f ». **Curseurs** : `LigneParametre` et
  `useTicAnimation` de `TraceurEnrichi.tsx` RÉUTILISÉS (exportés ; fonctions d'animation de `traceurEnrichi.ts` rendues
  génériques, `AvecParametres` = id, params, animation…) : la surface, sa coupe (k) et ses points (x, y) sont des objets à
  paramètres, animables ▶ (deux écrans : même valeur au même instant) ; comme au 2D, un cran de curseur n'ajoute pas
  d'entrée d'annulation (le reste : `modifier` → Ctrl+Z). **Dessin** (`preparerSurfaces` indépendant de la vue, puis
  `dessinerSurfaces`) : maillage 40 × 40 (24 × 24 pendant une animation, jusqu'à 60 au zoom ; `data-maillage` sur le SVG),
  cases coloriées selon la hauteur en 24 BANDES (chaque case raide découpée le long des lignes de niveau des bandes : jamais de
  dents de scie), ombre légère selon la pente, dessous plus sombre ; ordre du peintre par profondeur HORIZONTALE (exact pour un
  graphe ; le centre 3D se trompait sur les pentes plus raides que le regard) ; filet ≈ 10 lignes par direction dessiné
  par-dessus, parties vues seulement ; trous où f n'est pas définie, saute ou explose (percentiles 2–98 %, `facette` → null,
  jamais de facette géante). Index d'occlusion à l'écran (profondeur interpolée par triangle) : axes, droites et points cachés
  par une surface en pointillé, comme derrière un solide (`morceauxPar`, `morceaux` inchangé). Avec des surfaces : axes des deux
  côtés de l'origine, sans sol quadrillé, graduations « − » (pas selon la longueur dessinée, nombres jamais l'un sur l'autre).
  **Axe des z réduit** (`echelleZ`) : quand la hauteur dépasse 1,2 × le domaine (selle sur [−3 ; 3]² : z de −9 à 9), échelle
  ronde ½, ⅓, ¼, ⅕, 1/10 ou 1/20 appliquée à la PROJECTION de toute la scène (repère non orthonormé comme ex / ey du 2D ; vue
  ramenée au repère par (ox ; oy ; oz / sz) pour faces vues, parties cachées et profondeur ; une tangente reste tangente),
  jamais avec un solide ; écrite dans la légende (« axe des z réduit : échelle 1/3 »). Surface à paramètres : cadrage et
  échelle sur les hauteurs atteintes aussi aux bornes des curseurs — rien ne saute pendant l'animation (prix : figure plus
  plate pour un petit a). **Coupes** : courbe épaisse rouge SUR la surface (partie cachée en pointillé continu, primitive
  `ligne`), plan de coupe translucide ; x = k / y = k : équation « z = f(k ; y) » avec k remplacé, polynôme (degré ≤ 4)
  simplifié et coefficients exacts quand c'en est un (« z = −y² + 1 »), sinon l'expression substituée (« z = sin(1)·cos(y) ») ;
  z = k : « ligne de niveau f(x ; y) = k », marching squares (grille 160², segments reliés par `chainer`). Lignes de niveau :
  niveaux ronds réguliers (`niveauxReguliers`), parties vues. **Point** : z lu exact (`reconnaitre`) sinon ≈ au centième ;
  plan tangent par différences centrées, refusé si f n'y est pas dérivable (pointe), coefficients aimantés (fraction de
  dénominateur ≤ 12), « z = 2x − 4y + 3 » ou « z ≈ … » ; petit carré translucide (côté borné quand le plan est très penché).
  **Colonne de droite** (vue simple, `partagerCadre` : la figure se décale à gauche ; `cadreFigure` sert aussi aux poignées) :
  encart(s) « à plat » de la coupe en haut (repère orthonormé pour une ligne de niveau ; la courbe ENTIÈRE pour x = k / y = k,
  valeurs extrêmes écrites), points lus (« P(1 ; 2 ; −3) », plan tangent), légendes en bas (dégradé, z min / z max, « coupée »,
  échelle) — titres et équations en KaTeX posés sur la scène (`ColonneSurfacesHtml`, nets à l'export). **Export** : même scène ;
  notes du PowerPoint : expression et domaine, coupe et équation, niveaux, points et plans tangents (vrai « − »). **Palette
  compacte** (hauteur ≤ 460 px : téléphone paysage, 870 × 400) : les quatre onglets en une rangée au-dessus du contenu (il
  défile seul), cibles 44 px. Vérifications (08/12/2026) : `scripts/verif-projection/purs-surfaces.test.ts` (14 tests purs :
  saisies justes / illisibles / paramètres / point « sur f », maillage et trous (1/(x² + y²), √(1 − x² − y²)), échelle des z,
  coupes x = k, y = k exactes, ligne de niveau x² + y² = 4 ≈ cercle de rayon 2, P(1 ; 2) de la selle : z = −3 et plan
  z = 2x − 4y + 3, animation partagée, scène, cohabitation, conservation) et `verif-surfaces-3d.mjs` (59 vérifications, dsf 2 :
  saisie, rotation, vues, coupe x = k puis y = 1 + encart, curseur k au clavier, lignes de niveau, point + plan tangent, Ctrl+Z,
  œil, ×, deuxième surface animée (maillage allégé), rechargement, PowerPoint (notes) / PDF, 870 × 400 sombre, téléphone 844 × 390
  au doigt, deux écrans (animation et coupe au tableau), 0 erreur console) ; `verif-traceur-3d.mjs` compte maintenant quatre
  onglets (81 vérifications).
  **Relations F = G, modifier, panneau réduit (08/12/2026, « comme le traceur 2D »)** (demande du professeur ; module PUR
  `lib/projection/surfacesImplicites.ts`). **Relations** « z² = x² + y² », « x² + y² + z² = 9 », « x² + y² = 4 », « x²/4 + y²/9 +
  z² = 1 », « z² − x² − y² = 1 », « x = y² + z² » (et « S : … » nommée) : MÊME `SurfaceEspace`, champs FACULTATIFS `relation: true`
  + `domaineZ` (boîte d'office [−4 ; 4]³, trois champs x / y / z ; `saisie` garde les deux membres) — sans eux, rien ne change
  (surface-fonction d'avant relue telle quelle). Lecture (`lireSaisieEspace`) : ce qui n'est lu ni comme « z = f(x ; y) » (sans z
  à droite, inchangé) ni par `lireSaisie` (objet d'avant ; « ax + by + cz = d » SANS paramètre reste un PLAN, refusé en 4e comme
  avant ; « ; » = droite) devient une relation (`lireRelation`, un seul « = », lettres autres que x, y, z = curseurs ; noms S₁,
  S₂…) ; « z = 2z + x² » n'est plus une erreur (relation). **Dessin** : marching cubes dans la boîte (`maillerRelation` : grille de
  F − G par tranches de z, une compilation par z ; dans chaque cube, points de passage sur les arêtes reliés FACE PAR FACE — face
  ambiguë tranchée par son centre, même décision pour les deux cubes : pas de fente — en boucles, un polygone par boucle ;
  normale de Newell tournée vers F − G > 0 ; cube touchant un point non défini = trou) ; facettes coloriées selon la hauteur en
  24 bandes (z du centre), ombre selon la pente, face arrière plus sombre ; ordre du peintre par la profondeur 3D (avec une
  relation, les surfaces-fonctions aussi : une seule clé) ; filet = coupes régulières par x, y, z = constante ; index d'occlusion
  commun (axes, droites, points cachés en pointillé). Maillage (+ filet, coupe) GARDÉ EN MÉMOIRE (la vue tourne : seulement
  projeté ; sphère ≈ 19 ms par image comme une selle) ; 32 cubes par côté au repos, 16 pendant un geste ou une animation
  (`useVueEnMouvement` : 250 ms après le dernier changement de vue, ici ou sur l'autre écran), 20 dans « les quatre »
  (`data-maillage-relation`). Paramètres animés par les curseurs existants (« x² + y² = a·z² »). **Coupes** x ⁄ y ⁄ z = k
  (k parcourt la boîte) : marching squares dans le plan de coupe (`coupeRelation`, grille 120²), courbe sur la surface + encart
  « à plat » en repère orthonormé (`coupe.plat`) ; équation (`equationCoupeRelation`) : polynôme en (u ; v) reconnu
  (`polynome2`, degré ≤ 4 par lettre) écrit simplifié — constante positive à droite, termes positifs d'abord, entiers divisés
  par leur PGCD, fractions « \frac{x^{2}}{4} » (cône par z = 2 : « x² + y² = 4 » ; sphère par x = 1 : « y² + z² = 8 ») ; sinon la
  relation avec k remplacé ; « aucun point dans ce plan » si rien ne coupe. Point et plan tangent, lignes de niveau : seulement
  pour les surfaces-fonctions (carte : « non disponibles » ; « P(1 ; 2) sur S1 » → message). Notes PowerPoint : relation, boîte,
  coupe et équation. **Modifier** (objets tapés, surfaces, relations, plans, droites, points, points sur une surface) : crayon
  `.traceur-modifier` sur chaque ligne (Objets, Solides, Positions — qui ouvre l'onglet de la case) et sur un point posé ;
  expression d'une surface touchée (`.traceur-editer`) ; le texte revient dans la case (`texteEdition` : « A(2 ; −1 ; 1,5) »,
  « 1/3 », « J sur [BC], BJ = 1 », « d : A + k·u », « pi1 : x − 2y + z = 3 », « f(x ; y) = … », « S1 : … », « P(1 ; 1) sur f »),
  « Modifier » orange, ligne « Modifier … : Entrée remplace, Échap annule » + Annuler, crayon re-touché ou Échap (case ou panneau)
  = annuler, brouillon d'avant rendu ; état LOCAL au panneau (`Edition`), arrêté si l'objet disparaît. `modifierObjetEspace`
  (PUR) relit comme à la création (nom libéré : `contexteEspace(…, sauf)`, `surfacesSans`) : illisible / autre famille / boucle
  (« I dépend de A ») → message, saisie gardée ; sinon MÊME objet (id, nom, couleur, caché ; un vecteur « AB » suit ses points),
  ordre des objets refait si besoin (`ordonnerObjets` : chacun après ce qu'il utilise) — droites, plans, milieux, section,
  coupes et points d'une surface suivent seuls ; surface : id, teinte, domaine, coupe, niveaux, points gardés, paramètres de même
  nom gardés, nouveaux à `PARAMETRE_DEFAUT`, animation arrêtée ; fonction ↔ relation permis (nom suit la famille, points et
  niveaux partent). Écrit par `modifier` (`noterModif` + `remplacer`) : une étape d'annuler, deux écrans, conservation.
  **Réduire** (historique : depuis le 11/12/2026, « — » de la fenêtre et bande `BandeEspace`, voir « Traceur comme une
  application Windows ») : bouton `.espace-reduire` sous les onglets (liste en `display: contents`) → MÊME drapeau LOCAL
  `OutilsLocaux.traceurReduit` que le 2D (reste quand on écrit ou prend un outil ; le bouton 3D masque / rouvre la forme
  retenue) ; `PaletteEspaceReduite` (dans `.projection-blanc-outils`, à la place du panneau, ≤ 300 px, défile seule) :
  « Agrandir » (focus rendu à « Réduire »), × (masquer), liste des surfaces, plans et droites avec leur œil (annulable), curseurs
  (paramètres, k de la coupe, x et y des points ; `LigneParametre`, ▶ / ⏸) ; focus donné à la petite barre au clavier ; rien au
  tableau. Choix : l'axe des z réduit (`echelleZ`) s'applique aussi à une relation quand une surface-fonction très haute est sur
  la page (une sphère s'aplatit, l'échelle est écrite dans la légende). Vérifications : `purs-surfaces.test.ts` (19 tests :
  + lectures, sphère à 0,01 près et normales, cylindre, trous, coupes et équations, encart, scène, animation, conservation,
  notes), `purs-p4.test.ts` (19 tests : + textes remis et relus à l'identique, point A et sa droite, famille, boucle, ordre,
  plan, surface et point posé), `verif-surfaces-3d.mjs` (106 vérifications, dsf 2 : + cône, maillage allégé pendant le geste,
  coupe z = 2 → x² + y² = 4, sphère et axes cachés, crayon / Modifier / Entrée / Ctrl+Z / Échap, point A et (AB), réduire
  (liste, œil, curseur animé, Agrandir, focus), rechargement, téléphone 844 × 390 au doigt, deux écrans) et `verif-traceur-3d.mjs`
  (85 vérifications : + π₃ modifié depuis Positions, panneau réduit des plans).
  **Autres solides et sections d'un cône (11/12/2026, lot 1 des traceurs 3D)** (décision du professeur : toutes les
  propositions, livrées en trois lots ; module PUR `lib/projection/solidesEspace.ts`, intégré à `espace.ts`). **Solides**
  (même menu, onglet Solides, dimensions réglables, saisie jamais filtrée, message clair) : prisme droit à base RÉGULIÈRE à
  n côtés (`dims` [n de 3 à 8, côté, hauteur] ; ABC-DEF, ABCD-EFGH… : base du bas puis base du haut, A devant à gauche,
  B devant à droite), octaèdre régulier ([arête] ; carré du milieu ABCD, E en haut, F en bas), cylindre et cône ([rayon,
  hauteur] ; points nommés O, O′ / S, O), sphère ([rayon] ; O) — construits dans `lib/projection/` (les générateurs de 4e
  n'ont pas ces gabarits et restent intacts) ; cône DOUBLE ([demi-angle 5° à 80°, hauteur d'une nappe] ; sommet S à
  l'origine), PAS proposé en 4e. Les polyèdres passent par tout le mécanisme existant (arêtes cachées, section IJK d'un
  coup / face par face, nature). **Solides ronds** (`SolideCourbe`, `Resolu.courbe` ; `Resolu.solide` reste null) : surface
  ombrée = facettes VUES seulement (convexe : aucune ne se recouvre), peintes opaques dans un `<g opacity>` (primitive
  `groupe` : aucune couture), cylindre 48 bandes, sphère 18 × 36, cône double 2 × 4 × 40 recto-verso au peintre ; cercles des
  bases (moitié cachée en pointillé : vue si la base OU la surface voisine regarde l'observateur), génératrices du contour
  apparent, sphère : contour (grand cercle ⟂ à la vue — ellipse en cavalière) + équateur, axe / hauteur en pointillé fin ;
  points et droites cachés par le solide (`cacheParCourbe` : marge concave maximisée le long du rayon vers l'observateur).
  Les bords des solides ronds (`ligne` de rôle `arete-…`) comptent comme obstacles des étiquettes (les courbes de coupe des
  surfaces, non, comme avant). **Section exacte** (`sectionCourbe`) : contraintes (marge > 0 dedans), point le plus
  intérieur du plan (grille puis motifs 16 directions), 200 rayons par bissection, COINS insérés là où la contrainte active
  change (rectangle net) ; plan d'une base : la base ; plan tangent : point / génératrice ; vide ; bord caché en pointillé
  (normale de la surface qui le porte). Nature en mots (`natureSectionCourbe`, longueurs `texteLongueur` : « 2 », « √5 ≈ 2,24 »,
  « 2√3 ≈ 3,46 ») : « cercle de rayon … » (+ « (une base) »), « ellipse » / « ellipse coupée par une base / les deux bases »,
  « rectangle de 2√3 ≈ 3,46 sur 4 », cône : « triangle isocèle » (par le sommet), « morceau de parabole / d'hyperbole (fermé
  par la base) » ; message « le plan ne coupe pas le solide » / « touche … en un point » / « … le long d'une génératrice ».
  **Plan réglé** (nouvelle variante de `SectionEspace` : `{ regle: true, id, params: h, β, d, animation }`, `regleValide`) :
  plan qui coupe l'axe vertical du solide à la hauteur h, incliné de β (0° = parallèle à la base / ⟂ à l'axe ; normale
  (sin β ; 0 ; cos β) : il monte vers le fond, si bien qu'en cavalière on le voit presque de face et la courbe garde sa forme —
  incliner autour de x la montrait par la tranche), avancé de d vers l'observateur ; dessiné translucide dans la boîte du
  solide + marge (`plan-section`, sous le solide). Curseurs = `LigneParametre` du 2D (▶ animable : donnée `debut`, même instant
  sur les deux écrans ; un cran n'ajoute pas d'entrée d'annulation ; aussi dans le panneau réduit) ; bornes tirées du solide
  (`bornesRegle`, ajustées quand les dimensions changent). Solide rond : la case « Section par le plan » pose le plan réglé ;
  polyèdre : bouton « plan réglé » à côté de la case IJK (trois points + Entrée y reviennent ; octaèdre à mi-hauteur : carré).
  **Coniques** (cône double, `coniqueConeDouble`) : posé avec son « Plan sécant » et la nature (case cochée) ; t = k / (n·g(θ))
  sur 720 génératrices, morceaux gardés dans |z| ≤ H (bords trouvés par bissection) ; nature `natureConique(β, α)` : génératrices
  à 90° − α ; |β − (90° − α)| ≤ **`TOLERANCE_CONIQUE` = 0,25°** → parabole ; β ≤ 0,25° → cercle ; plus petit → ellipse ; plus grand
  → hyperbole (deux branches) ; plan par le sommet → « point (le sommet) », « droite (une génératrice) », « deux droites
  sécantes (deux génératrices) ». **Cran aimanté** (`aimanterRegle`, cône et cône double, jamais pendant une animation) : le
  cran de β le plus proche des génératrices vaut EXACTEMENT leur inclinaison (cône r = 2, h = 4 : le cran 63 donne 63,43° →
  parabole) ; pendant l'animation la parabole n'est dite qu'un instant (± 0,25°). Boîte de nature sur deux lignes (« section :
  une ellipse » + « plan incliné de 40° < 60° (génératrices) ») ; la figure du cône double se cadre dessous (`placeNature`) ;
  courbe épaisse orange, partie sur la face cachée en pointillé, région de chaque morceau (fermé par la corde du bord)
  translucide. **Lecture tolérante** : sorte de solide inconnue → ignorée (`solideValide`), plan réglé abîmé → pas de section,
  jamais une erreur ; page sans ces outils : 238 scènes d'avant identiques à la version précédente (comparées). **Export** :
  même scène ; notes « Plan sécant réglé (h = 2, β = 40°, d = 0) : ellipse (plan incliné de 40° < 60° (génératrices)) »,
  « Cylindre d'axe [OO′], rayon 2, hauteur 4 »… **Fluidité** (mesurée) : scène d'un solide rond avec section 3 à 6 ms (Node) ;
  dans le Chromium sans écran de la machine de vérification, animation de β 8 à 14 images par seconde (cône double 322
  polygones, sphère 326) contre 5,7 pour une surface z = a·x² − y² animée (1 715 polygones) ; pendant une animation, le
  panneau ne calcule que la nature (`natureSectionEspace`, sans dessin). Limites : le cône double ne cache ni droite ni point
  (non convexe) et une nappe ne cache pas l'autre ; un solide rond n'a pas de « face par face » ; le prisme est toujours à base
  régulière. Vérifications : `scripts/verif-projection/purs-solides.test.ts` (14 tests purs : prisme / octaèdre (carré
  médian), cylindre (cercle de rayon r, ellipse de demi-axes r et r / cos β, rectangle 2√3 × 4, génératrice, vide, base, ellipse
  coupée), sphère (√5, 2√2, point, vide), cône (cercle, ellipse, triangle, parabole, hyperbole, point, génératrice), cône
  double (4 natures, points sur le cône ET le plan, 3 dégénérés, détail), tolérance et cran aimanté, animation, parties
  cachées, NaN, O → O′, lecture tolérante, mesure) et `verif-solides-3d.mjs` (68 vérifications, dsf 2 : menu (4e sans cône
  double), prisme hexagonal (saisie « 7,5 » gardée + message), octaèdre (plan réglé, IJK), cylindre (cercle, ellipse, bord caché,
  rectangle), cône (cran aimanté → parabole), sphère (√3), cône double (cercle, ellipse, parabole, hyperbole, trois dégénérés,
  animation, rotation), conservation et rechargement, PowerPoint (notes) / PDF, deux écrans (même plan au tableau, animation),
  0 erreur console) ; `verif-traceur-3d.mjs` et `verif-surfaces-3d.mjs` relancés.
  **Ombre au soleil, trois plans, deux droites, patron, tour automatique (11/12/2026, lot 3 des traceurs 3D)** (propositions 3D
  3 à 7 retenues par le professeur ; module PUR `lib/projection/outilsEspace.ts`, intégré à `espace.ts` par `preparerLot3` ;
  panneaux `components/projection/OutilsEspace3D.tsx`). **Données** : quatre champs FACULTATIFS de l'élément `Espace` — `soleil`
  (`SoleilEspace` : curseurs `α` hauteur du soleil 15–80°, `θ` direction d'où vient la lumière 0–360° — 0° devant (x), 90° à
  droite —, `animation`, `construction`, `piquet` {x, y, h}), `systeme` (`saisies` : trois textes tapés, lus à chaque dessin),
  `deuxDroites` (`d` : deux `{ mode: points | vecteur, a, b }` tapés, `perpendiculaire`), `patron` (curseur `t` 0–100 %,
  `animation`) — et un champ FACULTATIF de la vue `PageBlanche.espace.tour` ({debut, vitesse}, `vueEspace.ts`). Lecture
  TOLÉRANTE (`soleilValide`, `systemeValide`, `deuxDroitesValide`, `patronValide`, `validerVueEspace`) : donnée abîmée ignorée,
  jamais une erreur ; une page sans ces champs est dessinée à l'identique (228 scènes témoins comparées à la version d'avant,
  `scripts/verif-projection/scenes-temoins.ts` lancé avant puis après le changement + `cmp`). Écrit par `modifier` (une étape
  d'annuler, deux écrans, conservation, export, compte, publication) ; un cran de curseur par `directEspace` (sans entrée
  d'annulation, comme le plan réglé). **Ombre au soleil** (onglet Solides, case « Ombre au soleil » ; sans solide : un piquet
  d'office) : construction EXACTEMENT celle du corrigé de gen41 (lu, jamais modifié) — pour chaque sommet hors sol X : pied X₀ (le
  coin de la base juste en dessous ; le centre O de la base pour le sommet S d'une pyramide, diagonales [AC], [BD] en pointillé ;
  O pour O′ / S d'un solide rond), rayon d ∥ aux rayons par X (orange, flèche), trace au sol d′ ∥ aux ombres par le pied (rose,
  pointillé), X′ = d ∩ d′ (vert, nommé X′) ; ombre du solide = enveloppe de la base et des ombres des sommets (gris translucide,
  contour vert) sur un sol clair ; solide rond : enveloppe des cercles projetés (sphère : ellipse). Piquet [P₀P] (pied (x ; y) et
  hauteur tapés, message clair sinon) : ombre de longueur h / tan α, écrite dans la boîte. Case « Traits de construction » : sans
  elle, l'ombre seule. Curseurs ▶ animables (donnée `debut`, même instant sur deux écrans) ; pendant l'animation, la figure se
  cadre sur toute la course du curseur (rien ne saute). Boîte d'information en haut à droite (`Scene.infos`, texte SVG : « ombre
  au soleil : hauteur α = 40°, direction θ = 240° », « ombre de [P₀P] : 3 / tan 40° ≈ 3,58 ») ; la figure se cadre dessous
  (`placeInfos`). Pas d'ombre portée SUR un autre objet (le sol seulement) ; avec le patron, l'ombre attend (message). **Trois
  plans** (onglet Positions, case « Trois plans (système 3 × 3) », PAS en 4e) : trois cases libres (« π1 : … » facultatif,
  `lireEquationPlan` d'avant ; illisible → message sous la case, saisie gardée), exemples « un point · une droite · prisme ·
  parallèles », système en KaTeX ; rang calculé en FRACTIONS EXACTES (BigInt, `versQ` : dénominateur ≤ 10 000 ; sinon calcul
  numérique) : « un seul point commun » I(−1/6 ; 5/6 ; −1/6), « une droite commune » (x ; y ; z) = (2 ; 1 ; 0) + k(1 ; 0 ; −1)
  (direction entière première ; « (π₁ et π₂ confondus) »), « aucun point commun » (« π₁ et π₂ sont parallèles (distincts) », « les
  plans se coupent deux à deux selon trois droites parallèles (prisme) », « les trois plans sont parallèles »), « un plan commun »
  (confondus) — dans la boîte et le panneau. Dessin : boîte [−b ; b]³ (b = 5, agrandie pour montrer le point), axes des deux côtés
  de l'origine (mécanisme des surfaces), plans translucides π₁ π₂ π₃ (couleurs des plans), intersection SURLIGNÉE (point entouré
  « I », droite épaisse « droite commune » le long, plan au contour épais). **Deux droites** (onglet Positions, toutes les années) :
  chaque droite par deux points ou par un point et un vecteur (« A » = un point de la page, « (1 ; 0 ; 2) », « M(1 ; 0 ; 2) » nomme le
  point ; vecteur « (1 ; 2 ; −1) », « u(…) », « AB ») ; « Exemple du cours : (AB) et (CG) du cube » (pose le cube s'il manque).
  Position (`positionDeuxDroites`) : sécantes (point I entouré), parallèles (distance), confondues, gauches : perpendiculaire
  commune [HK] (rouge, angles droits marqués aux deux pieds, H sur d₁, K sur d₂, coordonnées dans le panneau), distance EXACTE si
  simple (`racineQ` : « 4 », « 2√6/3 ≈ 1,63 », « 4√2 ≈ 5,66 ») sinon « ≈ » — dans la boîte et le panneau (pas sur la figure : elle
  touchait le nom de H) ; case « Perpendiculaire commune et distance ». Droites coupées à une boîte qui contient leurs points,
  parties cachées par le solide en pointillé (`coupe`), noms « d₁ », « d₂ » (texte « d_1 » : indice rendu par `Primitives`).
  **Patron** (onglet Solides, case « Patron (dépliage animé) » ; grisée pour la sphère et le cône double, avec la raison) : le
  solide posé est dessiné DÉPLIÉ à t % (à la place des arêtes ; section et plan réglé ignorés). Polyèdres (`deplierPolyedre`) :
  arbre des faces (`arbrePatron` : croix latine du cube et du pavé — le dessus attaché à la face arrière —, étoile de la pyramide et
  du tétraèdre, bande du prisme coupée en deux de part et d'autre de la face avant avec les deux bases de part et d'autre de cette
  face, octaèdre : deux éventails autour de BCF) ; chaque face tourne autour de l'arête commune avec sa mère de t·(angle entre
  leurs normales extérieures), la face racine se couche au sol (octaèdre : autour d'un axe horizontal par F) ; faces ombrées
  (ordre du peintre), une étiquette par PLACE de sommet (14 pour la croix du cube). Cylindre (`deplierCourbe`, t de 0 à 60 % :
  la surface latérale se déroule — arc de courbure (1 − s)/r tangent à la base devant —, le couvercle bascule autour de sa
  tangente ; 60 à 100 % : tout se couche vers l'observateur autour de la tangente de la base) → rectangle 2πr × h + deux disques
  tangents de part et d'autre ; cône : la surface latérale s'ouvre sur son plan tangent le long de la génératrice avant (demi-angle
  de β₀ à 90°) puis se couche → secteur de rayon g (aire πrg) + disque. Facettes et bords triés ENSEMBLE (disques en éventail) dans
  un groupe translucide. Cadrage sur tout le dépliage (0, 25, 50, 75, 100 %). Vue « dessus » : le patron en vraie grandeur (en
  cavalière, une face inclinée à 45° se voit parfois par la tranche). **Tour automatique** : bouton « ⟳ tour » au bout de la barre
  des vues (`aria-pressed`) : vue libre qui tourne de 9° par seconde autour de l'axe vertical, à partir de l'angle de la vue
  actuelle ; DONNÉE `tour: {debut, vitesse}` (θ(t) = θ + vitesse·(t − début), `vueAuTemps`) : les deux écrans montrent le même angle
  au même instant ; un toucher / un glisser sur la figure l'arrête (`arreterTour` : vue figée à l'angle atteint, sur les deux
  écrans), le bouton le relance, choisir une autre vue l'arrête ; le zoom (molette, −, +) le garde ; la scène suit à chaque image
  (`useInstantAnime`). Panneau réduit : curseurs α, θ (☀) et t du patron. **Export** : même scène (boîtes comprises, patron et
  tour à l'instant de l'export) ; notes `notesLot3` (PowerPoint) et même texte invisible en bas de la page du PDF (`pourPdf` : α →
  « alpha », θ → « theta »). **Fluidité** (Node, 40 scènes) : ombre du cube 3,9 ms, de la sphère 5,3 ms, patron du prisme
  hexagonal 7,7 ms, du cylindre 0,7 ms, trois plans 1,1 ms par scène. Limites : ombre au sol seulement (ni sur le solide, ni
  d'un objet sur l'autre) ; un patron classique par solide (pas de choix entre les 11 patrons du cube) ; pas de patron pour la
  sphère et le cône double ; « Trois plans » absent en 4e. Vérifications : `scripts/verif-projection/purs-lot3-3d.test.ts`
  (12 tests purs : ombre d'un segment vertical = h / tan α, construction du corrigé et contour du cube, pied O de la pyramide,
  aire de l'ombre d'une sphère, système exact (point, fractions, droite, confondus, parallèles, prisme, plan, irrationnels),
  saisies et messages, droites gauches du cours (HK = 4, pieds B et C ; (AG), (BD) : 2√6/3), sécantes, parallèles 4√2, confondues,
  patrons (superposés à 0 %, aires conservées, au sol et sans chevauchement à 100 % pour 8 polyèdres, rectangle 2πrh, secteur πrg),
  tour (angle à l'instant t, arrêt, lecture), scène et boîtes, animations au même instant et cadrage fixe, lecture tolérante,
  notes, mesure), `scenes-temoins.ts` (228 scènes d'avant identiques) et `verif-outils-3d.mjs` (67 vérifications,
  dsf 2 : chaque outil, animations, Ctrl+Z, saisies illisibles gardées, tour arrêté / relancé, rechargement, PowerPoint / PDF relus, deux écrans, 0 erreur console) ; `verif-solides-3d` (68), `verif-traceur-3d` (85 : la barre des vues finit par « ⟳ tour »), `verif-surfaces-3d` (106) relancées.
- **Copier sur une page blanche** (P4, `lib/projection/morceaux.ts` PUR + `Copier.tsx`) : outil « Copier » (X) à gauche du
  stylo (barre du bas, vue du professeur ; `OutilsLocaux.copier`, range le stylo, plus de « diapo suivante » au clic ; sur
  l'écran blanc il revient d'abord à la diapo). Rectangle (d'office, 4 poignées) ou lasso ; reste assombri ; barre
  « Rectangle · Lasso | Copier · Coller sur une page blanche · × » ; Échap efface puis range. « Coller sur une page
  blanche » = `ouvrirNouvellePage()` (nouvelle page de cette diapo, au dernier fond, ouverte aussitôt) + `Morceau` sélectionné ;
  « Copier » seul garde la copie (`localStorage` `projection:presse-papier`, try/catch) : bouton « Coller » de la petite barre.
  Un `Morceau` garde sa SOURCE (clé de diapo, étape de révélation, cadre, lasso) : redessiné depuis la diapo (`<Diapo
  mode="vignette">` découpé, `transform: scale`) — net à tout agrandissement, jamais une photo ; diapo absente de la sélection :
  message. Repères : « n pages blanches › » en haut à droite de la diapo (pages ÉCRITES ; rouvre la dernière vue ; masqué
  avec la barre, jamais sur l'écran de la classe) + pastille « n » sur le bouton Écran blanc (barre et vue du professeur,
  `usePagesEcrites`) ; pointillé d'origine du morceau 4 s au retour sur la diapo ; « Page blanche de « L'essentiel · … » » en
  haut à droite d'une page qui contient un morceau. Annuler retire d'abord le dernier trait, puis l'agrandissement, puis le
  morceau. Export : juste après la diapo d'origine.
  **Retours du 02/12/2026 — copier l'énoncé du générateur projeté** : avant, « Copier » / « Coller sur une page blanche »
  ne faisaient RIEN sur un générateur projeté (page d'annotation `x:…`, pas `d:…` : aucune diapo à redessiner, aucun
  message — l'outil restait « bloqué au sein du générateur »). Désormais (`lib/projection/instantane.ts` + `copieGenerateur.ts`) :
  même geste (rectangle ou lasso, « Copier », « Coller sur une page blanche », « Coller » de la petite barre plus tard), la
  zone est figée en **instantané HTML/SVG** lu dans l'iframe (même origine) au moment de la copie — l'énoncé change d'un
  exercice à l'autre, une source vivante n'aurait pas de sens. Jamais une photo : chaque bloc touché par la zone est
  recopié à sa place, son style figé EN LIGNE (comparaison propriété par propriété, liste `PROPRIETES`, avec la copie seule
  dans un conteneur remis à zéro — seules les différences sont écrites ; les feuilles du générateur ne sont pas chargées
  dans la projection) ; KaTeX garde ses classes et ses styles en em (sans le MathML caché), le SVG ses attributs ; fonds et
  bords des cadres coupés repris ; une image ou un canvas du générateur (rare) devient une image `data:`. `Morceau.generateur`
  (facultatif : `html`, `w`, `h` en px CSS du générateur, `fond`, `gen`, `texte` lisible) ; `source` = diapo « S'entraîner »,
  `cadre` = zone dans la scène (ramenée à la partie visible de l'iframe). Affichage `DessinInstantane` : `.instantane`
  (`all: initial`, descendants `all: revert !important` hors KaTeX / SVG, styles affichés en `!important`) — identique à
  l'écran, chez la classe et dans l'export. **Sécurité** : nettoyé à la copie ET à chaque affichage (`preparerHtml`,
  `DOMParser` inerte) : balises / attributs en liste blanche, jamais `<script>`, `<iframe>`, `<a>`, `on*`, lien hors `#id`
  (ids préfixés par instantané), `url()` seulement `#id` / image `data:`, pas d'`expression`, d'échappement, de
  `position: fixed`. Taille : ≈ 7 ko pour l'énoncé de gen7 (limite 600 ko, sinon « Zone trop chargée… ») ; presse-papier
  `localStorage` et conservation IndexedDB comme avant. La page blanche ouverte cache le générateur (`blanc` : il reste
  monté, saisie gardée) ; B / Écran blanc y revient tel quel. Zone hors de l'iframe : « La zone choisie est en dehors du
  générateur. » Pas de pointillé d'origine sur la diapo pour un tel morceau. Sur le générateur, la barre de copie sans
  cadre se place EN BAS (l'énoncé, en haut, reste visible ; jamais sous la petite barre du générateur) et le repère « n pages
  blanches › » sous l'en-tête du générateur (« Étape k / n » reste lisible). **Deux écrans** : sur la fenêtre projetée, tout
  marche comme sur un écran ; depuis la vue du professeur (pas de générateur chez lui), l'outil demande un APERÇU figé de
  l'écran de la classe (`copie-demande` / `copie-reponse` sur le canal de la projection, `useRepondreCopies` dans la fenêtre
  des diapos ; 6 s sans réponse : « L'écran de la classe ne répond pas : copiez directement sur la fenêtre projetée. »), posé
  sous la sélection ; « Copier » redemande la zone exacte à la fenêtre projetée. Export : le morceau dans la page blanche
  (image nette), son texte en notes du PowerPoint (« Énoncé copié du générateur gen7 : … ») et en texte invisible du PDF.
  Vérifications : `scripts/verif-projection/purs-copier.test.ts` (10 tests purs : nettoyage, lecture tolérante, Coller) et
  `verif-copier-generateur.mjs` (79 vérifications : 1 280 × 720 complet, 1 024 × 768, sombre, copie piégée neutralisée, deux
  écrans avec aperçu). `commun.mjs` lit `PORT_VERIF` (plusieurs vérifications en même temps sur la machine).
- **Toile effacée** : un pixel est relu après le repeint d'un changement de page (`Tableau.tsx`) — dans Chromium sans
  écran, le dernier trait de la page quittée restait sinon affiché sur la suivante (constaté avec le code d'avant aussi).
- Vérifications (28/11/2026, `scripts/verif-projection/` : `verif-ecran-blanc.mjs`, `verif-deux-ecrans.mjs`,
  `verif-tailles.mjs`, outils `commun.mjs`) : build de test + faux client connecté (`scripts/verif-espace/`), 6e « Les
  coniques » et 4e « Fonction du second degré » : copier (rectangle, poignées, collage, agrandissement, annuler, repères,
  pointillé), 4 gabarits remplis (clavier, stylo, + ligne, droite et ses couleurs mesurées), paramètres animés, tangente,
  aire, points, rechargement, PowerPoint et PDF relus ; deux écrans (copie, gabarit, animation vue au tableau, repères
  absents chez la classe) ; 1 280 × 720, 1 920 × 1 080, 1 024 × 768, 870 × 400, thème sombre — 83 + 18 + 95 vérifications,
  0 erreur console. `useCompacte` revient à la disposition normale avec 8 px de marge (sinon va-et-vient sans fin quand la
  hauteur offerte égale presque le contenu). Limite : à 870 × 400, le panneau du traceur avec des curseurs défile (depuis le
  02/12/2026, « Réduire » le remplace par les curseurs seuls, entiers sans défilement).

**Vérifications** (24/11/2026, dossier de travail `projection/` : `verif.mjs`, `verif-prod.mjs`,
`compter_pptx.py`, `comparer_prerendu.py`) : build de test (`NODE_ENV=development vite build --mode test`
+ faux client connecté / `anonyme`) sur 4e ch. 6 (§ 6–11, 24 diapos), 5e ch. 3 (§ 3, 14 diapos) et 6e
ch. 1 (§ 4 avec démonstrations et ateliers, 26 diapos), 1 280 × 720 et 1 920 × 1 080 : chaque diapo et
chaque étape de révélation mesurée (aucun texte hors de la zone de contenu, 0 `.katex-error`, fond
clair, aucun corps de texte sous 28 px), révélation pas à pas, stylo / gomme / effacement au changement
de diapo, minuteur, écran blanc, vue d'ensemble (G, Échap, vignette → diapo), Page préc., barre masquée
après 3 s, aucun raccourci hors projection ; deux écrans (deux pages : navigation et révélation dans
les deux sens, stylo du professeur reproduit au tableau, minuteur partagé) et fenêtre bloquée (repli
+ message) ; lanceur iPhone 13 clair / sombre (diapos claires en sombre, pas de défilement horizontal,
cibles ≥ 36 px) ; PowerPoint des trois chapitres (python-pptx : même nombre de diapos qu'à l'écran,
une image + des zones de texte + des notes par diapo ; rendu LibreOffice relu) — 1 062 vérifications,
0 erreur console. Build de PRODUCTION, visiteur sans session : aucun bouton, lanceur et route gardés
(20 vérifications). Pré-rendu : texte, balises méta et JSON-LD des 24 pages identiques à avant.
Piège trouvé : un `BroadcastChannel` créé dans un `useMemo` et fermé au démontage se tait sous
StrictMode (démontage / remontage simulé) — créer et fermer le canal dans le MÊME effet.
Outils (24/11/2026, dossier de travail `projection-outils/` : `verif-outils.mjs`, `test-calc.ts`) : Vite
de développement + faux client connecté, 4e ch. 6, 1 280 × 720 et 1 920 × 1 080 — fluo (multiply, gomme
qui l'efface), 3 épaisseurs croissantes, annuler (bouton, Ctrl+Z, arc, étiquette), retour sur une diapo
annotée identique au pixel près, équerre déplacée + tournée (cran à 30°) + trait aimanté (direction =
celle de l'équerre à 0,01° près malgré un tracé en zigzag), compas sur quadrillage (centre aimanté,
« r = 6 carreaux », arc de 90°), repère, calculatrice (8 × sin(40) ÷ sin(65) en DEG ≈ 5,673 901 241,
écho sin(40°), saisie « 2 + abc » gardée avec message, √(12)÷3 exact 2√3/3, mode ≈), épingler +
déplacer ; deux fenêtres (prof + diapos) : trait écrit avant l'ouverture reçu, fluo, équerre (position),
compas, calculatrice, épingle, « Masquer à la classe », annuler, trait du tableau vu chez le
professeur, repère partagé — 78 vérifications, 0 erreur console. Pièges : un `div` en
`position: absolute; left: 50%` + `translateX(-50%)` plafonne sa largeur à la moitié du parent (les
palettes passaient sur deux lignes) — `left/right` + `align-items: center` ; la vue du professeur
change de taille quand la palette s'ouvre : recalculer les coordonnées d'écran après coup.
Tracer à l'équerre (25/11/2026, dossier de travail `equerre-tracer/` : `verif-equerre.mjs`) : Vite de
développement + faux client connecté, 4e ch. 6, 1 280 × 720 et 1 920 × 1 080 — stylo rangé : trait droit le
long de l'hypoténuse malgré un tracé en zigzag (couleur / épaisseur du stylo, même diapo), simple appui = rien,
glisser ailleurs = déplacer, curseur au survol, Ctrl+Z ; « Droite » touchant les bords de la diapo ; côtés
de l'angle droit perpendiculaires (90,000°) passant par le sommet ; cadenas : glissée le long de la 1re
droite puis 2e perpendiculaire parallèle, poignée verrouillée sans rotation ; trois parallèles à 30°
(écarts de 70,0 px, segments −4,5 → 4,5) ; repère « 2,5 carreaux » / « 3 u » pendant le tracé et retiré
au relâchement ; gomme prioritaire ; pages séparées. Doigt (CDP) : trait sur le bord, déplacer, toucher
sans glisser = rien, jamais de diapo suivante. Deux fenêtres : repère et longueur vus au tableau pendant
le tracé du professeur, trait reçu, Droite / cadenas partagés, droite du tableau reçue chez le
professeur, Ctrl+Z — 63 vérifications, 0 erreur console ; `verif-outils.mjs` repassé (77 + 1 : son
repère d'écran du professeur, pris avant l'ouverture de la palette de l'équerre, est à recalculer).

Projection annotée (27/11/2026, dossier de travail `projection-annotee/` : `verif.mjs`, `lanceur.mjs`,
`sombre.mjs`, `test-traceur.ts`, `info_pptx.py`) : Vite de développement + faux client connecté, 4e ch. 6
(§ 6 et 11, 24 diapos), 1 280 × 720 — un écran : 3 diapos annotées (stylo, fluo, résultat épinglé), 3 pages
blanches (uni, quadrillé, repère avec x² − 2x − 3 et 1/(x − 2) : asymptote non reliée, zéros exacts, 3
intersections « ≈ »), saisie illisible gardée, échelle x = 2 (graduations, courbes recalculées), Ctrl+Z, ×,
Page préc. / suiv., suppression confirmée, B → dernière page vue, → referme, rechargement → TOUT revient,
palette et résumé, PowerPoint (27 diapos : pages blanches après la diapo 2, fond / fluo / textes / stylo)
et PDF (27 pages 720 × 405, texte sélectionnable, ≈ 2,8 Mo) relus (LibreOffice + `pdftoppm`), Quitter →
boîte, Nouvelle séance → tout part (après rechargement aussi), lanceur ; deux écrans : trait, pages,
courbe et extremums (π/2 ; 1) reçus au tableau, trait du tableau reçu, troisième fenêtre qui reçoit tout,
Page préc. du professeur, Télécharger et Quitter de la vue du professeur — 77 vérifications, palettes dans
l'écran, cibles ≥ 44 px (nouveaux contrôles), 0 erreur console ; export SANS annotations depuis le lanceur
(4e ch. 1 § 1 : 25 diapos comme avant, une image chacune, PDF 25 pages) ; thème sombre (palettes et boîte
claires) ; `verif-p3.mjs` de `projection-3/` repassé (111 / 112 : l'échec restant est une course du
curseur de la calculatrice déjà présente — touche à l'écran puis frappe immédiate, caret replacé dans un
`requestAnimationFrame` — reproduite 1 fois sur 3, sans lien avec ce chantier).

Retouches du 25/11/2026 (dossier de travail `projection-3/` : `repro-calc.mjs`, `repro2.mjs`,
`ateliers.mjs`, `verif-p3.mjs`, `pptx.mjs`, `lire_pptx.py`) : Vite de développement + faux client
connecté, 1 280 × 720 et 1 920 × 1 080. Reproduction d'abord (souris / doigt CDP, un et deux écrans : le
« = » à l'écran marchait ; « 3*4= » au clavier et la frappe sans focus échouaient). `verif-p3.mjs` —
calculatrice : focus à l'ouverture, bouton désactivé + infobulle, « 3*4= », touche puis clavier,
épingler sans « = », frappe hors du champ, saisie illisible gardée, punaise (gardée à sa place sur
3 diapos et à l'écran blanc, fermée sinon), doigt (pas de focus forcé, 7 × 6 + Épingler) ; × : caché /
survol, 44 px, glisser intact, retrait, Ctrl+Z remet puis retire ; deux écrans : résultat et étiquette
reçus, × absent au tableau, × ≥ 44 px dans la vue réduite, retrait et Ctrl+Z des deux côtés, punaise
partagée ; atelier « choisis la bonne piste » en `cote`, curseur manipulé souris ET doigt sans changer
de diapo, plein écran (zoom plus grand, barre masquée au milieu / revenue en bas, bouton, Échap), deux
écrans (bouton du professeur, plein écran retombé au changement de diapo) ; ordre ateliers → vidéos →
S'entraîner → Teste-toi, QR décodé par jsQR = adresse publique, « Ouvrir le générateur » en nouvel
onglet sans quitter la diapo, vidéo chargée au clic seulement (youtube-nocookie, lecteur ≥ 55 % de la
largeur), vidéo sans identifiant, deux écrans (lecture sur l'écran cliqué) ; 0 erreur console.
PowerPoint (4e ch. 1 § 1) : 25 diapos comme à l'écran, une image chacune, liens cliquables YouTube et
générateurs, atelier exporté en disposition `cote`.

**Outils par-dessus — exercice au tableau (le vrai générateur depuis le 01/12/2026), vidéo, points de participation** (chantier O, maquettes P1, P5, P6 validées
le 28/11/2026 ; vérifications : `scripts/verif-projection/` — `outils-o.mjs` + `outils-o-p5.mjs` + `outils-o-p6.mjs`,
`purs-o.test.ts`). Tout le code est dans le morceau chargé à la demande de la projection (le paquet
principal n'a pas bougé) ; rien n'est envoyé au serveur.
- **« Projeter un exercice » = le VRAI générateur** (décision du professeur du 01/12/2026, « Remplacer » : la version
  papier P1 du 28/11/2026 — énoncé en grand, corrigé ligne par ligne, « Montrer la réponse », « Laisser chercher », registre
  des adaptateurs chargé à la demande — est RETIRÉE ; `ExerciceTableau.tsx`, `lib/projection/exerciceTableau.ts` (pur),
  `exercice-tableau.css`, côté générateur `entrainement/components/projectionGenerateur.ts`) :
  - **Bouton** à côté de « Ouvrir le générateur ↗ » (diapo « S'entraîner », mode direct, `ContexteExerciceTableau`) pour TOUT
    générateur de CE site (`estGenerateurMigre`), jamais pour un générateur resté chez plateforme-maths. Il ouvre le
    générateur PAR-DESSUS la diapo, dans la scène (pas de nouvelle diapo dans la liste) : `EtatProjection.exercices[cléDiapo]`
    (`PageExercice` : `id`, `gen`, `n`, `essai`, `etape`, `total`, `taille`) + `exercice` (id ouvert ; retombe à null en
    changeant de diapo ; l'écran blanc le CACHE sans le fermer — `pageExerciceOuverte` vs `pageExerciceCourante` —, la saisie
    reste). Échap (après avoir rangé le stylo, et aussi depuis l'iframe hors dialogue du générateur) ou « Fermer » referme.
    → / Espace ne changent pas de diapo tant qu'il est ouvert. Conservé (`DonneesAnnotations.exercices`), effacé par
    « Nouvelle séance ».
  - **Iframe de même origine** vers la route réelle `/entrainement/<niveau>/<id>?projection=1` (`SceneGenerateur`) : on fait
    l'exercice comme un élève (saisie, Aide, Je bloque, Valider, écrans, corrigé du générateur). `EntrainementPage` lit
    `projection=1` : pas de « ‹ » ni de « Aa » dans `BarreGenerateur` (prop `projection`, grille `.gen-barre-projection` de
    `confortLecture.css`), pas de « Revoir le cours » / « Voir ma progression » dans `FinExercice` (`sansLiens`), rien noté
    dans « Ma progression » ; puis charge À LA DEMANDE `projectionGenerateur.ts` (paquet principal inchangé) : `<html
    data-projection-generateur>` (les aides de lecture se taisent), thème CLAIR + réglages de lecture du site (attributs de
    la page seulement, réglages gardés du professeur jamais écrits), et `postMessage` (même origine) de l'écran affiché
    (« Étape k / n », calcul de `BarreGenerateur`) et de l'exercice en cours (`essai` + 1 : bouton « Nouvel exercice… »
    touché, puces remises à zéro, appli remontée ; un même geste compté une fois, 1,5 s). En-tête du site, barre du bas, « ? »
    et visite n'existent déjà pas dans un générateur. Aucun `App*.tsx` touché, `SelecteurVarianteDev` intact. Service
    worker : `miseAJourSite.ts::enProjection` vaut aussi pour `?projection=1` (jamais de rechargement de l'iframe en séance).
  - **Lisibilité** : l'iframe est rendue sur 1 280 / k × (720 − bas) / k px puis agrandie ×k (`transform`, pointeurs exacts,
    figures et champs agrandis avec le texte) ; **A− / A+** dans la petite barre, `TAILLES_GENERATEUR` 100 / 115 / 130 / 150 /
    175 / 200 %, **130 % d'office** (la taille du dernier exercice de la diapo est reprise). Choix plutôt que la taille du texte
    du lot G : elle n'agrandit que le texte (figures, champs, boutons restent petits) et s'écrit dans les réglages du site. Le
    bas de la scène caché par la barre de la projection (56 px réels) est laissé libre : [Aide][Valider] du générateur
    restent cliquables au-dessus. Le contenu de l'iframe défile s'il dépasse.
  - **Écrire / manipuler** : un outil de dessin pris (`enDessin` : stylo, surligneur, gomme, formes, compas, texte, copier)
    → `.exo-generateur.en-dessin` (iframe `pointer-events: none`, focus rendu à la projection) : la couche d'annotations capte
    tout, le générateur ne reçoit rien ; sinon clics et frappe vont au générateur. Petite barre (place et style de celle de
    l'écran blanc, masquée avec la barre du bas ; pictogrammes seuls sous 1 100 px) : **Fermer** · **Manipuler | Écrire**
    (l'un ou l'autre pressé ; Échap range le stylo, S le prend) · **A− 130 % A+** · **Un autre exercice** (nouvel exercice,
    page vierge, l'iframe repart). Barres de la projection : réveillées par la souris près du haut ou du bas du générateur
    (15 %), pas au milieu (elles se masquent et laissent voir la barre du générateur).
  - **Pages d'annotation par écran** : `x:<id>` (premier écran du premier exercice), `x:<id>:e<essai>-<écran>` ensuite
    (`clePageDe`) : l'écran suivant donne une page vierge, l'écran blanc puis retour retrouve les traits (un générateur ne
    revient jamais à un écran précédent). « Nouvel exercice » du générateur ou « Un autre exercice » → page vierge.
  - **Deux écrans** : l'état est partagé ; le générateur tourne SEULEMENT dans la fenêtre projetée (celle que voit la classe)
    — deux générateurs auraient deux saisies différentes montrées comme identiques. Vue du professeur : cadre clair
    `CadreGenerateurAilleurs` « Le générateur est ouvert sur l'écran de la classe » (exercice n°, étape suivie, « Fermer le
    générateur »), annotable comme une diapo (traits synchronisés, même page par écran) ; « Au tableau » (générateur, étape) à la
    place de « Suivante » ; boutons du bas « Fermer le générateur » / « Un autre exercice » ; A− / A+ pilotent l'écran de la classe.
  - **Séance P1 gardée** : `pageExerciceDepuis` lit une ancienne page (`code`, `pas`…) comme un exercice au premier écran — rien
    ne casse ; ses traits de l'énoncé (`x:<id>`) partent à l'export, ceux du corrigé (`x:<id>:<k>`) sont ignorés.
  - **Export annoté** : une page « Exercice du générateur — titre » par écran annoté (fond blanc + titre, traits par-dessus ;
    pas de capture de l'iframe) — `export-pipeline.md`. Résumé / boîte « Quitter » : « n pages d'exercice du générateur ».
  - **Écran du générateur figé sous les traits** (10/12/2026, retour du professeur : « ce générateur projeté ainsi que les
    annotations dessus n'apparaissent pas dans les diapos que je partage avec les élèves » — la page `x:…` montrait des traits
    sur du vide) : chaque écran ANNOTÉ garde un instantané de TOUTE la partie visible de l'iframe, par le mécanisme de
    « Copier » (`copierDuGenerateur` sur la scène entière → `capturerZone` : styles figés en ligne, KaTeX, SVG, champs
    devenus inertes avec la réponse tapée en `value` et dans le texte lisible, nettoyé). `EcranGenerateur` (`cadre` = zone de
    l'iframe dans la scène, A− / A+ et réserve du bas compris ; `inst` ; `t`) dans `MagasinAnnotations.ecrans` par clé de page,
    `DonneesAnnotations.ecrans` (FACULTATIF : absent = données d'avant, relues et affichées à l'identique ; `valider` /
    `validerEcrans` / `ecranDepuis` : clé `x:…` seulement, donnée abîmée ignorée ; seulement les pages ÉCRITES). Rendu :
    `ScenePageGenerateur` (`ecran`) dans « Revoir le cours », le PDF publié et l'export annoté ; sinon fond blanc + titre.
    **Quand** (`components/projection/instantanesEcrans.ts`, monté dans `VueDiapos` seulement) : 700 ms après le dernier
    changement des annotations de l'écran affiché (jamais pointeur enfoncé dans cette fenêtre) ; tout de suite AVANT qu'un clic
    ou Entrée n'atteigne le générateur si l'écran a changé depuis (trait en attente ou frappe dans un champ : écouteurs en
    capture posés dans l'iframe par `SceneGenerateur`, prop `interaction`) — « Valider » fige l'écran avec les réponses ; une
    dernière fois AVANT de le quitter par la projection (Fermer, Un autre exercice, écran blanc, autre diapo :
    `projection.surChangement`, appelé avant que le nouvel état soit posé, local ou reçu). Le passage à l'écran suivant DANS
    le générateur n'en déclenche pas (l'iframe le montre déjà quand il est signalé). Écran sans trait : rien. Gomme / Annuler
    / effacer : refigé, ou oublié si la page est vide. **Deux écrans** : la capture se fait dans la fenêtre projetée (traits de
    la vue du professeur reçus par le canal habituel) ; l'écran figé part par son PROPRE message `ecran` (et dans la réponse
    `annotations` à une fenêtre qui s'ouvre) — jamais dans `EtatProjection`, diffusé en entier à chaque changement. La vue du
    professeur le conserve, l'envoie au compte (empreinte : comptée seulement s'il y a des écrans) et le publie. **Taille**
    (mesurée) : écran de gen7 ≈ 27 ko de HTML / 3,6 ko compressé, de gen12 (figure SVG) ≈ 72–86 ko / 23–28 ko ; tâche longue
    de capture ≈ 55 ms. Budget `BUDGET_ECRANS` = 2,5 Mo de HTML par séance (≈ 90 écrans de gen7, ≈ 30 de gen12 ; ≈ 1,1 Mo
    encodé au plus, sous les 2 Mo de 0020) : au-delà, les plus anciens retombent au fond blanc + titre, les traits restent.
    Sécurité : nettoyé à la capture ET à chaque affichage (`preparerHtml`), maintenant montré à des élèves sans compte.
    « Nouvelle séance » efface tout. Pas de migration. Capture `capturerZone` corrigée au passage : un descendant FIXE (barre
    [Aide][Valider]) est copié à part à sa place dans la zone (il sortait du cadre). Vérifications :
    `scripts/verif-projection/purs-ecrans-generateur.test.ts`, `verif-generateur-publie.mjs` (gen7 deux écrans du générateur,
    A+, export, publication, élève ordinateur / téléphone alignés, ancienne publication, écran piégé, deux écrans, gen12).
  - Vérifications (01/12/2026) : `purs-o.test.ts` (clés, lecture tolérante, messages) et `outils-o.mjs` p1 (build de test servi
    en local, `/4e/fonction-second-degre/projeter`, gen7 : générateur dans la scène sans « ‹ » / « Aa », « Valider » au-dessus de
    la barre, saisie au clic réel, Valider, stylo sans clic reçu, écran suivant vierge, écran blanc puis traits retrouvés, A+,
    « Un autre exercice », Échap depuis l'iframe, conservation, export PDF + PowerPoint, ancienne séance P1, deux écrans,
    1 920 × 1 080 sombre, 1 024 × 768).
- **P5 « ● Enregistrer »** (`Enregistrement.tsx`, `lib/projection/enregistrement.ts`, `enregistrement.css`) : bouton de
  la barre (et de l'en-tête de la vue du professeur). Boîte : micros de l'appareil (`enumerateDevices` après la première
  autorisation ; dernier choisi gardé `localStorage` `projection:micro`, sinon un micro externe d'après son nom),
  vumètre en direct (`AnalyserNode`), « Tester (5 s) » enregistré puis réécouté avec un verdict (silence / trop faible /
  bon / sature), qualité 720p ≈ 5 Mo/min · 1080p ≈ 9 Mo/min (`projection:qualite-video`), « Couper le silence du début »
  (l'enregistrement démarre en pause et reprend à la première voix : rien n'est réencodé — la FIN n'est pas coupée, il
  faudrait réencoder ou couper un WebM au hasard des grappes : option retirée), ce qui est enregistré / jamais, ce que le
  navigateur va demander. Capture : un écran = `getDisplayMedia({ preferCurrentTab })` puis **Element Capture**
  (`RestrictionTarget.fromElement(.projection-scene-cadre)`, classe `rec-cible` = `isolation: isolate`, préparé à
  l'ouverture de la boîte : le partage doit être demandé DANS le clic) — la vidéo ne contient que la diapo et ce qui est
  DEDANS (annotations, instruments, pages blanches, traceur, exercice projeté) ; barre, petites barres, pastilles,
  minuteur, points de participation et point rouge n'y sont jamais. À défaut Region Capture (`CropTarget`) : la région de
  la diapo, ce qui la recouvre est filmé (la boîte le dit ; les points sont masqués pendant l'enregistrement, le rappel
  n'est pas affiché). Ni l'un ni l'autre (Firefox, Safari) : « Commencer » désactivé, la boîte explique de passer en vue
  à deux écrans. Deux écrans : la vue du professeur enregistre la fenêtre des diapos (titre « Diapos — … », choisie dans
  la fenêtre de partage) ; un message `BroadcastChannel` (`math-belgium-enregistrement:<niveau>/<slug>`) fait cacher à
  la fenêtre des diapos sa barre, ses petites barres, sa pastille et les points (`.en-enregistrement`). Micro + image
  dans un `MediaRecorder` WebM (VP9 / VP8 + Opus, MP4 en dernier recours) ; pendant : « ● 12:47 ⏸ ■ » dans la barre
  (arrêt confirmé), rappel discret en haut à droite quand la barre se masque (gris clignotant en pause), chrono rendu
  seul (`Chrono` : la projection ne se re-rend pas). Durée écrite dans l'en-tête du WebM (`teteAvecDuree` : élément
  `Duration` ajouté dans `Info`, quelques octets, sinon le lecteur affiche 0:00 — vérifié par ffprobe). « Ta vidéo est
  prête » : aperçu + repères des changements de point sur la ligne du temps, durée / poids / format, « Télécharger la
  vidéo » (`Titre - AAAA-MM-JJ.webm`, ASCII), Réenregistrer, Supprimer, Fermer (confirmé si pas téléchargée) ; « Pour
  YouTube » : titre proposé (« Chapitre — titre court · titre court » des points montrés, modifiable), description (niveau, chapitres horodatés d'après
  les points MONTRÉS — `chapitresYouTube` : 00:00, voisins identiques fusionnés, passages < 10 s fondus, AUCUN chapitre
  s'il en reste moins de 3 —, lien du cours complet), Copier ; rappel « la mise en ligne, c'est toi » + RGPD toujours
  affiché.
- **P6 Points de participation** (`Participation.tsx`, `lib/participation.ts`, `participation.css`,
  `components/participation/EditeurEleves.tsx`) : liste des élèves SUR L'APPAREIL du professeur seulement
  (`localStorage` `participation:eleves|reglages|points|historique:<classe>`, `participation:classe` ; try/catch),
  jamais sur le serveur, ni dans la vidéo, le PowerPoint / PDF ou la page des élèves ; saisie dans les réglages ET sur
  la page de la classe (Mes classes, rubrique repliable « Élèves (sur cet appareil) ») : prénoms collés (Smartschool,
  tableur : lignes, virgules, numéros de tête retirés, doublons numérotés) ou « numéros seulement », « Copier la liste »
  / « Coller une liste » pour un autre appareil. Classe = celles du carnet (lues à la demande ; d'office la dernière
  choisie, sinon celle de l'année du chapitre), « Ma classe » sans carnet. Réglages (une fois par classe et par
  période) : équipes d'office (4 / 5 / 6, au hasard ou à la main, noms de mathématiciennes et mathématiciens, couleurs
  toujours avec leur nom) sinon podium ; +1 bonne réponse, +1 bonne idée (d'office), −1 pénalité (désactivée d'office,
  jamais projetée : ni barre, ni podium, ni « +1 »), prénom dans le « +1 » (désactivé d'office) ; période (prochaine
  interro annoncée de la classe, prochain bulletin, autre date), règle du bonus modifiable ; Projeter la règle,
  Commencer, Tout effacer. Projeté (HORS du cadre filmé, jamais une annotation) : barres des équipes en haut à droite
  (repliables en pastille « Équipes ▸ », dépliées 3 s après un point), ou podium (3 marches, ex aequo ensemble, « + n
  points gagnés aujourd'hui » ; jamais le bas du classement) ; « +1 Les Pythagoriciens » 1,5 s ; tirage montré ; règle ;
  bilan (« Bravo à toute la 5e A ! », podium des équipes, total), sous la barre (z-index). Donner un point : vue du
  professeur (deux écrans, bouton « Points » de l'en-tête : la grille remplace Suivante / Notes) — un toucher sur le
  prénom = +1, 💡 = +1 bonne idée, −1 si activé, équipe entière +1 / −1, premières lettres + Entrée (flèches), Annuler,
  « Interroger quelqu'un » (×3 pour ceux qui n'ont pas participé aujourd'hui ; reste chez le professeur, « Montrer au
  tableau »), points de chacun, ronds « pas encore participé », bilan « Pour toi seul · qui reçoit le bonus », Copier la
  liste, Nouvelle période (bilan gardé dans l'historique). Un écran : la même grille dans un panneau REPLIÉ chez le
  professeur (bouton « Points » de la barre) — visible de la classe s'il le déplie, donc sans les points de chacun, sans
  les ronds, sans la liste du bonus (dit dans le panneau). Une tablette ou un téléphone ne peuvent pas piloter la
  projection d'un autre appareil sans serveur (le canal ne relie que les fenêtres d'un même navigateur). Deux fenêtres :
  les données par l'événement `storage`, ce qui est projeté par le canal `math-belgium-participation`.

**Outils des diapos — texte tapé et formes** (planche 5 de « projection 2 », validée le 29/11/2026 avec ses propositions ;
cache à dévoiler et loupe REFUSÉS). Données PURES dans `lib/projection/posees.ts` (`Forme`, `TexteTape`, membres de
`ElementAnnotation` via `ElementPose`) ; affichage et gestes dans `components/projection/Posees.tsx` (`CalquePosees`, monté par
`Annotations` juste après le canvas du stylo, avant les épingles) + `posees.css`. Sur une diapo comme sur une page blanche ;
même magasin : annuler, deux écrans, conservation (stockés en px de la PAGE : ils suivent le zoom d'une page « repère »),
export.
- **Rangement** (le menu « Poser » de la maquette n'aurait eu qu'une entrée) : bouton **« Texte ou formule »** (T) juste après
  le stylo — barre du bas (`BoutonTexte` de `BarreOutils.tsx`) et petite barre du professeur ; `OutilsLocaux.texte` (LOCAL,
  `basculerTexte` range le stylo ; prendre un outil ferme l'éditeur ; Échap le ferme en premier, `echapPalettes`) ; la barre
  ne se masque pas pendant la saisie. **Formes** : groupe « Formes » À LA FIN de la colonne du stylo (`ColonneDessin`) — trait
  libre (le stylo), trait droit, flèche, rectangle, ellipse, et « Carré, cercle, angle de 45° » (`OutilsLocaux.reguliere`,
  comme Maj) ; `OutilDessin` compte `ligne | fleche | rectangle | ellipse` (`estOutilForme`) ; couleur (4 du stylo + nuancier)
  et épaisseur (3) du stylo — choisir une couleur garde la forme en main. **Jaune** (correctif du 30/11/2026, maquette :
  « couleurs du stylo plus le jaune ») : 5e couleur rapide du stylo, À LA FIN de `COULEURS_STYLO` (les index 0–3 du traceur
  ne bougent pas), jaune foncé / ambre `#a87900`, nom « Jaune » — contraste 3,73 sur la diapo (#fbfaf7), 3,89 sur la page
  blanche (un jaune vif #e0b000 : 1,94) ; les diapos restent claires (pas de fond sombre). **Colonne compacte** (vue du
  professeur, correctif P5) : les formes y sont repliées sous un bouton « Formes ▸ » (`colonne-replier`, `aria-expanded`,
  sous le nuancier, 2e colonne) ; ouvert, UNE rangée de 6 sous les deux colonnes (grille CSS `.projection-colonne.compacte`,
  `grid-column: 1 / -1`) — largeur d'avant les formes (352 px, mesurée au commit bfa2cb0), aucun défilement ; ouvert
  d'office si une forme est en main. Colonne normale (diapos) : groupe « Formes » à la fin, inchangé.
- **Texte** : éditeur (`EditeurTexte`) posé sur la scène, agrandi dans la vue réduite du professeur (80 % de la taille réelle,
  boutons ≥ 44 px réels) : case `type="text"` sans `inputMode`, saisie jamais filtrée, focus d'office, Entrée = poser, Échap =
  fermer ; « Poser » (« Valider » en modification) ; aperçu KaTeX dans la case ET sur la diapo (pointillé bleu, là où il sera
  posé — toucher la diapo l'y déplace, sans « diapo suivante ») ; trois couleurs (bleu, rouge, noir) ; « A+ » (28 / 40 / 56 px,
  en boucle) ; **« Police : site / manuscrite »** (correctif P5, radios, `TexteTape.police`, absente = site) : manuscrite =
  Caveat (`@fontsource/caveat` 5.3.0 exact, latin 500 / 700, SIL OFL), chargée À LA DEMANDE par `FontFace`
  (`lib/projection/policeManuscrite.ts`, même méthode qu'OpenDyslexic : aucun `@font-face` en CSS, jamais dans le paquet
  principal ni le précache) quand on la choisit ou qu'un texte manuscrit est affiché ; le texte simple seulement, les
  formules restent en KaTeX ; export : PowerPoint `fontFace: 'Caveat'` (`policePptx` ; police système si elle manque),
  images (formule, PDF) avec Caveat embarquée en data: URI (`cssPoliceManuscrite`) ; bascule **Formule** (d'office) : toute la saisie en maths (`formuleEnLatex` : `2,5` → `2{,}5`, `*` → ×, `<=`,
  `>=`, `!=`, `pi`, tirets → moins ; LaTeX accepté) ; sinon phrase en mini-syntaxe du site (`$…$`, `**gras**`, `RichText`,
  liens en texte seul) — une saisie qui contient `$` est toujours une phrase. Réglages repris au texte suivant (séance).
  Bouton « αβ… » (13/12/2026) : page « Symboles » partagée avec les petits claviers et le cadre du cours (voir « Cadre du
  cours comme une zone de texte + page « Symboles » »).
  Posé = choisi. Vide en modification = retiré (annulable). **Place d'un nouveau texte** (correctif P5 ; avant : en bas à
  gauche, sur le texte de la diapo) : la plus grande zone LIBRE (`plusGrandeZoneLibre`, pur : grille de 16 px, plus grand
  rectangle de cases libres) — obstacles = lignes de texte (Range) / formules / images / figures de la scène hors calque des
  textes posés (un fond qui couvre la scène n'en est pas un), textes posés, épingles, formes, traits, arcs, pastille /
  colonne / barres ; cadre au-dessus de la barre du bas ; zones ≥ 320 px × la hauteur du texte d'abord ; revue pendant la
  saisie tant que la diapo n'a pas été touchée (l'aperçu qui grandit change de zone) ; diapo pleine : la zone où il tient le
  mieux, texte gardé entier sur la scène.
- **Choisir, déplacer, retailler** (aucun outil en main ; sélection LOCALE) : texte touché, ou forme touchée sur son TRAIT
  (zone transparente `pointer-events: stroke` ≥ 30 px réels ; l'intérieur d'un rectangle reste la diapo) → cadre pointillé
  bleu, poignées (`objet-poignee`, `--cible`) : quatre coins (rectangle, ellipse ; coin opposé fixe), deux extrémités (trait,
  flèche), un coin pour le texte (taille proportionnelle, 16–160 px) ; Maj (ou le bouton) = carré / cercle / 45° en
  retaillant aussi ; petite barre (« Modifier » pour un texte, ×). Glisser = déplacer. Double clic, deux touchers (< 450 ms)
  ou « Modifier » = rouvrir le texte. Suppr / Retour arrière = retirer, Échap = ne plus rien choisir (écouteur en capture :
  ni « diapo précédente », ni vue d'ensemble) ; toucher ailleurs = ne plus rien choisir, et ce toucher ne passe pas à la diapo
  suivante. Un outil pris : textes inertes (on écrit par-dessus).
- **Formes** : posées au glisser (ajoutées après 4 px réels ; trop petites → retirées), carré / cercle / 45° calculés À
  L'ÉCRAN puis ramenés dans la page ; peintes avec les traits (`peindreForme` de `peinture.ts`, flèche à pointe pleine,
  épaisseur × `t.s` au zoom) ; instruments (équerre) : une forme en main garde la main comme la gomme et le compas. **Gomme** :
  une forme ou un texte touché part ENTIER (`retirerEpingle`, annulable : Ctrl+Z la remet) — jamais grignoté.
- **Annuler** : déplacer / retailler / modifier = `noterModif` (une étape par geste), retirer = `retirerEpingle`.
- **Export** : formes dans le calque du stylo (PowerPoint et PDF) ; **texte** : PowerPoint — phrase SANS formule = vraie zone
  de texte modifiable (Calibri, couleur, gras par morceau, `morceauxNatifs`), posée par-dessus l'image du stylo ; avec une
  formule = image nette dans le calque d'étiquettes (`TextesExport`, `Planche natifs`) ; PDF — tout dans l'image, plus la
  phrase en texte invisible (cherchable). Notes d'une page blanche : « Texte : … ».
- Vérifications (30/11/2026) : `scripts/verif-projection/purs-p5.test.ts` (10 tests purs) et `verif-outils-p5.mjs` (74 vérifications, dsf 3 : rangement,
  T, saisie gardée, aperçu, ancrage, Entrée, déplacer, retailler, Ctrl+Z, phrase avec gras / virgule / « − », double clic,
  couleur, A+, formes et Maj, gomme entière + Ctrl+Z, stylo intact, sélection par le bord, poignée, Suppr, toucher ailleurs,
  rechargement, page blanche, PowerPoint (texte modifiable relu dans le XML) et PDF, double toucher, deux écrans ; correctifs
  P5 : colonne compacte ≤ 352 px fermée et ouverte, sans défilement, cibles ≥ 44 ; jaune présent, nommé, contraste ≥ 3 ;
  police manuscrite appliquée, fichier non chargé sans ce choix, « Caveat » dans le XML du PowerPoint ; nouveau texte
  disjoint du texte de la diapo et des textes posés, entier sur la scène, sur la diapo la plus remplie de texte et sur la
  diapo à figure) ; suites d'avant relancées une par une, toutes sans échec (`outils-o` 98, `verif-ecran-blanc` 83,
  `verif-deux-ecrans` 18, `verif-tailles` 95, `verif-gabarits-p1` 82, `verif-traceur-p2` 85, `verif-traceur-p3` 107,
  `verif-traceur-3d` 81).

**Couleurs et styles de trait (15/12/2026, demande du professeur)** — données PURES `lib/projection/stylesTrait.ts`
(`StyleTrait` = `continu | discontinu | tirets | points | mixte`, noms « Trait continu », « Traits discontinus » (tirets
longs), « Traits pointillés » (tirets courts), « Pointillé » (points ronds), « Tirets et points » (—.—.) ; `motifTrait(style,
e)` : motif PROPORTIONNEL à l'épaisseur, bouts ronds — [4e, 4e], [e, 3e], [0, 2,2e], [3e, 2,2e, 0, 2,2e] —, même motif à
l'écran et à l'export (une seule peinture : `peinture.ts`) ; palettes `COULEURS_COURBES_PLUS`, `COULEURS_AIRES_AUTO` (les
4 d'avant, prises d'office) / `COULEURS_AIRES_CHOIX` (+ vert, bleu, jaune, gris), `traitAire` déplacé ici) ; interface
`components/projection/ChoixStyles.tsx` + `styles-trait.css` (aperçu SVG du trait dans chaque bouton, ≥ 44 px, `aria-label`
« Style du trait : traits discontinus », panneaux toujours clairs). Champs FACULTATIFS, absents = rendu d'avant à
l'identique (séances, annotations par classe et publiées) : `Courbe.trait`, `ParMorceaux.trait`, `Forme.trait`,
`Forme.remplissage` (couleur ; absente = aucun) et `Forme.opacite` (0–1 ; absente = 30 %) ; `Aire.couleur` (existant) vaut
désormais aussi pour l'aire « sous une courbe » (fond, bornes a / b, cadre de l'étiquette ; absente = l'orange d'avant).
- **Traceur** : la pastille d'une courbe de la liste (fonction, équation, paramétrée, région, fonction par morceaux) est un
  bouton (`PastilleCourbe`, son trait dans sa couleur) qui ouvre « Couleur et trait » sous la liste (`PanneauStyleCourbe` :
  9 couleurs, 5 styles) ; une RÉGION garde son bord du cours (plein si ≤ ⁄ ≥, tirets si < ⁄ >) : couleur seulement.
  Couleur = `couleur` de l'élément, lue à chaque dessin : nom sur le repère, points remarquables, asymptotes, pastilles,
  cadre de la liste, bande du traceur réduit, curseurs suivent sans rien recopier (la transformée garde la couleur prise à sa création, l'originale grisée reste en
  tirets gris). Onglet Aire : « Couleur de l'aire » (`ChoixCouleurAire`) sous chaque aire (sous, entre, zone).
- **Formes posées** : colonne du stylo, une forme en main → « Style » (5 boutons ; colonne COMPACTE : un 7e bouton au bout de
  la rangée des formes qui passe au style suivant — largeur d'avant gardée), `OutilsLocaux.traitForme` (LOCAL, absent =
  continu) posé dans la forme à sa création (`Tableau.tsx`). Forme choisie : bouton « Trait » ⁄ « Trait, fond » de la petite
  barre → réglages (`posee-reglages`, à l'échelle de la vue, placés hors de la forme et de la barre quand c'est possible,
  rouverts d'office à la forme suivante le temps de la séance) : style ; rectangle et ellipse : « Remplissage » (« Aucun »
  d'office + couleurs du stylo + celle du trait) et « Intensité du remplissage » (curseur 0–100 %, pas de 5, n'apparaît
  qu'avec une couleur ; une étape d'« Annuler » par geste). Remplissage peint SOUS le bord, pointe de la flèche toujours
  pleine ; figure remplie choisie aussi en touchant son intérieur. Non couverts : trait libre du stylo, arcs du compas,
  segments ⁄ vecteurs ⁄ droites de l'onglet Points, transformée ⁄ réciproque, gabarits (dessins calculés, pas des formes
  posées), traceur 3D.
- Vérification : `scripts/verif-projection/styles-traits.mjs <build de test> <captures>` (espion de `stroke()` ⁄ `fill()` du
  canvas : motif `getLineDash` = `stroke-dasharray`, couleur, opacité ; aperçus SVG ; annuler ; deux écrans ; export PDF ;
  1 280 clair ⁄ sombre, 390 × 844 — 73 vérifications, 0 échec, 0 erreur console). Identité : mêmes gestes sans aucun choix
  (formes, courbe, région, aire sous ⁄ entre) sur le build de main et sur celui-ci → pixels des canvas identiques (empreintes
  SHA-256). Suites relancées : `verif-aire-courbes` 71, `verif-traceur-fonctions` 129, `verif-deux-ecrans` 18, `verif-tailles`
  95, `verif-traceur-p3` 107, sans échec ; `verif-outils-p5` 45 + les 4 mêmes échecs que sur main (environnement : colonne
  compacte d'office à 1 280 × 720). Piège : une lecture d'un pixel du canvas des courbes au changement de page (pour
  rafraîchir Chromium sans écran) effaçait la trace d'un lieu au rechargement — non gardée ; la vérification lit les canvas
  elle-même.

## Page d'un générateur `/entrainement/:chantier/:generatorId` (refonte du 22/11/2026)

Maquettes A (partout), B (plusieurs étapes), C (choix entre graphiques), D (réponse révélée), E
(rappels), ordinateur ; téléphone d'abord. **Aucun `App*.tsx` réécrit** : tout passe par le cadre
partagé ; contenu, aides, tentatives et vérification inchangés, `SelecteurVarianteDev` intact.
- `EntrainementPage` : `BarreGenerateur` (barre d'une ligne : retour ≥ 44 px vers la section,
  « niveau · chapitre », segments, « Étape n / N ») à la place de `SiteHeader` + fil d'Ariane + lien
  retour ; le `<h1>` du générateur reste (18 px), surtitre et ligne chapitre masqués à l'écran.
- **« ‹ » à deux choix** (demande du professeur du 01/12/2026, `lib/retourGenerateur.ts`) : l'origine voyage dans
  l'adresse du générateur, `?depuis=exercices` (cartes « À toi » de l'onglet `#entrainer`, `EntrainerVue`),
  `?depuis=entrainer` (lignes de `/entrainer`), `?depuis=point` (carte « À toi » de l'étape — `ContenuEtape` /
  `ColonneDroite` — et liens de `FinEtape`) — `avecDepuis` sur les liens INTERNES seulement (prop `depuis` de
  `CarteAToi` / `LienGenerateur` ; `nouvelOnglet` du panneau « Je n'ai pas compris » : jamais) ; survit au
  rechargement. Origine connue → `BarreGenerateur` rend `RetourAChoix` : « ‹ » = bouton (`aria-haspopup="dialog"`,
  `aria-expanded`), petit dialogue « Où veux-tu aller ? » à DEUX liens ≥ 56 px — exercices / entrainer : « Retour à la
  liste des exercices » (chapitre `#entrainer`, ou `/entrainer?niveau=&chapitre=`) puis « Aller au point n du cours »
  (`#sectionId` ; « Aller au cours du chapitre » pour le quiz de fin) ; point : « Retour au point n du cours » puis
  « Voir la liste des exercices ». Popover ancré sous le bouton ≥ 640 px, feuille du bas + voile sur téléphone ; rendu
  par PORTAIL dans `.entrainement` (la barre collante, z-index 300, est un contexte d'empilement : la feuille passerait
  sous la barre fixe [Aide][Valider]) ; focus sur le premier choix, Tab tourne, Échap / clic à côté ferment et rendent
  le focus. Sans origine (lien direct, QR, plan, panneau « pas compris ») : lien d'avant vers le point. Chaque choix
  pose l'état `{ exercice: id }` : `useRamenerExercice` (`ChapterPage`, après son `scrollTo(0, 0)` ; `EntrainerPage`,
  qui déplie « Voir les n autres » si besoin) ramène au milieu de l'écran la première carte VISIBLE `[data-exercice=id]`
  (la carte « À toi » existe dans le corps de l'étape ET dans la colonne de droite), l'entoure 2,4 s
  (`data-exercice-repere`, `lib/retourExercice.css`, sans pulsation si animations réduites) et donne le focus à son
  lien. Ancre stable `id="exercice-<id>"` sur la première carte d'un générateur de `#entrainer` et sur les lignes de
  `/entrainer`. « Revoir le cours du point k » de `FinExercice` inchangé. Test : `scripts/verif-espace/verif-retour-generateur.mjs
  dist [captures]` (iPhone 13 / 1 280 px, clair / sombre : 300 vérifications).
- `components/cadreGenerateur.ts` : magasin externe (`useSyncExternalStore`). `ProgressionPuces`
  y PUBLIE ses segments et son `onSegmentClick` (ne dessine plus rien sur place dans ce cadre) ; la
  barre, `PanneauRappels` et `EnTeteExercice` s'y abonnent. Publier ne re-rend jamais le générateur.
- `components/CadreActions.tsx` : ne déplace aucun nœud ; REPÈRE et marque `data-barre="principal"`
  (seul `.btn-primary` visible de la carte, sinon `.validation-suivant`, sinon le dernier « Valider » ;
  sinon rien), `"aide"` (`BoutonAide`, attribut `data-bouton-aide`, qui le précède), `"retour"` (message
  qui le suit). < 1024 px : barre fixe du bas (`env(safe-area-inset-bottom)`, au-dessus du clavier via
  `visualViewport` → `--clavier`) ; ≥ 1024 px : boutons sous l'étape. `data-saisie` (champ actif sur
  écran tactile) : énoncé épinglé compact. Tiroir d'aide : COPIE en lecture seule des `.aide-5e` /
  `.triangle-quelconque-aide` (l'original reste dans la page), « Aide suivante » clique le vrai bouton.
  Ordinateur : énoncé (`.entete-exercice`) en position fixe calculée sur la carte (`data-enonce-fixe`,
  `--col-x/-w/-top`), étapes à droite.
- `ValidationEcran` : verdict + « Réponse attendue » dans un seul encadré (`.validation-verdict`),
  bouton `.validation-suivant` (libellé `labelSuivant` inchangé). Bonne réponse + `corrigeDetaille` :
  « Voir comment on y arrive » replié (`CorrigeDepliable`, aussi dans `FicheReponseEcran` via
  `EntreeHistoriqueEtape.corrigeDetaille`) — voir `feuilles-evaluations.md`, « Consultable après
  CHAQUE réponse » ; toute appli à corrigé a sa fiche (un générateur mono-écran publie UNE puce,
  « Étape 1 / 1 », cliquable dès l'écran clos). `PanneauRappels` (« Ce qu'on sait
  déjà » des 3 `RecapitulatifPanel` et des socles `AppEcransTrigo`/`AppEcransExp`) : une ligne ≥ 48 px
  par écran clos, ✓ vert / ✓ jaune (aide) / ✗ rouge, « Revoir › » seulement si la correspondance
  entrée ↔ écran clos est sûre (même nombre, même verdict) et que le générateur a une fiche.
- `EnTeteExercice` (×3) : carte sobre ; repliée en une ligne (touche pour déplier) dès qu'un écran
  est clos. Bandeau compact (replié, ou `data-saisie`, < 1024 px ; correctif du 24/11, 5gen32 / 5gen35
  rognés) : contenu aplati en UNE ligne (figures, tableaux, images non aperçus ; consigne montrée si
  pas de bloc de données) ; `apercuEnonce` (`CadreActions`) mesure formules KaTeX entières et mots, pose
  `data-apercu-coupe` + `--apercu-coupe`, et « … » recouvre tout ce qui ne tient pas — jamais une
  formule coupée au milieu, rien de masqué sans « … ». Pas de `text-overflow: ellipsis` : les éléments
  positionnés de KaTeX restent peints au-delà des points de suspension (Chromium). **Aperçu jamais vide
  (25/11, 6gen106)** : un bloc de données SANS texte hors figures / tableaux / images (figure seule)
  donnait un bandeau « … » seul ; `apercuEnonce` (`donneesSansTexte`) pose alors `data-apercu-consigne`
  et l'aperçu montre la consigne générale (même rendu que « pas de bloc de données »), « … » final pour la
  figure masquée — automatique, aucun générateur à modifier (bénéficiaires recensés : rapport du lot H2,
  6e ch. 7) ; un bloc qui a du texte garde l'aperçu d'avant. Deux options OPT-IN de `EnTeteExercice`
  (×3, mêmes props) : `apercu` (résumé explicite, ex. 6gen106 « 7 × 4 : A → B, sans P » — span
  `.entete-exercice-apercu`, jamais affiché déplié, seul aperçu du bandeau `.avec-apercu`, « … » final)
  et `figureToujoursVisible` (copie de la figure rendue seulement quand l'énoncé est replié,
  `.entete-figure-replie` : sous la ligne d'aperçu, 130 px de haut au plus, 100 px clavier ouvert,
  chevron calé sur la ligne, « … » limité à la ligne). Socle `AppEcransTrigo` : `DefinitionEcrans.apercuEnonce(e)`
  et `ConfigAppEcrans.figureToujoursVisible` (6gen106 seulement aujourd'hui). C : `EtapeSelectionGraphiqueQCM` (6gen8/11/20/21) et `EtapeApparierGraphiqueCyclo`
  (6gen5) en grille 2 × 2 dès 312 px, carte cliquable (même sélection), `LoupeGraphique` plein écran ;
  6gen20 : graphique de f épinglé (`ReferenceEpinglee`). 5gen25 : grille dès qu'il y a la place.
- Confort de lecture (lot G, 25/11/2026) : taille du texte (`calc(Npx * var(--g-t|--g-ui, 1))` dans `cadre.css` / `theme.css`,
  variables dans `confortLecture.css`), « Aa » dans `BarreGenerateur`, corrigé « Lire ligne par ligne »
  (`CorrigeDetailleEcran`), « Je bloque » (`JeBloque`, exemple de la section rendu par `ExemplePasAPas` /
  `ExempleLibrePasAPas`, exportés de `ContenuEtape.tsx`), majuscules d'insistance en gras (`TexteInsistance`) :
  voir `.claude/rules/cote-eleve.md`, « Générateurs ».
- Styles : `src/entrainement/cadre.css`, chargé APRÈS `theme.css`, tout sous `.entrainement`.
  Échelle 12 (capitales) / 14 / 16 / 18 px ; Andika (`--lecture`) pour énoncé et consignes. Piège
  trouvé : `.btn:hover:not(:disabled)` (plus spécifique que `.btn-primary:hover`) rendait « Valider »
  pâle sous texte blanc au survol / après un toucher — corrigé dans `cadre.css`.

## Tableau de signes lu case par case (planche 09, côté élève — 25/11/2026)

Maquette `signes.html` + planche 09 et démo validée `lecture-guidee.html` (onglet 9). Deux morceaux :
- `src/lib/lectureTableauSignes.ts` (PUR, sans DOM) : `grilleLecture(modele)` → une phrase par case
  (`grille[r][c]`, `c = 0` = libellé, `null` = case non navigable : borne vide, intervalle vide de la
  ligne des x) et un repère visuel court (« Ligne « x² − x − 6 » · entre −2 et 3 ») ; `resumeTableau`
  → conclusion (dernière ligne de signes, ou lignes de variations / concavité / texte s'il y en a).
  Modèle = forme du bloc `signTable` (`rows[0]` = ligne des x, cellules alternées point / intervalle).
  Lignes reconnues : signes (`+`, `−`/`-`, `0`, `‖`/`||`/`∄` = valeur interdite, signe sur un point = le
  signe continue), variations (`↗`/`↘`, extrémités `max (2)`, `min`, `maximum`, `PI (−4)`, `M (0;1)`,
  `AH y=0`, valeur simple → extrémum déduit des flèches voisines), concavité (`∪`/`∩`), texte libre
  (« en dessous »). Le « pourquoi » n'est donné que s'il se DÉDUIT des données et qu'il est cohérent
  avec elles (sinon rien) : règle des signes pour la ligne « produit » / « quotient » ou pour une
  dernière ligne égale au produit des signes d'au moins deux lignes au-dessus (« moins divisé par
  plus donne moins », compte des lignes négatives au-delà de deux) ; trinôme (libellé avec `²`, deux
  facteurs `(x…)(x…)`, `f(x)` dont la légende dit `a > 0` ou donne `f(x) = …`, ou `f′(x) = 3(x−1)(x+1)`)
  → signe de a à l'extérieur des racines / contraire entre / partout ; ligne à une seule racine →
  « s'annule en … : négatif avant, positif après » ; zéro d'un produit / quotient → quel facteur
  s'annule ; valeur interdite d'un quotient → quel facteur s'annule au dénominateur ; variations /
  concavité ↔ ligne « signe de f′(x) » / « signe de f″(x) » (« car f prime de x est positive »,
  « passe de plus à moins », « change de signe »). Rôles : `x − 2 (N)` (cours) ou `N : x − 2`
  (générateurs ; plusieurs lignes N → « facteur du numérateur »). Les phrases ne commencent JAMAIS par
  une formule à majuscule forcée (« En effet, x plus 3… », « C'est la racine… »).
  **Lecture des nombres en mots** : `lireTexteMath(x) = lireFormule(unicodeVersLatex(x))` (lot VX : le
  petit lecteur local a été remplacé par le lecteur des formules du site ; `unicodeVersLatex` ramène x²,
  x₁, f′(x), √2⁄2, 1⁄e, ±∞, ‖ au LaTeX) ; `latexVersTexte` (LaTeX des en-têtes KaTeX des générateurs →
  symboles Unicode du modèle) reste pour les repères visuels.
- `components/chapter/LectureTableau.tsx` : enveloppe un `<table>` DÉJÀ rendu, sans changer son
  balisage ni son aspect au repos ; modèle passé (`SignTable`) ou lu dans le DOM (`modeleDepuisTable` :
  texte des cellules, LaTeX lu dans l'annotation KaTeX, éléments `aria-hidden` ignorés ; `etiquettes`
  remplace un libellé — 5e : « Signe » → « Signe de f′(x) »). Grille refusée (rien n'est ajouté) si
  le modèle n'a pas la forme d'un tableau de signes ou ne correspond pas au DOM case pour case.
  - **Choix « actif au repos ? »** : non. Le tableau reste identique ; seule une ligne discrète
    « Lire case par case » (14 px, `--ink-soft`, 44 px de haut) apparaît dessous — sans elle, au doigt,
    personne ne devinerait qu'une case se touche. L'enveloppe `.lecture-tableau` n'a ni marge ni
    bordure : la marge du cadre (`.table-scroll`, `.grille-signes-scroll`) la traverse comme avant, et
    le bouton / le panneau remontent dans cette marge (marges négatives) — impression et export HTML
    (bouton retiré) gardent exactement l'espacement d'avant. La lecture s'active aussi au focus clavier (Tab) et au
    clic sur une case ; elle se referme par « Fermer » (focus rendu au bouton), Échap, ou quand le focus
    part ailleurs (Tab, clic sur un autre élément focalisable ; un toucher iOS ne donne pas de
    `relatedTarget` : on ne referme pas).
  - Grille : `role="grid"` / `row` / `gridcell` posés après chaque rendu (effet idempotent, sans
    dépendances), une seule case `tabindex="0"` (tabulation mobile), flèches (cases `null` sautées),
    Début / Fin, Entrée / Espace relit (région live vidée puis remplie 120 ms après), Échap. Case active
    `.lt-case` (cadre 3 px `--accent`, fond accent-soft à 60 % : les « + » verts y gardent 4,5:1) et sa
    colonne `.lt-colonne` (30 % + filets), sous `@media screen` seulement.
  - Panneau `no-export` : ← ↑ ↓ → (48 × 44 px, `tabIndex = -1` : au clavier, les flèches suffisent),
    « Résumé du tableau », « Fermer », puis la bulle (`--ink` / `--surface`, Andika 16 px, repère 13 px
    en casse normale — pas les capitales mono de la maquette). Boutons AVANT la bulle : une phrase plus
    longue ne déplace pas les boutons sous le doigt. Bulle ramenée à l'écran si elle passe sous le bas
    (`scroll-margin-bottom` : barre fixe de l'étape). Bulle `aria-hidden` : l'annonce passe par un
    `<p class="sr-only" aria-live="polite">` TOUJOURS présent (une région créée en même temps que son
    texte n'est pas toujours lue).
  - **Voix** (lot VX) : bouton « Dire chaque case » du panneau (voir `cote-eleve.md`, « Lecture à voix
    haute ») ; le résumé est inscrit dans `resumesTableaux` (`lib/phrasesPage.ts`) pour « Écouter le point ».
  - **Point d'accroche pour la voix** : chaque phrase émet
    `EVENEMENT_PHRASE_TABLEAU` (`'lecture-tableau:phrase'`, `CustomEvent<DetailPhraseTableau>` qui
    bouillonne depuis l'enveloppe : `{ phrase, source: 'case' | 'relire' | 'resume', ligne?, colonne? }`)
    et appelle `onPhrase` s'il est fourni.
  - Inerte dans une diapo de projection (`.diapo`) ; impression et export inchangés (panneau et bouton
    `no-export`, surlignage sous `@media screen`). À l'écran seulement, légende et `zero-cell` de
    `table.tableau` passent de `--ink-faint` (2,8–3,9:1) à `--ink-soft` (6–7,7:1).
- Tableaux AFFICHÉS des générateurs, même lecture (saisie jamais touchée : `TableauEtudeLocaleBuilder`,
  `EtapeGrilleSignes`… inchangés) : `LectureTableau generateur` autour du `.grille-signes-scroll` des
  récapitulatifs `TableauSignes*Recap` (8, 4e), `GrilleQuotientDomfRecap` et `TableauEtudeLocaleRecap`
  (5e).
- Vérifications (dossier de travail `eleve-T/`) : `verif.ts` (les 19 tableaux du cours, chaque phrase
  et résumé relus), `banc.mjs` + `harness.tsx` (récapitulatifs des générateurs montés hors
  générateur, 3 tirages de chaque variante : 120 tableaux, ~3 050 cases cliquées, phrase = région
  live), `verif-ui.mjs` (6 tableaux du cours + 2 de générateurs, iPhone 13 et 1 280 px, clair et
  sombre, cibles ≥ 44 px, pas de défilement horizontal, parcours clavier complet, une seule annonce par
  clic, événement voix), `contrastes.py`, `comparer_prerendu.py` (pré-rendu des 9 chapitres : texte et
  balisage des tableaux identiques à avant, aux attributs de grille près ; seul ajout visible : « Lire
  case par case ») et `impression.mjs` (média print : hauteurs et écarts des tableaux identiques, rien
  du panneau ni du bouton).


## Mots du cours (français simple, pilote 4e « Statistique descriptive », 28/11/2026)

Données et règles d'écriture : `content-authoring.md`, « Français simple et mots du cours ». Code :
- `components/motsDuCoursContexte.tsx` — `FournisseurMotsDuCours` (posé par `ChapterPage` autour de tout
  `.chapter-layout` quand `chapter.lexique` existe ; sinon rien ne change, nulle part) ; `SansMotsDuCours` (coupe le
  repérage : lede, `CeChapitreUtilise`, `EtapeUtilise`, `Formulaire`, `FeatureTable`, légendes de `Illustration`,
  consigne de `CarteManipuler`, blocs `subheading` / tableaux / figures / `atelier` / `entrainement` / `video` dans
  `BlockRenderer`, la bulle et le lexique) ; `PorteeMots` (un bloc : chaque mot n'est souligné que dans la PREMIÈRE
  chaîne du bloc qui le contient — `BlockRenderer` pour chaque bloc, `TiroirBloc` pour les exemples relus pas à pas,
  « Dans la vraie vie » et « Le sais-tu ? », `Essentiel`, chaque ligne de « La fiche du chapitre », chaque carte
  « Teste-toi » ; un bloc imbriqué garde la portée de son parent) ; `marquerMots`, appelé par `RichText`
  (`Math.tsx`) sur les seuls morceaux de texte simple (jamais formule, gras, lien). Hors fournisseur (générateurs,
  « Je bloque », projection, carnet, panneau « Aa », évaluations) : rendu strictement identique.
- Mot souligné : `<span class="mot-cours" role="button" tabindex="0" aria-haspopup="dialog" aria-expanded
  aria-label="quartiles : voir la définition">` — pas un `<button>` (un bouton ne se coupe pas en fin de ligne :
  « polygone des effectifs cumulés » doit passer à la ligne comme le texte). Clic, toucher, Entrée ou Espace. Pointillé
  `--sky` (2 px, décalé sous les jambages ; `--ink` en contraste élevé), fond `--sky-soft` au survol / ouvert /
  focus ; cible tactile agrandie par un `::after` de 40 px de haut sans changer la ligne. `aria-expanded` posé
  directement sur l'élément à l'ouverture (magasin hors React : ouvrir une bulle ne redessine aucun texte). Écran
  seulement (`@media screen`) : imprimé comme du texte ; `buildHtml.ts` remplace le `span` par son texte. Présent dans
  le HTML pré-rendu (contenu identique hors ces balises) ; la bulle, elle, n'existe qu'ouverte.
- `components/chapter/MotsDuCours.tsx` (+ `motsDuCours.css`) — `HoteMotsDuCours` (dans `ChapterPage`) : bulle non
  modale (`role="dialog"`, `aria-modal="false"`, titre = le mot) rendue dans `body` par un portail ; focus dans la
  bulle à l'ouverture ; Échap, clic à côté, « Fermer » → fermée, focus rendu au mot ; changement d'étape / de vue →
  fermée. Contenu : le mot, la définition, « Exemple : … », « Écouter » (seulement si la synthèse existe, après le
  montage : `lire(phrasesDe(contenu), { sansBarre: true })`, le bouton devient « Arrêter » ; fermer la bulle arrête
  SA lecture), « Revoir le point n » (si le mot est expliqué dans une AUTRE étape que celle affichée), « Tous les
  mots » (onglet Réviser, défile jusqu'au lexique), « Fermer » (boutons ≥ 44 px). Ordinateur (≥ 760 px) : sous le
  mot (au-dessus s'il manque de place), 380 px au plus, tenue à 16 px des bords, replacée au défilement ;
  téléphone : feuille du bas pleine largeur (70 dvh au plus, défile), au-dessus de la barre « J'ai compris ».
  `z-index` 420 : au-dessus de la règle / du masque de lecture (400). `LexiqueChapitre` : section « Les mots du
  cours » (`id="mots-du-cours"`) de `ReviserVue`, après « La fiche du chapitre », par ordre alphabétique
  (`lexiqueAlphabetique`), définition, exemple, « Revoir le point n · titre » ; lien « Les mots du cours » dans la
  rangée « Dans cet onglet ».
- **Avec les aides existantes** (rien ne se gêne) : lecture à voix haute — `phrasesPage.ts` n'exclut que les vrais
  `button` : le mot est lu comme le reste de la phrase ; « toucher une phrase pour la lire » ignore `[role="button"]`
  (toucher un mot ouvre sa bulle, toucher ailleurs lit) ; règle / masque — calque `pointer-events: none`, la bulle
  passe au-dessus (420 > 400) ; « un bloc à la fois » — la bulle est hors du corps de l'étape (portail) : jamais un
  bloc ; toucher un mot d'un bloc effacé le rend net ET ouvre la bulle ; loupe — elle ne réagit qu'aux formules, qui
  ne sont jamais soulignées ; exemples guidés et tableaux lus case par case — inchangés (pas de mot dans un tableau).
