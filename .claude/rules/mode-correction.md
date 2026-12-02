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
