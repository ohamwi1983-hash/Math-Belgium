# À faire après la remise à zéro du quota hebdomadaire (décisions du professeur, 29/11/2026)

**Ordre décidé par le professeur (mis à jour le 29/11/2026) : 2 (« Je n'ai pas compris ») d'abord, puis 1 (français simple), puis 3 (projection).** « Un mot » affiche « L'essentiel » tant qu'un chapitre n'a pas ses mots du cours ; les « 3 phrases » de chaque point sont écrites directement en français simple. Déjà réécrits : 4e ch. 3 et ch. 4. Toujours : maquettes / captures montrées, puis « Oui »
avant de pousser.

## 1. Français simple + mots du cours (glossaire) pour TOUS les autres chapitres

Comme le pilote validé : 4e « Statistique descriptive » (chapitre 4 de 4e). Méthode : `.claude/rules/content-authoring.md`,
« Français simple et mots du cours » ; brief détaillé (scratchpad, peut avoir disparu) : `brief-fs-extension.md` —
structure inchangée, ≤ 20 mots par phrase visé, vrais mots du cours gardés et expliqués, lexique 30–50 mots par
chapitre, déclaration dans `scripts/lisibilite/chapitres-francais-simple.json`, mesures avant / après, audit,
historique dans `content-history.md`. Limite PWA déjà relevée à 6 Mio (signaler si le paquet principal approche 5,5 Mo).

## 2. Côté élève : « Je n'ai pas compris ce point » (TOUT retenu)

Maquettes en 5 planches du 29/11/2026 (point 4 de 4e « Statistique descriptive ») :
- fin du point : « Tout est clair dans ce point ? » (Oui, j'ai compris = même effet que « J'ai compris » / Pas encore) ;
- panneau « Qu'est-ce qui coince ? » (feuille du bas sur téléphone, panneau de 560 px à droite sur ordinateur), 4 réponses :
  un mot (mots du cours du point ; à défaut « L'essentiel ») / l'exemple (exemple résolu guidé, même choix que
  « Je bloque ») / il me manque quelque chose d'avant (prérequis `utilise` + points d'avant du chapitre, rappel,
  « Revoir ↗ ») / je ne sais pas dire quoi (3 phrases courtes par point — seul texte nouveau — puis exemple guidé
  puis un exercice facile) ; « ‹ Retour » aux 4 choix ;
- « Ça va mieux ? » : oui → compris + un exercice proposé ; pas encore → pastille rose « pas encore compris » (liste des
  points, Ma progression avec « Réessayer les aides » / « C'est bon, j'ai compris », plan de révision = à retravailler),
  question pour le professeur gardée sur l'appareil (champ jamais filtré) ;
- option professeur RETENUE : activée par classe (désactivée d'office, Page des élèves) ; bouton élève « Prévenir sans
  mon nom » jamais coché d'office, une fois par point et par appareil ; envoyé : code de classe, chapitre, point,
  réponse choisie, jour — jamais nom / identifiant / question / résultats ; carte « Ce qui coince · 14 derniers jours »
  dans Mes classes (compte par point, répartition par réponse, « Projeter le point n », « Prévoir pour la prochaine
  séance ») ; migration 0014 à coller par le professeur, effacement après 30 jours, limite par code et par jour.

## 3. Professeur : projection (TOUT retenu, maquettes d'abord)

- Maquettes du lot 2 montrées le 29/11/2026 (`scratchpad/maquette-projection-2/`). Toutes les planches acceptées avec les recommandations (29/11/2026), sauf cache et loupe ; on procède planche par
  planche. Ajouts du professeur : tableau à double
  entrée — nombre de lignes et de colonnes au choix ; cercle trigonométrique — aussi tangente et cotangente (axes
  x = 1 et y = 1, chacun à afficher ou non, « pas défini » quand il le faut ; degrés seulement en 4e).
- Gabarits : boîte à moustaches vierge, tableau à double entrée (totaux calculés), cercle trigonométrique vierge,
  fonds de page (quadrillage, repère vierge, papier pointé).
- Traceur : suites (termes en points + toile d'araignée), tableau de valeurs relié à la courbe ; courbes d'équation
  F(x ; y) = 0 (cercles, coniques, xy = 2…, curseurs compris), coniques commentées (sommets, foyers, directrices,
  asymptotes, excentricité), régions coloriées (inéquations), courbes paramétrées, lieu géométrique avec trace
  (point M sur une courbe via curseur, point P construit, trace animée). Les curseurs de paramètres existent DÉJÀ.
- Traceur 3D : repère qui tourne + bouton perspective cavalière ; points, vecteurs, droites (paramétriques), plans
  (ax + by + cz = d, translucides) ; positions relatives et intersections calculées ; solides (cube, pavé, pyramide,
  tétraèdre) et section par un plan ; vues de face / dessus / côté ; regarder ce que les générateurs d'espace
  (solides 3D) permettent de réutiliser.
- Diapos : texte tapé (formule rendue) et formes (rectangle, cercle, flèche). Cache à dévoiler et loupe REFUSÉS (29/11/2026).
- Rien de retenu côté professeur hors projection (rituel, question flash, calendrier, rattrapage, cotes : refusés).

## 4. Mode correction des textes par l'administrateur (décidé le 01/12/2026 — FAIT le 02/12/2026, voir `.claude/rules/mode-correction.md`)

Maquettes validées (8 planches) : `scratchpad/maquette-correction/` (peut avoir disparu ; refaire à partir de ce résumé).
Le professeur suit TOUTES les recommandations :
- bouton « Corriger ce texte » en tête de chaque point (à côté de « Écouter le point », raccourci Alt + C) ;
- réservé à l'administrateur seul pour commencer (la table garde déjà l'auteur de chaque version) ;
- corrections rangées dans Supabase (migration 0018 à coller par le professeur ; y corriger aussi les 3 messages qui
  tutoient encore : 0001 « Impossible de désactiver ton propre compte », 0009 « …dont tu n'as plus besoin »,
  0010 « …réessaie »), appliquées UNE fois sur les données du chapitre avant l'affichage → cours, Réviser, voix,
  projection, exports suivent ; feuilles d'exercices et évaluations hors périmètre ;
- textes seulement, y compris mots du cours (lexique) et « 3 phrases » de « Je n'ai pas compris » ; titres des points,
  structure, figures, générateurs restent dans le code ; titres d'exemples verrouillés (clés d'énoncés) ;
- édition comme Word sur place (Gras, Formule en jeton KaTeX avec boîte + aperçu, Lien vers un chapitre, ↶ ↷,
  interrupteur « Code »), compteur de lisibilité qui conseille sans bloquer, aperçu élève, « + Ajouter un paragraphe ici »,
  « Masquer ce bloc » (réversible), historique (versions, revenir à une version / au texte d'origine) ;
- empreinte du texte d'origine : si le code change, correction « mise de côté » et signalée (comparer, réappliquer,
  garder le nouveau) ; liste « Corrections du cours » en 3e onglet d'Administration avec « Copier la liste pour
  l'assistant » ; hors connexion : dernière version vue ; « Intègre mes corrections » ~1 fois par mois (Google et
  hors connexion rattrapent ; recouper alors les phrases > 25 mots des chapitres en français simple).
