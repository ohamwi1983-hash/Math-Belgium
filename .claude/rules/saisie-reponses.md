---
paths:
  - "src/entrainement/**"
---

# Saisie des réponses dans les générateurs — LA FAÇON DU PROFESSEUR (obligatoire)

Décision du professeur (05/12/2026, après un audit qui a trouvé ≈ 24 familles ajoutées et 32 nouveaux générateurs
qui inventaient leur propre façon de demander la réponse) : **tout générateur nouveau et toute famille (variante)
ajoutée à un générateur existant demande la réponse EXACTEMENT comme les générateurs du professeur.** On n'invente
jamais une autre manière (pas de liste tapée avec « ; », pas d'ensemble tapé en entier, pas de mot à taper,
pas de rangée de boutons qui insèrent ∞ / π / √ dans un champ, pas de consigne dans le placeholder).

## Règle d'or

1. **Famille ajoutée à un générateur existant (copie ou non)** : elle RÉUTILISE LES ÉCRANS de ce générateur
   (« voie 1 » : modèles conformes 56gen60 `sommeCauchy`, 56gen64 `manuel`, 56gen11 `malthus`, 56gen36
   `periodesCourtes`). Dans un même générateur, deux façons de saisir sont interdites.
2. **Générateur nouveau** : il reprend l'écran du générateur DU PROFESSEUR le plus proche (composants listés en
   A-14) et la convention ci-dessous. Références « du professeur » : écrans faits sur mesure de `4e/`,
   `5e-4h/` (5gen1–35, 39–43), `6e-6h/` (6gen1–≈99). ATTENTION : le socle `AppEcransTrigo` / `EtapeEcransTrigo`
   et 5gen44–81, 6gen100–163, gen92–135 ont été créés par des agents : ce ne sont PAS des références.
3. **Décisions du professeur sur les points où ses générateurs variaient** :
   - **Limite dans un générateur nouveau : comme 5gen20** — limite infinie = choix fermé par boutons « +∞ » / « −∞ »,
     « la limite n'existe pas » = bouton, limite finie = champ « \lim … = » avec « ex : 2,5 ». Jamais de mot à
     taper, jamais de bouton qui insère « ∞ » dans un champ. Dans une COPIE : la façon de la copie (5gen22 : on tape
     « ex : 7,5 ou −∞ » ; 6e : boutons +∞ / −∞ / 0 / « Valeur finie »).
   - **Asymptote dans un générateur nouveau : l'élève TAPE l'équation entière** (« AV : » puis « ex : x=11 »,
     « ex : y=2x+1 », comme `EtapeAVEtudeComplete` / `EtapeAsymptoteInfiniEtudeComplete`). Dans une copie : la façon
     de la copie (5gen22 : « AV : x = » dans l'étiquette).
   - **Socle `AppEcransTrigo` : remis à la façon du professeur partout** (étiquette KaTeX « q = » à gauche du champ,
     « ex : », messages au gabarit) — FAIT au lot 2 (voir « Socle d'écrans » ci-dessous).
   - **Décisions du 05/12/2026 (fin du lot 2)** :
     - **Sinusoïdes : UN paramètre par écran** dans les nouveaux générateurs (comme 5gen8 / 5gen13), chaque écran avec
       sa consigne et son aide. Mécanisme : définition d'ÉCRAN `scinderDefinition` (`5e-6h/commun56/scissionEcrans56.ts`,
       3ᵉ argument `TextesEcranScinde` : consigne, aide 1, aide 2, message par écran) ; le papier et les `?code=` gardent la
       définition d'origine. Fait : 56gen47 (A, b ; ω, φ), 56gen48 (A, ω ; son A, son B), 56gen50 (T, f) ; 56gen34 et
       56gen39 au lot 1. 56gen49 (règle des douzièmes : durée / heure-marée, marnage / fraction, heure / hauteur) ne
       regroupe pas de paramètres de sinusoïde : inchangé. Les autres regroupements (N(x)/D(x), Q/R, f(a)/f'(a)…) restent.
     - **π et racines : les DEUX écritures dans le placeholder** — « ex : 5π/7 ou 5pi/7 », « ex : √3 ou sqrt(3) »
       (« ex : π/4 (ou pi/4) ou 0,79 » quand l'exemple a déjà deux formes) ; les deux sont acceptées.
     - **Cas sans référence (facteurs premiers, 0,1(6), 8 h 59)** : champ libre, « ex : … » hors tirages, aucun bouton,
       toutes les écritures raisonnables acceptées (2^3*3^2, 2³·3², 2^3·3^2, 2^3 3^2 ; 8h59, 8 h 59, 8:59 ; 7,1(45)) et
       message au gabarit.
4. **Contrôle avant toute fusion** (coordinateur) : relire chaque écran nouveau contre cette règle ; un écart = la
   fusion est refusée.

## A-0. Règles communes à tout écran de saisie

1. **Consigne d'écran** : une phrase à l'impératif et au tutoiement, au-dessus des champs (`<p className="prompt-text">`).
   Verbes du professeur, par fréquence (20 fichiers `ui5e/format*` de référence) : **Calcule** 55, **Détermine** 27,
   Donne 23, Résous 15, Quel/Quelle 25, Écris 13, Pose 7, Exprime 6, Choisis 5, Complète 4.
   La précision demandée et la forme attendue vont DANS la consigne :
   - « Calcule l'aire A₁ du grand secteur (arrondis à l'unité près). » (`5e-4h/ui5e/formatGeometrieCercle.ts:103`) ;
   - « Résous, trouve n (un rang est toujours un entier positif, aucun arrondi accepté). » (`5e-4h/ui5e/formatSuiteArithmetique.ts:340`) ;
   - « Exprime la formule générale uₙ, avec u₁ et r substitués (utilise "n" comme variable). » (`…formatSuiteArithmetique.ts:320`) ;
   - « Détermine la limite à gauche, puis la limite à droite. » (`5e-4h/ui5e/formatLimites.ts:335`).
2. **Étiquette** : la grandeur cherchée en KaTeX suivie de « = », à gauche du champ et sur la même ligne
   (`<div className="field field-inline">` + `<label className="field-label field-label-minuscule"><Katex …/>`).
   Exemples : « u_n = », « q = », « \lim_{x\to 3^-} f(x)= », « N(x) = », « θ (radians) = », « A₁ = ».
   Voir `5e-4h/components5e/EtapeChampSimpleSuiteArithmetique.tsx:77-89`, `EcranSaisieLimites.tsx:96-121`,
   `5e-4h/ui5e/formatGeometrieCercle.ts:77-95`. L'unité est dans l'étiquette (« θ (radians) = ») ou dans la consigne.
3. **Placeholder** : toujours un EXEMPLE, de la forme **`ex : <exemple>`** (« ex », sans point, espace, deux-points).
   L'exemple est choisi HORS de l'espace des tirages, pour ne jamais souffler une réponse (commentaires explicites :
   `EtapeChampSimpleSuiteArithmetique.tsx:54-62`, `EtapeChampGeometrieCercle.tsx:58-60`,
   `ui5e/formatParametresSinusoide.ts:225-236`, `EtapeChampSimpleModelisation.tsx:39-48`).
   Compte : 4e = 214 « ex : » contre 0 « ex. : ». Le placeholder ne contient pas la consigne.
   Rares exceptions descriptives chez le professeur : « valeur exclue » (`EnsembleReelGuideBuilder.tsx:208`,
   `EtapeListeNombresEtudeComplete.tsx:69`), « borne inf » / « borne sup » (`EtapeListerIntervalles.tsx:66,73`),
   « nombre ou ±inf » (`App5gen24.tsx:383`), « arrondi au dixième » (`App5gen35.tsx:386`).
4. **Frappe libre** : `type="text"`, jamais bloquée, seul `normaliserSigneMoins` est appliqué (CLAUDE.md).
   « Valider » reste grisé tant qu'un champ est vide.
5. **Saisie illisible** (`parse_error`) : rien n'est transmis au moteur et aucune tentative n'est comptée
   (`useTentativeLisible`, `4e/components/RetourSaisie.tsx:44-63`). Le message suit TOUJOURS ce gabarit :
   **« <Nature> non reconnu(e) : écris …, par exemple … (…). Cette saisie ne compte pas comme une tentative. »**
   Exemples :
   - `4e/components/RetourSaisie.tsx:17-40` : « Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif). » ;
   - `5e-4h/components5e/RetourSaisieTrig.tsx:25-38` : « Nombre non reconnu : écris un angle en radians, par exemple 5π/6 ou 2,62. », « Solutions non reconnues : … » ;
   - `5e-4h/ui5e/retoursLimites.ts:13-24` : « Limite non reconnue : écris un nombre (par exemple −3 ou 7/2), +∞ ou −∞ (« +inf », « -inf » sont acceptés). » ;
   - `5e-4h/ui5e/retoursFonctions1.ts:44-50`.
   **Message propre AU CHAMP (12/12/2026)** : la nature et l'exemple sont ceux de la case (« Effectif non reconnu : écris
   un nombre entier, par exemple 3. », « Fréquence non reconnue : écris un nombre, sans le signe %, par exemple 30. »),
   jamais « la place de x » dans un champ de nombre. Outils : `useTentativeLisible().essayer(message | null, envoyer)` et
   `MessageIllisible` (`4e/components/RetourSaisie.tsx`), `messageIllisible(début, exemple)`,
   `messageIllisibleSelonPlaceholder`, `messageIllisibleChamps` (`entrainement/components/saisieIllisible.ts` : l'exemple
   est celui du placeholder « ex : … », déjà hors tirages). Chaque refus émet `generateur:saisie-illisible` (« Je bloque »).
   Valeur approchée alors que la forme exacte est demandée : « C'est une valeur approchée : on demande la valeur
   exacte (…). Cette saisie ne compte pas comme une tentative. » (`retoursLimites.ts:22`, `RetourSaisie.tsx:35`).
6. **Réponse fausse** : un message ciblé sur l'erreur du cours, puis « Incorrect — tentative n/3, réessaie. »
   (`5e-4h/ui/messageErreur.ts:12-17`). Trois tentatives pour un champ, une seule pour un choix fermé.
7. **Aides** : le bouton « Aide » (`BoutonAide`) ouvre deux niveaux.
8. **Aperçu KaTeX en direct** au-dessus d'un champ d'expression (`ApercuExpressionLatex`), par exemple « N(x) = »
   avec `apercu: true` (`App5gen20.tsx:335-336`).

## A-1. Nombre (entier, décimal, fraction)

- Un champ par nombre ; étiquette KaTeX « u_{12} = » ; placeholder « ex : 13/7 ou 2,4 », « ex : 12 », « ex : 2,5 ».
  Exemples : `EtapeChampSimpleSuiteArithmetique.tsx:62`, `EtapeChampSimpleModelisation.tsx:42-48`,
  `4e/ui/formatCaracteristiquesDroite.ts:372-376` (`PLACEHOLDER_COORDONNEE = "ex : 7/2"`, `PLACEHOLDER_ANGLE = "ex : 40"`).
- Accepté : virgule ou point, fraction a/b, « − » normalisé ; parfois les milliers.
  Message : « Nombre non reconnu : écris un nombre, par exemple −3, 7/2 ou 2,5. » (`retoursFonctions1.ts:45`).
- Arrondi : la précision est dans la consigne (« arrondis à l'unité près »), pas dans le placeholder.

## A-2. Valeur exacte (racine, π)

- Placeholder qui montre une écriture tapable : « ex : 2√11 ou rac(44) » (`4e/ui/formatDeplacementsSuccessifs.ts:251`),
  « ex : −rac(2)/2 » (`4e/components/EtapesValeurExacte.tsx:143`), « ex : 6sqrt(5) pour 6√5 » (`4e/components/EtapeZeros.tsx:104`),
  « ex : 5pi/7 » (`5e-4h/ui5e/formatParametresSinusoide.ts:230`), « ex : 2π/5 » (`5e-4h/components5e/EtapeSolutionsEgalite.tsx:72`).
- **Pas tranché** : le professeur écrit tantôt le symbole (π, √ : 47 placeholders), tantôt la syntaxe clavier
  (pi, sqrt, rac, ^ : 155). Un seul bouton d'insertion chez lui : « √ » qui insère « rac( »
  (`4e/components/EtapesValeurExacte.tsx:148-157`), avec une ligne d'aide sous le champ « Valeur exacte : fraction
  a/b, racine rac(…) (ou le bouton √), parenthèses. ». Aucune rangée de boutons π, √, ∞… dans les écrans 5e du professeur.

## A-3. Expression algébrique, fonction

- Étiquette « f'(x) = », « N(x) = », « D(x) = », placeholder en syntaxe clavier : « ex : 6x^5 − sin(x) »
  (`EtapeCalculerFonctionDerivee.tsx:84`), « ex : 2(x − 7)(x + 9) » (`App5gen20.tsx:335`), « ex : 2x^2 - 5x + 3 » (4e).
- Aperçu KaTeX au-dessus du champ.
- Message « Expression non reconnue : vérifie les parenthèses, les signes et la place de x. »
  (`RetourSaisie.tsx:38`, `retoursLimites.ts:16`).
- Rappel de syntaxe en petit texte sous le champ quand il faut : « Saisie : sqrt(…) ou √ pour la racine carrée,
  cbrt(…) ou ∛ …, abs(…) ou |…| …, ^ pour une puissance. » (`5e-4h/components5e/EtapeDecompositionFonction.tsx:113`).
- Nombre de fonctions d'une décomposition NON annoncé : on ajoute des lignes avec « + Ajouter une fonction »
  (`EtapeDecompositionFonction.tsx:100,111`).

## A-4. Équation de droite, d'asymptote

- Asymptotes d'un graphique (5gen22) : des boutons ajoutent une ligne « AV : x = », « AH : y = », « AO : y = » ;
  placeholder « ex : 7,5 » (AV/AH) ou « ex : 5x + 12 » (AO) ; « × » retire une ligne ; case « Aucune asymptote ».
  Le nombre de lignes ne trahit rien. Voir `5e-4h/components5e/EtapeEquationsAsymptotes.tsx:86-137` et le libellé
  « Écriture non reconnue : tape un nombre (ex. 7,5) pour une asymptote verticale ou horizontale, une expression en x
  (ex. 5x + 12) pour une oblique. » (ligne 137).
- Droite y = … : étiquette « y = » et placeholder « ex : 7x − 11 » (`App5gen21.tsx:372`). Message : « Équation non
  reconnue : écris l'expression de la droite, par exemple 2x − 3 (le « y = » est facultatif). » (`retoursLimites.ts:19`).
- **Pas tranché** : « x = » est tantôt dans l'étiquette (5gen22), tantôt tapé par l'élève (« AV : » puis
  « ex : x=11 », `EtapeAVEtudeComplete.tsx:83-89` ; « AH : » + liste horizontale/oblique + « ex : y=9 »,
  `EtapeAsymptoteInfiniEtudeComplete.tsx:72-83`). 4e : « ex : 7x-y+50=0 » (`4e/ui/formatRelationsDroites.ts:384`).

## A-5. Limite (réel, +∞, −∞, n'existe pas, à gauche / à droite)

- Étiquette toujours complète en KaTeX : « \lim_{x\to 3^{-}} f(x)= », « \lim_{x\to +\infty} f(x)= »
  (`5e-4h/ui5e/formatLectureGraphiqueLimites.ts:39-45`) ou « \lim = » (`formatLimites.ts:313-317`). La gauche /
  droite s'écrit en exposant ⁻ / ⁺ dans l'étiquette, avec un champ par limite.
- **Trois manières chez le professeur (pas tranché)** :
  1. 5gen22 (lecture graphique) : champ libre, placeholder « ex : 7,5 ou −∞ », on TAPE ±∞ (« inf », « +inf »
     acceptés), aucun bouton (`EtapeComportementsLimites.tsx:64-90`). 5gen24 : « nombre ou ±inf » (`App5gen24.tsx:383`).
  2. 5gen20 (calcul) : limite infinie = CHOIX FERMÉ entre deux boutons « +∞ » / « −∞ » (`App5gen20.tsx:270-273`).
     Gauche et droite = deux questions à boutons (`App5gen20.tsx:364-378`). « la limite n'existe pas » = un BOUTON
     d'option (`App5gen20.tsx:380-391`). Limite finie = champ « \lim = » avec « ex : 2,5 » (`App5gen20.tsx:435`).
  3. 6e (6gen6) : boutons « +∞ », « −∞ », « 0 » et « Valeur finie », ce dernier ouvrant un champ « ex : 3/2 »
     (`6e-6h/components6e/EtapeReponseLimite.tsx:9,79-95`).
  Constante des trois : **jamais de mot à taper** (« n'existe pas », « aucun ») et **jamais de boutons qui insèrent
  « ∞ » dans un champ**.

## A-6. Intervalle, domaine, ensemble

- **Construction guidée, jamais d'ensemble tapé en entier** (`5e-4h/components5e/EnsembleReelGuideBuilder.tsx`,
  commentaire de tête : « jamais de LaTeX libre à parser ») :
  - boutons de forme « ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) » (lignes 184-200) ;
  - « ℝ (sauf) » ouvre un champ par valeur exclue (placeholder « valeur exclue ») avec « + Ajouter un point » (lignes 208, 229-230) ;
  - « Intervalle(s) » ouvre des morceaux : bouton crochet « [ » / « ] » qui bascule, champ de borne, boutons
    « −∞ » / « +∞ » qui basculent, « + Ajouter un morceau » (`5e-4h/components/MorceauFractionInput.tsx:50-74`,
    `ListeMorceauxFractionInput.tsx:30-31`) ;
  - aperçu KaTeX de l'ensemble construit.
- Variante 4e : boutons crochets, deux champs de borne et « Dans la borne choisie : −∞ / +∞ », avec l'aide « Touche
  un crochet pour le choisir ou le retourner. Une borne : un nombre, une fraction comme 5/2, ou ∞. »
  (`4e/components/EtapesTransformationsEnsembles.tsx:198-225`).
- Domaine écrit « x ≠ … » ligne par ligne, avec « + Ajouter une valeur exclue » (`EtapeListeNombresEtudeComplete.tsx:65-78`).

## A-7. Couple, coordonnées

- Un champ par coordonnée : « x_0 = », « y_0 = », placeholder « ex : −2 », plus un bouton « Aucun point commun »
  (`App5gen21.tsx:484-514`). 4e : `PLACEHOLDER_COORDONNEE = "ex : 7/2"` partout. Jamais « (x ; y) » tapé dans un seul champ.

## A-8. Plusieurs réponses (liste)

- D'abord le choix « Aucune solution » / « Au moins une solution », puis UN champ par valeur (placeholder
  « solution 1, ex : −3 »), « × » pour retirer, « + Ajouter une solution », aperçu « S = {…} »
  (`4e/components/EtapeZeros.tsx:139-190`).
- Deux valeurs possibles de q : « q = » puis « + Ajouter une autre valeur » → « q₁ = », « q₂ = »
  (`5e-4h/components5e/EtapeTrouverQ.tsx:76-96`). Solutions trigonométriques : une ligne par solution,
  « + Ajouter une solution » (`EtapeSolutionsEquationTrig.tsx:87`).
- **Exception** : le message « Solutions non reconnues : écris chaque valeur …, séparées par « ; » » existe
  (`RetourSaisieTrig.tsx:36`, `retoursLimites.ts:20`), mais l'écran de saisie lui-même ajoute des lignes. La liste
  tapée avec « ; » n'est pas la manière du professeur.

## A-9. « Existe / n'existe pas », « aucun »

- Deux boutons « N'existe pas » / « Existe » ; « Existe » ouvre le champ « f(g(−7)) = » sans placeholder
  (`5e-4h/components5e/EtapeQuestionComposeeGraphique.tsx:90-112`). Consigne : « Calcule (f∘g)(−7) = f(g(−7)),
  si cette image existe. » (`5e-4h/ui5e/formatComposeeGraphique.ts:25`).
- De même : bouton « Aucun point commun » (`App5gen21.tsx:513`), case « Aucune asymptote »
  (`EtapeEquationsAsymptotes.tsx:121-123`), bouton « Aucune solution » (`EtapeZeros.tsx:142`).

## A-10. Choix (QCM, boutons, listes déroulantes)

- Boutons `btn` / `toggle-active` dans une grille `.options-grid` (plusieurs par ligne quand ils sont courts) ;
  options en KaTeX si besoin (`EcranSaisieLimites.tsx:155-200` `EcranChoixLimites`, `EtapeQCMClassique.tsx:56-89`).
  Une tentative.
- Liste déroulante rare (`<select className="ce-select">`, `EtapeAsymptoteInfiniEtudeComplete.tsx:72`).
- Consigne : « Choisis ta réponse. », « De quel type de limite s'agit-il ? » (`formatLimites.ts:331`).

## A-11. Vrai / faux

- Deux boutons « Vrai » / « Faux » (`5e-4h/components5e/EtapeQuestionQuizSuites5e.tsx:24-28`), une tentative.
  (Respecté par les nouveaux générateurs : `OPTIONS_VF`.)

## A-12. Angle, radian

- Étiquette avec l'unité : « θ (radians) = » (`formatGeometrieCercle.ts:78`) ; placeholder « ex : 0,05 »
  (`EtapeChampGeometrieCercle.tsx:60`) ou « ex : 2π/5 » (exact).
- Messages : « Nombre non reconnu : écris un angle en radians, par exemple 5π/6 ou 2,62. » ; degrés : « …par exemple
  135 ou 37,5. » (`RetourSaisieTrig.tsx:26-27`).
- Sinusoïdes : UN paramètre par écran (« Amplitude = », « ω = », « T = », « φ = », « b = »),
  `5e-4h/ui5e/formatParametresSinusoide.ts:211-236` (5gen8) et `EtapeChampSimpleModelisation.tsx:42-48` (5gen13).

## A-13. Signe

- Boutons « + » / « − » dans les tableaux de signes (4e, 5e) ; pas de saisie libre. (Pas d'écart relevé.)

## A-14. Composants et fonctions à réutiliser

`components5e/EcranSaisieLimites.tsx` (`EcranSaisieLimites`, `EcranChoixLimites`), `components5e/PiedEcranFonctions.tsx`,
`4e/components/RetourSaisie.tsx` (`useTentativeLisible`, `MessageRetour`, `MESSAGE_*`), `components5e/RetourSaisieTrig.tsx`
(`MESSAGES_ILLISIBLE_TRIG`), `ui5e/retoursLimites.ts` (`MESSAGES_ILLISIBLE_LIMITES`), `ui5e/retoursFonctions1.ts`,
`components5e/EnsembleReelGuideBuilder.tsx`, `components/MorceauFractionInput.tsx`, `components/ListeMorceauxFractionInput.tsx`,
`components5e/EtapeEquationsAsymptotes.tsx`, `components5e/EtapeQuestionComposeeGraphique.tsx`, `components5e/EtapeTrouverQ.tsx`,
`4e/components/EtapeZeros.tsx`, `components/ApercuExpressionLatex.tsx`, `ui/messageErreur.ts::formatMessageErreur`,
`lib/normaliserSaisie.ts::normaliserSigneMoins`.


## Socle d'écrans `AppEcransTrigo` / `EtapeEcransTrigo` (après le lot 2)

Pour un générateur NOUVEAU, le socle reste permis : il rend désormais les écrans à la façon du professeur. Contrat
`5e-4h/ui5e/ecransTrigo.types.ts` :
- **Étiquette** : `labelLatex` (« q= ») À GAUCHE du champ, sur la même ligne (`field field-inline`) ; `unite` glissée dans
  l'étiquette avant le signe (« C_t (en €) = », « θ (radians) = », « mesure (en degrés) = ») ; sans `labelLatex`, le
  libellé en texte (l'unité n'est jamais doublée). Toujours donner un `labelLatex` complet (limites : « \lim_{x\to a^-}f(x)= »).
- **Placeholder** : un exemple « ex : … » hors tirages ; jamais la consigne. La précision ou la forme attendue va dans la
  consigne ; si la consigne du papier ne doit pas changer, `consigneEcran` (facultatif) la remplace à l'écran.
- **Plus de `raccourcis`** (supprimés) : aucune rangée de boutons qui insèrent ∞ / π / √ / ∪ / « ; » / un mot. π, √, ∞ se
  tapent (pi, sqrt, inf) ; `aideSaisie` (texte sous le champ, fonction `aideSaisie({ pi, racine, infini, ensemble,
  puissance, factorielle })`) rappelle la syntaxe quand l'exemple ne la montre pas.
- **Modes de saisie** (`ChampEcran.saisie`, ADDITIFS ; chacun transmet au moteur UNE chaîne, celle que la vérification
  lisait déjà) :
  - `{ type: "liste", ajouter, aucune?, etiquette?, joindre? }` — un champ par valeur (« x₁ = », « x₂ = »), « × »,
    « + Ajouter … », choix préalable « Aucune … / Au moins une … » (comme `EtapeTrouverQ`, `EtapeZeros`) ; valeurs
    jointes par « ; » (ou `joindre`) ;
  - `{ type: "existence", valeur }` — « N'existe pas / Existe » puis le champ (comme 5gen4) ; un choix faux clôt l'écran
    (une tentative) quand l'écran n'a que ce champ ;
  - `{ type: "limite", nExistePas? }` — comme 5gen20 : limite finie tapée (« ex : 2,5 »), boutons « +∞ » / « −∞ » (CHOIX :
    le champ est vidé), bouton « la limite n'existe pas » quand c'est une réponse possible ;
  - `{ type: "boutons", options }` (lot 4) — quelques boutons PROPRES AU CHAMP, l'étiquette KaTeX au-dessus, en
    `options-grid-compact` : les lignes « Croissante / Décroissante » de 6gen21 (`EtapeCroissanceGrilleCLog`), un champ par
    intervalle ; un choix refusé reste rouge tant qu'il n'a pas changé ; tentatives d'un écran à champs (trois).
  - `{ type: "sommets", nature, figure }` (13/12/2026, décision du professeur, 5e (6h) « Orthogonalité dans l'espace »,
    56gen127–129) — DÉSIGNER une droite (2 points), un plan (3 points) ou un point en TOUCHANT ses points sur la figure :
    composant partagé `entrainement/components/DesignationSommets.tsx` (SVG de base = celui de l'énoncé et du papier, couche
    de même repère par-dessus : droite tracée en couleur dès le 2ᵉ point, plan teinté, points choisis entourés ; zone de
    toucher invisible = point le plus proche dans un rayon de 30 unités, ≥ 44 px ; toucher de nouveau = retirer ; « Effacer » ;
    chaque point focusable — Tab puis Entrée —, aria-label « sommet A » / « point O » ; fond blanc, lisible en sombre). Les
    champs « sommets » d'un écran partagent UNE figure (rendue au-dessus d'eux) ; le champ actif (cadre) reçoit les touches,
    un champ « droite » complet passe la main au suivant. Saisie de secours dans la case (« AG », « (bde) », « droite AG »,
    frappe jamais bloquée), ce qui est désigné écrit en clair dessous (« Droite AG », « Plan BDE »). Chaîne transmise : les
    noms tels qu'écrits ; lecture `ui5e/ecransTrigo.types.ts::lireNomsDesignation` (+ `communOrthogonalite/designation.ts` :
    point inconnu, nombre de points incomplet, même point deux fois = illisible, SANS tentative ; trois points alignés = faux).
    Placeholder « ex : … » = une désignation lisible et FAUSSE, tirée pour l'instance. La figure de l'énoncé n'est pas
    répétée sur un écran de désignation (`figure(e, phase)` rend `null`). Papier : la figure et « nomme les droites… ».
- **Champs côte à côte** (13/12/2026, 56gen131–142) : `mode: { type: "champs", …, enLigne: true }` — les champs simples dans un
  `field-row field-row-wrap` (comme `DeuxChampsVecteurs` du 4e) : trois composantes ⁄ coordonnées de l'espace (`field-row-trois` :
  une par ligne sur téléphone, côte à côte dès 640 px), r et s, a, b, c. Absent : un champ par ligne (rien ne change ailleurs).
- **Désigner un VECTEUR** (13/12/2026, 56gen134) : `saisie: { type: "sommets", nature: "vecteur" }` — deux points DANS L'ORDRE
  (origine puis extrémité), flèche tracée sur la figure, « Vecteur AG » écrit dessous ; « vecteur AG », « →AG » acceptés dans la
  case. Ajout pur : droite, plan, point inchangés.
- **Équations de plans et de droites, équations paramétriques** (14/12/2026, 56gen153–164, « Géométrie analytique de
  l'espace ») : saisies propres du module `generateurs56/communAnalytique/etapes.ts` (étapes en données ; le socle vectoriel
  `communVectorielle/etapes.ts` est appelé tel quel pour les autres saisies), lecture `communAnalytique/lineaire.ts`
  (premier degré : fractions, virgule, « − », produit implicite « 3(x − 2) », division par un nombre seulement, préfixe
  « π ≡ » retiré ; λ s'écrit « l » ou « lambda », μ « mu » ; lettre inconnue ou terme non linéaire = illisible) — rien dans
  le socle d'écrans : de simples champs avec un aperçu KaTeX propre (`apercuLatex`, ce qui est tapé mis en forme) :
  - `equation` — UNE équation tapée en entier (« π ≡ » à gauche, « ex : 13x − 2y + 7z = 50 »), jugée À UN FACTEUR NON NUL
    PRÈS (forme développée, « 3(x − 2) + … = 0 », membres échangés) ; mêmes règles pour une condition en λ et μ ;
  - `droiteCart` — équations cartésiennes d'une droite = DEUX champs « (1) », « (2) », une équation par champ (« (x − 2)/3 =
    (y + 1)/2 », « x = 2 ») ; chacune juste si son plan contient la droite, les deux non proportionnelles ;
  - `parametriques` ⁄ `parametriquesPlan` — « x = », « y = », « z = » en fonction de λ (et μ), un champ par coordonnée ;
    justes pour TOUT point de la droite ⁄ du plan et TOUT vecteur directeur (multiple, autre couple) ; exemples choisis
    POUR L'INSTANCE (`exemplesParam`) : jamais une réponse juste une fois tapés dans leur champ ;
  - `affine` — expression du premier degré (« x = » en fonction de λ, « n₁ • n₂ = » en fonction de m), comparée
    coefficient par coefficient ; `direction` — vecteur directeur ⁄ normal (trois champs côte à côte), tout multiple non
    nul juste ; `pointDe` — un point quelconque d'un ensemble (droite, plan).
- **Grille de MATRICE** (14/12/2026, 56gen165–175, « Géométrie analytique de l'espace ») : `saisie: { type: "matrice", lignes,
  colonnes, barre?, etiquettesLignes?, nomsColonnes?, fixes? }` — composant partagé NOUVEAU
  `entrainement/components/GrilleMatrice.tsx` : une case par terme (`type="text"`, frappe libre, `normaliserSigneMoins`), entre
  deux grandes parenthèses, barre verticale avant le terme indépendant (`barre` = nombre de colonnes avant elle), étiquette KaTeX
  de ligne à gauche (« L_2 → »), cases `fixes` déjà remplies et grisées (le 0 d'une ligne déjà échelonnée) ; cases de 44 à
  72 px, police 16 px (mesuré à 390 px : ≥ 64 × 44 px), chaque case nommée (`aria-label` : ligne et colonne). « Valider » grisé
  tant qu'une case est vide. Chaîne transmise : les cases ligne par ligne, séparées par `SEPARATEUR_CASES` (`\u001f`,
  `encoderCases` / `decoderCases` du contrat). Message d'illisible au gabarit (« Nombre non reconnu dans une case : écris un
  nombre dans chaque case, par exemple −3, 13/7 ou 2,5. Cette saisie ne compte pas comme une tentative. »). Pas d'exemple
  « ex : » dans les cases (une grille de placeholders brouille la matrice) : rappel `aideSaisie` sous la grille (« Une case par
  nombre : un entier, une fraction comme 13/7 ou un décimal comme −2,5. »). Gauss ligne par ligne (56gen170) : un champ « L_2 → » pour l'OPÉRATION (« 3L2 − 2L1 », aperçu
  KaTeX, toute écriture équivalente α·L₂ + β·L₁ avec α ≠ 0 acceptée), puis une grille d'UNE ligne pour la nouvelle ligne.
- **Ensemble des solutions d'un SYSTÈME** (14/12/2026) : `saisie: { type: "ensembleSolutions", inconnues, formes, placeholders,
  apercu?, aideSaisie? }` — composant partagé NOUVEAU `entrainement/components/EnsembleSolutionsSysteme.tsx`, construction GUIDÉE
  (comme `EnsembleReelGuideBuilder`, jamais l'ensemble tapé en entier) : boutons de forme « Un seul triplet » (« couple » à deux
  inconnues), « Aucune solution (S = ∅) », « Une infinité, en fonction de λ », « … de λ et μ » (`formes` : celles que le
  chapitre a vues), puis UN champ par inconnue (« x = », « y = », « z = » en `field-row-trois`), expressions affines en λ ⁄ μ
  (« lambda », « l », « mu », « µ » acceptés, rappel sous les champs ; placeholders « ex : 13/7 », « ex : 7 − 13λ »,
  « ex : 7 − 13λ + μ »), aperçu KaTeX « S = {(…) | λ ∈ ℝ} ». Chaîne transmise :
  forme puis les champs, séparés par `SEPARATEUR_CASES` (`FORME_VIDE` = « vide »). Jugement : par SUBSTITUTION dans le système
  et par la dimension (toute paramétrisation équivalente est juste, pas seulement celle du corrigé).
  Les deux modes sont ADDITIFS dans le socle (`ecransTrigo.types.ts`, rendu `EtapeEcransTrigo.tsx`) : aucun autre générateur
  ne change.
  Paramètres nommés autrement (14/12/2026, 6e (4h) 64gen49–56 : le manuel 4h écrit r et s) : champ facultatif
  `parametres: ["r", "s"]` (noms KaTeX des boutons « Une infinité, en fonction de r (et s) ») ; absent : λ, μ. Le texte et la
  lecture des champs passent par `6e-4h/commun64/parametresManuel64.ts` (r tapé → λ pour le lecteur partagé).
- **Ensemble construit** : `mode: { type: "ensemble", prefixApercu, avecVide? }` → `EnsembleReelGuideBuilder` (« ℝ (tout) »,
  « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) »), transmis comme le texte lu par `lireEnsemble` (`ui5e/ensembleGuideTexte.ts`).
  Bornes irrationnelles (√, π) : `exact: true` (bornes gardées telles qu'écrites). Vérification écrite pour l'écran
  « intervalles » : `avecEnsemblesConstruits` / `lignesDeSaisie` (`ui5e/ensembleGuideTexte.ts`) convertissent le texte
  construit en lignes (lot 3). L'écran « intervalles » ne reste que pour 5gen55 (fenêtre [0 ; 2π[).
- **Choix** : grille `.options-grid` (deux par ligne quand toutes les options sont courtes, sinon une colonne) ; plus de
  message « Choisis une des propositions » (`messageIllisible` vide permis sur un choix).
- **Messages d'illisible** 5e (6h) : `5e-6h/commun56/messages56.ts` (`MESSAGES_56` = ceux du professeur + limite, liste,
  décomposition, écriture périodique…).

## Cas sans référence chez le professeur

Décomposition en facteurs premiers (56gen15, 56gen16), écriture périodique « 0,1(6) » (56gen16), heure « 8 h 59 »
(56gen49) : champ libre avec « ex : … » (exemple hors tirages), sans bouton, message au gabarit (décision du professeur
du 05/12/2026).

## Historique

- 05/12/2026 : audit complet (rapport de travail `scratchpad/audit-saisie/rapport.md`, parties B « Écarts » et
  C « Plan de correction ») ; lot 1 = familles ajoutées aux copies des générateurs du professeur ; lot 2 = socle +
  nouveaux générateurs + familles ajoutées aux copies de bases agent.
- [x] 05/12/2026 : **lot 1 fait** (branche `saisie-lot1`) — les 21 familles (15 générateurs) du tableau B-1 passent par les écrans de leur
  copie (« voie 1 ») : `commun56/AppVoie156.tsx` (cadre des applis copiées, moteur `sessionEcransTrigo` IMPORTÉ, socle
  intact) branché par l'option `voie1` d'`AppMixte56` ; écrans de la copie montés tels quels (props facultatives
  `surMesure` / `enTete` / `aidesSurMesure` ajoutées aux copies `EtapeTrouverQ`, `EtapeDecompositionFonction`,
  `EtapeQuestionComposeeGraphique`, `EtapeEquationsAsymptotes`, `EtapeDomaineComposerFonctions`,
  `EtapeFormuleComposerFonctions` — absentes, écran d'origine inchangé) ; champs de nombre = `EcranSaisieLimites`
  (même DOM que les écrans de champ des copies) ; un paramètre par écran pour 56gen34 et 56gen39 (définition d'ÉCRAN
  scindée, `commun56/scissionEcrans56.ts`) ; le papier lit toujours la définition d'origine (HTML identique).
  Écart assumé : 56gen56 `formes-tangente` (asymptotes x = π/2 + kπ) — quatre lignes « AV : x = » visibles ou une
  ligne « π/2 + kπ » acceptées. Détail : `feuilles-evaluations.md`, entrée « Saisie, lot 1 ».
- [x] 05/12/2026 : **lot 2 fait** — socle `AppEcransTrigo` remis à la façon du professeur PARTOUT (5gen54–81, 6gen100–163,
  5e (6h)) : étiquette à gauche, unité dans l'étiquette, `raccourcis` supprimés (`aideSaisie`), modes `liste` /
  `existence` / `limite` / `ensemble`, choix en grille, `consigneEcran`, `cloreEcran` (choix « N'existe pas » faux). Les
  générateurs du socle qui comptaient sur un bouton pour écrire un MOT passent au mode correspondant (5gen72 « aucun »,
  6gen107 « aucun », 56gen33/53/55/66/71) ; 4h et 6e : seulement ce qu'imposait le socle (rappel de syntaxe à la place des
  boutons). 32 nouveaux générateurs 5e (6h) et familles B-3 / héritées corrigés (« ex : », exemples, messages au gabarit,
  limites comme 5gen20, listes, ensembles construits) ; écrans copiés `EtapesTrig5e` (props facultatives `existence`,
  `liste`) et `EtapeCorrectionDetectiveSuites` (boutons ±∞ / « La somme n'existe pas » = choix). Un paramètre de sinusoïde
  par écran (56gen47, 48, 50). Papier et `?code=` identiques (300 générateurs). Détail : `feuilles-evaluations.md`,
  entrée « Saisie, lot 2 ».
- [x] 05/12/2026 (après le lot 2, demande du professeur) : **56gen18** construit l'ensemble des solutions avec SON constructeur
  (`EnsembleReelGuideBuilder`, comme 5gen1) — « ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « Valeur(s) », « ∅ (vide) » —, équations
  ET inéquations (une seule façon dans le générateur). Deux props FACULTATIVES ajoutées au constructeur (absentes : rien ne change
  chez le professeur) : `avecValeurs` (bouton « Valeur(s) » : un champ par valeur, « + Ajouter une valeur », aperçu « {…} » ;
  transmis comme des intervalles réduits à un point) et `onValiderTexte` (mode EXACT : bornes et valeurs avec √ / π gardées telles
  qu'écrites, ensemble transmis en texte lu par `ensemblesReels.lireEnsemble`, aperçu √ en KaTeX, rappel « Valeur exacte : une racine
  s'écrit √7 ou sqrt(7), une fraction 5/2. »). Socle : `mode: { type: "ensemble", …, avecValeurs, exact }`. Reste à aligner si le
  professeur le demande : la famille « domaine par l'image » de 5e (6h) (`composerFonctions/domaineParImage`, intervalles tapés).
- [x] 05/12/2026 (demande du professeur) : **56gen51, familles `irr-*`** — l'écran « conditions d'existence » n'est plus un QCM :
  c'est celui de la copie de 5gen1 (`EtapeCEDomaineDefinition`, même DOM) — « Aucune CE / Au moins une CE », puis une ligne par
  condition : expression choisie dans une liste (`ComboboxTexte`, vraies conditions + distracteurs) et type (≠ 0, ≥ 0, > 0),
  « + Ajouter une condition », une tentative. `slotsCEIrr` / `verifierCEIrr` (`irrationnelles56.ts`) jugent comme `verifierCE`
  (« ≥ » + « ≠ » = « > », radicande toujours positif facultatif : décision A). Le papier garde `optionsConditions`.
- Écran du socle `EtapeEcransExp` (copie 6e de 6gen144–147, 152–155) : non touché (pas de `raccourcis`), étiquettes
  encore au-dessus du champ — à aligner si le professeur le demande. → fait au lot 3 (ci-dessous).
- [x] 05/12/2026 : **lot 3 fait** (C-11 : générateurs agents de 5e (4h) 5gen36–38, 44–81 et de 6e (6h) 6gen100–163) :
  - **Socle unique** : 6gen144–147 et 6gen152–155 passent sur `AppEcransTrigo` (comme 6gen148–151, 156–163) ;
    `ui6e/ecransExp.types.ts` ne fait plus que réexporter le contrat du socle ; `AppEcransExp`, `EtapeEcransExp`,
    `sessionEcransExp` retirés (deux niveaux d'aide sur un choix et message ciblé du choix faux gardés :
    `aidesChoixDeuxNiveaux`, `piegeChoixRevele`). Étiquette KaTeX à gauche, unité dans l'étiquette, tous les modes.
  - **Placeholders** : plus aucun « ex. : » dans `5e-4h/` et `6e-6h/` ; les descriptifs (« nombre ou calcul », « quatre
    décimales », « au centième », « valeur exacte », « entier »…) deviennent des EXEMPLES (la précision est déjà dans la
    consigne) ; π et √ écrits des deux façons. Exemples CONTRÔLÉS hors tirages par le collecteur (200 tirages par
    générateur : l'exemple tapé dans son champ n'est jugé juste nulle part) — il a aussi trouvé ≈ 25 générateurs 5e (6h)
    du lot 2 dont l'exemple pouvait être une vraie réponse (corrigés). Attention aux réponses approchées : la tolérance de
    la vérification compte (12,37 était jugé juste pour 12,4).
  - **Messages** au gabarit (« … non reconnu(e) : écris …, par exemple … . Cette saisie ne compte pas comme une
    tentative. ») ; « Je n'arrive pas à lire… » / « Cela ne compte pas… » / « Ta valeur est une valeur approchée » de 6e
    remplacés.
  - **Ensembles construits** (constructeur du professeur, mode exact quand les bornes ont √ / π) au lieu des intervalles ou
    ensembles tapés : 5gen58 (domaine), 5gen59 (domaine, image), 5gen62 et sa copie 5e (6h) « domaine par l'image »,
    5gen74 (signe de f′, concavité : un ensemble par écran), 6gen144 / 6gen152 (intervalle corrigé), 6gen154 (domaine,
    image de f⁻¹), 6gen157 (domaine), 6gen158 (domaine, image), 6gen159 (restriction, domaine de g). Vérifications
    d'origine intactes : le texte construit est converti en lignes (`ensembleGuideTexte.ts::lignesDeSaisie`,
    `avecEnsemblesConstruits`). **Gardé** : 5gen55 (intervalles d'une fenêtre [0 ; 2π[ : « ℝ », « ℝ (sauf) » et les
    infinis du constructeur n'y ont pas de sens ; l'écran « intervalles » est déjà construit — crochets à bascule, bornes
    tapées, une ligne par intervalle).
  - **Plus de mot ni de ∞ à taper** : limites infinies par boutons (mode `limite`, comme 5gen20) dans 5gen64, 65, 67, 75,
    6gen144, 145, 157 ; listes « Aucun … / Au moins un … » + un champ par valeur dans 5gen74, 6gen101, 6gen121, 6gen139,
    6gen144, 6gen152, 6gen157 ; points un par ligne (« + Ajouter un point », `ui6e/saisieListePoints.ts`) dans
    6gen127, 128, 130–132, 134, 137, 139, 142, 143 ; existence « N'existe pas / Existe » (comme 5gen4) dans 5gen58 `portion`.
  - **Asymptote tapée en entier** (« AV : » puis « ex : x = 17/3 ») dans 5gen66 (le nombre seul reste accepté).
  - **Un paramètre de sinusoïde par écran** : 5gen54 et 5gen57 (A, b, ω), et leurs copies 5e (6h) 56gen38, 56gen41
    (`scinderDefinition`, nouvel argument facultatif `phasesAScinder`).
  - **Gardé volontairement** (le professeur fait de même au 6e ch. 9, `textesLieux.ts` : « (… ; …) », « valeur exacte »,
    « … = … », « audit G3 : indications de FORMAT, jamais une valeur possible ») : les placeholders de format des points,
    équations et nombres exacts de 6gen123–143 (coniques, lieux) — à trancher par le professeur (A-0.3 demande un exemple).
    → tranché le 05/12/2026 : EXEMPLES (lot 4, ci-dessous).
    Les cases de la table de Φ (6gen116 « ligne », « colonne ») gardent « par exemple 0,7 » : toute valeur écrivable y est
    une réponse possible.
  - **Tâche « le même problème ailleurs »** (notion demandée par un QCM là où le professeur la fait saisir) : corrigé
    56gen74 (domaine d'une fonction irrationnelle : choix entre quatre ensembles → constructeur, comme 5gen1 ; l'ensemble
    construit est rapporté à l'option du papier qu'il égale, messages ciblés gardés). Laissés au lot 3 : 56gen46, 6gen157
    `variations`, 5gen60 / 5gen63 → faits au lot 4 (ci-dessous) ; 56gen72 `formeFI` (conditions sur r) : **laissé par
    décision du professeur** (05/12/2026, « ne pas toucher »).
- [x] 05/12/2026 : **lot 4 fait** (décisions du professeur du 05/12/2026) — papier et `?code=` identiques (426 générateurs,
  32 868 tirages, sorties de l'adaptateur comparées à la base 3d561a4) :
  - **Coniques et lieux 6gen123–143 : des EXEMPLES** à la place des formats (« (… ; …) » → « ex : (−13 ; 7/2) », « équation,
    avec « = » » → « ex : 7x − 3y + 41 = 0 », « équation en x et y » → « ex : x^2/50 + y^2/17 = 1 » (conique) ou « ex : x^2 +
    y^2 − 7x + 3y = 0 » (lieu), « nombre exact » → « ex : 3√11 ou 3sqrt(11) », « valeur exacte » → « ex : 4√7 ou 4sqrt(7) »,
    « fraction » → « ex : 11/13 », « en fonction de t » → « ex : 7t − 11 »…). Précision « valeur exacte » passée dans la
    consigne d'ÉCRAN (`ui6e/consigneValeurExacte.ts::avecValeurExacte`, `consigneEcran`) quand la consigne ne la disait pas.
    `textesLieux.ts` (6gen54–63 du professeur) NON touché. Exemples contrôlés par le collecteur (200 tirages) : jamais justes,
    toujours LISIBLES (le taper donne une réponse fausse, pas une saisie illisible). Il a trouvé 6gen142 (« x^2/50 + y^2/17 = 1 »
    jugé juste) : `lectureLieuxLotH2.ts::proportionnelle` comparait les rapports avec un écart ABSOLU de 1e-7 — avec de grands
    coefficients (a = 60, b = 80), toute équation « … = 1 » passait ; écart désormais RELATIF (réponses exactes toujours justes).
    Mêmes contrôles ailleurs : « 1 037,3 » illisible (6gen118–120, 122 → « 1037,3 »), « 31,5 » illisible pour un entier (56gen16
    → « 1234567 »). Reste descriptif : 6gen116 « par exemple 0,7 » (toute valeur écrivable y est une réponse possible).
  - **5gen60, 5gen63** : existence et valeur sur le MÊME écran, comme 5gen4 (mode `existence` : « N'existe pas » / « Existe »
    ouvre le champ, choix faux = écran clos) ; TOUJOURS deux écrans (le nombre d'écrans ne trahit plus le verdict) ; aides de
    l'écran identiques que la composée existe ou non ; messages ciblés du choix d'existence gardés.
  - **6gen157 `variations`** : comme 6gen21 (`EtapeCroissanceGrilleCLog`), « Croissante / Décroissante » intervalle par
    intervalle (nouveau mode `boutons` du socle) ; jugement exact par intervalle.
  - **56gen46** (définition d'ÉCRAN `caracteristiquesTrigo/ui/definitionEcran.ts`) : racines, valeurs exclues, asymptotes =
    une SÉRIE par ligne « ex : π/5 + kπ/7 ou pi/5 + kpi/7 », « + Ajouter une série » (comme 5gen10, lecture `lireReseau` du
    professeur ; découpage libre : « kπ » = « 2kπ » et « π + 2kπ ») ; domaine « ℝ (tout) / ℝ (sauf) » puis « x ≠ … » (5gen24) ;
    asymptotes « Aucune / Au moins une asymptote verticale » puis « AV : » + équation tapée (A-4 ; « ex : x = π/5 + kπ/7 »
    seul : avec la seconde écriture, le placeholder était tronqué à 390 px — « pi » est rappelé sous le champ) ; amplitude « N'existe pas /
    Existe » + « amplitude = » (5gen4) pour toutes les familles ; ensemble image construit pour toutes les familles.
- [x] 12/12/2026 : **saisie illisible jamais comptée** (audit du parcours élève, défaut D1 : `gen30`, trois « 12abc » =
  réponse révélée et essai noté raté). Le statut `parse_error` n'était calculé qu'APRÈS un échec, pour choisir le message
  générique « …la place de x » de `ui/messageErreur.ts`. Désormais vérifié AVANT l'envoi, la saisie refusée avec un message
  propre au champ, sans tentative : 4e — les 41 écrans à `formatMessageErreur(…, statut)` (tableau de fréquences, moyenne
  pondérée, médiane / quartiles, histogramme, comparaison, Bienaymé-Tchebychev, synthèse, caractéristiques algébriques,
  formes canoniques des fonctions de référence, asymptotes), `AppProblemesFonctionsReference`, `EtapesGraphiqueContexte`,
  `EtapeOrdonneeAlgebrique` / `EtapeZerosAlgebrique` (« Valider » n'est plus grisé par une saisie illisible : il dit quoi
  écrire), dispersion (`saisieIllisibleNonComptee` vrai par défaut : `AppExerciceSynthese` comptait la tentative) ; 5e (4h)
  et 5e (6h) — les écrans des suites à `dernierStatut` (18 + 18 copies) ; 6e — 29 écrans « champ(s) » à diagnostic + `EtapeListeValeursHyperboliques` (6gen19, prop facultative `illisible`) (les
  `prevalider` / `controleAvantSoumission` facultatifs ont maintenant le refus illisible par défaut). Les messages de
  réponse fausse ne reçoivent plus `parse_error` (il ne peut plus être soumis). 6gen30 : « Saisie illisible : … » remis au
  gabarit. Vérification : `scripts/verif-eleve/verif-generateurs.mjs`.

