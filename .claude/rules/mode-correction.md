---
paths:
  - src/lib/correctionsCours*.ts
  - src/lib/modeCorrection.ts
  - src/components/correction/**
  - src/components/compte/AdminCorrections*
  - supabase/migrations/0018_corrections_cours.sql
  - scripts/verif-corrections/**
---

# Mode correction des textes par l'administrateur (0018, décidé le 01/12/2026, fait le 02/12/2026)

Demande du professeur : corriger lui-même le texte d'un chapitre (erreur, mauvaise formulation, phrase à ajouter ou à
retirer) « comme dans Word », sans passer par l'assistant. Toutes les recommandations des maquettes suivies : bouton
« Corriger ce texte » en tête de point (Alt + C), administrateur seul, corrections dans Supabase appliquées aux DONNÉES du
chapitre, textes seulement (dont lexique et « 3 phrases »), empreinte du texte d'origine → « mise de côté », onglet
« Corrections du cours » de l'administration, « Intègre mes corrections » ~1 fois par mois.

## Socle

- **Base** (`supabase/migrations/0018_corrections_cours.sql`, à coller par le professeur, rejouable) : table
  `corrections_cours` — une ligne = une VERSION (rien n'est écrasé : c'est l'historique) ; version en vigueur = la plus
  récente de (niveau, chapitre, cible) ; `nature` `texte` / `ajout` / `masquer` (`valeur` 'oui' / 'non') ; `valeur` NULL =
  retour au texte d'origine (ou ajout supprimé) ; `empreinte` du texte d'origine ; `origine` (texte du code au moment de
  la correction, pour comparer et pour l'assistant) ; `etat` `active` / `integree` ; `auteur`. RLS : lecture complète,
  insertion (auteur = soi, état actif) et changement d'état : `est_admin()` seul ; déclencheur : une version ne se modifie
  pas (seul `etat` change). Lecture publique par `corrections_chapitre(p_niveau, p_chapitre)` (SECURITY DEFINER, `anon` et
  `authenticated`) : versions en vigueur non nulles et actives, sans auteur ni texte d'origine. Aucune donnée d'élève.
  La même migration passe au vouvoiement les trois messages SQL qui tutoyaient (0001 `admin_definir_actif`, 0009
  `partages_plans_avant_insertion`, 0010 `nouveau_code_classe`) — fonctions recréées à l'identique sauf le message.
- **Cibles** (`src/lib/correctionsCours.ts`, PUR) : chemin dans les données, en coordonnées du CODE (les ajouts /
  masquages ne décalent jamais les autres cibles) — conteneur `lede` / `intro` / `s:<id>` / `recap` / `formulaire` /
  `lexique:<mot>` puis segments (`s:<id>/blocks/3/items/1`, `s:<id>/essentiel/0`, `lexique:<mot>/definition`…) ; ajout :
  `<blocs>/apres/<i>/<rang>` (listes de blocs de premier niveau seulement, `i` = −1 au début) ; masquage :
  `<blocs>/<i>/masque`. Liste blanche : `ciblesModifiables` (para, listes et encadrés, étapes et résultat d'un exemple,
  exemple libre, vrai / faux, historique, application, essentiel, 3 phrases, rappels « utilise », cartes Teste-toi,
  synthèse, checklist, forward, formulaire, lexique, lede) — JAMAIS titres, libellés, badges (clés des énoncés),
  figures, tableaux, cartes d'entraînement, ateliers.
- **Application** : `appliquerCorrections(origine, corrections, { admin })`, une fois, dans `ChapterRoute`
  (`ChapitreCorrige`) et `ProjectionPage` (`ProjectionCorrigee`) → tout ce qui lit le chapitre de ces pages suit (cours,
  Réviser, voix, projection, exports, « Je n'ai pas compris »). Copie sur écriture (le reste du chapitre est partagé) ;
  sans correction : l'objet d'origine. Empreinte (FNV-1a, `f1:xxxxxxxx`) du texte à la cible = celle de la correction →
  appliquée ; sinon le même texte d'origine est cherché dans le même conteneur (texte déplacé) ; sinon, si le code contient
  déjà la valeur → « intégrée » ; sinon « mise de côté » (jamais écrasée). Ajout / masquage : empreinte du bloc d'ancrage
  (JSON). Mode admin : blocs masqués gardés et marqués, chemin de chaque bloc (`metaBloc`, `cibleDuChamp`).
- **Lecture publique** (`src/lib/correctionsCoursDonnees.ts`) : `fetch` REST direct de `corrections_chapitre` avec la clé
  publique (`supabase.ts::pointAccesPublic`) — supabase-js n'est PAS chargé sur une page de cours ; jamais pendant le
  pré-rendu (`window.__prerendu`) : Google et le hors connexion gardent le texte du code jusqu'à l'intégration ; 404
  (0018 absente) = aucune correction ; panne = dernière liste connue. Mémoire `localStorage['corrections:<niveau>/<slug>']`
  appliquée dès le premier rendu (hors connexion = dernière version vue). En développement, le faux client de test
  (`supabase.ts::fauxClientDeTest`) remplace le `fetch`.
- **Mode correction** (`src/lib/modeCorrection.ts`) : `useEstAdmin`, `useModeCorrection` (ouvert ET admin, état de
  l'onglet en `sessionStorage['mode-correction']`), `definirModeCorrection`.
- **Écriture** : `enregistrerVersion` (insertion puis relecture du chapitre), `historiqueCible`, `listerToutesVersions`,
  `changerEtat`, `versionsEnVigueur`, `ErreurCorrections` (`tableAbsente` → « collez 0018… »).
- **Vérifications** : `node scripts/verif-corrections/lancer.mjs` (logique pure, esbuild + node) ; faux client
  `scripts/verif-espace/faux-supabase.js` (table `corrections_cours` admin seul, `corrections_chapitre`, option `sans0018`).
- **« Intègre mes corrections »** (assistant) : le professeur colle la liste copiée depuis l'onglet ; recopier chaque
  « Après » dans le fichier du chapitre (cible → champ), les ajouts comme blocs `para` à leur place, retirer les blocs
  masqués ; `npm run controle:lisibilite` (chapitres en français simple : phrases > 25 mots) ; build ; mise en ligne. Les
  corrections deviennent alors « intégrées » d'elles-mêmes (le code contient leur valeur) ; le professeur les archive
  (« Marquer comme intégrées »).

## Onglet « Corrections du cours » de l'administration (chantier MC-C, 02/12/2026, maquettes 5 et 6)

- **Où** : 3e onglet de `/admin` (`routes/AdminComptes.tsx`, `?onglet=corrections`, mêmes règles d'onglets : `role=tablist`,
  flèches qui bouclent sur les trois, Début / Fin, tabindex itinérant ; compteur = lignes visibles hors archivées). Bandeau
  propre à l'onglet (crayon, « Corrections du cours », « Ce que vous avez corrigé… Seul l'administrateur voit cette page. »,
  pastilles « n en ligne · n mises de côté · n à archiver ») ; sur les deux autres onglets, pastilles « n corrections mises de
  côté » et, avec le rappel, « n corrections à intégrer ». **`?chapitre=<niveau>/<slug>`** filtre sur un chapitre (lien
  « Mes corrections » du mode correction : `/admin?onglet=corrections&chapitre=4e/statistique-descriptive`). Composant
  `components/compte/AdminCorrections.tsx` + `admin-corrections.css` (classes `adco-*`, jetons du site ; aperçu de la liste
  sur `--admin-sombre`), chargés avec la page d'administration (déjà réservée à l'admin : rien pour les visiteurs).
  `useCorrectionsAdmin(client)` lit `listerToutesVersions` dès l'ouverture de `/admin` (compteur, pastilles).
- **Logique PURE** `lib/correctionsCoursListe.ts` : `lignesCorrections(toutes, { maintenant })` = une ligne par texte
  (niveau, chapitre, cible), version en vigueur + historique, ÉTAT calculé par `appliquerCorrections` sur le chapitre
  d'ORIGINE (`findChapter`) : `en-ligne` (appliquée ; `deplacee` + `cibleReelle` si le texte a été retrouvé ailleurs dans le
  point), `mise-de-cote` (+ `texteActuel` du code ; chapitre disparu aussi), `a-archiver` (le code contient la valeur),
  `retiree` (`valeur` NULL ou masquage « non », montrée 30 jours), `archivee` (`etat = 'integree'`, repliée « Archivées
  (n) »). `decrireCible` → « Point 4 · paragraphe 2 » / précision (« « Méthode » · ligne 2 », « après l'encadré « … » »,
  « phrase 1 · titre du point ») / ancre (`#section`, `#reviser`). `trierLignes` / `grouperParChapitre` (ordre de `LEVELS`,
  mises de côté en tête du chapitre). `lignesPourAssistant` (lignes en ligne, cible RÉELLE) → `texteListePourAssistant`.
  `rappelIntegration` : plus de 10 en attente (`SEUIL_RAPPEL`) OU la plus ancienne depuis plus d'un mois (mois calendaire).
  `diffMots` / `resumeDiff` (jetons : formule `$…$`, gras, lien `[[…]]` jamais coupés ; deux changements séparés par moins
  de 3 mots n'en font qu'un ; contexte « … » de 6 mots). `fusionnerTextes(origine, valeur, actuel)` : changements de la
  correction remis sur le nouveau texte du code ; là où le code a changé le MÊME passage, la correction gagne (cas de la
  planche 6), le reste du code est gardé (`gardes` / `ecartes`). `versionReappliquee` (texte : empreinte + origine du texte
  ACTUEL du code ; ajout / masquage : empreinte du bloc actuel à l'ancre) et `versionRetour` (`valeur: null`, ancienne
  empreinte). Dates à l'heure de Bruxelles (« 01/12 · 14 h 32 »).
- **Écran** : bloc « n corrections à intégrer dans le code du site » (cadre accentué + « Il est temps d'intégrer : plus de
  10 corrections attendent, et la plus ancienne attend depuis le 20/10 (plus d'un mois). » quand le rappel s'applique) avec
  « Copier la liste pour l'assistant » (presse-papiers ; refus → zone de texte sélectionnée à copier à la main) et l'aperçu
  exact de la liste (`<pre>` à droite ; téléphone : « Voir la liste qui sera copiée ») ; puces Toutes / En ligne / Mises de
  côté / À archiver (non vides + Toutes + l'active) et liste « Chapitre » ; « n corrections sont déjà dans le code du site »
  + « Marquer les n comme intégrées » (`changerEtat`) ; groupes par chapitre (titres réels), lignes Où / Ce qui a changé
  (comparaison mot à mot rendue par `RichText`, `<del>` / `<ins>` avec « [retiré : … ] » lu) / Quand (« n versions ») / État,
  « Voir › » (`/{niveau}/{slug}#{section}`), « Marquer comme intégrée » (à archiver), horloge = historique dépliable.
  **Mise de côté** (« Revoir › ») : trois colonnes (texte d'origine au moment de la correction / votre correction / nouveau
  texte du code, chacune avec ce qui a changé), proposition de fusion, « Réappliquer sur le nouveau texte… » (champ
  prérempli avec la proposition, aperçu élève en direct, Échap annule, « Enregistrer et réappliquer » → nouvelle version),
  « Garder le nouveau texte du code » (confirmation DANS la page : focus Annuler, Échap → version `valeur: null`), « Plus
  tard », « Voir dans le chapitre », « C'est déjà dans le code : marquer comme intégrée ». Texte disparu : « Abandonner cette
  correction ». Ajout / masquage dont l'ancre a changé : « Réappliquer après le bloc actuel… » / « Masquer le bloc actuel… »,
  « Choisir un nouvel endroit dans le chapitre », « Abandonner cet ajout / ce masquage ». 0018 absente : message
  `ErreurCorrections.tableAbsente` à la place de la liste (les autres onglets marchent) ; liste vide : « Aucune correction pour
  l'instant : ouvrez un chapitre, puis « Corriger ce texte ». ». Téléphone : cartes empilées, cibles ≥ 44 px.
- **Correction du socle** (même jour) : un AJOUT déjà recopié dans le code (paragraphe `para` de même texte dans la même liste
  de blocs) est « intégré » (`appliquerCorrections`) — avant, l'ancre étant inchangée, il s'affichait EN DOUBLE après
  « Intègre mes corrections ». Un masquage intégré (bloc retiré du code) reste « mis de côté » : l'administrateur le marque
  « déjà dans le code ».
- **Vérifications** : `node scripts/verif-corrections/lancer.mjs` lance chaque `*.test.ts` du dossier (`liste.test.ts` :
  états, lieux, groupes, liste, rappel, diff, fusion, nouvelles versions) ; données fictives `scripts/verif-corrections/
  donnees-admin.ts` (19 lignes : en ligne, déplacée, mises de côté texte / texte disparu / ajout, intégrées, ajout, masquage,
  retour à l'origine, deux versions d'un même texte, 12 en attente dont une du 20/10, une archivée) ; Playwright
  `scripts/verif-corrections/verif-admin.mjs <build de test> [captures]` (build `NODE_ENV=development vite build --mode test`,
  faux client `verif-espace/faux-supabase.js` + RPC de liste des professeurs, heure figée au 08/12/2026 ; variables Supabase factices sur la
  ligne de commande : `VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux`) — 200
  vérifications (1 280 px et iPhone 13, clair et sombre : états et compteurs, puces, `?chapitre=`, KaTeX sans erreur, copie
  relue + repli, réappliquer / garder / abandonner, marquer comme intégrée(s), onglets au clavier, 0018 absente, liste vide,
  non-admin, cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur console) ; logique : 58 (`liste.test.ts`) + 32 (socle).
  Colonne des actions de largeur FIXE (148 px) : « Marquer comme intégrée » passe sous « Voir » sans rétrécir « Ce qui a
  changé » de sa seule ligne.
