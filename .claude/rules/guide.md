---
paths:
  - src/content/guide/**
  - src/components/guide/**
  - src/routes/GuidePage.tsx
  - scripts/guide/**
  - scripts/verif-guide/**
  - scripts/verifier-liens-guide.mjs
---

# Guide du site (`/guide/...`, 12/12/2026)

Décisions du professeur : guide PUBLIC, en forme de CATALOGUE de toutes les possibilités (professeur ET élève), avec des
fiches pas à pas en second niveau. Maquettes v2 du 12/12/2026 (catalogue professeur, catalogue élève sur téléphone, domaine
« traceur 2D » déplié) ; inventaire de référence vérifié dans le code. Côté professeur : VOUVOIEMENT ; côté élève :
TUTOIEMENT et français facile (phrases courtes, mots de tous les jours). N'ENTRENT PAS : « Hors connexion » (non promis),
« Installer comme une application », semaine A / B, tout ce qui est réservé à l'administrateur (capsules vocales, mode
correction, `/admin`).

## Adresses (contrat avec les autres chantiers : aide « ? », projection)

- `/guide` : accueil, bascule « Je suis élève » / « Je suis professeur » (mémorisée : `localStorage` `guide:public`,
  try/catch ; prérendu côté élève), recherche, cartes des fiches + carte du catalogue.
- `/guide/eleve`, `/guide/professeur` : catalogues (sommaire en tuiles avec nombres, cartes « Où » + « Comment faire › »,
  pastilles « nouveau » / « aussi élèves », ancres `#<domaine>` et `#p-<domaine>-<rang>` — rang à partir de 1).
- `/guide/<public>/domaine/<id>` : domaine « en images » (une vraie capture par possibilité, filtres facultatifs). Un
  fichier par domaine dans `src/content/guide/deplies/<public>-<id>.ts` (`export default` un `Depliage` : intro, « pour
  l'ouvrir », note, onglets, une `CarteDepliee` par possibilité — même rang que le catalogue), réunis par `import.meta.glob`
  dans `index.ts` (`DEPLIES`, `depliageDe`, `lienDepliage`) ; un fichier sans carte = pas de page ni de lien. Un seul rendu
  (`DomaineDeplie` de `GuidePage.tsx`). Contrôle au build : une carte par possibilité, capture existante, filtre connu
  (12/12/2026 : vitrine de toutes les possibilités, demandée par le professeur pour pouvoir montrer le site).
- `/guide/<public>/galerie/<id>` (12/12/2026, vitrine demandée par le professeur : « il ne suffit pas de dire qu'il y a
  23 gabarits, il faut les montrer un par un ») : GALERIE = toutes les VARIANTES d'une possibilité, une vraie capture
  chacune (nom exact du site + une phrase), même page et même cadrage pour toutes. Un fichier par galerie dans
  `src/content/guide/galeries/<public>-<id>.ts` (`export default` une `Galerie` : titre, `quoi` — mot du lien —, domaine,
  intro, « pour l'ouvrir », filtres, `rapport` du cadre, `telephone`, fiche ; une `CarteGalerie` par variante :
  `capture`, `nom`, `texte`, `filtre?`, `cadre?`, `rapport?`), réunis par `import.meta.glob` (`GALERIES`, `galerieDe`,
  `lienGalerie`, dans `routesGuide()`). Rendu : `components/guide/GaleriePage.tsx` + `galerie.css` (classes `gg-*`, image
  ENTIÈRE dans un cadre de format fixe, fond blanc). Lien : champ `galerie` d'une `Possibilite` → « Voir les 23 gabarits › »
  (nombre calculé) sur la carte du catalogue ET du domaine en images (`LienGalerie`). Galeries : professeur `gabarits` (23),
  `fonds` (8), `instruments` (12), `traceur-3d` (21), `composer` (8), `options-document` (10), `impression` (15) ;
  élève `lecture` (19). Scènes : `scripts/guide/scenes/galeries.mjs` (préfixe `ga-`). Gabarits PRÉ-REMPLIS (13/12/2026,
  demande du professeur : « sinon, on ne sait pas voir leur utilité ») : un exemple du cours par gabarit (`EXEMPLES_GABARITS`,
  calculs vérifiés à la main), rempli PAR L'INTERFACE RÉELLE — réglages du menu « Gabarit ▾ » (`pas`, `interrupteur`,
  `cocheMenu`, `segmentMenu`), toucher une case puis taper au petit clavier + Entrée (`remplirCases`), panneaux de la droite, du
  cercle et du plan de Gauss (`champPanneau`), boutons de la petite barre (`barreObjet`, ex. Venn → « Probabilités ») ; jamais
  de données injectées : les aides calculées (totaux, Σ P = 1, cumulés, probabilités du Venn) apparaissent comme chez le
  professeur. Échap désélectionne avant la capture (ni cadre, ni poignées, ni panneau). Chaque carte dit son exemple
  (« Exemple : … »). Le cadre du cours est rempli en TEXTE SIMPLE (sans `$`) en attendant sa zone de texte avec `$…$` : sa
  capture sera refaite. Même méthode pour la capture `gabarit-signes` de la fiche « Utiliser un gabarit » (tableau en cours de
  remplissage, petit clavier ouvert ; visite de la projection marquée vue, barres cachées par la souris immobile).
  Contrôle au build : capture
  existante, nom et texte non vides, filtre connu, lien `galerie` connu. Playwright : `scripts/verif-guide/verif-galeries.mjs`.
  Poids : images `ga-*` ≈ 2,9 Mo (113, ≈ 26 Ko en moyenne), budget propre < 3,5 Mo (`verif-galeries.mjs`) ; le « < 3 Mo »
  de `verif-guide.mjs` ne compte plus que le reste du guide.
- Fiches : `/guide/professeur/<slug>` (23 ; `nouvelle-annee` ajoutée le 13/12/2026) et `/guide/eleve/<slug>` (9) — slugs du contrat, ne jamais en renommer un
  (l'aide « ? » et la planche de la projection y renvoient).
- Pages publiques, PRÉ-RENDUES (`scripts/routes.mjs` lit `routesGuide()`), dans le sitemap, `lazy` (`App.tsx`, un seul
  morceau `routes/GuidePage.tsx`).

- `/guide/contenu` et `/guide/contenu/<niveau>/<chapitre>` (12/12/2026, « Tout le contenu du site », choix du professeur
  « Liste par chapitre ») : chiffres du site puis chaque chapitre de chaque année ; page d'un chapitre = par point, ses
  exercices (titre, code, compétences, « Essayer » = lien de la carte « S'entraîner ») et ses ateliers (« Essayer » →
  `#section`), quiz de fin, liens chapitre / feuille / projection. Ton neutre. Voir « Tout le contenu du site » plus bas.

## Contenu en données (comme les chapitres : un gabarit, des données)

- `src/content/guide/types.ts` (schéma), `catalogue.ts` (`DOMAINES_PROFESSEUR` : 10 domaines, `DOMAINES_ELEVE` : 7
  parties), `fichesProfesseur.ts`, `fichesEleve.ts`, `traceur2d.ts` (cartes du domaine déplié, même rang que les
  possibilités), `captures.ts` (ÉCRIT par le script de captures), `index.ts` (accès, `routesGuide()`, recherche).
- Fiche : 3 à 6 étapes courtes, mini-syntaxe `**gras**`, `` `texte à taper` ``, `[[B]]` = touche du clavier ; captures avec
  pastilles `{ n, repere, cadre?, coin? }` (n = numéro d'étape) ; « Voir aussi » (3 liens) ; `motsCles` pour la recherche.
  Libellés des boutons RECOPIÉS du code (vérifier chaque phrase : rien d'inventé).
- Recherche sans serveur (`chercherGuide`) : sans accents ni casse, chaque mot doit commencer un mot du titre, du texte,
  du « où » ou des mots-clés ; titre, fiches et public courant passent devant ; 12 résultats au plus.

## Captures (`scripts/guide/capturer.mjs`, reproductible)

- `node scripts/guide/capturer.mjs --test <build de test> --prod <dist> [scène…]` (`--liste` : les scènes). Scènes en
  plus : un fichier par lot dans `scripts/guide/scenes/*.mjs` (`export function scenes(outils)`, outils communs passés :
  `pause`, `projeter`, `pageFond`, `ouvrirTraceur`…), un préfixe d'id par lot (id en double = erreur). Professeur :
  build de test + faux Supabase de `scripts/verif-espace/` (heure figée au 27/11/2026 10 h pour les pages du carnet ; pas
  dans la projection, sinon les animations du traceur restent figées). Élève : build de PRODUCTION (le build de test est en
  React de développement : `StrictMode` referme aussitôt le panneau « Aa », un `<dialog>`), sauf « Ma classe » (faux Supabase).
- Sorties : `public/guide/<scène>.webp` (WebP encodé par le canvas du Chromium de Playwright, qualité 0,70–0,72 ; 1 280 px
  à dsf 1 pour l'ordinateur, 780 px à dsf 2 pour le téléphone) et `captures.ts` : taille + REPÈRES (boîtes en % de l'image)
  mesurés sur la page au moment de la capture. Les pastilles sont posées en HTML/CSS par-dessus l'image (`CaptureFicheVue`)
  d'après ces repères : refaire une capture ne demande jamais de refaire les pastilles. Un repère introuvable est signalé.
- **Lot V1 de la vitrine (12/12/2026)** — `scenes/pa-professeur-a.mjs` (préfixe `pa-`, 50 scènes) : domaines professeur
  projeter, traceur 3D, exercices, évaluations, impression en images (53 cartes, 50 images neuves + 3 scènes communes
  réutilisées, ≈ 1,4 Mo). Images de carte au format 16:9 cadrées sur la fonction : `cadrer(page, sélecteur, { largeur, haut,
  gauche })` (exporté par le fichier) pose un repère invisible `#pa-cadre` (position fixe) que la scène donne en `cadre` ;
  `dsf: 2` + `cadre` en px pour agrandir un détail (planche « ? », podium, options) ; `qualite` 0,52–0,6 si une image dépasse
  45 Ko. Projection : la visite de 5 bulles est marquée vue (`projection:visite`) — sans ça elle couvre la capture. Documents
  générés (feuille, copie, grille) : la page de l'onglet blob est recopiée dans la page capturée (`ouvrirDocument`).
  « Deux écrans » : montage de deux vraies captures (écran de la classe, vue du professeur). Vérification :
  `scripts/verif-guide/verif-vitrine-a.mjs --dist <dist> [--captures <dossier>]`.
- Poids (relevé le 12/12/2026 avec la vitrine : une capture par possibilité) : chaque image ≤ 80 Ko (viser ≤ 45 Ko), total
  < 15 Mo (contrôlé par `verif-guide.mjs`) — sans effet sur le chargement : une page ne charge que ses images, à la demande. Images JAMAIS précachées (le précache ne prend que `js/css/index.html`),
  `loading="lazy"` (sauf la première capture d'une fiche), en-tête de cache d'une semaine (`public/_headers` chez Cloudflare depuis le 13/12/2026 ; avant : `vercel.json`) :
  Vercel a déjà été suspendu pour trop de requêtes CDN.

## Contrôles

- Au build : `scripts/verifier-liens-guide.mjs` (dans `npm run build`) — toute adresse `/guide/...` écrite entre guillemets
  dans `src/` existe (ancre comprise) ; chaque fiche a 3 à 6 étapes, des captures existantes (image dans `public/guide/`),
  des repères mesurés, des numéros de pastille qui sont des étapes ; fiches citées par les cartes et les domaines ; cartes
  du domaine déplié.
- Playwright : `scripts/verif-guide/verif-guide.mjs --dist <dist> [--captures <dossier>]` (`PORT_VERIF`) — toutes les pages
  sur iPhone 13 et 1 280 × 800, pré-rendu, recherche, bascule, filtre, ancre, thème sombre, précache, poids.

## Vitrine, lot B (12/12/2026) : Mes classes, page de classe, Mes documents, Réglages, et les 7 parties élève en images

- Données : `deplies/professeur-{classes,page-classe,documents,reglages}.ts` (32 cartes, `classes` a des filtres par écran)
  et `deplies/eleve-*.ts` (34 cartes, `rapport: 1.4`, une image de téléphone). Chaque texte décrit l'image, rien de plus.
- Scènes : `scripts/guide/scenes/vitrine-b-professeur.mjs` (`pb-*`, build de test + faux compte) et `vitrine-b-eleve.mjs`
  (`ee-*`, téléphone, build de production ; `ee-code`, `ee-classe`, `ee-revoir`, `ee-ordre` : faux compte, le carnet publie
  d'abord la page de classe). Aucune ne part d'une `url` : `aller()` fige l'heure (27/11/2026 10 h), pose la visite comme faite
  et les données d'exemple (élève : `localStorage` ; professeur : `faux-supabase:db-suivante` = tables remplacées au chargement
  suivant — « pas encore compris » reçus, cours projeté publié, ordre des chapitres), puis `cadrer()` ÉCRIT `scene.cadre` au
  format exact de la carte (16:9 professeur, 1,4 élève) : la carte n'a pas de `cadre` en %. Pièges : dans une étape, tout le
  chapitre est dans le DOM — viser `:visible` ; le QR et le lien de partage affichent l'adresse du serveur local →
  `hote()` la remplace par celle du site avant la capture ; « Écouter » : moteur de voix factice (`FAUSSE_VOIX`, la phrase
  reste « en cours »). Poids : 66 images, ≈ 2 Mo (12–47 Ko chacune ; qualité 0,66 côté élève, plus basse pour les plus chargées).
- Vérification : `scripts/verif-guide/verif-vitrine-b.mjs --dist <dist> [--captures <dossier>]` (`PORT_VERIF`, défaut 5637).

## « Ma préparation » (26/12/2026)

Domaine « projeter » : deux possibilités ajoutées EN FIN de liste (ancres d'avant inchangées) — « Ma préparation : préparer à
l'avance » (carte `pp-mode`) et « J'écris dans : la classe ou ma préparation » (carte `pp-ecrire-dans`), `nouveau: true` ; fiche
`preparer-projeter` : étape 4 complétée et capture `pp-lanceur` (pastille 4 sur « Préparer ou modifier à l'avance »). Scènes :
`scripts/guide/scenes/pp-preparation.mjs` (préfixe `pp-` ; la préparation est faite par l'interface, stylo bleu, puis la 4e C des
données d'essai écrit en rouge). Pas de fiche de plus (le nombre de pages pré-rendues ne change pas).

## Maintenance

Toute nouvelle fonction VISIBLE met à jour le catalogue (une carte dans le bon domaine, `nouveau: true` quelques semaines) et,
si utile, sa fiche ; une fonction qui change d'écran fait refaire sa capture (`capturer.mjs <scène>`). Retirer `nouveau`
quand la fonction n'est plus récente. Un renommage de bouton dans le code = le libellé de la fiche à suivre.

## Tout le contenu du site (`/guide/contenu`, 12/12/2026, chantier vitrine V4)

- **Inventaire LÉGER généré** (jamais les données complètes des chapitres dans le JS du guide) :
  `scripts/guide/inventaire-contenu.mjs` lit `chaptersIndex.ts` (`vite.ssrLoadModule`) et ÉCRIT `src/content/guide/
  contenuResume.ts` (chiffres + chapitres de chaque année, petit : lu par `index.ts` → `routesGuide()`, carte de l'accueil,
  lien des catalogues) et `contenuDetail.ts` (par chapitre : points, exercices, ateliers, quiz ; chargé à la demande par la
  page d'un chapitre seulement). Types : `contenuTypes.ts`. **À jour tout seul** : `npm run build` le lance en PREMIER
  (avant `tsc -b`), il ne réécrit un fichier que s'il change ; `--verifier` échoue si un fichier est périmé. Ne jamais les
  éditer à la main.
- Comptes (seulement ce qui se compte sûrement) : exercices = générateurs DIFFÉRENTS cités (cartes « S'entraîner » +
  quiz de fin) ; ateliers = widgets différents (`tag`) ; exemples = `exemple` + `exempleLibre` hors démonstrations
  (`passagesPoint.ts::estDemonstration`) ; points = sections ; cartes « Teste-toi », mots du cours (lexiques), figures.
  Nom d'un atelier = celui de la carte « Manipuler » (`titreAtelier` : sans « Manipule toi-même — »).
- Rendu : `components/guide/ContenuPages.tsx` + `contenu.css` (classes `ct-*`), aiguillé par UNE ligne de
  `GuidePage.tsx` ; carte « Tout le contenu » sur `/guide`, tuile « Tout le contenu du site » dans le sommaire des deux
  catalogues. Deux images (scènes `scripts/guide/scenes/ct-contenu.mjs` : `ct-generateur`, `ct-atelier`).
- Contrôle au build (`verifier-liens-guide.mjs`, § 5) : chaque chapitre / `#section` existe, chaque générateur cité est au
  registre et son lien « Essayer » = celui de la carte. Playwright : `scripts/verif-guide/verif-contenu.mjs --dist <dist>`
  (`PORT_VERIF`, défaut 5651).
