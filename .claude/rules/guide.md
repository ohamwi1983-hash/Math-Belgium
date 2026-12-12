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
- `/guide/professeur/domaine/traceur-2d` : domaine déplié (une vraie capture par possibilité, filtre par onglet). Un autre
  domaine déplié = son id dans `DOMAINES_DEPLIES` + ses cartes + un rendu (seul le traceur 2D en a un).
- Fiches : `/guide/professeur/<slug>` (22) et `/guide/eleve/<slug>` (8) — slugs du contrat, ne jamais en renommer un
  (l'aide « ? » et la planche de la projection y renvoient).
- Pages publiques, PRÉ-RENDUES (`scripts/routes.mjs` lit `routesGuide()`), dans le sitemap, `lazy` (`App.tsx`, un seul
  morceau `routes/GuidePage.tsx`).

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

- `node scripts/guide/capturer.mjs --test <build de test> --prod <dist> [scène…]` (`--liste` : les scènes). Professeur :
  build de test + faux Supabase de `scripts/verif-espace/` (heure figée au 27/11/2026 10 h pour les pages du carnet ; pas
  dans la projection, sinon les animations du traceur restent figées). Élève : build de PRODUCTION (le build de test est en
  React de développement : `StrictMode` referme aussitôt le panneau « Aa », un `<dialog>`), sauf « Ma classe » (faux Supabase).
- Sorties : `public/guide/<scène>.webp` (WebP encodé par le canvas du Chromium de Playwright, qualité 0,70–0,72 ; 1 280 px
  à dsf 1 pour l'ordinateur, 780 px à dsf 2 pour le téléphone) et `captures.ts` : taille + REPÈRES (boîtes en % de l'image)
  mesurés sur la page au moment de la capture. Les pastilles sont posées en HTML/CSS par-dessus l'image (`CaptureFicheVue`)
  d'après ces repères : refaire une capture ne demande jamais de refaire les pastilles. Un repère introuvable est signalé.
- Poids : ≈ 2,5 Mo pour tout le guide (viser < 3 Mo). Images JAMAIS précachées (le précache ne prend que `js/css/index.html`),
  `loading="lazy"` (sauf la première capture d'une fiche), en-tête de cache d'une semaine (`vercel.json`) : Vercel a déjà été
  suspendu pour trop de requêtes CDN.

## Contrôles

- Au build : `scripts/verifier-liens-guide.mjs` (dans `npm run build`) — toute adresse `/guide/...` écrite entre guillemets
  dans `src/` existe (ancre comprise) ; chaque fiche a 3 à 6 étapes, des captures existantes (image dans `public/guide/`),
  des repères mesurés, des numéros de pastille qui sont des étapes ; fiches citées par les cartes et les domaines ; cartes
  du domaine déplié.
- Playwright : `scripts/verif-guide/verif-guide.mjs --dist <dist> [--captures <dossier>]` (`PORT_VERIF`) — toutes les pages
  sur iPhone 13 et 1 280 × 800, pré-rendu, recherche, bascule, filtre, ancre, thème sombre, précache, poids.

## Maintenance

Toute nouvelle fonction VISIBLE met à jour le catalogue (une carte dans le bon domaine, `nouveau: true` quelques semaines) et,
si utile, sa fiche ; une fonction qui change d'écran fait refaire sa capture (`capturer.mjs <scène>`). Retirer `nouveau`
quand la fonction n'est plus récente. Un renommage de bouton dans le code = le libellé de la fiche à suivre.
