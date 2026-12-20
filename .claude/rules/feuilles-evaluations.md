---
paths:
  - "src/entrainement/export/**"
  - "src/entrainement/**/exportEvaluation.ts"
  - "src/entrainement/**/corrigeDetaille.ts"
  - "src/entrainement/components/CorrigeDetailleEcran.tsx"
  - "src/lib/evaluationLocal.ts"
  - "src/lib/evaluationRemediation.ts"
  - "src/lib/evaluationPayload.ts"
  - "src/lib/evaluationAdapterRegistry.ts"
  - "src/lib/banquesVraiFaux.ts"
  - "src/components/admin/EvaluationGeneratorPanel.tsx"
  - "src/components/admin/RepereNiveauDuree.tsx"
  - "src/components/admin/ChampPoints.tsx"
  - "src/components/admin/conception/**"
  - "src/lib/pointsAutomatiques.ts"
  - "src/lib/compositionEleve.ts"
  - "src/components/eleve/**"
  - "scripts/verifier-enonces-evaluation.mjs"
  - "src/lib/repartitionSeries.ts"
  - "scripts/verif-series/**"
  - "src/lib/ajusterPoints.ts"
  - "src/lib/documentConception*"
  - "scripts/verif-panneau-eval/**"
---

# Feuilles d'exercices et évaluations — méthode (pilote : 6e, chapitre 3)

Refonte faite d'abord sur le chapitre 3 de 6e (« Fonctions logarithmes », 6gen13–22, commits
`d27dc03` → `6f1aebb`). Pour l'étendre à un autre chapitre, refaire **tous** les points ci-dessous,
générateur par générateur. Décisions de l'utilisateur : ce sont des règles, pas des suggestions.

## Décisions de l'utilisateur (non négociables)

- **Aucune place de réponse** sous les questions (feuille ET évaluation) : les élèves répondent sur
  une feuille à part. Jamais de `reponse` rendue, jamais de lignes/cadres vides.
- **Énoncé papier = énoncé + consigne globale seulement.** Les sous-questions a) b) c) d'un
  générateur sont ses étapes d'APPRENTISSAGE (une par écran) : elles n'ont de sens que dans le
  générateur interactif. Sur papier elles vont dans le **corrigé** (« Étape n — consigne », puis sa
  résolution). Exception : les VRAIES questions distinctes d'un problème (6gen22 : demi-vie, puis
  temps restant, puis facteur correctif) restent en a) b) c) ; les étapes de pur guidage (« pose
  l'équation », « isole le terme ») disparaissent.
- **Version aménagée** pour la feuille d'exercices ET l'évaluation : **exactement le même énoncé**
  que la version normale — JAMAIS découpé en étapes, aucun rappel de méthode (décision de
  l'utilisateur : l'aménagement porte sur la mise en page seulement) — police lisible (Atkinson
  Hyperlegible), grand interligne, une question par page, mêmes points. Il n'y a plus de champ
  `enonceAmenage` dans le contrat.
- Générateurs d'apprentissage : ni points ni pénalités affichés à l'écran.
- **Sélecteurs de variantes (`SelecteurVarianteDev`) : ne jamais les masquer, ni retirer une option, ni changer un id.** Depuis le
  17/12/2026, le composant est rendu en pastilles « Type d'exercice » (`ChoixTypeExercice`, `cote-eleve.md`, « Choix du type
  d'exercice ») ; ses LIBELLÉS sont lus tels quels et ne se réécrivent que par lots validés par le professeur.
- Tout est poussé sur la branche ET `main` (fast-forward), à chaque lot.

## Contrat d'adaptateur (`export/genererFeuilleExercices.ts`)

Chaque `generateurs*/**/exportEvaluation.ts` du chapitre remplit, en plus de
`construireEnonce`/`construireCorrection` :

| Champ | Contenu |
| --- | --- |
| `criteresDifficulte` | Critères du NIVEAU 1–7 de l'instance (étapes, méthode, piège, nombres) : voir « Niveau de difficulté et durée » plus bas. Remplace les étoiles `difficulte` et la constante `dureeMinutes`. |
| `reponseBreve` | Résultat seul (page « Je vérifie »). Pas de lettres a)/b) si l'énoncé papier n'en a pas. |
| `correctionDetaillee` | `EtapeCorrection[]` : `label` court (Méthode, Calcul, Condition, Conclusion, Piège…), `sousQuestion` = lettre de l'ÉTAPE (« a », « b »… dans l'ordre des écrans). Une ligne « Piège » ciblée. Format « comme au tableau » (typé, calculs alignés) : voir la section dédiée plus bas — obligatoire pour tout chapitre migré. |
| `EtapeCorrection.figureHtml` | Figure SVG autonome sous une ligne du corrigé : tout exercice dont la réponse est un GRAPHIQUE (polygone des effectifs cumulés avec lecture de Q₁/Q₂/Q₃, boîte à moustaches attendue, courbes annotées…) la montre dans le corrigé détaillé — sinon elle disparaît, car `correctionDetaillee` remplace l'ancien corrigé. Jamais dans l'énoncé ni la version aménagée. |
| `bareme` | `reponseFinale`, `criteres` (poids, somme ≈ 4, `sousQuestion` = étape), `erreursFrequentes` (avec `cout`), `reponsesAcceptees`. |
| `enoncePapier` | `EnoncePapier` : `section` (énoncé + consigne globale ; `questions: []` sauf vraies questions), `etapesParQuestion` (lettres d'étapes couvertes par chaque question papier), `reponseBreve` alignée si celle de l'adaptateur est découpée par étape. |
| `regroupement` | Regroupement a), b), c) : rempli par le REGISTRE depuis l'énoncé papier (`export/regroupementsPapier.ts`, une entrée dans `REGROUPEMENTS`) — rien à écrire dans l'adaptateur. Voir la section « Regroupement a), b), c) ». |
| `titrePapier` | Facultatif. `(instance) → { titre, sectionId? } \| null` : titre PROPRE à l'instance à la place de celui de la section du générateur (gen83 « lecture » : « Composantes d'un vecteur », `sectionId: "composantes"`). `evaluationLocal.ts::itemExercice` remplace alors `titreSection` (titre de section de la copie, du corrigé, de la copie et du corrigé Word), `notion` (étiquette de la feuille, « Exercice n — … » du corrigé de la feuille) et `sectionCours` (« Je fais le point » : section retrouvée par son id dans le chapitre de l'élément ; introuvable → le titre seul, sans numéro). Le titre entre dans la clé de regroupement : deux titres différents ne se regroupent pas. `null` / absent : rien ne change (documents identiques). |
| `besoinTablePhi` | Facultatif (6e ch. 8, lot H2). `boolean \| (instance) → boolean` : l'exercice se fait avec la table de Φ — décision du 18/11/2026 : UNE table complète en ANNEXE, seulement si une question du document en a besoin, jamais d'extrait dans l'énoncé. Lu depuis le lot E : `evaluationLocal.ts::itemExercice` pose `ItemEvaluation.besoinTablePhi` (seulement quand il vaut `true`), une question regroupée l'hérite de ses lignes, `annexesDuDocument` ajoute `annexeTableNormale()` UNE fois (après les formulaires) ; copie Word : `export/tablePhiDocx.ts`. Déclarants : 6gen51 A–D (lot E), 6gen116, 118, 119, 120, 122 (lot H2). Un verdict ne doit pas se lire dans la présence de la table : `true` pour toutes les instances quand le besoin dépendrait du verdict (6gen118, 6gen119). |

Toutes les valeurs viennent des MÊMES fonctions que l'écran interactif (`formatReponseAttendue…`,
`consigneEcran`, aides) — jamais une seconde source recalculée à part.

Le pipeline (`lib/evaluationLocal.ts::appliquerEnoncePapier`) fait le reste : énoncé imprimé tiré de
`enoncePapier`, `etapesCorrige` (titres « Étape n — consigne » du corrigé, préfixe « Étape n (…) — »
retiré), critères rattachés à leur étape (`etape`), renvois « 0 pt sur a) et b) » réécrits en « sur
les étapes 1 et 2 » (ou en lettre de question papier).

## Niveau de difficulté et durée (décision de l'utilisateur)

Les étoiles ★/★★/★★★ (posées au jugement) sont remplacées par un **NIVEAU 1–7** calculé par une grille
commune, affiché « numéro · catégorie » (« 4 · difficile »), et la durée constante par générateur par une **durée PAR
EXERCICE** calculée avec les mêmes critères. Module commun `export/niveauDifficulte.ts`
(`niveauEtDuree(adaptateur, instance) → { niveau, categorie, score, criteres, dureeMinutes, provisoire }`,
testable seul) ; contrat `criteresDifficulte(instance) → CriteresDifficulte`
(`genererFeuilleExercices.ts`).

- **Score par exercice** (instance tirée), niveau = score + 1 (1 à 7 ; le 7 est gardé). **Catégories**
  (décision du 22/11/2026, calées sur la distribution mesurée — niveaux 6 et 7 presque inexistants :
  variantes d'exercices, tous chapitres, Appliquer 1:81 2:217 3:315 4:159 5:108 6:7 7:0, Transférer
  1:3 2:17 3:150 4:128 5:154 6:25 7:1, Connaître 1:14 2:18 + vrai/faux au niveau 2) : **1 très facile,
  2 facile, 3 moyen, 4 difficile, 5 à 7 très difficile** — `categorieDuNiveau`, SEULE fonction utilisée
  partout (avec `LIBELLE_CATEGORIE`, `libelleNiveau` « 4 · difficile », `libellePlageNiveaux`,
  `morceauxLegende`, `rangCategorie` 1–5 pour la couleur). Le calcul du niveau ne dépend pas de la
  catégorie. Plus aucun « Base / Intermédiaire / Avancé / Réel » comme libellé de niveau.
- **Étapes (0/1/2)** : étapes « qui transforment » (calcul, raisonnement) — une lettre `sousQuestion`
  du corrigé détaillé = un écran (`etapesDuCorrige(corrigé, lettresDeLecture)`, corrigé sans lettre →
  1 étape). Les écrans de **pure lecture** (lire une valeur, un point, une caractéristique sur un
  graphique ou un tableau ; placer un point) ne comptent pas : gen12 (tous), gen70 (tous : identifier
  la caractéristique puis la lire), 6gen95 a–c, 6gen98 c–d, gen10 a–b, gen69 a–b, 6gen85 a–b
  (« associer » : tous), 6gen82 « lecture » b, gen71 « courbe » b–d. **Charge** ajoutée par le module :
  une étape de plus de **9** lignes de calcul (`EtapeCorrection.calcul`, mêmes fonctions que le papier ;
  corrigé non typé : chaînes éclatées par `lignesDepuisChaine`) compte pour 2, de plus de **15** pour 3
  (`SEUILS_CHARGE`). Calibrage mesuré : 6/12 touchait 31 % des tirages, 8/14 17 %, 9/15 13 % et fait
  monter les cas visés (6gen34 E 1 → 2, 6gen40 D_rotation/D_similitude 2 → 3, 6gen78 valeurs 2 → 3).
  Puis étapes équivalentes 1–2 → 0, 3–5 → 1, 6+ → 2. Corrigé pas encore « comme au tableau » :
  `lignesMinimales` déclare les lignes qu'aurait l'étape au tableau (plus utilisé : 6gen21 l'a perdu
  à sa migration, charge mesurée sur le corrigé, durée moyenne 22,6 → 14,9 min).
  Écrans répétitifs (5gen15, décision de l'utilisateur) : les étapes de la SECONDE suite (phases
  « …B2 », mêmes calculs avec l'autre raison) comptent comme des lectures (1 min, sans niveau) ; un
  écran « termes proches » (u₂, u₃, u₄… calculés de la même façon) est une étape SANS charge
  (`lettresSansCharge`). Effet : « principal » 16,8 → 14,9 min en moyenne, maximum 25 → 21.
  gen72 : une transformation de la chaîne = une étape, `sansCharge`.
- **Méthode (0/1/2)** : 0 imposée/évidente ; 1 choisir parmi les méthodes du cours ; 2 l'élève
  construit lui-même le modèle ; formule du contexte / fonction donnée → au plus 1.
- **Piège (0/1)** : seulement s'il est dans les DONNÉES (signe/quadrant, valeur exclue, ordre, cas
  qui n'en est pas un, solution à rejeter) — jamais parce que le corrigé a une ligne Piège ; lu dans
  l'instance quand il en dépend (6gen26 f négative, 6gen34 G exposant négatif, 6gen37 A / 6gen39 B
  a < 0, 5gen16 suite qui oscille, gen72 symétrie).
- **Nombres (0/1)** : calculatrice (profil), ≈ / arrondi / environ, ln ou log d'un nombre ≠ 1 et ≠ 10,
  e^(nombre), angle kπ/n non remarquable (`anglesEnPi`, ch. 5 de 6e) → 1 ; fractions, radicaux,
  décimaux exacts → 0. Absent de `criteresDifficulte` → détecté sur la réponse brève et les lignes
  Calcul/Résultat du corrigé (`nombresDuCorrige`).
- **Durée (min)** = 2 + 2 × étapes équivalentes (charge comprise) + 1 × écran de lecture + 1 si
  Nombres + 2 si Méthode = 2 ; le piège n'ajoute rien. Item = somme des durées de ses exercices
  (`evaluationLocal.ts::dureeItem`) ; copie (« Afficher la durée estimée ») = somme des items arrondie
  aux 5 min. Panneau : estimation par variante avant tirage (`dureeEstimeeVariante`, moyenne de
  6 tirages, en cache) × nombre d'exercices.
- **Page de conception : repère « niv. 2–3 · ≈ 7 min » sur chaque rangée de variante** (feuille
  d'exercices ET évaluation ; `components/admin/RepereNiveauDuree.tsx`). Valeurs du code réel :
  `estimationVariante(adaptateur, variante, { filtre, cleFiltre })` = `niveauEtDuree` sur 6 tirages
  (plus petit / plus grand niveau, durée moyenne), cache PARTAGÉ avec `dureeEstimeeVariante` (clé
  adaptateur + variante + réglages) : le repère, la « Durée estimée » au-dessus du tableau, le
  sous-total du générateur et le badge flottant ne peuvent pas se contredire. Réglages respectés :
  feuille d'exercices → tirages libres de la variante (le moteur n'y impose rien) ; évaluation →
  seulement les instances que le moteur peut tirer pour la rangée (`respecteContrainte` : exercice
  complet, paramètres décochés absents, calculatrice interdite / autorisée ; recherche bornée à
  4 000 essais / 80 ms, sinon tirages libres et l'infobulle le dit) ; un cas particulier coché (une
  seule question) n'est pas compté à part (dit dans l'infobulle « Niveaux 2 à 4 · facile à
  difficile, ≈ 7 min… »). Numéros sur une pastille teintée par catégorie (`niv-c1` … `niv-c5`,
  jetons `--niv1-fond` / `--niv1-encre` … `--niv5-*` de `index.css`, clair ET sombre), « · difficile »
  quand toute la plage est dans une catégorie et la largeur > 640 px. Générateur pas encore noté : niveau converti
  avec « * » (« niv. 3* »), infobulle « Provisoire : … étoiles converties, durée = constante » ;
  sans étoiles : durée seule. **Calcul paresseux** : rien n'est tiré à l'ouverture ; une rangée
  calcule seulement quand elle approche de l'écran (IntersectionObserver, marge 200 px), une variante
  à la fois dans `requestIdleCallback`. Mesuré (build de production, 3 chapitres complets, 5 essais) :
  ouverture inchangée (≈ 1,1 s avant comme après), bascule de processus + 30 à 40 ms, repères
  visibles remplis en 0,1 à 0,35 s, 0 tâche longue (> 50 ms) en évaluation ; repères = valeurs de
  40 tirages indépendants de `niveauEtDuree` (9 / 9 rangées contrôlées).
  Sous chaque générateur dont une variante est choisie : rangée « Sous-total : n exercices · ≈ m min
  (· p pts en évaluation) » ; récapitulatif par processus de l'évaluation : « Appliquer : 12 pts
  (60 %) · ≈ 25 min ». Pas de nouvelle colonne (téléphone).
- **Compte toujours visible** : l'ancien badge flottant (`CompteurFlottant`) et la barre du bas ont
  été remplacés par le panneau « Ma feuille / Mon évaluation / Mon examen » de la page de conception
  (section « Page de conception » plus bas) : mêmes totaux (questions, points, « Durée estimée »).
- **Affichage** : badge « numéro · mot » (« 4 · difficile », `badgeNiveau` / `niveauHtml`, `.niveau
  .num/.mot`) en tête de chaque exercice de la feuille et de sa version aménagée, et sur chaque ligne
  d'un groupe a), b), c) (en deux colonnes, la ligne n'imprime que la case du numéro : « · très
  facile » faisait passer les données sur trois lignes ; le mot reste dans l'`aria-label` et dans la
  plage en tête) ; groupe : « niv. 2–4 · facile à difficile » en tête. Le MOT porte
  l'information (lisible en noir et blanc) ; la case du numéro est teintée sur une échelle graduée à
  5 pas, du plus clair au plus foncé (`niv-c1` … `niv-c5`, `print-color-adjust: exact`), qui reste
  ordonnée en niveaux de gris. Légende en tête de la feuille « Niveau : 1 très facile · 2 facile ·
  3 moyen · 4 difficile · 5 à 7 très difficile. Il monte avec… » (numéros dans leurs cases teintées).
  Rien sur la copie d'évaluation, son corrigé, sa grille, l'examen ni en Word (les étoiles n'y
  étaient pas) : ces documents n'impriment pas de niveau.
- **Chapitres notés** : 6e ch. 5, 6e ch. 4, 4e ch. 3, 6e ch. 3, 5e ch. 3, 4e ch. 4, 4e ch. 2, 4e ch. 5, 5e ch. 2, 6e ch. 2 (6gen6–12), 4e ch. 1 (gen7–9, gen55), 6e ch. 1 (6gen1–5), 5e ch. 1 (5gen1–5), 5e ch. 4 (5gen20–24), 4e ch. 6 (gen20–29, gen82–91), 4e ch. 7 (gen42–54), 4e ch. 8 (gen39–41, gen100–107), 5e ch. 5 (5gen25–35), 6e ch. 6 (6gen30–33, 6gen74–76), 6e ch. 7 (6gen43–48, lot E ; 6gen100–104), 6e ch. 8 (6gen110–115, lot H1 ; 6gen116–122, lot H2 ; 6gen49–53, lot E), 6e ch. 9 (6gen123–127, lot H1 ; 6gen128–131, lot H2 ; 6gen54–57, lot E), 6e ch. 10 (6gen132–137, lot H1 ; 6gen138–143, lot H2 ; 6gen58–63, lot E), 5e ch. 6 (5gen76, 5gen77, 5gen36–38, lot H1 ; 5gen78–81, lot H2) (ni `difficulte` ni
  `dureeMinutes` : `criteresDifficulte` seul). **Conversion PROVISOIRE** pour les autres adaptateurs
  (non encore notés) : leurs étoiles → niveau ★ 2, ★★ 3, ★★★ 5, durée = leur
  constante `dureeMinutes` ; sans étoiles → rien d'affiché. Vrai/faux : niveau 2 (facile), provisoire.
- **Noter un nouveau chapitre** : pour chaque adaptateur, juger méthode et piège par variante (sur
  l'énoncé PAPIER), repérer les écrans de pure lecture, écrire
  `criteresDifficulte(e) = { ...etapesDuCorrige(correction(e), lecture), methode, piege }` (même
  enveloppe que les autres champs, ex. `avecFractionsNormalisees`), retirer `difficulte` et
  `dureeMinutes`, puis mesurer (≥ 200 tirages libres + 30 par variante, `niveauEtDuree`) : répartition
  des niveaux, durées, cas extrêmes (outil du chantier : `verif.ts`, dossier de travail, à recopier).

## Tirage équilibré des évaluations (décisions de l'utilisateur)

- Par défaut, une ÉVALUATION ne tire que des exercices **complets** (tous les paramètres présents,
  toutes les étapes à faire) : plus de « sans déphasage », « sans décalage vertical », équation sans
  solution réglée en une ligne… tirés au hasard. **Depuis le 10/12/2026, la même règle vaut PARTOUT**
  (feuille d'exercices, remédiation, assistant de l'élève, « Préparer », nouveau tirage d'un partage,
  générateur en ligne) : voir la section « Cas particulier facultatif partout (10/12/2026) » plus bas.
- Case **« Inclure un cas particulier »** par générateur (page de conception) : la DERNIÈRE instance
  de la ligne est alors un cas particulier simple, le **même dans toutes les séries** (fixé par la
  série A).
- **Calculatrice interdite** → seulement des valeurs exactes / remarquables ; **autorisée** →
  seulement des cas qui exigent la calculatrice (pas d'angles ni de valeurs remarquables).
- Contrat : `profilInstance(instance) → { casParticulier: string | null, calcul?: 'exacte' |
  'calculatrice' | 'calculatriceDirecte' }` (la dernière : ni interdite ni autorisée, gen34) + `libelleCasParticulier` (texte de la case). Plusieurs caractéristiques →
  identifiants joints par « + » (jamais tirés pour la case). Rien d'autre à faire : le pipeline
  (`evaluationLocal.ts::graineInedite`) cherche une graine dont la PREMIÈRE instance respecte la
  contrainte — le QR code rouvre donc le même exercice sans changer l'appli. Paliers de repli :
  contrainte complète → exercice complet (cas introuvable) → sans calculatrice → sans contrainte.
- **Paramètres au choix** (idée de l'utilisateur) : quand les cas particuliers sont des PARAMÈTRES
  neutres (amplitude 1, pulsation 1, sans déphasage, sans décalage vertical ; translations ou
  étirement absents ; a = 0, b = ±1…), le panneau propose une case par paramètre (« Paramètres à
  inclure », toutes cochées) au lieu de la case unique : `parametresAuChoix: { id, label }[]`, `id`
  = marqueur d'absence du profil. Une case décochée impose l'absence de CE paramètre dans toutes les
  questions de la ligne et toutes les séries (ensemble exact des absents). Seulement pour des
  paramètres présents dans TOUTES les variantes du générateur (sinon garder la case unique).
- **Réglages PAR VARIANTE** (décision de l'utilisateur) : les cases « Paramètres à inclure » et
  « Inclure un cas particulier » sont propres à CHAQUE variante d'un générateur (sous-rangée sous
  la variante, dès qu'elle a au moins une question). Bouton « + Même variante, autres réglages » :
  copie la variante (clé « id~2 », « id~3 »… dans `parVariante`, `varianteDeCle` rend l'id réel)
  pour mettre, dans la même évaluation, un graphe avec translation horizontale et un autre sans.
  `LigneSelection.parametresExclusParVariante` / `casParticulierParVariante` ; l'ancien réglage de
  ligne reste lu pour les plans enregistrés (`reglagesVariante`). Le cas particulier va sur la
  dernière question de SA variante.
  La case « Inclure un cas particulier » ne s'affiche que sous une variante qui PEUT en recevoir
  un (`evaluationLocal.ts::varianteAdmetCasParticulier` : même tirage et même budget de 200 ms que
  le moteur, résultat mis en cache) — ex. gen42 : seulement « angle avec Ox/Oy ». Une variante sans
  paramètre au choix ni cas possible n'a pas de sous-rangée.
- **Un verdict n'est jamais un cas particulier** : si la question est de DÉCIDER (données
  cohérentes ou non, une ou deux valeurs de q, nature d'une suite, existe/n'existe pas quand c'est
  la question), filtrer une issue rendrait la réponse prévisible. Est particulier ce qui
  RACCOURCIT la résolution (équation sans solution réglée en une ligne, données directes…).
- **Groupes « à verdict »** (décision de l'utilisateur, audit 4e ch. 2) : quand le NOM d'une variante
  dit la réponse (« Δ < 0 », « aucune solution », « binôme conjugué », « deux dénominateurs » = une
  racine à rejeter), le professeur qui la choisit donne le verdict. Contrat :
  `groupesVerdict: { id, label, variantes }[]` (`export/genererFeuilleExercices.ts`, outils
  `export/groupesVerdict.ts`). Dans le panneau d'ÉVALUATION seulement
  (`catalogueVariantesExercice(gen, 'evaluation', clésActives)`), le groupe remplace ses membres
  par UNE rangée (un membre déjà demandé par un plan enregistré reste affiché) ; `construirePlan`
  tire la variante réelle de chaque question dans un paquet mélangé des membres, distribué série A
  q1…qn puis B… et re-mélangé quand il est vide (verdicts équilibrés, différents d'une série à
  l'autre) ; la série B garde le cas particulier oui/non de la série A, pas sa forme (propre à la
  variante). Le plan, le QR `?code=`, le corrigé et la remédiation portent la variante RÉELLE ;
  `tirerInstance` ne reçoit un id de groupe que pour une sonde (membre choisi par la graine) ;
  l'estimation niveau/durée de la rangée tire un membre au hasard à chaque tirage ;
  `varianteExigeCalculatrice` : groupe exclu seulement si tous ses membres l'exigent. La feuille
  d'exercices et le `SelecteurVarianteDev` gardent les variantes séparées. Déclarés : gen1
  `groupe_methode` (mise en évidence, binôme conjugué, produit remarquable, cas général, aucune
  solution ; la mise en évidence généralisée reste à part), gen2 `groupe_signe_delta`, gen4
  `groupe_racine_etrangere` (un dénominateur, deux dénominateurs, deux fractions du 1er degré ;
  P2/P1 et P1/P2 à part). Mesuré (30 plans × 2 séries, Playwright) : verdict de la série B ≠ série A
  dans 30 / 30 plans pour les trois générateurs, toutes les variantes membres tirées.
- **Même structure dans toutes les séries** : la série A fixe, question par question, le cas
  particulier et le TYPE de question (`ProfilInstance.forme`, ex. gen38 : centrage / dispersion /
  interprétation / lecture) ; les autres séries reproduisent cette structure avec d'autres nombres.
  Ligne « Différent pour chaque série » (section du même nom) : la structure vaut PAR VARIANTE.
  Paramètres au choix et cas particulier coexistent (gen1 : case « racines irrationnelles » +
  case « équation incomplète ») ; `parametresNonApplicables` pour une instance où un paramètre est
  sans objet (racines irrationnelles en mise en évidence généralisée).
- `calculatriceIndispensable: true` pour un générateur dont toutes les instances exigent la
  calculatrice : le panneau avertit si le professeur choisit « calculatrice interdite ».
- **Variante exclue faute de calculatrice** (`calculatriceIndispensable` en liste, évaluation
  « calculatrice interdite », réglage par défaut) : la rangée grisée porte la raison ET la solution
  (« Demande une calculatrice : passe la calculatrice à « Autorisée » (en haut) pour l'utiliser. »)
  avec un bouton « Aller au réglage » qui fait défiler jusqu'au sélecteur, lui donne le focus et le
  surligne 2,6 s. Quand TOUTES les variantes d'un générateur sont exclues (6gen96), une seule note en
  tête du générateur (« … : toutes ses variantes demandent une calculatrice … ce réglage vaut pour
  toute l'évaluation ») et les rangées gardent « — demande une calculatrice ». Choix : le bouton ne
  bascule PAS le réglage d'office — il vaut pour toute l'évaluation (« autorisée » ne tire plus que
  des cas qui exigent la calculatrice, dans tous les générateurs).
- **Variante exclue parce qu'elle se fait sans calculatrice** (décision de l'utilisateur, 24/11/2026,
  symétrique de la puce précédente) : en « calculatrice AUTORISÉE », une variante dont AUCUN tirage n'est
  autre que `calcul: 'exacte'` (`tirageInstance.ts::varianteToujoursExacte` : au plus 100 tirages / 25 ms,
  au moins 60, en cache — mesuré sur les 1 368 variantes profilées : une variante qui a des instances non
  exactes en a au moins 15,7 %, risque d'erreur < 4·10⁻⁸ ; générateur sans `profilInstance` : jamais ;
  groupe à verdict : seulement si tous ses membres le sont) est EXCLUE : rangée grisée « se fait sans
  calculatrice » (« sans calculatrice » quand d'autres variantes du générateur restent), raison ET
  solution « Se fait sans calculatrice (« … ») : passe la calculatrice à « Interdite » (en haut) pour
  l'utiliser. », même bouton « Aller au réglage » (défilement, focus, surlignage 2,6 s, réglage NON
  basculé) ; toutes les variantes concernées → une seule note en tête du générateur (« … : toutes ses
  variantes se font sans calculatrice… ») ; espaces insécables dans les guillemets (aussi dans les textes
  « demande une calculatrice »). Jamais tirée : `construireItemsPayload` la retire (pas de palier de repli
  qui la ressortirait), `construirePlan` ne tire pas un membre toujours exact d'un groupe à verdict
  (`membresTirables`, « autorisée » seulement), « Préparer » (`composer.ts::variantesComposables`) ne la
  choisit pas. Plan qui l'avait déjà (choisie avant de basculer, plan rechargé) : rangée grisée sans
  « ×n », hors du compte et des points, elle revient telle quelle si le réglage repasse à « Interdite »
  (même choix que « demande une calculatrice »). Examen : même règle (mêmes items). Remédiation d'une
  ancienne évaluation qui la contenait : la question est reprise (palier de repli du moteur), comme pour
  « demande une calculatrice » — une évaluation créée depuis ne peut plus la contenir. Mesuré (24/11) :
  23 chapitres, une question par variante, 2 séries, évaluation ET examen : 178 variantes exclues
  (35 générateurs entiers), 0 dans les items, 5 508 instances tirées en « autorisée » → 0 `exacte` ;
  « interdite » : mêmes plans qu'avant (même `Math.random`, export de `d3f7394`) à l'aléa près des
  recherches bornées par le temps — accord élément par élément 79 % avant / après contre 83 % entre deux
  passes du code d'avant, structure (générateur + variante) identique dans 22 / 23 chapitres dans les
  deux comparaisons. Playwright (build de test, faux client, 1 280 px et iPhone 13, 4e ch. 5, 6e ch. 3,
  6e ch. 4) : 82 vérifications, 0 erreur console. Revue des profils `calcul` (quels exercices marquer
  `exacte` selon le critère « la calculatrice donne directement la réponse ») : voir la puce suivante.
- **Profils `calcul` revus (règle validée par l'utilisateur, 24/11/2026)** : `exacte` SEULEMENT si la
  calculatrice donnerait directement la réponse (valeurs exactes de trigonométrie, arcsin remarquable,
  comparer des logarithmes « sans calculatrice »…) ; dériver, résoudre, modéliser, démontrer, lire un
  graphique, détective d'erreurs… : pas de `exacte` (absent, ou `calculatrice` honnête), tiré dans les deux
  cas. Ajoutés : 5gen51, 6gen2, 6gen94 (tout), 6gen149 « en zéro », 6gen19 famille B, 5gen48
  « périodique », 6gen45 C (`profilInstance` créé). Retirés : 5gen5 A2, 5gen7, 5gen10 pythagoricienne et
  égalité, 5gen23 prix de revient et eau salée, 5gen55, 5gen58–67, 6gen24 A « diviser (fraction) » et C2,
  6gen25 A « diviser (fraction) », 6gen37 D, 6gen39 A et C, 6gen41 A, C–E, 6gen42 (sauf E « aucun »),
  6gen76 (Monty Hall, deux enfants), 6gen80 (sans calculatrice), 6gen144, 6gen152, 6gen154–159. Gardés :
  gen14–18, gen76, gen122, 6gen86, 6gen145, 6gen146, 6gen153 et 6gen37 A, B, C, E (touche Pol / Rec ou
  mode complexe : module, argument, z^n ; E comme 6gen94). Dans un générateur mêlé (`exacte` ET
  `calculatrice` dans une même variante : 5gen10 directe / produit, 5gen23 population, 6gen24, 6gen25,
  6gen39 B, 6gen42 E « aucun »), `exacte` reste (mode « interdite ») : seules les variantes TOUJOURS
  exactes ont été changées, au cas par cas dans la fonction de profil. « Interdite » inchangée par
  construction (`exacte` et absent y sont équivalents) — mesuré : mêmes plans à l'aléa près (accord
  83,6 % avant / après contre 83,1 % entre deux passes). 5e ch. 5 (5gen25–35) : revu à part.
  **Calculatrice des élèves, par année** (utilisateur, 24/11/2026) — c'est ELLE qui décide « la calculatrice
  donne la réponse » : 4e et 5e 4h → **TI-30XB MultiView** (scientifique : fractions, √ et π exacts,
  stats 1 et 2 variables — Q1/Q3 = médianes des demi-séries, PAS la règle du seuil du cours —, nCr/nPr,
  table de valeurs ; ni complexes, ni ∫, ni dérivée, ni solveur) ; 6e 6h et 5e 6h (niveau `5e-6h`, 26/11/2026) → **Casio
  Graph Math+** (mode complexe a+bi, `Conjg`/`Abs`/`Arg`, ∫ et d/dx numériques, `SolveN`, application
  Équations, lois binomiale / normale / Poisson / hypergéométrique et leurs inverses, G-Solve : zéros,
  extremums, intersections, ∫dx). Sources : manuel en ligne Casio GRAPH MATH+ (menu Catalogue, Calculs,
  Équations, Graph&Table), guide et fiche TI-30XS/XB MultiView. **Où c'est décidé** : nulle part dans le code
  (aucune table « année → calculatrice ») — c'est le `profilInstance` de CHAQUE générateur (`calcul`,
  `calculatriceIndispensable`) qui l'applique ; un générateur copié d'une année à l'autre (5e (4h) → 5e (6h),
  TI-30XB → Casio) doit donc revoir chacun de ses `calcul: 'exacte'`. Appliqué (partie 2 de la revue) :
  6gen34 tout ; 6gen35 A, C ; 6gen79 signe, comparer (toute la variante : ne garder que l'issue « on ne peut
  pas conclure » rendrait le verdict prévisible) ; 6gen47 A ; 6gen48 A exactement / aucun / tous ; 6gen51 A,
  B, C et D « cumulée » ; 6gen52 B exactement / aucun / tous, C « cumulée » (`profilInstance` créé pour
  6gen47, 48, 51, 52, sans cas particulier ni `forme`) ; gen32 « discrète » ; gen33 « discrète » quand la
  TI affiche exactement les Q₁ / médiane / Q₃ du cours (`quartilesTi30xb`, 91,8 % des exercices complets).
  Laissés sans `calcul` (la démarche est évaluée) : 6gen40 (traduire la transformation en formule), 6gen35 B
  et D, 6gen47 B et C, 6gen48 et 6gen52 « au moins / au plus », 6gen50, 6gen51 et 6gen52 « symétrique /
  encadrée », 6gen51 E, 6gen53 (λ à ajuster, conditions), gen30, gen32 et gen33 « classes ». **Section
  « 2 bis » tranchée (24/11)** — intégrales (∫ de la Graph Math+) : instance entière ou fractionnaire →
  `exacte` (6gen25 simple / moyenne, « diviser (fraction) » compris ; 6gen26 B, C, D « bornes » : toutes) ;
  valeur avec ln, e, π, √… → `calcul` absent, tirée « interdite » ET « autorisée » (6gen25 :
  `calculatriceIndispensable` retiré ; 6gen26 A, tout 6gen27) car la consigne EXIGE la forme exacte (« sous forme exacte » / « Donne la valeur exacte. »,
  écran et papier), corrigé, réponse brève et barème donnent la valeur exacte (6gen25 : réduite
  SYMBOLIQUEMENT, `moteur6e/valeurExacteIntegrale.ts`, qui décide aussi de la rationalité — l'ancien test
  numérique à dénominateur ≤ 720 se trompait sur ≈ 8 % des tirages de B), l'écran refuse l'arrondi sans
  tentative (`moteur6e/saisieValeurExacteIntegrale.ts`, champ `prevalider` des écrans). « Paramètre »
  (équation en m) inchangé. gen34 « valeurs » : jamais tirée « autorisée » — σ entier `exacte`, sinon
  `calculatriceDirecte` (nouvelle valeur du contrat : calculatrice nécessaire ET réponse directe → exclue
  « autorisée » ET « interdite », `respecteContrainte`, `varianteToujoursExacte`) pour que « interdite »
  reste « σ entier seulement ». Équations, systèmes, dérivée en un point (6gen3, 6gen9, 6gen14, 6gen28,
  6gen55…) et 6gen96 : inchangés (décision). Mesuré : 520 tirages par variante, profil rationnel ⟺
  `exacte`, 0 KaTeX invalide ; plans réels « autorisée » 5 760 instances, 0 `exacte` ; « interdite » :
  seul changement de structure, 6gen25 y tire ses 27 variantes (16 avant), accord 76,8 % (76,9 % entre deux
  passes du nouveau code, 80,1 % de l'ancien).
- Recherche de graine bornée par le temps (200 ms par palier) : les cas rares (σ entier, combinaison
  précise de paramètres) sont trouvés sans bloquer le panneau. Un cas particulier va sur la DERNIÈRE
  question de la ligne qui peut le recevoir (cas propre à une seule variante).
- Pour chaque chapitre : mesurer (≥ 5 000 tirages par variante) la part des cas particuliers et des
  cas « calculatrice », écrire le profil, vérifier avec un plan réel (2 séries, calculatrice
  interdite/autorisée, case cochée ou non). Modèle : `5e-4h/generateurs5e/profilsEvaluationTrigonometrie.ts`.
- **Profils de forme du 4e ch. 2** (lot E, `profilsEvaluation4eCh2Ch3.ts`) : gen3 `delta-n` (trinômes à
  factoriser par Δ), gen5 `delta-n` + `|neg` (facteur du 1er degré à coefficient négatif), gen6
  `delta-n|large/strict`, gen57 `entre/exterieur|large/strict` (inéquation) ou `equation` ; jamais la
  méthode rapide précise, le nombre de racines ni une racine à rejeter. Forme la plus rare sur 5 000
  tirages par variante : gen3 8,4 %, gen5 11,8 %, gen6 4,1 %, gen57 24 %. Pas de case « cas
  particulier » (aucun raccourci). gen57 : calculatrice seulement pour les familles A
  (`calculatriceIndispensable: PAIRES_CALCULATRICE`).
- **`forme` = signature de difficulté** quand le générateur combine librement des briques (gen72 :
  forme des ensembles + nombre de translations/symétries/dilatations par ensemble, jamais l'ordre
  exact) : la recherche de graine est aléatoire (20 000 essais, 200 ms), donc mesurer la fréquence
  de la forme au 1er centile et brider le générateur si une forme rare deviendrait introuvable pour
  les séries B, C… (`4e/generateurs/transformationsEnsembles/profil.ts`). Le pipeline mélange
  l'ordre des questions d'une série à l'autre : comparer les structures sans tenir compte de l'ordre.
- **Anti-doublon entre séries** (`evaluationLocal.ts::empreinteSection`) : empreinte de l'énoncé
  (fragments, consignes, `enteteHtml`). Les identifiants SVG (`id="…"`, `url(#…)`, `href="#…"`) y
  sont neutralisés — une figure à compteur global (`ri12`, `ig3`…) dans `construireEnonce` ne rend
  donc plus deux énoncés identiques « différents » (bug trouvé par 6gen83).
- **Durée estimée** : imprimée seulement si le professeur coche « Afficher la durée estimée »
  (`EnTeteEvaluation.afficherDuree`, défaut : non) — somme des durées par exercice (voir « Niveau de
  difficulté et durée »).

## Cas particulier facultatif partout (10/12/2026)

Décisions du professeur (audit « exercices bidons », rapports `scratchpad/audit-bidons/*/rapport.md`) : un cas
« bidon » (paramètre nul ou égal à 1 qui supprime une étape, solution 0 évidente, réponse lisible sans calcul)
devient un **cas particulier facultatif** — jamais tiré PAR DÉFAUT nulle part (générateur en ligne, feuille
d'exercices, évaluation, examen), disponible derrière la case « Inclure un cas particulier » du panneau. Les cas
particuliers déjà déclarés (`profilInstance(...).casParticulier`) suivent la même règle. Règles de jugement pour
DÉCLARER un nouveau cas : coefficient 1 / −1 bidon seulement si une étape disparaît ; position sur un axe bidon
seulement si la réponse ou une étape se lit sans calcul ; une variante dont le NOM annonce le cas n'est pas
bidon ; un VERDICT n'est jamais un cas particulier.

- **Règle d'or : une graine donne toujours la même instance.** On ne filtre JAMAIS au rejeu d'une graine (`?code=`
  imprimé, plan du coffre rejoué par `tirerInstance`) ; on filtre au CHOIX d'une graine neuve. Aucun générateur
  n'est modifié pour ça.
- **Prédicat unique** `export/casParticulierFacultatif.ts::estCasParticulierFacultatif(profil, parametresAuChoix)` :
  vrai si le profil porte un identifiant qui n'est pas un paramètre au choix, ou un paramètre au choix absent
  (hors `parametresNonApplicables`) — même règle que l'exercice « complet » de l'évaluation par défaut — SAUF les
  paramètres marqués `variete: true` (`ParametreAuChoix`, contrat `parametresAuChoix`) : choix de DIFFICULTÉ, pas
  un cas dégénéré (gen1 « racines irrationnelles », gen8 / gen9 « a fractionnaire », gen16 « résultat avec
  radical », gen50 « centre fractionnaire », 5gen28 / 56gen83 « dérivée à calculer », 5gen29 / 56gen87 « dérivées
  données ») — hors évaluation, leur absence n'est jamais filtrée (en évaluation, leur case garde son sens :
  ensemble exact).
- **Générateur en ligne** (premier exercice sans `?code=`, « Nouvel exercice », variante du `SelecteurVarianteDev`) :
  `tirerSansCasParticulier(CAS, generer, varianteId?)` / `sansCasParticulier(CAS, generer, varianteId?)` (en
  fonction pour une session) — tire une graine, rejoue `generer` sous `avecGraine`, consulte le profil, recommence
  si c'est un cas particulier. Budget : au moins 12 tirages, puis jusqu'à 400 tant que le temps reste sous 40 ms ;
  au-delà, la dernière instance (jamais de blocage, jamais d'exception). Une variante (ou un tirage libre) dont
  60 tirages consécutifs sont tous particuliers est mise en cache « entièrement particulière » : plus aucun
  filtre ni surcoût — choisie, elle sort telle quelle. Avec `?code=`, l'appli rejoue la graine (aucun filtre).
  Le générateur en ligne n'a PAS de case.
- **Brancher un générateur (une ligne)** : dans l'appli, `const CAS = casParticulierFacultatif("gen13",
  profilCaracteristiquesAlgebriques, PARAMETRES?)` — la fonction `profilInstance` de SON adaptateur, importée de son
  module de profil LÉGER (jamais `exportEvaluation.ts` s'il tire `docx` : sortir le profil dans un `profil.ts`,
  comme 5gen55, 5gen58, 5gen62, 6gen148, 6gen162, 56gen54, 56gen120) —, puis envelopper les seuls tirages NEUFS :
  `demarrerSession(R, sansCasParticulier(CAS, genererLibre))`, `recommencer(tirerSansCasParticulier(CAS,
  genererLibre))`, `tirerSansCasParticulier(CAS, () => construireAvecVariante(id), id)`, et le « exercices suivants »
  d'une session ouverte par un code (`if (!premier) return tirerSansCasParticulier(CAS, genererLibre)`). Jamais à
  l'intérieur de `genererAvecCode`. Socles : une seule ligne `casParticulier: CAS` dans la config
  (`AppCombinatoire`, `AppEcransTrigo`) ou la prop `casParticulier={CAS}` (`AppTransfertSecondDegre`, `AppMixte56`
  — profil de l'union : `(x) => estNouvelle(x) ? profilNouvelle(x) : profilAncien(x)`). Un générateur dont le
  profil n'a pas de cas particulier n'a rien à brancher ; ajouter un cas à un profil déjà branché ne demande rien
  d'autre. Branchés le 10/12/2026 : les 122 générateurs dont le profil peut rendre un cas particulier facultatif
  (outil `brancher.py` du dossier de travail `bidons-socle`).
- **Feuille d'exercices** (panneau, remédiation, assistant de l'élève `compositionEleve.ts`, « Préparer »
  `composer.ts`, nouveau tirage d'un partage `partageTirage.ts` — tous par `construirePlan`, mode `exercice`) :
  contrainte `cas: 'complet'` (même `graineInedite` que l'évaluation), paramètres décochés absents, paramètres
  `variete` libres tant que leur case est cochée (`ContrainteTirage.parametresLibres`), calculatrice seulement si
  l'en-tête la pose (assistant de l'élève) ; case « Inclure un cas particulier » cochée → la DERNIÈRE question de
  la variante est un cas particulier, comme en évaluation. Le panneau de la feuille montre maintenant la même
  sous-rangée que l'évaluation (« Paramètres à inclure », « Inclure un cas particulier » sous une variante qui en
  admet, `varianteAdmetCasParticulier`) ; infobulle de la case : « Par défaut, les cas trop simples (paramètre nul
  ou égal à 1, données directes, réponse lisible sans calcul) ne sont pas tirés — ni ici, ni dans le générateur en
  ligne. Cochez pour en mettre un en dernière question de cette variante. » Repère niveau / durée de la feuille :
  mêmes instances que la feuille.
- **Variante entièrement particulière** (choisie par le professeur, elle doit sortir) : deux mécanismes.
  (1) Déclaration : un cas que le NOM d'une variante annonce n'est pas un cas particulier — le profil ne le marque
  plus (gen40 « triangle », 6gen31 B-n3-une « 3 objets », 6gen47 / 6gen48 A_aucun / A_tous, 6gen60 « distance des
  directrices (e rationnelle / irrationnelle) », 56gen125 `special`, 5gen1 / 56gen51 pasDeCE, jamaisNul, Δ < 0 ;
  6gen9 D1 / D2 et 6gen10 B, C-f, C-k par la règle des verdicts) ; la case disparaît sous ces variantes, qui sortent
  dans le tirage libre comme avant. (2) Filet : `tirageInstance.ts::varianteToujoursParticuliere` (au plus 100
  tirages / 25 ms, au moins 60, en cache, comme `varianteToujoursExacte`) — la feuille ne contraint pas le cas
  d'une telle variante (aucune recherche vaine) ; côté appli, le cache « entièrement particulière » du helper. Seul
  cas restant au 10/12/2026 : gen69 « boîte à glaçon » et « gaz » (un modèle à une seule transformation, jugé bidon
  par l'audit) — exclus du tirage libre en ligne et de la feuille par défaut, ils sortent quand on les choisit.
- **Verdicts retirés du cas particulier** (« un verdict n'est jamais un cas particulier » : issue que l'élève décide
  par un choix fermé — existence, « aucune / au moins une » — ou découvre au bout du calcul) : 5gen15 et 56gen2
  « somme infinie inexistante » (≈ 64 % des tirages), gen4 « toutes les solutions rejetées », gen12 « aucun zéro »,
  5gen1 / 56gen51 « condition toujours vraie » et « pas de CE », 6gen9 « aucune solution » (écran « existence »),
  6gen10 « inéquation triviale », 6gen14 C / E « aucune solution », 6gen15 E « CE incompatible ». Libellés des
  cases mis à jour (case retirée quand il ne restait rien). **Gardés** (raccourci visible dans les données,
  décisions antérieures de l'utilisateur) : gen18 / gen78 « aucune solution » (|k| > 1), 5gen10 / 56gen119,
  5gen13, 5gen55 / 56gen120, 6gen3 (« sans solution réglée en une ligne »), et `domaine-vide` de 5gen3, 5gen58,
  5gen62, 56gen54 (décision de l'utilisateur, raccourci « racine ≥ 0 face à un seuil négatif ») — à trancher si
  le professeur le demande.
- **Anomalies corrigées** : 5gen9 / 56gen36 « sans déphasage » jugé sur le décalage LU (`phiRetenu`, φ + T/2 quand
  A < 0) ; 56gen39 : plus de case (aucune de ses variantes n'a de 2e partie) ; 56gen34 `manuel` : profil avec les
  marqueurs amplitude 1 / pulsation 1 / sans décalage vertical (`profilManuel`) ; 6gen81 vitrail : c ≠ 0 (tirage
  refait) ; 5gen15 et sa copie 56gen2 : u₁ ≠ 0 (suite nulle, familles algébriques). Contraintes AJOUTÉES dans la
  boucle de retirage existante (mêmes tables, même ordre de tirage) : seules les graines qui tombaient sur le cas
  changent.
- **Mesures (10/12/2026)** : 300 tirages par variante et par chemin → 0 cas particulier sur 265 500 tirages « nouvel
  exercice », 230 400 de feuille, 230 400 d'évaluation (seules exceptions voulues : gen69 glaçon / gaz, entièrement
  particulières) ; case cochée → dernière question particulière 339 fois sur 339. Rejeu de 300 graines × toutes les
  variantes contre la base : 899 400 instances, 190 différentes, toutes dues aux anomalies corrigées (5gen15 / 56gen2
  3 à 11 sur 300 par variante, 6gen81 libre 25/300, vitrail 99/300). Plans enregistrés rendus avant/après : identiques
  (hors 5gen15 / 6gen81). Surcoût : 1,2 essai en moyenne ; pire générateur lent gen102 « face » 14 ms en moyenne.

### 4e — cas déclarés après l'audit « bidons » 4e (10/12/2026)

Rapport d'audit : `scratchpad/audit-bidons/4e/rapport.md`. Mécanisme du lot S inchangé : on DÉCLARE le cas dans
`profilInstance` (+ `libelleCasParticulier`) et on branche l'appli (ligne `const CAS = …`) ; une contrainte de
GÉNÉRATION seulement là où le professeur l'a dite. Ids joints par « + » comme ailleurs.
- **gen13** (`profilsEvaluation4eCh2Ch3.ts`) : niveau 1 + `zero-origine` (f(0) = 0 : 0 est un zéro, lu sur
  l'ordonnée à l'origine ; calcul exact `zeroALOrigine`) ; niveau 2 (avant : jamais de cas) `argument-sans-constante`
  (b = 0), `k-sans-constante` (d = 0, k(x) = cx : cas douteux, retiré par défaut), `zero-origine`. Libellé : « Inclure un
  cas particulier (pas de zéro, k = 0, argument sans constante, k(x) sans constante, ou 0 est un zéro) ». **Contrainte** :
  cube b ≠ 0 et racine cubique d ≠ 0 dans les TROIS formes de `construireP3` (pas seulement la forme 2 : en forme 4,
  b = 0 donne aussi d = 0, ex. (−x)³ − x). Cube et racine cubique, niveau 2 : les formes 2 et 3 ont TOUJOURS 0 pour zéro
  (x en facteur) → par défaut il ne reste que la forme 4, (x² + 1)(Ax + B) (le cours de 4e ne fait ni Horner ni racine
  évidente au 3e degré) : **12 fonctions possibles** (a ∈ {±1, ±2}, bornes de lisibilité) — variété 142 → 12 énoncés
  distincts sur 300 (cube), 122 → 12 (racine cubique). Tranché le 11/12/2026 (« Élargir la forme ») : forme 4 élargie à
  (x² + m)(Ax + B) — voir « Finitions (11/12/2026) » plus bas.
- **gen7** `sans-terme-en-x` (« non factorisable » avec b = 0) + première case du générateur (`LIBELLE_CAS_ANALYSE_FONCTION`).
- **gen123** `sommet-sur-oy` (xS = 0 ; le signe de b n'est plus jamais « 0 » par défaut). **gen125** `sommet-sur-oy`
  (sommet, graphique, trois points), `passe-par-o` (trois points, c = 0, A = O), `zero-nul` (zéros ET graphique : cas
  douteux étendu). **gen126** `zero-nul` (depuis la forme factorisée).
- **gen118** et **gen54** `equation-incomplete` (même libellé que gen1) : gen118 seulement s'il y a des points communs
  (« aucun point commun » reste un verdict) ; gen54 variantes « deux points » (B ou C nul) et « droite parallèle à
  l'axe » (C = 0 : 0 est la solution) — « aucun point » et « tangente » (verdicts nommés) non touchées.
- **gen71** `sans-etirement` (|a| = 1, famille « retrouver l'expression ») dans la case unique avec `translation-nulle` :
  pas un paramètre au choix (les familles « déduction » et « courbe » ne l'ont pas).
- **gen19** `angle-droit` (un angle de 90° dans le triangle ; `profilTriangleQuelconque`, gen58 garde `profilCalculatrice`) ;
  **contrainte** : jamais trois côtés égaux (Al-Kashi).
- **gen24** `vecteurs-sur-un-axe` (« vecteurs » et « points » : les deux vecteurs portés par les axes, la colinéarité se
  LIT — c'est la configuration, pas le verdict, qu'on filtre) et `solution-nulle` (variantes à paramètre : x = 0).
  **gen25** `vecteurs-sur-un-axe` (« test » ; « triangle » : deux côtés parallèles aux axes). Verdicts après filtrage
  (1 000 tirages) : colinéaires 41 %, alignés 44 %, orthogonaux 44 %, triangle rectangle 42 % — pas prévisibles.
- **gen20** `image-origine` étendu : symétrique (centre O ou A = O) et milieu (A ou B = O), libellé propre.
- **gen79** `point-extreme` (sens inverse, hauteur = point le plus haut ou le plus bas) : tranché cas particulier (la
  hauteur se lit dans l'énoncé) ; le code le traitait en verdict contre son commentaire. Par défaut, le sens inverse a
  donc toujours deux solutions.
- **gen122** `axe-horizontal` (0°, 180°) avec `quadrant-I` ; 90° / 270° (« tan non définie ») restent un verdict.
  **Tirage** : les 16 angles équiprobables (axes 25 % au lieu de 30 %, dont 90°/270° 10 % chacun) — par défaut
  « non définie » ≈ 17 %. Même consommation de `Math.random` par branche.
- **gen93 / gen94** `cote-parallele-axe` : une droite DEMANDÉE (médiatrice, hauteur, médiane, (BC) de « aire ») d'équation
  x = k ou y = k. **gen4** `fraction-constante` (« deux fractions du 1er degré », k(x − p)/k′(x − p)) — mesuré : TOUTES les
  équations du 1er degré de la variante viennent de là (≈ 31–41 % des tirages), il n'en reste donc plus par défaut ;
  la racine à rejeter (verdict du groupe) passe de 13,5 % à 20 %.
- **Laissés** (décision) : gen40 sections triangulaires des autres variantes, gen76 résultat 0, verdicts courts du § 3 de
  l'audit. gen25 « triangle avec paramètre » (x = 0 solution, ≈ 10 %) : traité le 11/12/2026 (« Finitions » plus bas).
- **Applis branchées** : gen4, gen7, gen19, gen24, gen25, gen54, gen79 (tirages neufs) et gen93, gen94, gen118, gen123,
  gen125, gen126 (prop `casParticulier` d'`AppTransfertSecondDegre`) ; gen13, gen20, gen71, gen122 l'étaient. gen123 gagne
  le crochet `idDebug` (`__debuggen123`, DEV ou `?dev=1`).
- **Mesures** (outils `scratchpad/bidons-4e/t/`) : 17 générateurs, 300 tirages par variante et par chemin → 0 cas
  particulier sur 29 100 « nouvel exercice », 24 000 de feuille, 24 000 d'évaluation ; case cochée → dernière question
  particulière 56 fois sur 56 (variantes qui en admettent). Rejeu 300 graines × toutes les variantes de tous les
  générateurs contre `main` : 899 400 instances, 211 différentes, toutes dans les générateurs à contrainte (gen122 libre
  44 / 300 et « degrés » 36 ; gen13 cube et racine cubique niveau 2 58 / 300 chacun, libre 13 ; gen19 libre 2). Plans
  enregistrés rendus par `main` et par le lot : 14 / 14 documents identiques sans gen13 / gen19 / gen122. Surcoût :
  ≤ 4,5 essais en moyenne (gen13 cube / racine cubique niveau 2), ≤ 0,3 ms par tirage, max 9 ms. Playwright (build de
  test) : gen13 racine carrée et cube niveau 2, gen123, gen24 — 20 tirages neufs chacun sans cas particulier, `?code=`
  d'un cas particulier rouvert à l'identique, 0 erreur console ; case de gen7 au panneau (1 280 px, iPhone 13).

### 6e (6h) — cas déclarés générateur par générateur (10/12/2026)

Corrections des rapports d'audit `audit-bidons/6eA` et `6eB` (section 1 retenue en entier, points « à trancher »
tranchés par les règles du professeur). Toutes dans les `profilInstance` (aucun générateur touché, hors contraintes
ci-dessous) ; « + » quand plusieurs identifiants s'appliquent. Fréquences = part des 300 graines de la sonde.
- **Nouveaux identifiants** : 6gen2 `valeur-nulle` (valeur 0 : arctan 0, arccos 1, arcsin(sin 0)… ; 9–16 %) ;
  6gen3 `argument-sans-constante` (arcf(ax) ou solution 0 évidente, angleLineaire 22 % ; asin_atan à deux
  arguments sans constante 14 %), `memes-constantes` (memeArcfonction 16 %) ; 6gen6 H, I, J, K
  `argument-sans-constante` (x₀ = 0, 18 %) ; 6gen9 `solution-nulle` (x = 0 : A1, A2, C — t = 1 compris, C-direct /
  carré déguisé 54 % avec `sans-terme-en-t`, C-regroupement 37 %), `argument-sans-constante` (A1 n = 0),
  `trinome-sans-constante` (A3 22 %), `sans-terme-en-t` (C direct / carré déguisé, B = 0) ; 6gen10 A
  `second-membre-1`, `argument-sans-constante` (21 %) ; 6gen11 B `argument-sans-constante` (e^(k/x), 14 %) ;
  6gen14 C `trinome-sans-constante` et `solution-nulle` (18 %), E `trinome-sans-constante` (7 %) ; 6gen21 C
  `trinome-sans-constante` (|p| = q, 27 % en plus des 19 % « centré en 0 ») ; 6gen23 G2 `division-par-x` (15 %),
  G1 `racine-nulle` (21 %) ; 6gen25 `borne-nulle` (simple_* et moyenne_*, 17–65 %) et parametre_polynomiale
  `solution-nulle` (17 %) ; 6gen26 D `borne-nulle` (bornes données) / `racine-nulle` (bornes à trouver) ; 6gen27 B, C
  `racine-nulle` ; 6gen28 C `borne-nulle` (58 %) ; 6gen36 A_sansBarre `coefficient-reel` / `coefficient-imaginaire-pur`
  (coefficient de z après regroupement, 15 %), F `sans-terme-en-z` (p = 0, 14 %) ; 6gen40 `angle-pi` (A_rotation,
  A_rotationTranslation 32 %), `facteur-reel` (B_produit 26 %) ; 6gen41 E et 6gen42 E_paralleles /
  E_perpendiculaires `segment-parallele-axe` (18–19 %) ; 6gen42 B_argument / B_argumentPi `angle-sur-axe` (θ multiple
  de π/2 : 22 % / 50 %) ; 6gen53 B_exactement `aucun-succes` (P(X = 0), 4 %) ; 6gen58 C `centreSurUnAxe` étendu
  (22 %) ; 6gen78 extremums `extremum-au-depart` (10 %) ; 6gen79 encadrer / moyenne `minimum-nul` (28–29 %) ; 6gen82
  lecture-expo `k1` (26 %) ; 6gen84 bornes `borne-nulle` (scénario B1, 51 %) ; 6gen85 lecture `translation-nulle`
  (c = 0 ou d = 0, 25 %) ; 6gen87 point / origine `ln-nul` (argument du logarithme égal à 1 au point de contact,
  15 % / 9 %) ; 6gen91 `sans-constante` (d = 0 en ln-sur-x 25 %, b = 0 en x-ln-x 13 %) ; 6gen103 bloc
  `bloc-identique` (voyelles toutes identiques, 30 %) ; 6gen124 `cote-axe` (côté [AB] parallèle à un axe : la
  médiatrice de [AB] et la hauteur issue de C demandées se lisent ; 8–12 %) ; 6gen126 position `droite-axe` (25 %),
  tangentePoint `tangente-axe` (rayon ΩT parallèle à un axe, 25 % ; tangentesExterieur inchangé : la verticale y est le
  piège) ; 6gen128 droites `droite-axe` (lieu à distance d'une droite parallèle à un axe, 4 %) ; 6gen129 astroïde /
  cercle `coefficient-1` (49 % / 21 %) ; 6gen157 x-arctan / arctan-inverse `k1` (|k| = 1) ; 6gen158
  `une-transformation` (trois paramètres neutres sur quatre : m = 1, n = 0, k = 1, c = 0 ; 3–5 %).
- **Retirés** (nombre « rond », aucune étape en moins) : 6gen26 `aire-entiere`, 6gen28 `borne-entiere`, 6gen60
  `excentriciteRationnelle` (lot S ne l'avait retiré que des variantes « distance des directrices »). **Gardé** :
  6gen45 `unitaire` (les puissances de b disparaissent). **Laissés** (décisions) : 6gen36 D Δ imaginaire pur, 6gen111,
  6gen118, 6gen132 a² = 1, 6gen133 (centre sur un axe : on dessine autant).
- **Libellés** au format « Inclure un cas particulier (…) » partout (6gen95 et 6gen148 uniformisés ; libellé créé
  pour chaque générateur qui n'en avait pas).
- **Contraintes de génération** (ajoutées dans la boucle de retirage existante, ou tables élargies) : 6gen36
  E_complexe — au moins un coefficient non réel (6 codes sur 300 changent) ; 6gen158 — jamais la fonction de référence
  (quatre neutres ; arccos 1 / 300, arctan 3 / 300) : par défaut, au moins deux paramètres non neutres (trois neutres
  = cas particulier) ; 6gen157 — k élargi (x-arctan {1, …, 6}, arctan-inverse {1, …, 5, −1, −2, −3} : il n'y avait que
  3 à 5 fonctions) : la plupart des codes de ces deux variantes changent (248 et 185 / 300, tirage libre 106 / 300).
- **Applis branchées** (une ligne `CAS` / `casParticulier`) : 6gen2, 6, 9, 10, 11, 40, 41, 42, 53, 78, 79, 82, 84, 85,
  87, 91, 103, 124, 126, 128, 129, 157, 158 (les autres l'étaient déjà).
- **Effets à connaître** : variété réduite là où le cas était fréquent (6gen9 C-regroupement 8 → 5 énoncés : deux
  lignes identiques possibles dans une feuille de six — forme élargie le 11/12/2026, « Finitions » plus bas ; 6gen28 C 27 → 9 ; 6gen129 astroïde 18 → 9 ; 6gen84 bornes
  30 → 15 ; 6gen25 moyenne_A_diviserProduit 72 → 24) ; part des verdicts déplacée par le filtrage des DONNÉES (6gen41
  E alignés / perpendiculaires / aucun 33-33-33 → 31-31-38 ; 6gen9 C-direct « aucune solution » 10 → 21 %).
- **Mesures** (300 tirages par variante et par chemin, 36 générateurs) : 0 cas particulier sur 89 400 tirages « nouvel
  exercice », 78 600 de feuille, 78 600 d'évaluation ; case cochée → dernière question particulière 125 fois sur 125, aucune
  autre ; aucune variante « entièrement particulière » ; surcoût 1,19 essai en moyenne, au plus 1,7 ms en moyenne (6gen25).
  Rejeu de 300 graines × variante contre la base : identique partout sauf les trois contraintes ci-dessus. Plans
  enregistrés (feuille, évaluation 2 séries, avec et sans cas coché) rendus base / lot : 14 / 14 documents identiques sans
  6gen36 / 6gen157 / 6gen158. Playwright (build de test) 6gen9, 6gen25, 6gen40, 6gen158 : 20 tirages neufs sans cas
  particulier, `?code=` de cas particulier rouvert à l'identique sans filtre, 0 erreur console.

### 5e (4h) et 5e (6h) — cas déclarés générateur par générateur (lot 5e, 10/12/2026)

Rapports `scratchpad/audit-bidons/5e4h/rapport.md` et `…/5e6h/rapport.md`, décisions du professeur du 10/12/2026. Une
correction d'un original vaut AUSSI pour sa copie 5e (6h) (profil partagé ou fichier copié, même code). Libellé de chaque
case : « Inclure un cas particulier (…) » (`libelleCasParticulier`).
- **Nouveaux cas particuliers** (id → générateurs) : `radicande-sans-constante` (radicande, dénominateur, numérateur ou
  dénominateur sous la racine DÉVELOPPÉ et sans terme constant ; une forme factorisée x²(x + 4) n'en est pas un ; jamais
  une instance « aucune CE ») → 5gen1 / 56gen51, 56gen74 affineRacine (e = 0) ; `argument-x` (a = 1, b = 0) et
  `argument-sans-dephasage` (b = 0, cas douteux) → 5gen10 / 56gen119 directe, 56gen125 (hors `special`) ; `racine-t-nulle`
  (γ = 0) → 5gen10 / 56gen119 pythagoricienne ; `u1-nul` (donné ou trouvé, sauf cohérence et terme général) → 5gen14 /
  56gen1 ; `exclusion-en-0` (valeur exclue 0, dénominateur développé de degré ≤ 2 : x, x², x² + bx) → 5gen24 / 56gen64 ;
  `point-critique-nul`, `inflexion-en-0` (pas de terme en x² quand f″ est étudiée), `translation-nulle` (h = 0) → 5gen29 /
  56gen87 et 5gen31 / 56gen92 (`casParticuliersEtudeLocale`, partagé) ; `acceleration-1-depart-arrete` (s(t) = ½t²) →
  5gen35 / 56gen100 ; `angle-sur-un-axe` → 5gen51 / 56gen33 (décision qui remplace l'ancien choix « verdict » ; restreint
  le 11/12/2026 à θ₀ = 0 ou π, « Finitions » plus bas : « tan θ n'existe pas » est un verdict et ressort par défaut) ; `abscisse-nulle` → 5gen75 / 56gen86 (toutes les variantes, ajoutées
  comprises) et 5gen73 / 56gen84 ; `argument-sans-constante` (√(ax), k ⁄ (ax)) → 5gen3 / 56gen54 ; `evaluee-en-0` →
  5gen60 / 56gen53 ; `denominateur-x` (q = 0) → 5gen26 / 56gen82 rationnelleLineaire ; 56gen18 `second-membre-negatif`,
  `second-membre-nul` ; 56gen123 homogène `homogene-incomplete` (c = 0) et `homogene-premier-degre` (a = 0, douteux) ;
  56gen47 `sans-dephasage` (ψ = 0 ; cosinus, −cosinus, −sinus) ; 56gen49 `une-heure` ; 56gen73 `a-egal-1` (quotient,
  1 − cos) ; 56gen68 `coefficient-1` (infini, |k| = 1) ; 56gen71 `angle-nul` (trigo) ; 56gen38 `depart-centre` (sin φ = 0,
  toutes les variantes ; l'original 5gen54 aussi depuis le 11/12/2026) ; 56gen57 manuel `polynome` (`profilLimiteManuel`) ;
  56gen51 irr-affineRacine / irr-racineDenominateur : exemples du manuel (√(4x² − 2x), (3 − x) ⁄ √(x² − 2x)) gardés, marqués
  `radicande-sans-constante`.
- **Règle « paramètre neutre »** (`variete: true`, tirés par défaut hors évaluation) : `amplitude-1` et
  `sans-decalage-vertical` de `PARAMETRES_SINUSOIDE` (5gen8, 5gen9, 5gen11, 56gen34, 56gen36, 56gen121 : lectures,
  rien ne disparaît) ; `a-egal-1`, `b-nul` de 5gen21 / 56gen60 (résultats) ; `sans-vitesse-initiale` de 5gen35 / 56gen100
  (réglage du professeur, retiré à tort par défaut depuis le lot S). 5gen52 / 56gen35 : nouveaux `parametresAuChoix`
  (`PARAMETRES_SINUSOIDE_POINTS`) — `pulsation-1` (divisions par ω) et `sans-decalage-vertical` (droite y = b et
  ordonnées b ± A) cas particuliers, `amplitude-1` variete (A se lit, b ± 1 se calcule) ; pulsation sans objet sans π
  (`parametresNonApplicables`). 5gen28 `derivee-donnee`, 5gen29 `derivees-a-calculer` : déjà `variete` (lot S), inchangés.
- **Retirés** : 5gen26 / 56gen82 `terme-constant-nul` (p s'annule de toute façon). Libellé ajouté : 5gen19 / 56gen12
  `suite-constante` (et 56gen12 branché : il ne l'était pas).
- **Contraintes de génération** (ajoutées dans la boucle de retirage existante quand elle existe : seules les graines qui
  tombaient sur le cas changent) : 5gen14 / 56gen1 SommeSn-B / -C raison trouvée ≠ 0 ; 5gen27 / 56gen85 jamais
  k ⁄ (ax) (exposant −1, b = 0) ; 5gen12 / 56gen32 segment circulaire : corde ≥ r/2 ET aire arrondie ≥ 2 (la corde seule
  laissait 6 % de « ≈ 0 / ≈ 1 ») ; 56gen14 jamais π ou Φ seul ; 56gen106 deuxFois sans piège « pas de forme
  indéterminée » (tirage du piège fait puis ignoré) ; 56gen51 irr : trinôme à racines entières non nulles distinctes
  (champs `r1`, `r2`, |terme constant| ≤ 20 ; corrigé par Δ) hors exemples du manuel ; 56gen18 : signe de c positif 2 fois
  sur 3 (second tirage seulement si le premier n'est pas « positif »), sinon ⅔ des tirages étaient particuliers — par
  défaut les inéquations gardent deux issues (entre / à l'extérieur).
- **Branchés** (en plus du lot S) : 5gen1, 5gen24, 5gen29, 5gen31, 5gen52 (brancher), 5gen60, 5gen73, 5gen75 (config
  `AppEcransTrigo`), 56gen12, 56gen51, 56gen53 (prop d'`AppMixte56`, profil de l'union), 56gen18, 56gen38, 56gen47, 56gen49,
  56gen68, 56gen71, 56gen73, 56gen74, 56gen84, 56gen86, 56gen123, 56gen125 (config), 56gen35, 56gen64, 56gen87, 56gen92
  (brancher) ; 56gen57 : le CAS lit `profilLimiteManuel`. Profils des adaptateurs `adaptateurEcrans56` sortis en
  fonctions exportées (`profilEquationsFormules`, `profilInequationsCercle`, `profilLimitesTrigo`, `profilED`,
  `profilComposee`, `profilIrrationnelle`, `profilIrr`) pour l'appli.
- **Laissés** (décision) : 5gen28 pointExterieur, 5gen70 taux moyen 0, 56gen104 trouverC, 56gen105 polynome (son nom
  annonce l'inflexion à tangente horizontale), 56gen15.
- **Mesures** (300 tirages par variante et par chemin, 55 générateurs, 368 variantes ou tirages libres) : 0 cas particulier sur 110 400
  « nouvel exercice », 94 200 de feuille, 94 200 d'évaluation ; case cochée → dernière question particulière 176 / 176.
  Rejeu de 300 graines × variante contre `main` : 1 359 instances différentes sur 110 400, toutes chez les générateurs à
  contrainte (56gen18 equation / inequation ≈ 68 %, 56gen51 irr 242 / 300, 56gen14 constantes 90 / 300, 56gen106 deuxFois
  58 / 300, 5gen12 / 56gen32 segment 50 / 300, 5gen14 / 56gen1 SommeSn-B / -C 4 à 8 / 300, 5gen27 / 56gen85 5 / 300).
  Plans enregistrés (feuille, évaluation 2 séries, avec et sans case cochée) rendus avant / après hors générateurs à
  contrainte : 14 / 14 documents identiques. Surcoût : 1,17 essai en moyenne ; pire 5gen3 / 56gen54 fractionSousRacine
  11 ms en moyenne (122 ms au pire, générateur lent). Variété (énoncés distincts sur 300, chemin en ligne) : baisse surtout
  là où le cas était fréquent (56gen123 homogène 61 → 32, 5gen31 polynomiale-simple 192 → 121, 5gen51 grand 39 → 27).
  Playwright (build de test) : 5gen10, 5gen29, 56gen18, 56gen51 — 10 premiers exercices + 10 « Générer » d'une variante
  sans cas particulier, un `?code=` de cas particulier rouvert à l'identique sans filtre, 0 erreur console (32
  vérifications).

### Finitions (11/12/2026)

Points restés ouverts après les étapes 4e, 5e, 6e (outils `scratchpad/bidons-finitions/t/`).
- **gen13 niveau 2, cube et racine cubique — forme 4 élargie** (décision « Élargir la forme ») : `construireP3(forme, p, q,
  uLibre, m)`, forme 4 = (x² + m)(p³x + 3p²q) avec u = mp³ − 3pq², v = 3mp²q − q³ ; m ∈ {1, …, 12} (`M_FORME4_MAX`), tiré
  SEULEMENT pour la forme 4 (les formes 2 et 3 ne consomment rien de plus). `FactorisationP3` « sansX » porte `m`. Bornes
  propres à la forme 4 dans `resultatP3Lisible` : pente ≤ 20, constante ≤ 64, les quatre coefficients de Ax³ + Bx² + mAx +
  mB ≤ 96 (formes 2 / 3 inchangées). Même méthode (groupement deux à deux, x² + m jamais nul, au programme de 4e). Suivent
  m : corrigé « comme au tableau » (x²(Ax + B) + m(Ax + B), (x² + m)(Ax + B), « x² + m est toujours strictement
  positif »), méthode et factorisation du corrigé papier, aide de l'écran « zéros » (« un facteur x² + m, avec m > 0 ») ;
  réponse brève, barème et vérification (racine du facteur linéaire) ne dépendent pas de m. Énoncés distincts sur 300
  (tirage neuf, par défaut) : cube 12 → 115, racine cubique 12 → 122 ; 0 instance avec 0 pour zéro ; essais 4,4 en
  moyenne. `?code=` changés contre `main` (300 graines) : cube 169, racine cubique 169, tirage libre 34 (liste :
  `scratchpad/bidons-finitions/codes-changes.txt`).
- **5gen51 / 56gen33 `angle-sur-un-axe`** : seulement θ₀ = 0 ou π (cos, sin, tan se LISENT) ; θ₀ = π/2, 3π/2 restent tirés
  (« tan θ n'existe pas » est un verdict, comme gen122). Libellé : « … premier quadrant : aucun signe à chercher ; ou angle
  réduit 0 ou π : valeurs lues sur l'axe ». Par défaut « tan θ n'existe pas » ≈ 17–19 % (0 avant). Aucun code changé.
- **5gen54** (roue, extrêmes) : `depart-centre` comme sa copie 56gen38 (sin φ = 0, 8–11 % des tirages) + libellé ;
  appli branchée (`casParticulier` de la config `AppEcransTrigo`). Aucun code changé.
- **6gen9 C-regroupement** : base^(2x+k) + n·(base²)^x = D, k ∈ {1, 2}, n ∈ {1, 2, 3} (champs `decalage`,
  `coefficientCarre` ; absents = 1), A = base^k + n, tirage refait tant que D > 400 ; cible t = 1 gardée (cas
  particulier `solution-nulle` de la case). Énoncé, aides de l'écran 1 et corrigé suivent k et n ; vérification (A·t² + C)
  inchangée. 5 → 22 énoncés distincts sur 300. Tous les codes de la variante changent, tirage libre 25 / 300.
  **Doublons de la feuille** : pas de défaut du chemin « feuille » — `graineInedite` évite bien les doublons tant qu'il
  reste des énoncés (100 feuilles de 4 ou 5 lignes avant : 0 doublon ; de 6 lignes : 100 / 100, il n'y avait que 5
  énoncés) ; énoncés épuisés, il reprend un énoncé déjà tiré plutôt qu'un cas particulier (voulu). Après : 0 doublon sur
  100 feuilles de 6, 10, 15 et 20 lignes.
- **6gen2 « arcTrig n'existe pas »** : `construireArcTrigForce` abandonnait après 200 retirages (« n'existe pas » ≈ 1 fois
  sur 12,5) — une seule graine sur les 16 777 215 : 12822630 (code `REM6C3`, erreur au rejeu et au tirage). Budget porté à
  2 000 (`TENTATIVES_FORCE_MAX`) : toutes les autres graines redonnent la même instance (2,1 millions d'instances
  comparées, toutes les variantes), seule celle-là aboutit désormais.
- **gen25 « triangle avec paramètre »** : `solution-nulle` (x = 0, ≈ 9 %), libellé « … ; ou 0 est la solution ». Aucun code
  changé ; sommets résolubles toujours équilibrés.
- **Mesures** : test complet relancé sur les 467 générateurs à profil (300 tirages par variante et par chemin) → 0 cas
  particulier sur 882 000 « nouvel exercice », 743 700 de feuille, 743 700 d'évaluation (seules exceptions voulues : gen69
  glaçon / gaz, entièrement particulières) ; case cochée → dernière question particulière 596 / 596 (les autres questions
  ne portent que des paramètres `variete` ou gen69). Rejeu de 300 graines × variante contre `main` des 7 générateurs
  touchés : seuls gen13 (cube / racine cubique niveau 2, libre) et 6gen9 (C-regroupement, libre) changent. Playwright
  (build de test) : gen13 cube niveau 2, 20 « Générer » sans cas particulier (18 fonctions différentes, nombres ≤ 64) ;
  5gen51, 30 « Générer » sans cas particulier, « tan θ n'existe pas » tiré 5 fois, jamais θ₀ = 0 ou π ; 5gen54 premier
  exercice filtré ; feuille 6gen9 C-regroupement de 10 lignes toutes différentes ; 0 erreur console.

## Graphiques de transformation sur papier (gen8, gen10 — décision de l'utilisateur)

L'écran marque le point caractéristique et le « point croix » et donne leurs coordonnées ; sur
papier, l'énoncé n'a que la COURBE (aucun point marqué, aucune coordonnée dans le texte). Le
cadrage (`export/cadrageLisible.ts`) choisit le pas du quadrillage (1/dénominateur des écarts au
point caractéristique) et le zoom pour que le point caractéristique ET le point croix tombent sur
des intersections ; graduations écrites aux seules valeurs entières (lignes entières plus marquées,
`GrilleSvg` de `svgGraph.ts`). Le corrigé garde les points étiquetés et raisonne avec le point croix.
Même exigence pour gen12 (lecture des caractéristiques, valeurs toutes entières) : fenêtre aux
bornes entières, quadrillage d'une unité, graduations tous les 1/2/5 sur des lignes marquées,
carreaux de 11 à 18 px (`cadreCaracteristiques`) — le pas automatique de 5 ou 10 laissait les
valeurs entre deux lignes. Tout graphique papier à LIRE doit vérifier que les valeurs demandées
tombent sur les lignes de sa grille. Valeurs irrationnelles (gen122, cercle trigonométrique) : un quadrillage NON
régulier dont les lignes passent par les valeurs remarquables elles-mêmes.
Boîtes à moustaches imprimées (gen36 énoncé / aménagée / corrigé, gen35 synthèse, `boiteMoustaches/figure.ts`, 20/12/2026) :
pas de grille = PGCD des écarts entre les cinq nombres de chaque série (toutes les valeurs sur une ligne ; > 30 lignes ou axe
vierge : ancien pas adaptatif), nombres de l'axe en 10 px Archivo dans une bande réservée SOUS la grille (avant : 8 px écrits sous
le cadre, coupés), « − », virgule, espace fine des milliers dès 10 000, un nombre sur 1, 2, 5, 10… lignes (le plus petit saut sans
contact ; lignes numérotées plus épaisses). Mesuré : 600 tirages lecture / comparaison, 0 valeur hors ligne, 0 nombre coupé ni
chevauché, 7 à 21 lignes. `?code=` inchangés.

## Registre et code d'exercice

- Dans `lib/evaluationAdapterRegistry.ts`, envelopper chaque adaptateur du chapitre :
  `versionPapier(adaptateur…)` (`export/consignePapier.ts`) — réécrit les tournures d'écran :
  « CORRECTE de l'étape précédente » → « obtenue à l'étape précédente », « choisis le verdict »,
  « sélectionne le graphique », syntaxe de saisie (« sqrt(…) », « 3,2e-4 », rappel ln(…)/ln(…)).
  Ajouter une règle à `REECRITURES` si un nouveau chapitre a sa propre tournure d'écran.
- **QR code / `?code=`** : chaque appli du chapitre lit `lireCodeDepuisUrl()` et tire sa première
  instance via `genererAvecCode(code, CATALOGUE, genererLibre, genererVariante)` avec les MÊMES
  fonctions que l'adaptateur (`codeExercice.ts`, graine mulberry32 + indice de variante) — sinon le
  QR code de la feuille rouvre un autre exercice. Modèle : `6e-6h/App6gen14.tsx` (l. 52–74).

## Vrai/faux et démonstrations

- **Tous les vrai/faux d'une série forment UNE seule question** (décision de l'utilisateur), même
  s'ils viennent de sections ou de chapitres différents : « Question n — Vrai ou faux ? Justifie
  chaque réponse. a) … b) … », lettres continues, chaque affirmation garde les points de sa ligne
  (`evaluationLocal.ts::itemVraiFauxRegroupe`, placée au rang du premier vrai/faux). Notion et
  section du cours gardées si toutes les affirmations viennent de la même section, sinon « Vrai ou
  faux ». Vaut pour la feuille d'exercices, l'évaluation, l'aménagée, le corrigé, la grille et le Word.
- **Lettre de la série en gras** (« Série **A** ») dans l'en-tête de la copie, du corrigé, de la
  grille, de l'aménagée et de la copie Word.
- Vrai/faux générés localement depuis la banque du quiz du chapitre (`lib/banquesVraiFaux.ts`) ;
  jamais de « grand calcul » (voir `.claude/rules/quiz-generators.md`).
- Questions « démonstration » : énoncés soignés `ENONCES_DEMONSTRATION` (`lib/evaluationPayload.ts`)
  appariés **par clé** à leur bloc d'exemple ; ajouter le chapitre à `CHAPITRES_ENONCES_VERIFIES` pour
  que `scripts/verifier-enonces-evaluation.mjs` fasse échouer le build en cas de dérive.

## Regroupement a), b), c) (décision de l'utilisateur, aperçus validés)

« Pour des économies de place et une certaine cohérence, regroupe dans les feuilles (d'exercices, de
remédiation, d'évaluation et d'examen) tous les exercices au sein d'un même générateur qui ont la même
consigne générale, comme pour les vrai ou faux. » Exemples validés : « Exercice 1 — Résous chaque
équation par la méthode la plus rapide. a) x² + √7x = 0 b) x² − 40 = 0 c) … » ; « Question 1 — Calcule
et écris chaque résultat sous la forme a + bi. a) … 1 pt b) … 1 pt » ; « Détermine le domaine de
définition de chaque fonction, en justifiant. a) f(x) = … » (la consigne passe AVANT les données) ;
« Détermine le centre et le rayon de chaque cercle. Donne les rayons en valeur exacte. a) cercle
d'équation … ».

**Décisions** :
- Feuille d'exercices : NIVEAU (cadre numéro) et QR code « Refaire en ligne » PAR LIGNE — chaque ligne
  rouvre SON exercice (`?code=` de l'instance, inchangé), QR 56 px (52 px en deux colonnes), code écrit
  dessous ; en tête d'exercice, la plage « niv. 2–4 · facile à difficile » ; petite légende « QR code
  de chaque ligne : refaire en ligne, avec les aides ».
- Précision propre à certaines variantes (« Donne le rayon en valeur exacte », « Arrondis au centième
  les valeurs qui ne sont pas exactes ») : UNE consigne commune, la précision dite une fois (union des
  précisions des lignes, ordre de première apparition), au pluriel si l'entrée en donne un.
- Version aménagée : même énoncé que la version normale ; le groupe sur une page, lignes bien
  espacées, coupé entre deux lignes seulement s'il ne tient pas.
- Générateurs à un graphique par exercice : AUSSI regroupés (lot 2, validé sur aperçu), « graphiques
  côte à côte » : consigne une fois, puis a) [graphique] b) [graphique]…, DEUX graphiques par rangée
  quand ils sont assez petits, sinon un par rangée (section « Rendu des groupes à graphique » plus bas).
- **Figure commune (décision de l'utilisateur, 21/11/2026 : « la figure est exactement la même,
  pourquoi tu la reprends 4 fois ? »)** : quand TOUTES les lignes d'un groupe ont la même figure
  (comparée sans ses identifiants internes, `evaluationLocal.ts::empreinteFigure`), elle est imprimée
  UNE fois sous la consigne (`section.enteteHtml` du groupe, `.figure-commune` ; Word : déjà rendu
  par `enonceQuestionDocx`), et les lignes deviennent de simples lignes de texte (points, niveau, QR
  par ligne inchangés). L'entrée peut fournir `figureCommune: { consigne, ligne }` pour décrire la
  figure une seule fois — gen27 : « On considère la figure ci-dessous (un hexagone régulier et son
  centre). Réduis chaque expression en un seul vecteur, désigné par deux points de la figure. » puis
  a) l'expression seule. Figures différentes (hexagone + étoile…) : rendu « graphiques côte à côte »
  inchangé. Corrigé : identifiants SVG des figures annotées toujours rendus uniques par ligne.

**Règles** :
- On regroupe les instances d'un MÊME générateur, de la même ligne de sélection
  (`ElementPlan.ligne` = indice de l'item ; toutes ses variantes et copies « id~2 » comprises), du
  même processus, de la même série. Clé = consigne commune normalisée (texte + formules, sans les
  précisions fusionnables) : deux consignes → deux groupes ; une seule instance → exercice ordinaire,
  rendu inchangé. Le groupe prend le rang de sa première instance (comme le vrai/faux) — en série B,
  mélangée par processus, les mêmes lignes forment les mêmes groupes (ordre des lignes variable).
- Jamais pour un énoncé papier à vraies questions a) b) c) (plus d'une question papier : il resterait
  des sous-sous-questions), ni pour le vrai/faux (déjà regroupé) ou les questions ouvertes. Un énoncé
  à figure (`enteteHtml`) n'est regroupé que si son entrée le déclare (`figure: true`, lot 2).
- PUREMENT une mise en forme après tirage : le plan garde un élément par instance (graine, variante,
  points, `?code=`) ; anti-doublon, tirage équilibré, cas particuliers, groupes à verdict inchangés.
  Un ancien plan à élément multi-instances (ancien `regroupable`) est remis à plat (`elementsAPlat`).
- Numérotation APRÈS regroupement, partout : `evaluationLocal.ts::questionsDeSerie` est la SEULE
  règle — documents (`itemsDepuisSerie`) et remédiation (`questionsRemediables`, indices sur les
  éléments à plat) l'appellent tous deux ; examen : numérotation continue par parties (même items).
- Points : chaque ligne garde les points de son instance (colonne de droite, `pointsDesLignes`) ;
  total du groupe en tête. Barème du groupe (`baremeDuGroupe`) : critères de chaque ligne, avec leurs
  ÉTAPES, rattachés à la lettre de la ligne et ramenés à ses points (grille « a) Étape 1 … ») ; ligne
  sans barème → un critère « Réponse correcte et justifiée » ; erreurs fréquentes sans doublon ;
  réponses acceptées communes dites une fois, sinon précédées de leurs lettres ; réponse finale
  « a) … · b) … ». Examen à total fixé : mise à l'échelle LIGNE par ligne (0,5 pt au moins chacune ;
  le panneau compte donc chaque instance pour le contrôle « trop peu de points »). Durée = somme ;
  niveau = plage des lignes.
- Corrigé : une sous-partie par ligne (« a) » et ses données rappelées), puis le corrigé « comme au
  tableau » de l'instance avec SES étapes (« Étape 1 — … »). Chaque ligne est un item complet
  (`LigneGroupe.item`, passé par `appliquerEnoncePapier`) : `sousQuestion` / `etape` / `etapesCorrige`
  / renvois « sur l'étape 2 » / niveau et durée de l'instance restent ceux de l'instance — la lettre de
  ligne est un niveau AU-DESSUS (l'ancien chemin `regroupable`, qui écrasait la lettre d'étape, a
  disparu).
- « Je vérifie » : une carte par ligne (« Exercice 3 a) ») ; « Je fais le point » inchangé (colonne « À relire » :
  « Point n — titre » depuis le 28/11/2026, avant « Section n — titre »).
- Mise en page : lignes `.ligne-g` insécables (lettre | données | points ou niveau + QR), consigne
  `break-after: avoid` (jamais seule en bas de page) ; deux colonnes : le groupe est un bloc (`display:
  block`, pas un inline-block) qui ne se coupe qu'entre deux lignes. CSS `STYLE_GROUPES` ajoutée
  SEULEMENT aux documents qui contiennent un groupe : un document sans groupe reste identique, octet
  pour octet.
- Word : consigne, puis une ligne par instance avec ses points au taquet droit (première ligne liée à
  la consigne), figure de la ligne ; corrigé par ligne ; codes des lignes dans la grille.
- Remédiation : les exercices d'une question cochée sont repris EN ENTIER, n fois (a, b, c, puis a, b,
  c…), avec la ligne d'origine « r<n° de question> » : ils forment UN groupe dans la feuille de
  remédiation (une question d'un seul exercice reprise n fois devient donc « a) … b) … »).

**Contrat** (`export/genererFeuilleExercices.ts`) : `regroupement?(instance) → RegroupementInstance |
null` = `{ consigne /* forme « chaque », sans les données */, precisions?: { id, fragments, pluriel? }[],
ligne /* les données de l'instance */, figureHtml? }`. Le registre le remplit pour chaque adaptateur
avec `export/regroupementsPapier.ts::avecRegroupement(id, adaptateur)` (même enveloppe que les autres
champs, APRÈS `versionPapier`) : l'énoncé papier réel (`enoncePapier`, sinon `construireEnonce`) est
sérialisé (formules entre « $ », consigne d'une question unique après « \n ») et découpé par les
motifs de la table `REGROUPEMENTS` (groupe nommé `ligne`, `p_<id>` pour une précision ; consigne
écrite en mini-syntaxe, éventuellement construite depuis des groupes). Jamais une seconde source :
un énoncé que le motif ne reconnaît pas → `null`, l'instance reste ordinaire. Générateur à graphique :
entrée `figure: true` (helper `fig(...formes)`) — l'énoncé est sérialisé malgré son `enteteHtml`, qui
devient le `figureHtml` de la ligne, recopié TEL QUEL (mêmes figures que l'exercice seul, valeurs à
lire toujours sur les lignes de la grille) ; la ligne de texte peut être vide (`ligne: () => ""`,
gen10 : la courbe est la seule donnée) ou porter la courte donnée propre (gen12 « valeur en x = 7 »,
6gen5 « f(x) = … », gen117 l'inéquation). Un adaptateur peut
aussi écrire son propre `regroupement` (le registre ne le remplace pas). Les champs `regroupable` et
le chemin regroupé d'avant ont disparu ; les commentaires d'adaptateurs qui en parlent encore
expliquent une décision historique.

**Ajouter un générateur** : une entrée dans `REGROUPEMENTS`, puis relire son énoncé papier sur TOUTES
ses variantes (outil du chantier `verifReg.cjs`, dossier de travail : taux de reconnaissance par
variante, une consigne et une ligne par (variante, consigne), énoncés non reconnus) — juger la
consigne obtenue (forme « chaque », données d'instance toujours dans la ligne : une valeur tirée qui
reste dans la consigne empêche tout regroupement, ex. la norme visée de gen26 « paramètre » ramenée
dans la ligne).

**Activés (85 générateurs, table `REGROUPEMENTS`)** — tous ceux de la liste « consigne commune +
donnée » sauf deux, plus les quatre anciens `regroupable` (gen11, gen18, gen30, 6gen2) et ceux de la
classe « rien de commun » qui en avaient une en fait. 4e : gen1–7, gen11, gen13–18, gen22, gen24–26,
gen30, gen42, gen44–48, gen50, gen52, gen76, gen78, gen113–116, gen126, gen130 (réduire / simplifier,
démontrer ; pas « insérer »). 5e : 5gen1–3, 5gen6 (conversion
seulement), 5gen8, 5gen10, 5gen11, 5gen16, 5gen20, 5gen21, 5gen24 (pas « bonus »), 5gen26–29 (5gen28 :
pas « double tangence »), 5gen46, 5gen55, 5gen60, 5gen62. 6e : 6gen1–4, 6gen6, 6gen7, 6gen9, 6gen10,
6gen13–17, 6gen19, 6gen23–28 (6gen25 : pas « valeur moyenne », 6gen27 : pas D — vraies questions),
6gen34–38, 6gen40 (A et D ; B et C ont de vraies questions), 6gen87, 6gen93 (pas « application »),
6gen98, 6gen145, 6gen149 (pas « en zéro »), 6gen157, 6gen107 ; 6e ch. 9, lot E : 6gen54 (A–F), 6gen55, 6gen56, 6gen129. Mesuré (`verifReg.cjs`, 6 graines par variante) :
toutes les variantes visées reconnues ; seules les variantes à vraies questions ou à énoncé propre
restent `null`. Une valeur propre à l'instance va dans la LIGNE quand c'est possible (5gen11
« dans [0 ; 16[ », 5gen26 « f′(4) », gen26 « norme visée ») ; sinon seules les instances de même
consigne se regroupent (6gen37 « z⁴ », 6gen157 fin de consigne propre à la variante).

**Écartés et raisons** : gen54 (la question « Quel est le lieu des points qui sont à la fois … et … ? »
est formulée AUTOUR des deux lieux décrits en mots : la couper changerait la question) ; 5gen18
(contexte narratif long et propre à chaque instance — deux grandeurs, deux croissances, le n-ième
mois). Classe « rien de commun », non activés : gen31, gen33, gen34 (série de données ou tableau propre
à chaque instance : données nombreuses), gen37, 5gen14, 5gen15, 5gen45, 5gen47, 5gen54, 5gen34, 6gen22,
6gen32, 6gen76, 6gen86, 6gen90, 6gen155 (contexte propre à l'instance ou consigne qui embarque les
données), 5gen7 (contexte r, n et consigne de la variante), 6gen39, 6gen42 (énoncés longs, consigne
dépendante de l'instance), gen20 et gen21 (chaque variante a sa propre tournure « A a pour image A′… »,
« M est le milieu… » : possible, mais à reformuler à la main), 5gen52 (la réponse est un tracé — activé au
lot 2).

**Lot 2 — générateurs à graphique** (une figure par ligne, `figure: true`). Activés (38) — consigne
identique d'une instance à l'autre, donnée propre = la figure (+ au plus une courte ligne) : 4e gen8,
gen10, gen12 (« valeur en x = … » dans la ligne), gen23, gen27, gen43, gen49, gen51, gen53, gen71
(« caractéristiques » : liste HTML ; « courbe » : conditions + 4 courbes ; « déduction » a 3 vraies
questions → seule), gen72 (domaine, image et liste des transformations en HTML), gen82 (figures ET
composantes), gen83, gen117 (inéquation dans la ligne ; consigne avec / sans droite), gen122,
gen123, gen124 (tableau SVG), gen125 (lignes texte et ligne « parabole tracée » mêlées, même consigne),
gen128 ; 5e 5gen4, 5gen9, 5gen12 (une consigne par type), 5gen22, 5gen30, 5gen51, 5gen52 (sans figure :
la réponse est un tracé — écarté au lot 1, décidé ici), 5gen53, 5gen63 ; 6e 6gen5, 6gen8 (deux
consignes), 6gen11, 6gen18, 6gen20, 6gen21, 6gen77 (« calcul » et « aire/intégrale » ; « propriétés »
a deux données dans la consigne → seule), 6gen85, 6gen148 (abscisses des nœuds dans la ligne),
6gen158 (forme arcsin/arccos/arctan dans la ligne). Mesuré (`verifReg.cjs`, 6 graines par variante) :
toutes les variantes visées reconnues, une consigne par (générateur, forme).
**Écartés, avec raison** : gen69, gen70 (contexte propre à l'instance ET 2–4 vraies questions) ;
gen28, gen84, gen108, gen110, gen111, gen74, gen19, gen129, 5gen59, 6gen95, 6gen154, 6gen159, 6gen147 (vraies
questions) ; triangles et scènes géométriques gen58, gen73, gen75, gen77, gen79–81 (figure ET données
nombreuses propres à l'instance) ; solides et espace gen39–41, gen100–107 ; statistique avec contexte
gen32, gen36, gen38, gen109 ; détectives d'erreurs (copie d'élève longue propre à l'instance) gen91,
gen112, gen121, gen127, 5gen49, 5gen50, 5gen58, 6gen84, 6gen88, 6gen99, 6gen144, 6gen152 ; problèmes
en contexte gen29, gen55, gen57, gen86–90, gen119, 5gen5, 5gen32, 5gen48, 5gen56, 5gen57, 6gen30,
6gen74, 6gen80–83, 6gen89, 6gen96, 6gen97, 6gen150, 6gen156 ; gen85 (définitions des points propres à
l'instance) ; 5gen25 (un exercice = un jeu de 6 à 10 graphiques, déjà une demi-page) ; 6gen78, 6gen79
(consigne longue qui embarque les données : intervalle, valeurs demandées, fonctions).

**Rendu des groupes à graphique** (`assemblerEvaluationHtml.ts::corpsGroupeFiguresHtml`, CSS
`STYLE_GROUPES_FIGURES` ajoutée SEULEMENT à un document qui contient un groupe à graphique — documents
du lot 1 et sans groupe inchangés) : consigne, puis une CELLULE par ligne (`.cell-fig`) — en tête la
lettre, la courte donnée éventuelle et, à droite, les points (copie, aménagée, examen, corrigé) ou le
niveau (feuille) ; dessous la figure et, dans la feuille, le QR code de la ligne (`?code=` de
l'instance) à droite de la figure.
- **Coupes** : rangées `.rang-fig` insécables (aucune figure coupée entre deux pages) ; DÉBUT
  insécable `.debut-groupe` = titre (« Exercice 3 », « Question 3 » et ses points, bandeau de processus
  en deux colonnes ; inséré par `avecTete`, simple concaténation pour tout autre item) + consigne +
  première rangée. Le groupe (feuille, copie, examen) se coupe ENTRE deux rangées quand il ne tient
  pas — insécable, deux grands graphiques de gen12 laissaient la page précédente vide ; et
  l'équilibrage des colonnes ignorait `break-after` (« Exercice 7 » seul en bas de colonne). Aménagée :
  le groupe commence sa page (`.q-am`), même règle au-delà. En deux colonnes, un début plus haut que
  ce qui reste de la colonne (sous une question pleine largeur) passe, consigne entière, à la colonne
  voisine de la même page ; jamais au milieu d'une figure.
- **Deux par rangée** (`rangsDesFigures`, partagé avec le Word) quand chaque ligne a au plus une
  figure et que la plus large (même mesure que `largeurFigureMax` ; une figure à `width="100%"` est
  mesurée à sa `viewBox`, `mesureFiguresLigne`) ne dépasse pas 316 px (copie, corrigé, aménagée :
  cellule de 318–332 px sur 680) ou 266 px dans la feuille (le QR code prend 66 px) ; une ligne dont la
  « figure » n'est qu'un bloc de texte (gen71, gen72) ou qui porte plusieurs graphiques (6gen5,
  5gen53…) → un par rangée ; une dernière ligne seule garde une demi-largeur. La figure se réduit au
  besoin à sa cellule (réduction uniforme). Le choix se fait par groupe : la série B d'un même plan
  peut tirer un graphique plus large (gen10 « inverse », 320 px) et passer à un par rangée.
- **Deux colonnes** : une cellule par rangée dans la colonne, même à trois figures ou plus
  (`.une-par-ligne` annule le `column-span` de `.figures-multiples`) ; une ligne à plusieurs graphiques
  (6gen5, 5gen53) ou une figure trop large (`classeLargeur`, seuils 380 / 260 inchangés) fait passer
  tout le groupe en pleine largeur, comme avant.
- **Corrigé** : la figure annotée reste dans le corrigé de SA ligne (sous-partie « a) »).
- **Identifiants SVG** : la figure et le corrigé de chaque ligne ont leurs `id` / `url(#…)` /
  `href="#…"` suffixés (`identifiantsUniques`, suffixe = `?code=` de l'instance + lettre, « e »
  énoncé, « c » corrigé) — 6gen148, 6gen158, 6gen85 (identifiant dérivé du contenu), 5gen30, gen51,
  6gen77 (compteur) ne peuvent jamais se marcher dessus (mesuré : aucun doublon même sans suffixe ;
  le suffixe le garantit).
- **Word** : mêmes rangées (seuil de la copie) — deux cellules d'un tableau sans bordure dont la
  rangée ne se coupe pas, sinon la ligne liée à sa figure (`keepNext`) ; consigne liée à la première
  rangée ; figures rasterisées comme celles de l'énoncé. Limite héritée (comme l'exercice seul) : un
  bloc HTML sans SVG (listes de gen71 « caractéristiques », gen72) n'est pas repris en Word.

**Vérifié — lot 2** (documents réels, `construirePlan` → `genererDocumentsDepuisPlan`, scénarios
`g4e` / `g5e` / `g6e` de `docs.cjs` : groupes à graphique ET groupes du lot 1, vrai/faux) : feuille
(avec et sans deux colonnes, aménagée), évaluation 2 séries + aménagée + corrigé + grille + Word
(copie, corrigé, grille), examen par chapitre (total fixé à 20) et par processus (deux colonnes),
remédiation depuis une évaluation et depuis un examen : numérotation et points identiques copie =
corrigé = aménagée = grille, `questionsRemediables` = copie A, somme des lignes = points du groupe, une
carte « Je vérifie » par ligne, QR par ligne tous distincts et parmi les codes du plan, aucun
identifiant en double ni `url(#…)` sans cible dans chaque document, 0 débordement à 680, 820 et
1 280 px (un tracé rogné par son SVG — `clip-path`, `overflow: hidden` — ne compte plus : seul le SVG
compte), 0 `.katex-error`, PDF A4 relus (planches de pages) : aucune figure coupée, aucune consigne
seule en bas de page, deux figures par rangée quand elles tiennent. Non-régression (code d'avant
`ed74c46` / d'après, même plan) : plans sans groupe, générateurs à graphique compris (évaluation,
feuille, examen à total fixé) et plans du lot 1 (4e ch. 2, 5e, 4e mixte en examen deux colonnes,
anciens `regroupable`) : 72 / 72 documents identiques (HTML et Word) ; seul le plan 6e diffère, par le
corrigé de 6gen2 corrigé à dessein. **Piège d'outil** : le serveur Vite de contrôle doit servir les
polices KaTeX (`server.fs.strict: false` quand `node_modules` est un lien hors de la racine) — sinon
`obtenirCssKatexAutonome` inline une page « 403 » à la place des polices et `\mathbb{R}` s'affiche
« R » dans les aperçus (cause du « 1 ∈ R » signalé sur 6gen2 : le code écrivait déjà `\mathbb{R}`) ;
en revanche, pour comparer des Word octet par octet, le chargement des polices rend la taille des
formules rasterisées variable d'un chargement à l'autre : comparer les Word avec les polices bloquées
(comportement par défaut). Outils ajoutés (dossier de travail, à recopier) : `figs.cjs` (énoncés papier
d'un générateur à figure : texte, largeurs et identifiants SVG), `capgroupe.cjs` (capture d'un groupe),
`mont.sh` (planche des pages d'un PDF).

**Vérifié — lot 1** (documents réels, `construirePlan` → `genererDocumentsDepuisPlan`, 13 plans 4e/5e/6e) :
feuille (avec et sans deux colonnes, aménagée), évaluation 2 séries + aménagée + corrigé + grille +
Word (copie, corrigé, grille), examen par chapitre (total fixé à 20 par partie) et par processus (deux
colonnes), remédiation depuis une évaluation et depuis un examen qui contiennent des groupes :
numérotation et points identiques copie = corrigé = aménagée = grille, `questionsRemediables` = copie
A (numéros et nombre de lignes), somme des lignes = points du groupe, une carte « Je vérifie » par
ligne, un QR code par ligne, tous distincts et tous parmi les codes du plan (`?code=` de l'instance) ;
0 débordement à 680 (impression), 820 et 1 280 px, 0 `.katex-error` ; PDF A4 relus (`pdftotext
-layout`, captures) : aucune ligne coupée, aucune consigne de groupe seule en bas de page.
Non-régression : un plan sans groupe (une instance par générateur, dont gen30, ancien `regroupable`)
rendu par le code d'avant et d'après : 24 / 24 documents identiques octet pour octet (évaluation,
feuille, examen à total fixé ; HTML après neutralisation du CSS KaTeX inliné, Word comparé XML par
XML). Outils du chantier (dossier de travail, à recopier) : `verifReg.cjs`, `docs.cjs`,
`controle.cjs`, `nonreg.cjs`.

## Textes : écran vs papier

- Aides et rappels : **aucune formule écrite au clavier** (« Q0·r^t », « ln(x^x) », « e^(−rt) »,
  « log_base(A·B) », « e^{…} », « (a+b)/2 ») — le texte est une phrase qui se termine par « : », la
  formule va dans la partie LaTeX (`AideAvecLatex.latex`, ou fragment `latex(...)`).
- **Retours de saisie des générateurs (lot B, 4e ch. 2 ; modèle pour les autres chapitres)** :
  `4e/components/RetourSaisie.tsx` — `useTentativeLisible` (une saisie ILLISIBLE n'est jamais
  transmise au moteur : aucune tentative consommée, message « … ne compte pas comme une tentative »),
  `MessageRetour` (message ciblé sur l'erreur du cours trahie par la dernière réponse fausse, puis
  « Incorrect — tentative n/3 » ; contenu dans UN `<span>` : `.alert-error` est un conteneur flex,
  chaque fragment KaTeX y devenait une colonne), `AidesNiveaux` (deux niveaux : propriété du cours,
  puis application à l'instance ; la première ouverture lève le drapeau d'aide du moteur). Textes
  dans `4e/ui/aidesSecondDegre.ts` (jamais la réponse). Nombres saisis : `ui/lireNombre.ts`
  (virgule, fraction, racine ; `null` = illisible). Choix fermés (méthode, catégorie, signe de a,
  « Pas de CE / Au moins une CE ») : 1 tentative (`TENTATIVES_CHOIX_FERME`), champs : 3.
- **4e ch. 5 (lots B, C, D)** : même modèle étendu aux anciens générateurs (gen14–19, gen58) —
  messages d'illisible PAR NATURE de champ (angle, longueur, valeur, valeur exacte, valeur approchée),
  `AidesNiveaux.figure` (figure d'aide au niveau 2). Valeur exacte (gen16, gen78) :
  `moteur/saisieExacteTrigo.ts` (approchée refusée sans tentative). Verdicts : gen75 famille « angle »
  (une amplitude ≈ 25 %, `casParticulier` null), gen79 inverse (une solution ≈ 20 %) — le nombre de
  solutions RETIRÉ de la `forme` (sinon la série B reproduisait le verdict de A). Cas particuliers
  (décision 1) : « aucune solution » de gen18 et de gen78. Groupes à verdict : gen81 `groupe_erreur`,
  gen73 `groupe_configuration`, gen19 `groupe_loi`, gen17 `groupe_famille_sincos` (avec 90° + α) et
  `groupe_famille_tan`. **Dans un groupe, le niveau et la durée imprimés ne doivent pas trahir le
  verdict** : mesurer par membre (`criteres.ts`) ; constants en gen73 (4, 12 min) et gen81 (4,
  11 min), piège constant en gen19 ; gen17 : seul le cas particulier (déjà visible) descend au
  niveau 2. Même contrôle pour un verdict DANS une variante (`verdictniv.ts`) : gen75 « angle » (nombres
  constant → 4, 9 min) et gen79 inverse (constants : 5, 12 min). Plans réels (`construirePlan`,
  30 × 2 séries) : verdict B ≠ A 30/30 par groupe.
- **5e ch. 2 (lots B, C, D, 5gen6–13)** : `5e-4h/components5e/RetourSaisieTrig.tsx` (hook du 4e,
  illisible par nature de champ `MESSAGES_ILLISIBLE_TRIG`, `AidesTrig` : formule en KaTeX EN LIGNE
  `\displaystyle`, sécable après une relation, `\qquad` ou « ou » — en display elle sortait du bloc à
  390 px) ; textes `ui5e/aidesTrigonometrie.ts`. **Le moteur lit la saisie AVANT tout verdict**
  (« aucune solution », racine à rejeter, φ absent de B1) : sinon une saisie illisible coûtait une
  tentative. Appel trig reconnu par `(?<![a-z])(sin|cos|tan)\s*\(`, jamais `\b` (« 13sin(…) » était
  jugé FAUX, 5gen10 / 5gen13). Toute notation AFFICHÉE (placeholder, réponse attendue) doit être
  lisible : `cos^2(x)`, `cos²(x)` et « = 0 » final (5gen10, `normaliserPuissanceTrig`), « f(t) = »
  recopié, ω, φ et `arcsin` (5gen13 ; le placeholder du système B3 était illisible).
  « — » lu comme « − » dans tout le 5e (`expressionGenerale`). φ ramené
  dans ]−π ; π] (5gen8 ; 5gen13 B2 : minimum −π/2 ; B3 : φ₀ puis « φ = φ₀ − 2π »). Tirage : profils
  `calcul` 5gen7 (exacte) et 5gen12 (calculatrice), `groupe_technique` 5gen10 (technique B ≠ A
  30/30 plans), cas particuliers 5gen10 directe/produit et 5gen13 (aucune solution, inéquation
  toujours vraie/fausse), `forme` 5gen11 (mode) et 5gen13 (type de 2ᵉ partie). Niveau et durée
  diffèrent d'une technique à l'autre du groupe (directe 10,6 min, produit 15,2) : sans effet, la
  copie d'évaluation n'imprime ni l'un ni l'autre.
- **6e ch. 7, lot H (6gen100–6gen104, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; `bonneOption` = choix jugés ✗ / ✓, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `aReprendre` pour
  une expression encore écrite avec « ! » / C / A, `nombrePuces` fixe en 6gen100). Lecture commune
  `moteur6e/lectureCombinatoireLotH.ts` (évaluateur EXACT en rationnels BigInt : milliers « 34 650 », « × · * : ÷ »,
  « − », « 5! », Cₙᵏ / Aₙᵏ / Γ en « C(10;3) », « C_10^3 », « C₁₀³ », touches « 10C3 » / « 10P3 », exposants ¹²³⁴…,
  préfixe « N = », unité de comptage finale ; « 12 34 » et « 3,5 » illisibles ; listes « 8 ; −7 » / « n = 8 ou n = −7 » ;
  polynômes en n comparés en 7 points) — la réponse peut être donnée sous forme de CALCUL (jamais de grand nombre à
  recopier). Écritures `ui6e/nombresCombinatoireLotH.ts` (`mil` « 34\,650 », `CL`, `AL`, `GL`, multinomiale) ; mots
  réels partagés `core6e/motsLotH.ts` (dont MISSISSIPPI, décision du 18/11). Aucune notation clavier dans un texte
  visible (pas de « C(n ; k) » ni de « ^ » dans les consignes, messages ou boutons : seul le raccourci « ! »). Détail :
  section « 6e ch. 7, lot H — 6gen100–6gen104 » plus bas.
- **6e ch. 6, lot G — 6gen160–6gen161 (nouveaux, notés, corrigé « comme au tableau »)** : socle d'écrans du
  5e (`AppEcransTrigo`, sans modification : `bonneOption` → choix jugés ✗ / ✓, `piegeChoixRevele`,
  `aidesChoixDeuxNiveaux`) ; lecture commune `moteur6e/lectureProbaLotG.ts` (fraction, décimal, « % », préfixe
  « P(…) = », « − », exact à 1e-9 ; décimal ou % proche mais faux = « approchée », message SANS tentative ;
  illisible sans tentative). **6gen160** « Indépendants ou incompatibles ? » (§ 3, Appliquer ; le cours le
  traite déjà : § 1 et rappel + exemple résolu du § 3 — aucun bloc ajouté) : variantes `venn` (SVG pur des
  effectifs), `tableau` (SVG pur, marges comprises), `valeurs` (P(A), P(B), P(A ∩ B) ou P(A ∪ B), décimaux ou
  fractions ; `forme` = `valeurs|inter` / `valeurs|union`), `contexte` (dé à n faces, urne numérotée, 52 ou 32
  cartes ; `core6e/evenements160.ts`) ; écrans P(A) et P(B), P(A ∩ B), P(A) × P(B), verdict à trois issues
  (choix fermé) — valeurs « inter » : produit puis verdict, « union » : P(A ∩ B) d'abord. Verdict tiré au
  tiers AVANT les nombres (`effectifsPour`), recalculé depuis les nombres partout ; « ni l'un ni l'autre » à
  ±3 unités du produit (ou inclusion B ⊂ A une fois sur cinq) ; P(A), P(B) jamais nulles. Messages ciblés :
  région « A seulement » (Venn, seulement si A ∩ B ≠ ∅ et si la valeur diffère de la bonne réponse du champ),
  case intérieure prise pour un total, conditionnelle au lieu de P(A ∩ B), indépendance supposée, signe de la
  formule d'addition, somme au lieu du produit, et « incompatibles ⇒ indépendants » sur le verdict. Énoncé
  papier = données (+ figure SVG, rasterisée en Word) + « … indépendants, incompatibles, ou ni l'un ni
  l'autre ? Justifie par un calcul. » ; regroupement : variante `valeurs` seulement (entrée `6gen160` de
  `REGROUPEMENTS`, ligne « P(A) = …, P(B) = … et P(A ∪ B) = … » ; 60 / 60 reconnus), les autres ont un
  contexte propre. Lectures : tableau a, b ; Venn b. Critères fixes (méthode 1, piège 1, `sansCharge`) :
  Venn 4 · 9 min, tableau 3 · 8, valeurs inter 3 · 6 / union 4 · 8, contexte 4 · 10 — constants dans chaque
  verdict. **6gen161** « Quel jeu choisir ? » (§ 4, Transférer, SANS espérance) : catalogue déterministe de
  284 jeux (`core6e/quelJeuChoisir.ts` : sommes, doubles, écarts, produit pair, « au moins un 6 » à deux dés ou
  répété 2–4 fois, 2–4 pièces exactement / au moins k pile, urnes rouges / vertes avec ou sans remise —
  deux rouges, même couleur, au moins une rouge, couleurs différentes —, roues à n secteurs tournées deux
  fois) ; variantes `des` (dés et pièces), `urnes`, `melange` (familles différentes) ; verdict A / B / égal tiré
  au tiers AVANT les jeux ; paires précalculées une fois (≈ 0,1 s) : égales construites exprès, différentes à
  au plus 0,12 d'écart ; deux jeux de même structure jamais face à face (roue 2/4 et 3/6, urnes avec remise
  de même proportion, sommes s / 14 − s, pièces k / n − k, rouges ↔ vertes pour les événements symétriques) ;
  groupe tiré avec un poids √taille (roue + urne écrasait tout). Écrans P(G_A), P(G_B), choix ; corrigé :
  dénombrement des 36 couples, chemins P/F de l'arbre, produit le long d'un chemin, événement contraire,
  comparaison au même dénominateur (produits en croix au-delà de 2 000), vérification décimale. Méthode 2,
  piège 0, `sansCharge` : 4 · 10 min partout. Aucun `calcul` (démarche évaluée, tiré « interdite » ET
  « autorisée »), aucun cas particulier, aucun groupe à verdict. Mesuré : moteurs 8 000 (6gen160) et 4 500
  (6gen161) tirages, réponses recalculées indépendamment (effectifs, énumération exhaustive des issues),
  écritures exactes variées, approchée, illisible, pièges, 0 anomalie, verdicts ≈ 33 % chacun ; collecteur
  (outils de `6gen156-159/corrige` recopiés) 1 500 tirages, ≈ 6 600 égalités, 0 fausse ; plans réels 30 × 2
  séries (interdite / autorisée) : structure B = A 30 / 30, verdict B ≠ A 15–21 / 30 (≈ 2/3 attendu), niveau
  et durée constants par verdict, `?code=` 420 / 420 ; iPhone 13 (bonnes réponses et erreurs) scrollWidth 390,
  0 erreur console ; documents réels (2 plans, 2 séries + aménagée + corrigé + grille + feuille + Word copie /
  corrigé / grille) 0 débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.
- **6e ch. 2 (lots B, C, E, 6gen6–12)** : `6e-6h/components6e/RetourSaisieExpo.tsx` (hook du 4e,
  `MESSAGES_ILLISIBLE_EXPO` par nature de champ, `AidesExpo` en KaTeX en ligne), lecture
  `moteur6e/lectureSaisieExpo.ts`, messages ciblés `ui6e/retoursExponentielles.ts` ; choix fermés à
  1 tentative (`PHASES_CHOIX_FERME`, `tentativesMaxCourant`), un choix qui ouvre un champ garde 3.
  Écran « existence » (impossible / vraie pour tout x / à résoudre) en tête de 6gen9 A–C et 6gen10
  A, C-k, D, E ; écrans « forme » de 6gen6 B et C (cinq options KaTeX partout). 6gen6 G retirée en
  gardant l'entrée `retiree: true` (`CatalogueVarianteEntree.retiree`, filtrée du panneau et du
  sélecteur) : les indices des autres variantes et les `?code=` imprimés restent valables, un code G
  rouvre un tirage libre. 6gen12 G : objectif « rester » / « atteindre » du contexte, `verdictOui`
  équilibré 50/50. Profils `generateurs6e/profilsEvaluationExponentielles.ts` : `forme` = famille
  + sous-type structurel (jamais la forme indéterminée, le signe ni l'issue) ; cas particuliers
  `aucune-solution` (6gen9 D, B contradictoire, A3 Δ < 0, C sans t > 0) et `inequation-triviale`
  (6gen10 B, C-f, C-k — variantes entières tirées par le palier de repli quand le professeur les
  choisit) ; `calcul` + `calculatriceIndispensable` en 6gen12 seulement (A doublement exact) ;
  `groupe_triviale` (6gen10 B, C-f : B ≠ A 30 / 30 plans ; C-k laissé à part, il donnait le même ℝ
  que C-f une fois sur trois). Niveau constant dans un verdict : 6gen10 B et C-f (2, 4 min), 6gen6 B
  (piège constant, 4, 8 min). Mesures, outils et captures : rapport du lot (dossier de travail).
- **6e ch. 1 (lots B, C, E, 6gen1–5)** : `6e-6h/components6e/RetourSaisieCyclo.tsx` (hook du 4e et
  aides du 6e ch. 2 réutilisés, `useRetourCyclo` : blocage AVEC message — illisible par nature de
  champ `MESSAGES_ILLISIBLE_CYCLO`, valeur approchée, fonction trig/arc recopiée — sans tentative),
  `EtapeEnsembleCyclo` (domaine, image, CE, condition ; `diagnostiquerEnsembleReelGuide` : correct /
  approchée / crochet / faux, toute écriture équivalente acceptée), `EnsembleReelGuideBuilder.onIllisible`
  (saisie complète mais borne illisible : « Valider » reste actif, message — plus de bouton grisé muet).
  Évaluateur du chapitre délégué à celui du ch. 2 (`expressionCyclometrique.ts` : π, √, ·, ×, |…|,
  sin⁻¹ = arcsin) ; seule une erreur de SYNTAXE est illisible (`equivalenceCyclometrique`). Aides et
  cibles `ui6e/aides{InjectiviteFonctions,FonctionsCyclometriques,EquationsCyclometriques,DeriveesCyclometriques,GraphiquesCyclometriques}.ts` :
  niveau 2 = propriété posée pour l'instance, jamais le verdict ni le résultat (6gen1 f(x₁) = f(x₂)
  posée, 6gen2 « trig α = … et α ∈ image », 6gen3 aide de tri qui montre la CE — elle montrait
  l'équation —, 6gen4 plus de dérivée « déjà substituée », 6gen5 conditions sans domaine ni image).
  Choix fermés à 1 tentative : verdict de 6gen1 (« Non » juste ouvre l'intervalle à 3 tentatives) et
  bijection, « Existe » de 6gen2 (la valeur garde 3), « À accepter / À rejeter » de 6gen3, graphique
  de 6gen5 (validé SEUL, `soumettreLettre`) puis parité jugée une fois, figée et révélée
  (`pariteRevelee`, message « La parité était fausse… »). 6gen2 : valeur exacte à 1e-9 (« 0,5 » exact
  accepté). Lot C : 6gen3 4b/4c triplet 3-4-5 seul, 4a un seul cercle (dénominateur ≤ 26 ; 156/25 et
  1/195 disparus) ; 6gen5 E c = −k·w₀, w₀ remarquable (`CandidatE.cPi`, corrigé exact, plus de
  calculatrice ; domaine ≥ 0,29), petit graphe de la réponse attendue (180 px, `etiquettesLisibles`
  de la grille du 4e). Tirage (`generateurs6e/profilsEvaluationCyclometriques.ts`) : `forme` sans le
  verdict ; cas particulier `aucune-solution` (6gen3 variante 3) ; groupes 6gen1 `groupe_injectivite`
  (e, f), 6gen2 `groupe_existence_arc_trig` et `groupe_existence_trig_arc` (« existe » doublé) ;
  verdicts dans la variante : 6gen1 a, c injectives 50 %, 6gen2 libre « existe » 61 %, 6gen5 A, B, D
  impaires et F paire ≈ 35 %, C arctan 50 % (un seul extremum) ; E et C : parité forcée par la
  fonction. Niveau constant dans un verdict : 6gen1 a, c, e, f (4, 11 min), 6gen5 (2 étapes
  `sansCharge`, nombres 1 : 3–4, 7 min, selon k < 0 seulement). Mesures : moteur 82 000 tirages
  (2 000 par variante + 4 000 libres par générateur ; réponses recalculées par balayage, saisies
  autrement écrites, « − », illisible, ?code= 200/200) 0 anomalie ; collecteur 0 égalité fausse ;
  plans réels B ≠ A : groupes 6gen1 et 6gen2 arc∘trig 30/30, trig∘arc 22/30 (deux causes) ;
  iPhone 13 (bonnes réponses et erreurs) scrollWidth 390, 0 erreur console ; documents (2 plans,
  cas particulier coché ou non, interdite / autorisée) 0 débordement, 0 `.katex-error`.
- **5e ch. 1 (lots B, C, D, 5gen1–5)** : pied d'écran commun `5e-4h/components5e/PiedEcranFonctions.tsx`
  (`AidesTrig` + `BoutonAide` + « Valider » + `MessageRetour`, `messageSansTentative`) ; textes
  `ui5e/retoursFonctions1.ts` (illisible par champ `MESSAGES_ILLISIBLE_FONCTIONS`, aides 2 niveaux
  5gen1/5gen2/5gen4, `cibleEnsemble` générique — crochet sur valeur interdite, sens inversé, réunion
  au lieu d'intersection —, ordre inversé / étage manquant de 5gen2, composition inversée et
  condition 2 oubliée de 5gen3, valeur intermédiaire / ordre / lecture directe de 5gen4) et
  `ui5e/aidesProblemesContexte.ts` (16 écrans de 5gen5, `lireNombre5e`, coût unitaire pour coût
  total, coût fixe oublié, × 1 000 oublié, intersection lue au lieu du minimum, x³ sans racine).
  `parserNombreOuFraction` du 5e lit « − – — », « + » et les milliers espacés. **Le moteur refuse
  l'illisible** (`soumettre*` rend l'état inchangé : 5gen2, 5gen3 formule et seuil NaN, 5gen4,
  5gen5 `estSaisieIllisible`) ; constructeur d'ensembles et grille de signes : message au lieu
  d'un bouton grisé muet ; choix fermés (CE de 5gen1, existence de 5gen4) : message ciblé sous la
  réponse révélée (`ValidationEcran.messageRevele` accepte un `ReactNode`). Domaine vide de 5gen3 =
  cas particulier `domaine-vide` (`PROBA_VIDE` 0,22 parmi les (combo, sens) qui le permettent,
  ≈ 11 % du tirage libre), bouton « ∅ » (`EnsembleReelGuideBuilder.avecVide`), formule d'une
  composée vide comparée en remplaçant √ par ∛ (`diagnostiquerFormuleDomaineVide`), corrigé « racine
  ≥ 0 face à un seuil négatif » sans élévation au carré ; LaTeX des directions calculé à la première
  lecture (getter) : plan d'évaluation 1 s → 0,1–0,5 s, cas particulier trouvé dans chaque série.
  Combinaisons `retiree` (racine sur fraction + racine sur fraction / + fraction sous racine) :
  hors tirage libre et panneau, gardées au sélecteur. 5gen4 : existence ≈ 30 % par question
  (0 à 3), `forme` = restreinte + nombre de questions, piège constant (niveau 2, 6–7 min dans
  les deux verdicts). 5gen5 : B4 `retiree`, x en centaines, V = 2πn³ écrit « kπ cm³ », minimum A2
  et seuil C construits entiers, fenêtre C ≤ 40, `svgGraph` `legendeSous` (ajout pur).
  Mesuré : moteurs 2 000 tirages par variante, 0 anomalie ; collecteur 3 380 tirages ≈ 17 900
  équivalences, 0 fausse ; Playwright iPhone 13 ≈ 140 parcours, 0 erreur console, scrollWidth 390 ;
  documents réels 26 (2 séries + aménagée + feuille, cas coché ou non) : même structure B = A, 0
  débordement à 680 / 1 280 px. Durées 5gen3 : libre 8–34 min (moy. 17), combinaisons retirées
  jusqu'à 38.
- **5e ch. 4 (lots B, C, D, 5gen20–24)** : écrans génériques du chapitre
  `5e-4h/components5e/EcranSaisieLimites.tsx` (`EcranSaisieLimites` : champs, `normaliserSigneMoins`,
  aperçu KaTeX, `controleSansTentative` ; `EcranChoixLimites` : options KaTeX, une tentative) au-dessus
  de `PiedEcranFonctions` du 5e ch. 1 ; lecture `moteur5e/saisieLimites.ts` (`lireLimite` du lot G :
  « − – — », ±∞ / inf LISIBLES dans un champ numérique — un infini tapé pour une limite finie est une
  réponse fausse ciblée, jamais illisible —, `nombreExactRefuse` = illisible OU décimale approchée,
  `diagnostiquerValeurExacte` à 1e-9 : la tolérance 0,01 laissait passer 1,86 pour 13/7). **Refus dans
  le moteur** (état inchangé) : 5gen20 `saisieLimiteRefusee` (forme non factorisée comprise), 5gen21
  `saisieDivisionRefusee` / `formeDeveloppeeRefusee`, 5gen22 (illisible), 5gen23
  `moteur5e/saisieContexteLimites.ts` (expression en t lue comme en x), 5gen24
  `moteur5e/saisieEtudeComplete.ts::refusSaisieEtude` (message rendu, partagé avec l'écran) ; « — »
  ajouté aux normalisations de `formeSaisieLimites` et `verificationEtudeComplete`. Aides à deux niveaux
  (`AideTrig`) : niveau 2 posé pour l'instance — les anciens « exemple avec une autre fonction » de
  5gen20, 5gen21, 5gen23 (4 écrans) et 5gen24 (12 écrans) sont remplacés ; 5gen22 gagne deux niveaux
  (`niveauAide` dans son moteur). Textes : `formatLimites::aidesLimite/cibleLimite/cibleChoixLimite`,
  `formatAsymptoteOblique::aidesAsymptoteOblique/cibleAsymptoteOblique`,
  `ui5e/retours{LectureGraphiqueLimites,LimitesContexte,EtudeComplete}.ts`, messages d'illisible
  `ui5e/retoursLimites.ts`. Messages ciblés : fraction inversée, terme non dominant (termes non
  rangés), exposants additionnés, côtés gauche / droite échangés, carré positif des deux côtés,
  puissance impaire en −∞, abscisse de l'AV donnée pour la limite, AV / AH confondues, pente ou
  ordonnée de l'oblique, reste gardé dans l'asymptote, a et b échangés, b calculé sur f au lieu de
  f − ax, coût fixe, division par le volume ajouté, facteur oublié, mois non arrondi par excès, point
  vide compté comme AV ; message sous la réponse révélée de chaque choix fermé (une tentative). Composants
  5gen20 (8) et 5gen21 (2) supprimés : leurs écrans passent par les écrans génériques.
  **Défauts d'écran** (une seule source écran = aides = papier = corrigé) : 5gen23 `valeurClubReelle`
  (« ≈ » si arrondi, aussi dans le libellé du champ), `valeurPopulationLatex` (« = » si exact),
  `monomeTLatex` / `concentrationLatex` (plus de « 1t ») ; 5gen21 forme développée avec la graine + 1
  de l'énoncé, consignes en texte riche (titres d'étape en KaTeX) ; 5gen24 domaine `\{1\,;\,3\}`.
  **Tirage** : 5gen20 `groupe_infinie_point` (racine simple / double = la limite existe ou non), `forme`
  « limiteInfiniePoint » ; 5gen24 : la nature de chaque valeur exclue (point vide, AV simple / double)
  est le verdict de l'élève → retirée de la `forme` (= nombre d'exclusions | AH nulle, AH, AO, aucune |
  recoupement annoncé), huit groupes par structure visible, cinq variantes AJOUTÉES EN FIN de catalogue
  (`1-vaDouble-ahZero`, `1-vaDouble-ao`, `1-vaDouble-aucune`, `2-vaSimple-vaSimple-aucune`,
  `2-vaSimple-vaSimple-ahNonNul-special`) ; `1-vaDouble-ao-special` reste seule, renommée « 1 exclusion —
  AO + recoupement » (un recoupement exige un dénominateur réduit de degré ≥ 2). **Contrat** :
  `GroupeVerdict.formeCommune` (opt-in, 5gen24) — `construirePlan` impose la forme de la série A même
  quand le verdict change de variante (un recoupement tiré au hasard dans un membre changeait la
  structure) ; autres groupes inchangés. Niveaux : constants en 5gen20 (4, 9 min) ; en 5gen24 ils
  suivent les écrans (point vide + 1 écran, AV double + piège : 3–5, 12–24 min) — la copie
  d'évaluation n'imprime ni l'un ni l'autre (même choix que 5gen10). 5gen21 rejugé sur le papier :
  technique imposée (méthode 0), aucune donnée piège, deux étapes sans charge + une lecture → niveau 1,
  7 min, justifié.
  **Famille « position » de 5gen21** (`position-ao`, `position-ah`, indices 4 et 5 : codes 0–3
  inchangés ; tirage libre de l'adaptateur et des codes = ancien `genererExerciceAsymptoteOblique`,
  l'appli tire la nouvelle famille une fois sur trois via `genererExerciceGen21Libre`) : D(x) sans
  racine (Δ < 0), droite DONNÉE, reste R(x) = rx + s ; verdict au-dessus / en dessous / recoupe tiré au
  tiers AVANT les nombres (x₀ entier), jamais dans la `forme` (« position-oblique / horizontale »),
  paramètres a ≠ ±1, b ≠ 0 `parametresNonApplicables`. Quatre écrans pour tous les verdicts (moteur
  `sessionPositionAsymptote.ts`) : numérateur R(x) (champ), verdict (choix fermé), point de recoupement
  (x₀, y₀ ou « Aucun point commun »), côtés en −∞ / +∞ (choix fermés) ; niveau 3, 9 min dans les trois
  verdicts (lecture d, méthode 1 : le papier ne dit pas d'étudier le signe). Corrigé
  `asymptoteOblique/corrigePosition.ts` (écart au même dénominateur, Δ < 0 ⇒ D > 0, signe de R,
  tableau de signes HTML en `figureHtml`, x₀ et y₀ lus sur la droite, vérification f(x₀), limites de R
  en ±∞). Énoncé papier : f, la droite, une consigne SANS donnée tirée ; regroupement : seconde forme
  de l'entrée `5gen21` (ligne « f ; d (asymptote oblique) »). Appli : une session par famille
  (`App5gen21.tsx`, union `Session`), récapitulatif en morceaux courts.
  **Mesures** : moteurs 2 000 tirages par variante (5gen20–24, nouvelle famille comprise : réponses
  recalculées depuis les données — P = QD + R, f(x₀) = droite(x₀), signe de R, mois par balayage,
  domaine par racines de D, types par N(r), limites latérales par le signe de f en r ± 10⁻⁵ —,
  écritures équivalentes, « − – — », illisible et approchée sans tentative, réponse fausse = une
  tentative, choix fermé faux = clos) : 0 anomalie ; verdicts de « position » 1 978 / 2 017 / 2 005 sur
  6 000 ; `?code=` : 300 graines × (libre + 4 variantes) identiques. Collecteur (outils de
  `corrige-5e4` recopiés, `env.ts` : R, Q, x₀, y₀ de la famille position) : 2 520 tirages, ≈ 37 600
  relations, 0 fausse. Plans réels (30 × 2 séries) : verdict B ≠ A 30 / 30 pour `groupe_infinie_point`
  et les groupes 5gen24 testés (1 AH, 1 AO, 2 AO, 2 aucune, 2 AH + recoupement), forme B = A 30 / 30 sauf
  `groupe_1_ah` 27 / 30 (un recoupement tiré par l'AV double en série A ne se reproduit pas avec une AV
  simple : repli du moteur) ; famille position : B ≠ A 19 / 30 (verdict tiré dans la variante, ≈ 2/3
  attendu), niveau et durée constants. Documents réels (2 graines × avec / sans regroupement × 2 plans :
  évaluation 2 séries + aménagée + corrigé + grille + feuille + Word du corrigé) : 0 débordement à 680,
  820 et 1 280 px, 0 `.katex-error`. iPhone 13 (clair / sombre, 5gen20–24 et `?code=` de la famille
  position, parcours complet de la nouvelle famille) : scrollWidth 390, 0 erreur console, 0
  `.katex-error` ; page du chapitre 390 / 1 280 px, clair / sombre : idem, aucun « $ » ni « ** » visible.
- **4e ch. 6 (lots B, C, D ; gen20–29, points ouverts gen84, 87, 90, 91)** : règles communes dans
  `4e/ui/retoursVecteurs{,2,3,4}.ts` (illisible PAR NATURE de champ — coordonnée, composante,
  combinaison, critère, équation, valeurs, norme exacte / approchée, vecteur de la figure, égalité,
  angle —, aides à deux niveaux KaTeX, messages ciblés : A − B, milieu par différence, k sur la mauvaise
  origine, BA non retourné, colinéarité / orthogonalité confondues, racine oubliée, carré négatif,
  sommet faux, Chasles inversé, « + » / « − » de la formule de la résultante, calculatrice « pas en
  mode degrés » — jamais « radian ») ; écrans génériques `EcranChampVecteurs`, `PiedVecteurs`,
  `DeuxChampsVecteurs`, `EtapeValeursAvecChoix` (choix « aucune / au moins une » jugé UNE fois et
  figé, valeurs à 3 tentatives ; après un choix faux, les valeurs restent à donner), `EtapeConclusionNature`.
  Choix fermés à 1 tentative : conclusions gen24 / gen25 (figées dans le moteur, `ChoixFige`),
  identification gen25, sélection gen28 (cases CARRÉES `.options-multiples`). gen23 : tracé vide OU
  tracé initial laissé tel quel = aucune tentative. **Défauts** : gen22 « sans parenthèses » démarre à
  l'écran des composantes, coefficient 1 implicite ; gen26 cible toujours √N non simplifiée, « la ou les
  valeurs », p − r pair pour tous les verdicts ; gen25 x en 1ʳᵉ ou 2ᵉ composante, de u ou de v ; gen28
  écran « égalité » = une égalité PAR vecteur parallèle trouvé (`egalitesDemandees`, comme le corrigé),
  têtes de flèche 0,35 unité (`VecteurGraph.teteFleche`, figure papier proportionnée), flèche d'étiquette
  centrée ; gen84 « produit scalaire » ; gen87 x_A non arrondi avant `estExacte` ; gen90 `^\circ` ;
  `souderPonctuation` : virgule de ponctuation `,` (plus `{,}`) ; minuscules d'insistance gen84, gen90.
  **Nouvelles variantes EN FIN de catalogue** (codes 0–n inchangés ; les adaptateurs gardent l'ancien
  tirage libre, l'appli tire la nouvelle variante via `…Libre`) : gen20 « symétrique d'un point », gen24
  « paramètre au carré » (0 / 1 / 2 solutions au tiers, Δ, niveau 2, 6 min dans les trois verdicts),
  gen26 « nature d'un triangle » (quelconque / isocèle / rectangle / rectangle isocèle à 25 %, niveau 3,
  8 min). Constructions papier (gen23, gen82 graphique, gen83) : « Trace ta construction sur la figure
  de l'énoncé, que tu joins à ta feuille ». **Tirage (lot D)** : gen91 ligne fausse précédée de 0 à 3
  lignes justes (`av`, tiré EN DERNIER : un code imprimé rouvre les mêmes données et réponses, seule la
  mise en page de la copie change ; lignes préliminaires « Données », méthode, inconnue, ou vecteurs
  écrits dans la ligne fausse — `modeleDetectiveVecteurs.ts::structure`), ligne retirée de `forme`,
  `groupe_erreur` (6 variantes) ; gen29 « forces, angle quelconque » : Sud ≈ 30 % (0,295). Mesuré :
  gen91 L1–L4 ≈ 25 % chacune dans chaque variante ; gen26 « paramètre » 15 000 tirages : un tiers par
  verdict, mais « une solution » ⟺ N = 2m² (mathématique : Δ = 0) — P(une | N = 2m²) ≈ 65 % ; niveau et
  durée constants par variante pour tous les verdicts (gen24–26, gen82 « possible », gen88, gen89, gen91,
  nouvelles variantes) ; plans réels 30 × 2 : gen91 `groupe_erreur` B ≠ A 30/30 (même ligne A/B 6/30).
  Codes : 20 générateurs × 60 graines identiques, sauf gen25 et gen26 « paramètre » (tirage refait) et
  gen29 « forces, angle quelconque » (proportion de Sud).
- **4e ch. 6 (retouches, décisions de l'utilisateur)** : **gen28, étiquettes** — placement en PIXELS
  réels, à la taille de l'étiquette dessinée (`4e/ui/etiquettesComparaison.ts::placerEtiquettesComparaison`,
  `ETIQUETTE_ECRAN` / `ETIQUETTE_PAPIER`) : ancrages du milieu vers les extrémités (fractions 0,5 →
  0,1/0,9), des deux côtés de la normale, écart boîte–trait de 3 à 24 px, puis au-delà des extrémités
  (prolongement, ±45°) ; admis seulement sans contact avec un trait, une tête, une extrémité, une autre
  étiquette ni le cadre, centre ≥ 1,2 × sa distance à son vecteur (+ 4 px) de tout autre vecteur ;
  recherche avec retour arrière (étiquettes les plus contraintes d'abord, budget 20 000), repli glouton
  par pénalités. Écran : la largeur réelle du graphe (`VecteurGraph.onLargeurGraphe`, ajout pur) est
  passée au placement (`components/FigureComparaison.tsx`, placement mémorisé : une case cochée ne
  change que les couleurs). Papier : même placement dans la zone tracée, puis fenêtre resserrée autour
  des vecteurs et des étiquettes (`figure.ts::fenetreSerree`, jamais plus large que celle du placement :
  l'échelle ne peut que grandir). Générateur intact : `?code=` = mêmes données. Mesuré (`mesure28.ts`,
  600 tirages, 200 par variante ; boîte réelle lettre + flèche ; avant → après) : figures avec au moins
  un défaut papier 84 % → 0 %, écran 322 px (iPhone 13) 86 % → 0 %, 480 px 83 % → 0 % ; étiquettes plus
  proches d'un autre vecteur que du leur 27 % → 0 % (papier, 322, 480) ; chevauchement d'un vecteur 1,2 %
  → 0 (papier) et 2,1 % → 0 (322) ; d'une étiquette 0,5–0,8 % → 0 ; distance centre → son vecteur papier
  moy. 31 px, max 79 → moy. 18, max 26 ; 322 px moy. 26, max 62 → moy. 17, max 21. Limite : écran de 260 px
  (largeur mini du graphe) 0,8 % des figures gardent une étiquette ambiguë (police fixe de 22 px). Papier :
  énoncé, aménagée et corrigé ont les mêmes positions (couleurs seules différentes). **gen29** : aides à
  deux niveaux sur « modélisation » et « interprétation » (`retoursVecteurs4.ts::aidesModelisationPhysique`,
  `aidesInterpretationPhysique`), affichées par l'écran sans `onPremiereAide` (moteur et puces
  inchangés). **gen83 « lecture »** : `titrePapier` → « Composantes d'un vecteur », section à relire § 8
  (contrat dans le tableau « Contrat d'adaptateur »). Vérifié : même plan, code d'avant / d'après
  (gen28 ×2, gen83 lecture ×2 + somme, titres de section affichés, 2 graines) : seuls les titres
  changent — copie et corrigé A/B (titre de section), copie et corrigé Word, feuille (étiquette, notion
  du corrigé, ligne « Je fais le point » § 8) ; aménagées et grilles identiques (elles n'impriment pas
  de titre) ; 20 HTML × 680 / 820 / 1 280 px : 0 débordement, 0 `.katex-error`.
- **4e ch. 7 (lots B, C, D ; gen42–54)** : règles communes `4e/ui/retoursAnalytique.ts` (illisible PAR
  NATURE de champ `ILLISIBLE_ANALYTIQUE` — coordonnée, composante, coefficient, pente, angle, distance,
  rayon, paramètre, équation de droite / paramétriques / cercle / parabole / lieux —, lecture
  `lireNombreAnalytique` avec √ et « − – — », messages ciblés : vecteur normal pris pour directeur,
  droite décalée, pente inversée, paramétriques sans le point, centre au signe inversé, r² pour r) et
  pied commun `4e/components/PiedAnalytique.tsx` (`useTentativeLisible`, `MessageRetour`). Choix fermés
  jugés une fois et figés dans le moteur : gen42 « possible / impossible » (`choixPossibiliteFige`), gen54
  nature des lieux (`naturesFigees`) et « Aucun / Au moins un » (`choixResolutionFige`), gen50 nature
  (`natureFigee`). Aides à deux niveaux sans la réponse (gen44 points et tracé, gen45, gen46 extraction,
  gen47 choix du point et aide en vecteur normal, gen49). Typographie : `\,;\,` dans les coordonnées,
  graduations « − » espacées et jamais cachées (`4e/ui/graduationsSvg.ts` : un nombre qui toucherait un
  point ou une étiquette passe de l'autre côté de l'axe, sinon n'est pas écrit — gen43, 49, 51 écran et
  papier ; option `graduationsLisibles` de `figureLotG` (corrigé de gen47) et `figureRepere` (gen132),
  absente = figure inchangée pour gen92–99), tan⁻¹ et θ / θ_Oy (gen46), rayon r (gen49, 50, 54), titres
  papier de gen53 (`consignePapierEcran`). Angles 30°, 60°, 120°, 150° : valeurs exactes p + r√3
  (`4e/ui/radical3.ts`, parseurs √ / sqrt / rac de `verificationDroite.ts`), 0° / 90° ≈ 20 %
  (`PROBABILITE_ANGLE_AXE`, `PROPORTION_AXE`). **gen54** : pente tirée AVANT le verdict dans une même
  liste (14 pentes cercle-droite, r² ∈ {2, 5, 8, 10, 20, 25} ; ±1, ±2, ±1/2 droite-parabole), énoncé
  « s'obtient en multipliant l'abscisse par …, puis en ajoutant / retirant … », groupes
  `groupe_points_cercle` / `groupe_points_parabole`. **Variantes EN FIN de catalogue** : gen54
  `droiteParabole_axe` (parabole d'axe horizontal et droite y = k, ou d'axe vertical et droite
  x = k, à parts égales — `LieuDroite.abscisse`, bascule « Droite verticale : x = k » dans le bloc
  « Droite » de l'identification, offerte dans toutes les variantes — : un seul point, pas une
  tangence ; piège 1, niveau 4 et 8 min dans les deux orientations) ; gen50 `est_ce_un_cercle` (nature tirée au tiers, centre entier, second membre c
  TOUJOURS négatif — c ≥ 0 trahissait le cercle —, écran 3 : choix fermé puis centre et rayon si cercle ;
  énoncé papier « … est-elle celle d'un cercle ? Justifie. Si oui… » ; critères fixes 3 étapes
  `sansCharge` + piège : 3, 8 min pour les trois natures ; tirage libre de l'adaptateur et des codes
  inchangé, l'appli la tire une fois sur trois). Verdicts hors de la `forme` (la série B recopiait
  l'issue de la série A, 30 / 30) : gen42 « impossible », gen45 relation reconnue, gen48 conclusion —
  plans réels 30 × 2 : B ≠ A 7 / 30 (gen42, issue rare), 18–22 / 30 (gen45, gen48), niveau et durée
  constants dans chaque verdict. **Choix fermé jugé** (`4e/ui/choixFige.ts`, classes `is-faux` /
  `is-juste` de `theme.css`) : l'option choisie fausse en rouge avec ✗, la bonne en vert avec ✓ (avant,
  la bonne option prenait le style « sélectionné » juste au-dessus du message d'erreur) — gen42
  possible / impossible, gen50 nature, gen54 nature des lieux et « Aucun / Au moins un » ; les choix
  figés du 4e ch. 6 (`EtapeValeursAvecChoix`…) ont encore l'ancien rendu. Grille : ligne « codes a) … j) » sécable entre deux codes (style en
  ligne, documents sans groupe identiques). Mesuré : collecteurs `corrige-4e7-m1/m2` (outils recopiés)
  3 980 tirages, ≈ 52 000 égalités, 0 fausse ; gen54 15 000 tirages par groupe : écart max
  |P(pente | verdict) − P(pente)| 1,0 / 1,2 point ; gen42 angle 19,9 / 19,4 % d'axes, gen46 20,3 % ;
  gen50 33,6 / 33,3 / 33,1 % ; niveau et durée constants dans chaque verdict ; plans réels 30 × 2 :
  groupes gen54 B ≠ A 30 / 30, gen50 26 / 30 ; figures (300 tirages gen47, 300 gen132) : graduation
  touchée 9 % → 0 (gen47), 90 % → 0 (gen132 « escalier ») ; `?code=` : seuls gen42 / gen46 « angle »
  (et les tirages libres qui y tombent) et tout gen54 changent.
- **4e ch. 8 (lots B, C, D ; gen39–41, points ouverts gen101, gen103, gen107)** : choix fermés jugés
  rouge ✗ / vert ✓ (`4e/ui/choixFige.ts`) et figés, message propre au choix dans `messageRevele` (plus
  « Tentatives épuisées ») — gen39 position et justification « parallèle » / « sécante » (1 tentative,
  `tentativesMaxEcran`), sélection « incluse » à 3 tentatives (cases carrées, message « point en trop /
  il manque des points », écran clos : points du plan ✓ même oubliés, choisis à tort ✗) ; gen40 faces
  (« segment » et « face » du point auxiliaire ; l'écran « droites », ≈ 2 paires sur 300, garde 3) ;
  gen41 rayons et points (`ChoixCandidatsOmbre.messageFaux`, message par `ErreurPointOmbre`, sens ou
  inclinaison du rayon). Textes `ui/formatPositionDroitePlan.ts` (`messageClassificationFausse`,
  `messageJustificationFausse` : droites sécantes / gauches, point sur la droite mais pas dans le plan…,
  `texteAideJustificationNiveau2` posée pour l'instance — nombre de points du plan, figure plane des
  milieux, face qui contient la droite —, `cibleSelectionIncluse`), `formatSectionPlaneSolide.ts`
  (`messageFaceSegmentFausse`, `messageFaceAuxiliaireFausse` : face non traversée, un seul point connu,
  I hors du plan de la face), `formatOmbreSoleil.ts` (`messageDirectionFausse`, `messagePointFaux`).
  gen103 : minuscules d'insistance (aides, défaut « sécantes », piège) ; gen107 aide 2 « cavalière » :
  longueur à la règle (diagonale d'un carreau ≈ 1,4 cm). **Défauts** : gen39 leurres vrais retirés
  (segment FERMÉ qui contient la percée : `v39b` 732 → 0 sur 4 000), « parallèle à (AC), une droite du
  plan (FAC) » (consigne, brève, corrigé, barème), libellés « arête [AB] » ; G7 (« lettre commune dans
  un cas parallèle ») impossible — une lettre commune est un point commun — et le nom du plan à sommet
  de percée ne faisait passer la stratégie « lettres » que de 43,0 à 42,5 % : non retenu. gen40 variante
  `triangle` EN FIN de catalogue (P, Q, R sur les trois arêtes d'un sommet VISIBLE — ses trois faces
  visibles, aucun côté en pointillés, décision de l'utilisateur : en pratique F du cube ou du pavé, le
  prisme et le tétraèdre n'en ont pas —, t ∈ [0,25 ; 0,75] ; deux écrans « segment » puis le troisième côté automatique), tirée une fois sur
  six par l'appli (`genererExerciceSectionPlaneSolideLibre`), tirage libre de l'adaptateur et des codes
  inchangé ; barème propre (côtés directs, aucun point auxiliaire), niveau 1 · 7 min (cas particulier
  visible) ; noms des gabarits « Cube ABCDEFGH », « Parallélépipède rectangle ABCDEFGH », « Prisme droit
  ABCDEF (bases ABC et DEF) » (seul gen40 imprime ces libellés). gen41 : obstacles nommés K, L, M (ordre
  le long de la trace) dès qu'il y en a deux, étiquette sans disque (`rayon: 0`) placée en pixels par
  `meilleurDecalageEtiquette` (coins du dessus, 80 décalages, dégagement des traits, points, aperçus et
  étiquettes, plus près de son obstacle) ; énoncé « Des obstacles, nommés K, L… », consigne « lequel ? »
  seulement à plusieurs obstacles (« sur la caisse » sinon), corrigé et brève « la caisse K » ; figure
  papier : `decalageLabel` et `rayon` lus ; pieds du corrigé (A₀, S₀, G₀…) posés par la même fonction.
  gen101 : parallélismes du tirage tous prouvables dans une figure plane (`parallelismeJustifiable` de
  `corrigeEspace1.ts`), deux droites sécantes en un point NOMMÉ exigées (deux plans), affirmation vraie
  « … parallèle au plan (R) » seulement avec un témoin prouvable et « (P) et (Q) sont parallèles »
  seulement si le critère se prouve avec des droites nommées (trois plans) ; témoin du corrigé choisi
  prouvable. Libellés pilotes gen39 / gen40 remplis. **Tirage (lot D)** : gen39 `groupe_position`
  (incluse, parallèle, sécante ; panneau d'évaluation seulement), gen39 n'a aucune `forme` ; gen40
  `casParticulier: 'triangle'` (`LIBELLE_CAS_SECTION_PLANE_SOLIDE`), `forme` `k-cotes` inchangée — la case
  ne s'affiche que sous la rangée « triangle » (les rangées des gabarits ne tirent jamais de triangle :
  codes gardés) ; verdicts de gen100 / gen101 / gen103 / gen107 hors de la `forme` (vérifié). Mesuré :
  collecteurs `corrige-4e8-m1/m2` (recopiés) 4 380 tirages, ≈ 51 000 relations / lignes, 0 fausse, 0
  « même direction », 0 critère incomplet (gen101 seul : 2 100 tirages, 0 / 0 ; avant 5 / 224) ; textes
  d'écran 51 900 (4 500 gen39, 600 triangles, 1 500 scènes gen41) : 0 NaN / notation clavier /
  « déterminant » / radian, une seule proposition vraie par sécante ; niveau et durée constants dans
  chaque verdict (gen39 2 · 6, gen40 3 · 9 et triangle 1 · 7, gen100, gen101, gen103) ; étiquettes K, L,
  M : 614, 0 à moins de 6 px d'un trait ou d'un point ; pieds : 18 / 1 209 à moins de 6 px (position
  d'avant : 1 195) ; plans réels 30 × 2 : `groupe_position` B ≠ A 30 / 30 (1 et 2 questions), triangle
  en dernière question 30 / 30 dans chaque série, verdicts B ≠ A gen100 19, gen101 19, gen103 20, gen107
  27 / 30 ; `?code=` (60 graines × variante, code d'avant / d'après) : identiques sauf gen39 « sécante »
  (53 / 60 : liste des leurres) et libre (57 / 60), gen101 « deux plans » (59 / 60, tirage bridé) ; gen103
  et gen107 « cavalière » : mêmes exercices, textes changés ; documents réels (2 plans, 2 séries +
  aménagée + corrigé + grille + feuille + Word) : 0 débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.
- **4e ch. 8, manuel — gen41 « Ombre d'un solide posé au sol » (chantier D, 25/11)** : variante
  `solidePose` AJOUTÉE EN FIN de `CATALOGUE_VARIANTES` (indice 3 : codes 0–2 inchangés) ; tirage libre de
  l'adaptateur et des codes = les trois variantes d'avant (`VARIANTES_TIRAGE_LIBRE`, même `randomInt(0, 2)`),
  l'appli la tire une fois sur quatre (`genererExerciceOmbreSoleilLibre`). Situations du manuel (ex. 3 b,
  3 d, 3 e, 9) : cube (côté 2–4), caisse = pavé (3–4 × 2–3 × 2–3) ou pyramide régulière à base carrée
  (3–4, hauteur 3–5), forme tirée au tiers AVANT les essais ; donnée = ombre d'une arête verticale VISIBLE
  ([BF], [CG]…) dont la trace part vers l'extérieur de la base, ou piquet [XP] planté à un coin visible de
  la base de la pyramide, de même hauteur qu'elle (P′ hors de l'ombre de la pyramide). Ombre vers l'avant
  (composante de profondeur retournée, même tirage : vers l'arrière elle tombait derrière le solide sur le
  dessin), longueur ≤ 2,2 × la plus grande dimension, toutes les ombres de sommets hors de la base et hors
  du dessin du solide (12 px) ; sur le dessin, l'ombre d'une verticale fait au moins 20° avec la verticale
  et le rayon au moins 12° avec l'ombre (sinon arête, rayon et ombre se confondaient en un seul trait). Écrans : un « point » par sommet du haut dont l'ombre est un coin du contour
  (deux pour le cube et la caisse — le troisième coin et l'ombre intérieure suivent « par le même
  procédé » —, S pour la pyramide), `ChoixCandidatsOmbre`, 1 tentative, leurres `distracteursSol` + au
  moins un `piedVoisin` (nouvelle `ErreurPointOmbre` : trace partie d'un autre coin = l'ombre d'un autre
  sommet, ou d'un coin au lieu du centre O pour l'apex ; message `messagePointFauxSolidePose`) ; puis
  « contour » (`EtapeContourSolidePose`) : sélection MULTIPLE à 3 tentatives (`TENTATIVES_CONTOUR`,
  `tentativesMaxEcran`), cases carrées, parmi les ombres de TOUTES les arêtes (12 pour le cube et la caisse,
  8 pour la pyramide ; une arête de la base est sa propre ombre), segments cochés dessinés en orange,
  message « traverse l'ombre / il manque un côté » (`cibleSelectionContour`), écran clos : côtés ✓ (même
  oubliés), choisis à tort ✗ ; `verifierContour` recalcule les côtés depuis l'enveloppe. Contour =
  enveloppe convexe de la base et des ombres (`enveloppeConvexe` du campanile), net : point intérieur à
  ≥ 10 px du bord, coin à ≥ 10 px de la corde de ses voisins ; aucun rayon, trace ou côté à moins de 9 px
  d'un point nommé dont il ne part pas (sinon le sommet caché D et le centre O perdaient la place de leur
  étiquette). Aides : propriété du cours, puis posée pour l'instance (pied = coin juste en dessous / centre O
  à l'intersection des diagonales, tracées en rose avec le rayon ; « le contour a 6 côtés, C et E′ sont à
  l'intérieur »). Étiquettes de TOUTE la figure (sommets, ombres, candidats, O, P) placées en pixels par
  `placerEtiquettesSolidePose` (`meilleurDecalageEtiquette`, les plus contraintes d'abord, chaque étiquette
  plus près de SON point que de tout autre de 4 px — sans cette garde, E′ et H′ voisins échangeaient leurs
  noms à la lecture —, repli élargi à ≈ 36 px, calcul sur tout ce que l'écran peut montrer : elles ne bougent pas quand une aide s'ouvre ;
  écran « contour » : sur la figure close — seul un segment coché à tort peut frôler une étiquette). Corrigé
  (une lettre par écran) : d ∥ rayon donné, d′ ∥ ombre donnée issue du pied (O = (AC) ∩ (BD) pour l'apex),
  X′ = d ∩ d′, vérification « même longueur que l'ombre donnée », piège « mauvais pied » ; contour : autres
  ombres « même construction », polygone, piège listant les segments qui traversent l'ombre ; figure
  annotée (traces d′ en pointillés roses, O et diagonales). Papier : « Un cube ABCDEFGH est posé sur le sol…
  on connaît l'ombre de l'arête verticale [BF] : elle va de B jusqu'à F′… » / « Une caisse en forme de
  parallélépipède rectangle… » / « Une pyramide régulière de base carrée ABCD et de sommet S… Un piquet
  vertical [CP], planté au coin C de la base, a la même hauteur que la pyramide… », figure, puis « Construis
  l'ombre de ce solide sur le sol. Trace ta construction sur la figure de l'énoncé, que tu joins à ta
  feuille. » ; barème 4 (cube / caisse : 1 + 1 + autres ombres 1 + contour 1 ; pyramide : O 1, S′ 1,5,
  contour 1,5) ; brève « Ombre du cube : le polygone ABF′G′H′D ». Profil `forme` = `cube` / `pave` /
  `pyramide`, aucun cas particulier. Niveaux mesurés (600 tirages) : cube et caisse 4 · 8 min, pyramide
  3 · 6 (méthode 1, piège 1 : le contour ne garde pas les ombres d'arêtes qui traversent l'ombre,
  `sansCharge`). Mesuré : collecteur 600 tirages (0 NaN / notation clavier / KaTeX invalide / majuscule
  d'insistance ; ombres, pieds, O, translation et contour recalculés indépendamment — enveloppe de Jarvis —,
  `verifierContour` juste sur l'ensemble exact et faux sur ±1 segment, barème = 4) ; étiquettes (écrans
  « point », « contour », conclusion, énoncé et corrigé papier) : 0 ambiguë, 0 qui chevauche un trait de
  plus d'1 px ; frôlement < 1 px (boîte approchée) : O, l'aide de niveau 2 de la pyramide, 32 écrans sur
  206 (le centre est entouré des diagonales et des arêtes latérales), D 4 figures sur 600 ; médiane du
  dégagement 3,8 px ; génération : cube médiane 9 ms, caisse 55 ms, pyramide 50 ms, max ≈ 0,5 s
  (`MAX_TENTATIVES_SOLIDE_POSE` 60 000), 0 échec sur 1 500 ; appli 26 % de « solide posé » ; rang de la
  bonne réponse (candidats plus proches du pied) 0 : 12 %, 1 : 40 %, 2 : 22 %, 3 : 26 % (imposer un rang
  tiré d'avance multipliait le temps par 3 et faisait échouer 14 % des tirages : non retenu) ; `?code=`
  60 graines × (libre, simple, obstacle, direction inconnue) : instances ET énoncés papier identiques.
- **5e ch. 5 (lots B, C, D, 5gen25–35)** : lecture `moteur5e/saisieDerivees.ts` (`lireNombreDerivees`,
  `nombreExactRefuseDerivees`, `expressionLisibleDerivees` — syntaxe seule —, messages par nature de champ
  `MESSAGES_ILLISIBLE_DERIVEES`), refus SANS tentative dans chaque moteur (`refusSaisie…` partagé avec l'écran) ;
  écrans sur `PiedEcranFonctions` / `EcranSaisieLimites` ; aides et cibles `ui5e/retours{DefinitionDerivee,
  FonctionDerivee,Tangentes,EtudeLocale,EtudierFonction,Optimisation,ContexteEconomique,ExtremaBornes,
  VitessePosition,Association}.ts` (niveau 2 posé pour l'instance, plus d'« Exemple » avec une autre fonction) ;
  choix fermés jugés ✗ / ✓ avec message propre (`messageRevele`) ; tableaux de signes (`TableauEtudeLocaleBuilder`)
  jugés case par case une fois l'écran clos. Lot C : 5gen25 justification en deux temps
  (`moteur5e/justificationAssociation.ts`, spécification pure écran / papier / corrigé ; barème 3 + 1) et famille
  avancée tirée 1 fois sur 4 par l'appli, AJOUTÉE EN FIN du catalogue papier ; 5gen26 variantes `quadratiqueComplete`
  et `racine` en fin de catalogue ; 5gen27 dérivées de référence réduites ; 5gen28 option `derivee-donnee`
  (défaut : à calculer), issue « aucune » (Δ < 0), familles `pente` et `pointExterieur` en fin de catalogue ;
  5gen29 option `derivees-a-calculer` (défaut : données), valeurs EXACTES e ± √r ; 5gen31 ordonnées exactes, radicaux
  simplifiés (2√2), consigne du domaine juste ; 5gen32 famille `boite` (x(c − 2x)², x = c/6, x = c/2 rejetée) en fin
  de catalogue, `cubique` `retiree`, aire exacte 6πx², unités, α, `^\circ` ; 5gen33 q en centaines, q ≥ 1 ; 5gen34
  kW, « par jour » ; 5gen30 extremums sur les nœuds, inflexions lues à l'unité ; 5gen75 fenêtre du corrigé.
  **`calcul`** (décision du 24/11) : `exacte` retiré de 5gen25–35 (la calculatrice ne fait ni la dérivée ni
  l'étude) ; `calculatrice` gardé là où il est honnête (quartiques de 5gen34, régimes calculatrice de 5gen32 / 33,
  segment B de 5gen35) ; `calculatriceIndispensable` retiré de 5gen29 et 5gen31. **Lot D** : groupes à verdict
  5gen28 `groupe_horizontale` (formeCommune), 5gen29 `groupe_racines_base/avance`, 5gen31 `groupe_extremums_poly`
  / `_ao`, 5gen34 `groupe_position_extremums` ; `forme` sans le verdict ; niveau et durée d'un membre « sans
  extremum / racine double » pris sur un jumeau (`lignesMinimales` pour la charge) — 5gen34 non égalisé (3 zéros :
  6 · 18 min contre 5 · 15, la copie d'évaluation n'imprime ni niveau ni durée). Codes imprimés : inchangés sauf
  5gen27 produit / quotient sans trig, 5gen30 (grille), 5gen33 A degré 3 calculatrice ; options tirées en dernier.
  **Finitions avant mise en ligne (24/11)** : grille Mafs partagée `GrilleAdaptative5e` (5gen22, 5gen25, 5gen30,
  5gen31) — nombres à côté des axes, « − », un sur deux s'ils se touchent, jamais rognés, jamais traversés par une courbe ni une asymptote (props `courbes` / `verticales`, branchées aussi dans les graphes de 5gen22 / 5gen23 / 5gen31 ; « −1 » barré par la droite y = −1 se lisait « 1 ») ; f′ / f″ typographiques
  dans tout texte brut du chapitre (titres, cartes, consignes, barèmes ; libellés du `SelecteurVarianteDev`
  inchangés) ; 5gen25 familles A et B « variées » (`generateurs5e/association/fonctionsVariees.ts` : a((x − c) +
  k/(x − c)) + q, a/((x − c)² + 1) + q, a((x − p) − 2m√(x − p)) + q, a sin(π(x − c)/4) + q ; extremums, asymptote et
  début de racine sur des abscisses entières), variantes `grapheDeriveeVariee-4` / `grapheVerbalVarie-4` AJOUTÉES EN
  FIN du catalogue papier (après l'avancée), tirées 1 fois sur 4 par l'appli, justification en deux temps (mêmes
  champs que les cubiques, `champsLectureVariee`), corrigé et figure, niveaux 2 · 5 min (A) et 2–3 · 5 min (B) ;
  5gen29 `repartirSurQuatre` : 9 critères → total 4,5 (la boucle ne s'arrêtait jamais). Contrôle des textes rendus
  (énoncé, brève, corrigé, barème, aides, messages ciblés) : outil `textes.ts` du dossier de travail
  `finitions-5e5` (caractères de contrôle, LaTeX brut en texte, KaTeX invalide).
- **6e ch. 7, lot H2 (6gen105–6gen109, nouveaux)** : socle d'écrans du 5e (`AppEcransTrigo`, sans modification ;
  choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`). Lecture EXACTE commune
  `moteur6e/lectureCombinatoireLotH2.ts` (rationnels `bigint` : espaces de milliers « 34 650 », « × · * », « x » entre
  deux nombres, « ÷ : », exposants « ² ³ », n!, « C(10,3) », « C(10;3) », « C_10^3 », « C10^3 », « 10C3 », « 10nCr3 »,
  « binom », « \binom », « A(10,3) », « 10P3 », « P_5 », préfixe « N = » / « P(X ≥ 1) = », « % » ; « 3 4 » illisible,
  jamais un produit deviné ; variable « k » sur demande — expression affine comparée en cinq valeurs), écritures
  `ui6e/nombresCombinatoireLotH2.ts` (Cₙᵏ `C_{n}^{k}`, entiers à espace fine dès 10 000, fractions au plus petit
  dénominateur commun). Dénombrement : décimal non entier = message SANS tentative ; probabilité de 6gen108 : exacte
  ou décimale d'au moins quatre décimales à 0,00005 près, décimal plus court proche = « trop arrondi » sans tentative.
  Détail : section « 6e ch. 7, lot H2 — 6gen105–6gen109 » plus bas.
- **6e ch. 8, lot H1 (6gen110–6gen115, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `approchee` = décimal
  proche d'une valeur exacte refusé SANS tentative, `aReprendre` = σ écrit avec une racine en 6gen110). Lecture commune
  `moteur6e/lectureVariablesAleatoiresLotH1.ts` (évaluateur du 6e : fractions, virgule, « − », √, π ; préfixe « E(X) = »,
  « σ = », « P(…) = », « k = » ; unité finale ; « % » ; milliers « 12 500 » ; « 3 4 » illisible, jamais un produit deviné ;
  `statutArrondiCentieme` : exacte OU au moins deux décimales à un demi-centième, plus court = « trop arrondi » sans
  tentative ; fonction de x comparée en cinq points). Briques `ui6e/outilsVariablesAleatoiresLotH1.ts` (rationnels exacts,
  `dl` « 0{,}15 », `ql` fraction, `texteAvantFormule` : texte « … ci-dessous : » + tableau KaTeX affiché sur papier) et
  `ui6e/figuresVariablesAleatoiresLotH1.ts` (escalier à points pleins / vides, densité sur quadrillage sans identifiant).
  Détail : section « 6e ch. 8, lot H1 — 6gen110–6gen115 » plus bas.
- **6e ch. 8, lot H2 (6gen116–6gen122, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `approchee` = décimal
  trop court refusé SANS tentative, `nombrePuces` 5 en 6gen118, `figureToujoursVisible` en 6gen117). Lecture commune
  `moteur6e/lectureVariablesAleatoires.ts` (`lireValeurVA` : rationnel d'abord, puis e, ln, √ — « -ln(0,0498) », « √3 » ;
  ce qui suit le dernier « = » / « ≈ » ; unité finale ; « % » ; « 3 4 » illisible ; `lireListeVA` « 3 ; 4 », « 3 et 4 »),
  vérifications `moteur6e/verificationLoisLotH2.ts` (`proche`, `statutValeur`, `tropArrondie`, `piegeDesigne` : un message
  ciblé ne part JAMAIS sur une réponse juste), écritures `ui6e/textesLoisLotH2.ts` (𝓑(n ; p) `\mathcal{B}(n\,;p)`,
  𝒩(μ ; σ) avec σ, décision du 18/11). Table de Φ CONSULTABLE à l'écran : bouton flottant `components/BoutonTablePhi.tsx`
  (au-dessus de la barre fixe du bas, classe `.btn` neutre) qui ouvre le composant partagé `components/TablePhi.tsx` ;
  lecture de table `core6e/tablePhi.ts` sur les valeurs `lib/tablePhi.ts` (case la plus proche, unique ; extrait 3 × 3
  pour le CORRIGÉ seulement). Figures de cloche `ui6e/figureCloche.ts` (chaînes SVG écran = papier = corrigé, sans
  identifiant, étiquettes écartées et tenues dans le cadre). Détail : section « 6e ch. 8, lot H2 — 6gen116–6gen122 » plus bas.
- **6e ch. 10, lot H2 (6gen138–6gen143, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux` en 6gen143,
  `approchee` = décimal arrondi refusé SANS tentative, `figureToujoursVisible` sauf 6gen143). Outils communs
  `ui6e/outilsConiquesLotH2.ts` (module propre au lot : la figure de coniques des lots BC / H1 n'était pas fusionnée) :
  coniques réduites du cours, convention de la 4e **y² = 2px, p = dist(F ; d)** ; `equationConiqueL` (« y^2 » quand
  b² = 1, jamais « \dfrac{y^2}{1} »), `tangenteDedoublee`, `branchesConique` ; `normaliserDroite` PROPRE (multiplicateur =
  ppcm des dénominateurs — celle d'`outilsLieuxLotH2` s'arrête à 60 et donnait une FAUSSE tangente dédoublée dès que
  x_P/a² a un dénominateur > 60, ex. 12x/169 − 5y/26 = 1 normalisée en 4x − 12y − 61 = 0) ; `milliersL` « 10\,000 »,
  `termeL`, `carreSurL`, `pL` (base de puissance entre parenthèses si fraction ou négative) ; `figureSchema` (schéma
  sans quadrillage, même échelle, hauteur bornée à 380 px) pour les situations concrètes, `figureConiqueRepere` sinon ;
  lecture `lireMesure` (préfixe « f′(x_P) = », « FP = », unité cm / km / UA / millions de km), `lireValeurs` (« ± »,
  « ou », « ; », « aucune »), `estApprochee`. Équations jugées par PROPORTIONNALITÉ (`lectureLieuxLotH2`), y compris en
  (x ; k) pour 6gen139. Énoncé papier : situation + consigne globale sans méthode (6gen140 : trois VRAIES questions
  — conique et équation, grandeur, distance —, étapes a–b, c, d) ; la nature de la conique (6gen140), la position du
  corps central (6gen141), la branche et la position (6gen139, 6gen142) n'apparaissent jamais dans l'énoncé. Détail :
  section « 6e ch. 10, lot H2 — 6gen138–6gen143 » plus bas.
- **6e ch. 9, lot H2 (6gen128–6gen131, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux` ; `nombrePuces` 4 en
  6gen128 et 6gen129 pour que le nombre d'écrans ne trahisse pas le verdict ; `figureToujoursVisible` partout sauf
  6gen131). Outils communs `ui6e/outilsLieuxLotH2.ts` (polynômes en x, y : `polyCercle`, `polyDroite`, `polyProduit`,
  écriture `equationPolyL` ; droites `a x + b y + c = 0` normalisées ; `affineTL` « 2 + 3t » sans « + − » ;
  `figureLieu` sur `figureRepere` du 4e, points creux pour les points exclus). Lecture `moteur6e/lectureLieuxLotH2.ts` :
  `lireEquation` (préfixe « Γ : », « d ≡ » ; « 2xy » lu 2·x·y ; √ / racine, | | ; « ou » et « ; » = réunion, lue comme
  le PRODUIT des deux membres), équation jugée juste si elle est PROPORTIONNELLE à l'attendue en des points de contrôle
  (toute forme développée ou réduite, membres échangés), « à reprendre » (`aReprendre`) si elle n'a que le même
  ensemble de zéros sous une autre forme non acceptée ; `lireExpression` (expression en t ou en m comparée en plusieurs
  valeurs du paramètre) ; listes de points `lirePoints` (ordre libre). Énoncé papier : situation + consigne globale,
  étapes dans le corrigé ; le nombre de points exclus (6gen128) et la partie décrite (6gen129) n'apparaissent jamais
  dans l'énoncé. Détail : section « 6e ch. 9, lot H2 — 6gen128–6gen131 » plus bas.
- **6e ch. 9, lot H1 (6gen123–6gen127, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `approchee` = coordonnée
  ou nombre décimal proche d'une valeur exacte refusé SANS tentative, `nombrePuces` 2 en 6gen127, `figureToujoursVisible`).
  Briques `ui6e/outilsLieuxLotH1.ts` (géométrie et écritures du 4e ch. 7 réutilisées — `4e/ui/outilsAnalytiqueLotG.ts` :
  `lireDroite` toute forme d'équation, `lirePoints`, `figureRepere` isotrope sans identifiant — ; `lirePoint` avec préfixe
  « G = », « Ω = » ; `lireNombreExact` (√, fraction, virgule, « − », préfixe « r = », « d(Ω ; d) = ») ; `lireExpressionLettres`
  / `lirePointLettres` : coordonnées EN LETTRES « (a + b ; 2c/3) », produits implicites « 2ab », lettre étrangère = illisible,
  comparaison en cinq jeux de valeurs non entières ; deux droites dans un ordre libre `statutsPaire` ; illisible PAR NATURE de
  champ `ILLISIBLE` ; `lignesSysteme` : résolution d'un système 2 × 2, substitution si une droite est verticale / horizontale,
  sinon élimination de y, environnement `cases` entre accolades — sinon l'alignement des chaînes le coupait à son « = »
  (`.katex-error`) ; `figureAuto`), `ui6e/corrigeLieuxLotH1.ts` (droite par un point et un vecteur normal : a(x − x₀) + b(y − y₀)
  = 0, développée, coefficients entiers ; milieu ; vecteur en colonne ; `figureCorrigeLot` : figure du corrigé bornée à 9 cm).
  Messages ciblés jamais sur une réponse juste (garde en tête de chaque `piege…`). Détail : section « 6e ch. 9, lot H1 —
  6gen123–6gen127 » plus bas.
- **6e ch. 10, lot H1 (6gen132–6gen137, nouveaux, notés)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; choix jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `approchee` = décimal proche
  d'une valeur exacte refusé SANS tentative, `nombrePuces` 3 en 6gen136, `figureToujoursVisible`) ; 6gen133 (réponse
  GRAPHIQUE) : appli propre `App6gen133.tsx` = moteur `sessionEcransTrigo` (contrat `DefinitionEcrans`, points encodés « x;y »)
  + surface de placement de 5gen52 `EtapePlacerPointsTrig5e` réutilisée telle quelle sur une géométrie construite (un nœud =
  une unité). Modèle commun `core6e/coniquesLotH1.ts` (conique d'axes parallèles aux axes : nature, centre / sommet, axe focal,
  a², b² ou p et sens ; convention y² = 2px ; nombres EXACTS q + r√n `Ex` — sommets, foyers, directrices, excentricité écrits
  sans arrondi ; polynôme à dénominateurs chassés `poly`, `polyEntier`) ; figure `ui6e/figureConiquesLotH1.ts` (module propre :
  la figure du lot BC n'était pas fusionnée ; sur `figureRepere` du 4e : courbe par branches, centre, sommets, foyers,
  directrices, asymptotes, rectangle (±a ; ±b), droites et points en plus) ; lecture `moteur6e/saisieConiquesLotH1.ts` (points
  en ordre libre « (2 + √13 ; 3) », équation PROPORTIONNELLE au polynôme attendu avec x′ / y′ / X / Y lus x, y, aperçu KaTeX
  léger `apercuLibre`). Messages ciblés jamais sur une réponse juste. Détail : section « 6e ch. 10, lot H1 — 6gen132–6gen137 »
  plus bas.
- **6e ch. 6, lot G2 (6gen162–6gen163, nouveaux)** : socle d'écrans du 5e (`AppEcransTrigo`, sans
  modification ; `bonneOption` = choix jugés ✗ / ✓ pour la ligne et l'erreur de 6gen163, `approchee` =
  valeur décimale proche d'une valeur exacte refusée SANS tentative). Lecture commune
  `moteur6e/verificationProbabilitesGeometriques.ts::lireProbaGeo` (évaluateur du 6e : fractions, π / pi,
  √, « − – — », virgule ; unité finale cm², cm2, min² ; préfixe « P = », « A = », « r = » ; pourcentage
  « 43,75 % »). Notation du cours : `P(A|B)`, `\bar{A}`, `\overline{A\cup V}`, aire 𝒜. Messages ciblés :
  π oublié, périmètre au lieu d'aire, rayon non élevé au carré, rapport des rayons, différence des rayons au
  carré, disque entier au lieu de la couronne / du quart, une seule extrémité du segment, un seul triangle,
  contraire oublié, r = P × R (6gen162) ; résultat de la copie repris et confusions propres au scénario
  (6gen163). Détail : section « 6e ch. 6, lot G2 — 6gen162–6gen163 » plus bas.
- **6e ch. 6 (corrigé « comme au tableau », niveaux, profils, 6gen30–33 et 6gen74–76)** : corrigé de l'étape ratée sous la réponse attendue (`CorrigeDetailleEcran`, même source que le papier) dans les 7 applis ; `difficulte` / `dureeMinutes` remplacés par `criteresDifficulte`. Profils `calcul` relus avec la règle du 24/11 (Casio Graph Math+) : aucun `exacte` (aucune réponse donnée directement par la calculatrice : modéliser un arbre, dénombrer, tester l'indépendance) ; `calculatrice` gardé là où il est honnête (Bayes à quatre décimales 6gen32 C et 6gen33 E, anniversaires, fiabilités, 5 épreuves de 6gen33 B, fréquences et écarts relatifs de 6gen75, Méré) ; 6gen33 B « au moins k » laissé sans `exacte` (comme 6gen48 « au moins / au plus » : la démarche est évaluée).
- **6gen30 famille C « Venn à trois ensembles »** (variantes `C-union`, `C-exactementUn`, `C-auMoinsDeux` AJOUTÉES EN FIN de catalogue : codes imprimés inchangés ; tirage libre de l'adaptateur et des codes = ancien `genererExerciceProbabilitesEnsembles`, l'appli tire la famille C une fois sur quatre via `genererExerciceProbabilitesEnsemblesLibre`) : `generateurs6e/probabilitesEnsembles/familleC.ts` (centre 1–6, zones « deux seulement » 1–8, « un seul » 2–14, extérieur 1–10 ; contextes langues / sports / abonnements ; conditionnelle X sachant « au moins deux » ou X sachant non-Y, 50 / 50), vérification `moteur6e/verificationVennTrois.ts` (effectifs entiers, illisible = `parse_error`, probabilités par `diagnostiquerProbabilite`), textes `ui6e/formatVennTrois.ts`. Quatre écrans : centre + trois zones « deux seulement », trois « un seul » + extérieur, probabilité (réunion / exactement un / au moins deux), conditionnelle ; figure Venn à l'écran (zones trouvées écrites, autres « ? », `EtapeChampsProbabilitesEnsembles.figureHtml`) et sur papier (énoncé : toutes « ? » ; corrigé : figure complétée étape par étape, événement teinté). **Saisie illisible refusée sans tentative** dans `EtapeChampsProbabilitesEnsembles` (vaut aussi pour les écrans à champs des familles A et B). Énoncé papier : données en formules séparées (huit données). Critères : écrans a, b `lettresSansCharge`, méthode 1, piège 1 (chaque intersection donnée contient le centre), nombres 0 → 4 · 10 min pour les trois variantes ; `profilInstance` : `forme` = `C-<type de conditionnelle>`, aucun cas particulier, pas de `calcul`. Cours § 1 : sous-titre « Trois ensembles : du centre vers l'extérieur », méthode et exemple résolu (badge « trois langues sur 60 élèves », énoncé dans `ENONCES_DEMONSTRATION`). **Figures Venn** (`vennDeuxHtml`, `vennTroisHtml`) : valeurs simples (entier, décimal, `\dfrac{a}{b}`, « ? ») dessinées DANS le SVG — la figure rétrécit d'un bloc sur téléphone (les étiquettes HTML en px glissaient sur les contours) et le Word, qui ne rasterise que le `<svg>`, garde les valeurs (avant : cercles sans nombres) ; autre écriture : étiquette KaTeX positionnée en %. Mesuré : collecteur 980 tirages de 6gen30, 37 321 relations, 0 fausse ; iPhone 13 (trois variantes forcées) : figure, illisible sans tentative, corrigé révélé, scrollWidth 390, 0 erreur console ; documents réels (2 graines × avec / sans regroupement : évaluation 2 séries + aménagée + corrigé + grille + feuille + Word) : 0 débordement à 680 / 820 / 1 280 px, 0 `.katex-error`, 528 figures dans leur cadre.
- **6e ch. 7 (lots B et C, 6gen43–6gen48)** : socle COMMUN aux six générateurs — moteur
  `moteur6e/sessionCombinatoire.ts` (phases d'un exercice, `parse_error` = état inchangé, choix fermé 1
  tentative / champs 3), écran `components6e/EcranCombinatoire.tsx` (choix fermé SEUL sur son écran, jugé
  ✗ / ✓ par `4e/ui/choixFige.ts` ; seuls les champs faux en rouge ; champs figés ; grille de champs ; liste
  à lignes pour les décompositions ; aperçu KaTeX des écrans « formule » ; aides à deux niveaux), appli
  `components6e/AppCombinatoire.tsx` (`?code=` par `genererAvecCode`, clé de génération, explication
  après échec dans le créneau `corrigeDetaille` — le lot E y branchera `CorrigeDetailleEcran` via
  `config.corrigeDetaille`, `pucesAvantPremierEcran` pour 6gen48). Lecture commune
  `moteur6e/saisieCombinatoire.ts` : rationnels EXACTS (BigInt), milliers « 34 650 », « × · * x », « − »,
  exposants, « 6! », C(n ; k) / C(n,k) / C_n^k / 10C3, A(n ; k) / 6P2, Γ, « % », listes {1;2;6} /
  (1,2,6), polynômes en x (forme développée exigée) ; natures `entier`, `nombre` (calcul après une
  formule : expression refusée sans tentative), `formule` (« ! » ou C exigé : nombre refusé sans
  tentative), `probabilite` (exact, ou arrondi correct ≥ 3 décimales ET ≥ 2 chiffres significatifs ;
  arrondi trop grossier refusé sans tentative), `probabiliteCalculee`, `exacte`, `arrondi4`, `liste`,
  `polynome`. Chaque générateur ne décrit plus que ses ATTENTES par écran
  (`moteur6e/verification…::attentes…`, `moteur6e/attentesCombinatoire.ts`) et ses textes
  (`ui6e/format….ts::FORMAT_6GENnn`, contrat `FormatCombinatoire` de `ui6e/fragmentsCombinatoire.ts` :
  consigne, données en prose ligne par ligne, consigne d'écran, champs `$…$`, aides, réponse attendue,
  explication, libellé, message ciblé) — MÊMES fonctions pour le papier (adaptateurs provisoires
  `generateurs6e/adaptateurCombinatoire.ts`, en attendant le lot E). Codes : catalogues gardés dans leur
  ordre, ajouts EN FIN (6gen43 `C_arrangement`, 6gen44 `E_anagrammes`, 6gen45 `D_pascal`) ; tous les
  `?code=` des six générateurs rouvrent un exercice différent d'avant (générateurs refaits).
- **6e ch. 8 (lots B et C, 6gen49–6gen53)** : les cinq générateurs passent sur le socle du ch. 7
  (`AppCombinatoire` / `EcranCombinatoire` / `sessionCombinatoire`, sans changer le ch. 7 : ajouts
  facultatifs `sousTitre`, `complement` — outil rendu sous la consigne de l'écran, visible quand l'énoncé
  se replie —, entrées `retiree` filtrées du sélecteur ; attente `{ verif }` dans `attentesCombinatoire.ts`
  = vérification propre au générateur, `refus` sans tentative + `statut`). Lecture des valeurs réelles
  `moteur6e/saisieVariablesAleatoires.ts` (exacte d'abord par `saisieCombinatoire`, sinon e, ln, √, « 19! »,
  « % », milliers) : `valeurArrondie` (consigne « arrondie à 10⁻ᵈ », plusieurs cibles — table OU
  calculatrice —, tolérance d'une demi-unité par terme pour une somme de termes arrondis ; un décimal trop
  court refusé sans tentative SEULEMENT s'il est l'arrondi juste à sa précision), `valeurExacte` (arrondi
  juste refusé sans tentative), `valeurExacteOuArrondie`, `valeurParmi` (lecture inverse : deux cases
  voisines), `entier`, `inequationEnN` (jugée par son ensemble de solutions sur une grille de n, loin de la
  frontière : « 1 − 0,9ⁿ > 0,9 », « 0,9ⁿ < 0,1 », « ≥ » équivalents ; `isolee` exige n seul). Probabilités
  exactes par la nature `probabilite` du socle. Table de Φ : valeurs `lib/tablePhi.ts` (z 0,00–3,49, série
  de erf), composant PARTAGÉ `entrainement/components/TablePhi.tsx` (repliable, défilement interne,
  colonne des z collée) — à réutiliser pour l'annexe papier (lot E) et par le cours. Figures
  `components6e/CourbeGauss.tsx` (aires hachurées, borne inconnue nommée), `TableauLoi.tsx` (vrai tableau,
  défile dans son bloc), `DiagrammeBarres.tsx`. Adaptateurs PROVISOIRES `generateurs6e/adaptateurVariablesAleatoires.ts`
  (mêmes textes que l'écran, situation en prose, une question par écran, réponses au corrigé ;
  `phasesPapier`, `donneesPapier`) en attendant le lot E (corrigé « comme au tableau » : emplacement
  `config.corrigeDetaille` de `AppCombinatoire`, aujourd'hui l'explication du format). Codes : 6gen49,
  6gen51 (14 identifiants gardés, `C_superieure`, `D_superieure` EN FIN), 6gen53 inchangés en indices ;
  6gen50 et 6gen52 : variantes retirées gardées en place (`retiree: true`, un ancien code rouvre un tirage
  libre), 6gen50 `B_loi` EN FIN ; tous les exercices tirés diffèrent d'avant (générateurs refaits).
  Profils provisoires : 6gen51 `exacte` pour A, B et C/D « ≤, ≥, centrée » (NormCD / InvNormCD), rien pour
  « depuis 0 » et E ; `calculatriceIndispensable` 6gen50 `C_trouverN`, 6gen52 A, 6gen53 B.
- **6e ch. 9 (lots B et C, 6gen54–6gen57)** : les quatre générateurs passent sur le socle du ch. 7
  (`AppCombinatoire` / `EcranCombinatoire` / `sessionCombinatoire`, choisi plutôt qu'`AppEcransTrigo` : il porte
  déjà les attentes `{ verif }` propres au générateur, les listes à lignes — centres, sommets, droites comme des
  ENSEMBLES —, `complement`, `?code=`, le corrigé consultable après chaque réponse). Ajouts facultatifs, ch. 7 et 8
  inchangés : `complement(e, p, closes)` (écrans déjà jugés : le lieu n'est tracé qu'après la réponse),
  `pucesMasquees` (nombre de puces fixe jusqu'à un écran donné, 6gen57), `recapSepare` (rappels « A(…) ; B(…) »),
  `ChampCombi.apercuFn` (aperçu KaTeX propre au champ). Algèbre EXACTE commune `moteur6e/algebreLieux.ts` (rationnels
  BigInt, polynômes en x, y, α, t, D, E, F, k ; lecture « − – — », « × · * », « ² », multiplication implicite, « α » ou
  « alpha », √ dans les nombres ; « < > ≤ ≥ » refusés ; équations comparées par PROPORTIONNALITÉ exacte — fini le
  miroir accepté comme rayon réfléchi ; nombre de facteurs pour exiger une forme factorisée), champs
  `moteur6e/saisieLieux.ts` (nombre / point / ensemble de points / équation / ensemble d'équations / expression au
  signe près ; illisible, inéquation, valeur arrondie quand l'exact est demandé, forme juste mais non factorisée :
  refus SANS tentative), écritures `ui6e/textesLieux.ts` (ax + by + c = 0 simplifiée, verticale comprise ;
  indications de FORMAT dans les champs, jamais une valeur possible), figure `ui6e/figureLieux.ts` (chaîne SVG
  sans identifiant, repère orthonormé, graduations « − » jamais sous un point, étiquettes rentrées dans le cadre,
  point exclu en creux ; configuration + « ? », lieu révélé après la réponse — à réutiliser pour le `figureHtml` du
  lot E). 6gen54 RENOMMÉ « Constructions analytiques dans le triangle » (décision 1). Verdicts tirés AVANT les
  paramètres : 6gen54 E (nombre de droites : 2 / 1 / une infinité), 6gen55 B (0 / 1 / 2 cercles), 6gen56 C (cercle /
  point / vide), D (partie décrite), régimes B / E, 6gen57 (« parasite » juste en E_produitCroise). Codes : indices
  gardés, ajouts EN FIN (6gen55 `G_exinscrit`, 6gen57 `E_produitCroise`) ; tous les exercices tirés diffèrent d'avant.
  Groupes à verdict 6gen56 (PA² + PB², Apollonius, carré des distances, parallèles, carré). Adaptateurs PROVISOIRES
  `generateurs6e/adaptateurLieux.ts` (mêmes textes que l'écran, données en prose — plus de question coupée —, une
  question par écran, réponses au corrigé) en attendant le lot E ; aucun `calcul` (règle du 24/11 : établir une
  équation, éliminer un paramètre, décider une nature).
- **6e ch. 10 (lots B et C, 6gen58–6gen63)** : les six générateurs passent sur le socle du ch. 7 / ch. 9
  (`AppCombinatoire` + `algebreLieux.ts` / `saisieLieux.ts`, choisi plutôt qu'`AppEcransTrigo` : réponses = équations
  comparées par PROPORTIONNALITÉ exacte, points et droites comme des ENSEMBLES, `complement` pour tracer la réponse
  APRÈS l'écran, `pucesMasquees`, `?code=` et corrigé consultable après chaque réponse déjà en place ; aucun changement
  pour les ch. 7 à 9). Ajouts facultatifs : `algebreLieux.ts` exporte l'arbre de lecture (`lireMembres`,
  `noeudVersPoly`, `evaluerNoeud`, `noeudDecimal`) ; `figureLieux.ts` : courbes `coupe: true` coupées au bord du
  quadrillage (jamais dans la marge). Briques du chapitre : `moteur6e/algebreConiques.ts` (conique décrite par nature,
  centre ou sommet, axe focal ; conventions du cours — a demi-grand axe / demi-axe focal, hyperbole d'axe Oy
  y²/a² − x²/b² = 1, **parabole y² = 2px, p = dist(F ; d)**, décision 1 ; foyers et sommets h ± √R simplifiés,
  asymptotes, directrices), `moteur6e/saisieConiques.ts` (équation sous une FORME imposée — « deux carrés » après
  complétion, coefficients fractionnaires et forme réduite acceptés ; « v² = k·w » — juste mais d'une autre forme =
  refus SANS tentative ; relation en a, b, c, e jugée par la valeur de e qu'elle impose : « 2a²/c = k·2c », « b = c »,
  « e² = 1/2 »… ; relation toujours vraie signalée ; couple (λ ; μ) à un facteur près), `ui6e/traceConiques.ts`
  (ellipse, hyperbole, parabole, cercle sur la figure commune, isotrope, foyers, asymptotes, directrices ;
  `fenetreConique`), `ui6e/textesConiques.ts`. Verdicts tirés AVANT les paramètres, à parts égales : 6gen58 nature
  (cas dégénérés gardés, décision 4), 6gen59 nature (A même axe, C), 6gen61 nombre de points communs (0 aussi pour
  l'hyperbole), 6gen62 B (deux tangentes / aucune) et C (P extérieur / intérieur, tiré près de l'ellipse des deux
  côtés) ; puces masquées tant que le verdict n'est pas jugé (6gen58, 6gen61, 6gen62 B / C). Figures : rien ne
  trahit la réponse (6gen58 : la conique après la nature ; 6gen61 : la droite après le nombre de points ; 6gen62 C :
  P après le verdict ; 6gen63 : foyers et rayon après l'écran des foyers, rayon réfléchi en demi-droite, prolongement
  pointillé vers F′ pour l'hyperbole). Codes : indices gardés partout (libellés neutres), ajouts EN FIN : 6gen61
  `A_hyperbole_0solution`, 6gen63 `parabole_depuisFoyer`, `parabole_parallele` ; tous les exercices tirés diffèrent
  d'avant (générateurs refaits) ; 6gen60 `B_angleDroitSommetSecondaire` tire maintenant un angle FBF′ quelconque.
  Groupes à verdict (décision 3) : 6gen58 A1 / A2 / B / C, 6gen59 « même axe » et les cinq paires de C, 6gen61 ellipse
  et hyperbole (nombre de points), 6gen62 B et C. Adaptateurs PROVISOIRES `generateurs6e/adaptateurConiques.ts`
  (mêmes textes que l'écran ; énoncé IMPRIMÉ = consigne + données en prose, SANS les étapes — leur nombre trahirait le
  verdict — ; une question par écran pour les titres « Étape n » du corrigé, réponses rédigées avec les nombres) en
  attendant le lot E ; aucun `calcul` (décider une nature, établir une équation, une tangente). 6gen63 : R et la pente
  à dénominateur ≤ 12, l'autre racine de l'équation ≤ 40 (une corde focale à deux extrémités de petit dénominateur
  n'existe presque pas pour ces ellipses).
- **6e ch. 7 (lot E, papier de 6gen43–6gen48, notés, corrigé « comme au tableau »)** : adaptateur COMMUN
  `generateurs6e/adaptateurCombinatoire.ts::construireAdaptateurCombinatoire` (le générateur ne décrit que
  sa situation papier, ses questions, sa brève, son corrigé, son barème, ses critères et son profil ;
  `construireEnonce` garde une question par écran = titres « Étape n — … » ; formules des textes, brèves et
  barèmes rendues insécables `{…}` par `insecables`). Brique `ui6e/corrigeCombinatoire.ts` (sans `docx` :
  `COURS_*` § 1–6, `lignesCombinaison` — produit décroissant sur k!, symétrie si k > n − k —,
  `lignesProbabilite` brute → irréductible « on simplifie par g » → décimal exact ou arrondi annoncé,
  `decimalExact` en BigInt, décimales groupées par trois « 0{,}082\,354\,3 », `corrigeDeLEcran`). Corrigés
  `generateurs6e/{denombrementFondamental,denombrementCombine,binomeNewton,denombrementCombinatoirePur,probabiliteHypergeometrique,binomialeSequenceOrdonnee}/corrigeDetaille.ts`,
  une lettre par écran, branchés dans `AppCombinatoire` par `config.corrigeDetaille`
  (`corrigeDetailleEcranCourant()` : validation ET fiche de puce). **Énoncés papier** = situation en prose
  avec sa question + consigne globale — 6gen43, 44, 46 « Réponds en justifiant ta démarche. » ; 6gen47, 48
  la précision (« Donne la valeur exacte (une fraction) ou un arrondi au millième… ») ; 6gen45 A
  « Développe et réduis cette expression. », B « Calcule le terme de rang r, noté T_r » / « le coefficient
  du terme en xᵖ ». VRAIES questions : 6gen47 B (séquence ; composition = étapes b, c), 6gen45 C
  (approximation ; terme négligé ; valeur et écart) et D (trois nombres ; somme). 6gen43 A ne donne plus
  le total ni les nombres « sans le chiffre » (le corrigé les recalcule) ; 6gen46 D « Laquelle des sommes
  s₁ et s₂ sort le plus souvent ? Elles peuvent aussi être aussi fréquentes ». `versionPapier` sur les six
  (règles ajoutées : « Sépare-les par des points-virgules. », « (une décomposition par ligne) »).
  Regroupement a), b), c) (`REGROUPEMENTS`, ligne = la situation) : 6gen43, 44, 46 tout ; 6gen47 A, C ;
  6gen48 tout ; 6gen45 A et B (deux formes) ; jamais les énoncés à vraies questions. **Profils** (consigne
  du lot E) : cas particuliers « deux-groupes » (6gen44 A k = 2, 6gen46 B m = 2), « unitaire » (6gen45 A, B :
  |a| ou |b| = 1), « aucun » / « tous » (6gen47 A_aucun / A_tous, 6gen48 A_aucun / A_tous ; un verdict n'y
  est jamais) ; `calcul` : 6gen44 A `calculatrice` + `calculatriceIndispensable: ['A_multinomial']` ;
  6gen44 B, D et 6gen43 C « combinaison », 6gen47 C : `calculatrice` quand une combinaison dépasse 2 000 ;
  6gen44 E dès 9 lettres ; 6gen46 B dès 8 personnes ; 6gen45 C `calculatrice` (valeur au dix-millième),
  D `exacte` ; 6gen47 A `exacte` (décision du 24/11 gardée) ; 6gen48 A « terme unique » `exacte` (BinomialPD,
  décision du 24/11), « au moins / au plus » sans `calcul` (la stratégie est évaluée) ; aucune `forme`.
  Groupes à verdict (le nom dit la réponse) : 6gen43 `groupe_groupement` (C), `groupe_cercle` (E) ; 6gen44
  `groupe_structure` (B), `groupe_contrainte` (D) — `sansCharge` + nombres 0 : niveau et durée constants
  (2 · 6, 2 · 6, 2 · 6, 3 · 8) ; 6gen46 D (verdict dans la variante) 5 · 12 pour les trois verdicts, 6gen48
  A `sansCharge` (somme / complément ne change pas le niveau). Niveaux mesurés (250 tirages par variante) :
  1 · 6 (6gen45 D) à 5 · 12 (6gen46 D) ; 6gen47 A 3 · 7, B 4 · 9, C 4 · 9 ; 6gen48 A 4 · 9–11, B 3 · 7 ;
  6gen46 A 4 · 10 (méthode 2). Libellés pilotes de `evaluationPayload.ts` remplis (6gen46 processus 3).
  **Contrôle « formule coupée »** ajouté aux vérifications des documents : toute `.katex` en ligne dont les
  `.base` tombent sur deux lignes (scindée) ou qui sort de son bloc, et toute `.katex-display` tronquée
  (`scrollWidth > clientWidth`), à 680 (impression) / 820 / 1 280 px — outil `docs.cjs` du dossier de
  travail `e-6e7`.
- **6e ch. 8 (lot E, papier de 6gen49–6gen53, notés, corrigé « comme au tableau », table de Φ en annexe)** :
  adaptateur commun du ch. 7 `construireAdaptateurCombinatoire` réutilisé (ajouts facultatifs, ch. 7 inchangé :
  `phasesPapier` — écrans imprimés, 6gen50 sans l'écran « diagramme » —, `besoinTablePhi`, catalogue à entrées
  `retiree`) ; l'adaptateur provisoire `adaptateurVariablesAleatoires.ts` est supprimé. Briques
  `ui6e/corrigeVariablesAleatoires.ts` (`COURS_*` § 1, 2, 6, 7, 8, notation du cours 𝓑 / 𝒩 calligraphiques,
  `versLettresPapier` : corrigé écrit par ÉCRAN → lettres du papier quand un écran n'est pas imprimé). Corrigés
  `generateurs6e/{variablesDiscretesEsperance,loiBinomiale,loiNormale,extensionsBinomialeNormaleBayes,loiPoisson}/corrigeDetaille.ts`
  (une lettre par écran, un seul Piège par exercice), branchés dans `App6gen49–53` par `config.corrigeDetaille`
  (validation ET fiche de puce). **Énoncés papier** = situation en prose avec sa question + consigne globale sans
  méthode : 6gen49 A tableau AFFICHÉ (« … donnée par le tableau suivant : » + `\begin{array}`) puis les deux
  événements et « dis si E₁ et E₂ sont contraires. Justifie. » ; B « Détermine la loi de X, puis… » ; C
  « vérifier » « On note X le gain net… Ce jeu est-il favorable… ? Justifie par un calcul. » ; C « imposer » DEUX
  vraies questions (mise équitable ; mise fixée). 6gen50 A « X suit-elle une loi binomiale ? Justifie. Si oui… ;
  sinon, indique la condition… » (conditions justifiées dans le corrigé, plus de « 4 conditions suivantes »
  absentes) ; B « On admet que X suit une loi binomiale » + loi, E, V, σ (σ exacte OU arrondie : faisable sans
  calculatrice ; « = 0,6 » quand √V est décimal) ; C la question + « Réponds en justifiant par un calcul. ».
  6gen51 : A et C « Z suit 𝒩(0 ; 1). On cherche / On sait que … » ; consignes « … arrondie à 10⁻⁴ (table de Φ en
  annexe) », « Détermine t au centième… », « Détermine a au dixième… » ; B et E avec un groupe : DEUX vraies
  questions (probabilité / proportion, puis effectif) ; E « À l'aide de la règle empirique du cours, estime la
  probabilité de cet événement. » ; corrigé par la MÉTHODE DE LA TABLE (z au centième, Φ à 4 décimales, case
  « ligne … colonne … », valeur de la calculatrice signalée quand elle diffère). 6gen52 (Transférer) : la
  question seule (« Combien de … au minimum… ? », « Quel montant total… ? ») + « Réponds en justifiant ta
  démarche » — F ne définit plus X (posée dans le corrigé). 6gen53 : A « Peut-on approcher… ? Justifie à l'aide
  des conditions du cours. Si oui… » (n ≥ 30, p ≤ 0,1, np ≤ 15 vérifiées dans le corrigé) ; B la probabilité
  cherchée dans la situation + « Calcule cette probabilité, arrondie à 10⁻⁴. » (λ à ajuster : piège du corrigé,
  plus dit par la consigne). `versionPapier` sur les cinq. Regroupement a), b), c) (`REGROUPEMENTS`) : 6gen49 B
  et C « vérifier », 6gen50 tout, 6gen51 A et C (« Z suit 𝒩(0 ; 1) » dans la consigne, la probabilité ou
  l'égalité dans la ligne), 6gen53 tout ; écartés : 6gen49 A (tableau dans l'en-tête), 6gen49 C « imposer » et
  6gen51 B / E avec groupe (vraies questions), 6gen51 B, D, E (contexte propre), 6gen52 (contextes longs).
  **Profils** (règle du 24/11, Casio Graph Math+) : 6gen49, 6gen50 A et B, 6gen52 D et F : aucun `calcul` ;
  6gen50 C, 6gen52 A : `calculatrice` + `calculatriceIndispensable` (logarithme) ; 6gen53 : `calculatrice` pour
  TOUTES les instances (jamais selon le verdict de A) + `calculatriceIndispensable: true` ; 6gen51 : `exacte` pour
  A, B, C et D « ≤, ≥, centrée » (NormCD / InvNormCD), rien pour « depuis 0 » et E. Cas particuliers : 6gen51
  « lectureDirecte » (A, B à une borne : un seul Φ, sans complément — « ≤ » avec z ≥ 0, « ≥ » avec z < 0) et « sansEffectif » (B, E sans
  groupe), joints par « + », `LIBELLE_CAS_PARTICULIER_6GEN51` ; « aucun / que des succès » sans objet (les
  variantes B de 6gen50 et 6gen52 qui les portaient sont retirées, décision 3 : 6gen48) ; aucun verdict dans un
  profil. **Niveaux mesurés** (250 tirages par variante) : 6gen49 A 3 · 8, B 2–3 · 6–7, C « vérifier » 2 · 6,
  « imposer » 3 · 8 ; 6gen50 A 2 · 6 (deux verdicts), B 2–3 · 9–11, C 4 · 9 ; 6gen51 A 3–4 · 7, B 4–5 · 9–11,
  C 3–4 · 6, D 3–4 · 8, E 3–4 · 7–9 ; 6gen52 A 4–5 · 11–13, D 5 · 11, F 5 · 11 ; 6gen53 A 4 · 9 (deux verdicts,
  critères posés), B 3–5 · 7–11. Niveau et durée constants dans un verdict (6gen49 A, C ; 6gen50 A ; 6gen53 A :
  `sansCharge`). Écran : 6gen52 « P(Cⱼ ∣ S) » (`\mid`, comme le cours), 𝓑 calligraphique (`\mathcal`) en
  6gen50 et 6gen53 ; total de 6gen52 F « … euros » en KaTeX (le « € » dans `\text` n'est pas strict).
- **6e ch. 9 (lot E, papier de 6gen54–6gen57, notés, corrigé « comme au tableau », figure du lieu)** : adaptateur
  commun du ch. 7 `construireAdaptateurCombinatoire` réutilisé (ch. 7 et 8 inchangés) ; l'adaptateur provisoire
  `adaptateurLieux.ts` est supprimé. Brique `ui6e/corrigeLieux.ts` (sans `docx`) : `COURS_*` § 1, 2, 4, 5, 6 ; droite par
  un point et un vecteur normal `lignesDroiteNormale` (posée a(x − x₀) + b(y − y₀) = 0, puis simplifiée), par deux
  points `lignesDroiteDeuxPoints` (normal à premier coefficient positif) ; `lignesSysteme` / `lignesIntersection`
  (système entre accolades `{…}` sur UNE ligne — jamais coupé à son « = » —, combinaison « (1) × b₂ − (2) × b₁ » ou
  substitution, une transformation par ligne, noms d'équations au choix « (4) », « (5) ») ; `lignesSymetrique`
  (Q = 2H − P) ; `formatPapier(format)` : consignes d'écran SANS « (une par ligne) » pour les titres « Étape n — … »
  (local à ces adaptateurs : `REECRITURES` inchangé) ; `avecFigure`. Corrigés
  `generateurs6e/{pointsDroitesRemarquablesTriangle,cercles,lieuxGeometriquesParametres,methodeGeneratrices}/corrigeDetaille.ts`
  (une lettre par écran, un seul Piège, FIGURE = la chaîne SVG de l'écran, `figure6gen5x(e, toutes les phases)`, sous
  le dernier résultat — rien pour un lieu vide), branchés dans `App6gen54–57` par `config.corrigeDetaille` (validation
  ET fiche de puce). 6gen56 : l'instance porte ses paramètres tirés (`params`, ajout pur : mêmes tirages, mêmes
  `?code=`) ; C, m = 1 écrit « x² + y² + … » (plus de parenthèses). **Énoncés papier** = « On donne … » (données en
  prose, KaTeX en ligne) + UNE consigne sans méthode ni formule ni verdict : 6gen54 A milieux nommés, B « La
  bissectrice… coupe [AC] en I. Détermine… », C le PARAMÉTRAGE C(t) et k dans les données, D sommet et médianes,
  E « Détermine toutes les droites… (une équation de chacune, s'il y en a un nombre fini) », G massif / dalle placés,
  H source, miroir (ou bande) et point d'incidence ; 6gen55 « Donne des valeurs exactes. » partout, B « Détermine tous
  les cercles de rayon r… », G « Ces trois droites forment le triangle ABC » + inscrit ou exinscrit NOMMÉ par son
  angle ; 6gen56 l'équation / les points / les droites / le carré par ses sommets / la représentation paramétrique,
  consigne par sous-type (« S'il s'agit d'un cercle, donne son centre et son rayon. » ; D « … précise la partie de
  cette courbe réellement décrite ») ; 6gen57 (processus 3) la configuration en trois phrases, sans la technique
  d'élimination, + « Détermine une équation du lieu cherché, puis précise la partie de ce lieu réellement décrite. »
  Corrigé : équations SIMPLIFIÉES (6gen57 B « on simplifie le second facteur par g », C cercle par complétion),
  valeurs exactes, équation du cercle dans chaque famille de 6gen55, statut de chaque morceau justifié (singulier :
  génératrices confondues pour α = 0 ; parasite : système impossible ; propre : point d'intersection en fonction du
  paramètre), partie décrite par les coordonnées et le domaine. `reponsesAcceptees` : équations proportionnelles,
  formes développée / centre-rayon, autre méthode d'élimination, les DEUX orientations du carré (6gen54 G), points
  dans un ordre libre. `versionPapier` sur les quatre. **Regroupement a), b), c)** (`REGROUPEMENTS`, ligne = ce qui
  suit « On donne ») : 6gen54 A–F, 6gen55 tout (D : une consigne par axe ; G exinscrit : une par angle), 6gen56 tout
  (consigne « chaque équation » / « Dans chaque cas, … ») ; écartés : 6gen54 G et H (contexte propre), 6gen57
  (Transférer, configuration de trois phrases). **Profils** (aucun `calcul`, règle du 24/11) : `forme` = famille
  (6gen54 G et 6gen55 G : sous-type ; 6gen56 : sous-type, visible dans l'énoncé ; 6gen57 : configuration A, B, C, D1,
  D2, E — E par soustraction et par produit en croix ont le même énoncé papier) ; cas particuliers 6gen54
  `droiteAxe` (C, F, H : 29 %, 20 %, 20 %), 6gen55 `origineSurCercle` (A, 8 %) et `triangleRectangle` (E 34 %,
  G inscrit 38 %), 6gen56 `m1` (C, 18 %) et `centreOrigine` (A losange / différence, B carrés aux perpendiculaires,
  C, E perpendiculaires : ≈ 1 %) ; le triangle isocèle de 6gen54 B n'est jamais tiré (la bissectrice serait la
  médiane) : pas de cas. Verdicts JAMAIS dans le profil ; critères FIXES là où un verdict change le nombre d'écrans
  (6gen54 E, 6gen55 B, 6gen56 Apollonius, PA² + PB², carré des distances, C, D, parallèles, carré : `sansCharge`).
  **Niveaux mesurés** (250 tirages par variante) : 6gen54 A 1 · 6, B 3 · 6, C 3 · 8, D 3 · 8, E 3 · 6 (trois
  verdicts), F 2 · 8, G 3 · 8, H 2–3 · 6–8 (selon la longueur du système) ; 6gen55 A, C, D, E, F 3 · 8, B 4 · 8
  (trois verdicts), G 3 · 10, exinscrit 4 · 10 ; 6gen56 A 2 · 6 (différence 4 · 8), B 2–4 · 4–8 (groupes à verdict
  constants 4 · 8), C 3 · 6, D 3 · 6, E 2–3 · 6 ; 6gen57 5 · 12–14. **Finitions** : 6gen129 regroupé (ligne = la
  représentation paramétrique et son intervalle) ; aperçu de l'énoncé replié : les lignes de données à marge EN
  LIGNE (`<p style="margin: 4px 0">` d'`EcranCombinatoire`) se collaient (« y+4=0(BC) : … ») — `cadre.css`,
  écart « bloc suivant » en `!important` (12 px mesurés au lieu de 0, autres aperçus inchangés) ; cours § 1 et quiz
  6gen72 (thème 1) : 2 droites, 1 seule ((AB)) ou une infinité selon la position de P.
- **6e ch. 10 (lot E, papier de 6gen58–6gen63, notés, corrigé « comme au tableau », figure de la conique)** :
  adaptateur commun du ch. 7 `construireAdaptateurCombinatoire` réutilisé (ch. 7 à 9 inchangés) ; l'adaptateur provisoire
  `adaptateurConiques.ts` est supprimé. Brique `ui6e/corrigeConiques.ts` (sans `docx`) : `COURS_*` § 1–6, `ligneRacine`
  (« c = √50 = 5√2 »), `lignesC` (c² = a² ∓ b²), `lignesDiscriminant` / `lignesSolutions` (Δ, √Δ, racines exactes, milliers
  « 22\,500 »), `carreL` (« \left(\frac{6}{5}\right)^2 », jamais « \frac{6}{5}^2 »), `milliersDans`, `equationSubstituee`,
  `yMK`, `avecFigureConique` (la chaîne SVG de l'écran, toutes les phases fermées, bornée à 9 cm ; rien pour l'ensemble vide).
  Corrigés `generateurs6e/{identificationConiques,equationConiqueCaracteristiques,aireExcentriciteConique,intersectionsConiques,tangentesConique,proprietesOptiquesConiques}/corrigeDetaille.ts`
  (une lettre par écran, UN Piège, notations du cours réécrit : y² = 2px et p = dist(F ; d), |PF|, « loi des cosinus »,
  forme dédoublée en vérification, condition de tangence k² = a²m² + b² / a²m² − b² / a² − b²m²), branchés dans
  `App6gen58–63` par `config.corrigeDetaille` (validation ET fiche de puce). 6gen58 : règle des signes (cas dégénérés),
  complétion une transformation par ligne avec les VRAIS coefficients, forme réduite, a, b, c, foyers, asymptotes, foyer et
  directrice, droites (« y − k = ±(v/u)(x − h) ») ou point, famille C : condition v ≥ k (ou ≤) notée AVANT d'élever au
  carré, partie décrite (demi-conique en trait plein sur la figure). 6gen59 : a, c, b² justifiés, p = 2·SF ou P substitué.
  6gen60 : |PF| + |PF′| = 2a, 4c² sans c, cos θ par numérateur / dénominateur, aire exacte (≈ au centième), vérification
  b²·sin θ/(1 + cos θ) ; B : condition traduite (yP = b²/a et pentes égales ; loi des cosinus en B ; 2a²/c = k·2c), puis e².
  6gen61 : nature de Γ décidée par c < a ou c > a, droite (pente, médiatrice ou hauteur par un vecteur normal),
  substitution dans l'équation multipliée par le dénominateur commun, Δ, points vérifiés ; B : λ + A₂μ = B₂μ, cercle
  développé, centre et rayon. 6gen62 : pente par la dérivée de la branche (formule posée avec les nombres), forme
  dédoublée en vérification ; B condition sur k, comparaison aux asymptotes ; C équation en m, Δ et position de P
  (x²/a² + y²/b² comparé à 1) ; D système en α, β (sans fraction de fraction), trinôme en α, la seule solution α > 0,
  β > 0 ; E deux points de contact (forme dédoublée identifiée à y = mx + k), |k − k_d| comparés. 6gen63 : foyers,
  droite du rayon, trinôme, Δ, racines, point d'impact choisi par le SENS (l'autre point commun est toujours derrière la
  source : 0 / 25 000 tirages devant), propriété, droite (RF′) / (RF) / y = y_R et la demi-droite parcourue.
  **Énoncés papier** = la conique / les données (« On donne … », « Γ est la conique de centre O… ») + UNE consigne sans
  méthode ni verdict ; consigne IDENTIQUE pour toutes les natures d'une famille de 6gen58 (elle énumère les éléments
  selon le cas : la nature est le verdict) ; 6gen58 C « précise la partie de cette conique réellement décrite par Γ » ;
  6gen59 « Détermine la nature de cette conique, puis une équation… » (même axe, C) sinon « une équation de cette
  ellipse / parabole / hyperbole », plus d'avertissement « c'est le foyer qui… » ; 6gen61 la conique SANS sa nature
  (sommet + foyer : l'élève décide, audit I2), « … s'il y en a » ; 6gen62 B, C « s'il y en a », D la forme
  x²/α ± y²/β = 1 (α > 0, β > 0) dans la consigne, E « qui ne coupe pas Γ » dans les données ; 6gen60 (processus 3) en
  prose complète, cos θ = étape du corrigé ; 6gen63 (processus 3) miroir, foyer d'où part le rayon, sens et pente (ou
  droite parallèle à l'axe), « … précise la partie de cette droite que parcourt le rayon ». « Donne des valeurs exactes. »
  là où une racine peut apparaître ; décision 2 dans `reponsesAcceptees` (décimales acceptées si la calculatrice est
  autorisée). `versionPapier` sur les six ; aucune nouvelle `REECRITURES` (titres d'étape par `formatPapier`).
  **Regroupement a), b), c)** (`REGROUPEMENTS`, helper `simpleQ` = « Dans chaque cas, <question> ») : 6gen58 (« chaque
  équation » ; C : « Pour chaque équation, on note Γ la courbe qu'elle décrit. … »), 6gen59, 6gen60 A, 6gen61 (A et B),
  6gen62 ; écartés : 6gen60 B (condition propre à l'instance), 6gen63 (contexte propre, Transférer). **Profils** (aucun
  `calcul` : décider une nature, établir une équation, une tangente, un trajet — règle du 24/11) : `forme` = famille
  (6gen58 A1 / A2 / B / C ; 6gen59 famille-sous-type ; 6gen60 A / B-sous-type ; 6gen61 A-cercle|conique-droite / B ;
  6gen62 A-nature, B, C, D-nature-axe, E ; 6gen63 conique, parabole-mode) ; cas particuliers mesurés (5 000 tirages par
  variante) : 6gen58 `centreSurUnAxe` (B : 16–18 %), 6gen59 `sommetOrigine` (B : 0,7–1,0 % — tirage refait par BC, h, k
  dans [−5 ; 5] ; l'audit mesurait 50 %), 6gen60 `angleDroit` (A_k_2 seul : 17,5 %) et `excentriciteRationnelle` (« k
  carré parfait » élargi à toute e² carré parfait : abscisse 25,6 %, angle 54,6 %, directrices « carré parfait » 100 %,
  « irrationnel » 0 %), 6gen61 `droiteHorizontale` (14–44 % selon la variante, contre 14,6 % avant BC), 6gen62 et 6gen63
  aucun. Verdicts JAMAIS dans le profil ; critères FIXES par verdict (`sansCharge`) : 6gen58 par famille (A1, A2 3 · 8 ;
  B, C 4 · 10), 6gen59 même axe et C 3 · 8, 6gen61 A 4 · 10, 6gen62 B et C 4 · 8. **Niveaux mesurés** (300 tirages par
  variante) : 6gen59 axes perpendiculaires 3 · 7, deux sommets et D 2 · 6, B 3 · 8 ; 6gen60 3 · 8 (B : méthode 2) ;
  6gen61 B 4 · 10 ; 6gen62 A et E 2 · 6, D 3 · 6 ; 6gen63 4 · 9 (parallèle 3 · 9). Libellés pilotes et processus 3 de
  6gen60 / 6gen63 déjà remplis par BC (vérifié).
- **6e ch. 7, lots A, F, D (cours, démonstrations, quiz 6gen70 ; générateurs : autres agents)** : notation du
  cours fixée — $n$ éléments disponibles, $p$ choisis ($A_n^p$, $C_n^p$, $B_n^p$, $\Gamma_n^p = C_{n+p-1}^p$, $P_n = n!$),
  $k$ = rang d'un terme du binôme ou nombre de succès ($T_{k+1}$, $P(X=k)$, $C_n^k$ au § 3), $r$ = nombre de types
  ($n_1, \ldots, n_r$) ; les champs bruts (labels, badges, kickers, en-têtes) en Unicode (Aₙᵖ, Cₙᵖ, Γₙᵖ). Énoncés de
  démonstration PAR CLÉ pour les 57 blocs `exemple` / `exempleLibre` du chapitre (chapitre ajouté à
  `CHAPITRES_ENONCES_VERIFIES`), dont 12 démonstrations nouvelles (a)–(l) de l'audit : une démonstration dit QUOI
  démontrer, jamais la méthode (les deux preuves de la relation de Pascal ont le même énoncé). Banque « Formule »
  (`questionsFormules/niveau6e.ts`) réécrite : ids gardés, multinomiale rattachée au § 2, ajouts « au moins un de
  chaque type », simplification de factorielles, groupes non nommés, anagrammes, bloc, complément,
  inclusion-exclusion, terme indépendant, chemins, séquence exacte ($\frac{1}{A_n^p}$, § 5). Questions de
  compréhension : celle de la séquence exacte suit le cours au § 5 ; § 6 : « pourquoi $N_k = C_n^k$ ». **Séquence
  exacte sans remise déplacée au § 5** (décision) : le générateur 6gen48 (famille B) et son entrée pilote restent au
  § 6 (carte : « … la séquence exacte sans remise vue au § 5 ») ; le thème vrai/faux `probabiliteHypergeometrique`
  reçoit les 10 affirmations de séquence exacte (libellé « Probabilité hypergéométrique et séquence exacte »),
  `binomialeSequence` (« Probabilité binomiale ») 10 nouvelles ($N_k = C_n^k$, somme par le binôme, avec / sans
  remise, symétrie pour $p = 0{,}5$). Quiz : verdict T1 n° 10 réécrit (« vaut 504, car 0 interdit partout »), plus
  aucun grand calcul (formules sans valeur à recalculer, ou une seule opération), « chapitre 7 », 18 V / 17 F dans
  chacun des 6 thèmes, `nombreExercices` = `nombreQuestions(theme)` (`etendueNombreQuestions` pour l'accueil).
- **6e ch. 8, lots A, F, D (cours, démonstrations, table de Φ, quiz 6gen71 ; générateurs : autres agents)** :
  notation du cours fixée — $\mathcal{B}(n\,;p)$ (calligraphique, décision 4), $\mathcal{N}(\mu\,;\sigma)$ avec
  $\sigma$ = écart-type (dit dans la définition), $C_n^k$, Bayes en $C_1, C_2, C_3$, $S$, $P(C_j)$, $P(S\mid C_j)$,
  $P(C_j\mid S)$ (plus de $q_i$ / $r_i$) ; champs bruts en Unicode (𝓑(n ; p), 𝒩(μ ; σ), Cₙᵏ, P(Cᵢ)). **Table de Φ**
  (décision 1) : `lib/tablePhi.ts` est la SEULE source — `LIGNES_TABLE_PHI` (0,0 à 3,4) × `COLONNES_TABLE_PHI`
  (0,00 à 0,09), valeurs `phiExact` (série de erf, 1e-12) arrondies à 4 décimales (identiques à `math.erf` de
  Python, 350 / 350) ; `arrondirZ` (z au centième), `phiTable(z)` (lecture, symétrie pour z < 0, dernière case
  au-delà de 3,49), `lectureInverse(p)` (case la plus proche ; à égalité, les DEUX z : 0,95 → [1,64 ; 1,65], et le
  cours prend le milieu 1,645 ; p < 0,5 : lecture de 1 − p puis changement de signe), `tablePhiHtml()` (HTML
  autonome à styles en ligne, deux demi-tableaux pour une page A4). **Fusion avec le lot C (25/11)** : les deux
  lots avaient créé `lib/tablePhi.ts` — un seul fichier, une seule `TABLE`, les deux API gardées (celle des
  générateurs `phiExacte`, `phiInverse`, `valeurTablePhi` (case de |z|, sans symétrie), `lignesTablePhi`,
  `lectureInverseTable` (tolérante : les deux cases qui encadrent p) est vérifiée identique à l'ancienne sur
  14 000 entrées). Deux composants, deux usages : générateurs `entrainement/components/TablePhi.tsx`
  (repliable, classes `.table-phi*` sous `.entrainement`) ; cours `components/TablePhi.tsx` (`surligner`,
  `compact`, `legende`, colonne z collante, défile dans son cadre à 390 px, classes `.table-phi-cours*` —
  jamais `.table-phi`, réservée au générateur) ; cours : bloc `tablePhi` (§ 6, avec la méthode « Lire la
  table ») ; papier : `export/annexesPapier.ts::annexeTableNormale()`
  — branchée par le lot E (une seule fois par document, quand un item déclare en avoir besoin). Conditions
  d'approximation présentées comme des CONVENTIONS du cours : normale $n>30$ et $0{,}3<p<0{,}7$, Poisson
  $n\geq30$, $p\leq0{,}1$, $np\leq15$ ; correction de continuité enseignée (décision 2 : tableau des 4 cas, exemples
  « 100 lancers » $P(X\leq55)\approx\Phi(1{,}1)=0{,}8643$, exacte $0{,}8644$, sans correction $0{,}8413$). Énoncés
  de démonstration PAR CLÉ pour les 45 blocs `exemple` / `exempleLibre` du chapitre (chapitre ajouté à
  `CHAPITRES_ENONCES_VERIFIES`), dont 15 démonstrations (D1–D14 de l'audit, D5 en deux : n = 3 et E = np
  général). Banque « Formule » (`questionsFormules/niveau6e.ts`) : ids gardés, 28 questions (aX + b, densité,
  F continue, somme ou intégrale, uniforme et retrouver a et b, table de Φ, 2Φ(k) − 1, règle empirique,
  correction de continuité, récurrence et λ de Poisson). Quiz : « chapitre 8 », Q1–Q3, 15,87 %, cumuls de
  Poisson, plus de grand calcul (« sachant que… »), 6ᵉ thème `densiteUniformeContinue` (§ 3 à § 5, ajouté au
  pilote sur la section `variablecontinue`), 18 V / 17 F par thème, `nombreExercices` = `nombreQuestions(theme)`.
- **6e ch. 9, lots A, F, D (cours, démonstrations, quiz 6gen72 ; générateurs : autres agents)** : énoncés de
  démonstration PAR CLÉ pour les 48 blocs `exemple` / `exempleLibre` (chapitre ajouté à `CHAPITRES_ENONCES_VERIFIES`),
  dont 19 démonstrations ; énoncés sans méthode ni repère imposé (« Démontre que les diagonales d'un parallélogramme se
  coupent en leur milieu. », « … et précise la partie réellement décrite »), segments OUVERTS ]AD[ / ]BC[. Corrigés de
  compréhension : aire variable (symétrie par rapport au point d ∩ (AB)), seuil $\frac{AB^2}{2}$ contre 0 pour PA = k (trois
  régimes dans les deux cas). Banque « Formule » réécrite (ids gardés ; angle, G, hauteur / médiatrice, Euler, aire,
  cercle / point / vide, 2 / 1 / 0 centres, corde, tangent à un axe, exinscrit, position, tangente en T,
  PA² − PB² = k, Apollonius centre et rayon, bissectrices, angle droit, carré / octogone, statuts des morceaux,
  tan 2α, identités). Quiz 6gen72 : verdicts faux corrigés (thème 4 : cercle α / 2α privé de points, (2k ; 0) exclu,
  centre de gravité privé du point du triangle aplati ; thème 3 : droite privée de (0 ; 1), demi-parabole, « lorsque
  c'est un cercle », 4c atteint sur tout le carré ; thème 1 : symétrie par rapport au point), grands calculs remplacés
  par une seule vérification, majuscules d'insistance retirées (aussi « ET », « DU »…), 5ᵉ thème
  `methodeDemonstrationLieuParametrique` (§ 3, « démontrer un lieu », § 6), ajouté au pilote sur DEUX sections
  (`methode-generale-demonstration` et `lieu-parametrique` ; `piocherIndices` évite les doublons entre lignes du même
  thème), 18 V / 17 F dans chacun des 5 thèmes, `nombreExercices` = `nombreQuestions(theme)`. **Affichage des
  justifications** (audit Q3) : la cause commune — `.triangle-quelconque-aide` / `.aide-5e` sont des conteneurs flex,
  chaque fragment devenait une colonne — était déjà corrigée sur les 8 panneaux de quiz du 6e (un seul `<span>`,
  `dcda4bd`, 20/11) ; les panneaux 4e / 5e passent un `<p>` ou une chaîne unique. Vérifié : 5 thèmes joués en entier
  (iPhone 13), un seul enfant dans le conteneur, 0 colonne.
- **6e ch. 10, lots A, F, D (cours, démonstrations, quiz 6gen73 ; générateurs : autres agents)** : énoncés de
  démonstration PAR CLÉ pour les 35 blocs `exemple` / `exempleLibre` (chapitre ajouté à `CHAPITRES_ENONCES_VERIFIES`),
  dont 18 démonstrations ; énoncés autosuffisants (foyers, $a$, $b$, $c$ et conditions de signe rappelés : « Démontre que
  l'ellipse de foyers F(c ; 0) et F'(−c ; 0), ensemble des points dont la somme des distances aux foyers vaut 2a
  (a > c > 0), a pour équation… »), convention unique $y^2=2px$, $p=\mathrm{dist}(F\,;d)$. Corrigés de compréhension :
  `\text{dist}`, intersection droite–conique de degré 1 ou équation dégénérée, démonstrations optiques. Banque
  « Formule » (`questionsFormules/niveau6e.ts`) : ids gardés, 26 questions, plus aucune question « recopie » (hyperbole
  d'axe focal vertical, $xy=k$, équation depuis foyer + directrice + $e$, $(y-k)^2=2p(x-h)$, cas dégénérés, $a-ex$,
  périhélie / aphélie, $b^2\tan\frac{\theta}{2}$, $k^2=a^2m^2\pm b^2$, $\frac{D^2}{16h}$). Quiz 6gen73 : 2 points
  (plus de « codes »), Q3 (une justification = un seul bloc), majuscules d'insistance et grands calculs retirés,
  7ᵉ thème `excentriciteReduction` (§ 2 : excentricité, directrices, réduction, cas dégénérés) ajouté au pilote sur la
  section `excentricite` à côté de `equationDepuisCaracteristiques` (libellés distincts), 18 V / 17 F dans chacun des
  7 thèmes (245 affirmations), `nombreExercices` = `nombreQuestions(theme)` (accueil de `App6gen73` calculé). Vérifié
  dans le vrai pipeline (`evaluationLocal`, dossier `afd-6e10/docs.cjs`) : 18 démonstrations, 26 « Formule », 245
  vrai/faux en évaluation (2 séries, aménagée, corrigé, grille) et feuille, Word copie / corrigé / grille : 0
  `katex-error`, 0 `$`, 0 `**`, 0 `undefined` / `NaN`.
- **5e ch. 6, lot AF (cours, démonstrations, compréhension, « Formule », quiz 5gen82 ; générateurs : agents H1 / H2)** :
  énoncés PAR CLÉ pour les 23 blocs `exemple` / `exempleLibre` (chapitre ajouté à `CHAPITRES_ENONCES_VERIFIES`), dont
  7 démonstrations ; les figures n'existent pas sur papier, les énoncés donnent donc les données en couples ou en
  listes (quatre nuages, cinq nuages décrits en mots). 12 questions de compréhension (2 par section), banque
  « Formule » de 20 questions (`questionsFormules/niveau5e.ts`, dont seuils de r, |r| = √R², a = Cov/V(x), x′ = kx + c).
  Quiz 5gen82 (`generateurs5e/quizStatDeuxVariables5e/`, patron de 5gen43) : 6 thèmes × 35, 18 V / 17 F, aucun grand
  calcul (au plus une moyenne de trois nombres ou une évaluation de y = ax + b), pas de majuscules d'insistance,
  `nombreExercices` = `nombreQuestions(theme)`, banque branchée dans `lib/banquesVraiFaux.ts`, thèmes dans
  `QUIZ_THEMES_EVALUATION_PILOTE` (`quizChapitre: 6`), carte dans `recap.entrainement`. Vérifié : contrôle de la banque
  (`scratchpad/af-5e6/checkq.mjs` : KaTeX strict, $ pairs, notation clavier, majuscules, doublons, « Vrai : » / « Faux : »
  cohérents) ; les 6 thèmes joués en entier sur iPhone 13 (35 questions, 0 répétition, dénominateur 35, 0 débordement,
  0 erreur) ; documents réels (`evaluationLocal`, `scratchpad/af-5e6/docs.cjs`) : 7 démonstrations, 20 « Formule »,
  12 compréhension, 210 vrai/faux en évaluation (2 séries, aménagée, corrigé, grille) et feuille, Word copie / corrigé /
  grille : 0 `katex-error`, 0 `$`, 0 `**`, 0 `undefined` / `NaN`, 0 débordement à 820 et 1 280 px.
- **5e ch. 6, lot H1 (5gen76, 5gen77, 5gen36–5gen38, nouveaux, notés)** : socle `AppEcransTrigo` sans modification ;
  modules communs `core5e/stat2vLotH1.ts`, `contextesStat2vLotH1.ts` (7 séries réelles), `petitesSeriesLotH1.ts`,
  `ui5e/figureNuageLotH1.ts`, `ecrituresStat2vLotH1.ts` (renvois « (cours, § n) » des corrigés), lecture
  `moteur5e/lectureStat2vLotH1.ts` (trop arrondi refusé sans tentative) ; 5gen37 / 5gen38 en profils `exacte` (à la main) /
  `calculatrice`. Détail : section « 5e ch. 6, lot H1 — 5gen76, 5gen77, 5gen36–5gen38 » plus bas.
- Consigne globale autosuffisante : ajouter ce que l'écran donnait ailleurs (modèle y(t) = k/(1+a e^{−rt})
  pour la logistique, discussion « a > 1 / 0 < a < 1 », précision d'arrondi…).

## Mise en page (`export/assemblerEvaluationHtml.ts`)

Document A4 à largeur fixe (`body` 21 cm, viewport `width=820` : le téléphone dézoome au lieu de
réagencer ; en impression le body reprend la largeur imprimable). Formules display qui défilent dans
leur bloc, `overflow-wrap: anywhere` dans les blocs. Corrigé : une question longue se coupe ENTRE deux
étapes (`.question:has(.correction-bloc)`, `.corr:has(.etape-titre)`), jamais de page blanche.
Énoncé : une question à une ou deux figures reste d'un bloc (sinon son texte restait seul en bas de
page) ; seules les questions à trois figures ou plus (`classeFigures` → `.figures-multiples`) se
coupent entre leurs figures. Les SVG internes de KaTeX (racines, flèches : largeur en `em`/`%`) ne
comptent pas comme figures (`balisesFigures` ; trois racines carrées faisaient une question « à trois
figures »).

Décisions de l'utilisateur (maquettes validées, lots A1–A4) :
- **Cartouche (école, adresse, professeur)** : plus de constantes — `EnTeteEvaluation.cartouche`
  (école choisie dans le panneau + nom du profil, comptes professeurs : `.claude/rules/comptes.md`),
  rendu par `export/cartouche.ts` (copie, corrigé, examen, Word ; textes échappés, morceau vide =
  rien). Absent → `CARTOUCHE_DEFAUT` (anciennes valeurs), documents identiques à avant.
  **Logo FACULTATIF de l'école** (27/11/2026, migration 0012, `.claude/rules/comptes.md` « Premiers pas et logo de
  l'école ») : `CartoucheEcole.logo` (data URL PNG / JPEG / WEBP validée par `cartouche.ts::logoCartouche`, même motif que
  la contrainte SQL) → `assemblerEvaluationHtml.ts::logoHtml` / `classeLogo` à GAUCHE de l'en-tête de la copie et du corrigé
  (`.cartouche.avec-logo` : une colonne de plus), de la feuille (`.tete`), des aménagées (`.tete-am`, 1,7 cm), des grilles
  (`.tete-grille`) et de l'examen ; hauteur fixe 1,5 cm, 4 cm de large au plus ; CSS `STYLE_LOGO` ajoutée par `documentHtml`
  SEULEMENT si le corps contient un logo. Word (`evaluationDocx.ts::logoDocx` / `avecLogoDocx`) : en-tête dans un tableau sans
  bordure, logo dans la colonne de gauche (57 × ≤ 151 px ; un WEBP redessiné en PNG), copie, corrigé, grille, examen.
  Évaluation blanche (élève) : jamais de logo (pas de cartouche). **Sans logo (ou logo invalide) : documents identiques
  octet pour octet** — vérifié contre f88341d : 52 documents (évaluation 2 séries + aménagée + corrigé + grille, feuille +
  aménagée, examen, remédiation ; avec et sans cartouche), HTML identiques (hors polices KaTeX inlinées par le Vite de
  contrôle), Word identiques pièce par pièce hors `docProps/core.xml` (dossier de travail `suite-P/docs.cjs`).
- **Points d'une sous-question / affirmation dans une colonne à droite** (`.sq-pts` : texte en
  `flex: 1`, points `white-space: nowrap` ; colonne `td.pts-col` dans un tableau regroupé), jamais en
  fin de phrase où ils passaient seuls à la ligne. Copie, aménagée et copie Word (taquet droit).
- **Plus de MAJUSCULES d'insistance sur papier** (« la formule CONFIRMÉE », « ne change PAS ») :
  règle GLOBALE `export/majusculesPapier.ts`, appliquée par `fragmentsVersHtml` et
  `fragmentsVersRunsDocx` à TOUT texte imprimé (énoncé, consignes, corrigé, barème, vrai/faux,
  questions ouvertes ; HTML et Word), y compris les adaptateurs non enveloppés par `versionPapier`.
  Jamais dans les formules. Noms de points (ABC, (DEG), angle ROI₁), permutations (RBB, SSÉÉÉ), sigles
  (SOX, SOH-CAH-TOA, ASA, IPP, PGCD) et chiffres romains intacts — règles et mesure détaillées en tête
  du fichier. Un nouveau sigle ou mot-objet en capitales → l'ajouter à `SIGLES` ; une insistance
  courte (3–4 lettres) non reconnue → `MOTS_COURTS`. Re-mesurer sur un corpus (tous les adaptateurs,
  banques vrai/faux, questions ouvertes) : aucun nom de point ne doit apparaître dans les transformés.
- **Pied de page** sur chaque page (boîtes de marge `@page`, `stylePied`) : copie et aménagée
  d'évaluation « **Série A** · Nom : … » à gauche (la série en gras via `@bottom-left-corner` — une
  boîte de marge n'a qu'un style), « page n / N » à droite ; **corrigé et grille d'évaluation**
  (documents du professeur, `stylePied(…, avecNom = false)`) : « **Série A** » à gauche, sans
  « Nom », « page n / N » à droite ; feuille d'exercices (énoncé, « Je vérifie » et corrigé détaillé
  forment UN document) et aménagée de la feuille : **nom du professeur** à gauche, « page n / N » à
  droite (décision de l'utilisateur ; nom du profil connecté, sinon « M. Hamwi » de `CARTOUCHE_DEFAUT` :
  la feuille est publique). Le nom figure aussi dans l'en-tête de la feuille (ligne « Professeur » sous
  Nom / Classe / Date ; aménagée : « Professeur : … » sur la ligne d'identité). Marge basse 1,5 cm.
  Firefox ignore les boîtes de marge. Vérifié (PDF A4 d'une évaluation 2 séries + feuille, Chromium) :
  pied sur chaque page (corrigé 7 / 7, grille 2 / 2, feuille 10 / 10 dont « Corrigé détaillé »),
  0 collision corps / pied (`pdftotext -bbox`).
- **Encadré « Consignes »** en tête de la copie d'évaluation et de l'aménagée (après le tableau des
  résultats) : « Réponds sur une feuille à part… ne rapporte pas tous les points. » + calculatrice
  autorisée/interdite + « Durée : n minutes. » seulement si `afficherDuree`. Jamais sur la feuille
  d'exercices. Même texte dans la copie Word (`TEXTE_CONSIGNES`).
  **Consignes supplémentaires de l'évaluation** (demande de l'utilisateur, comme l'examen) : le champ
  « Consignes supplémentaires (une par ligne) » du panneau s'affiche aussi pour le document
  « Évaluation » (bloc « Consignes de l'évaluation », même place que les réglages de l'examen ;
  absent en feuille d'exercices ; même état React : le texte est gardé en passant d'Examen à
  Évaluation). Plan : `EnTeteEvaluation.consignesSupplementaires` (texte tel que saisi, tirets
  typographiques gardés), écrit SEULEMENT s'il n'est pas vide ; `enteteSerie` le passe aux documents
  en lignes (`EnteteEvaluation.consignesSupplementaires`, ni en feuille ni en examen — l'examen garde
  `examen.consignesSupplementaires`). Rendu : une puce par ligne après les consignes par défaut,
  `$…$` en KaTeX, dans la copie et l'aménagée (`consignesSupplementairesHtml`, partagée avec
  l'examen ; CSS `STYLE_CONSIGNES_SUP` ajoutée SEULEMENT quand il y en a) et la copie Word
  (`pucesConsignesDocx`, partagée avec l'examen : paragraphes au même cadre) ; corrigé et grille :
  rien. Sans consigne : copie, aménagée et Word identiques à avant (vérifié octet par octet ; seul
  le compteur global `docPr id` des images Word avance pour les documents générés APRÈS une copie
  qui a une formule de plus dans la même page — contenu identique).
- **Liste de données affichée** (« Données : \text{…},\ \text{…} », 6gen44/46/48) : une formule
  display ne se coupe jamais et sortait à 30 % de sa largeur ; une formule affichée de niveau 0
  découpable à ses « ,\ » / « ;\ » et longue (> 45 caractères visibles) est rendue en formules EN
  LIGNE séparées par leurs virgules (`formuleAfficheeHtml`, `genererFeuilleExercicesHtml.ts`).

## Couleurs des compétences (décision de l'utilisateur, 22/11/2026)

1 Connaître = **vert sarcelle** (le plus clair), 2 Appliquer = **bleu franc** (clarté moyenne),
3 Transférer = **rouge bordeaux** (le plus foncé) — avant : `--sky` / `--accent` / `--plan`, Connaître et
Transférer se confondaient. Teinte ET clarté différentes (≈ 13 à 15 points de L* d'écart, lisibles en
niveaux de gris, en deutéranopie et en protanopie) ; le numéro reste dans la pastille, le nom de la
compétence est toujours écrit.
- **Site** : jetons dédiés `--proc1…3` (pastille, barre, point), `--on-procN` (texte posé dessus),
  `--procN-ink` (texte sur la page ou sur `--procN-soft`) dans `index.css`, clair et sombre ; JAMAIS
  `--sky`, `--accent`, `--plan`, `--good`, `--bad` pour une compétence (ils gardent leurs autres usages).
  Clair : `#0c828a` / `#1d52a8` / `#67152e`, encres `#05585e` / `#133f87` / `#60132a`, blanc dessus
  (4,6 / 7,4 / 12,2:1). Sombre : `#7be0df` / `#77a9f3` / `#c1628b`, encres `#98e4e3` / `#a7c9fc` /
  `#e6afc4`, texte `#10161d` dessus (11,8 / 7,6 / 4,7:1). Usages : `.conc-pc-N`, `.conc-rep-seg-N`,
  `.conc-barre-pN`, `.conc-legende-pN` (panneau, réglages Compétences / Répartition d'examen, assistant
  élève qui réutilise `ReglageCompetences`), `.coffre-pN` (fiche du coffre). Le texte posé sur une
  pastille ou un segment vient de `--on-procN` (l'assistant élève, hors `.conc`, n'avait pas de couleur
  de texte : l'ancien `--conc-on-pc` a disparu).
- **Onglet « S'entraîner » du chapitre** (27/11/2026) : chaque carte porte ses pastilles « 1 · Connaître » / « 2 · Appliquer » /
  « 3 · Transférer » (`components/PastillesCompetences.tsx`, `.pastille-competence-N`, jetons `--procN`), lues dans
  `lib/competencesGenerateur.ts` depuis `lib/generateursPilote.ts` (table `GENERATEURS_EVALUATION_PILOTE` sortie
  d'`evaluationPayload.ts`, qui la réexporte, pour ne pas charger le registre des évaluations dans la page de chapitre ;
  processus absent = 2 ; un quiz vrai / faux hors table = Connaître). La feuille de l'élève (« exercice par exercice »)
  affiche le code du générateur (`.eleve-type-gen`, ex. « 5gen14 ») devant la compétence.
- **Documents** : seule source `export/couleursProcessus.ts` (valeurs CLAIRES du site, `trait` / `encre`,
  `CSS_VARIABLES_PROCESSUS` pour le HTML, `couleurProcessusDocx` pour le Word). Couleur seule, textes et
  mises en page inchangés : bandeau « Processus n — … » (filet + titre ; copie, corrigé, blanche), en-têtes
  du tableau « Points » / « Mon score », étiquette « notion · compétence » de la feuille, résumé et
  « Question n · compétence » de la grille, examen par processus (ouverture de partie, en-têtes du
  tableau des parties), examen par chapitre (étiquette de compétence des questions). Le reste de la
  charte papier (`--accent` #1d5b8f : surtitres, consignes, étapes du corrigé) ne change pas.

## Options du document (cases du panneau, `EnTeteEvaluation`)

Toutes décochées par défaut ; un plan enregistré sans le champ se recharge avec « non ».

- **« Joindre le formulaire du chapitre en annexe »** (`joindreFormulaire`) : une page « Annexe —
  Formulaire : <chapitre> » à la FIN de la copie d'évaluation et de l'aménagée ; dans la feuille
  d'exercices, JUSTE APRÈS L'ÉNONCÉ, avant « Je vérifie » et le corrigé (décision de l'utilisateur :
  l'élève la consulte sans feuilleter le corrigé) — jamais dans le corrigé ni la grille. Une annexe par chapitre du
  plan qui a un `formulaire`, dans l'ordre du plan. Rendu `export/annexesPapier.ts::annexeFormulaire`
  (RichText → KaTeX, deux colonnes comme le « Formulaire seul » du site, une seule colonne dans
  l'aménagée).
  **Mécanisme générique d'annexes** : `AnnexeDocument` (`assemblerEvaluationHtml.ts`), liste
  construite par `evaluationLocal.ts::annexesDuDocument(plan, items)` et passée aux trois
  générateurs. Seconde annexe déjà décidée : la table de la loi normale Φ, ajoutée seulement si au moins
  une question du document en a besoin — **branchée (6e ch. 8, lot E)** : `annexeTableNormale()` (`annexesPapier.ts`,
  table complète de `lib/tablePhi.ts`, deux demi-tableaux, règle de lecture) ajoutée UNE fois par
  `annexesDuDocument` dès qu'un item (ou une ligne d'un groupe a), b), c)) porte `besoinTablePhi` (posé par
  `itemExercice` depuis `AdaptateurFeuilleExercices.besoinTablePhi`, booléen ou fonction de l'instance), APRÈS
  les formulaires : copie d'évaluation, aménagée, feuille d'exercices (juste après l'énoncé), évaluation
  blanche, examen (copie et aménagée) ; jamais le corrigé ni la grille ; indépendante de la case « formulaire ».
  **Word** : la copie (évaluation et examen) reçoit la même table en dernière page (`export/tablePhiDocx.ts` :
  titre « Annexe — Table de la loi normale centrée réduite », règle de lecture, tableau 35 × 10 à 8 pt,
  `copieDemandeTablePhi`). Sans question concernée : liste d'annexes inchangée, items sans le champ —
  vérifié avant / après sur trois plans figés (6gen117 seul ; 6e ch. 7 évaluation ; 6e ch. 7 examen) :
  60 HTML identiques hors polices KaTeX inlinées, Word identique hors largeur des formules rasterisées (les
  deux variations viennent du chargement des polices, voir « Piège d'outil » du regroupement). Déclarants :
  6gen51 A–D (lot E ; E, règle empirique, non), 6gen116, 118, 119, 120, 122 « symétrie / continuité » (lot H2).
- **« Économie de papier (deux colonnes) »** (`deuxColonnes`) : copie d'évaluation et énoncé de la
  feuille d'exercices seulement. Page nommée `@page compacte` (marges 0,9/1,2/1,4 cm, pour que
  « Je vérifie », le corrigé et les annexes gardent leurs marges), énoncés en deux colonnes
  (`STYLE_DEUX_COLONNES`). Cartouche, tableau des résultats et consignes pleine largeur ; les
  bandeaux de processus sont DANS la première question de leur processus (jamais seuls en bas de
  colonne). Règles mesurées sur des documents réels :
  - chaque exercice / question est un **inline-block** monolithique : avec `break-inside: avoid`
    seul, Chromium coupait une question entre deux colonnes quand la rangée commençait en milieu de
    page (sous une question pleine largeur) ; `orphans`/`widows` à 1 sur le conteneur, sinon deux
    questions (deux « lignes ») restaient dans la même colonne au lieu d'équilibrer ;
  - une figure est réduite à la largeur de la colonne (`svg[viewBox]` : `max-width: 100%`,
    `height: auto`) ; au-delà d'un seuil de largeur d'origine — 380 px pour la copie, 260 px pour la
    feuille (le QR code laisse ≈ 225 px au texte) — la question occupe toute la largeur
    (`.pleine-largeur`, `column-span: all`), comme les questions à trois figures ou plus ;
  - formule display trop large pour la colonne : passe à la ligne entre ses termes
    (`white-space: normal` sur `.katex`) ; QR code réduit à 52 px dans la feuille.
  JAMAIS pour la version aménagée, le corrigé, la grille ni la page « Je vérifie ».
- **Word** (`export/evaluationDocx.ts`, boutons « Word » du panneau sur la copie, le corrigé et la
  grille ; `evaluationLocal.ts::genererDocxDepuisPlan(plan, lettre, 'copie' | 'corrige' | 'grille')`) :
  même contenu que le HTML. Formules en images PNG (KaTeX rasterisé, comme la copie l'a toujours
  fait : `docx` n'écrit pas d'équation Word native) ; figures (`enteteHtml`, `figureHtml` du
  corrigé, blocs `html`) rasterisées en PNG. Pied de page Word (`piedDocx`) : copie « Série **A** ·
  Nom : … », corrigé « Série **A** · Corrigé · document du professeur », grille « Série **A** · Grille
  de correction · ne pas distribuer aux élèves », « page n / N » (champs PAGE / NUMPAGES) au taquet
  droit — mention courte pour que le numéro ne passe jamais à la ligne. Pas d'annexe
  formulaire ni de deux colonnes en Word.

## Grille de correction plus rapide (décision de l'utilisateur)

Grille HTML ET Word, évaluation ET examen ; jamais sur la copie ni le corrigé. Logique pure partagée
`export/grilleCorrection.ts` (testable seule) ; CSS `STYLE_GRILLE` ajoutée à la SEULE grille (le CSS
commun ne change pas : copie, corrigé, aménagée, feuille identiques octet pour octet). Le reste de la
grille ne change pas (en-tête et résumé par processus, « Réponse : … » de chaque question, règle « une
erreur n'est pénalisée qu'une fois », codes, pied « Série A · page n / N », couleurs).
- **A. Page « Réponses — Série A »** juste sous l'en-tête de la grille, puis saut de page avant le
  détail (`.rep-page`, Word : paragraphe `pageBreakBefore`). Une entrée par question, numérotée comme
  la copie (mêmes items, `itemsNumerotes` / parties de l'examen), points à droite :
  `reponsesDeLaQuestion` — même source que l'en-tête de la question (`bareme.reponseFinale`, sinon
  `reponseBreve`) ; vrai/faux regroupé : une ligne par affirmation (« a) Vrai 1 ») ; question
  regroupée : une ligne par a), b), c) avec la réponse et les points de SA ligne ; question ouverte
  (formule, démonstration) : le corrigé s'il est court (≤ 560 px estimés), sinon « Voir le détail de
  la question n ». Colonnes (`colonnesReponses`, plus longue réponse estimée par `largeurFragments`) :
  3 si ≤ 140 px, 2 si ≤ 255 px, sinon 1 ; colonnes CSS équilibrées, une question jamais coupée. Word :
  une cellule de tableau sans bordure par colonne, remplie de haut en bas. Examen : un bloc par partie
  (« Partie I · titre », points de la partie).
- **B. Question regroupée en tableau** (`segmentsDuGroupe`) : les critères du groupe (rattachés à la
  lettre de leur ligne par `baremeDuGroupe`) sont séparés en libellé générique + valeur
  (`separerCritere` : premier « : » d'un fragment de TEXTE, jamais dans une formule — « Factorisation
  correcte : x(x + 4√3) = 0 » → « Factorisation correcte » | « x(x + 4√3) = 0 » ; critère réduit à une
  formule → libellé « Résultat » ; sans « : » → libellé entier, pas de valeur). Signature d'une ligne
  = suite (étape, libellé). Lignes de même signature (au moins deux) → UN tableau : une rangée par
  critère (« Étape 2 — Factorisation correcte »), une colonne par ligne a), b)…, dans chaque case la
  valeur propre à la ligne et ses points (`pointsCriteres` du groupe, inchangé), rangée « Total » par
  colonne (= points de la ligne) ; une valeur identique dans toutes les colonnes reste dans le
  libellé. Signatures différentes (variantes différentes, valeurs dans le libellé sans « : », ex.
  gen50 « Division par 4… ») : un tableau par signature, une ligne seule dans sa signature garde la
  liste d'avant (« e) Étape 1 … ») — chaque critère est dans exactement un segment, rien n'est perdu.
  Largeur : colonnes estimées (`largeurColonneTableau`, valeur + 46 px) ; au-delà de 660 px moins le
  libellé, coupe en blocs de colonnes équilibrés (`blocsDeColonnes`, libellé répété ; 5 colonnes →
  3 + 2), libellé élargi jusqu'à sa largeur naturelle quand il reste de la place
  (`largeurLibelleBloc`) ; Word : mêmes blocs, rangées insécables, en-tête répété.
- **C. Listes** : « Erreurs fréquentes » puis une erreur par ligne, son coût (« −0,5 », « 0 pt sur
  l'étape 3 », « moitié des points sur l'étape 3 ») aligné à droite (au plus 42 % de la largeur, plus
  de flèche « → ») ; « Accepter » : une réponse acceptée par ligne. Word : tableau sans bordure à
  deux colonnes (68 % / 32 %).
- **Vérifié** (documents réels, `construirePlan` → `genererDocumentsDepuisPlan`, scénarios `docs.cjs`
  4e ch. 2, 5e ch. 1/2/3, 6e ch. 5/3/1, 4e mixte, plan sans groupe ; évaluation 2 séries, examen par
  chapitre à total fixé et par processus en deux colonnes, Word de la grille ; outils du chantier
  `verif.cjs`, `debord.cjs`, `nonreg.cjs`, dossier de travail) : numérotation Réponses = copie =
  détail, points des lignes = points de la copie, réponses = « Réponse : … » de chaque question,
  colonnes des tableaux : somme des cases = total = points de la ligne, nombre de critères = grille
  d'avant (16 grilles, 0 défaut) ; 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error` ; PDF A4 et
  Word (LibreOffice) relus. Non-régression (même plan, code d'avant / d'après) : copie, corrigé,
  aménagée, feuille et Word copie / corrigé identiques (8 / 11 documents par évaluation ou examen,
  seules les grilles changent ; feuille 2 / 2).

## Points pré-remplis du panneau (décision de l'utilisateur)

Panneau des évaluations et des examens (pas la feuille d'exercices, qui n'a pas de points). Règle
(`lib/pointsAutomatiques.ts`, pur) :
- **exercice** : points par exercice = durée estimée de SA variante arrondie à la minute — la valeur
  du repère « ≈ m min » de la rangée (`estimationVariante` / `dureeEstimeeVariante`, même cache, mêmes
  réglages de rangée : calculatrice, paramètres décochés) — ÷ 2, demi-point, bornée entre 1 et 8
  (`pointsDepuisDuree` ; « ≈ 7 min » → 3,5 ; ≥ 16 min → 8). Générateur pas encore noté : même règle
  sur sa durée provisoire (`dureeMinutes`). Calcul paresseux respecté : une rangée choisie calcule sa
  durée tout de suite (comme la durée de l'en-tête), une rangée pas encore choisie garde sa valeur
  enregistrée (4) jusqu'à ce que son repère soit calculé, puis affiche la valeur automatique
  (`useEstimationsCalculees` : le champ se re-rend à chaque estimation mise en cache, sans re-rendre
  tout le panneau) ;
- **vrai/faux** 1 pt par affirmation, **formule** 1 pt, **compréhension** 2 pts (valeur d'avant) ;
- **démonstration** (choix fait) : ≈ 1 pt pour 2 étapes du corrigé (`q.corrige.length`, le nombre
  affiché dans la liste « Choisir »), demi-point, borné 2–6 (4 étapes → 2 ; 9 → 4,5 ; 15 → 6) ; ligne
  sans choix (tirée une seule fois pour toutes les séries) : moyenne des démonstrations que la section
  peut tirer.
- **Unités et état** : une unité = une variante (clé de `parVariante`, copies « ~n » comprises), la
  ligne (`points`) ou une question choisie (`choix:<id>`, `pointsParChoix`). `LigneSelection.modePoints`
  (panneau seulement) : absent = automatique ; « verrouille » = saisi à la main ou plan rechargé ;
  « ajuste » = posé par « Ajuster au total ». Points EFFECTIFS (`pointsUnite`, `materialiser`) :
  utilisés par les totaux, le badge flottant, les parties de l'examen, et écrits dans les lignes
  envoyées à `construireItemsPayload` / `construirePlan` / `buildEvaluationUrl` (sans `modePoints`).
- **Verrou** (`ChampPoints`) : saisie en TEXTE libre lue avec tolérance (`lirePoints` : « 2 »,
  « 2,5 », « 2.5 pts », demi-points ; jamais `type="number"` ni filtre de frappe — les anciens champs
  numériques de points ont été remplacés) ; une valeur lisible est gardée et VERROUILLÉE, une saisie
  illisible est signalée (`aria-invalid`) sans rien écraser, le champ reprend la valeur en sortie.
  Cadenas : fermé = verrouillé (clic → la règle automatique reprend), ouvert = automatique / ajusté
  (clic → verrouiller la valeur affichée). Téléphone : cadenas sous le champ (la colonne « Points »
  garde sa largeur). Changer les réglages d'une rangée non verrouillée (calculatrice, paramètres)
  change son estimation, donc ses points ; une rangée verrouillée ne bouge jamais.
- **« Ajuster au total »** (panneau « Mon évaluation ») : total saisi en texte libre (`lireTotal` de l'examen,
  `normaliserSigneMoins`), les unités NON verrouillées sont mises à l'échelle pour que le total vaille
  la saisie (verrouillées comptées telles quelles) : `examen.ts::mettreAEchelleParGroupes` —
  `mettreAEchelle` lui-même quand chaque unité est une question, sinon mêmes règles (proportionnels,
  demi-points, jamais 0) avec le reste absorbé par les plus petits pas sur les unités de n questions
  (une variante de 3 exercices change le total par pas de 1,5) ; `null` → message (« total trop
  petit : n pts au moins », « somme exacte impossible avec ces nombres de questions : essaie … ») ;
  illisible → message de `lireTotal`. Depuis le 09/12/2026, logique commune `lib/ajusterPoints.ts` et **total PAR
  COMPÉTENCE** en plus (section « Panneau de conception : document en cours, « Tout effacer », total par compétence »).
  Testé seul (20 000 tirages : somme exacte, ≥ 0,5, demi-points ;
  identique à `mettreAEchelle` quand toutes les unités valent une question). Examen « total fixé par
  partie » : bouton désactivé avec une note (les points sont déjà mis à l'échelle partie par partie
  à l'impression, `itemsDuDocument`) — les deux mécanismes ne se contredisent jamais.
- **Plan rechargé** (`chargerPlan`, import JSON, « Recharger ») : toutes ses questions sont
  verrouillées → points EXACTEMENT ceux du plan, aucun recalcul ; les lignes sans question restent
  automatiques. Un plan enregistré porte déjà les points effectifs (lignes matérialisées).
- **Vérifié** (Playwright, 4e ch. 2 et 6e ch. 5, 1 280 px et iPhone 13, outil `panneau.cjs`) : 72 / 72
  rangées des processus 2 et 3 : points = « ≈ m min » ÷ 2 (de 3,5 à 8) ; badge, barre du bas (aujourd'hui : panneau de droite) et
  sous-totaux = somme des points ; saisie « 3,5 » verrouillée et inchangée quand la calculatrice
  change (les rangées non verrouillées suivent) ; « 2,3 » signalé ; « Ajuster au total » 20 et 37
  exacts (verrouillée inchangée), « vingt » et « 0,4 » refusés avec message ; plan enregistré puis
  rechargé après changement de réglages : mêmes points, tous verrouillés ; démonstrations 2 à 4,5 pts
  selon leur longueur ; scrollWidth 390 sur iPhone 13 (tableau : même largeur qu'avant) ; 0 erreur
  console.

## Examen (décisions de l'utilisateur, maquette X3 « Sans page de garde »)

Second type de document d'évaluation, choisi dans la barre d'outils du panneau (« Document :
Évaluation / Examen », absent en feuille d'exercices). L'évaluation n'a PAS changé : même HTML, même
Word pour un plan d'évaluation (contrôlé octet par octet, KaTeX inliné neutralisé). Toutes les règles
de ce fichier valent pour l'examen (série en gras, vrai/faux en une question, aucune place de
réponse, points à droite, pas de majuscules d'insistance, pied de page, options du document).
- **Modèle** (`EnTeteEvaluation`, `lib/evaluationPayload.ts`) : `typeDocument: 'examen'`,
  `organisationExamen: 'chapitre' | 'processus'` (défaut chapitre), `totalExamen: { mode: 'libre' } |
  { mode: 'fixe', parPartie: Record<clé, number> }`, `heureDepart`, `dureeExamen`, `session`,
  `consignesSupplementaires` — textes TELS QUE SAISIS, lus à l'impression. Plan sans ces champs =
  évaluation. Ignorés en mode `exercice` (la remédiation d'un examen les efface : feuille ordinaire).
- **Module pur** `entrainement/export/examen.ts` (testé seul, esbuild) : `partiesExamen` (parties et
  numérotation CONTINUE ; partagé par le panneau, les documents, le Word et la remédiation),
  `mettreAEchelle`, `lireHeure` / `lireDuree` / `lireTotal`, `horaireExamen`, `sessionParDefaut`,
  `examenDeSession`, `titreCourtChapitre` (table `TITRES_COURTS`, à compléter pour un nouveau chapitre).
- **Parties** : par chapitre = une partie par chapitre du plan (ordre du plan), questions rangées par
  processus, étiquette = PROCESSUS ; par processus = I Connaître, II Appliquer, III Transférer (celles
  qui ont des questions ; numérotation = celle de l'évaluation), étiquette = CHAPITRE (titre court ;
  au-delà de deux, « Plusieurs chapitres »). Clés : `chapitre:<slug>`, `processus:<n>`, `vraiFaux`.
  **Choix fait** : par chapitre, le vrai/faux dont les affirmations viennent de PLUSIEURS chapitres
  forme sa propre partie « Vrai ou faux », placée EN PREMIER (question Connaître) ; d'un seul chapitre,
  il va dans la partie de ce chapitre.
- **Mise en page** (`assemblerEvaluationHtml.ts`, `STYLE_EXAMEN`) : bandeau plein `.bande` (accent,
  blanc, capitales espacées ; horaire `.nc` hors capitales : « 08h50 », jamais « 08H50 ») « Examen » /
  « Session de juin 2027 · 08h50 → 09h50 » au-dessus du cartouche (« Examen de mathématiques — 4e
  année », date, Série **A**, Nom/Classe/N°, pas de numéro) ; tableau des points PAR PARTIE
  (`.resultats.examen`, « I · Titre court », Total) + calculatrice ; « Consignes » (défaut +
  calculatrice + « Horaire : 08h50 → 09h50 (1 h). » ou « Durée : 1 h. » ; durée estimée seulement
  sans durée saisie et case cochée ; puis une puce par consigne supplémentaire, texte échappé, `$…$`
  en KaTeX) ; ouverture `.partie` (filet épais, « Partie I », titre, points, ligne grise couvert —
  numéros) jamais seule en bas de page (`break-after: avoid`, mesuré `pdftotext -layout`) ; en-tête
  courant à partir de la page 2 (`styleEnteteCourant`, boîtes `@top-left` / `@top-right` /
  `@top-right-corner`, vides sur `@page :first`) « Examen de juin 2027 · Mathématiques 4e » / « Série
  **A** » — piège : `"\00a0A"` est lu U+A0A (gurmukhi), écrire `"\00a0 A"`. Copie, corrigé, grille
  (libellé « processus · chapitre ») et aménagée (bandeau, consignes, ouverture de partie sur la page
  de sa première question, une question par page) ; deux colonnes : la partie s'ouvre en pleine
  largeur puis ses questions dans un bloc multicolonne propre (partie d'une seule question : pleine
  largeur).
- **Horaire** : heure « 08h50 », « 8h50 », « 8:50 », « 8 h 50 », « 8h » ; durée « 60 », « 60 min »,
  « 1h », « 1h30 », « 1 h 30 », « 1:30 », « 1,5 h » ; passage de minuit (« 23h30 → 00h30 ») ; sans
  heure : la durée seule ; illisible : message sous le champ, rien d'imprimé.
- **Total fixé** (`evaluationLocal.ts::itemsDuDocument`) : points des questions de la partie mis à
  l'échelle (proportionnels, demi-points, jamais 0 pt, reste corrigé sur la plus grosse question,
  somme exacte) ; critères et sous-questions suivent (`pointsCriteres` répartit `item.points`).
  Total illisible, vide ou impossible (< 0,5 pt par question) : points tels quels, signalé dans le
  panneau. **Total libre** : le panneau affiche en direct le total par partie et le total général.
  Panneau « Mon examen » : total de l'examen. Saisie : texte libre, `normaliserSigneMoins`,
  jamais de champ numérique (les consignes supplémentaires ne sont PAS normalisées : tirets
  typographiques gardés).
- **Word** (`evaluationDocx.ts`) : bandeau (paragraphe ombré), tableau par partie, consignes (puces
  dans le même cadre), ouvertures de partie, étiquettes, en-tête courant (`titlePage`, première page
  sans en-tête).
- **Remédiation** : `questionsRemediables` suit l'ordre des parties pour un examen (même
  `partiesExamen`) — vérifié identique à la copie A, par chapitre et par processus.

## Parcours élève : assistant « Me préparer à l'évaluation » et évaluation blanche (décisions du 21 et du 22/11/2026)

Maquettes validées « EleveAssistant », « EleveTelephone », « EvaluationBlanche ». Pages publiques
`/exercice` et `/…/exercices`, visiteur NON connecté (qui voit quoi : `.claude/rules/comptes.md`).
- **Assistant** (`components/eleve/AssistantEleve.tsx`, tutoiement, aucun mot « processus ») : 1. feuille
  d'exercices / évaluation blanche ; 2. chapitre (`/exercice` : année + chapitre — `/exercice?niveau=<levelSlug>`
  (`4e`, `5e-4h`, `6e-6h`) présélectionne l'année, lien de la page d'accueil ; valeur inconnue ou année sans
  chapitre proposé ignorée → première année ; page d'un chapitre :
  verrouillé, « Changer de chapitre » → `/exercice`), notions = sections ayant au moins un générateur
  du registre (`notionsDuChapitre`), « Tout le chapitre » (exclusif : cocher une notion ne garde
  qu'elle) ; **lien du professeur** (texte de l'interro annoncée du carnet, `.claude/rules/comptes.md`, « Générateurs de
  l'évaluation annoncée ») sur une page de chapitre : `?notions=id1,id2` coche ces notions (`carnetMatiere.ts::lireListeUrl` :
  id mal formé ou inconnu ignoré ; aucune reconnue, ou toutes : « Tout le chapitre » ; liste dépliée d'office sur téléphone si
  une notion annoncée est derrière « + n ») ; `&exos=gen,gen` : case « Seulement les exercices annoncés par ton professeur »
  (cochée d'office, ≥ 44 px, décochable ; affichée seulement si au moins un générateur du lien existe dans le chapitre) — les
  candidats EXERCICES sont filtrés à ces générateurs AVANT tout (disponibilité, liste « exercice par exercice », composition,
  feuille ET blanche) ; vrai/faux, formules, compréhension et démonstrations restent proposés (ce ne sont pas des
  générateurs). Choix fait : filtrer plutôt que pré-remplir « Choisir exercice par exercice » — plus simple, vaut aussi pour
  l'évaluation blanche, et l'élève voit et peut retirer le filtre. Rien n'est lu ni écrit ailleurs (aucune donnée d'élève) ;
  `/exercice` ignore ces paramètres ; téléphone : 3 puces + « + n » ; puis **Compétences** cochables Connaître / Appliquer /
  Transférer (une à trois, les trois par défaut ; aide « Coche ce que ton professeur a annoncé pour
  l'interrogation. » pour la blanche ; feuille : voir « Feuille d'exercices de l'élève » plus bas —
  jamais de pourcentages pour la feuille ; évaluation blanche : parts et démonstrations annoncées,
  voir plus bas) ; 3. durée 20 / 30 / 50 min (blanche seulement), **Niveaux** cochables
  (cinq cases « 1 très facile » … « 5–7 très difficile », numéro dans sa case teintée ; un ou
  plusieurs, TOUS par défaut = niveaux mélangés, l'ancien « Réel » ; « Tout cocher » quand il en
  manque), « Version aménagée ». Cases ≥ 44 px, case carrée avec ✓ (l'état ne repose pas sur la seule
  couleur), téléphone : deux par rangée. La dernière case cochée (niveau proposé, compétence ayant des
  exercices) ne se décoche pas (« Garde au moins un niveau / une compétence »).
  **Disponibilité EN DIRECT** (`compositionEleve.ts::disponibilite`, sur les candidats déjà préparés —
  niveaux des tirages d'estimation, pas de nouveau moteur) : un niveau sans aucun exercice des
  compétences cochées dans ces notions est grisé (`aria-disabled`, bordure pointillée, non cochable,
  infobulle) et la raison est écrite sous les cases : « Grisé : aucun exercice à ce niveau dans ces
  notions. Connaître : seulement en très facile et facile · … » (`texteSeulement`) ; une compétence
  cochée sans exercice aux niveaux cochés est signalée (« Transférer : aucun exercice aux niveaux
  cochés (seulement de moyen à très difficile) — son temps va aux autres compétences cochées. ») ; une
  compétence sans aucun exercice dans les notions est grisée (« aucun exercice ici »). Un niveau grisé
  qui était coché reste coché dans l'état (il revient si une notion le rend disponible) mais ne compte
  pas : rien n'est composé si aucun niveau coché n'est proposé. Jamais de substitution silencieuse.
  Récapitulatif EXACT : le plan est préparé dès qu'un réglage change (clé des réglages : un plan
  d'anciens réglages n'est jamais affiché ni généré), « 5 questions · ≈ 30 min · 20 points » = questions
  imprimées après regroupement (`questionsDeSerie`), puis « Niveaux : facile à difficile · Appliquer et
  Transférer » = niveaux (catégories) et compétences RÉELLEMENT imprimés (`ResumeEleve.categories`,
  `competences`, vrai/faux compté au niveau 2) ; « Générer » rend CE plan puis en prépare un nouveau
  (nouveau tirage à chaque clic). Téléphone : barre `position: sticky` en bas. Rien n'est enregistré
  (pas d'historique écrit ; `construirePlan` le lit seulement).
- **Composition** (`lib/compositionEleve.ts`, jamais un second moteur) : candidats = variantes non
  retirées (`catalogueVariantesExercice`, mode `evaluation` pour la blanche — groupes à verdict
  compris) + thèmes vrai/faux (2 min, 1 pt, niveau 2) ; niveau et durée par variante sur 8 tirages
  (`niveauEtDuree`, contrainte « exercice complet » de l'évaluation pour la blanche), calculés une
  variante à la fois (la page ne gèle pas), en cache. **Jamais une compétence non cochée**, même pour
  remplir la durée (filtre AVANT tout). Un candidat est retenu aux niveaux cochés si ≥ 50 % de ses
  tirages y tombent (`candidatAuxNiveaux` ; générateur sans niveau : seulement avec les cinq cochés) —
  la même règle décide la disponibilité, donc un niveau proposé, coché seul, donne au moins un
  exercice. **Proportions** (décision de l'utilisateur, 22/11/2026 : la répartition 25 / 50 / 25 ne
  vaut que pour l'EXAMEN) : ancien chemin « durée » de la feuille (plus utilisé par l'assistant depuis
  le nombre d'exercices, puce « Feuille d'exercices de l'élève ») : temps partagé à PARTS ÉGALES entre
  les compétences cochées (`repartitionProcessus.ts::partageEgal`, appelé par `budgetsParCompetence` ;
  une seule → 100 %) ; évaluation blanche : parts au hasard ou réglées (puce suivante) ; jamais le réglage
  du professeur ; une compétence cochée sans
  exercice aux niveaux cochés cède son temps aux autres cochées présentes, à parts égales (aucune
  présente → rien). Récapitulatif : « · Appliquer et Transférer, temps partagé à parts égales » dès
  que deux compétences au moins sont imprimées. Phrase des niveaux : « Tous cochés : les niveaux sont
  mélangés. » (plus « comme dans une vraie évaluation »). Remplissage :
  Transférer d'abord, puis Connaître (vrai/faux plafonnés à son budget), puis Appliquer jusqu'à la
  durée, puis n'importe quelle compétence cochée ; durée remplie jusqu'à la cible sans la dépasser de
  plus de 10 % ; variété (notion la moins servie, puis générateur, jamais deux fois la même variante
  tant qu'une autre convient). **Niveaux voisins** : durée remplie < 85 % → les niveaux à 1 pas de
  l'échelle complètent, puis à 2 pas…, toujours dans les compétences cochées (compétences en retard
  sur leur part d'abord) ; `Composition.niveauxAdmis` = cochés + voisins réellement utilisés. Puis
  LIGNES du panneau (`lignesDeComposition`) → `construireItemsPayload` → `construirePlan`. Retouches du
  plan figé : un exercice dont le niveau RÉEL sort des niveaux admis, ou qui ferait dépasser la durée,
  reçoit une autre graine de la même variante (40 essais / 120 ms, contrainte respectée, jamais un
  énoncé déjà dans le document) ; dépassement restant → l'exercice le moins utile est retiré. Un
  exercice imprimé hors des niveaux cochés → note « Peu d'exercices aux niveaux cochés dans ces
  notions : des exercices de niveau moyen complètent. » (`categoriesHorsChoix`). Points (blanche) :
  durée réelle → `pointsDepuisDuree`, vrai/faux 1 pt, puis 20 pts partagés à parts égales entre les
  compétences imprimées (`partageEgal` → `mettreAEchelle` : 20, 10 / 10, 7 / 6,5 / 6,5 ; puis
  `mettreAEchelleParGroupes`). Une seule compétence cochée : composition identique à celle d'avant le
  partage égal à graine égale (vérifié). (Avant le 22/11 : les cinq niveaux et les trois compétences
  cochés = exactement l'ancien « Réel ».)
  **Calculatrice** (décisions de l'utilisateur, 23/11/2026 : « le choix avec / sans calculatrice, comme chez
  le professeur » ; 24/11/2026 : cochée = EXACTEMENT la règle du professeur, « calculer sin(a) sachant que
  cos(a) = 2/3 et qu'il est au 4e quadrant, ou la valeur de cos(210°) : ces exercices n'ont de sens que s'ils
  ne se font pas à la calculatrice ») : case **« Avec calculatrice »** (feuille ET blanche), bloc 3 juste
  avant « Niveaux » (la disponibilité des niveaux en dépend), case carrée ✓ ≥ 44 px (téléphone :
  demi-largeur, comme les autres), **décochée par défaut**, non mémorisée ; la changer refait le tirage (clé
  des réglages, candidats recalculés : `preparerCandidats(chapitre, type, calculatrice)`, en cache). Aide
  sous la case : « Décochée : seulement des exercices faisables sans calculatrice[, comme une interro
  « calculatrice interdite »]… » / « Cochée : seulement les exercices où la calculatrice sert. Ceux de
  valeurs exactes (comme cos 210°) sont réservés à « sans calculatrice ». » (espaces insécables dans les
  guillemets). `ReglagesEleve.calculatrice` : `'interdite'` | `'autorisee'` (absent = aucune contrainte,
  composition d'avant — outils de non-régression seulement ; l'assistant le pose toujours). `enteteEleve`
  pose `calculatrice` dans l'en-tête du tirage : `construirePlan` applique `respecteContrainte` avec les
  paliers de repli du professeur (blanche : complet + calculatrice → complet → sans contrainte ; feuille :
  seul cas du mode exercice où `calculatrice` est posée — `cas: 'libre'`, calculatrice seule → sans
  contrainte ; le panneau du professeur et la remédiation la laissent absente en mode exercice : rien ne
  change pour eux). Niveaux et durées des candidats estimés sur les instances permises
  (`profilVariante(…, calculatrice)`, repli sur le profil libre si aucune n'est trouvée) ; retouche du plan
  : même contrainte.
  **Décochée = calculatrice interdite** : les variantes qui exigent toujours la calculatrice
  (`exigeCalculatrice` = générateur `calculatriceIndispensable: true` ou variante de sa liste, groupe à
  verdict : tous ses membres) ne sont pas candidates (`permisParCalculatrice`) ; les autres ne tirent que
  des instances `calcul !== 'calculatrice'`. **Cochée = calculatrice autorisée, règle du professeur** :
  jamais une instance profilée `calcul: 'exacte'` (les générateurs sans profil `calcul` restent tirés,
  comme dans `respecteContrainte`) ; une variante dont aucun tirage permis n'est trouvé
  (`varianteSansCalculatrice` : 4 000 essais / 150 ms, contrainte de l'élève — exercice complet en blanche —,
  en cache) est marquée `sansCalculatrice` et n'est pas candidate. Les variantes écartées restent dans la
  liste, marquées, pour la **disponibilité en direct** (`DisponibiliteEleve.niveauxEcartesCalculatrice`,
  `categoriesEcarteesCalculatrice`, `totalEcartesCalculatrice`) : niveau grisé que seules elles offriraient →
  « Grisé : aucun exercice sans calculatrice à ce niveau dans ces notions. Transférer : seulement en difficile
  et très difficile ; moyen : seulement avec calculatrice. » (cochée : « aucun exercice avec calculatrice…
  très facile : seulement sans calculatrice ») ; compétence dont tous les exercices sont écartés : grisée
  « seulement avec calculatrice » / « seulement sans calculatrice » ; « Choisir exercice par exercice » : ces
  types restent listés, grisés, « · demande une calculatrice » / « · se fait sans calculatrice », compteur
  bloqué à 0. Chapitre sans AUCUN exercice possible avec calculatrice (`chapitreAvecCalculatrice`, calculé
  en arrière-plan) : case désactivée (`aria-disabled`), « Aucun exercice de ce chapitre ne demande la
  calculatrice : tout se fait sans. », calculatrice interdite — mesuré : aucun des 23 chapitres n'est dans ce
  cas (des générateurs sans profil `calcul` restent tirables partout).
  **Profils corrigés (24/11)** : gen14, gen15, gen16, gen17, gen18, gen76, gen122 (4e ch. 5) et 6gen86
  (« Comparer et encadrer des logarithmes sans calculatrice ») sont désormais `calcul: 'exacte'` — leur
  `calcul` était absent à dessein, ils étaient donc tirés aussi « calculatrice autorisée », chez le
  professeur comme chez l'élève. Effet côté professeur, calculatrice autorisée : ils ne sortent plus qu'au
  palier de repli (après la recherche bornée de 200 ms) et la case « cas particulier » y est sans effet.
  Les autres générateurs « tout exact » ont été revus le 24/11 (section « Tirage équilibré », puce
  « Profils `calcul` revus », calculatrice réelle de chaque année) : la plupart restent sans `calcul`, à
  dessein.
  Document : blanche « Calculatrice interdite » / « Calculatrice autorisée » dans l'encadré à droite de
  « Mon score » (l'aménagée n'en imprimait pas : inchangée) ; la feuille n'imprime rien (aucun emplacement).
  Récapitulatif : « … · Connaître et Transférer · sans calculatrice » (ou « avec calculatrice »).
  **Vérifié — 24/11** (dossier de travail `calculatrice-eleve` : `tests.mjs`, `tests2.mjs`, `ui.mjs`,
  `ui-trig.mjs`, `sonde*.mjs`) : 23 chapitres, 4 181 candidats (feuille + blanche) — 306 exigent la
  calculatrice, 406 sont `sansCalculatrice`. Cochée : 1 932 compositions + 483 « à la carte » (compteurs
  posés aussi sur les types écartés) → 0 variante `sansCalculatrice` ; 276 plans réels, 1 767 instances →
  0 `calcul: 'exacte'` (396 « calculatrice », 1 371 sans profil `calcul`), blanche « Calculatrice
  autorisée » ; 4 830 contrôles de disponibilité, 0 incohérence (72 niveaux « seulement sans
  calculatrice »). Décochée : 1 932 compositions + 483 « à la carte » identiques au commit précédent à
  graine égale ; 138 plans à `Math.random` égal : 135 identiques, 3 différents (6e ch. 4, feuille), tous
  dus à 6gen25 « simple_A_direct » (0,7 % d'instances exactes, recherche bornée à 200 ms : l'issue dépend
  du temps machine — sonde dédiée : 6 plans × 3 comparaisons, 0 écart), 2 instances « calculatrice » de cette
  variante = palier de repli ; 1re passe (23/11) : 368 plans, 1 instance « calculatrice » (6gen24 G1,
  palier). 4e ch. 5 : 24 plans cochés → 0 exercice de gen15, gen16, gen17, gen76 (34 variantes écartées) ;
  24 plans décochés → 148 (gen16 50, gen15 45, gen17 26, gen76 27). Playwright (build de production,
  iPhone 13 et 1 280 px, clair) : 6e ch. 3 80 vérifications, 4e ch. 5 26 (notions « remarquables /
  identité / associés » cochée : Appliquer grisée « seulement sans calculatrice » ; 28 types « se fait sans
  calculatrice » ; feuille de 30 et blanche cochées sans aucun énoncé « sans calculatrice / valeur
  exacte »), documents HTML + PDF, 0 erreur console, `scrollWidth` = largeur.
- **Évaluation blanche : parts au hasard, réglables ; démonstrations annoncées** (décision de
  l'utilisateur, 22/11/2026, choix c : « je ne respecte pas les proportions […] je ne peux faire croire
  aux élèves que mon évaluation sera équilibrée comme dans leur simulation » ; « s'il y a des
  démonstrations à retenir, je leur dis lesquelles »). `ReglagesEleve.parts` (absent = feuille, code
  d'avant inchangé : non-régression 483 / 483 compositions feuille et 483 blanche sans parts).
  **Loi** (`repartitionProcessus.ts::tirerPartsHasard`) : parts multiples de 5 %, chacune de 15 à 70 %,
  somme 100, UNIFORME parmi les répartitions possibles (2 cochées : 9, 3 : 78 ; une part ≥ 50 % dans
  58 % des tirages à trois) ; une seule → 100 % ; tirée parmi les cochées QUI ONT des exercices
  (`partsVisees`) ; fonction de la seule graine (mulberry32, `aleatoireDepuisGraine`) : mêmes cochées +
  même graine → mêmes parts, et la composition est tirée avec la même graine (mêmes candidats → même
  composition). Nouvelle graine à chaque « Générer » et « Autre tirage » (bouton du récapitulatif) ;
  elle n'est pas un code de document (le plan dépend aussi de l'historique et des budgets de temps).
  **Réglage** : segments « Au hasard » (défaut) / « Je règle les parts » → `ReglageCompetences` du
  professeur avec la prop `eleve` (sans cases : les compétences sont cochées dans l'assistant, pas de
  « Préparer », « Revenir au hasard », Échap) : 33 / 34 / 33, − / + de 5, 5 % au moins, non mémorisé,
  remis à égalité quand une compétence change. **Composition** (`composerParParts`) : budgets = parts ×
  durée ; Transférer, Connaître (une démonstration annoncée d'abord si elle tient), Appliquer ; un ajout
  n'entre que s'il ne dépasse sa part ni de plus de la moitié de sa durée ni de plus de
  `DEPASSEMENT_MAX` (4 min, règle de « Préparer l'évaluation » du professeur) ; temps réservé pour la
  question la plus courte des compétences pas encore servies ; aucune question qui tienne → la plus
  courte si elle tient dans la durée (+ 10 %) ; jamais de temps donné à une autre compétence ; niveaux
  voisins pour les compétences en retard seulement. **Points** : 20 pts partagés selon les parts
  ramenées aux compétences imprimées (`partsAuProrata` → `mettreAEchelle`), dans une compétence selon
  la durée comme avant ; total impossible en demi-points à cause de vrai/faux à n affirmations → chaque
  affirmation devient son élément (même thème : toujours UNE question imprimée), nouvel essai.
  **Affichage** = parts des points (`ResumeEleve.parts`, `pourcentsEntiers`) : récapitulatif « Connaître
  20 % · Appliquer 65 % · Transférer 15 % — tirées au hasard : ta vraie interro peut être répartie
  autrement » (« réglées par toi » ; téléphone : avertissement final masqué dans la barre collante, il est
  écrit sous les segments) ; document et aménagée : « Parts : … » sous la durée
  (`EnTeteEvaluation.blanche.repartition`, `texteRepartitionBlanche`). **Démonstrations** : liste
  « Démonstrations annoncées » (titres des blocs « Démonstration — … », `demonstrationsDuChapitre`, notions
  retenues ou tout le chapitre) quand Connaître est cochée ; AUCUNE cochée par défaut (choix : l'élève
  coche ce que le professeur a annoncé ; tout cocher aurait tiré des démonstrations jamais annoncées) ;
  seules les cochées sont candidates (`CandidatDemonstration`, 1 fois au plus, jamais deux au même
  énoncé, durée = 2 × `pointsDemonstration`, sans niveau), ligne `demonstration` à `choix` explicite.
  **Vérifié — 22/11** (dossier de travail `blanche-eleve` : `tests.mjs`, `ui.mjs`) : loi 1 543 contrôles
  purs ; 23 chapitres × 7 combinaisons × 20 graines = 3 220 compositions : 0 part hors loi, 0 compétence
  non cochée, 0 non reproductible, 0 dépassement (total ≤ + 10 %, part ≤ + 4 min hors 28 « plus courte
  forcée »), écart temps − part de −10 à +9 min (moy. |écart| 1,35), durée remplie ≥ 85 % dans 3 099 / 3 140,
  80 vides = combinaisons sans aucune question ; 471 plans : points = parts, total 20, parts affichées
  = parts des points, 0 compétence cochée absente ; démonstrations 1 228 tirées, 0 hors des cochées,
  aucune sans case cochée ; Playwright (build de production, iPhone 13 et 1 280 px) 96 vérifications,
  documents HTML + PDF, 0 erreur console, `scrollWidth` = largeur.
- **Feuille d'exercices de l'élève : un NOMBRE d'exercices, ni durée ni points** (décision de
  l'utilisateur, 22/11/2026 : « pas de limite de temps ou de longueur […] rien à voir avec une
  évaluation » ; nombre : « les deux »). Plus de réglage « Durée », de « ≈ n min », de points ni de
  parts par compétence pour la feuille (la blanche ne change pas). Bloc 3 « Quels niveaux, et combien
  d'exercices ? » : niveaux, puis « Combien d'exercices ? » (`Compteur` − / +, 1 à 30, 10 par défaut,
  cibles 44 px, aucun champ numérique). `ReglagesEleve.exercices` (`ExercicesFeuille`, absent = ancien
  chemin « durée », gardé et inchangé) → `composerFeuille` : types = `typesFeuille` (notions,
  compétences cochées, niveaux cochés par la règle des 50 % ; AUCUN niveau voisin ; questions ouvertes de
  Connaître : puce suivante) ; **global** : un exercice à la fois, compétence la moins servie, puis
  notion la moins servie dans elle, puis type le moins servi (jamais deux fois le même type tant
  qu'un autre de cette notion et compétence est libre — l'équilibre passe avant), puis générateur,
  égalités au hasard ; au plus `MAX_PAR_TYPE` = 5 par type (vrai/faux : au plus la banque ; une
  affirmation = un exercice) ; moins que demandé → « Seulement n exercices disponibles avec ces
  choix » et « n exercices sur N demandés » ; **« Choisir exercice par exercice »** : la liste des
  types (`typesFeuille`, par notion, compétence et « niv. 2–4 · facile à difficile » en petit),
  pré-remplie avec la feuille préparée, compteur 0 à `capaciteType` par type, total, « Revenir au
  nombre global » ; rien de mémorisé (changer de chapitre revient au global). Retouche du plan : le
  niveau réel seulement (aucune durée visée, aucun exercice retiré). Récapitulatif « 10 exercices »
  (`ResumeEleve.exercices` = instances + affirmations, avant regroupement ; note « les exercices de
  même consigne sont regroupés sous un même numéro » quand il y en a). Document : celui d'avant
  (aucune durée ni aucun point n'y était imprimé). Case **« Joindre le formulaire du chapitre (juste après les exercices) »**
  (feuille seulement, chapitre qui a un `formulaire` ; décochée par défaut, décision du 22/11/2026) :
  `entete.joindreFormulaire` posé au moment de « Générer » (cocher ne refait pas le tirage), même annexe
  que la case du professeur, juste après l'énoncé, avant « Je vérifie ». **Vérifié — 22/11** (dossier de travail
  `feuille-eleve` : `tests.mjs`, `ui.mjs`) : 23 chapitres × 3 choix de notions × 7 combinaisons × 3
  choix de niveaux × 1, 5, 10, 30 = 5 796 compositions : nombre = min(demandé, disponibles), 0 hors
  choix, 0 déséquilibre, 0 répétition évitable, reproductible ; 2 898 « à la carte » exactes ;
  276 plans réels (deux passes) : nombres par variante / thème identiques, 0 puis 4 instances hors
  des niveaux cochés sur ≈ 3 400 (retouche sans autre tirage ; note « Un exercice tiré est de niveau… »
  affichée chaque fois) ; documents feuille + aménagée sans durée ni points ; blanche (hasard, réglée, sans parts) et ancien
  chemin feuille identiques à la branche de départ (4 × 644 compositions) ; Playwright iPhone 13 et
  1 280 px 86 vérifications, 0 erreur console, `scrollWidth` = largeur.
- **Connaître plus riche dans la feuille ; vrai/faux plafonnés dans la blanche** (décisions de l'utilisateur,
  22/11/2026). Feuille : Connaître reprend les questions ouvertes du panneau du professeur — types
  `CandidatOuverte` « Formule — <notion> » et « Question de compréhension — <notion> » par section qui en a
  (toutes les sections du chapitre, même sans générateur, comme les démonstrations), capacité
  min(`MAX_PAR_TYPE`, questions DISTINCTES de la banque) ; démonstrations : liste « Démonstrations à
  travailler » (même composant que la blanche, aide « Coche celles que tu veux travailler. », AUCUNE cochée
  par défaut), seules les cochées sont des types (compteur 0 ou 1 ; deux démonstrations au même énoncé
  imprimé : une seule par feuille — `disponiblesFeuille`, compteur de l'autre bloqué à 0). Global : même
  répartition équilibrée que les autres types ; une question = un exercice. Lignes `formule` /
  `comprehension` SANS choix (tirage de `nombre` questions distinctes par `construireItemsPayload`) et
  `demonstration` à `choix` → `construirePlan` → `genererDocumentsDepuisPlan` : rendu de la feuille du
  professeur (énoncé, carte « Je vérifie » « Voir le corrigé détaillé », corrigé ; l'aménagée de la
  feuille n'a que l'énoncé, comme celle du professeur). **Niveaux (choix fait)** : ces questions n'ont pas
  de niveau — toujours admises quels que soient les niveaux cochés (`estSansNiveau`, `candidatAuxNiveaux`),
  aucun badge ; Connaître sans autre question que celles-là reste composable même si tous les niveaux
  sont grisés (`sansNiveauSeules`) ; texte « …, plus des questions sans niveau (toujours proposées) »,
  récapitulatif « Questions sans niveau · Connaître ». L'ancien chemin « durée » ne les tire pas.
  Blanche : `MAX_VRAI_FAUX_BLANCHE = 5` affirmations au plus au total (plafond de temps vrai/faux de
  `remplir`, parts ou non) ; le reste de la part de Connaître va aux autres questions Connaître ; un
  seul vrai/faux imprimé, total 20. **Vérifié — 22/11** (dossier de travail `connaitre-eleve` :
  `tests.mjs`, `docs.mjs`, `ui.mjs`) : 23 chapitres (tous ont formules et compréhension ; 18 ont des
  démonstrations, 2 ont deux démonstrations au même énoncé) : 6 048 compositions globales (types Connaître
  tous présents, 0 démonstration non cochée, nombre = min(demandé, disponibles), 0 déséquilibre, 0
  répétition évitable) et 3 024 à la carte exactes ; 230 plans réels : 1 367 questions ouvertes, 0
  répétée, 0 hors banque ; blanche 14 490 compositions et 138 plans : ≤ 5 affirmations, total 20, 0
  compétence non cochée ; non-régression : feuille sans Connaître (1 632), ancien chemin (4 830), blanche
  sans vrai/faux (9 660) identiques ; blanche avec vrai/faux identique dès que le plafond ne joue pas
  (15 écarts, tous où le code d'avant tirait 5 affirmations et pouvait en tirer une 6e : le tirage
  aléatoire se décale) ; 24 documents réels : énoncé / « Je vérifie » / corrigé présents, 0
  `.katex-error`, 0 débordement ; Playwright 50 vérifications (iPhone 13 et 1 280 px), 0 erreur console.
- **Document « Évaluation blanche »** (`EnTeteEvaluation.blanche = { dureeConseillee }`, mode
  `evaluation`, une série ; `genererDocumentsDepuisPlan` → type `blanche` + aménagée si demandée ; ni
  corrigé séparé ni grille ; `assemblerEvaluationHtml.ts::genererEvaluationBlanche`) : cartouche
  « ÉVALUATION BLANCHE · 4e · ENTRAÎNEMENT PERSONNEL », titre = chapitre, « Durée conseillée : 30 min ·
  20 points indicatifs · sans valeur de note » (durée réelle arrondie aux 5 min), Nom / Début / Fin
  (choix : pas de professeur — « M. Hamwi » aurait été imprimé chez tous les visiteurs), tableau « Mon
  score » par processus + encadré calculatrice, consignes de l'élève (phrase QR seulement s'il y a un
  QR), bandeaux de processus, « Question n » et points à droite, QR « Refaire en ligne avec les aides »
  par question (par ligne dans un groupe, sans niveau — présentation d'une évaluation : option
  `niveau: false` des lignes ; la feuille d'exercices, elle, imprime « 4 · difficile »), puis
  « Corrigé détaillé » en fin de document (`pageCorrigeFeuilleHtml(…, "Question")`, rendu de la
  feuille) ; pied « Évaluation blanche — corrigé détaillé en fin de document » · page n / N. Aménagée :
  même énoncé et mêmes points, une question par page, sans QR, corrigé à la fin. Les autres modes ne
  changent pas.
- **Vérifié — 21/11** (outils `composition.mjs`, `docs.mjs`, `ui.mjs`, dossier de travail
  `conception-eleve`) : 2 400 plans (3 chapitres × 2 durées × 4 anciens niveaux × 2 types) : 0 erreur,
  0 plan vide, 0 dépassement de plus de 10 %, total 20 pts ; documents réels 0 `.katex-error`, 0
  débordement ; non-régression 72 / 72 HTML, Word 24 / 24.
- **Vérifié — 22/11, niveaux et compétences** (outils `tests.mjs`, `ui.mjs`, `docs.mjs`, dossier de
  travail `niveaux-refonte`) : proportions des 7 combinaisons de compétences et cessions exactes ;
  5 chapitres × 2 types × 25 plans aux réglages aléatoires (compétences, niveaux, durée) : 0 exercice
  d'une compétence non cochée (niveaux voisins compris), 0 dépassement, 0 erreur, blanche 20 pts et
  points par compétence à 1 pt au plus de la part recalculée ; disponibilité : 350 contrôles (chaque
  niveau seul × 7 combinaisons × 10 cas), 0 incohérence avec le moteur ; défaut ≡ ancien « Réel »
  (copie du code d'avant, même répartition) : 120 / 120 compositions et plans identiques à graine égale.

## Feuille de remédiation en un clic (`lib/evaluationRemediation.ts`, décision C9)

Bouton « Feuille de remédiation » sous chaque évaluation / feuille ENREGISTRÉE (liste
« Enregistrements, import et historique » du panneau ; pas sous une remédiation). Formulaire :
questions de l'évaluation à cocher (aucune par défaut), « Exercices par question » (`Stepper` −/+,
1–6, défaut 2 — jamais de champ numérique), « Version aménagée en plus » (préremplie d'après le plan
d'origine), « Créer la feuille ». Résultat : une FEUILLE D'EXERCICES ordinaire (mode `exercice`,
une série, rendue par `genererDocumentsDepuisPlan` : énoncé, « Je vérifie », corrigé détaillé, QR
codes, aménagée si cochée) intitulée « Remédiation — <titre sans « Évaluation — »> ».
- **Numérotation = copie de la série A** (`questionsRemediables`) : mêmes règles que
  `itemsDepuisSerie` + `grouperParProcessus` — items rangés par processus (tri stable), TOUS les
  vrai/faux de la série = UNE question au rang du premier. À garder synchronisé si ces règles changent.
- **Exercice** : n exercices de la MÊME variante, avec la contrainte reconstruite depuis le profil de
  l'instance d'origine (`contrainteDepuisOrigine` : cas particulier exact, ensemble exact des
  paramètres absents, `forme`, calculatrice de l'évaluation). Graines neuves (`graineRemediation`) :
  jamais un énoncé de l'évaluation (TOUTES les séries, empreinte `empreinteSection`), jamais deux fois
  le même dans la feuille ; paliers : moteur `graineInedite` → même contrainte en recherche directe →
  même variante sans contrainte → exercice OMIS. Des variantes n'ont que 1 à 9 énoncés (6gen38 « n3 » :
  1 ; « cos seul » : 4 ; gen57 « produit d'entiers consécutifs » : 3) : plutôt moins d'exercices
  qu'une répétition ; `plan.remediation.incompletes` et le message du panneau le signalent. Question
  regroupée a), b), c) : reprise en entier, n fois, et les exercices d'une question forment UN groupe
  dans la feuille (section « Regroupement a), b), c) »).
- **Vrai/faux** : d'autres affirmations des mêmes thèmes, n × le nombre d'origine par thème ; celles de
  l'évaluation (toutes séries) seulement si la banque n'en a pas assez (`piocherIndices`).
- **Questions ouvertes** (« Formule », démonstration, compréhension) : la même question, une fois —
  mention « Même question reprise une fois (pas d'autre tirage possible) » dans le formulaire.
- En-tête hérité : `joindreFormulaire` (annexe des seuls chapitres des questions retenues),
  `deuxColonnes`, `afficherTitresSection`, surtitre/chapitre ; pas de numéro, de calculatrice ni de durée.
- Plan `PlanDocument.remediation` (`titreSource`, `questions`, `exercicesParQuestion`) : la feuille
  s'enregistre / s'exporte comme un autre plan (boutons habituels) ; « Recharger » rend ses documents
  sans toucher à la sélection du panneau (ses `lignes` sont celles de l'évaluation d'origine). Elle
  n'est pas enregistrée automatiquement ; ses exercices vont dans l'historique comme toute génération.
- Vérifié (Playwright, 5 chapitres 4e/5e/6e, toutes questions, n = 3) : numérotation identique à la
  copie A, mêmes générateurs/variantes/profils, 0 énoncé repris, 0 doublon, vrai/faux disjoints.

## Copie figée des documents (coffre, 0019 — 02/12/2026)

« Enregistrer dans mes documents (questions comprises) » garde, à côté du plan, le HTML EXACT de `genererDocumentsDepuisPlan`
(tous les documents du panneau), vu et imprimé depuis le coffre — détail : `.claude/rules/comptes.md`, « Copie figée des
questions ». Conséquences pour le pipeline : (1) un document doit rester AUTONOME (une seule balise `<style>` dans `<head>`,
CSS KaTeX par `obtenirCssKatexAutonome` en tête de ce bloc — c'est lui qui est retiré au stockage et remis à l'ouverture ;
un autre CSS KaTeX serait gardé tel quel, ≈ 1,5 Mo par document, et la copie dépasserait la limite) ; (2) le script
`#imprimer` (`SCRIPT_IMPRESSION`) est retiré de l'aperçu du coffre, gardé pour Imprimer ; (3) changer un document ne change
JAMAIS une copie déjà figée (voulu) — « Figer à nouveau » / « Figer les questions » refont la copie depuis les graines.

## Corrigé détaillé — comme au tableau (pilote : 6e, chapitre 5)

Décision de l'utilisateur (maquette validée) : le corrigé détaillé des feuilles d'exercices et des
évaluations ne saute plus d'étape. **Chapitres migrés** : 6e ch. 5 (pilote, 6gen34–42, 6gen93–99) ;
4e ch. 3 (gen10–13, gen68–72 — voir « Lectures graphiques et décisions » plus bas) ; 6e ch. 4
(6gen23–29, 6gen77–84) ; 5e ch. 3 (5gen14–19, 5gen44–49) ; 6e ch. 3 (6gen13–22, 6gen85–92) ; 4e ch. 4 (gen30–38, gen108–112) ; 4e ch. 2 (gen1–6, gen57, gen67) ; 4e ch. 5 (gen14–19, gen58, gen73–81, gen122) ; 5e ch. 2 (5gen6–13) ; 6e ch. 2 (6gen6–12) ; 4e ch. 1 (gen7–9, gen55) ; 6e ch. 1 (6gen1–5) ; 5e ch. 1 (5gen1–5) ; 5e ch. 4 (5gen20–24) ; 4e ch. 6 (gen20–29, gen82–91) ; 4e ch. 7 (gen42–48, gen49–54) ; 4e ch. 8 (gen39–41, gen100–107) ; 5e ch. 5 (5gen25–35) ; 6e ch. 6 (6gen30–33, 6gen74–76) ; 6e ch. 7 (6gen43–48, lot E ; 6gen100–104), 6e ch. 8 (6gen110–115, lot H1 ; 6gen116–122, lot H2 ; 6gen49–53, lot E), 6e ch. 9 (6gen123–127, lot H1 ; 6gen128–131, lot H2 ; 6gen54–57, lot E), 6e ch. 10 (6gen132–137, lot H1 ; 6gen138–143, lot H2 ; 6gen58–63, lot E), 5e ch. 6 (5gen76, 5gen77, 5gen36–38, lot H1 ; 5gen78–81, lot H2). Les autres adaptateurs s'affichent comme avant (contrat rétrocompatible).
- 6e ch. 6 (6gen30–33, 6gen74–76 ; 6gen69 = quiz, hors périmètre ; notés, `criteresDifficulte`) : brique `6e-6h/ui6e/corrigeProbabilites.ts` (`COURS_*` § 1–4 ; `frac` / `brute` ; `lignesFraction` « = n/d » brute → simplifiée « on simplifie par g » → « = » décimal exact ou « ≈ » au centième / millième sous 0,1 ; `lignesFraction4` et `egal4` pour 6gen32, dont l'écran arrondit à 10⁻⁴ ; `lignesProduit` (règle du produit, fractions brutes de l'urne), `lignesSommeFractions` (même dénominateur), `lignesComplement` ; figures HTML `tableauDoubleHtml`, `vennDeuxHtml`, `vennTroisHtml`). Corrigés `generateurs6e/{probabilitesEnsembles,tiragesArbres,independanceBayes,probabilitesProblemes,arbreTableauEffectifs,frequenceProbabilite,paradoxesProbabilites}/corrigeDetaille.ts`, une lettre par écran (`lettreEcran…`), branchés dans les 7 applis ; exceptions : 6gen32 « tableau donné » (trois vraies questions papier, l'écran en pose une : `lettreEcranIndependanceBayes`), 6gen76 (prédiction sans étape : modéliser / calculer / conclure = a, b, c). Probabilité : formule du cours, valeurs substituées (dénominateur commun N), calcul, fraction réduite, décimal ; test d'indépendance comparé EN NOMBRES (`n(A∩B)·N` contre `n(A)·n(B)`, ou fractions sur N²), jamais sur des arrondis ; 6gen75 : écart relatif calculé avec les fractions exactes (jamais la fréquence arrondie), comparaison au seuil selon `verdictAttendu`. Données de 6gen30 B : `EvenementFamilleB.issues` / `explication` et `issuesAetB` (issues listées si ≤ 8, sinon comptage expliqué ; aucun tirage aléatoire ajouté : `?code=` inchangés). **Lectures** : 6gen30 A étape b « case lue » (P(A∩B̄), P(Ā∩B)), 6gen75 C écran 1, 6gen76 conclure. **Verdict sans charge** (niveau et durée constants dans un verdict) : 6gen30 dernière étape, 6gen32 B test, 6gen74 indépendance, 6gen75 règle de décision. Méthode 1 partout sauf 6gen33 (2, problème) et 6gen76 Monty Hall (2) ; piège : 6gen31 B (exactement n − 1 impossible), 6gen33 E et F « vérifier », 6gen75 B (modèle des 11 sommes), 6gen76 (tous) ; nombres = calculatrice (6gen32 C, 6gen33 profil, 6gen75, Méré). Collecteur `corrige-6e6` (algèbre d'événements : `P(…)`, `P(X|Y)`, `P(X\mid Y)`, `n(…)`, `\cap`, `\cup`, `\overline{}`, `\bar{}` remplacés par leur valeur depuis l'univers de l'instance ; `\div` ; milliers `\,`).
- 5e ch. 5, moitié 2 (5gen31 étudier une fonction, 5gen32 optimisation, 5gen33 contexte économique, 5gen34 extrema bornés, 5gen35 vitesse et position ; notés, `criteresDifficulte`) : brique `5e-4h/ui5e/corrigeDerivees2.ts` (`COURS_*` § 3–11 ; `lignesDeriveePoly` « 3·2x² − 2·3x + 5 » puis réduite ; `lignesValeurPoly` / `lignesValeurQ` (substitution entière ou fractionnaire) ; `lignesTrinome` (Δ, radical simplifié √8 = 2√2, racines croissantes, ≈ au centième) ; `pointsTest` : une valeur test entière par intervalle). Corrigés `generateurs5e/{etudierFonction,optimisationGeometrique,contexteEconomique,extremaBornes,vitessePosition}/corrigeDetaille.ts`, une lettre par écran (5gen31 sans l'écran « recap »), branchés dans les 5 applis ; figures de 5gen31 sorties dans `etudierFonction/figures.ts` (sans `docx`). Relations de l'optimum réutilisées pour les valeurs exactes (x³ = V/2 ⇒ h = 2x, aire 6πx² ; P = r(4 + π) ⇒ h = r ; c/q = aq ⇒ C_M = 2aq + b ; c = a·r ⇒ c/(x − e) = ±a√r) ; f(e ± √r) d'un polynôme : puissances développées dans ℤ[√r], le conjugué par changement de signe de √r ; f″ d'une rationnelle avec D(x) nommé (u, v, v′ = 2D·D′, simplification par D) ; Horner coefficient par coefficient (5gen34 degré 4) ; valeurs approchées calculées avec les valeurs NON arrondies (B du trapèze, t₂ et temps total, dichotomie en décimaux exacts). **Lectures** : 5gen31 graphique, 5gen34 comparaison, 5gen35 rejet. **Niveaux** : méthode 1 (5gen31, 5gen33 A/B, 5gen34, 5gen35 B, 5gen32 cubique), 2 (5gen32 géométrique), 0 (5gen33 dichotomie, 5gen35 A) ; piège 1 : valeur exclue / polynôme (constant dans la famille), solution négative à rejeter (5gen32 trapèze, marges, fenêtre B ; 5gen33 B ; 5gen35), 5gen34 constant (la borne est le verdict) ; nombres = profil `calcul` pour 5gen31 et 5gen32. Mesuré (200 libres + 30 par variante) : 5gen31 niv. 5–6, 17–25 min (constante 25) ; 5gen32 5–7, 16–21 (cubique 3, 10 ; constante 15) ; 5gen33 4–5, 14–18 (15) ; 5gen34 5–6, 15–18 (12) ; 5gen35 3–6, 13–18 (12). Collecteur `corrige-5e5-m2` (outils de `corrige-5e4`, primes f′ f″ C′_T R′_T B′ D′ u′ → fonctions de l'instance, variable t / q / r / α renommée x, équations sans solution non testables) : 1 810 tirages, ≈ 51 900 relations, 0 fausse ; documents réels (2 graines × 2 plans × avec / sans regroupement : évaluation 2 séries, aménagée, corrigé, grille, feuille, Word du corrigé) : 0 `.katex-error`, 0 formule coupée et 0 débordement à 680 / 820 / 1 280 px ; iPhone 13 : corrigé sous la réponse attendue, scrollWidth 390, 0 erreur console.
- 5e ch. 5, moitié 1 (5gen25 association, 5gen26 définition, 5gen27 fonction dérivée, 5gen28 tangentes, 5gen29 étude locale, 5gen30 lecture graphique ; notés, `criteresDifficulte`) : brique `5e-4h/ui5e/corrigeDerivees1.ts` (`COURS_*` § 1–6, `lignesValeurPoly` entier ou fractionnaire, `lignesDeriveePoly` « n·c·xⁿ⁻¹ » puis réduit, `lignesTrinomeUnitaireNul` après division par 3a — mise en évidence, identité, Δ, racines e ± √r simplifiées —, `lignesTangenteEntiere` remplie / distribuée / réduite, `tableauSignesEtudeLatex` sorti de l'adaptateur de 5gen29 (réexporté), `zonesTableau` / `phraseSens` / `lignesSignesZones` tirés du MÊME tableau attendu que l'écran). Corrigés `generateurs5e/{association,definitionDerivee,fonctionDerivee,tangentes,etudeLocale,lectureGraphiqueDerivees}/corrigeDetaille.ts`, une lettre par ÉCRAN, branchés dans les 6 applis (5gen25 : sauf la famille « A avancée », hors export ; 5gen28 : lettre de l'écran = `lettreEtapeTangente`, l'étape papier « dérivée » vient avant) ; figure 5gen30 sortie dans `lectureGraphiqueDerivees/figure.ts`. 5gen25 : lecture par élément (signe de f′ zone par zone, sommets, f(0)) puis la lettre, figure f et f′ superposées (A) ou sommets et (0 ; f(0)) marqués (B) ; C : chaque dérivée écrite puis réduite jusqu'à l'expression lettrée. 5gen26 : f(a + h) − f(a) au même dénominateur avec f(a) réduit (d·A − n·B), h mis en évidence, × 1/h, h remplacé par 0, vérification par les règles du § 3. 5gen27 : u′, v′, g′(u) écrits avant simplification, formule posée puis remplie (termes calculés à part au-delà de 32 caractères), quotient ambigu par v = sin²/cos² et simplification. 5gen28 : radicale avec dénominateur rendu rationnel ; double tangence : f − t = (x − p)²·Q, identités, pente en q. 5gen29 : domaine (carré isolé), signe d'un trinôme / du numérateur, nature par changement de signe, valeur en e ± √r par x², x³ puis chaque terme (exacte puis ≈). 5gen30 : une relation par chose lue, justification = où on lit. **Lectures** : 5gen25 A et B (association, comme 6gen85) ; 5gen27 b (décomposition) ; 5gen30 tangentes horizontales, valeurs, inflexions, asymptotes sauf oblique. **Niveaux** : méthode 0 pour 5gen25 A, 5gen26, 5gen27 somme, 5gen29 (f′ donnée, démarche imposée), 5gen30 ; 1 sinon. Pièges dans les données : 5gen25 B deux graphiques de mêmes variations, C puissance de ax + b avec a ≠ 1 ; 5gen26 a < 0 (non affine) ; 5gen27 facteur trigonométrique d'argument ax + b dans un produit / quotient, quotient ambigu ; 5gen28 double tangence seulement (racine double de f′ = verdict : non notée) ; 5gen29 rationnelle avec CE (la racine double, verdict, n'est pas notée) ; 5gen30 point plein, branches de même signe, deux AH, aucune asymptote. Nombres 0 imposés pour 5gen25 et 5gen30 (« ≈ » = lecture sur quadrillage). Durées (constante → mesurée, 200 tirages libres + 30 par variante) : 5gen25 6 → 3–6 (niv. 1–3) ; 5gen26 8 → 6–8 (niv. 1–3) ; 5gen27 5 → 6–7 (niv. 1–3) ; 5gen28 7 → 8–10 (niv. 3–4) ; 5gen29 12 → 6–21 (niv. 1–4 ; irrationnelle avancée 21, charge 3 sur les valeurs) ; 5gen30 12 → 9–12 (niv. 1–3). Collecteur `corrige-5e5-m1` (outils de `corrige-5e4` + dérivée numérique d'un `(…)'`, fonctions f, f′, f″, u, v, u′, v′, g, g′, t de l'instance, variable h, chaînes « ⟺ » rouvertes, équations sans solution réelle comptées à part, lectures de 5gen30 et correspondance de 5gen25 comparées à l'instance) : 2 520 tirages, ≈ 22 800 relations, 0 fausse. Documents (2 graines, avec / sans regroupement, évaluation 2 séries + aménagée + feuille + Word) : 0 `.katex-error`, 0 formule coupée, 0 débordement à 680 / 820 / 1 280 px ; iPhone 13 : corrigé de l'étape ratée, scrollWidth 390, 0 erreur console.
- 4e ch. 8, moitié 1 (gen39–41, gen100–102 ; notés, `criteresDifficulte`) : aucun calcul numérique — le « Calcul » est la suite des propriétés, une relation par ligne (`\in`, `\notin`, `\parallel`, `\nparallel`, `\subset`, `\nsubseteq`, `\cap`, `=` ; ajout à `RELATIONS_COMMANDES` de `corrigeTableau.ts` pour l'alignement), la propriété DÉDUITE de la géométrie de l'instance à droite. Brique `4e/ui/corrigeEspace1.ts` (`FigureEspace` : sommets, faces, points définis — milieu, centre de face, point d'un segment ; `raisonDansPlan` / `raisonHorsPlan` — sommet de la face, milieu d'un segment du plan, « le plan coupe la face F suivant (XY), qui ne passe pas par G » —, `raisonSurDroite` / `raisonHorsDroite`, `raisonParalleleDirecte` : côtés opposés d'une face, « ABGH est un rectangle », droite des milieux, milieux de deux côtés opposés, centre = milieu des diagonales, parallélogramme à demi-côtés ; `lignesParallele` avec droite intermédiaire « deux droites parallèles à une même troisième », `lignesPointCommun` (point nommé dans les deux plans, ou M = (d₁) ∩ (d₂) dans une même face), `lignesPlansParalleles` (critère : deux droites SÉCANTES), `phrase` (formules d'un texte groupées `{…}`), `COURS_*` § 2–12). Une lettre par ÉCRAN : gen39 classification / justification ; gen40 un écran par côté direct, DEUX par point auxiliaire (« droites », « face », comme l'appli : `construireEnonce` réécrit, barème rattaché), puis fermeture (côtés sur leur face, vérification « faces parallèles coupées par le plan de coupe ») — l'appli (ordre libre de l'élève) appelle `etapesSegmentSection` / `etapesLignesSection` / `etapesFaceSection` avec l'état CONFIRMÉ de sa session (points connus dans SON ordre, point auxiliaire « I ») ; gen41 rayon d ∥ rayon connu, trace au sol d′ issue du PIED (A₀, E₀, K₀… nommés sur la figure du corrigé, traces en pointillés ; `d′ = (E₀E′)` quand le pied est déjà sur la trace connue), ombre = d ∩ d′ ou premier obstacle (A₁ = point au sol sans obstacle) ; gen100 / gen101 : la justification valable de l'écran est relue (parallélismes, points communs, droite d'intersection) et chaque morceau prouvé, son texte reste le Résultat ; gen101 et gen102 reçoivent la paire / le plan CONFIRMÉS de l'écran. Figures sans `docx` sorties des adaptateurs : `positionDroitePlan/figure.ts` (segment témoin ou point de percée K en vert), `sectionPlaneSolide/figure.ts`, `ombreSoleil/figure.ts` ; `formatDeuxDroitesPlan.ts` importe `texte` de `corrigeTableau`. Niveaux CONSTANTS dans un verdict (`sansCharge`, méthode 1, piège 0 sauf gen41 « obstacle » 1) : gen39 2 · 6 min (constante 5) ; gen40 3 · 9 min pour tout solide (la forme de la section est la réponse ; constante 12) ; gen41 simple 2 · 4, obstacle 3 · 5, direction inconnue 3 · 9–11 (constante 6 ; rayon = lecture) ; gen100 positions 2 · 7 (b = lecture), plan 2 · 6 (constante 5) ; gen101 2 · 6 (constante 7) ; gen102 3 · 8 (constante 8). Collecteur `corrige-4e8-m1/coll` (`geo.ts` : chaque relation évaluée sur les coordonnées 3D de l'instance — appartenance, parallélisme strict, inclusion, intersection de deux droites ou de deux plans) : ≈ 2 000 tirages, ≈ 26 000 relations, 0 fausse ; reste < 1 % de parallélismes justifiés « même direction » (gen101) et 1 / 300 critère de plans parallèles incomplet (aucune paire de droites NOMMÉES sécantes : point ouvert du générateur).
- 4e ch. 7, moitié 2 (gen49–54 ; notés, `criteresDifficulte`) : briques `4e/ui/corrigeAnalytique2.ts` (`COURS_*` § 7–10, `lignesCompleterCarre` une parenthèse à la fois, `lignesRacine` — racine d'un quotient, carré extrait —, `lignesEquationCercle` centre et rayon substitués bruts puis signes simplifiés, `lignesPointSurCercle`, `lignesDiscriminant` / `lignesSolutions` (trinôme entier), `finaliserAnalytique2`) ; une lettre par ÉCRAN, branchés dans les 6 applis. Figures sans `docx` sorties des adaptateurs : `equationCercle/figure.ts` (centre C, [CP], écarts du triangle de Pythagore pour le rayon indirect), `equationParabole/figure.ts` (axe en pointillés, K sur d). gen50 : ligne « on remplace » à fractions entre accolades (pleine largeur : le bloc défilait à 390 px). gen51 : S milieu de [KF], p par la chaîne de l'écran, vérification y_S − p/2 = directrice lue. gen53 : `construireEnonce` réécrit à une question par écran (`consigneEcran`, 8 / 7 écrans), barème rattaché aux écrans, bloc « Construction » (relation garantie par chaque geste : PF = r, dist(P ; d) = r, MK = MF…) ; tracé final sans calcul (geste à main levée). gen54 : parabole ramenée à sa forme réduite avant la substitution (y² s'éliminent), trinôme entier = celui de l'écran, Δ, solutions, seconde coordonnée par la droite, point vérifié dans la courbe ; niveau CONSTANT (3, 8 min, `sansCharge`) quel que soit le nombre de points. Lectures : gen49 a (et b en rayon direct), gen51 a ; écrans répétitifs de gen53 (couples / points suivants, tracé) comptés comme lectures ; piège p < 0 (gen51, gen52). Collecteur `corrige-4e7-m2/coll`.
- 4e ch. 2, moitié 1 (gen1–4, notés : `criteresDifficulte` ; lectures depuis le lot E de l'audit : signe de a (gen2), CE lue sur un dénominateur factorisé, racines lues sur une forme factorisée — la reconnaissance de la méthode est une DÉCISION et compte comme une étape) : briques `4e/ui/corrigeSecondDegre1.ts` (`COURS_*` § 1/2/4/5, nombres `c√k` exacts, reconnaissance testée ligne par ligne `c=0` / `b^2=4ac`…, factorisations jusqu'à la forme factorisée DE L'ÉCRAN, produit nul / CE facteur par facteur, Δ puis √Δ simplifiée et x₁, x₂, vérification Viète ou substitution, `finaliserCorrige` : formules des justifications et résultats rédigés groupées `{…}`) ; une lettre par ÉCRAN, lettres = `phasesExercice` du moteur (gen3 jusqu'à 11 écrans, gen4 jusqu'à 11) ; gen2 : figure allure + tableau de signes (racines marquées, solutions en gras), l'appli passe l'exercice COURANT (déjà réduit après simplification, `phasesInequation`) ; gen4 : produit en croix orienté pour retomber sur `equationIsolee`, sous-variante B factorisée par (x − p₃) avant de développer. Collecteur `corrige-4e2-m1` (ensemble final de gen2 relu point par point, solutions de gen1/gen4 remises dans l'équation de départ).
- 4e ch. 6, moitié 1 (gen20–29, notés : `criteresDifficulte`) : briques `4e/ui/corrigeVecteurs1.ts` (`COURS_*` § 1–17, `lignesComposantes` « extrémité − origine », `lignesMultiple`, `lignesNorme` (carrés, somme, racine simplifiée), critères de colinéarité / d'orthogonalité substitués, `lignesCritereLin` — produits de facteurs affines développés en identités en x ; au-delà de ≈ 32 caractères visibles, P₁ et P₂ calculés chacun sur deux lignes puis combinés (sinon le membre de droite se coupait à 680 px ou défilait à l'écran) —, `lignesPremierDegreNul`, `milliers`, étapes partagées gen20/gen21 `etapesTranslationPoint` / `etapesMultiplePoint`). Corrigés `4e/generateurs/<gen>/corrigeDetaille.ts`, une lettre par ÉCRAN (`SEQUENCES` / phases des applis ; gen25 « triangle » et « triangle avec x » : `construireEnonce` réécrit à 5 questions = 5 écrans, barème rattaché aux écrans), branchés dans les 10 applis (`corrigeDetaille` de `validation`). Figures sans `docx` sorties des adaptateurs (`constructionVectorielle/figure.ts`, `comparaisonVecteurs/figure.ts`, `reductionVectorielle/figureHtml.ts` — chaîne de Chasles en pointillés et vecteur réduit) ; gen27 : somme nommée \vec{w}, termes opposés annulés dans leur bloc, retournement, rangement, Chasles un raccord par ligne ; gen29 : normes notées R, F₁, F₂ / v_R, v₁, v₂ comme au § 17, valeurs en mémoire (« ≈ »), α₀ = sin⁻¹ puis sens par F₁ + F₂ cos θ, aucun radian. Lectures : gen25 conclusion du triangle, gen26 nature isocèle, gen29 configuration et direction. Sans charge (même calcul répété) : gen26 les trois longueurs, gen28 la sélection, gen25 « triangle avec x » b–e (leur longueur dépendait du sommet de l'angle droit, donc de la réponse) ; gen29 piège constant 0 (une déviation obtuse donne « Sud »). Durées (constante → mesurée) : gen20 3 → 4 ; gen21 3 → 4/6 ; gen22 5 → 6 ; gen23 3 → 4 ; gen24 4 → 4–8 ; gen25 5 → 4–12 ; gen26 5 → 4–8 ; gen27 3 → 4–6 ; gen28 4 → 6 ; gen29 8 → 9. Collecteur `corrige-4e6-m1` (vecteurs évalués composante par composante : `\vec{AB}`, colonnes, normes, points de gen21 ; x générique pour les identités, solution pour les équations) : 2 160 tirages, ≈ 25 000 égalités, 0 fausse.
- 4e ch. 7, moitié 1 — droites (gen42–48, notés : `criteresDifficulte`) : brique `4e/ui/corrigeAnalytique1.ts` (`COURS_*` § 1–6, `lignesVecteurDeuxPoints` « extrémité − origine », `lignesMultipleEntier` (vecteur lu fractionnaire → multiple entier), `lignesCoefficientsCartesiens` a = y_u, b = −x_u, c = −(a·x_A + b·y_A) comme l'écran de gen42, `lignesCartesienneParNormale` y_u(x − x_A) − x_u(y − y_A) = 0 distribuée / réduite / simplifiée, `lignesExpliciteY/X`, `lignesParametriques`, `lignesPointCartesienne` (coordonnée choisie, l'autre résolue), `lignesPointSur…` (vérifications), critères de colinéarité / d'orthogonalité avec chaque produit écrit `x_u·y_v − y_u·x_v`, `lignesSysteme2` (système e·U + f·V = k, inconnues nommées x/y ou t/s : équation à une inconnue lue, substitution sur un coefficient ±1, sinon combinaison ; une opération par ligne, reste fractionnaire divisé en `\dfrac{n}{d\cdot c}`), `lignesDistanceDeuxPoints`). Corrigés `4e/generateurs/<gen>/corrigeDetaille.ts`, une lettre par ÉCRAN, branchés dans les 7 applis (`corrigeDetaille` de `validation`) ; gen44 (étape « tracé ») et gen47 (parallèles, après le choix du point) reçoivent les points CONFIRMÉS de l'écran (ceux de l'élève, ou du moteur après trois échecs) — `pointEntierSurDroite` / `donneesResolution` de gen47 vivent maintenant dans le corrigé (l'adaptateur les importe). Figures sans `docx` : `lectureGraphiqueDroite/figure.ts` (A, B lus et point de contrôle C étiquetés), `constructionDroite/figure.ts` (droite par deux points donnés) ; `figureLotG` pour d et d′ (gen45), d, b, P, Q et l'angle droit (gen47), les deux droites et I (gen48). gen46 : notations du cours § 3 (`\tan\alpha = m`, touche tan⁻¹ en mode degrés, + 180° si négatif ; angle avec Oy `90° − tan⁻¹ m`), angles calculés au centième puis à l'unité (« ≈ »), vérification par le point (0 ; p) dans l'équation cartésienne. gen48 : nombres exacts partout (l'ancien corrigé imprimait « 8·(−0.3333…) » en param_param). Lectures : gen42 « point + vecteur » a, gen44 b (placer, tracer), gen45 et gen46 extraction depuis des équations paramétriques. Pièges dans les données : gen42 angle avec Oy, gen45 perpendiculaire à une droite parallèle à un axe, gen46 pente négative pour l'angle avec Ox ; nombres : gen46 angle non remarquable. Niveau CONSTANT dans un verdict : gen42 (forme explicite possible / impossible), gen45 reconnaissance (relation), gen48 (critères fixes par variante : 2 étapes, 3 pour deux paramétrages, `sansCharge`, méthode 1). Durées (constante → mesurée) : gen42 5 → 5–6 ; gen43 4 → 4 ; gen44 4 → 5–7 ; gen45 5 → 7–8 ; gen46 5 → 5–11 ; gen47 7 → 8–12 ; gen48 6 → 6 / 8. Collecteur `corrige-4e7-m1/coll` (vecteurs composante par composante, degrés `^\circ` avec « ≈ » toléré à la demi-unité du dernier chiffre écrit en degrés, paramètres t / s et points des instances, contrôle « fraction de fraction ») : 2 240 tirages, ≈ 27 000 égalités, 0 fausse.
- 4e ch. 4, moitié 1 (gen30–36, notés : `criteresDifficulte`) : briques `4e/ui/corrigeStatistique1.ts` (`COURS_*` § 1–7, `lignesSomme` / `lignesSommeProduits` — membre de droite ≤ 26 caractères visibles, sinon paquets « a+b+c=P » de gauche ≤ 18 : la colonne du milieu ne fait que ≈ 230 px à 680 px —, `couperSiLongue`, `ligneSeuil`, `ligneFrequence` « ×100 % = 20 % », `formulesInsecables` : formules des lignes de texte groupées `{…}`, sinon « h₁ = 32 % » se coupait après « = » en fin de ligne) ; une lettre par ÉCRAN (gen33 : 4 / 5 étapes, Q₁ et Q₃ séparés ; gen35 : 11 / 13 étapes, `etapesParQuestion` groupe les écrans par vraie question, ordre « classes » des questions = ordre des écrans) ; constructeurs d'étapes de gen32/33/34/36 réutilisés par gen35 sur l'exercice « mappé » ; figure de la boîte sortie dans `boiteMoustaches/figure.ts` (sans `docx`) ; lectures (min/max/mode, sommets du polygone, boîte tracée) comptées comme écrans de lecture.
- 4e ch. 4, gen37/38/108–112 : briques `4e/ui/corrigeStatistique2.ts` (`COURS_*` § 1–8, `lignesSomme` — membre de droite ≤ 26 caractères visibles, sinon paquets `S_1`, `S_2`… puis leur somme —, `formulesInsecables` pour les formules d'un Résultat / Ce qu'on utilise rédigé) ; arrondi orienté écrit avec une relation VRAIE (« ≈ 1,3571 ≥ 1,35 » par défaut, « ≤ 1,30 » par excès, borne « = 44,8 ≥ 44 ») ; gen38 : figure `4e/ui/figureComparaisonSeries.ts` (seuils n/4, n/2, 3n/4 et quartiles lus marqués) ; gen112 : la correction reprend la copie bloc par bloc (« Ligne k »). Niveaux notés (`criteresDifficulte`) ; lectures : gen38 récapitulatif et seuil simple, gen111 bâtons a et trompeur b, gen108 d.
  Corrections validées par l'utilisateur (à la source, écran = aides = papier = corrigé) :
  **gen38 « graphique », dispersion à 2 arguments** : σ reste un argument (le cours, § 8, compare les
  écarts-types ; une courbe cumulée d'une série DISCRÈTE redonne tout le tableau, chaque saut = une
  valeur et son effectif/sa fréquence) — la consigne dit de le CALCULER à partir des valeurs lues
  (calculatrice, mode statistique), l'aide 2 dit comment, le barème « écarts-types calculés à partir
  des valeurs lues » ; vérification inchangée (σ + écart interquartile ; l'étendue reste le piège).
  Remplacer σ par un indicateur lisible aurait laissé un seul argument valide sur les courbes.
  **Figure papier des courbes cumulées** : axe vertical de 0 (aucune graduation négative) au cumul
  total ; grille verticale passant par les seuils n/4, n/2, 3n/4 des DEUX séries (pas 1, 0,5, 1,25…
  — `grilleVerticaleCourbesCumulees`) ou par 25/50/75 % (pas 5), grille horizontale passant par chaque
  valeur xᵢ (`grilleHorizontaleCourbesCumulees`), lignes chiffrées plus marquées, deux seuils proches
  écrits de part et d'autre du cadre. Écran : `GrilleAdaptative` option `etiquettesYMin={0}` (la marge
  sous l'axe, place des nombres X, ne porte aucun nombre négatif).
  **Consignes, aides, réponses attendues en KaTeX sur tout le chapitre** (« seuil $\dfrac{n}{2}$ »,
  $Q_1$, $x_{\min}$, $1-\dfrac{1}{k^2}$, « − » typographique devant un nombre négatif) : les fonctions
  d'écran (`consigneQ1`, `texteAide…Niveau2`, `consigneLecture`, `formatQ1AttendueTexte`…) renvoient
  des segments texte/KaTeX, convertis tels quels en fragments pour le papier (titres d'étape compris) ;
  libellés en chaîne seule (titres de fiche, en-têtes de tableau) : indices Unicode (Q₁). Balayage
  (`notation.ts`, dossier de travail) : sorties papier + toutes les fonctions/constantes exportées des
  14 `ui/format*.ts`, 300 tirages par variante.
- 6e ch. 4, 6gen23–29 : briques `6e-6h/ui6e/corrigeIntegrales1.ts` — substitution `substituer`,
  `[F]ₐᵇ` en `\Big[…\Big]` puis F(b) − F(a) substitué (`lignesCrochet`, `lignesIntegralePoly` ;
  quand cette ligne dépasserait ≈ 48 caractères visibles, F(b) et F(a) sont calculés chacun sur leur
  ligne AVANT, puis « … = F(b) − F(a) = valeurs »), rationnels `Q`, trinôme, carré développé, `entoure`
  (`\Big(` au-delà de 14 caractères) ; 6gen23 réutilisé par 6gen24/25 via `etapesPhasePrimitive`.
  Étape « signe » : le résultat nomme chaque intervalle (« f ≥ 0 sur ]−2 ; 1[ »), jamais « f ≥ 0, f ≤ 0 » seul.
  **Valeur arrondie ou exacte = UNE fonction pour l'écran, le corrigé et la vérification**
  (`moteur6e/valeursIntegralesProblemes.ts`, 6gen29) : surplus (famille F) calculé avec Q et P
  arrondis au centième (`equilibreArrondiF`), écrit au centième dans le corrigé, réponse = cet arrondi
  au dixième (`surplusAuDixiemeF`, « S ≈ 28,9 » ; Q, P écrits « 3,96 ») ; vérification à un
  demi-dixième de ce surplus OU du surplus exact. Archimède : fraction débordée EXACTE en entiers
  (`fractionDebordeeArchimede`, 8r³/(3k²L²)) puis « = » décimal exact (≤ 6 décimales) ou « ≈ » trois
  chiffres significatifs (`fractionDebordeeLatex` : « 2/1875 ≈ 0,00107 ») ; consigne « fraction exacte
  ou trois chiffres significatifs » (écran et papier), tolérance relative 0,6 % (l'ancienne tolérance
  absolue 0,01 acceptait 0 pour un tiers des tirages). 6gen81 « fonction donnée » : un coefficient
  imprimé est TOUJOURS exact — tirage refait si c = a·(W/2)² a plus de 4 décimales (8,26875 était
  imprimé 8,2688 : les pieds ±5,25 n'étaient plus racines) ; contrôle sur 3 000 tirages par variante :
  coefficients imprimés relus en rationnels = coefficients du modèle, f(pieds annoncés) = 0 exactement.
  6gen81, intégrale (mur, section, parcelle) : coefficients, primitive, F(b), F(a) et aire EXACTS,
  calculés en rationnels depuis les données (`moteur6e/modeleAiresFormesReelles.ts::coefficientsExacts`,
  `integraleExacte`, `aireExacte` ; `aireCourbe` de la parcelle = cette fraction) — relire un flottant
  en fraction (tolérance 1e-7) donnait des fractions VOISINES mais fausses (F(6,5) « 11953/321 »,
  aire « 2895/68 »), et la parcelle « à retrouver » écrivait la primitive avec −0,0159x³ (écart de
  0,006 à 0,009 sur l'aire). Corrigé : « f(x) = » développée, « F(x) = », 𝒜 = ∫ f, = F(b) − F(a),
  = valeurs (fractions), = fraction réduite ≈ arrondi (au centième pour la parcelle, comme la
  consigne) ; c écrit « = −55/1152 ≈ −0,0477 » ; conversion en m² et valeur du terrain à partir de
  la fraction. Écran (réponse attendue, aide « une primitive de f ») : mêmes fonctions. Collecteur en
  mode strict (« = » à 1e-11 près, F(x) = ∫₀ˣ f recalculée à part) : 0 égalité fausse sur 400 tirages
  de la variante et 3 500 tirages (500 par variante) ; niveaux et durées inchangés (2 100 tirages).
  Trouvés par le même contrôle : volume de la gouttière en cm³ écrit au centième avec « = » → « ≈ »
  s'il n'est pas exact ; fraction de `valeurContexteTex` gardée seulement si elle est juste à 1e-9
  (« 204374/11 » pour un volume de tunnel de 18 579,456 m³).
  6gen23/24/25, sous-type G3 : coefficients A, B, **D** de `A/x + (Bx + D)/(x² + 1)` (champ `D` du
  type) — C reste la constante d'intégration, comme dans le cours ; la saisie « Bx + C » de la
  décomposition (sans D) reste acceptée, « + C » / « + K » en fin de primitive aussi.
- 6e ch. 4, 6gen77–84 : briques `6e-6h/ui6e/corrigeIntegrales2.ts` (renvois `COURS_*` § 1–7,
  `crochet`, `integraleTexte`, `lignesDepuisJustification` — justification rédigée éclatée en lignes,
  condition « pour / sur / car » rattachée à la ligne précédente) ; collecteur `corrige-6e4-m2` : ∫ par
  quadrature (Simpson, découpée aux entiers), crochets [F]ₐᵇ, ≤/≥/≈ contrôlés, unités converties.
- 5e ch. 3, 5gen44–49 : briques `5e-4h/ui5e/corrigeSuites2.ts` (renvois `COURS_*` § 1–4, rationnels,
  `lignesSommeArithmetique`, `sansRepetition`) ; identités en n (uₙ₊₁, u₂ₙ, uₙ₊₁ − uₙ) vérifiées pour TOUS les n
  candidats, termes `u_{…}` évalués depuis la suite de l'instance (collecteur `corrige-5e3-m2`). 5gen46 : coefficients
  du trinôme notés α, β, γ (a, b, c = les trois termes) ; `equationSimplifiee` divise exactement (plus de 0,999…x).
- 5e ch. 3, 5gen14–19 : briques `5e-4h/ui5e/corrigeSuites1.ts` (`COURS_*` § 1–6, rationnels `Q`,
  `lignesPremierDegre` avec ligne « même dénominateur », `lignesSommeGeometrique` en `\frac` intérieurs
  comme le cours, `fragmentsListe` : un résultat à plusieurs valeurs = une formule par valeur, sinon la
  liste passait à la ligne dans la formule) ; parenthèses simples, jamais `\big(` (« \big(−18 » rendait
  un moins binaire). 5gen14 : l'appli passe `ordreComplet` (la famille « cohérence » a 3 étapes papier
  mais 7 écrans). Collecteur `corrige-5e3-m1` : limites `\lim_{n\to+\infty}` évaluées en n = 10⁹,
  inégalités contrôlées, ≈ toléré à la demi-unité du dernier chiffre écrit (notation scientifique
  comprise), coupure d'une formule DANS une cellule détectée (`.katex-base` qui repart à gauche).
- 6e ch. 3, seconde moitié (6gen22, 6gen85–92) : briques `6e-6h/ui6e/corrigeLogarithmes2.ts` (`COURS_*` § 1–10, `dec`/`vaut`/`sci`,
  `fragmentsAide`) ; chaînes de l'écran (`fiche(e).calculs`, `chaineEquation`, `resolution`) éclatées aux « = », « ≈ », « ⟺ » ;
  valeur arrondie : le corrigé calcule avec les valeurs NON arrondies de la chaîne de l'écran (6gen89 `chaineLinearisation`,
  6gen22 B/C), jamais « arrondis substitués ≈ résultat exact » ; 6gen87 : dérivée ligne à ligne (`FonctionTangente.lignesDerivee`).
- 6e ch. 3, première moitié (6gen13–21) : briques `6e-6h/ui6e/corrigeLogarithmes1.ts` (`COURS_*` § 1–9, `parN`,
  `sommeTermes`, `logBase`) ; `finaliserCorrige` = `fractionsLisibles` (`\frac` → `\dfrac` hors indices/exposants),
  `typoLog` (« log », jamais `\log_{10}`), `justificationsInsecables` (formule d'une justification en groupe `{…}` :
  elle ne se coupe plus dans la colonne étroite). 6gen13 : valeur connue remplacée AVANT de distribuer ; chaîne trop
  longue (> 28 car. pondérés avec son membre de gauche) → « Sur le logarithme qui reste » puis « Dans l'expression
  complète ». Collecteur `corrige-6e3-m1` : `\lim` (point lointain + second essai pour 1^∞), `\log_b`, sh/ch.
  Écritures corrigées à la source (écran = aides = papier = corrigé) : 6gen13 sans lettre auxiliaire « r » dans
  la réponse affichée et le corrigé (logarithme qui reste en toutes lettres ; la SAISIE « … + r » reste acceptée) ;
  6gen21 `deriveePremiereLatex`/`deriveeSecondeLatex`/`formeDistribueeALatex` + `familles/latex.ts::coefFoisLatex`,
  `fractionCoefLatex` (jamais « 2(0 − ln x) », « 1( », « −1( », « (x)² ») ; 6gen16 `carreMoinsCarreLatex` (« x² − 1 ») ;
  6gen22 `facteurLatex`/`produitLatex`/`coefDevantLatex`/`coefVariableLatex`/`exposantDixLatex`
  (`formatLogarithmesProblemes.ts` : « (−1)·(−7) », « −log(X) », « e^{−t} », « 10^{−1,2} »).
- 4e ch. 2, moitié 2 (gen5, gen6, gen57, gen67 ; notés, `criteresDifficulte`) : briques `4e/ui/corrigeSecondDegre2.ts` (`COURS_*` § 1–7, un constructeur par écran du mécanisme « méthode la plus rapide » : réduction / mise en évidence, reconnaissance — tests c = 0, b = 0, b² = 4ac dans l'ordre du cours —, forme factorisée ou Δ, racines par produit nul ou formule, factorisation après Δ ; signes `ligneSigneLineaire` / `ligneSigneTrinome` « P < 0 ⟺ x ∈ ]r₁ ; r₂[ », lecture de S une ligne par zone et par racine) ; une lettre par ÉCRAN, séquence recalculée sur l'instance INITIALE (`ecransSignesProduit`, `ecransInequationRationnelle` = `ordrePhases` de l'appli ; gen6 garde l'instance initiale dans l'appli, la session réduit numérateur / dénominateur) ; vérification du tableau par une valeur test ; écrans de lecture (lot E de l'audit) : signe d'un facteur sans racine, réduction, racines lues sur la forme factorisée, phrase de conclusion (gen57) — le choix de la méthode et la factorisation après Δ comptent comme des étapes. Durées moyennes avant → après le lot E (1 000 tirages libres) : gen1 7,9 → 8,7 min ; gen2 8,6 → 8,5 ; gen3 13,4 → 14,8 ; gen4 18,1 → 18,7 ; gen5 12,9 → 14,4 ; gen6 16,9 → 18,5 ; gen57 13,1 → 13,1 ; gen67 8,0 → 8,0. Collecteur `corrige-4e2-m2` : équivalences de signe contrôlées en 60 points.
- 4e ch. 5, moitié 1 (gen14–18, gen76, gen78, gen79 ; notés, `criteresDifficulte`) : briques `4e/ui/corrigeCercleTrigo.ts` (`COURS_*` § 1–5, angles en degrés `deg` (plus de radians en 4e), réduction ligne à ligne « −480° + 2 × 360° = −480° + 720° », « = 240° » puis l'encadrement `0^\circ\leq 240^\circ<360^\circ`, `ligneQuadrant`, `lignesAnglePremierQuadrant` (+ retour comme vérification), signes une ligne par fonction, valeurs sur un axe `\cos 180^\circ=-1` « abscisse de M », `lignesValeurAssociee` « sin 300° = −sin 60° », « = −√3/2 », `lignesCandidats` (α₁, α₂, confondus sur un axe), `avecFinale` : la forme de l'écran en dernière ligne sauf si elle y est déjà) ; une lettre par ÉCRAN (`ecransDe` pour gen76/gen78, phases de l'appli ailleurs) ; écrans de lecture : gen14 b (quadrant) et d (signes) — sur un axe b et c —, gen15 a si l'angle est déjà dans [0° ; 360°[ et b sur un axe, gen76 « quadrant et signe » de chaque terme, gen79 a (départ et sens). Valeurs approchées depuis les valeurs NON arrondies : « α₂ = 180° − α₀ ≈ 162,5° » (gen78, `calculSolutionsLatex` qui substituait α₀ arrondi retiré), θ₀ = sin⁻¹|k| (gen79), « y non arrondi » ; gen17 : nombres = 0 (valeurs approchées DONNÉES, recopiées avec un signe) ; gen79 : méthode 2 (aucun modèle dans l'énoncé papier). Pièges de niveau : jamais la racine négative d'un carré ni le facteur nu d'un produit (gen78 : c'est la méthode). Collecteur `corrige-4e5-m1` : `^\circ` → × π/180, `\sin^{-1}`, `:`, `\pm` (comparaison en valeur absolue), « ≈ » toléré à la demi-unité du dernier chiffre écrit, équations en α / θ testées aux solutions EXACTES, équation sans solution détectée par balayage (non testable) ; 2 830 tirages (200 libres + 30 par variante), ≈ 26 900 égalités, 0 fausse. Corrigé à la source : intervalle `[0° ; 360°[` de gen18 écrit avec « ; » (la virgule se lisait comme une virgule décimale) ; `formatRotationsContexte`, `formatValeurExacte`, `formatEquationsTransformer` importent `texte`/`latex` de `corrigeTableau` (plus de `docx` dans les applis).

- 4e ch. 5, gen122 « Lire sur le cercle trigonométrique » (nouveau, Connaître ; noté) : corrigé `generateurs/lectureCercle/corrigeDetaille.ts` (partagé avec l'appli) — a) `\cos\theta=…`, `\sin\theta=…` « abscisse de M : graduation …, à gauche de l'axe vertical », vérification `\cos^2\theta+\sin^2\theta=\dfrac{3}{4}+\dfrac{1}{4}=1` ; b) `|\cos\theta|`, `\alpha`, les deux candidats de même cosinus (justification), `\sin\theta` qui tranche, formule du quadrant ligne à ligne (axes : candidats puis choix, sans α), vérification `\cos 120^\circ=…` ; c) `x_T=1`, `y_T=…` « graduation …, (OM) prolongée au-delà de O », `\tan\theta=y_T`, vérification par le quotient `\dfrac{\frac{…}{…}}{…}` — ou `\cos\theta=0` + verdict « n'est pas définie » ; figure (OM) + T en `figureHtml` (enveloppée à 8 cm). Lectures : a et c (`criteresDifficulte` = `etapesDuCorrige(…, ["a","c"])`, méthode 0, piège = M hors du quadrant I ou tan non définie) → niveaux 1–2, 6 min. Figure papier = figure de l'écran : quadrillage aux valeurs REMARQUABLES (lignes x, y = 0, ±1/2, ±√2/2, ±√3/2, ±1 dans [−1 ; 1]², graduées sur les demi-axes positifs seulement : le signe se lit au quadrant) et tangente x = 1 graduée en ±√3/3, ±1, ±√3 — √2/2 ≈ 0,71 et √3/2 ≈ 0,87 ne tombent sur aucune grille régulière. Collecteur (outils de `corrige-4e5-m1` recopiés dans le dossier `gen122`, variables θ, α, x_T, y_T) : 600 tirages, 12 620 égalités, 0 fausse.
- 4e ch. 5, moitié 2 — les triangles (gen19, gen58, gen73, gen74, gen75, gen77, gen80, gen81 ; notés, `criteresDifficulte`) : briques `4e/ui/corrigeTriangles.ts` (`COURS_*` § 3–7 ; loi des sinus isolée ligne à ligne pour un côté / pour un sinus, touche sin⁻¹ puis supplémentaire « (cours, § 4) », Al-Kashi pour un côté — substituée, carrés et produit calculés, carré, racine — et pour un angle — isolée en cos (ajout/retrait, division : une opération par ligne), fraction simplifiée, touche cos⁻¹ —, aire ½ · p · q · sin X, somme des angles). **Valeur en mémoire** (`Val` : `donnee`/`angleDonne` exactes, `coteMemoire`/`angleMemoire` écrites au centième / au dixième AVEC leurs zéros, « 125{,}0° ») : toute substitution d'une valeur arrondie est un « ≈ », le résultat qui la suit aussi (`relSubst`, `relApres`, `apres`) — jamais « 135 · sin 53,1° = 108 ». Une lettre par ÉCRAN (gen58 : pont, angles OU soustraction, cible, interprétation — l'écran « interprétation » manquait aux étapes papier : ajouté à `construireEnonce`). Figures dans le corrigé : parallélogramme résolu (gen80 a), arc de compas (gen74 d), deux configurations (gen75 « angle » c, `figureSvgPapier(e, true)`), figure résolue (gen77 e). Vérifications : Héron (gen19 b), aire retrouvée (gen75 « côté »), Al-Kashi après la loi des sinus (gen80 cap, gen75 Héron), contrôle de gen73 par Al-Kashi, inégalité triangulaire (gen80). gen81 (détective) sur le modèle de gen112 : la ligne refaite et « ≠ copie », constat chiffré (radians : la même fonction en rad et en degrés), blocs « Ligne k » — la copie recopie les valeurs ARRONDIES d'une ligne à l'autre et la valeur attendue de l'écran en dépend : le corrigé suit cette règle, avec « ≈ » devant toute valeur recopiée arrondie (même un entier issu d'un « ≈ » précédent). **Niveaux** — lectures : gen73 a (configuration), gen74 d (nombre de triangles), gen77 a et e, gen58 interprétation ; méthode 0 (gen74, gen75 sauf quadrilatère), 1 (gen19, gen73, gen81, gen75 quadrilatère), 2 (gen58, gen77, gen80) ; piège dans les données : gen19 Al-Kashi avec angle compris obtus, gen73 angle obtus à calculer en SAS/SSS, gen75 « angle » (un sinus, deux amplitudes) et quadrilatère à angle B obtus, gen77 « deux positions ». gen74 : niveau ET durée CONSTANTS (3 · moyen, 12 min, `sansCharge`) — 0, 1 ou 2 triangles est le verdict ; gen81 : piège constant 0 (le type d'erreur est la réponse de l'écran 2). Mesuré (200 tirages libres + 30 par variante) : gen19 niv. 3–4, 7 min ; gen58 4–5, 10–14 min (moy. 12,6) ; gen73 4–5, 12–14 (12,4) ; gen74 3, 12 ; gen75 1–5, 6–9 (7,5) ; gen77 5–6, 13–15 (13,3) ; gen80 5, 11–13 (12,5) ; gen81 4, 9–11 (10,1). Écritures corrigées à la source (écran = aides = papier = corrigé) : gen75 `egalOuEnviron` (« sin Ĉ = 0,875 », plus « ≈ » pour une valeur exacte) ; gen80 degrés `^\circ` (plus « ° » brut en mode math) et « ≈ » dans les aides qui substituent une valeur arrondie ; gen81 copie, aides et constats en `^\circ`, `membresLatex` / `relationResultat` (« a ≈ √52,42 », « 180° − sin⁻¹(0,8660) ≈ 120° », jamais « = ») ; formats d'écran de ces huit générateurs sans `docx` (`texte`/`latex` de `corrigeTableau`). Collecteur `corrige-4e5-m2` : degrés (`^\circ` → radians), `\hat{X}`, `\widehat{XYZ}`, noms de segments, `\sin^{-1}`, unités N/kN/km/h/nœuds ; « ≈ » toléré à la demi-unité du dernier chiffre écrit, PROPAGÉE à travers une substitution de valeurs arrondies — 2 800 tirages, ≈ 50 000 relations évaluées, 0 fausse.
- 5e ch. 2, moitié 1 (5gen6 arcs et secteurs, 5gen7 polygones, 5gen12 géométrie du cercle, 5gen8 paramètres d'une sinusoïde ; notés, `criteresDifficulte`) : brique `5e-4h/ui5e/corrigeTrigonometrie1.ts` (`COURS_*` § 1–4 avec espace insécable, rationnels `Q`, multiples de π exacts `piQ`/`piBrut` — la forme non réduite sur sa ligne puis « on simplifie par 15 » —, `lignesDegresVersRadians` « 75 × π/180 = 75π/180 = 5π/12 », `lignesRadiansVersDegres` « 5π/12 × 180/π = 5 × 180/12 = 5 × 15 = 75 » (nombre de degrés SANS ° dans la chaîne, ° au résultat), `lignesProduitPi`, `lignesQuotientPiParEntier`, `lignesQuotientPiParPi` (× inverse, π simplifié), `lignesAireSecteurExacte`, `lignesDifferencePi`, `RP` / `lignesFinRP` pour A, ω, φ, Φ, b, `approche` (arrondi avec ses zéros), `sansDoublons` qui retire aussi « =Y » après « X=Y ») ; une lettre par ÉCRAN (5gen6 `quantitesManquantes`, première ligne = substitution de l'aide de niveau 2 `formulesDisponibles(…)[0]`, r depuis A et θ par r² puis √ ; 5gen7 `sequencePolygone` ; 5gen12 `phasesDuScenario` ; 5gen8 `ORDRE_PHASES_SINUSOIDE`). 5gen12 : secteur balayé en valeurs EXACTES (θ multiple de π, A₁ − A₂ au même dénominateur, vérification ½(r₁² − r₂²)θ) ; segment et lentille : cos θ en fraction réduite, `\theta=\arccos\left(…\right)`, aires « = 72θ ≈ … » et « = 72(θ − sin θ) ≈ … » avec θ NON arrondi, lentille = somme des segments à 4 décimales ; croquis de l'énoncé en `figureHtml` de la première étape. Vérifications : retour aux degrés / radians, s ou A recalculé avec r trouvé, k × élémentaire (5gen7), ωT = 2π, −ωΦ = φ. **Lectures** (5gen8 seul) : A, ω, b, et φ en forme développée ou Φ en forme pré-factorisée (`lettresLectureSinusoide`). **Niveaux** : 5gen6 méthode 1 (2 → 3) / 0 (conversion), nombres 1 seulement pour la conversion décimale ; 5gen7 méthode 0, nombres 0 (valeurs en π acceptées sur papier) ; 5gen12 méthode 1 (secteur balayé, segment) / 2 (lentille), nombres 1 ; 5gen8 méthode 0, piège = A < 0 ou parenthèse « x + k » en forme pré-factorisée ; aucun piège ailleurs (convertir θ en radians est la méthode). Mesuré (200 tirages libres + 30 par variante) : 5gen6 2 → 3 niv. 3, 8 min, conversion niv. 1–2, 4–5 min (libre : moy. 7,2) ; 5gen7 niv. 2, 8 / 10 / 10 / 12 min selon les écrans « k côtés » ; 5gen8 niv. 2–3, 12 min ; 5gen12 secteur balayé et segment niv. 4, 11 min, lentille niv. 6, 23 min (9 écrans). Écritures corrigées à la source (écran = aides = papier = corrigé) : 5gen6 aide de niveau 2 « 75 × π/180 » (plus « 75° × π/180 »), fractions intérieures en `\frac` (plus deux `\dfrac` empilés, aussi 5gen8), conversion décimale « θ ≈ 2,15 » dans la réponse brève (plus « = »), consignes « valeur exacte, ou arrondie au centième » ; 5gen12 aides de niveau 1 en texte + KaTeX (plus « θ=acos(...) », « A=½r²θ » au clavier), « ≈ » dans les aides qui substituent une valeur arrondie (θ à 4 décimales), réponse attendue « θ ≈ 1,6961 ≈ 1,7 » (plus « 1,7 (1,6961) », deux nombres juxtaposés lus comme un produit). Collecteur `corrige-5e2-m1` (variables θ, r, s, A, θ₁, θ₂, A₁, A₂, ω, T, f_req, φ, Φ, b, x = 0,7 ; `\arccos` ajouté ; tolérance des « ≈ » additionnée sur une somme de valeurs arrondies) : 1 130 tirages, ≈ 24 000 égalités, 0 fausse.

- 6e ch. 2, moitié 1 (6gen6 limites, 6gen7 domaine et dérivée, 6gen8 graphique de la dérivée, 6gen9 équations ; notés, `criteresDifficulte` ; contrat papier complet — `enoncePapier`, `reponseBreve`, `bareme` —, `versionPapier` dans le registre) : brique `6e-6h/ui6e/corrigeExponentielles1.ts` (`COURS_*` § 1–4, `lim`, réexporte `finaliserCorrige`, nombres et termes de `corrigeLogarithmes1/2`) ; une lettre par ÉCRAN (`sequence…` = `phaseInitiale` → `phaseApres` du moteur) ; construireEnonce = une question par écran (titres « Étape n — … »), énoncé papier = l'expression + la consigne globale. 6gen6 : exposant / base (règle a > 1, 0 < a < 1, « on pose t = … »), terme dominant, « +∞ − ∞ » et « ∞·0 » levées par mise en évidence et croissances comparées, L'Hôpital écran par écran (forme 0/0 substituée, f′ et g′ par la règle de la chaîne avec u pour f et v pour g, « (cours, § 1) »), K : forme persistante vérifiée puis dérivées secondes, L : changement de variable puis pivot, N : loi des puissances ; G (retirée par un lot suivant) : corrigé minimal. Limites finies EXACTES partagées écran / corrigé / récapitulatif (`formatLimiteFinaleLatex` : « −\dfrac{2}{3}\ln(3) ≈ −0,7324 », 4 chiffres significatifs depuis la valeur non arrondie). 6gen7 : domaine résolu ligne à ligne (racine, dénominateur, arccos : « e^{x²−k} ≤ 1 = e⁰ »), chaîne u, u′, formule, substitution, forme finale (`deriveeFinaleLatex`), produit / quotient assemblés puis simplifiés (mise en évidence, simplification par k). 6gen8 : dérivée (quotient, 1/u) puis caractéristiques de f′ testées une par ligne, figure des candidats (bon mis en évidence) en `figureHtml`. 6gen9 : valeur réécrite en puissance de la même base, exposants égaux, premier / second degré (x₁ < x₂ quel que soit le signe de a), racine d'une puissance (contradiction écrite « n₁ ≠ 2n₂ », jamais une égalité fausse), t = bˣ (racine t ≤ 0 rejetée nommée), positivité ; AUCUN logarithme (décision de l'utilisateur) : t non puissance de la base → « x ≈ … » à la calculatrice. L'appli affiche le « Résultat » de l'étape comme réponse attendue (plus de flottant brut, plus de « vérifiée par équivalence numérique »). **Lectures** : 6gen7 domaine = ℝ (a) ; 6gen8 sélection après la dérivée (B, D : b). **Niveaux** : méthode 1 sauf 6gen6 A (0) et G (2), 6gen7 (0, E : 1), 6gen9 (0, C : 1) ; pièges dans les données : 6gen6 base < 1 ou x → 0⁻ sous une puissance impaire (A), « +∞ − ∞ » d'apparence −∞ (B), K, L, N, G ; 6gen7 racine cachée (C e), arccos (F) ; 6gen8 base < 1 (B), x = 0 exclu (D) ; 6gen9 racine t ≤ 0 (C) — « aucune solution » n'est pas un piège ; nombres : ln(a) ou e^{km} (6gen6 H–L), facteur ln(a), a ≠ e (6gen7), x non exact (6gen9 C). Mesuré (200 tirages libres + 30 par variante) : 6gen6 niv. 1–6, moy. 9,2 min (A 6, H–J 11, K 15) ; 6gen7 niv. 1–3, 5–9 min (moy. 6,9) ; 6gen8 niv. 2–3, 4–5 min ; 6gen9 niv. 1–5, 4–9 min (C 8,4–8,8). Écritures corrigées à la source (écran = aides = papier = corrigé) : 6gen6 base décimale « 0{,}5 » (plus « 0.5 »), « \sin(x−3) » au lieu de « \sin((x−3)) », « −x² » au lieu de « −1x² » (K), « −\frac{3}{x} » au lieu de « \frac{−3}{x} » (L, N), consignes de L sans « x/(−3) » ni « 1x », « (x)² » retiré (J), « \ln^{2}(a) » ; 6gen7 « x² − 9 » au lieu de « x² − 3² », aides du domaine (B) avec les données, facteur simple sans parenthèses ; 6gen8 base fractionnaire « \left(\dfrac{1}{4}\right)^{x} » et « \ln\left(\dfrac{1}{4}\right) » (l'exposant semblait porter sur le seul dénominateur), aide sans notation clavier ; 6gen9 « x ≈ 1{,}465 » (plus « x = 1.465 »), second membre en fraction au-delà de 3 décimales (plus « 0,001953125 », « 5,12e-7 »), consigne « t = 3ˣ » (plus « t = base^x »), consigne de l'écran 2 de A sans « CORRECT(E) ». `REECRITURES` : « Sélectionne le graphique qui représente la dérivée f'(x). ». Collecteur `corrige-6e2-m1` (outils de `corrige-6e3-m1`, limites infinies contrôlées en deux points de plus en plus lointains — signe et croissance —, « 0⁺ / 0⁻ » par le signe, f, g, u, v, w, N, D de l'instance, équations testées en leurs solutions) : 1 670 tirages, ≈ 15 300 égalités, 0 fausse.

- 5e ch. 2, moitié 2 (5gen9 lecture graphique, 5gen10 équations, 5gen11 extremums, 5gen13 modéliser ; notés, `criteresDifficulte`) : briques `5e-4h/ui5e/corrigeTrigonometrie2.ts` (`COURS_*` § 4–8, rationnels `Q`, expressions exactes a·π + b·α + c — α = arccos k donné par la calculatrice reste une LETTRE jusqu'à la dernière ligne « ≈ … » calculée depuis α non arrondi —, `lignesIsolerX` : on regroupe, on réduit, on multiplie par 1/a « chaque terme, la période aussi », on distribue ; `lignesSolutionsSerie` : une ligne par k « x = c + p·1 = valeur », plus un rejet de part et d'autre « < 0 », « ⩾ 2π »). Une lettre par ÉCRAN (5gen10 : `phaseInitiale`/`phaseApres` du moteur, la reconnaissance de la technique compte comme une étape ; 5gen13 : `ordreComplet`). 5gen10 : deux séries écrites ligne à ligne (même cosinus / angle opposé, même sinus / supplémentaire, une seule pour tan et pour ±1), produit (mise en évidence, deux équations, α et β si les deux facteurs demandent la calculatrice), substitution (remplacer, distribuer, réduire, Δ, t₁/t₂, produit des racines en vérification, racine rejetée « t₁ = 2 > 1 »), égalité (angle complémentaire réduit, série 2 « on distribue le signe − »), valeurs où une tangente n'est pas définie « cos(…) = 0 » en bloc « Valeurs écartées ». 5gen9 : max/min, deux maximums, x₀ lus une ligne chacun ; φ brut puis seconde chaîne « φ = brut + 2π » (jamais « φ = » deux valeurs). 5gen13 : B3 ω, φ par soustraction / addition membre à membre (α₁, α₂ en lettres), solutions `t = (1/ω)(α − φ + 2π·k) ≈ …`, intervalles `[t_g + kT ; t_d + kT] ≈ […]` coupés à la fenêtre. Écrans de lecture : 5gen9 a, b, c, f (b, |A|, T, Φ lus) ; 5gen13 « amplitude » de la grande roue (A = R). Écrans « solutions » / « intervalles » : étapes SANS charge (`lettresSansCharge`, comme les « termes proches » de 5gen15). Méthode : 5gen10 0 (directe) / 1 ; 5gen13 1 pour B2, B3 et l'inéquation (modèle donné : au plus 1). Pièges dans les données : 5gen9 b ≠ 0 ; 5gen10 ±1, produit non factorisé, tangente non définie, racine t rejetée ; 5gen11 A < 0 (maximums / minimums seuls) ; 5gen13 φ indéterminé (B1), minimum (3π/2), inéquation « ≤ ». Mesuré (200 tirages libres + 30 par variante) : 5gen9 niv. 3–4, 13 min ; 5gen10 1–6, 6–19 (moy. 12,9 ; produit 15,2) ; 5gen11 2–4, 8–9 ; 5gen13 1–6, 4–21 (moy. 13,0 ; B2 18,8). Écritures corrigées à la source (écran = papier = corrigé) : 5gen10 décimales au CENTIÈME (l'écran affichait « 1,3 + 6,3k », refusé par sa propre tolérance 0,01), « ≈ » devant une constante approchée (`relationBranche`), période 2π / π écrite en π, « 0 + » omis, ensemble des solutions en KaTeX (`formatEnsembleSolutionsLatex`, écran et récapitulatif), « t₁ = 0{,}5 : x = … » (virgule `{,}`, séries confondues écrites une fois), « −tan(x) » au lieu de « −1·tan(x) », texte « aucune solution » sans « |k| » (k est l'entier des séries) ; 5gen11 « \dfrac{1}{2}x » au lieu de « ½·x » ; 5gen13 séries « u ≈ … + 2kπ », « t ≈ … + 30k » (au lieu de « k·6,2832 »), modèle construit « f(t) ≈ … », « 28ω + φ ≈ … », « u = π/2 + kπ », consignes en fragments KaTeX (`consignePhaseFragments`, écran et titres papier, « − » typographique), données f₁, f₂ de B3 arrondies AVANT de calculer α₁, α₂, ω, φ (le modèle part des données imprimées). Collecteur `corrige-5e2-m2` (outils de `corrige-4e5-m1` + `\arccos`/`\arcsin`/`\arctan`, variables x, t, u, k, α, β, ω, φ, α₁, α₂, t_g, t_d prises dans chaque série ; une chaîne qui contient k doit être vraie pour au moins deux k ; solutions finales remises dans l'énoncé) : 1 100 tirages, ≈ 29 300 égalités, 0 fausse.
- 5e ch. 2, lot G (5gen54–57, nouveaux ; notés) : socle commun `ui5e/ecransTrigo.types.ts` (`DefinitionEcrans`), `moteur5e/sessionEcransTrigo.ts`, `components5e/EtapeEcransTrigo.tsx` + `AppEcransTrigo.tsx` (`?code=`, puces, corrigé de l'étape, `nombrePuces` : structure fixe quand un cas particulier a moins d'écrans), saisie `moteur5e/lectureValeurTrigo.ts` (π, √, fractions, arcsin, « 30° » = π/6, unités finales ignorées, « : » refusé), écritures `ui5e/nombresTrigo.ts` (`Q`, multiples de π). Corrigés dans `generateurs5e/<gen>/corrigeDetaille.ts`, une lettre par écran. **5gen54** (φ hors d'un extremum) : candidats exacts ou « π − arcsin m − 2π = −π − arcsin m ≈ … » (jamais « φ₂ = 7π/6 » puis « φ₂ = −5π/6 » : la forme brute est écrite sans « φ₂ = »), choix par le signe de cos φ, premier maximum k par k ; modèle « ≈ » quand φ est arrondi ; profil `calcul` = mode (sin φ ∈ {−1/2 ; 0 ; 1/2} ou touche sin⁻¹), sens au départ tiré 50/50 (verdict du choix fermé, jamais cas particulier). **5gen55** (inéquations) : exact partout, arc canonique du cours (sin ≥ : [α ; π − α], sin ≤ : [π − α ; 2π + α], cos ≥ : [−β ; β], cos ≤ : [β ; 2π − β]), figure du cercle en `figureHtml` (6,5 cm), intervalles k par k « [g ; d] ∩ [0 ; 2π[ = … » ; instance rejetée si 0 serait une solution isolée ; cas particulier « toujours » (|m| > 1) ; `forme` = fonction | sens inversé ou non. **5gen56** (Archimède) : trois vraies questions papier (n côtés, 2n, seuil), minorant arrondi par défaut et majorant par excès dans le corrigé (« ≤ » vrai même quand la borne est exacte), `calculatriceIndispensable`. **5gen57** (relevés réels) : trois vraies questions papier, tableau `tableauHtml` dans l'énoncé, argument de la prévision écrit à 5 décimales (sinon un « ≈ » tombe à la limite de la demi-unité). Pièges de niveau : 5gen54 1 (candidat à rejeter), 5gen55 1 si le coefficient est négatif ; méthode 1 / 0 / 0 / 2 ; lecture : 5gen57 a. Mesuré (300 tirages libres + 40 par variante) : 5gen54 niv. 4–5, 12–13 min ; 5gen55 1–3, 6–10 (moy. 9,5) ; 5gen56 3, 13 ; 5gen57 5, 14. Collecteur (outils de `corrige-5e2-m2` recopiés, variables φ, φ₁, φ₂, t, k, u, x, m, α) : 1 600 tirages, ≈ 36 600 égalités, 0 fausse. Barème : jamais « 0 pt sur c) » quand l'énoncé papier a de vraies questions (la lettre d'étape est réécrite en lettre de question) — nommer l'élément (« 0 pt sur le nombre de côtés »).

- 6e ch. 2, moitié 2 (6gen10 inéquations, 6gen11 étude de fonction, 6gen12 problèmes ; notés, `criteresDifficulte` ; lot D du contrat papier fait en même temps : `enoncePapier`, `reponseBreve`, `bareme`, `versionPapier` dans le registre) : brique `6e-6h/ui6e/corrigeExponentielles2.ts` (`COURS_*` § 1, 2, 4–7 ; réexporte les outils des briques logarithmes / intégrales ; `finaliserCorrige` = celui du 6e ch. 3 + fractions lisibles dans TOUTES les formules — une base `\frac{3}{10}` d'un « Ce qu'on utilise » sortait minuscule ; `lignesInequationAffine` sens changé en divisant par un négatif ; `demiDroite` ±∞ ouverts ; `lim` = `\lim\limits` (« x → a » sous « lim ») ; `tableauVariationLatex` (double barre d'une valeur interdite, limites des deux côtés)). Une lettre par ÉCRAN (6gen10 `phasesInequationExpo` = `phaseInitiale`/`phaseApres` ; 6gen11 séquence fixe a–f ; 6gen12 `PHASES_PAR_FAMILLE`). 6gen10 : second membre réécrit en puissance de la base une étape par ligne (décimal → fraction, `\dfrac{1}{5^2}`, `(a/b)^{-n}`), passage aux exposants avec « base > 1 : sens conservé / 0 < base < 1 : sens inversé » en justification, vérification par un entier de S (jamais 0) ; B : positivité « c·bˣ > 0 > −k », piège « logarithme d'un négatif » ; C-f / C-k : signe par zone (lignes conditionnelles « pour x < 0 »), Δ < 0 ; D variable : zéro puis équivalences « ⟺ » facteur par facteur, produit zone par zone, tableau de signes (`4e/…/tableauSignesLatex`) dans le résultat. 6gen11 : dérivées première et seconde ligne à ligne (B : règle du quotient sur f′, mise en évidence de −e^u), signes conditionnels, tableau de variation dans le résultat « croissance », graphiques candidats (le bon marqué) en `figureHtml` de l'étape f. 6gen12 : modèle, substitution, résolution (isoler la puissance, ln des deux membres), interprétation ; valeurs non arrondies jusqu'à la dernière ligne (`vautAbs` : « = » seulement si exact en ABSOLU — `vaut` compare en relatif et écrivait « = 9 954 834,2 »). **Lectures** : 6gen11 f (choisir le graphique), 6gen12 G c (comparer t_seuil et D). **Niveaux** (énoncé papier) : 6gen10 méthode 0 (A, B) / 1, piège = base ou rapport < 1, premier facteur négatif, facteur positif avant son zéro, C-k ; « toujours vraie / toujours fausse » (B, C-f) = cas particulier : pas de piège ; nombres 0. 6gen11 méthode 1 (B, C) / 0, piège = A coefficient de x négatif, B, C, D ; nombres 1 pour C (ln de la base). 6gen12 méthode 2 (A, B : l'élève construit le modèle) / 1 (forme donnée), piège = baisse (A), reste (B), r < 1 (C), C < 0 (D), G constant 0 (la décision est le verdict) ; nombres 1 sauf A « doublement ». Mesuré (200 tirages libres + 30 par variante) : 6gen10 niv. 1–4, 4–12 min (moy. 5,7 ; D variable 10,4) ; 6gen11 niv. 2–5, 13–15 min (moy. 13,8) ; 6gen12 niv. 3–6, 8–13 min (moy. 10,0 ; B 13 ; D 10,6). Énoncé papier : 6gen10 l'inéquation seule ; 6gen11 f + quatre graphiques + consigne globale (plus les six questions d'écran) ; 6gen12 contexte, données et vraies questions (B : modèle / complément(n) / seuil ; C : r et Q₀ / valeurs ; D : rapport / L / T(t) / prévision ; F, G : une par étape ; « k = … » retiré des données de A « doublement »). Écritures corrigées à la source (écran = aides = papier = corrigé) : 6gen10 aides sans notation clavier (« baseˣ », « base2^{2g(x)} », « ≤/< »), consignes de regroupement avec les vraies bases (plus de « [symbole] »), Δ avec (−b)², « 1·2ˣ », « 0−x », « −(x) », « 3·x² », zéro « x = −3 » ; 6gen11 asymptote oblique exacte (plus « y = −1.386…x »), positions à virgule, B « sur chaque intervalle du domaine » (plus « partout »), « Graphique C » (plus « n°3 »), consigne B avec la valeur de p, limites du récapitulatif en `\lim\limits` ; 6gen12 E « 0,5t » / « t » (plus « 0.5t », « 1t »), G « −t », « ≈ » et décision en `\text`, C « Q(5) ≈ … », unités en `\text`, aides sans notation clavier ; 6gen12 C : r, Q₀ et valeurs attendues recalculés depuis le v₂ IMPRIMÉ. **6gen12 D, données exactes** (décision de l'utilisateur, audit E1 : avant, la réponse de l'écran ne découlait pas des données imprimées dans 98 % des tirages, 10 % dégénérés) : ρ = r^d ∈ {1/2, 3/4, 4/5, 3/5, 2/5}, |C| multiple du carré du dénominateur, L ∈ {10, 15, 20, 25} ⇒ a, b, c ENTIERS, (b − c)/(a − b) = ρ et L exacts, jamais a − b = b − c ; « bas » : a = L − |C| ≥ 0 ; données nommées « a = … (t = 0) », consigne « il vaut r^d (d unités entre deux mesures) » ; tolérances : rapport 0,005, L 0,05, modèle 0,05 + l'écart d'un r arrondi au millième en chaque point testé. Test du moteur (3 000 tirages) : réponses recalculées sur les données imprimées = réponses de l'écran, acceptées par la vérification, L + 1 refusé ; 0 dégénéré. Niveau D : nombres 0 si d = 1.  Collecteur `corrige-6e2-m2` (outils de `corrige-6e3-m2` + `f''`, contrôles LOGIQUES `logique.ts` : lignes conditionnelles testées en 7 points de leur zone, équivalences « ⟺ » et inéquations successives d'un bloc à même valeur de vérité en 50 points, ensemble final relu contre l'énoncé, bornes testées exactement) : 570 tirages, ≈ 6 800 relations, ≈ 1 600 contrôles logiques, 0 fausse ; 6gen12 seul après les données exactes de D : 580 tirages, 9 200 relations, 0 fausse.

- 4e ch. 1 (gen7 analyse, gen8 transformations, gen9 forme canonique, gen55 optimisation ; notés) : brique `4e/ui/corrigeParabole.ts` (`COURS_*` § 1–3, trinôme, valeur f(x₀) ligne à ligne, x_S = −b/2a simplifiée, y_S, forme canonique a(x − x_S)² + y_S avec a DEVANT — p et q réservés aux translations ; réutilise `corrigeSecondDegre1`/`corrigeChapitre3`), figure `4e/ui/figureParabole.ts` (une seule échelle x / y, sommet et point croix sur les lignes, au moins 2 unités du côté de l'ouverture : figure du corrigé de gen8/gen9 ET graphique papier de gen8). Une lettre par écran ; gen7 sans Δ (raccourcis c = 0, b = 0 et a·c < 0, b² = 4ac, sinon sommet du côté de l'ouverture → « non factorisable », verdict de `groupe_methode`) ; gen8 un écran = une lettre (lecture + équation construite transformation par transformation, vérification par le point croix) ; gen55 : identification, relation, système (isoler, substituer, développer), domaine (avec la condition supplémentaire de l'énoncé), sommet, décision (bornes comparées quand le sommet est hors du domaine), conclusion ; espace fine des milliers dans tout le corrigé. Lectures : gen7 coefficients, allure, image, zéros ; gen9 b, d ; gen55 identification et conclusion. Méthode 2 en modélisation (gen55), 1 sinon ; piège = termes dans le désordre (gen7), x_S < 0 (gen9), p < 0 (gen8), 0 pour gen55 (le sommet hors du domaine est le verdict). Niveau et durée constants dans un verdict : gen7 « non factorisable » compté comme factorisation + zéros (14 min pour les 4 membres) ; gen55 identiques dans / hors du domaine (5 000 tirages par famille). Collecteur `corrige-4e1` : 1 130 tirages, ≈ 21 000 égalités, 0 fausse. Lots B–D de l'audit : modèle du 4e ch. 2 (`useTentativeLisible`, `AidesNiveaux`, textes `4e/ui/aidesParabole.ts`, `aidesOptimisation.ts`), « − – — » lus dans toutes les expressions ; choix fermés à 1 tentative : SOX (gen8, gen9), « sommet dans le domaine ? » (gen55) ; gen55 « forme parabolique » réécrite (t = 0, pieds au sol, hauteurs réalistes) ; « hors du domaine » ≈ 40 % par famille (`optimisation/contrainteSupplementaire.ts` : condition en mots « On ne retient que les cas où … vaut au moins k », présente dans 55 % des tirages ; tirages ajoutés APRÈS ceux de la famille : `?code=` inchangé quand le domaine ne change pas) ; gen7 `groupe_methode` (B ≠ A 30 / 30 plans réels), `forme` = ordre des termes.
- 5e ch. 1 (5gen1 domaine, 5gen2 décomposer, 5gen3 composer f et g, 5gen4 composée lue sur un graphique, 5gen5 fonctions en contexte ; notés, `criteresDifficulte`) : brique `5e-4h/ui5e/corrigeFonctions1.ts` (`COURS_*` § 1–5 ; `nb` = écriture de l'écran relue en fraction exacte d'abord — un 2/3 flottant n'est plus « 0.6667 » ; `lignesCondition` : condition résolue en chaîne « ⟺ » — on retire, on divise, sens changé par un négatif —, trinôme par Δ, racines x₁ < x₂ exactes ou « ≈ » au centième si Δ n'est pas un carré, racine double x₀, règle du signe de a en justification ; `ensembleDepuisPredicat`, `polyQLatex`, `ensFacteur` : réunion entre parenthèses avant « ∩ »). Une lettre par ÉCRAN : 5gen1 `phaseApresCE` (CE, résolution, domaine), 5gen3 `ordreComplet` (formule, conditions, c1, c2, domaine — `construireEnonce` réécrit : une question par écran, consignes de l'écran ; l'ancien découpage en 4 étapes ne suivait pas les écrans), 5gen4 une par question, 5gen5 `phasesContexte` (l'écran « tableau » de A1 devient l'étape a, rattachée à la première question papier). 5gen1 : une ligne par condition, facteurs d'un dénominateur factorisé un par un, intersection écrite `S₁ ∩ (ℝ \ {d})`, tableau de signes en `figureHtml`, vérification par une valeur exclue ou une borne. 5gen2 : une fonction par opération, puis la recomposition substitution par substitution (`h(g(x)) = h(A₁) = … = f(x)`). 5gen3 : x → g(x), parties affines calculées À PART (même dénominateur, développement), assemblage ; double condition ligne à ligne (dom de l'intérieure ; intérieure(x) dans le domaine de l'extérieure : quotient par tableau de signes, numérateur rendu entier — `lignesMoinsSeuil` —, racine élevée au carré, racine sur fraction zone par zone selon le signe du dénominateur, racine irrationnelle d'un trinôme nommée x₁ / x₂) ; intersection. 5gen4 : `(f∘g)(a) = f(g(a))`, une relation par chose lue, ou `dom f` lu et « b ∉ dom f ». 5gen5 : relevés → a, b, k ; Δ et solution négative rejetée ; système mis en forme (× x ou ÷ x), élimination, substitution ; chaînes de l'écran éclatées ; graphiques sortis dans `problemesContexte/graphes.ts` (sans `docx`, une ligne de quadrillage par unité de x), lecture annotée en figure ; valeurs retenues de l'appli passées au corrigé (`RetenusContexte`). **Lectures** : 5gen1 domaine de « pas de CE » ; 5gen4 toutes ; 5gen5 minimum lu (A1, A2), CV et CP lues, seuil. **Niveaux** : méthode 1 sauf 5gen1 simple (0), 5gen4 (0), 5gen5 A1 (2 : h, f, g construits) ; pièges dans les données : 5gen1 coefficient négatif / racine au dénominateur / exclusion dans l'intervalle / racine impaire / fraction sous racine (« pas de CE » et « toujours vraie » sont des cas particuliers), 5gen2 affine finale ou polynôme intérieur, 5gen3 intérieure rationnelle ou racine sur fraction, 5gen4 1, 5gen5 A2, B, C. Mesuré (200 tirages libres + 30 par variante) : 5gen1 niv. 1–4, 5–10 min (moy. 6,2 ; fraction sous racine 8,3) ; 5gen2 niv. 2–3, 4 min ; 5gen3 niv. 3–5, 8–38 min (moy. 18,4 ; racine sur fraction des deux côtés 26,6 : cinq écrans chargés) ; 5gen4 niv. 2, 6–7 min ; 5gen5 niv. 4–5, 10–14 min (moy. 11,8). Écritures corrigées à la source (écran = papier = corrigé) : 5gen1 facteur nul d'un dénominateur factorisé « x » / « x² » (plus « (x) », « (x)^2 ») ; 5gen3 écran « c2 » d'une fraction sous racine : la valeur qui annule le dénominateur n'est plus gardée (« ]−1 ; … », plus « [−1 ; … » — `solveur.ts`), réponse attendue sans « +- » ni « {x}^{2} » ni `-\left(15\sqrt{…}\right)`, quotient « (A/D)/(B/D) » simplifié par D (`simplificationExpression.ts::quotientMemeDenominateur` ; `rationalize` multipliait tout par D et développait : la réponse attendue sortait de l'écran à 390 px — le critère « simplifiée » de la vérification, structurel sur la saisie, est inchangé), consignes / aides sans « dom(f) » au clavier, `\operatorname{dom}` ; 5gen4 réponse attendue, réponse brève et barème en KaTeX (`resultatLatex`) ; 5gen5 « 1x^2 », « 1\sqrt{x} » retirés, « = » au lieu de « ≈ » devant une valeur exacte (évaluations de B, coût moyen), barème sans « g(x)/x ». Formules des textes (« Ce qu'on utilise », justifications, pièges : f(x), g(f(x)), Δ < 0, x³ = c, f + g…) en fragments KaTeX. Collecteur `corrige-5e1` (outils de `corrige-5e2-m1` + ensembles comparés borne à borne et crochet par crochet — intervalles, ℝ, `\setminus`, `∪`, `∩` —, chaînes « ⟺ » testées en ≈ 150 points, zones « Là où … » respectées, fonctions f, g, h… de l'instance) : 2 410 tirages, ≈ 17 000 égalités, ≈ 980 égalités d'ensembles, ≈ 13 700 équivalences, 0 fausse. Documents réels (2 graines, évaluation 2 séries + aménagée + feuille + Word du corrigé) : 0 débordement à 680, 820 et 1 280 px, 0 formule coupée, 0 `.katex-error` ; écran iPhone 13 : corrigé sous la réponse attendue, scrollWidth = 390. Piège d'outil : le serveur Vite de contrôle (`watch: null`) sert le code de son DÉMARRAGE — le relancer après chaque correction, sinon documents et captures montrent l'ancien code.

- 6e ch. 1 (6gen1 réciproque, 6gen2 valeurs cyclométriques, 6gen3 équations, 6gen4 dérivées, 6gen5 graphes ; notés ; contrat papier complet fait en même temps — `enoncePapier`, `reponseBreve`, `bareme`, `versionPapier`, `?code=` dans les 5 applis) : brique `6e-6h/ui6e/corrigeReciproques.ts` (`COURS_*` § 1–5, `NOM_ARC`, `IMAGE_ARC`, `DOMAINE_ARC`, `DERIVEE_ARC_U`, ensembles exacts ; réutilise `corrigeLogarithmes1/2` et les rationnels `Q` / `Poly` / `lignesTrinome` / `substituer` de `corrigeIntegrales1`). Une lettre par ÉCRAN (`PHASE_INITIALE`/`phaseApres` du moteur). 6gen1 : domaine (sens qui change), injectivité démontrée f(x₁) = f(x₂) ⟹ x₁ = x₂ (produit en croix pour l'homographique) ou contre-exemple symétrique p ± 1 + preuve sur la moitié, forme canonique, réciproque « on échange x et y, on isole y » ligne à ligne puis vérification f⁻¹(f(x₀)) = x₀, image encadrée ; la réciproque suit la moitié `cote` (papier : droite, l'autre acceptée ; appli : `coteChoisi`). 6gen2 : domaine testé, valeur remarquable (angle de référence, quadrant), angle principal justifié « trig(α) = y et α ∈ image », vérification par l'identité trig∘arc, piège arcsin(sin θ) ≠ θ. 6gen3 : tout en rationnels exacts depuis l'instance ; CE (encadrement, carré parfait), condition de compatibilité (variante 4), élimination (fonction appliquée aux deux membres, injectivité, identité puis carré), trinôme ramené à des coefficients entiers premiers entre eux, t = argument et T = t² (valeur négative de T écrite « T₁ < 0 », jamais une égalité fausse), tri par la CE puis par u, v et la condition. 6gen4 : u, u′, formule de la dérivée de l'arcfonction, substitution, simplification, une ligne chacune ; N′D et ND′ calculés à part (quotient) ; l'appli affiche le « Résultat » de l'étape comme réponse attendue (plus les aides de niveau 2 brutes) et partage ses consignes d'écran avec les titres papier (`consigneEcranDerivee`) ; plus `regroupable` (2 à 4 étapes). 6gen5 : domaine, bornes et asymptotes en valeurs EXACTES (multiples de π, π², racines de fractions) puis « ≈ » au centième, parité justifiée (bornes non opposées, f(−x) = ±f(x)), figure des candidats en `figureHtml`. **Lectures** : 6gen1 domaine ℝ (a), image ℝ (d), bijection (e) ; 6gen3 CE = ℝ ; 6gen4 B a. **Niveaux** : méthode 0 (6gen2 directe, 6gen3 1–2, 6gen4 A) / 1 ; piège : 6gen1 non injective ou inéquation de domaine à coefficient négatif, 6gen2 composée (constant : l'existence est la question) ou arccos d'un négatif, 6gen3 variante 4, même arcfonction (constant), coefficient négatif dans la CE, 6gen4 D, E, G, A arccos, 6gen5 k < 0 (A, B), D, E, F. Mesuré (300 tirages libres + 30 par variante) : 6gen1 niv. 2–4, 10–13 min (moy. 11,0) ; 6gen2 niv. 1–3, 4 min ; 6gen3 niv. 2–5, 9–16 min (moy. 10,9 ; variante 4 niv. 5, 14–16) ; 6gen4 niv. 1–4, 6–10 min (moy. 7,0) ; 6gen5 niv. 2–4, 5–7 min. Corrections à la source (écran = aides = papier = corrigé ; audit du chapitre, § 1) : 6gen3 4c CE fausse dans 100 % des tirages (u > 0 était dans la CE) → CE = domaine de arccos, u > 0 dans la condition de compatibilité, m > 0 toujours (sinon condition vide) ; 6gen5 E constante arrondie au centième À LA GÉNÉRATION, w₀ = −c/k recalculé ; 6gen5 A, B distracteur « échelle » jamais −k (deux graphes identiques, 5–6 % → 0 sur 2 000) ; 6gen2 valeur EXACTE exigée (`estFormeExacte`), aides « π/2 ou −π/2 » ; 6gen1 aides « monotone sur chacun des intervalles de son domaine » (domaine troué), consigne de l'écran image, réponse attendue « f⁻¹(x) = … » (plus un texte de méthode), « \sqrt{…} » pour l'indice 2, « −\dfrac{…}{5} » ; 6gen4 « [object Object] » du corrigé papier (B, C : 100 %) disparu avec l'ancien corrigé, aides sans « 1\cdot », « \sqrt{1x} », « −3^{2}x », « (x+(−2))^{2} » ; 6gen5 virgule décimale (« 0{,}25 », « 1{,}57 ») et « ≈ » ; 6gen3 consignes « sous la forme d'un intervalle pour x ». Collecteur `corrige-6e1` (outils de `corrige-6e2-m1`, variables x₁, x₂, y, t, T, u, v, fonctions f, u, N, D, w de l'instance ; réciproque contrôlée sur les deux moitiés) : 2 910 tirages, ≈ 29 600 égalités, 0 fausse. **0 formule coupée sur papier** (une ligne de calcul doit tenir dans la colonne du milieu, ≈ 230 px, même sécable) : 6gen3 variante 4 calculée avec les lettres u, v définies en tête (un produit de deux carrés de binômes en x sortait de la colonne ; le résultat remplace u et v), discriminant à gros coefficients en trois morceaux b², 4ac, Δ = b² − 4ac (`trinome`, au-delà de 20 caractères visibles ; brique partagée `lignesTrinome` intacte) ; 6gen4 D calculé avec R(x) = √(1 − u²), S(x) = N(x) + D(x) et D(x) nommés, expression complète seulement dans le Résultat encadré (produit de deux fractions) ; 6gen4 B produit éclaté u′g puis ug′ ; 6gen5 formules du résultat groupées `{…}`. Documents réels (2 graines × 4 plans partiels — la machine partagée tuait Chromium faute de mémoire sur le plan complet —, évaluation 2 séries + aménagée + feuille + Word du corrigé) : 0 débordement, 0 formule coupée à 680, 820 et 1 280 px, 0 `.katex-error`.
- 5e ch. 4 (5gen20 limites, 5gen21 asymptote oblique, 5gen22 lecture graphique, 5gen23 contexte, 5gen24 étude complète ; notés, `criteresDifficulte`) : brique `5e-4h/ui5e/corrigeLimites.ts` (`COURS_*` § 1–5, `lim` = `\lim\limits`, 0⁺ / 0⁻, polynômes entiers ; `monomesDe` relit un polynôme AFFICHÉ — l'ordre des termes de l'énoncé, tiré par instance — pour que la substitution suive l'écriture de l'élève ; `lignesValeur` : substitution, termes, somme, puissances calculées d'emblée puis termes directs quand le membre de droite dépasserait ≈ 26 caractères ; `miseEnEvidence` ; `divisionEuclidienne` tour par tour ; `lignesFactoriserTrinome` : mise en évidence, identité remarquable, sinon Δ ; `finaliser` : `\lim_` → `\lim\limits_` dans toutes les formules, y compris les réponses d'écran recopiées). Corrigés `generateurs5e/{limites,asymptoteOblique,lectureGraphiqueLimites,limitesContexte,etudeComplete}/corrigeDetaille.ts`, une lettre par ÉCRAN (`ordreComplet` du moteur), branchés dans les 5 applis (`corrigeDetaille` de `validation`). Figures sorties des adaptateurs sans `docx` : `lectureGraphiqueLimites/figures.ts`, `etudeComplete/figure.ts`. 5gen20 : f = N/D nommés (relus dans `formatBlocDonneesLatex`) ; reconnaissance par substitution de N(a) et D(a) ; 0/0 et k/0 : l'autre racine par le produit des racines `x₂ = c/(k·a)` (a = 0 : mise en évidence de x), simplification par (x − a) puis substitution, vérification f(a ± 0,001) ; k/0 : signe de chaque facteur de part et d'autre (`\lim_{x\to a^{-}}(x-a)=0^{-}`, D(x) → 0⁻, f → ±∞), conclusion = comparaison des deux limites ; ±∞ : limites de N et D, mise en évidence du terme de plus haut degré, simplification par la puissance commune, limite du quotient des parenthèses, limite finale par la limite de référence de xⁿ. 5gen21 : division posée tour par tour (terme du quotient, produit, `P(x) − Q·D(x)`), vérification Q·D + R = P, puis f = Q + R/D et f − (ax + b) → 0 ; via les limites : `a = lim f(x)/x` et `b = lim [f(x) − ax]` (même dénominateur, termes de plus haut degré), vérification f − (ax + b) = c/D → 0. 5gen22 : une relation par limite lue (« juste à gauche de x = −1, la branche monte le long de la droite x = −1 »), asymptotes une par ligne, pente d'une oblique entre (0 ; b) et (1 ; a + b), graphique annoté en `figureHtml` du résultat de l'étape b ; `construireEnonce` = les deux écrans (le papier garde une consigne). 5gen23 : `construireEnonce` = un écran par étape, consignes papier (`consigneEtapeLimitesContexte` : plus de « Choisis… ») ; interprétations (choix fermés) : relation lue + phrase correcte de l'écran en résultat ; club : valeurs exactes en fraction puis « ≈ » à l'unité, équation f(x) = k₀ multipliée par x + d, Δ, racine négative rejetée, premier entier ; population : division euclidienne, f(0) − b = a/p, valeur au centième et comparaison au seuil. 5gen24 : domaine (facteurs du dénominateur AFFICHÉ, identité remarquable ou Δ), N(r) en chaque valeur exclue, point vide (N divisé par (x − r) un terme du quotient à la fois — produit, reste Rₖ —, N₁ et D₁ nommés, simplification, limite par N₁(r)/D₁(r)), limites latérales sur la forme simplifiée N₁/D₁ factorisée, a et b sur la forme simplifiée (degrés plus bas), recoupement (N₁ = (ax + b)·D₁, reste du premier degré = 0, vérification f(s)), graphe sous le résultat de la dernière étape ; bonus : asymptote + 1/(x − r) mis au même dénominateur. **Lectures** : 5gen20 conclusion de k/0 ; 5gen21 conclusion (c) ; 5gen22 a et b (b compte s'il y a une oblique) ; 5gen23 prix de revient b, c, eau salée c, club d, population b ; 5gen24 asymptotes verticales et asymptote à l'infini. **Niveaux** : méthode 0 pour 5gen20 nombre réel, 5gen21 (technique imposée par la variante), 5gen22, 5gen23 prix de revient ; 2 pour le bonus de 5gen24 ; 1 sinon. Pièges dans les données : 5gen20 k/0 (constant dans les deux sous-cas : le nombre de limites est le verdict — niveau 4, 9 min pour les deux) et xⁿ impair en −∞ quand la limite est infinie ; 5gen22 point plein, branches de même signe, deux AH, aucune asymptote ; 5gen23 prix de revient (x = 0 hors du domaine réel, constant) et club (racine rejetée, entier suivant) — jamais le verdict croissance / régression (population constante sur ce point) ; 5gen24 point vide ou racine double. Nombres : 5gen23 lus sur le profil `calcul` (l'écran écrit « ≈ » même devant une valeur exacte). Mesuré (300 tirages libres + 30 par variante) : 5gen20 niv. 1–4, 4–10 min (moy. 7,4 ; nombre réel 4, 0/0 8, k/0 9, ±∞ 8–10) ; 5gen21 niv. 1, 7 min (deux étapes de calcul + une lecture, technique imposée) ; 5gen22 niv. 1–2, 4–5 min ; 5gen23 niv. 2–5, 6–14 min (moy. 8,6 ; club niv. 5, 12–14 ; population 2–3 selon que la valeur est exacte) ; 5gen24 niv. 3–5, 12–22 min (moy. 14,6 ; point vide + racine double + AO 20,4), bonus niv. 3, 6 min. Collecteur `corrige-5e4` (outils de `corrige-5e1` + `\lim\limits` évaluées de part et d'autre et en des points de plus en plus lointains, ±∞ et 0⁺ / 0⁻ par le signe et la croissance entre deux points, N, D, f, P, N₁, D₁, Cᵤ, C, V, Q de l'instance, équations vraies en une racine de l'instance, lectures de 5gen22 comparées à l'instance, domaine et AV de 5gen24) : 2 730 tirages, ≈ 37 100 relations dont ≈ 6 600 limites infinies / 0±, 0 fausse. **0 formule coupée sur papier** : division du point vide écrite « produit » puis « reste R₁(x), R₂(x)… » (membres de gauche courts — un membre de gauche long « N(x) − (…)(x + 2) » réduisait la colonne du milieu de tout le bloc), N₁ et D₁ nommés avant la simplification, substitution de plus de ≈ 26 caractères remplacée par les puissances calculées, puis par les termes. Documents (graines 4242 et 777, avec et sans regroupement a)/b)/c), évaluation 2 séries, feuille, aménagée, Word corrigé) : 0 `.katex-error`, 0 formule coupée à 680/820/1280, 0 débordement ; écran iPhone 13 (étapes ratées, valeurs fausses lisibles) : corrigé présent, scrollWidth 390, 0 erreur console.

- 4e ch. 6, moitié 2 (gen82–91 ; notés, `criteresDifficulte`) : briques `4e/ui/corrigeVecteurs2.ts` (`COURS_*` § 1–17, composantes « extrémité − origine », `lignesNorme` exacte, critère de colinéarité / produit scalaire substitués puis produits, translation, `finaliserVecteurs` : formules des justifications et des textes groupées `{…}` — elles se coupaient après « = » dans la colonne étroite) ; corrigés `4e/generateurs/<gen>/corrigeDetaille.ts`, une lettre par écran, branchés dans les 10 applis ; gen85 (démontrer : base écartée par un calcul, Chasles, k, propriété) et gen91 (détective : ligne refaite « ≠ copie », règle, blocs « Ligne k ») suivent leurs écrans ; un mot du chantier (gen88) s'écrit en équivalence « alignés ⟺ AC = k·AB », jamais comme une égalité affirmée ; gen87 garde t et x_A exacts jusqu'au « ≈ » final. Niveaux constants dans un verdict (gen82 « possible », gen84, gen88, gen89, gen91 : `sansCharge`, piège 0). Format des écrans : `texte`/`latex` de `corrigeTableau` (plus de `docx`). Collecteur `corrige-4e6-m2/coll` (`vecteurs.ts` : membres vectoriels évalués composante par composante — colonnes, `\vec{AB}` = B − A, normes, produits scalaires, `x_{AB}` ; « ≈ » à la demi-unité du dernier chiffre écrit).
- 4e ch. 8, moitié 2 (gen103–107 ; notés, `criteresDifficulte`) : brique `4e/ui/corrigeEspace2.ts` (`COURS_*` § 1–12, noms LaTeX `nomL` A′ → `A'`, L₀ → `L_0`, `ligneMilieu` « DI = IA », `lignesDroiteDansPlan`, `finaliserEspace2`). Une étape de raisonnement = les propriétés appliquées, une par ligne, nommée à droite : `X\in(P)`, `(AB)\subset(P)`, `(AB)\parallel(CD)`, `(AB)\nparallel(CD)`, `\{P\}=d_1\cap d_2`, `[AD]=ABCD\cap ADHE` (arête cachée = intersection de deux faces cachées), `X\in\text{horizontale de }Y`. `decouperLigneCalcul` ne connaît pas `\parallel` / `\subset` : ces lignes s'affichent pleine largeur (corrigeTableau.ts NON modifié). gen103 : critère écrit pour l'instance, témoins (points dans le plan, inclusion, leurre « parallèle mais hors du plan » écarté par `X\notin`), justification (côtés opposés, milieux en longueurs égales, droite des milieux) puis bloc « Conclusion » ; l'appli passe les `paires` confirmées (écrans 3–4 de « deux plans »). gen104 : longueur dessinée p/2, Δx = p·cos 45° = p√2/4 exact puis « ≈ », vérification Pythagore, fuyantes ∥ et de même longueur, (AC) ∩ (BD) = {O}, (OS) ⟂ (AB) ; faces vues calculées par `faceVue` (exporté de l'index). gen105 : droites nommées par les POSITIONS des points (`sceneComplete`), une ligne par droite support + intersection, vérification (F sur la ligne d'horizon ; dernier sommet de la boîte / du panneau), écran « affirmations » : chaque affirmation traduite en relation (table `RELATIONS`, 32 textes fixes). gen106 : pieds notés A₀, B₀, E₀ (« On note… »), plan vertical objet + mât, trace (L₀A₀), rayon (LA), intersection ; figures sorties dans `ombreLampe/figure.ts` (sans `docx`). gen107 : champ `ExerciceDetectiveEspace.tableau` (`controles` par ligne de la copie, `correction`) rédigé au tirage par chaque thème, SANS aléa (`?code=` inchangé) ; `texte`/`latex` du générateur pris dans `corrigeTableau` (plus de `docx`). Niveaux constants par variante, verdict compris : gen103 3 (8 / 10 min), gen104 pavé 1, prisme 2 (7 min), pyramide 3 (8 min) — b) « autres sommets » = écran de lecture sauf pyramide, piège 1 (face de gauche) prisme et pyramide, nombres 0 —, gen105 boîte / panneaux 2, carrelage / poteaux 3 (8 min), gen106 poteau / cube 1, mur / lampe 2 (6 min), gen107 3 (8 min, `sansCharge` : la longueur des contrôles dépend du verdict). Durées (constante → mesurée) : gen103 7 → 8–10, gen104 8 → 7–8, gen105 8 → 8, gen106 7 → 6, gen107 7 → 8. Collecteur `corrige-4e8-m2/coll` (`geometrie.ts` : chaque ligne ∈ / ⊂ / ∥ / ∦ / ⟂ / ∩ / longueurs / rapports contrôlée sur les positions 3D ou dessinées de l'instance).

**Chaque étape (= écran du générateur, lettre `sousQuestion`) contient, dans cet ordre :**
1. **Ce qu'on utilise** (`utilise`) : propriété / formule / méthode, avec le renvoi « (cours, point n) »
   (numéro `number` de la section du chapitre, appelée « point » partout — décision du 28/11/2026 ; « (cours, points 1 et 4) »
   pour deux ; jamais « § n » ni « section n » dans un texte, voir `content-authoring.md`, « Vocabulaire ») quand c'est pertinent ;
2. **Calcul** (`calcul`) : UNE transformation par ligne (`ligne(latex, justification)`), lignes
   alignées sur leur premier signe de relation (une ligne qui commence par « = » continue la
   précédente), règle utilisée à droite en petit italique (« on distribue », « car i² = −1 »,
   « on ajoute un tour, 2π = 8π/4 »). On ne saute que le calcul mental élémentaire. Jamais de « ; »
   entre deux égalités, jamais une ligne « Calcul » qui dit quoi faire sans le faire. Plusieurs
   blocs possibles dans une étape, avec un intitulé (`calcul(sq, lignes, intro, "Module")`) ;
3. **Résultat** (`resultat`), encadré (la réponse de l'écran, `formatReponseAttenduePhaseLatex…`) ;
4. **Vérification** (`verification`) quand elle est simple et parlante (substituer, recalculer un
   module, somme des racines nulle, valeur en x = π/3…) ;
5. **Piège** (`piege`), rattaché à SON étape (il s'affiche dans l'étape, plus à la fin).
Une étape de pure lecture ou de verdict peut n'avoir que « Ce qu'on utilise » + « Résultat ».
Typographie inchangée (« − », `{,}`, KaTeX, aucune notation clavier dans les justifications : une
formule y passe en fragments `[texte("car "), latex("i^{3}=-i")]`).

**Mécanique (commune à tous les chapitres) :**
- Contrat `EtapeCorrection` (`export/genererFeuilleExercices.ts`) : champs optionnels `type`
  (`utilise | calcul | resultat | verification | piege`) et `calcul: LigneCalcul[]`
  (`{ latex, justification? }`). Constructeurs et outils dans `export/corrigeTableau.ts` :
  `utilise`, `calcul`, `resultat`, `verification`, `piege`, `ligne`, `texte`/`latex` (SANS `docx`),
  `decouperLigneCalcul` (coupe au premier « = », `\approx`, `<`, `\notin`… de niveau 0),
  `lignesDepuisChaine` (éclate une chaîne « A=B=C » d'une fonction de l'écran en lignes alignées,
  avec une justification par égalité), `lignesDeLEtape`, `lettreEtape`.
- Rendu partagé : HTML `assemblerEvaluationHtml.ts::calculHtml` (grille 3 colonnes membre de
  gauche / suite / justification, `.calcul` insécable entre deux pages, KaTeX en ligne qui passe à
  la ligne dans sa cellule — mesuré : 0 formule coupée à 680, 820 et 1280 px), résultat
  `.resultat .cadre` ; Word `evaluationDocx.ts::calculDocx` (tableau sans bordure, rangées
  insécables, résultat dans un paragraphe encadré) ; écran `components/CorrigeDetailleEcran.tsx`
  (bloc de calcul plus large que l'écran : police du bloc réduite juste assez pour tenir, jamais
  sous 85 %, recalculée au changement de largeur — `useAjusterLargeur` ; au-delà, défilement
  horizontal. Mesuré iPhone 13 : gen96, gen98, gen99 0 bloc qui défile, contre 1 / 659, 11 / 708,
  5 / 809 avant).
- **Même source pour le papier et l'écran** : le corrigé de chaque générateur vit dans
  `generateurs*/<générateur>/corrigeDetaille.ts` (jamais dans `exportEvaluation.ts`, qui importe
  `docx`), importé par l'adaptateur ET par l'appli. L'appli passe
  `corrigeDetaille: <CorrigeDetailleEcran etapes={lignesDeLEtape(correction(exercice), lettreEtape(indexEcran))} />`
  dans son objet `validation` (`ValidationEtapeProps.corrigeDetaille`, affiché par `ValidationEcran`
  sous la réponse attendue quand elle est révélée) — aucun composant d'écran à modifier.
- **Consultable après CHAQUE réponse** (décision du professeur, 25/11/2026) : écran révélé →
  corrigé visible sous la réponse attendue (inchangé) ; bonne réponse → bouton « Voir comment on y
  arrive » (replié, ≥ 44 px, `aria-expanded`, `components/CorrigeDepliable.tsx`) qui déplie le MÊME
  nœud ; jamais avant la réponse (le bloc `validation` n'existe qu'une fois l'écran clos). Fiche
  d'une puce (`FicheReponseEcran`) : même bouton, réponse juste OU fausse, alimenté par
  `EntreeHistoriqueEtape.corrigeDetaille` (5e argument optionnel de plus pour `ecranClos(…,
  reponseAttendue, corrigeDetaille)`). Une seule source par appli : la fonction locale
  `corrigeDetailleEcranCourant()` (juste avant `const validation`, portée du composant) sert
  `validation.corrigeDetaille` ET l'entrée d'historique, appelée quand l'étape se clôt (l'écran
  courant est alors encore celui qui se ferme). Corrigé qui dépend de la réponse retenue :
  paramètre (`corrigeDetailleEcranCourant(etatSuivant)` pour gen distanceDroite / méthode rapide /
  5gen5, `(paire)` pour positionsPlans) ; section plane (gen40) calcule désormais son corrigé
  même quand l'écran est réussi. Un corrigé qui ne rend rien (`CorrigeDetailleEcran` sans ligne
  pour cette étape) n'affiche pas de bouton (détection dans le DOM avant peinture). Nouvelle
  appli avec fiche : même schéma, rien d'autre à câbler. **Toute appli à corrigé a désormais sa
  fiche** (lot 2, 25/11 : l'élève revoit à tout moment, depuis la puce, sa réponse ET le corrigé,
  juste ou faux) : les 24 applis sur coquille (`AppTransfertSecondDegre` ×22, `AppEspaceLotH` ×2)
  et 6gen100–109 (socle `AppEcransTrigo`) l'avaient déjà par leur socle ; branchées une à une :
  AppAnglesAssocies, AppComparaisonSeries, AppConstructionVectorielle, AppLectureGraphiqueDroite,
  AppPointVectoriel, AppQuelAngle, AppReductionVectorielle, AppTransformationsGraphiques, 5gen2,
  6gen2, 6gen5 (mono-écran : UNE puce, `segmentsDepuisHistorique(historique, 1, !enAttente)` —
  « Étape 1 / 1 », cliquable dès l'écran clos, vidée au nouvel exercice), AppHistogramme,
  AppMoyennePonderee, AppTableauFrequences, 5gen3, 5gen25 (puces historiques remplacées par
  `segmentsDepuisHistorique` : la dernière étape se clôt et se consulte comme les autres). Même
  outillage partout : `ecranClos`/`segmentsDepuisHistorique` (`4e/ui/historiqueProgression.tsx`,
  aussi importés depuis 5e/6e), `reponseAttendueEcran()` + `corrigeDetailleEcranCourant()` locales
  (une source pour la validation et la fiche). « Ta réponse » = la saisie RÉELLE, passée à
  `terminerEtape(nouvelEtat, votreReponse)` depuis le `onValider` : texte libre → `saisieEnLatex`
  (4e/5e) ou `saisieEnLatex6e` (`6e-6h/ui6e/saisieEnLatex6e.tsx`, lecteur 6e : π, √) ; nombre court →
  `saisieTexte` ; valeur déjà relue en nombre → `nombreDecimalSaisi` (jusqu'à 6 décimales, jamais
  arrondi à 2 comme `nombreSaisi`) ; choix → libellé de l'option. Quand le composant ne transmettait
  que la valeur relue, il passe aussi le texte tapé en 2e argument de `onValider` (seuils de
  `EtapeConditionsComposerFonctions`, `SaisiesApparierCyclo` de `EtapeApparierGraphiqueCyclo`) ;
  domaines (`EnsembleReelGuide`) : l'ensemble construit, valeurs relues. 5gen25, écran
  « justification » : pas de réponse attendue (comme à l'écran), le corrigé la donne. Non branchés
  (à faire avec leurs chantiers) : 6gen43–48, 6gen49–53, 6gen71. Vérifié lot 2 (dossier
  `corrige-puces-2`, `compare2.mjs` / `visuel2.mjs`, rejouant `?code=` pour le passage juste) : 50
  applis, 101 écrans clos comparés (85 révélés, 16 justes), corrigé de l'écran = corrigé de la fiche
  101 / 101, « Ta réponse » = la saisie, puces vides après « Nouvel exercice » ; 6 applis (gen17,
  gen27, gen38, gen31, 5gen25, 6gen2) en iPhone 13 et 1 280 px, clair / sombre, fiche juste et
  fiche fausse dépliées : bouton 48 px, `aria-expanded` true, scrollWidth = largeur, 0
  `.katex-error`, 0 erreur console. Lot 1 : vérifié 25/11 (dossier de travail
  `corrige-puces`, `compare.mjs` / `visuel.mjs`) : 240 applis du registre, 417 écrans clos comparés
  (377 révélés, 40 justes) — texte du corrigé de l'écran = texte du corrigé déplié dans la fiche de
  la puce, 417 / 417 ; iPhone 13 et 1 280 px, clair / sombre (9 générateurs 4e / 5e / 6e, figure
  dans le corrigé de 6gen148) : bouton 48 px, `aria-expanded` false → true, fiche défilable
  (`overflow-y: auto`, 560 px), scrollWidth = largeur, 0 `.katex-error`, 0 erreur console.
  Adaptateur enveloppé par `avecFractionsNormalisees` (6gen37, 6gen39) : l'appli applique le même
  enveloppement.
- Briques du chapitre « complexes » (`6e-6h/ui6e/corrigeComplexes.ts`, réutilisables) : produit,
  carré, division par le conjugué (dénominateur réel → division directe), somme, quotient
  `z = N/D`, racine carrée par identification, angles kπ/d ramenés dans ]−π ; π] ligne à ligne
  (`lignesRamenerAngle`), écritures exactes (`frac`, `cq`, `cv`, `parP`). Figures papier sans
  `docx` : `ui6e/papierComplexes.ts` (réexportées par `racinesNiemes/exportEvaluation.ts`).
- Valeurs intermédiaires toujours CALCULÉES depuis l'instance (jamais recopiées) ; quand l'écran a
  déjà une chaîne de calcul (`calculEtape`, `calculModuleLatex`…), l'éclater avec
  `lignesDepuisChaine` plutôt que la réécrire. Une chaîne d'écran n'écrit QUE des égalités vraies :
  pour ramener un angle dans ]−π ; π], la chaîne s'arrête à l'angle brut, puis une seconde chaîne
  (séparée par `\qquad`) retire / ajoute le tour — `calculArgumentZLatex` (6gen94) :
  « θ₁ + θ₂ = … = 19π/12 \qquad arg z = 19π/12 − 2π = 19π/12 − 24π/12 = −5π/12 » (l'ancienne
  écriture « 19π/12 = 19π/12 − 2π » était fausse) ; le corrigé l'éclate tel quel (source unique).
  Recherche faite sur les 16 générateurs du chapitre : c'était la seule chaîne de ce type fausse
  (`lignesRamenerAngle`, les corrections de quadrant « α ± π » de 6gen99 et 6gen39 sont justes).
- Pièges LaTeX trouvés par le contrôle : `\cdot${x}` collé à une lettre (`\cdoti`) → toujours
  `\cdot ` suivi d'une espace ; facteur « 2i » non parenthésé devant un exposant (`2i^2`) → `parP` ;
  deux nombres juxtaposés (« 33 » pour 3 × 3) → `juxtaposer(a, b)` (défaut de `lignesProduit`,
  `lignesProduitQ`) ; base fractionnaire d'une puissance toujours entre parenthèses.
- **Formule coupée sur papier** : KaTeX en ligne ne passe à la ligne qu'aux opérateurs de NIVEAU 0 ;
  un produit de longs facteurs `\left(…\right)\left(…\right)` est insécable et sortait de sa cellule
  à 680 px. Dans une ligne de calcul longue, crochets / parenthèses SIMPLES (`[(x+1)+(y+3)i]\,[…]`),
  jamais `\left…\right`.
- Ligne de calcul répétée (même LaTeX que la précédente, ou `\dfrac`/`\frac` près) : retirée
  (`sansDoublons`, filtre de `lignesEtape` dans 6gen42).

**6gen42 (problèmes avancés) — même niveau que les 15 autres.** Chaque étape de chaque variante a un
bloc « Calcul » (aucune étape de pure lecture) : lieux par le produit `(z − p₁)·conj(z − p₂)`
développé (partie Im ou Re, `mulLin` / `polyLatex` : polynômes exacts en x, y), carrés complétés
ligne à ligne, rayon `√(r²)` simplifié pas à pas (`lignesRacine` : carré extrait, racine d'un
quotient, dénominateur rendu rationnel) ; demi-droites par cos θ / sin θ ; droite et cercle vérifiés
en substituant leurs points ; système droite ∩ cercle par substitution (`y = ±…`, puis `x₁`, `x₂`) ;
famille C : développements, z z̄ = 1, différence `(p − p̄)(z − z̄) = −4b Im z` pour le contre-exemple ;
D : racines n-ièmes une par une, Δ et formule du second degré (indices x₁, x₂ dans l'ordre de
l'écran), α puis β avec vérification somme/produit ; E : quotient par le conjugué en entiers,
argument (forme r(cos θ + i sin θ) ou arctan + correction de quadrant), angle des directions.
**6gen93, étape « binôme »** : produit mixte → regroupement somme × différence, identité
remarquable, développement, exposants (une ligne chacun) ; puissance seule → binôme de Newton écrit
terme à terme, puis exposants.

**Contrôle numérique des équations (6gen42)** : l'évaluateur du collecteur reçoit des variables
(`x`, `y`, `m`, `\alpha`, `\beta`) fixées à un point du LIEU ou à la SOLUTION de l'instance
(`vars42.ts` : point d'un cercle, d'une demi-droite, milieu pondéré de [P₁P₂], q₁, x₁ et m₀, α et β…) :
chaque équation intermédiaire doit alors être vraie, comme chaque identité. Une ligne qui porte les
deux solutions s'écrit `y=\pm 2` puis `x_1=…`, `x_2=…` (sinon le point choisi en contredit une).

**Vérification (collecteur, ≥ 80 tirages + 12 par variante) :** chaque étape a « Ce qu'on
utilise » et « Résultat » ; aucune ligne non typée ; aucune ligne de calcul sans relation ; aucun
« ; » entre deux égalités ; KaTeX valide (`throwOnError`) ; pas de `NaN`/`undefined`/notation
clavier ; et **contrôle numérique de chaque égalité** : un évaluateur LaTeX → complexe (fractions,
racines, puissances, i, π, cos/sin, e^{iθ}, modules) compare les membres successifs de chaque
chaîne ; pour les identités trigonométriques (6gen38, 6gen93) la variable x est remplacée par 0,7.
Contrôles ajoutés au lot 6gen42 : étape sans « Calcul » (6gen42), et tout « - » précédé d'une espace
ou d'une parenthèse dans un texte (justification, « Ce qu'on utilise »…) — il a trouvé « argument
-π/2 » dans le corrigé de 6gen37 (corrigé).
Outils du pilote : `collecteur.ts`, `evalLatex.ts` (dossier de travail du chantier, à recopier).

**Lectures graphiques et décisions (4e ch. 3, 9 générateurs).** Toute étape a un bloc « Calcul »
(collecteur : 0 étape sans calcul), y compris les lectures et les verdicts. Conventions :
- **Lecture** = une ligne par chose lue, AVEC une relation, la justification dit où on lit :
  `x=-2` « asymptote verticale », `f(3)=0` « la courbe coupe Ox en x = 3 », `x\in]2;4[` « aucun
  tracé : exclus », `f(2)=f(5)=4` « palier », `(\text{TH};\text{TV})=(1;-3)` « point
  caractéristique lu ». Intervalles de variation : `x\in[a;b[` + « la courbe monte du point (a ; …)
  jusqu'au cercle vide (b ; …) » (extrémités lues : point plein, cercle vide, asymptote, bord).
- **Identifier la question** (gen70, écran « type ») : ligne « donnée » et ligne « cherché »,
  `x=10` puis `f(10)=\,?` (ou `f(x)=14`, `x=\,?`) ; inéquation `f(x)\geq 14` ; croissance
  `x_1<x_2\Rightarrow f(x_1)<f(x_2)`.
- **Facteur par le point croix** (gen10, gen69) : `\Delta x=x_c-\text{TH}` puis `=…`, idem Δy,
  puis `\text{CH}=\dfrac{1}{|\Delta x|}=2` (ou EH, EV, CV) ; signe de l'écart → symétrie (en
  justification). Écart vertical de la référence écrit `g(2)=2^3`, `=8`.
- **Équation construite transformation par transformation** (gen10) : `y=x^2`, puis une ligne
  `y=…` par transformation dans l'ordre de la formule unifiée (TH, CH/EH, SOY, EV/CV, SOX, TV),
  chaque expression produite par la fonction de l'écran (`formatEquationFonctionReferenceLatex`
  sur l'exercice partiellement « allumé »), dernière ligne `f(x)=…`, puis `=…` simplifiée (g paire
  / impaire). Vérification par le point croix (argument = 1, g(1) = 1).
- **Ensembles transformés** (gen72) : `D_0=[…]`, puis `D_1=…`, `D_2=…` — une ligne par
  transformation, la règle sur les bornes à droite (opération écrite en clair : `-2+3`,
  `\dfrac{-8}{2}` ; symétrie : bornes opposées ET échangées, chaque crochet suit sa borne ; borne
  infinie : `±\infty`, signe changé par une symétrie).
- **Parité** (gen13) : domaine non symétrique → `t\in\mathrm{dom}\,f`, `-t\notin\mathrm{dom}\,f` ;
  décalage → contre-exemple numérique `f(1)=…`, `f(-1)=…`, `f(-1)\neq f(1)` (t choisi pour que
  f(−t) ≠ ±f(t)) ; b = 0 → calcul littéral `f(-x)=…=f(x)` (ou `-f(x)`).
- **Raisonnement sur une fonction inconnue** (gen71 « déduction ») : la démonstration du sens de
  variation sur [−m ; 0] ligne à ligne (`-m\leq x_1<x_2\leq 0`, multiplication par −1, f sur
  [0 ; m], parité) ; comparaisons : ramener dans [0 ; m] avec la parité, ranger, conclure.
- **Choix d'une courbe** (gen71) : chaque condition testée sur la courbe (`f_{B}(1)=-6`,
  `\mathrm{im}\,f_{B}=…`, `\text{nombre d'asymptotes horizontales}=0`) — jamais une ligne sans
  relation.
- Un écran qui couvre plusieurs étapes papier (gen10 : « exercice » = b, c, d) : l'appli filtre
  par une table `LETTRES_PHASE` ; gen13 : `lettrePhaseCaracteristiquesAlgebriques(instance, phase)`
  (séparation/« se débarrasser » → étape intermédiaire, branches, validation). gen11 est
  regroupable a), b), c) : dans un groupe, ses six étapes s'affichent comme pour un exercice seul (à plat,
  sous la lettre de la ligne ; le collecteur compte 6 écrans pour lui).
- Fonctions intermédiaires (gen11, écrans EH/CH/SOY, TH, EV/CV/SOX) : `f_1`, `f_2`, `f_3` à
  l'écran (consignes, libellés des champs « f₁(x) = », légendes du graphique, réponse attendue,
  fiches des puces) ET dans le corrigé — une seule source, `formatGabaritEtape2Latex`… (noms
  `FONCTION_ETAPE2`…, `formatFormeCanoniqueFonctionsReference.ts`). f reste le nom de la fonction de
  départ et de la fonction finale ; la fonction de référence est g. La vérification ignore un
  préfixe « f(x) = » / « f₁(x) = » / « f_1(x) = » recopié (`sansPrefixeFonction`).
- gen69, modèle inverse : l'équation isolée s'écrit avec le numérateur a SIGNÉ
  (`modele.ts::fractionInverseLatex`, aide de l'écran 4 ET corrigé) ; les aides de l'écran 4
  disent « multiplie / divise par le coefficient a » avec sa valeur signée, jamais « le facteur »
  (qui vaut |a| au récapitulatif).
- gen69, numérateur du modèle inverse (écran 5, gaz/vélo) : on retire TV AVANT le produit,
  a = (y − TV)·(variable − TH), ou a = y(TH + 1) − TV — « le produit des deux grandeurs » seul donnait
  92 au lieu de 90 avec 2 h de pauses. Écritures communes à l'aide et au corrigé :
  `modele.ts::numerateurInverseLatex` (« T(v) − 2 = 90/v », « (T − 2) × v »). Son unité est le
  produit des unités des deux axes (km pour le vélo), pas celle de l'axe vertical.
- gen11, écran EV/CV/SOX et corrigé (étape e) : jamais « |a| » (a n'y est pas défini, et le
  coefficient de la forme canonique combine aussi CH/EH) — « le facteur écrit devant g dans le
  gabarit : son signe donne SOX, sa valeur sans le signe le rapport EV/CV ». Graphique : option
  `etiquettesLisibles` de `GrilleAdaptative` (nombres écrits = multiples du pas à écriture finie,
  espacés, jamais rognés ; pas de 1/3 → entiers seulement ; grille complète ; signe « − »).
  Mesuré : 0 chevauchement à 390 et 1280 px sur 300 tirages × 8 états par famille. **gen10**
  (`MafsGraphFonctionsReference`) : même option + `formatEtiquetteGrilleTypo` (`ui/mafsTransformation.ts`,
  virgule et « − », partagé avec gen11) et « − » dans la légende des points. Mesuré (harnais,
  300 tirages × 8 états — cible seule, avec curseurs neutres / justes / translations seules, zoom
  avant 1, 2, 4 crans, zoom arrière — boîtes englobantes) : états avec chevauchement 807 / 2 400
  à 390 px et 584 / 2 400 à 1 280 px (« 0,3333333333 » sur « 0,6666666666 » dans 386 états) →
  0 et 0 ; nombres rognés 2 062 et 1 834 → 0. `GrilleAdaptative` (option `etiquettesLisibles`) : un
  nombre Y qui toucherait un nombre X n'est pas écrit (croisement des deux lignes de nombres), et
  les nombres Y passent à gauche de l'axe quand il longe le bord droit.
  Autres graphes 4e à pas adaptatif par défaut (mantisse 10/3 de la décade 0,1–1 atteinte au zoom),
  mesurés dans l'appli (20 tirages × 12 états — initial, zoom avant cran par cran jusqu'à 8, retour,
  zoom arrière — à 390 et 1 280 px) : chevauchement de nombres d'un même axe au pas de 1/3 pour
  gen47 (`DistanceDroiteGraph`, 24–30 états / 240), gen38 (`ComparaisonSeriesGraph`, 5 / 96),
  gen33 (`PolygoneEffectifsGraph` / `LectureQuartileGraph`, 1 / 168) → option activée (gen35
  partage les deux graphes de gen33), formats `formatEtiquetteGrilleTypo` / `nombreFrTypo` : 0
  chevauchement après. gen8 (`MafsGraphTransformation`) et gen12 (`MafsGraphCaracteristiquesFonction`) :
  aucun chevauchement d'un même axe, mais au zoom un nombre X posé sur un nombre Y au croisement des
  axes (gen8 26 / 240 états à 390 px, 17 / 240 à 1 280 px ; gen12 1 / 240 et 1 / 240) et des nombres
  rognés au bord (gen8 214 et 173 états, gen12 213 et 135) → option activée + `formatEtiquetteGrilleTypo`,
  grille inchangée (valeurs à lire sur ses lignes) : 0 chevauchement, 0 nombre rogné après (même mesure).
  gen9 : option non activée (aucun chevauchement).
  Graphes à pas fixe (`EquationCercleGraph`, `EquationParaboleGraph`, `ConstructionDroiteGraph`,
  `LectureGraphiqueDroiteGraph`) ou à mantisses propres (`BoiteMoustachesGraph`) : pas de 1/3 impossible.
- Briques partagées sans `docx` : `4e/ui/corrigeChapitre3.ts` (`q` exact, `plusQ`, `mono`,
  `somme`, `polynome`, `lignesPremierDegre` — reste fractionnaire n/d divisé en `\dfrac{n}{d\cdot a}`,
  jamais de fraction de fraction —, `racineCarreeLatex`, `racineCubiqueLatex`, `sansDoublons`,
  renvois `COURS_*`). Figures sorties des adaptateurs : `fonctionsReference/figures.ts`,
  `caracteristiquesFonction/figure.ts`, `portraitRobotFonction/figures.ts` ;
  `formatTransformationsEnsembles.ts` importe `texte`/`latex` de `corrigeTableau` (plus de `docx`).
- Écran étroit : la justification passe sous sa ligne et s'enroule (`.cc-j { contain: inline-size }`,
  `theme.css`) — avant, une justification longue élargissait la grille et sortait de l'écran.
- Collecteur étendu (dossier `corrige-4e3`) : `env.ts` donne à l'évaluateur les fonctions nommées
  de l'instance (`f`, `t`, `c`, `E`…, valeur exacte du moteur) et des valeurs candidates des
  variables (solutions, bornes, points lus + valeurs génériques) : une identité doit être vraie pour
  une valeur générique, une équation pour au moins une valeur notable ; intervalles comparés borne
  à borne ET crochet par crochet ; équations sans solution réelle (Δ < 0, carré = négatif, aucune
  branche retenue) comptées « non testables ». Mesuré : 1 950 tirages (120 libres + 15 par variante), ≈ 19 000 égalités évaluées, 0 fausse.

## Vérification avant de pousser

1. Collecteur esbuild sur les adaptateurs (≥ 80 tirages + chaque variante) : relire les énoncés
   papier par famille ; chercher « CORRECT », « étape précédente » dans l'énoncé, « sur a) », notation
   clavier (`^`, `sqrt`, `log_`, `e^`) dans le corrigé et le barème.
2. Documents RÉELS via le pipeline : Vite (config `vite.nowatch.mjs`, port dédié, tuer par PID exact
   — `npx` lance un enfant, vérifier avec `ps` que l'ancien serveur est mort avant de relancer), puis
   `import('/src/lib/evaluationLocal.ts')` dans Playwright → `genererDocumentsDepuisPlan(plan)` en
   mode `exercice` et `evaluation`, `versionAmenagee: true`, plusieurs graines.
3. Débordements : 0 à 680 px impression (largeur imprimable A4) et 1280 px ; téléphone émulé
   (scrollWidth = 820) ; rendu PDF A4 relu à l'œil (en-tête, QR codes, corrigé, grille).
4. `npm run build` (inclut `verifier-enonces-evaluation`).
5. Rappeler à l'utilisateur que les fichiers déjà téléchargés sont des copies figées : regénérer.

## Onglet « Connaître » : « Formule » et « Formule + démonstration » (décision utilisateur)

L'ancienne ligne « Questions ouvertes — formules / démonstrations » est remplacée par DEUX types
(`TypeQuestionEvaluation`) :
- **`formule`** — « Formule » : **banque écrite à la main**, chapitre par chapitre (décision de
  l'utilisateur, 22/11/2026 : les questions fabriquées depuis le formulaire — membre de droite masqué,
  condition seule, « Écris la formule : pour $x\in[-1;1]$. » — n'avaient souvent aucun sens).
  `src/lib/questionsFormules/` (`niveau4e.ts`, `niveau5e.ts`, `niveau6e.ts`, type `QuestionFormuleBrute`
  `{ id, enonce, corrige }`) : `chapitre → section → questions` ; `deriveQuestionsFormules(chapitre,
  sectionId)` la lit (même signature ; le chapitre porte `slug` ou `chapitreSlug`). 384 questions,
  23 chapitres (8 à 34 par chapitre). **Règles de rédaction** : énoncé autonome (de quoi on parle, ce
  qu'on attend, notations du cours — relire la section), réponse jamais lisible dans l'énoncé (corrigé :
  la formule et sa condition si elle compte), formules jumelles regroupées mais courtes (≈ 1 pt),
  rattachée à la section où la formule est enseignée, jamais une formule absente du chapitre, RichText
  du site (KaTeX strict : `^\circ`, pas de « ° » ni d'accent en mode math → `\text{…}`), 4e : degrés,
  « critère de colinéarité ». **Ids** : une question qui reprend une ancienne formule garde l'ANCIEN id
  (`normaliserCle(formule.text)`, 371 / 384) — un plan enregistré avec un `choix` explicite recharge la
  question correspondante ; sinon un id court. **Plan rechargé avec un id disparu**
  (`nettoyerChoixIntrouvables`, appelé par `chargerPlan`) : id retiré du choix (et de ses points) ; plus
  aucun id → la ligne repasse au tirage au hasard du même nombre ; avis sous les messages du panneau
  (les documents rechargés gardent l'ancien énoncé, enregistré dans le plan). `construireItemsPayload` :
  un choix dont aucun id n'existe tire au hasard au lieu de faire disparaître la ligne. Contrôle au
  build (`verifier-enonces-evaluation.mjs`) : chapitre et section existants, ids uniques, pas de « $ »
  orphelin ni « $$ ». Ajouter une question : l'écrire dans le fichier du niveau, puis relire la liste.
- **`demonstration`** — « Formule + démonstration » : uniquement les blocs `exempleLibre` dont le
  label commence par « Démonstration » (`estBlocDemonstration`). Les exemples résolus (calculs)
  ne sont PLUS proposés dans Connaître (ils relèvent d'Appliquer) ; leurs énoncés par clé restent
  dans `ENONCES_DEMONSTRATION` (contrôlés au build) mais ne sont plus tirés.
Un plan enregistré avant ce changement est complété au chargement (lignes manquantes ajoutées
depuis `lignesInitiales`, lignes enregistrées reprises telles quelles).

### Énoncés de démonstration et choix des questions (décisions de l'utilisateur)

- **Énoncé = ce qu'il faut démontrer, jamais la méthode.** Pas de « en complétant le carré »,
  « à l'aide de Pythagore », « en posant… », « par l'absurde », « en démontrant les deux sens »…
  Restent : les hypothèses et notations nécessaires, les vraies sous-questions (« puis déduis-en… »)
  et, quand le résultat serait sinon une formule à réciter, le cadre imposé (« à partir de la
  définition du nombre dérivé »). Deux démonstrations d'un même résultat ont alors le même énoncé :
  le tirage au hasard n'en prend qu'une (`sansDoublonsEnonce`).
- **Choix explicite** (`LigneSelection.choix`, ids `QuestionOuverte.id`) : bouton « Choisir » sur les
  lignes « Formule » et « Formule + démonstration » — liste à cocher (titre du bloc, énoncé, nombre
  d'étapes du corrigé). Questions cochées = exactement celles-là, les MÊMES dans toutes les séries.
  **Points par question choisie** (`LigneSelection.pointsParChoix`, `QuestionOuverte.points` dans le
  payload) : une démonstration longue peut valoir plus qu'une courte ; la colonne « Points » de la
  ligne affiche alors la somme (lecture seule).
- **Sans choix**, « Formule » et « Formule + démonstration » sont aussi tirées une seule fois pour
  toutes les séries (équité : jamais une démonstration longue pour A et une courte pour B). La
  « compréhension » garde un tirage par série.
- **Exception : case « Différent pour chaque série »** (section suivante) — cochée, les questions choisies (ou tirées) sont
  RÉPARTIES entre les séries au lieu d'être les mêmes partout.

## Différent pour chaque série (02/12/2026)

Demande du professeur : avec plusieurs séries (anti-triche), les exercices se ressemblaient trop (une ligne donnait les
MÊMES variantes à toutes les séries) et les questions « Connaître » choisies étaient les mêmes démonstrations en A, B, C.
Décision : **« Répartir entre les séries »** — sur chaque ligne, une case **« Différent pour chaque série »**
(`LigneSelection.differentParSerie`, facultative), visible SEULEMENT à partir de 2 séries (évaluation et examen ; jamais en
feuille d'exercices, toujours une série). Défaut : décochée → comportement d'avant, plan identique octet pour octet à graines
égales (mesuré : 60 plans — items et `PlanDocument` — ancien code `c3c705b` / nouveau code, même `Math.random`, 1 / 2 / 3
séries, interdite / autorisée, évaluation et examen : identiques). Un ancien plan (sans le champ) se relit à l'identique.

**Règles (module pur `lib/repartitionSeries.ts`, seule source : panneau ET `construireItemsPayload`)** :
- `repartirEntreSeries(total, parSerie, séries)` : place après place, chaque série prend, dans l'ordre et en tournant,
  l'élément le MOINS utilisé qu'elle n'a pas encore. Assez d'éléments (≥ séries × parSerie) → aucun élément commun (série A
  le 1er, B le 2e, C le 3e, puis la place suivante : A 1er et 4e, B 2e et 5e…) ; sinon usages équilibrés (écart ≤ 1), jamais
  deux fois le même dans une série, jamais deux séries identiques quand c'est possible (4 éléments, 3 séries × 2 : A {1, 4},
  B {2, 1}, C {3, 2}).
- **Exercice** (`repartitionExercice`) : éléments = variantes cochées de la ligne (clés de `parVariante`, copies « id~n »
  comprises — chaque copie a ses propres réglages —, variantes exclues par la calculatrice retirées) ; `parSerie` =
  ⌈variantes / séries⌉ (3 variantes, 3 séries → 1 chacune ; 2 variantes, 3 séries → la série C reprend la variante de A ;
  6 variantes, 3 séries → 2 chacune). Moins de deux variantes actives : rien à répartir (toutes les séries reprennent la
  variante, autres nombres ; le panneau le dit).
- **Même nombre de questions et mêmes points dans chaque série** : la SÉRIE A fixe, place par place, le nombre d'exercices
  et les points (ceux de SA variante) ; les autres séries les reprennent avec leur variante (`ligneDeLaSerie`). Variante ×2
  à 3 pts en A → la variante de B est aussi tirée 2 fois à 3 pts, même si sa rangée dit 1 × 4 pts (le panneau le signale :
  « Même nombre d'exercices et mêmes points dans chaque série, ceux de la série A — « Racine double » : 2 × 3 pts (au lieu de
  1 × 4) »). Ainsi le total, la grille et l'examen à total fixé sont les mêmes pour toutes les séries ; « Ajuster au total »
  ne règle que les unités de la série A (somme exacte). Durées estimées différentes (≥ 2 min d'écart entre séries) : note
  discrète « Durées estimées différentes : A ≈ 7 min · B ≈ 10 min · C ≈ 6 min ».
- **Réglages, groupes à verdict, cas particuliers** : chaque variante garde SES réglages (paramètres décochés, case « cas
  particulier » — la dernière question de la variante, dans la série qui la tire). Un groupe « à verdict » est une variante
  comme une autre : réparti, puis la variante réelle de chaque question est tirée dans le paquet du groupe (inchangé).
  **La « même structure » vaut PAR VARIANTE** (`construirePlan`, `structureParEntree`, clé « item|clé de variante ») : la
  première série qui tire une variante fixe sa structure (cas particulier, `forme`) ; une série qui la REPREND (moins de
  variantes que de séries) la reproduit avec d'autres nombres ; une variante propre à une série n'a rien à reproduire.
- **« Formule » / « Formule + démonstration » avec un choix** (`repartitionChoix`) : éléments = questions cochées (encore dans
  la banque) ; le compteur de la ligne devient « questions PAR SÉRIE » (`nombre` ; nom accessible « … — questions par
  série » ; borné à 1…cochées) ; en cochant la case : ⌊cochées / séries⌋ (au moins 1) ; décochée : `nombre` = cochées
  (comportement d'avant). Cochées ≥ séries × nombre → chaque série a les siennes ; sinon répartition au mieux + message
  (« 3 questions cochées pour 4 séries × 1 : cochez-en 4 pour que chaque série ait les siennes ; ici, la série D reprend la
  question de A. »). Points : ceux de la question de la série A à la même place (note quand une autre valait autre chose).
  La légende de la liste « Choisir » dit « réparties entre les séries » au lieu de « les mêmes dans toutes les séries ».
- **Tirage au hasard** (formule, démonstration, compréhension sans choix ; `construireOuvertesDifferentes`) : une pioche
  mélangée (sans doublon d'énoncé) répartie par `repartirEntreSeries` → aucune question commune quand la banque en a assez,
  le moins de reprises sinon, la même sélection si la banque n'a pas plus que `nombre` questions. NB : sans la case,
  « Formule » et « Formule + démonstration » au hasard restent tirées UNE fois pour toutes les séries (équité, section
  précédente) et la compréhension un tirage indépendant par série (doublons possibles) — la case garantit « aucune question
  commune ». Le vrai/faux n'a pas de case (ses affirmations diffèrent déjà d'une série à l'autre : `dejaVues`).

**Pipeline** : `construireItemsPayload` → exercice : `exercice.parVariante` inchangé (toutes les variantes) + `parVarianteParSerie`
(entrées de chaque série, avec leur `cle`), seulement si la répartition s'applique ; questions : `ouvertesParSerie` (déjà par
série). `construirePlan` lit `parVarianteParSerie[s]` (sinon l'ancien chemin, intact). Tout le reste découle du plan, sans
changement : numérotation et regroupement a), b), c) (par série), copie, aménagée, corrigé, grille, Word, examen (parties,
total fixé), `?code=` (chaque instance garde sa graine et sa variante réelle : le code imprimé / QR de chaque exercice rouvre
SON exercice), anti-doublon (`empreinteSection`), remédiation (numérotation de la série A, variante de la question d'origine,
jamais un énoncé d'aucune série), partage (`partageTirage.ts` re-tire depuis `plan.lignes`, case comprise), plan enregistré /
rechargé (la case est dans `LigneSelection`, `chargerPlan` la garde ; `nettoyerChoixIntrouvables` borne `nombre` au lieu de le
remettre au nombre de cochées). `buildEvaluationUrl` (repli plateforme-maths) retire `parVarianteParSerie` : ce chemin ignore la
case pour les exercices. Composer (`composer.ts`) : inchangé — une façon de composer remplace la sélection (cases décochées) ;
les totaux suivent dès qu'une case est cochée. Coffre : non touché (copie figée gérée ailleurs).

**Panneau** (`EvaluationGeneratorPanel.tsx`, vouvoiement) : `caseDifferent` sous la ligne (générateur : après les rangées de
variantes, avant le sous-total « Sous-total par série : … » ; questions : sous la rangée) ; cochée → liste « Série A : … »,
« Série B : … » (noms des variantes, copies « (2) » ; titres des démonstrations / énoncés des formules en RichText) et notes
`.conc-repartition-note` (reprises, nombre / points de la série A, durées). Totaux, durée, jauge, parties de l'examen, liste
dans l'ordre d'impression et « Ajuster au total » comptent UNE série (`vueSerieA` = `ligneDeLaSerie(…, 0)`) ; le × d'une entrée
de la liste retire toutes les variantes de la ligne. CSS : `.conc-different`, `.conc-repartition` (`index.css`).

**Vérifié** : tests purs `node scripts/verif-series/lancer.mjs` (esbuild + node, 993 contrôles : `repartirEntreSeries` sur
1 à 12 éléments × 2 à 6 séries × 1 à 4 places — tailles, aucun doublon dans une série, usages équilibrés, aucun commun quand
c'est possible —, vues par série, 2 variantes pour 3 séries, variante exclue, choix et reprises, case inactive à une série ;
plans réels 4e ch. 2 (gen67 3 variantes « différent », 3 démonstrations choisies, formules au hasard) × 12 graines : chaque
série a SA variante, aucune démonstration ni formule commune, mêmes points, `?code=` = instance du plan (variante, graine,
énoncé rouvert identique), plan reproductible, case décochée = 3 exercices et 3 démonstrations par série ; 2 variantes × 2 →
C reprend A ; groupe à verdict gen1 réparti ; remédiation sans énoncé de l'évaluation). Non-régression ancien / nouveau code :
voir plus haut. Documents réels (serveur Vite de contrôle, `construireItemsPayload` → `construirePlan` →
`genererDocumentsDepuisPlan`, gen67 3 variantes × 2 « différent », 3 démonstrations « différent », formules au hasard
« différent », vrai/faux, gen1 décoché) : évaluation 3 séries, la même en deux colonnes, examen 3 séries par processus à total
fixé, feuille ; copie + aménagée + corrigé + grille par série, Word copie / corrigé / grille des 3 séries (27) : 38 HTML,
0 débordement à 680 (média print, largeur imprimable A4) / 820 / 1 280 px, 0 `.katex-error`, 0 formule display tronquée ;
chaque série sa variante (×2, mêmes points 20 / 20 / 20, 8 éléments chacune), aucune démonstration commune, chaque
document de la série X porte SA démonstration et pas celle des autres, codes de la grille X = codes de la série X (4 / 4, 0
d'une autre). Playwright (build `NODE_ENV=development vite build --mode test`, faux client, 1 280 px et iPhone 13, dsf 2) :
54 vérifications — case absente à 1 série, visible à 2, décochée par défaut, répartition A / B / C distincte, sous-total
par série, démonstrations (3 cochées, une par série, légende, compteur 1), 4 séries → « la série D reprend… » (exercices et
démonstrations), génération, document de la série B, plan enregistré (case dans les lignes, une variante par série, aucune
démonstration commune), plan rechargé (`?plan=`) → cases cochées et répartition, décocher → compteur = cochées, retour à
une série → cases cachées ; `scrollWidth` = largeur, 0 erreur console.

## 5e ch. 2, lot G — 5gen50–5gen53 (nouveaux, notés)

Corrigés `generateurs5e/{detectiveTrig,anglesRadians,sinusoidePoints,associerCourbes}/corrigeDetaille.ts`
(partagés avec l'appli, une lettre par écran). 5gen50 : a) contrôle de la ligne (règle face à la
copie, « ≠ »), b) la règle, c) résolution reprise, vérification (proportion du disque, f(x) = max,
une solution remise dans l'équation). 5gen51 : tours retirés / ajoutés au même dénominateur, repères
π/2, π, 3π/2 au dénominateur commun, angle de référence et signe, cos² + sin² = 1, quotient de tan ;
figure avec M en `figureHtml` (énoncé papier : cercle sans M). 5gen52 : T et Φ substitués (ω « en
ligne », jamais \dfrac{2π}{1}), une abscisse par ligne (+ T/4, ordonnée en justification), report
± T ; figures période puis courbe complète (la réponse est un graphique ; énoncé sans repère : aucune
place de réponse). 5gen53 : lectures ligne à ligne (y_max, y_min, b, |A|, T puis ω, Φ puis φ = −ωΦ),
figure annotée ; énoncé = 4 expressions + 4 courbes. Profils : 5gen50 `forme` = support (type
d'erreur = verdict tiré dans la série) ; 5gen51 cas particulier « quadrant-I » (axe et tan non définie
restent des verdicts) ; 5gen52 `forme` = variante (+ signe de A en « sansPi ») ; 5gen53 `forme` =
variante, l'association est le verdict (aucun groupe à verdict : aucun nom de variante ne donne la
réponse). Aucun `calcul` (tout exact). Niveaux (200 tirages libres + 30 par variante) : 5gen50 niv. 4,
8 min ; 5gen51 niv. 1–2, 8 min (lectures b, c) ; 5gen52 niv. 2–3, 8 min ; 5gen53 niv. 2, 6 min
(quatre lectures). Collecteur (outils de `corrige-5e2-m2` recopiés, `env.ts` : x = chaque solution,
plus π/2 + kπ pour les valeurs écartées) : 1 190 tirages, ≈ 12 600 égalités, 0 fausse. Documents réels
(2 graines, évaluation 2 séries + aménagée + feuille) : 0 débordement à 680 et 1 280 px, 0 formule
coupée, 0 `.katex-error`. Plan réel `construirePlan` (2 séries, calculatrice interdite / autorisée,
cas particulier coché) : même structure, verdicts différents, QR `?code=` 26 / 26 identiques.

## 6e ch. 2, lot G — 6gen148–6gen151 (nouveaux, notés)

Socle d'écrans de 5gen54–57 réutilisé (`AppEcransTrigo` + `DefinitionEcrans`, options ajoutées sans
effet sur le 5e : `eyebrow`/`sousTitre`, `ChampEcran.apercu`, `aidesChoixDeuxNiveaux`) ; saisie
`moteur6e/lectureExpoLotG.ts` (évaluateur du chapitre, milliers, unité finale, préfixe « k = »,
`lireDroite` : toute équation de droite), écritures `ui6e/nombresExpoLotG.ts`, figure
`ui6e/figureExpoLotG.ts` (quadrillage d'une unité, `clipPath` à identifiant dérivé du contenu).
Corrigés `generateurs6e/{lireCourbeExponentielle,tangenteExponentielle,modeleSaturation,interetsComposes}/corrigeDetaille.ts`,
une lettre par écran. **6gen148** (courbe k·aˣ + c) : énoncé papier = courbe + asymptote en
pointillés, sans point marqué, l'énoncé dit que les points d'abscisses 0 et ±1 sont sur des nœuds ;
figure annotée (points et coordonnées) en `figureHtml` sous l'étape b (7 cm) ; lectures « une relation
par chose lue » (`y = c`, `f(0) = …`, `f(1) = …`) ; cas particulier `asymptote-axe` (c = 0). **6gen149**
(tangente et ln a) : ln a = pente en (0 ; 1), écrit `\ln(a)` comme le cours, valeurs exactes jusqu'à
la dernière ligne ; en `en-zero` le signe est le verdict (choix fermé, 50/50) → piège constant 0
(niveau 3 dans les deux issues). **6gen150** (L + C·qᵗ) : trois vraies questions papier (modèle,
prévision, seuil), mesures entières exactes, q^t écrit r^{t/d} (q jamais arrondi dans un calcul),
seuil par ln à la calculatrice ; `calculatriceIndispensable`. **6gen151** (intérêts composés) : trois
vraies questions, formule des intérêts composés dans l'énoncé, limite par m = n/r, aucun logarithme ;
`calculatriceIndispensable`. Lectures : 6gen148 a seulement. Méthode 1 / 0 / 2 / 1 ; piège : 6gen148
k < 0 ou a < 1, 6gen149 pente négative ou x₀ < 0 (sauf `en-zero`), 6gen150 C < 0. Mesuré (400 tirages
libres + 50 par variante, `niveauEtDuree`) : 6gen148 niv. 3–4, 9 min ; 6gen149 3–4, 9 min ; 6gen150 5–6,
15 min ; 6gen151 4, 9 min. Collecteur (outils de `corrige-6e3-m1` recopiés ; espace fine des milliers
lue dans un nombre, « ≈ » toléré à la demi-unité du dernier chiffre écrit, × (1 + |x|) pour une droite
à coefficients arrondis) : 2 100 tirages, ≈ 47 700 égalités, 0 fausse. Documents réels (2 graines,
calculatrice interdite / autorisée, évaluation 2 séries + aménagée + feuille + Word du corrigé) :
0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`.
## 6e ch. 2, lot G — 6gen144–6gen147 (nouveaux, notés)

Socle d'écrans de 5gen54–57 recopié dans le 6e (`ui6e/ecransExp.types.ts`, `moteur6e/sessionEcransExp.ts`,
`components6e/EtapeEcransExp.tsx` + `AppEcransExp.tsx`) avec quatre ajouts : `copie?` (copie numérotée de
6gen88, `CopieEleve`), `approchee?` (valeur décimale proche d'une valeur exacte : message, AUCUNE
tentative), aide à deux niveaux aussi sur un choix fermé, et `piege` ciblé affiché sous un choix fermé
révélé. Saisie `moteur6e/lectureValeurExp.ts` (équivalence numérique sur l'évaluateur du chapitre :
puissances, e, ln, fractions, ±∞, ensembles, « − »), écritures `ui6e/nombresExp.ts`. Corrigés
`generateurs6e/{puissancesSansCalculatrice,limitesReference,modeleTableau,detectiveExponentielles}/corrigeDetaille.ts`,
une lettre par écran. **6gen146** (puissances sans calculatrice, AUCUN logarithme) : simplifier
(exposant puis valeur), comparer (exposants, sens de la base, conclusion ; verdict <, =, > tiré
20/40/40), exposant en x puis valeur en x₀. **6gen145** (limites de référence) : forme de chaque
morceau, référence (R1 (eᵘ−1)/u, R2 (aˣ−1)/x, R3 xⁿ/aˣ, R4 xⁿaˣ en −∞, R5 « aucune ») — R1 et R2
acceptées l'une pour l'autre en expo0, R3 pour R4 —, valeur exacte ; L'Hôpital accepté au barème ;
`groupe_reference` (le nom de la variante = la référence). **6gen147** (tableau → modèle) : rapports
(exacts ou au centième), verdict exponentiel / linéaire 50/50 (choix fermé, pas un cas particulier),
paramètres exacts, prévision arrondie (« = » quand l'arrondi est la valeur exacte) ; tableau
`tableauHtml` dans l'énoncé ; deux vraies questions papier (modèle / prévision) ;
`calculatriceIndispensable`, `calcul: "calculatrice"`. **6gen144** (détective, mécanique de 6gen88) :
ligne, erreur (4 descriptions), correction ; huit types d'erreur = variantes, `groupe_erreur` ; énoncé
papier = copie numérotée (marge rouge) + consigne globale, étapes a, b, c dans le corrigé ; la saisie
qui reprend la valeur de la copie reçoit le piège ciblé. Lecture : 6gen146 comparer b (base comparée
à 1). Méthode 0 (6gen146, règles imposées) / 1 ailleurs ; piège : 6gen146 base < 1 (comparer) ou
inverse hors quotient, 6gen145 1 (constant dans le groupe), 6gen147 pas 2, 6gen144 0 (le type
d'erreur est la réponse de l'écran 2) ; nombres 1 pour 6gen147 seulement.
Mesuré (`niveauEtDuree`, 2 000 tirages par variante) : 6gen146 niv. 1–2, 6–7 min ; 6gen145 niv. 4,
8 min (constant dans le groupe) ; 6gen147 niv. 4 (pas 1) / 5 (pas 2), 11 min ; 6gen144 niv. 3, 8 min
(constant). Collecteur (outils de `corrige-6e3-m1` recopiés ; `\lim` évaluée en x = 400 — les
exponentielles débordent plus loin —, « ≈ » toléré à la demi-unité du dernier chiffre écrit, notation
scientifique comprise ; candidats de 6gen144 = solutions de la copie corrigée) : 2 280 tirages,
≈ 14 500 égalités, ≈ 1 700 relations, 0 fausse. Documents réels (`construirePlan`, évaluation 2 séries
+ aménagée + feuille, calculatrice interdite / autorisée) : 0 débordement à 680, 820 et 1 280 px,
0 `.katex-error`, groupes : verdict de B ≠ A ; QR `?code=` 25 / 25 identiques.
## 6e ch. 1, lot G — 6gen156–6gen159 (nouveaux, notés)

Socle d'écrans du 5e (`AppEcransTrigo`) avec deux options additives, sans effet ailleurs : `approchee`
(valeur décimale proche d'une valeur exacte, angle en radians ou arrondi à l'unité : message, AUCUNE
tentative) et `placeholders` des intervalles. Saisie commune `moteur6e/lectureCycloLotG.ts` (évaluateur
du chapitre : π, √, fractions, arcsin/arccos/arctan, « sin⁻¹ », « arcsinx » collé, unité finale,
préfixes « θ = », « f′(x) = », « g(x) = », ±∞ des bornes, listes « ; » ou « aucune »,
`diagnostiquerEnsemble` : crochets, ±∞ ouverts, ordre libre), écritures `ui6e/nombresCycloLotG.ts`,
figure `ui6e/figureCycloLotG.ts` (une même échelle ; lignes d'un axe en multiples de π/4 ou π/2, de
l'autre entières). Corrigés `generateurs6e/{problemesArcfonctions,etudeCyclometrique,lireTransformeeArc,restreindreInverser}/corrigeDetaille.ts`,
une lettre par écran. **6gen156** (problèmes, Transférer) : réfraction, angle limite (verdict « rayon
réfracté ? » en choix fermé 50/50, à 3° au moins de θ_L, jamais cas particulier : piège constant 1 →
niveau 5, 9 min dans les deux issues), angle de vue (méthode 2 : l'élève construit θ(x) = arctan(b/x) −
arctan(a/x), dérivée, √(ab)), échelle ; trois vraies questions papier, schéma sans valeur cherchée,
degrés au dixième ; `calculatriceIndispensable`, `calcul: "calculatrice"`. **6gen157** (étude, Transférer) :
domaine, dérivée, zéros, variations (choix fermé, « décroissante sur ℝ₀ » parmi les leurres), valeurs du
tableau ; énoncé papier = fonction + consigne globale, tableau de variation SVG en `figureHtml`
(`ui6e/tableauVariationsCyclo.ts` : double barre d'une valeur interdite, bornes sans f′) ; lecture : a
pour k·arctan x − x et x·arctan(x/k) (domaine ℝ) ; piège 1 pour le domaine fermé et ℝ₀. **6gen158**
(lire c + k·arc(mx + n), Appliquer) : forme donnée avec m > 0 ; bornes de l'image, centre et nœuds
marqués sur les lignes (testé sur 2 000 tirages par variante) ; arctan : k, c AVANT m, n ; énoncé
papier = courbe sans coordonnée (les nœuds marqués sont dits nœuds), figure annotée dans le corrigé ;
lectures a, b ; piège = k < 0 ou arccos. **6gen159** (restreindre, Appliquer) : trinôme (x₀ d'un côté du
sommet, piège si à gauche) ou sin / cos / tan hors restriction principale (piège 1) ; trois vraies
questions ; g(y₀) = angle DE L'INTERVALLE. Profils : `forme` = variante, aucun cas particulier, aucun
groupe à verdict (aucun nom de variante ne donne une réponse). Mesuré (`niveauEtDuree`, 300 tirages par
variante) : 6gen156 niv. 4 (réfraction, échelle) / 5 (réflexion, angle de vue), 9–11 min ; 6gen157 niv. 3–4,
11–12 min ; 6gen158 niv. 2–3, 8 min ; 6gen159 niv. 3–4, 8 min. Moteurs : 2 000 tirages par variante
(réponses recalculées numériquement, écritures justes variées, « − », illisible, approchée, pièges),
0 anomalie. Collecteur (outils de `6gen148-151/corrige` recopiés ; `^{\circ}` → × π/180 et tolérance des
« ≈ » en degrés convertie, `\limits` ignoré, variables indicées `\theta_2`) : 0 égalité fausse. Documents
réels (`construirePlan` 2 séries + aménagée + feuille, calculatrice interdite / autorisée ; Word du
corrigé) : 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`.
## 6e ch. 7, lot H — 6gen100–6gen104 (nouveaux, notés)

Corrigés `generateurs6e/{quelleFormule,equationsCombinatoires,trianglePascal,anagrammesContraintes,etoilesBarres}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli (`CorrigeDetailleEcran`) et l'adaptateur ; textes `ui6e/format*.ts`,
vérifications `moteur6e/verification*.ts`, modèles `core6e/*.ts`, définitions d'écrans `ui6e/definition*.ts`.
- **6gen100 « Quelle formule ? »** (§ 1, Appliquer) : type tiré à 1/7 AVANT le contexte (arrangement, combinaison,
  permutation, arrangement avec répétition, combinaison avec répétition, permutation avec répétition — qui
  réunit la répartition multinomiale, même formule —, permutation circulaire ; 23 contextes : podium, bureau, codes,
  comité, cartes, pizza, poignées de main, rangements, codes à répétition, urne avec remise, glaces, dominos, dés
  identiques, mots réels, boules, groupes nommés, bilan d'une saison, table, ronde, bracelet = collier /2). Écrans :
  les trois questions du cours (oui / non ; la 3ᵉ seulement si l'ordre compte — 5 puces fixes), le type (7 options),
  le calcul. Raison par contexte (message d'un choix faux, corrigé) et « test » concret en aide 2. Variantes = types
  → `groupe_type` (groupe à verdict) ; profil sans `forme` ni `calcul` ; critères FIXES (3 étapes, méthode 1,
  `sansCharge`) : 3 · 8 min pour tous les types (le nombre d'écrans ne trahit pas le verdict).
- **6gen101 « Factorielles et équations combinatoires »** (§ 1, Appliquer) : (n + s)!/(n + s − 2)!, Aₙ², Cₙ²,
  Cₙ² + n = V (solution m tirée d'abord, l'autre racine toujours négative) : polynôme (`aReprendre` si « ! » / C / A
  restent), deux racines (ordre libre), valeur admissible ; symétrie Cₙᵖ = Cₙ^q (n = p + q) ou C_N^k = C_N^{k+d}
  (2k + d = N) : propriété (choix fermé, ordre des options propre à l'instance) puis solution. Méthode 0 / piège 1
  (solution à rejeter), symétrie méthode 1 / piège 0 : 3 · 8 min et 2 · 6 min.
- **6gen102 « Triangle de Pascal et propriétés »** (§ 3, Connaître) : `ligne` (lignes n et n + 1 en SVG sans
  identifiant, « ? » en k et n + 1 − k ; figure complétée en `figureHtml` du corrigé), `symetrie` (valeurs données :
  Cₙⁿ⁻ᵏ et Cₙ₊₁ᵏ⁺¹), `parties` (2ⁿ puis au moins un / au moins deux / pas tous), `identite` (propriété puis vrai /
  faux, verdict 50/50 tiré AVANT, forme fausse rejetée si sa valeur coïncide). `calcul: 'exacte'` pour ligne,
  symétrie, identité (touche nCr ; consignes « sans calculatrice ») ; parties sans `calcul`. Niveaux 1–2, 6–8 min.
- **6gen103 « Anagrammes et contraintes »** (§ 2, Appliquer) : 18 mots réels ; anagrammes (permutations puis − 1),
  commence par (lettre répétée une fois sur deux : piège), voyelles groupées (mots sans Y : ordre interne, bloc +
  consonnes, produit), deux lettres identiques jamais côte à côte (total, collées, complément). Proportion
  vérifiée dans le corrigé (total × nX / n). Niveaux 2–3, 6–8 min.
- **6gen104 « Étoiles et barres »** (§ 1, Appliquer) : glaces / viennoiseries / dés identiques, bonbons / votes /
  billes, x₁ + … + xₙ = p, au moins un par case (piège : niveau 4) ; écrans n et p (p − n pour « au moins un »),
  symboles et barres, Γₙᵖ = C₍ₙ₊ₚ₋₁₎ⁿ⁻¹ ; n ≠ p libre (inversion visible). Niveaux 3–4, 8 min.
- **Papier** : énoncé = situation (ou équation, égalité, mot) + consigne globale ; aucun cas particulier.
  Regroupement a), b), c) (`REGROUPEMENTS`) : 6gen100 (« Pour chaque situation, reconnais le type… »), 6gen101
  (« Résous chaque équation, d'inconnue naturelle n / k. »), 6gen102 identité seulement, 6gen103 anagrammes
  seulement (ligne « le mot X » : capitales gardées par `majusculesPapier`), 6gen104 ; écartés : 6gen102 ligne
  (figure), symétrie et parties (données propres à la consigne), 6gen103 autres contraintes (consigne propre).
- **Mesures** : collecteur (`…/scratchpad/h1-6e7/collecteur.ts`, réponses recalculées indépendamment — énumération
  des mots ≤ 7 lettres, des solutions de x₁ + … + xₙ = p, des parties, des dominos ; écritures justes variées, fausses,
  illisibles, pièges) 250 tirages par variante : 0 anomalie, ≈ 53 400 relations du corrigé évaluées, 0 fausse ;
  types 6gen100 250 × 7, verdicts 6gen102 113 / 137 ; plans réels 30 × 2 séries (interdite, autorisée) : structure
  B = A 30 / 30, 0 instance identique, `groupe_type` B ≠ A 30 / 30 ; `?code=` 96 / 96 ; iPhone 13 (justes,
  fausses, illisibles, aides, nouvel exercice à champs vides) ≈ 420 contrôles, scrollWidth 390, 0 erreur console ;
  documents réels (évaluation 2 séries + aménagée + corrigé + grille + feuille + Word copie / corrigé) : 0
  débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.

## 6e ch. 8, lot H1 — 6gen110–6gen115 (nouveaux, notés)

Corrigés `generateurs6e/{varianceLoiDiscrete,transformationAffineVA,fonctionRepartition,densiteProbabilite,discreteOuContinue,loiUniformeContinue}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli (`AppEcransTrigo`, corrigé consultable après chaque réponse) et l'adaptateur ;
textes `ui6e/format*.ts`, vérifications `moteur6e/verification*.ts`, modèles `core6e/*.ts`, définitions `ui6e/definition*.ts`.
Cartes : 6gen110 et 6gen111 en fin de § 1 (après 6gen49), 6gen112 et 6gen113 en fin de § 3, 6gen114 en fin de § 4,
6gen115 en fin de § 5 ; AUCUN bloc de cours ajouté (lot F : E(aX + b), V(aX + b) et P(a < X ≤ b) = F(b) − F(a) en discret ne
sont pas encore écrits dans le cours).
- **6gen110 « Variance et écart-type »** (§ 1, Appliquer) : `calcul` (gain avec pertes, pannes, buts ; probabilités en
  centièmes, multiples de 0,05 ; loi choisie pour que σ soit un décimal EXACT à deux décimales au plus) — E(X), E(X²), V par
  König, σ (sans racine : « √2,89 » à reprendre, sans tentative) ; `risque` (deux jeux de même espérance, entre −2 € et 6 €,
  une perte et un gain possibles chacun, variances différentes d'au moins 25 % ; jeu le plus risqué = verdict 50/50 tiré
  AVANT les lois) — espérances, variances, choix fermé. Ligne des produits omise quand elle dépasse 34 caractères visibles
  (5 termes) : on écrit directement les valeurs des produits. Profil : `calcul: 'exacte'` (la Casio Graph Math+ donne x̄ et
  σx d'une liste pondérée), `risque` sans `calcul`. Niveaux : calcul 2 · 10 min (3 · 10 avec une valeur négative : piège du
  carré), risque 3 · 10 min pour les deux verdicts.
- **6gen111 « Y = aX + b »** (§ 1, Appliquer) : familles `conversion` (devise — « 1 € pour 1,25 dollar », jamais le signe
  « $ » qui casse le regroupement —, °C → °F), `jeu` (mise, points), `decroissant` (prime, carburant restant : a < 0) ; donnée
  V(X) ou σ(X) (`forme`) ; écrans a et b, E(Y), V(Y), σ(Y). Messages ciblés : aV + b, a non au carré, b ajouté, σ négatif.
  Aucun `calcul`. Niveaux 3 · 10 (4 · 10 si a < 0).
- **6gen112 « Fonction de répartition »** (§ 1 / § 3, carte au § 3, Appliquer) : `escalier` (F aux valeurs, intervalle
  « a < X ≤ b », « a ≤ X ≤ b » ou « a < X < b », « au moins k » / « plus de k » ; figure escalier dans le corrigé) ;
  `continue` (F₁, F₂ ; numéro valide 50/50 AVANT le reste ; la fausse n'atteint pas 1, dépasse 1 puis décroît, ou devient
  négative ; puis P(X ≤ a) / P(X > a), P(a < X < b), f = F′). Critères fixes : escalier 3 · 8, continue 3 · 10 quel que soit
  le numéro. Aucun `calcul`.
- **6gen113 « Densité de probabilité »** (§ 3, Appliquer) : `trace` (triangle, trapèze, marche, plateau, montée ; sommets
  aux abscisses entières, hauteurs k ou 2k ; bornes a, b, c tirées là où la hauteur tombe sur une ligne du quadrillage,
  multiple de k/2 — rien à deviner entre deux lignes ; figure dans l'énoncé SANS zone, zone grisée dans le corrigé ;
  hauteurs « 0,5k ») ; `formule` (k·x, k·x², k(L − x), kx(L − x) sur [0 ; L]) : k, P(a ≤ X ≤ b), E(X). Niveaux trace 3 · 8,
  formule 2 · 8. Aucun `calcul`.
- **6gen114 « Discrète ou continue ? »** (§ 4, Connaître) : 16 situations (dont taille arrondie au centimètre = discrète,
  appels / lancers jusqu'au premier 6 = discrètes sans maximum) ; nature 50/50 AVANT la situation ; trois choix fermés
  (nature, ensemble des valeurs parmi trois, outil : somme des P(X = k) / intégrale, P(X = c)). Variantes = natures →
  `groupe_nature`. Critères fixes 2 · 8 pour les deux natures.
- **6gen115 « Loi uniforme continue »** (§ 5, Appliquer ; remplace l'ancienne famille E de 6gen52) : `direct` (arrivée,
  livreur, panne, cuisson, trajet ; a ≠ 0 ; événement intérieur, qui DÉBORDE de [a ; b] — borne jamais négative —, au moins,
  au plus = `forme`) : densité, probabilité, E, V et σ (exacte ou au centième) ; `inverse` (E et V donnés, b − a multiple de 3
  pour V décimal exact) : b − a, a et b, P(X ≤ c) avec c ≠ milieu. Niveaux direct 3 · 11 (4 · 11 si l'intervalle déborde),
  inverse 3 · 8. Aucun `calcul`.
- **Papier** : énoncé = situation (+ tableau KaTeX affiché ou figure) + consigne globale ; aucun cas particulier.
  Regroupement a), b), c) : 6gen111 (« Dans chaque situation, écris Y sous la forme Y = aX + b… », ligne = la situation) et
  6gen114 (« Dans chaque situation, la variable X est-elle discrète ou continue ?… ») ; écartés 6gen110 (contexte + tableau
  propres), 6gen112 et 6gen113 (loi, fonctions ou figure ET consigne qui nomme les événements), 6gen115 (événement dans la
  consigne). Aucun besoin de table de Φ.
- **Mesures** : collecteur (`…/scratchpad/h1-6e8/collecteur.ts`, réponses recalculées indépendamment — variance par la
  définition, intervalles du discret par énumération des valeurs, validité de F₁ / F₂ par balayage numérique, aires par
  Simpson, intersection recalculée — écritures justes variées, fausses, illisibles, pièges) 250 tirages par variante :
  0 réponse juste refusée, 0 fausse acceptée, 0 KaTeX invalide, ≈ 24 100 relations du corrigé évaluées, 0 fausse ; regroupement
  6gen111 et 6gen114 reconnus 250 / 250 ; plans réels 10 × 2 séries (interdite, autorisée) : structure B = A, 0 instance
  identique ; verdicts B ≠ A : `groupe_nature` 30 / 30, 6gen110 risque 14 / 30, 6gen112 continue 13 / 30 (≈ 1/2 attendu),
  niveau et durée constants par verdict ; iPhone 13 (6 × 8 parcours : justes, fausses, illisibles, aides, tentatives
  épuisées, « Voir comment on y arrive », nouvel exercice à champs vides) ≈ 510 contrôles, scrollWidth 390, 0 erreur console,
  0 `.katex-error` ; documents réels (évaluation 2 séries + aménagée + corrigé + grille + feuille + aménagée + Word copie /
  corrigé, interdite / autorisée) : 0 débordement, 0 formule coupée, 0 `.katex-error` à 680 / 820 / 1 280 px.

## 6e ch. 9, lot H1 — 6gen123–6gen127 (nouveaux, notés)

Corrigés `generateurs6e/{demontrerAnalytique,pointsRemarquablesEuler,reconnaitreRemarquables,tangentesPositionCercle,natureLieu}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli (`AppEcransTrigo`, corrigé consultable après chaque réponse) et l'adaptateur ;
textes `ui6e/format….ts`, vérifications `moteur6e/verification….ts`, modèles `core6e/….ts`, définitions `ui6e/definition….ts`.
Cartes : 6gen124 en fin de § 1 (après 6gen54), 6gen125 et 6gen126 en fin de § 2, 6gen123 en fin de § 3, 6gen127 en fin de § 4 ;
AUCUN bloc de cours ajouté (lot F : orthocentre, centre du cercle circonscrit, droite d'Euler, cercle des neuf points,
cercles exinscrits, tangente verticale, octogone ne sont pas encore écrits dans le cours).
- **6gen123 « Démontrer par la géométrie analytique »** (§ 3, Transférer) : `parallelogramme`, `medianes`, `varignon`,
  `rectangleMediane`, `losange` ; noms des sommets tirés (ABCD, EFGH, PQRS, RSTU — jamais M, réservé au milieu). Écrans : repère
  (choix fermé : le bon, un repère trop particulier — rectangle, isocèle, carré —, un exemple numérique ; ordre propre à
  l'instance), coordonnées des points construits EN LETTRES, égalité à établir (quatre égalités propres à la propriété, message
  par leurre : hypothèse au lieu de la conclusion, propriété d'un rectangle / losange, égalité vraie mais inutile), calcul des
  deux membres (losange : b² + c² − a² AVANT l'hypothèse, conclusion dans le corrigé). Méthode 2, piège 0 : 4 · 12 min pour les
  cinq propriétés. Figure de la configuration (valeurs d'illustration, sans coordonnées) à l'écran et au corrigé. Regroupement
  écarté (l'énoncé EST la propriété de l'instance).
- **6gen124 « Points remarquables et droite d'Euler »** (§ 1, Appliquer) : triangle tiré À REBOURS sur un cercle de centre O
  entier (r² ∈ {25, 50, 65, 85}), A + B + C ≡ 3·O (mod 3) → G, O, H entiers, N demi-entier au pire ; type `aigu`, `obtus`,
  `rectangle` (visible, = `forme` ; angle droit en C ; G garde des tiers dans le cas rectangle : impossible autrement sur ces
  cercles) ; jamais isocèle en C (hauteur = médiatrice). Écrans G, médiatrice de [AB], O, hauteur issue de C, H, N ; figure de
  l'écran = triangle + objets DÉJÀ confirmés ; corrigé : système (`lignesSysteme`), OA² = OB² = OC², vérification d'Euler
  OH = 3·OG, figure finale (cercle circonscrit, droite d'Euler). Messages : somme non divisée par 3, O = G, H = G / O,
  H = A + B + C − O, vecteur normal pris pour directeur, hauteur parallèle au côté ou passant par le milieu, N milieu de [OG] /
  [GH]. Méthode 1 : 4 · 14–18 min.
- **6gen125 « Reconnaître droites, points et cercles remarquables »** (§ 1–§ 2, carte au § 2, Connaître) : familles `droite`,
  `point`, `cercle` ; objet (verdict) tiré au quart DANS la famille avant le triangle (acutangle scalène, angles 44°–80°
  écartés de 9° au moins) ; figure SVG sans repère (`ui6e/figureReconnaitreRemarquables.ts`) : traits (moitiés égales), petits
  carrés, arcs, points de contact, côtés prolongés pour l'exinscrit, neuf points marqués. Deux choix fermés (nom ; point de
  concours / propriété / centre), ordre des options fixe. Critères fixes (deux lectures, `sansCharge`) : 1 · 4 min partout ;
  pas de groupe à verdict (les familles ne disent pas la réponse) ; regroupement écarté (figure = donnée).
- **6gen126 « Tangentes et position relative droite–cercle »** (§ 2, Appliquer) : `position` (cercle développé, droite de
  vecteur normal (3 ; 4), (5 ; 12) ou d'un axe → distance rationnelle ; position sécante / tangente / extérieure tirée au tiers
  AVANT les nombres ; aucune figure avant le centre trouvé, jamais la droite à l'écran — elle trahirait la position), `tangentePoint`
  (tangente verticale une fois sur quatre), `tangentesExterieur` (cercle réduit, P choisi pour PT entier et pentes rationnelles,
  une tangente verticale une fois sur trois, tirée avant ; message « une seule droite juste » identique dans tous les cas).
  Niveaux constants par verdict : position 2 · 8, tangente en T 1 · 6, depuis P 3 · 6 (méthode 1, piège 1 pour tous).
- **6gen127 « Quelle est la nature du lieu ? »** (§ 4, Connaître) : onze natures (vide, point, droite, deux sécantes, deux
  parallèles, cercle, bande, losange, carré plein, octogone, quatre demi-droites), nature tirée à parts égales AVANT la condition
  (libre : parmi les onze, puis une famille qui la produit ; variante = famille `deuxPoints`, `valeursAbsolues`,
  `distancesDroites`, `carre`, nature tirée parmi les siennes) ; cinq options PROPRES À LA FAMILLE (jamais à la nature). Seuils
  du cours : AB²/2, écart des parallèles, 4c (somme des distances aux côtés du carré : carré plein, octogone au-delà), 4c²
  (somme des carrés : point, cercle) — c ∈ {2, 3} pour que 4c ≠ 4c² ; Apollonius k ∈ {2, 3, 1/2, 1/3} à centre entier. Écran 2
  (éléments) selon la nature, aucun si vide (`nombrePuces` 2). Critères fixes (2 étapes, piège 1, `sansCharge`) : 2 · 6 min pour
  toutes les natures. Corrigé : traduction de la condition, comparaison au seuil, figure du lieu (bande et carré plein hachurés).
- **Papier** : énoncé = données (sommets, cercle et droite / point, condition, propriété à démontrer, figure codée pour 6gen125)
  + consigne globale ; aucun cas particulier, aucun `calcul` (démontrer, établir, reconnaître : la Casio Graph Math+ ne donne pas
  la réponse). Regroupement a), b), c) (`REGROUPEMENTS`) : 6gen124 (ligne = les trois sommets), 6gen126 (trois formes, ligne =
  le cercle et la droite / le point), 6gen127 (ligne = la condition, après « du plan ») ; écartés 6gen123 et 6gen125.
- **Mesures** : collecteur (`…/scratchpad/h1-6e9/collecteur.ts`, réponses recalculées indépendamment — centre du cercle
  circonscrit par déterminants, H par intersection de deux hauteurs, position par le discriminant de l'intersection, tangentes
  depuis P par balayage de l'angle + dichotomie, éléments de 6gen127 vérifiés sur la condition elle-même (points du lieu, bords
  de bande, sommets et milieux de côtés, rayons des demi-droites, signe hors du lieu), nature « vide » par balayage d'une grille ;
  écritures justes variées — forme implicite, y = mx + p, multiple, « G = », « Ω = », fractions, √ —, fausses, illisibles, pièges)
  250 tirages par variante : 0 réponse juste refusée, 0 fausse acceptée, 0 KaTeX invalide (lignes du corrigé découpées comprises),
  ≈ 4 600 égalités numériques du corrigé évaluées, 0 fausse ; verdicts ≈ équilibrés (6gen125 41–78 / 250 par objet, 6gen126
  86 / 89 / 75, 6gen127 41–69 par nature) ; plans réels 30 × 2 séries (interdite) et 10 × 2 (autorisée) : structure B = A, 0
  instance identique ; iPhone 13 (5 × 8 parcours : justes, fausses, illisibles, aides, tentatives épuisées, « Voir comment on y
  arrive », nouvel exercice à champs vides) ≈ 390 contrôles, scrollWidth 390, 0 erreur console, 0 `.katex-error` ; documents réels
  (évaluation 2 séries + aménagée + corrigé + grille + feuille + aménagée + Word copie / corrigé, interdite / autorisée) : 0
  débordement, 0 formule coupée, 0 `.katex-error` à 680 / 820 / 1 280 px.

## 6e ch. 10, lot H1 — 6gen132–6gen137 (nouveaux, notés)

Corrigés `generateurs6e/{lireConique,representerConique,reduireConique,foyerDirectrice,rayonsFocaux,hyperboleEquilatere}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli (corrigé consultable après chaque réponse : validation ET fiche de puce) et
l'adaptateur ; figure complète sous le dernier résultat. Textes `ui6e/format….ts`, vérifications `moteur6e/verification….ts`,
modèles `core6e/….ts`, définitions `ui6e/definition….ts`. Cartes : 6gen132, 6gen133, 6gen137 en fin de § 1 (après 6gen58),
6gen134, 6gen135 en fin de § 2 (après 6gen59), 6gen136 en fin de § 3 (après 6gen60) ; AUCUN bloc de cours ajouté — notions
utilisées et pas encore écrites dans la base de ce lot (lot F, agent AFD) : rayons focaux |PF| = a − ex (D12), aire du triangle
focal b²·tan(θ/2) (redémontrée dans le corrigé de 6gen136), k = a²/2 (C4), formes verticales de l'hyperbole.
- **6gen132 « Lire une conique sur sa figure ou son équation réduite »** (§ 1–2, § 6, Connaître) : `equation` (équation réduite
  centrée, axe Ox ou Oy → nature, axe / sens, sommets, foyers, puis e (ellipse), asymptotes (hyperbole) ou directrice
  (parabole) : cinq écrans pour les trois natures), `figure` (courbe sur quadrillage, rectangle et asymptotes pour l'hyperbole,
  F et d pour la parabole, p pair → nature, axe, sommets lus, équation réduite), `optique` (sept situations : antenne, phare, four
  solaire, lithotriteur, galerie à écho, Cassegrain, miroir convexe → conique, puis propriété parmi quatre dont le piège « un
  faisceau parallèle concentré en un foyer »). Nature tirée au tiers AVANT les nombres ; options en ordre fixe (« cercle » comme
  leurre). Lectures a, b, c (tout `optique`), `sansCharge` : equation 1 · 9 min, figure 1 · 7, optique 1 · 4 pour toutes les
  natures. Messages : a² sous la mauvaise variable, c² = a² ± b² inversé, foyer / directrice à p au lieu de p/2, e = a/c, pente
  inversée, 4p au lieu de 2p.
- **6gen133 « Représenter une conique »** (§ 1–2, Connaître) : équation translatée → quatre écrans de PLACEMENT (ellipse : centre,
  sommets du grand axe, du petit axe, foyers ; hyperbole : centre, sommets, foyers, sommets du rectangle des asymptotes ;
  parabole : sommet, foyer, pied K de la directrice sur l'axe, deux points de la parabole au niveau du foyer). Tous les points sur
  des nœuds : triplets (5, 4, 3) / (3, 4, 5), p pair, fenêtre ≤ 16 unités, centre jamais à l'origine. Repère VIDE à l'écran
  (jamais la courbe), points déjà confirmés nommés en noir, points attendus entourés une fois l'écran clos ; corrigé : courbe,
  asymptotes ou directrice. Messages : signes du centre, a sur le mauvais axe, foyers aux sommets / sur l'axe non focal, p au
  lieu de p/2, rectangle a × b échangé, points du foyer à p/2. Placer = lecture (centre, sommets ; rectangle) : 1 · 7 min
  (ellipse, hyperbole), 2 · 9 (parabole). Papier : « Représente-la… » ; la réponse graphique est au corrigé.
- **6gen134 « Réduire par translation et donner tous les éléments »** (§ 2, Appliquer) : équation développée à coefficients
  entiers premiers entre eux, x² positif (hyperbole d'axe vertical : second membre NÉGATIF après complétion) ; ellipses à c
  entier (a² ∈ {8, 9, 12, 13, 18, 20, 25}), hyperboles a, b ∈ 1–4 (pentes rationnelles), paraboles p ∈ 1–5 avec facteur commun
  1–3 ; six écrans : Ω, équation réduite en x′, y′ (proportionnelle au polynôme centré), nature + axe (choix à six options),
  puis sommets, foyers, directrices / asymptotes, ou p (piège p contre 2p), foyer, directrice, dans le repère initial. Variantes
  ellipse / hyperbole / parabole = groupe à verdict `groupe_nature` ; critères fixes (lecture de la nature, méthode 1, piège 1,
  `sansCharge`) : 4 · 13 min pour les trois natures. Corrigé : complétion une transformation par ligne (regroupement,
  coefficient en évidence, carrés, constantes), division par le second membre, retour x = x′ + h.
- **6gen135 « Équation depuis foyer, directrice et excentricité »** (§ 2, Appliquer) : F entier hors des axes, d ≡ x = k ou y = k
  (variante = direction, visible), e ∈ {1/2, 1/3, 2/3, 3/4, 1, 2, 3/2, 3, 4/3} ; nature tirée au tiers avant ; écrans nature,
  équation (den²·|PF|² − num²·dist² : toute forme proportionnelle), sommet entre F et d (S = (F + e·H)/(1 + e)). Écran : F et d
  seuls (fenêtre indépendante de la conique). Messages : e² oublié, distance à la mauvaise coordonnée, milieu de [FH] pour
  e ≠ 1, rapport inverse. 2 · 7 min pour toutes les natures (piège 1 partout).
- **6gen136 « Rayons focaux et triangle focal »** (§ 3, Appliquer) : ellipses à c entier (dix triplets) ; `rayons` (P d'abscisse
  entière, ordonnée exacte : e, |PF| = a − ex, |PF′| = a + ex ; « |PF| = » recopié toléré), `aire` (θ ∈ {60°, 90°, 120°} ;
  EXISTENCE tirée à parts égales avant l'ellipse : P existe ⟺ cos θ ≥ cos FBF′ = (b² − c²)/a², cas limite exclu ; écrans
  cos FBF′, existence, aire b²·tan(θ/2) si P existe — trois puces, la troisième « sans objet »). Critères FIXES pour `aire`
  (2 étapes + 1 lecture, méthode 1, piège 1) : 3 · 7 min dans les deux verdicts ; rayons 1 · 7.
- **6gen137 « Hyperbole équilatère et xy = k »** (§ 1, Appliquer) : `versXY` (x² − y² = a², a² ∈ {2, 4, 8, 9, 16, 18, 25, 32, 36,
  50} → c = a√2, k = a²/2, sommets (a/√2 ; a/√2) et opposé dans le repère des asymptotes, orienté pour k > 0) ; `versX2Y2`
  (xy = k, k ∈ {1, 2, 4, 8, 9, 18} → a² = 2k, sommets (√k ; √k), foyers (√(2k) ; √(2k)) et opposés). Messages : k = a², a² = k,
  c = a, sommets du repère de départ, (k ; k), foyers aux sommets. 3 · 8 min.
- **Papier** : énoncé = données + consigne globale (identique pour les trois natures là où la nature est un verdict) ; aucun cas
  particulier, aucun `calcul` (lire, réduire, établir : la Casio Graph Math+ ne donne pas la réponse). Regroupement a), b), c)
  (`REGROUPEMENTS`) : 6gen132 `equation`, 6gen133, 6gen134, 6gen135, 6gen136 `rayons`, 6gen137 (une consigne par variante) ;
  écartés 6gen132 `figure` (phrase de description propre à la nature) et `optique`, 6gen136 `aire` (angle dans la consigne).
- **Mesures** : collecteur (`…/scratchpad/h1-6e10/collecteur.ts` + `attendus.ts` : réponses recalculées indépendamment,
  écritures justes variées — ordre inversé, « Ω = », « |PF| = », √, fractions, « − » typographique, formes développées —,
  fausses, illisibles, pièges) 250 tirages par variante : 0 réponse juste refusée, 0 fausse acceptée, 0 KaTeX invalide, 3 735
  égalités du corrigé évaluées, 0 fausse ; verdicts ≈ équilibrés (nature 75–93 / 250, existence 123 / 127) ; plans réels
  (`construirePlan`) 20 × 2 séries « interdite » et 10 × 2 « autorisée » : structure B = A, 0 instance identique ; iPhone 13
  (6 parcours par générateur : justes, fausses, illisibles, aides, tentatives épuisées, « Voir comment on y arrive », nouvel
  exercice à champs vides ; 6gen133 par toucher des nœuds) : scrollWidth 390, 0 erreur console, 0 `.katex-error` ; documents réels
  (évaluation 2 séries + aménagée + corrigé + grille + feuille + aménagée + Word copie / corrigé, interdite / autorisée) : 0
  débordement, 0 `.katex-error` à 680 / 820 / 1 280 px.

## 6e ch. 8, lot H2 — 6gen116–6gen122 (nouveaux, notés)

Corrigés `generateurs6e/{lectureTablePhi,courbeGauss,approximationNormale,choisirModele,normaleParametres,poissonInverse,detectiveVariablesAleatoires}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli (`AppEcransTrigo`, corrigé consultable après chaque réponse) et l'adaptateur ;
textes et définitions `ui6e/format….ts`, vérifications `moteur6e/verification….ts`, modèles `core6e/….ts`. Cartes : 116,
117, 120 en fin de § 6 (après 6gen51), 118 en fin de § 7 (après 6gen52), 121, 119, 122 en fin de § 8 (après 6gen53) ;
AUCUN bloc de cours ajouté. **6gen116 — Lire la table de Φ** (§ 6, Connaître) : `directe` (case ligne / colonne puis
valeur), `complement`, `symetrie`, `intervalle`, `inverse`, `inverseSymetrie` (deux écrans chacune : écriture avec Φ en
des nombres positifs ou case, puis valeur / z) ; lecture inverse = case la plus proche, cible choisie loin du milieu de
deux cases (`unique`). **6gen117 — Courbe de Gauss** (§ 6, Connaître) : `aire` (quelle probabilité représente l'aire
colorée, puis écriture avec Φ), `figure` (choisir parmi quatre cloches A–D, `quatreClochesSvg`), `regleEntre` /
`regleUnCote` (règle empirique 68,3 / 95,4 / 99,7 : k puis pourcentage ; valeurs exactes de Φ aussi acceptées à 0,05
près) ; type d'aire tiré au quart AVANT les nombres ; réponse graphique dans le corrigé (`figureHtml`). **6gen118 —
Approximation normale** (§ 7, Appliquer) : variantes = événement (au plus, moins de, au moins, exactement, entre) ;
verdict « approximable ? » (conditions du cours n > 30 et 0,3 < p < 0,7, strictes) tiré 50 / 50 AVANT les nombres,
l'échec partagé entre n et p ; oui : μ et σ, bornes corrigées, z, probabilité ; non : condition en défaut, valeur exacte
de la loi binomiale ; cinq puces dans les deux cas ; ligne z du corrigé avec σ exact (√(np(1 − p))). **6gen119 —
Choisir le modèle** (fin, Transférer) : binomiale / hypergéométrique / Poisson / normale / uniforme / aucune =
variantes, `groupe_modele` ; modèle et raison (choix fermés, message propre à la confusion : avec / sans remise,
nombre d'épreuves fixé ou comptage, cloche ou valeurs également possibles), paramètres (λ ajusté par proportionnalité),
probabilité. **6gen120 — Retrouver μ ou σ** (§ 6, Transférer) : `sigma`, `mu`, `systeme` (deux proportions, deux
équations) ; z par la table à l'envers (signe), puis σ / μ au dixième. **6gen121 — Poisson inverse** (§ 8, Transférer) :
`lambdaZero` (λ = −ln P(X = 0), puis λ ajusté et une probabilité), `egalite` (P(X = k + 1) = c · P(X = k) ⇒ λ = c(k + 1), récurrence du cours ; puis E, σ),
`mode` (une ou deux valeurs les plus probables : λ entier), `seuil` (plus petit k tel que P(X ≥ k) ≤ 5 %).
**6gen122 — Détective d'erreurs** (fin, Transférer, mécanique de 6gen109) : neuf erreurs = variantes, `groupe_erreur` —
moyenne, écart-type, symétrie de Φ, règle empirique d'un côté, λ non ajusté, complément, uniforme, coefficient
binomial, correction de continuité oubliée ; ligne fausse précédée de 0 à 3 lignes justes (`av` tiré en dernier).
**Profils** : `forme` = variante (6gen116, 6gen118, 6gen120–6gen122 ; 6gen117 : variante + question posée pour la règle
empirique) ; aucun cas particulier ; 6gen116 `calcul: 'exacte'` (règle du 24/11 : NormCD / InvNormCD donnent Φ et sa
réciproque directement, la lecture de table n'a de sens que « calculatrice interdite », comme 6gen51 A–D) ; 6gen117–122 sans
`calcul` (modéliser, choisir, corriger est évalué : tiré « interdite » ET « autorisée ») ;
`calculatriceIndispensable` en 6gen118 (√(np(1 − p)), loi binomiale exacte) et 6gen121 (e^(−λ), ln). `besoinTablePhi` :
116, 118, 119, 120 toujours ; 122 pour « symétrie » et « continuité » (la copie montre déjà Φ) ; 117 et 121 jamais.
Regroupement a), b), c) : **6gen116 activé** (entrée `6gen116` de `REGROUPEMENTS`, deux consignes : « calcule chaque
probabilité » / « détermine le réel z dans chaque cas », ligne = l'événement) ; écartés 117 (figure et question propres),
118–122 (situation propre à l'instance, copie d'élève). **Niveaux** (`niveauEtDuree`, 200 tirages par variante,
`sansCharge`) : 6gen116 1 · 4 à 2 · 6 (piège : borne négative visible, et TOUJOURS en lecture inverse par symétrie — le
signe de z est la réponse) ; 6gen117 aire / figure 2 · 5, règle 2 · 6 / 3 · 6 (piège constant dans les aires) ; 6gen118
4 · 12 dans les trois issues (critères fixes) ; 6gen119 5 · 11 pour les six modèles ; 6gen120 σ et μ 3 · 6 (piège
constant : le signe de z est à trouver), système 4 · 8 ; 6gen121 3 · 7 à 5 · 9 (mode : 3 · 7 pour une et deux valeurs) ;
6gen122 3 · 8 constant. **Mesures** : collecteur (`…/scratchpad/h2-6e8/collecteur.ts`, `evalLatex.ts` recopié) 200 tirages
par variante × 37 variantes : écran, papier, barème (= 4), corrigé ; 0 NaN / notation clavier / KaTeX invalide /
majuscule d'insistance ; ≈ 20 500 relations évaluées, 0 fausse ; réponses justes (plusieurs écritures) acceptées, pièges
absents sur une réponse juste, résultat de la copie jamais juste ; verdicts ≈ 1/2 (6gen118 : n / p ≈ 1/4 chacun), ligne
fausse ≈ 25 % par position. Plans réels `construirePlan` (2 séries, interdite × 6, autorisée × 2, 26 questions) : même
multiset (générateur, variante, forme, cas) 8 / 8, instances toutes différentes, verdicts tirés indépendamment ; `?code=`
28 / 28 ; iPhone 13 (toutes les variantes × 2 : illisible sans tentative, réponse fausse, réponse juste, un choix fermé
faux ✗ / ✓ par générateur, « Nouvel exercice » à champs vides, table de Φ ouverte / fermée, bouton au-dessus de la barre
et du message de retour) 347 contrôles, scrollWidth 390, 0 erreur console ; étiquettes des cloches (1 350 figures, boîtes
réelles) : 0 chevauchement, 0 sortie du cadre ; documents réels (évaluation 2 séries + aménagée + corrigé + grille +
feuille + Word du corrigé, interdite et autorisée) 0 débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.

## 6e ch. 10, lot H2 — 6gen138–6gen143 (nouveaux, notés)

Corrigés `generateurs6e/{tangenteDeriveeDedoublee,positionDroiteParametre,miroirsContexte,orbitesKepler,hyperboleLoran,detectiveConiques}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli (`AppEcransTrigo`, corrigé consultable après chaque réponse) et l'adaptateur ;
textes, figures et définitions `ui6e/format….ts`, vérifications `moteur6e/verification….ts`, modèles `core6e/….ts`
(détective : `moteur6e/modeleDetectiveConiques.ts`). Cartes : 6gen141 en fin de § 3 (après 6gen60), 6gen138 et 6gen139 en
fin de § 5 (après 6gen62), 6gen140, 6gen142, 6gen143 en fin de § 6 (après 6gen63, avant la vidéo de synthèse) ; AUCUN bloc
de cours ajouté. **6gen138 — Tangente par la dérivée et forme dédoublée** (§ 5, Appliquer) : variantes = conique
(ellipse, hyperbole, parabole y² = 2px) ; VERDICT = branche de P (y_P > 0 ou < 0) tiré en premier à parts égales ; points
rationnels (cos / sin pythagoriciens, (u ; v) avec u² − v² = 1, y_P entier) ; écrans : fonction dont le graphique
contient P (choix jugé, 4 formules : ± la bonne, ± une fausse — b/a et a/b échangés, √(a² − x²) pour l'hyperbole,
√(px) pour la parabole), pente f′(x_P), tangente en P, tangente en Q par la forme dédoublée (Q sommet de l'axe focal une
fois sur deux : tangente verticale). Messages : autre branche, 2 du dénominateur oublié, a² et b² échangés, ne passe pas
par P, « 2p » ou « x·x_Q » dans la dédoublée de la parabole, tangente horizontale au sommet. **6gen139 — Position d'une
droite et d'une conique selon un paramètre** (§ 4–5, carte au § 5, Transférer) : variantes = conique ; d_k : y = mx + k ;
VERDICT = position de d_{k₀} tirée en premier à parts égales (ellipse : sécante / tangente / extérieure ; hyperbole et
parabole : + « un seul point sans être tangente », pente d'une asymptote ou pente nulle) ; m choisi pour que
a²m² ± b² soit un carré (hyperbole |m| > b/a), k₀ : ±K, Δ carré parfait (points rationnels), Δ < 0, entier non nul ;
écrans : équation en x et k (comparée par proportionnalité en (x ; k), forme substituée non développée acceptée), valeurs
de tangence (« aucune » si le degré chute), position (choix jugé, quatre options fixes), points communs ; la droite
d_{k₀} n'est dessinée qu'au dernier écran (elle trahirait la position). **6gen140 — Miroirs en contexte** (§ 6,
Transférer) : `antenne` (D, h → y² = 2px, p = D²/(8h), récepteur à D²/(16h), support FP = h + p/2), `phare` (lampe à f
du fond, profondeur D²/(16f), FP), `ftfp` (réflecteur y² = 2px : tangente dédoublée, T(−x_P ; 0), FT = FP = x_P + p/2,
rayon réfléchi (PF)), `lithotriteur` (ellipse : 2c, a − c → b ; rayon d'ouverture b, trajet 2a), `cassegrain` (hyperbole :
FF′ = 2c, SF = c − a ; SF′ = a + c, PF′ − PF = 2a) ; triplets pythagoriciens, 16h | D², 16f | D² ; écran 1 (conique,
choix jugé) SANS figure. **6gen141 — Orbites et ellipses : Kepler** (§ 1 et § 3, carte au § 3, Transférer) : `planete`
(millions de km, e ≈ 0,1–0,3), `comete` (UA, e ≥ 0,9), `satellite` (altitudes + rayon terrestre 6 400 km) ; triplets
(a ; c ; b) ; écrans a et c, corps central S(c ; 0) (un foyer, jamais le centre ; dessiné après l'écran 2), e = c/a, b.
**6gen142 — Hyperbole de navigation : LORAN** (§ 6, Transférer) : A(−c ; 0), B(c ; 0), retard Δt (µs, v = 0,3 km/µs,
a multiple de 3) ; VERDICT = émetteur reçu en premier (branche) tiré en premier ; `parallele` (route y = h : deux points
de l'hyperbole, un seul sur la branche) et `perpendiculaire` (route x = k du côté de la branche : deux positions
possibles) = `groupe_route` ; écrans |PA − PB| = 2a, branche (choix jugé), équation, position(s). **6gen143 —
Détective d'erreurs : coniques** (fin, Transférer, mécanique de 6gen131) : huit erreurs = variantes, `groupe_erreur` —
c² = a² − b² pour une hyperbole, second membre négatif (signes non changés), foyer de y² = 2px en (p ; 0), Δ = 0 lu
« aucun point », demi-ellipse prise pour l'ellipse, mauvaise branche (pente), miroir elliptique traité comme une
parabole, e = a/c > 1 ; ligne fausse précédée de 0 à 3 lignes justes (`av` tiré en dernier). **Profils** : `forme` =
variante partout ; aucun cas particulier (branche, position, ligne fausse : verdicts) ; aucun `calcul` (dériver,
discuter, modéliser, détective : règle du 24/11, tiré « interdite » ET « autorisée »). **Regroupement a), b), c)**
(`REGROUPEMENTS`, consigne « Dans chaque cas, … ») : 6gen138 (ligne = la conique et ses points P, Q), 6gen139 (ligne = la
conique, la famille d_k et k₀) ; écartés 6gen140, 6gen141, 6gen142 (situation propre à l'instance), 6gen143 (copie).
**Niveaux** (`criteresDifficulte`, constants : le verdict ne change ni le niveau ni la durée ; `sansCharge`) : 6gen138
4 · 9 min (lecture a, méthode 1, piège 1), 6gen139 4 · 10, 6gen140 5 · 12 (méthode 2 ; `ftfp` 4 · 10), 6gen141 4 · 9,
6gen142 5 · 12, 6gen143 3 · 8. **Mesures** : collecteur (`…/scratchpad/h2-6e10/collecteur.ts`, `evalLatex.ts` recopié,
milliers neutralisés) 200 tirages par variante × 24 variantes : écran, papier, barème (= 4), corrigé ; 0 NaN / notation
clavier / KaTeX invalide / majuscule d'insistance ; ≈ 16 000 relations numériques et ≈ 5 800 équations du corrigé
évaluées, 0 fausse ; réponses justes (plusieurs écritures) acceptées, aucun piège sur une réponse juste ; verdicts ≈
équilibrés (branche ≈ 1/2, position ≈ 1/3 ou 1/4, ligne fausse ≈ 1/4) ; plans réels `construirePlan` (2 séries,
interdite × 6, autorisée × 3, 18 questions) : même structure, instances toutes différentes, verdicts tirés indépendamment,
`?code=` 36 / 36 ; iPhone 13 (toutes les variantes × 2 : illisible sans tentative, réponse fausse, juste, choix fermé
faux ✗ / ✓, « Nouvel exercice » à champs vides) 284 contrôles, scrollWidth 390, 0 erreur console ; documents réels
(évaluation 2 séries + aménagée + corrigé + grille + feuille + aménagée + Word du corrigé, interdite et autorisée) 0
débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.

## 6e ch. 9, lot H2 — 6gen128–6gen131 (nouveaux, notés)

Corrigés `generateurs6e/{traduireLieu,courbeParametree,lieuxContexte,detectiveLieux}/corrigeDetaille.ts`, une lettre par
écran, partagés par l'appli (`AppEcransTrigo`, corrigé consultable après chaque réponse) et l'adaptateur ; textes et
figures `ui6e/format….ts`, vérifications `moteur6e/verification….ts`, modèles `core6e/….ts`. Cartes : 6gen128 en fin de
§ 4 (après 6gen56), 6gen130 en fin de § 5 (après 6gen57), 6gen129 puis 6gen131 en fin de § 6 ; AUCUN bloc de cours
ajouté. **6gen128 — Traduire un lieu : réciproque et points exclus** (§ 4, Transférer) : variantes `cercle` / `droites`
(nature du lieu complet) ; VERDICT = nombre de points exclus (0, 1, 2) tiré EN PREMIER au tiers, puis la situation qui le
réalise (0 : PA² + PB² = AB², milieu de [MQ] avec M extérieur, centres des cercles par A et B, distance h à une droite ;
1 : milieu d'une corde qui pivote autour de M, triangle isocèle en P, centres des cercles tangents à deux sécantes ; 2 :
triangle rectangle en P, rectangle en A ou en B). Écrans : équation du lieu complet, nombre de points exclus (choix
jugé), ces points, la raison (triangle aplati, corde réduite à un point, cercle de rayon nul) ; à 0 point, deux écrans
(quatre puces quand même). Même ensemble pour deux verdicts (cercle de diamètre [AB] : 0 ou 2 ; médiatrice : 0 ou 1) :
c'est la condition qui décide. **6gen129 — Courbe paramétrée : élimination et restriction** (§ 6, Appliquer) : variantes
= support (cercle, astroïde A ∈ {1, 8} pour des cubes lisibles, parabole, droite) ; VERDICT = partie décrite (courbe
entière, moitié, arc) tirée au tiers AVANT les nombres ; écrans : identité d'élimination (choix : cos² t + sin² t = 1,
cos 2t = 2cos² t − 1, isoler t ou t², leurre tan t = sin t / cos t), équation cartésienne, partie décrite (choix jugé),
condition (quatre options mélangées, absente pour la courbe entière) ; courbe tracée dès que l'équation est trouvée.
**6gen130 — Lieux en contexte : un point qui bouge** (§ 5, Transférer) : variantes = situations — `echelle` (milieu,
quart de cercle, extrémités comprises), `radars` (A(−d ; 0), B(d ; 0), angle constant φ ∈ {90°, 45°, 135°} : arc capable
au-dessus de (AB) privé de A et B ; la pente du faisceau est DONNÉE dans l'énoncé), `gravite` (C sur un rail = segment,
ou sur une droite = droite privée du point obtenu pour C = K ; K = A + λ(B − A), λ ∈ {−2 ; 3}, pour que le point exclu ne
soit jamais A ou B), `pied` (barre qui pivote d'un quart de tour : demi-cercle de diamètre [OP]) ; écrans : point mobile
en fonction du paramètre (ou équation de la seconde génératrice, en m), équation du lieu complet, nature de la partie
(cinq options communes : quart, demi-cercle, arc ouvert, segment, droite privée d'un point), extrémités ou point exclu.
**6gen131 — Détective d'erreurs** (fin, Transférer, mécanique de 6gen99 / 6gen109 / 6gen122) : huit erreurs = variantes,
`groupe_erreur` — sommets du losange en (p ± k ; q ± k), théorème de la médiane sans « / 2 », division par 1 − k pour
k = 1 (Apollonius), centre lu sans diviser par m, incentre pris comme moyenne simple, valeur absolue oubliée (aire),
tangente verticale oubliée, restriction oubliée (Thalès) ; ligne fausse précédée de 0 à 3 lignes justes (`av` tiré en
dernier) ; correction = points, nombre exact ou équation selon l'exercice. **Profils** : `forme` = variante pour les
quatre ; aucun cas particulier ; aucun `calcul` (éliminer, traduire, démontrer : règle du 24/11, tiré « interdite » ET
« autorisée »). Regroupement a), b), c) : écarté pour 6gen128, 6gen130, 6gen131 (situation propre à l'instance, figure, copie d'élève) ; 6gen129 regroupé au lot E (ligne = la représentation paramétrique et son intervalle).
**Niveaux** (`criteresDifficulte`, constants : le verdict ne change ni le niveau ni la durée) : 6gen128 5 · 10 min,
6gen129 4 · 8, 6gen130 5 · 11, 6gen131 3 · 8 (`sansCharge` partout ; méthode 2 en 6gen128 et 6gen130, lecture 1 en 6gen130). **Mesures** : collecteur
(`…/scratchpad/h2-6e9/collecteur.ts`, `evalLatex.ts` recopié) 200 tirages par variante × 18 variantes : écran, papier,
barème (= 4), corrigé ; 0 NaN / notation clavier / KaTeX invalide ; ≈ 1 200 équations du corrigé par générateur
vérifiées sur les points de la courbe, 0 fausse ; réponses justes (plusieurs écritures) acceptées, pièges absents sur
une réponse juste (garde `diagnostiquer(...).every(correct)` en tête de chaque `piege`) ; verdicts ≈ 1/3 (6gen128,
6gen129), ligne fausse ≈ 25 % par position. Plans réels `construirePlan` (2 séries, interdite × 4, autorisée × 2) : même
structure, nombres différents, verdicts tirés indépendamment ; `?code=` 24 / 24 ; iPhone 13 (toutes les variantes :
illisible sans tentative, réponse fausse, réponse juste, choix fermé faux ✗ / ✓, « Nouvel exercice » à champs vides)
186 contrôles, scrollWidth 390, 0 erreur console ; documents réels (évaluation 2 séries + aménagée + corrigé + grille +
feuille + Word du corrigé, interdite et autorisée) 0 débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.

## 6e ch. 6, lot G2 — 6gen162–6gen163 (nouveaux, notés)

Corrigés `generateurs6e/{probabilitesGeometriques,detectiveProbabilites}/corrigeDetaille.ts`, une lettre par
écran, partagés par l'appli et l'adaptateur ; cartes 6gen162 en § 1 (après 6gen75, précédée du bloc de cours
« Probabilités géométriques : des aires au lieu de cas » : définition aire / longueur, figure cible +
rendez-vous, exemples « fléchette sur une cible » et « rendez-vous entre 12 h et 13 h », énoncés par clé dans
`ENONCES_DEMONSTRATION`) et 6gen163 en § 4 (après 6gen76 : la copie mêle les §§ 1 à 4). **6gen162 —
Probabilités géométriques** (Appliquer) : six variantes — `cible` (couronne r₁–r₂ dans une cible de rayon R,
r₁ + r₂ ≠ R pour que le rapport des rayons ne donne jamais la réponse ; disque central = cas particulier
`disque-central`, 25 %, tiré AVANT les nombres), `cibleInverse` (rayon du disque central pour P = k²/m²,
« r = ? » sur la figure, r entier), `carreDisque` et `rectangleQuart` (zone dans / hors de la forme, 50/50),
`segment` (a ≤ AM ≤ b, à plus de d des deux extrémités, plus long morceau ≥ m), `rendezVous` (carré T × T,
bande |x − y| ≤ t grisée, rencontre ou non). Écrans : aire totale, aire de la zone (rendez-vous : les deux
triangles ; inverse : aire nécessaire), probabilité (inverse : rayon) — segment : longueur favorable puis
probabilité. Figure SVG sans identifiant (`ui6e/figureProbabilitesGeometriques.ts`, écran ET papier, zone en
gris #ced4da, étiquettes à halo blanc) ; le segment n'a ni repère ni zone (trouver la partie favorable EST
l'écran 1). Réponses exactes (fractions, a + bπ, `ValPi`) ; aucun profil `calcul` (la calculatrice ne modélise
pas la situation) ; `forme` = variante + sous-type (dans / hors, type de condition, rencontre / pas — données de
l'énoncé, aucun verdict). **6gen163 — Détective d'erreurs : probabilités** (Transférer, mécanique de 5gen72 /
6gen152) : six types d'erreur = variantes, `groupe_erreur` — contraire de « au moins un » pris comme « que des
succès » (tireur p en dixièmes ou dé), réunion sans retirer l'intersection (club, effectifs / N), conditionnelle
inversée (on divise par P(T), la copie calcule P(B|T)), produit comme si le tirage était avec remise, chemin
d'arbre non multiplié par P(B), un seul ordre compté (urne : chemin « bleue puis rouge » oublié ; dés : (a ; b)
sans (b ; a)). Ligne fausse précédée de 0 à 3 lignes justes (préliminaires puis début de la copie), `av` tiré EN
DERNIER (après l'ordre des descriptions) ; écran 3 = la probabilité juste, exacte ; corrigé a) ligne refaite
« et non … comme dans la copie », b) règle illustrée (dé, 52 cartes, urne 2 R / 1 B…), c) résolution reprise +
vérification (somme des chemins = 1, quatre cases du tableau = N, encadrement de P(D)…). Énoncé papier = exercice
+ copie numérotée + consigne globale. Aucun `calcul`, aucun cas particulier. Regroupement a), b), c) : **écartés
tous les deux** (situation + figure propres à l'instance ; copie d'élève). Niveaux (`niveauEtDuree`, 300 tirages
par variante) : 6gen162 niv. 3 · 8 min (cible, inverse, rendez-vous, dans), 4 · 8 min (hors : piège dans les
données), segment 2 · 6 min (entre) / 3 · 6 min (deux côtés) ; 6gen163 niv. 3 · 8 min constant (`sansCharge`).
Mesures : collecteur (`…/scratchpad/g2-6e6/collecteur.ts`, évaluateur LaTeX recopié) 3 600 tirages : écran,
papier, barème (= 4), corrigé : 0 NaN / notation clavier / KaTeX invalide / majuscule d'insistance, ≈ 13 000
relations évaluées, 0 fausse ; moteur : réponse attendue réécrite acceptée, illisible = `parse_error`, approchée
détectée, pourcentage lu, résultat de la copie → message ciblé et jamais juste ; ligne fausse ≈ 25 % par
position. Plans réels `construirePlan` (2 séries, interdite + cas coché ×6, autorisée ×4) : même multiset
(variante, forme, cas), nombres tous différents, `groupe_erreur` B ≠ A 10 / 10 ; `?code=` 24 / 24 ; iPhone 13
(toutes les variantes ×2 : illisible sans tentative, faux, juste, choix faux ✗ / ✓, nouvel exercice à champs
vides) 94 contrôles, scrollWidth 390, 0 erreur console ; documents réels (évaluation 2 séries + aménagée +
corrigé + grille + feuille + aménagée + Word du corrigé, interdite / autorisée) : 0 débordement à 680, 820 et
1 280 px, 0 `.katex-error`.

## 6e ch. 7, lot H2 — 6gen105–6gen109 (nouveaux, notés)

Corrigés `generateurs6e/{auMoinsUnComplement,cheminsQuadrillage,termeIndependant,avecSansRemise,detectiveCombinatoire}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'appli et l'adaptateur ; textes et définitions d'écrans dans `ui6e/format….ts`,
vérifications `moteur6e/verification….ts`. **6gen105 — Au moins un : le complément** (§ 2, Transférer) : comité
(femmes / hommes), main de 32 cartes (as), échantillon d'ampoules (défectueuses), délégation (6e / 5e) ; question « au
moins un », « au plus un » ou « exactement j » = VERDICT de l'écran 1 (stratégie : contraire / deux cas disjoints / un
seul produit, + leurre permanent « imposer un élément puis compléter librement »), tiré au tiers AVANT les nombres ;
a ≥ 3 et k ≥ 3 pour que la stratégie juste soit la SEULE à deux termes ; écran 2 = les deux nombres de la stratégie
(deux champs, libellés propres à la stratégie, montrés après l'écran 1), écran 3 = résultat ; piège « imposer » (a ·
Cₙ₋₁ᵏ⁻¹) en message ciblé aux écrans 1 et 3 et en ligne « Piège » ; vérification du corrigé = somme des cas
« exactement i » (au moins un) ou comparaison au total. **6gen106 — Chemins dans un quadrillage** (§ 4, Transférer) :
`total` (déplacements puis C₍ₘ₊ₙ₎ⁿ ; écran a = lecture), `passage` (A → P, P → B, produit), `eviter` (total, par P,
complément) ; quadrillage 3–7 × 2–5 (≤ C₁₂⁵ = 792), P intérieur ; figure SVG sans identifiant
(`ui6e/figureCheminsQuadrillage.ts`, nœuds marqués, A / B / P à halo, P fermé barré), écran ET papier ; chemin d'exemple
orange dans la figure du corrigé (`figureHtml`, dernière étape). **6gen107 — Terme indépendant** (§ 3, Appliquer) :
(a·xᵖ + b/x^q)ⁿ, familles (1, 1), (2, 1), (1, 2), (3, 1) ; verdict « le terme existe / aucun » tiré 50/50 AVANT n
(n ∈ 4–12 compatible), |terme| ≤ 2·10⁶ ; écrans : exposant de x dans T₍ₖ₊₁₎ (expression en k, « x^(…) » toléré),
k (entier, ou « aucun » — bouton raccourci), terme (0 ou « aucun » s'il n'existe pas : aucun terme n'a x⁰) ; messages
ciblés : exposant négatif oublié, second facteur oublié, puissances échangées, k non entier ou arrondi, n − k,
coefficient du binôme seul, signe de bᵏ, rang k au lieu de k + 1. **6gen108 — Avec ou sans remise ?** (§§ 5–6, carte
au § 6, Transférer) : urne, 32 cartes (as / cœurs), contrôle d'un lot, élèves interrogés ; MODÈLE (binomiale /
hypergéométrique) = verdict de l'écran 1, tiré 50/50 AVANT les nombres ; écart entre les deux modèles ≥ 0,001 (le
message « c'est la probabilité avec / sans remise » se déclenche toujours) ; écran 2 paramètres (n, p ou N, K, n :
lecture), écran 3 P(X = j), P(X ≥ 1) ou P(X ≤ 1) (`forme`) ; corrigé : formule, complément ou deux cas, fraction puis
arrondi, piège = valeur de l'autre modèle. **6gen109 — Détective d'erreurs : analyse combinatoire** (fin § 6,
Transférer, mécanique de 6gen163) : six types d'erreur = variantes, `groupe_erreur` — ordre compté / oublié (délégation
sans rôles écrite A, bureau à postes écrit C), collier sans « / 2 », dénominateur Cₙʲ au lieu de C_Nⁿ (copie gardée
≤ 1), exposants inversés (kⁿ pour nᵏ, nᵏ ≠ kⁿ exigé ; ou p et 1 − p échangés dans la binomiale, j ≠ n/2), « − 1 »
oublié (anagrammes autres que le mot, pizza sans garniture), lettres répétées non divisées (mots réels : ANANAS,
BANANE, CERISE, POMME, KIWI, RADAR, PAPAYE, TOMATE, COCOTTE, ELLIPSE) ; ligne fausse précédée de 0 à 3 lignes justes,
`av` tiré EN DERNIER, hors `forme`.
Profils : `forme` = contexte (6gen105), variante (6gen106, 6gen107 famille, 6gen109), événement (6gen108) ; aucun cas
particulier ; aucun `calcul` (modéliser, décider : tirés « interdite » ET « autorisée », décision du 24/11 — la
Casio Graph Math+ donne Cₙᵏ et les deux lois, pas le choix). Regroupement a), b), c) : **6gen107 activé** (entrée de
`REGROUPEMENTS`, ligne = l'expression ; 4 / 4 reconnus dans un plan réel) ; écartés 6gen105, 6gen106, 6gen108
(situation propre à l'instance, figure pour 6gen106) et 6gen109 (copie d'élève). Niveaux (`niveauEtDuree`, 250 tirages
par variante ; `sansCharge` sauf 6gen106) : 6gen105 4 · 8 min constant (méthode 1, piège 1 constant, quel que soit le
verdict) ; 6gen106 total 2 · 5, passage 3 · 8, éviter 4 · 8 ; 6gen107 3 · 8 (b > 0) / 4 · 8 (b < 0, tiré
indépendamment du verdict) ; 6gen108 3 · 8 (exactement) / 4 · 8 (au moins / au plus), identique pour les deux modèles ;
6gen109 3 · 8 constant. Mesures : collecteur (`…/scratchpad/h2-6e7/collecteur.ts`, `evalLatex.ts` recopié + Cₙᵏ / Aₙᵏ
numériques) 250 tirages par variante × 21 variantes : écran, papier, barème (= 4), corrigé, 0 NaN / notation clavier /
KaTeX invalide / majuscule d'insistance, ≈ 30 000 relations évaluées, 0 fausse ; moteur : réponses justes (deux
écritures) acceptées, illisible et « 3 4 » = `parse_error`, pièges absents sur une réponse juste, résultat de la copie
et valeur de l'autre modèle jamais justes, verdicts ≈ 1/3 ou 1/2, ligne fausse ≈ 25 % par position. Plans réels
`construirePlan` (2 séries, interdite ×6, autorisée ×2) : même multiset (générateur, variante, forme, cas), nombres
tous différents, verdicts tirés indépendamment d'une série à l'autre ; `?code=` 30 / 30 ; iPhone 13 (toutes les
variantes ×2 : illisible sans tentative, faux, juste, choix faux ✗ / ✓, nouvel exercice à champs vides) 208 contrôles,
scrollWidth 390, 0 erreur console ; documents réels (évaluation 2 séries + aménagée + corrigé + grille + feuille +
aménagée + Word du corrigé, interdite / autorisée) : 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`.

## 4e ch. 1, lot H — gen123–gen125 (nouveaux, notés)

Corrigés `4e/generateurs/{lectureParabole,differencesSecondes,equationParabolePoints}/corrigeDetaille.ts`
(partagés avec l'appli, une lettre par écran). **gen123** (Connaître) : a) a, puis `c=f(0)=…>0`, puis
`x_S=…<0`, `-\dfrac{b}{2a}<0`, `\dfrac{b}{2a}>0`, `b<0` (règle du cours) ; b) `x_S`, `y_S`, `x=…`,
vérification `f(x_S−2)=f(x_S+2)` ; c) `f(z)=0` par zéro (ou `y_S>0` « ne coupe jamais »), `f(0)=c`,
milieu des zéros ; d) image, figure annotée (S, zéros, (0 ; c), axe). Énoncé papier = figure + consigne
globale ; lectures b, c, d → niveau 1, 7 min (constants : le nombre de zéros est le verdict,
`groupe_zeros`). **gen124** : une ligne par différence `d_1=f(1)-f(0)=5-2=3`, puis `s_1=d_2-d_1=…`,
tableau en escalier (SVG, `tableauSvg(e, 2)`) en figure ; verdict testé (`d_j\neq d_{j+1}`,
`s_1=s_2=s_3`, `s_1\neq 0`) ; `2a=s`, `a`, `c=f(0)`, `a+b+c=f(1)` résolu ligne à ligne, vérification sur
la dernière valeur. Variantes second / premier / aucun dans `groupe_degre` (a demi-entier = issue à 40 %
dans « second » : deux variantes « second » donnaient le même verdict en A et B dans 7 plans sur 30) ;
niveau 2, 10 min CONSTANTS (`sansCharge`, comme gen74). **gen125** : données une par ligne, forme de
départ ; a par P une opération par ligne, ou système (1) B, (2) C, (1) × x₂, soustraction (b disparaît),
a, b par substitution ; développement ligne à ligne, vérification par un point ; énoncé papier = données
(ou figure, P marqué) avec la consigne, aucune question. Méthode 0 (sommet, zéros) / 1 (graphique, trois
points) → niveaux 2–3, 8 min ; pas de groupe à verdict (la forme découle des données ; en « graphique »,
sommet ou zéros lisibles tiré 50/50, hors `forme`). Mesures : moteurs 2 000 tirages par variante
(réponses recalculées depuis les données, écritures équivalentes, « − – — », illisible) 0 erreur ;
collecteur (outils de `corrige-4e2-m1`, relations =, <, >, ≠ évaluées) 1 300 tirages, ≈ 35 000
relations, 0 fausse ; plans réels (1 question, 30 × 2 séries) verdict B ≠ A 30/30 (gen123, gen124) ;
documents (feuille, évaluation 2 séries, aménagée) 0 débordement à 680 et 1 280 px, 0 `.katex-error`.
## 4e ch. 1, lot H — gen126–gen128 (nouveaux, notés)

Corrigés `4e/generateurs/{troisEcritures,detectiveFonction,associerParaboles}/corrigeDetaille.ts`
(partagés avec l'appli, une lettre par écran). Coquille commune `AppTransfertSecondDegre` pour
gen126 et gen128 ; extensions additives sans effet sur gen115–120 : `ChampExpression.forme`
(`developpee | canonique | factorisee | evidence`, `moteur/formeEcriturePolynome.ts` sur l'arbre de
`expressionGenerale::arbreExpressionGenerale`) — écriture JUSTE dans une autre forme = statut
`forme`, message sans perte de tentative (comme `parse_error`) ; préfixe « f(x) = » / « y = »
toléré ; `EcranTSD.choix.explications` (choix faux expliqué, texte brut) ; `ChampEnsemble.prefixeApercu` ;
`idDebug`. **gen126** (trois écritures) : développement (carré avec double produit, a distribué,
réduction), zéros sur la forme canonique (carré isolé, deux racines opposées ou « carré = négatif »),
forme factorisée revérifiée en développant ; a en évidence, carré complété, nombre sorti du crochet
× a ; sommet par le milieu des zéros. Verdict « aucun zéro » (variante canonique, 1/3 des tirages,
≈ 48 % dans 30 plans réels) : jamais cas particulier, l'écran factorisé disparaît, niveau et durée
CONSTANTS (3, 8 min, `sansCharge`). Lecture : le sommet de la variante développée. **gen127**
(détective, modèle gen121) : variante = support, type d'erreur tiré 50/50 (mêmes contraintes sur les
nombres), écran 3 = champs de la coquille (sommet, image construite, extremum), résultat de la copie
ciblé ; corrigé : ligne refaite « ≠ copie », règle, copie reprise bloc par bloc ; `sansCharge`
(niveau 3, 8 min pour les deux types). **gen128** (associer, modèle 5gen53) : sommets, zéros et
ordonnées à l'origine entiers, quadrillage d'une unité, MÊME échelle en x et y, fenêtre ≤ 14 × 14 ;
énoncé papier sans point marqué, figure annotée (sommet, zéros) dans le corrigé ; lectures a–d,
piège 1 → niveau 2, 6 min. Profils : `forme` = variante, aucun cas particulier, aucun groupe à
verdict (aucun nom de variante ne donne la réponse). Barème : « moitié des points sur b) » (pas
« de b) », que `reecrireRenvois` ne réécrit pas). Mesures : moteur 2 000 tirages par variante (0
anomalie ; gen126 : 21 300 champs — juste autrement écrite, « − – — », illisible, autre forme,
pièges, faux), collecteur (outils de `gen122` recopiés, `env.ts` : x générique + zéros, fonctions f,
g, h, p) 1 260 tirages, ≈ 17 700 égalités, 0 fausse ; documents réels `construirePlan` (2 graines,
évaluation 2 séries + aménagée + feuille + Word du corrigé) : 0 débordement à 680, 820 et 1 280 px,
0 `.katex-error` ; `?code=` 25 / 25.

## 5e ch. 1, lot G — 5gen61–5gen63 (nouveaux, notés)

Socle d'écrans du 5e ch. 2 (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé, options ADDITIVES sans
effet sur 5gen54–57 et 6gen148–151 : `aReprendre?` (saisie juste en valeur mais pas sous la forme
demandée — polynôme non développé / non réduit, infini fermé, bornes dans le désordre : message,
AUCUNE tentative), `AideEcran.figure` (figure d'aide de niveau 2), écran « intervalles » avec
`placeholders` et `vide` (bouton ∅ → `VALEUR_VIDE`). Saisies : `moteur5e/polynomeSaisi.ts`
(coefficients + forme de l'écriture ; « x² », « x^2 », produits implicites, « − – — »),
`moteur5e/ensembleSaisi.ts` (réunions d'intervalles à bornes `Q` en forme normale, ∅, ℝ, ℝ∖{…},
« +inf », « ∞ », fractions ; écriture `ensembleL`). Corrigés `generateurs5e/{composerPolynomes,
domaineParImage,composeeDiagonale}/corrigeDetaille.ts`, une lettre par écran. **5gen61** (composer des
polynômes) : vraies questions papier a) (f∘g)(x) [étapes a, b], b) (g∘f)(x), c) vérification en un
point, d) f∘g = g∘f ? (deux affines seulement : une parabole et une affine non identité ne commutent
jamais) ; bloc « Carré » (A + B)² puis distributivité et réduction ligne à ligne, `f\left(…\right)`
(jamais `\big(` devant un moins) ; verdict « égales » 50/50 (même point fixe ou deux translations).
**5gen62** (domaine par l'image) : énoncé papier = f, g + consigne globale ; Im g, dom f,
Im g ∩ dom f et dom(f∘g) dans le corrigé (condition g(x) ∈ dom f résolue en x, vérification sur un x
entier du domaine) ; cas particulier `domaine-vide` (≈ 10 %, jamais filtré par le générateur),
Im g ⊂ dom f ≈ 25 % ; `forme` = famille de g. **5gen63** (composée sur un seul repère, y = x) :
`ui5e/figureComposeeDiagonale.ts` (même échelle en x et y, carreaux d'une unité, valeurs entières aux
nœuds, extrémités pleines / creuses, graphes complets, au plus un nœud commun entre Cf et Cg), énoncé
papier = figure + consigne ; TOUJOURS trois étapes au corrigé (c = seconde lecture ou conclusion
« n'existe pas »), figure de la construction en `figureHtml` (7 cm) ; « existe » 50/50 (verdict),
`forme` = variante. Niveaux (`niveauEtDuree`, 2 000 tirages par variante) : 5gen61 niv. 2, 12 min
(affines) / 10 min (second degré), identiques dans les deux verdicts ; 5gen62 niv. 2–3 (piège = valeur
exclue : 1/(x − c), racine au dénominateur, 1/x), 10 min ; 5gen63 niv. 2, 6 min (lectures a et c,
piège CONSTANT 1 : lié aux ronds vides, il était corrélé au verdict, 63 % / 54 %). Collecteur (outils
de `corrige-6e2-m2` recopiés, `env.ts` : f et g de l'instance, x générique et points du domaine, y
pour les identités « g(…) = y », étape d ignorée quand le domaine est vide) : 920 tirages, ≈ 8 300
relations, 0 fausse. Documents réels (`construirePlan`, 2 plans, évaluation 2 séries + aménagée +
corrigé + grille + feuille, calculatrice interdite / autorisée, cas particulier coché) : même
structure d'une série à l'autre, 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`.
## 6e ch. 1, lot G — 6gen152–6gen155 (nouveaux, notés)

Socle `AppEcransExp` du 6e ch. 2 réutilisé (ajouts sans effet sur 6gen144–147 : `eyebrow`/`sousTitre`,
`ChampEcran.apercu`) ; saisie `moteur6e/lectureValeurExp.ts` (π, √, e, arcfonctions, fractions, « − ») ;
écritures exactes `ui6e/nombresRecip.ts` (multiples de π, valeurs remarquables, c·√r simplifié et
dénominateur rationnel). Corrigés `generateurs6e/{detectiveCyclometriques,identitesCyclometriques,grapheReciproque,deriveeReciproquePoint}/corrigeDetaille.ts`,
une lettre par écran. **6gen152** (détective, mécanique de 6gen144) : neuf types d'erreur = variantes,
`groupe_erreur`, énoncé papier = copie numérotée + consigne globale, `sansCharge` (niveau 3, 8 min
constants). « Quelle ligne ? » est un verdict : 0 à 3 lignes justes (préliminaires du scénario puis
début de la copie canonique) précèdent la ligne fausse, tiré 1/4 chacun (`donnees.av`) — positions 1–4
à 25 % ± 3 dans chaque type (18 000 tirages), copies de 2 à 6 lignes ; `forme` = type d'erreur seul
(jamais la ligne). **6gen153** (identités) : arcTrig (θ dans l'image ? verdict 50/50, puis angle ramené :
bornes au même dénominateur, angle supplémentaire / opposé, tour retiré), trigArc (signe 50/50 — le
piège « a < 0 » pour cos∘arcsin… —, puis identité substituée et racine simplifiée ligne à ligne),
littéral (domaine parmi quatre, puis forme en x : deux vraies questions papier) ; une saisie qui
recopie sin/cos/tan/arc ou une valeur approchée est arrêtée SANS tentative (`approchee`) ; `forme` =
variante + arcfonction (jamais le verdict) ; piège constant par variante, trigArc `sansCharge`.
**6gen154** (graphe) : spline d'Hermite monotone par trois nœuds entiers, fenêtre [−6 ; 6]², même
échelle, pente p/q en A lue entre deux nœuds de la tangente ; domaine ≠ image (sinon l'échange ne se
voit pas) ; quatre vraies questions papier (A′, domaine et image, graphe A–D, pentes), figure + quatre
graphes dans l'énoncé, figure f / f⁻¹ / y = x annotée en `figureHtml` ; lectures a, b, c ; piège = rond
vide ou f décroissante. **6gen155** (dérivée d'une réciproque) : verdict f′(x₀) = 0 tiré 50/50 dans
chaque famille (jamais un cas particulier) ; l'appli n'a que trois écrans dans ce cas (quatre puces
fixes) mais le corrigé garde une étape d « n'existe pas » (tangente verticale) : niveau 3 et 10 min
constants (`sansCharge`) ; énoncé papier « Calcule (f⁻¹)′(y₀), ou justifie que ce nombre n'existe pas ».
Aucun `calcul: "calculatrice"` (tout exact). Mesuré (`niveauEtDuree`, 2 000 tirages par variante) :
6gen152 niv. 3, 8 min ; 6gen153 niv. 2 (arcTrig, littéral) / 3 (trigArc), 6 min ; 6gen154 niv. 1–2,
7 min ; 6gen155 niv. 3, 10 min — constants dans chaque verdict. Moteurs : 38 000 tirages (réponses
recalculées indépendamment, écritures équivalentes, « − – — », illisible, approchée, pièges) 0 erreur ;
collecteur (outils de `6gen144-147/corrige` recopiés, variables α, x, y, fonction f de l'instance,
`f'` par différence) 2 000 tirages, ≈ 12 400 égalités, ≈ 1 600 relations, 0 fausse ; plans réels
`construirePlan` (2 séries, calculatrice interdite / autorisée, + aménagée + feuille) : 0 débordement
à 680 et 1 280 px, 0 `.katex-error`, `groupe_erreur` B ≠ A, QR `?code=` 36 / 36.
## 5e ch. 1, lot G — 5gen58–5gen60 (nouveaux, notés)

Socle d'écrans du 5e ch. 2 réutilisé (`AppEcransTrigo` + `DefinitionEcrans`) avec des options
ADDITIVES, sans effet sur 5gen54–57 et 6gen148–151 : `copie?` (copie numérotée, `CopieEleve`),
`approchee?` (valeur décimale proche d'une valeur exacte : message, aucune tentative),
`piegeChoixRevele` (message ciblé sous un choix fermé révélé), `ChampEcran.raccourcis` (boutons qui
AJOUTENT « [ », « ∞ », « ∪ », « ℝ », « √ »…) et `ChampEcran.apercuLatex` (aperçu KaTeX propre au champ).
Ensembles de réels : `moteur5e/ensemblesReels.ts` (lecture libre — crochets, ∪/U, ±∞/inf, ℝ/R,
ℝ \ {a}, {a}, ∅, préfixe « dom f = » ignoré ; crochet fermé du côté de ∞ ou intervalle à l'envers =
écriture FAUSSE lue, jamais illisible ; normalisation, égalité borne à borne et crochet par crochet,
`ensembleL`). Corrigés `generateurs5e/{detectiveFonctions,lireDomaineImage,composeePoint}/corrigeDetaille.ts`,
une lettre par écran. **5gen58** (détective, mécanique de 6gen144) : six types d'erreur = variantes,
`groupe_erreur` ; énoncé papier = copie à marge rouge + consigne globale ; a) la ligne refaite ou une
valeur que la copie garde à tort, b) la règle (illustration numérique « 2 < 3 », « −2 × 2 > −2 × 3 »),
c) résolution reprise + vérification ; domaine vide de « union » = cas particulier `domaine-vide`
(≈ 8 %) ; « n'existe pas » saisi dans le champ numérique (portion) = réponse lisible fausse, ciblée.
**5gen59** (Connaître) : courbe affine par morceaux, sommets entiers, quadrillage d'une unité, axes
fléchés, extrémités pleines / creuses, flèches sinon graphique déclaré complet (`phraseGraphique`) ;
trois VRAIES questions papier (dom f, Im f, f(a) existe-t-il ?) ; figure des deux projections
(domaine en vert sur Ox, image en orange sur Oy) en `figureHtml` du résultat b ; f(a) existe = verdict
50/50, a pris en un endroit délicat (extrémité creuse ou pleine, trou, écart, saut, hors du graphe).
**5gen60** : ordre f∘g / g∘f tiré, écran 1 = fonction appliquée d'abord (symboles f / g) + valeur
intermédiaire, existence = verdict (« n'existe pas » ≈ 40 %, bord du domaine recherché : √0 existe,
√0 au dénominateur non), valeur exacte (√8 = 2√2, 2/√5 = 2√5/5 acceptées) ; une seule question papier
(« calcule, ou justifie que ce nombre n'existe pas ») ; écran 3 absent si la composée n'existe pas
(trois puces, `nombrePuces`). Niveaux CONSTANTS (`sansCharge`, mesurés sur 2 000 tirages par variante) :
5gen58 niv. 3, 8 min (groupe) ; 5gen59 niv. 2, 5 min (trois lectures) ; 5gen60 niv. 3, 8 min (les deux
issues). Profils : `forme` = scénario | ligne (5gen58), variante (5gen59), variante | ordre (5gen60) ;
tout exact. Mesures : moteurs 2 000 tirages par variante (réponses recalculées indépendamment —
domaines et images par balayage, composées par évaluation directe —, écritures équivalentes, « − – — »,
illisible, résultat de la copie) : 0 anomalie ; collecteur (outils de `corrige-6e2-m1` + relations
d'ordre numériques) 2 200 tirages, ≈ 10 200 égalités, 0 fausse ; documents réels `construirePlan`
(évaluation 2 séries + aménagée + feuille) : 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error` ;
`groupe_erreur` : verdict B ≠ A 30 / 30 plans ; `?code=` 36 / 36.
## 5e ch. 4, lot G — 5gen64–5gen67 (nouveaux, notés)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé SANS modification (options
`copie`, `approchee`, `aReprendre`, `piegeChoixRevele`, `raccourcis`, `apercuLatex` déjà là). Modules
communs du lot : `moteur5e/lectureLimitesLotG.ts` (`lireLimite` : « +∞ », « inf », « ∞ », « +inf »,
« plus l'infini », « − – — », préfixes « lim = » / « x = » ignorés ; `lireFonctionX` : expression lue
puis comparée en six points — une racine non définie en 0,37 n'est plus refusée), `ui5e/ecrituresLimitesLotG.ts`
(`limL` = `\lim\limits_{x\to a^+}`, `cibleL`, `exacteL` (c√r/d simplifié, dénominateur rationnel),
`polyL`, `moinsDroiteL` : « f(x) − x » mais « f(x) − (−x) », jamais « f(x) − (x) »),
`ui5e/figureLimitesLotG.ts` (`grapheSvg`, `grilleGraphesSvg` : même échelle, carreaux d'une unité,
valeurs entières aux nœuds, axes fléchés, asymptotes en pointillés, branches rognées par un `<svg>`
imbriqué `overflow="hidden"` — AUCUN `id`). Corrigés `generateurs5e/{limitesConjuguee,fonctionAsymptotes,
tableauLimitesGraphique,detectiveLimites}/corrigeDetaille.ts`, une lettre par écran. **5gen64**
(expression conjuguée) : variantes diffPlus, deuxRacines (B1 x + a / B2 second degré), zeroEnZero,
zeroEnA, moinsInfini (E1 x² en évidence et √(x²) = −x, E2 conjuguée en −∞) ; écrans forme (choix
fermé) → conjuguée + produit réduit (produit encore écrit avec une racine ou non réduit : `aReprendre`,
sans tentative) → limites partielles → limite exacte (décimale proche : `approchee`). **Piège de mise
en page** : pour deux racines, « (√A − √B)(√A + √B) / (√A + √B) » et « lim (√(1 + a/x + …) + √(…)) »
débordaient la colonne du calcul (87 px à 680 px) — la multiplication par la conjuguée est annoncée
dans l'intro de la chaîne, et la ligne au membre de gauche long est mise entre accolades (pas de « = »
de niveau 0 → pleine largeur, `decouperLigneCalcul`). **5gen65** (fonction depuis ses asymptotes) :
(ax + b)/(x + d) ou ax + b + c/(x − p), données algébriques ou graphique (fenêtre [−7 ; 7]², point A
sur un nœud) ; AV, AH ou AO, inconnue par le point, f(x) (écritures équivalentes par `lireFonctionX`),
vérification d'une limite latérale. **5gen66** (tableau → graphique) : 4 graphiques complets, la bonne
lettre en A–D à 25 % chacune ; intrus = erreurs classiques (côté de l'AV, gauche/droite échangés, AH
à la mauvaise valeur, pente ou ordonnée de l'AO, infinis échangés, AV déplacée), trois types distincts
par exercice, message ciblé par intrus ; puis équations des asymptotes (deux AH échangées : le message
« échangées » est testé AVANT « valeur de x » — une ordonnée peut coïncider avec l'abscisse de l'AV ;
autre droite affine pour l'AO : renvoi à la dernière ligne du tableau). **5gen67** (détective) : huit
types d'erreur = variantes, `groupe_erreur` ; ligne fausse en position 1–4 à 25 % (`donnees.av`,
préliminaires justes du scénario) ; copie à marge rouge ; énoncé papier = copie + consigne globale.
Regroupement a), b), c) : 5gen64 `simple` (« Calcule la valeur exacte de chaque limite. ») et 5gen65
`fig` (deux formes : algébrique, graphique) reconnus 30 / 30 par variante ; **5gen66 et 5gen67
écartés** (tableau + quatre graphes, copie d'élève : une consigne commune n'allège rien). Niveaux
(`niveauEtDuree`, 2 000 tirages par variante, constants dans chaque verdict) : 5gen64 niv. 3 (4 pour
moinsInfini, piège √(x²) = −x), 10 min ; 5gen65 niv. 3–4 (piège p < 0, `sansCharge`), 12 min ; 5gen66
niv. 2, 6 min (lectures b, c) ; 5gen67 niv. 3, 8 min (`sansCharge`). Tout exact (`calcul: "exacte"`).
Mesures : moteurs 42 000 tirages (réponses recalculées numériquement sur f, écritures équivalentes,
« − – — », ∞/inf, illisible, approchée, copie ≠ bonne réponse) 0 anomalie ; collecteur (outils de
`corrige-5e1` recopiés ; `\limits` ignoré, lim en ±∞ réessayée à 10⁶, fonctions indicées f_{A}, ligne
pleine largeur relue sans ses accolades) 3 180 tirages, ≈ 45 200 égalités, 0 fausse ; parcours iPhone 13
de chaque appli (toutes les variantes : illisible → message sans tentative, erreur ciblée, bonne
réponse, mauvais choix fermé révélé) : scrollWidth 390, 0 erreur console ; documents réels `construirePlan` (3 plans : évaluation 2 séries +
aménagée + feuille + Word du corrigé, calculatrice interdite / autorisée, avec et sans regroupement) :
0 débordement à 680, 820 et 1 280 px, 0 `.katex-error` ; `groupe_erreur` B ≠ A sur 30 plans ;
`?code=` 36 / 36.

## 5e ch. 5, nouveaux générateurs — 5gen68–70

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé ; une option ADDITIVE :
`DefinitionEcrans.bonneOption?(e, phase)` → choix fermé JUGÉ (rendu de `4e/ui/choixFige.ts` :
option choisie fausse en rouge ✗, bonne en vert ✓, `aria-label`) dans `EtapeEcransTrigo` ; absente,
l'ancien rendu reste (5gen54–67, 6gen148–159 inchangés). Modules communs : `moteur5e/lectureApplicationsDerivees.ts`
(`lireNombre` : `lireValeur` + notation scientifique « 6,2·10^-6 », « 6,2e-6 », « 10⁻⁶ », préfixe
« a = » et unité finale recopiée ignorés ; `lireFonctionVar(brut, "x" | "t" | "q")` : parseur PROPRE
— sin, cos, tan EN RADIANS (« cos x », « cos²x », « 1/cos(x)^2 »), √, produits implicites, exposants
Unicode ; l'évaluateur général du site travaille en DEGRÉS : cos(0,7) y vaut cos 0,7°, il ne convient
pas aux dérivées de sin / cos / tan) et `ui5e/ecrituresApplicationsDerivees.ts` (`decL` / `decT`
décimaux à virgule, `polyDL` coefficients décimaux, `sciL` notation scientifique, `equationABL` /
`systemeL` systèmes en a et b). Corrigés `generateurs5e/{approximationAffine,fonctionConditions,tauxInstantane}/corrigeDetaille.ts`,
une lettre par écran, branchés dans l'appli (`correction` de la définition).
**5gen68** (approximation affine, § 2, Appliquer) : variantes racine (a ∈ {1, 4, 16, 25}), puissance
(a ∈ {1, 2, 10}), inverse (a ∈ {1, 2, 4, 5, 10} : f′(a) décimal exact), trigo (sin, tan en 0 ; sin en π ;
cos en π/2 — radians, a saisi « π » / « π/2 »), contexte (cube V(x) = x³ ou plaque A(x) = x² qui se
dilate / se contracte, unités cm³ / cm²). Écrans : a et h → f′(x) → f(a) et f′(a) → approximation
(décimal exact ; arrondi = `approchee`, sans tentative) → erreur commise = |valeur AFFICHÉE − approximation|
à deux chiffres significatifs (tolérance 6 %, valeur négative = message ciblé). La valeur de la
calculatrice (9 décimales, « = » si exacte) n'apparaît QU'au dernier écran (avant, elle donnait
l'approximation). Signe de h tiré 50/50 AVANT le rejet ; rejet si erreur < 2·10⁻⁶ (moins de trois
chiffres lisibles) ou > 0,4 % de la valeur (1,03⁶ ≈ 1,18 pour 1,194 n'est plus une approximation
crédible). Énoncé papier : UNE consigne « Estime … sans calculatrice, à l'aide de l'approximation
affine de f … La calculatrice affiche … : calcule l'erreur commise » ; regroupement a), b), c)
`5gen68` (toutes variantes sauf contexte, consigne commune « Estime chaque nombre … »). Profil :
`forme` = variante | signe de h (piège dans les données), aucun `calcul` (tout se fait sans
calculatrice : la valeur affichée est donnée). **5gen69** (fonction par des conditions, § 5,
Transférer) : f(x) = ax³ + bx² + cx + d entiers ; tangenteHorizontale (tangente y = mx + p en 0 ⇒ c, d ;
tangente HORIZONTALE en (x₀ ; y₀) — jamais « extremum » annoncé : le verdict max / min / palier, un
tiers chacun, est la vérification), inflexion (tangente en 0, f″(x₁) = 0, un point ; concave puis
convexe ou l'inverse, 50/50), deuxTangentes (c = 0, f′(x₂) = 0, (0 ; d) et (x₂ ; y₂) ; max / min
50/50). Écrans : c et d → système (choix fermé jugé ✗ / ✓ parmi quatre : bon, f / f′ échangées ou
f′(x₁) = 0 pour l'inflexion, c et d oubliés, dérivée sans les exposants ; aucun faux système vérifié
par la vraie solution, aucun équivalent au bon) → a et b → f′(x) (f″(x)) → nature (choix fermé jugé).
Corrigé : système résolu par `lignesSysteme` (équation simplifiée par son pgcd, substitution quand un
coefficient de b vaut ±1, sinon combinaison qui élimine b, vérification dans (E₂)), nature par la forme
factorisée et deux valeurs tests x₀ ± 0,5 (± 1 pour f″). Énoncé papier : conditions + consigne SANS
donnée tirée ; regroupement `5gen69` (une consigne par variante, ligne « La tangente … ; le point … »).
Piège constant par variante (1 pour tangenteHorizontale : le niveau ne trahit jamais « palier ») ;
`forme` = variante, aucun `calcul`. **5gen70** (taux instantané en contexte, § 3, Appliquer) :
température T(t) = −0,5t² + t_v·t + γ (°C/h), altitude d'un drone h(t) = −t³ + 3kt² + δ (m/s), bénéfice
B(q) = −0,5q² + βq − γ (€/pièce), population N(t) = 0,5t² − t_v·t + γ (milliers d'habitants par an) ;
signe de f′(a) tiré 50/50 AVANT les nombres, f′(a) entier non nul, taux moyen décimal exact, a et b
dans le domaine. Écrans : taux moyen sur [a ; b] → f′(t) (saisie en t ou q) → f′(a) → unité (choix
jugé : bonne, unité de f, quotient inversé, produit) → interprétation (choix jugé : bonne, signe
inversé, phrase de taux MOYEN, « vaut … » ; rejet si une phrase fausse devenait vraie). Énoncé papier :
contexte + trois VRAIES questions a) taux moyen [a], b) taux instantané et unité [b, c, d],
c) interprétation [e] — pas de regroupement. `forme` = contexte, aucun `calcul`.
Niveaux (`niveauEtDuree`, 2 000 tirages par variante, `sansCharge`) : 5gen68 niv. 4 (h > 0) / 5 (h < 0 :
piège), 13 min (nombres 1 : arrondi) ; 5gen69 niv. 5 (tangenteHorizontale) / 4, 14 min (méthode 2),
constants dans chaque verdict ; 5gen70 niv. 3, 12 min, constants dans les deux signes. Mesures :
moteurs 24 000 tirages (conditions de 5gen69 revérifiées sur f, nature recalculée par le signe de f′ /
f″ en x₀ ± 0,01, f′(a) de 5gen70 par différence centrée ; écritures équivalentes — π, π/2, préfixes,
unités, notation scientifique, cos x / 1 + tan²x — acceptées, opposés et ×10 refusés, illisible =
`parse_error`) : 0 anomalie, verdicts 31–36 % / 50 ± 3 %, `?code=` 180 / 180 ; collecteur (outils de
`5e4-lotG/coll` recopiés, `env.ts` : a, h ; a, b, c, d, x ; t / q et la fonction du contexte ; « ≈ »
d'une approximation affine toléré à 0,45 %) 3 900 tirages, ≈ 85 000 égalités, 0 fausse (f″ et
`cases` non évaluables) ; regroupement (`verifReg`, 30 / variante) : 5gen68 hors contexte et 5gen69
30 / 30 ; parcours iPhone 13 (chaque variante : illisible → message sans tentative, erreur ciblée,
bonne réponse, choix faux révélé ✗ / ✓) scrollWidth 390, 0 erreur console, 0 `.katex-error` ;
plans réels `construirePlan` (3 séries calculatrice interdite, 2 séries autorisée ; + aménagée +
corrigé + grille + feuille + Word du corrigé) : même multiset (variante, forme) dans chaque série,
QR 12 / 12, 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`.

## 5e ch. 5, nouveaux générateurs — 5gen71–72 (notés)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé SANS modification (options
`copie`, `approchee`, `piegeChoixRevele`, `raccourcis`, `apercu`, `aidesChoixDeuxNiveaux`, et `bonneOption` —
choix fermé jugé ✗ / ✓, ajouté par 5gen69–70 — pour le signe de 5gen71 et la ligne / l'erreur de 5gen72) ; lectures
du lot G du 5e ch. 4 (`moteur5e/lectureLimitesLotG.ts` : `lireFonctionX` — expression comparée en
cinq points, `racine(…)`, `sqrt(…)`, √, préfixe « y = » / « D(x) = » ignoré —, `lireLimite`,
`estApprochee`) ; écritures `ui5e/ecrituresLimitesLotG.ts` (`polyL`, `fracL`, `exacteL`, `extraire`) et
`ui5e/nombresTrigo.ts` (`Q`, `nbL`). Corrigés `generateurs5e/{optimisationDistance,detectiveDerivees}/corrigeDetaille.ts`,
une lettre par écran, partagés par l'adaptateur et l'appli. Cartes : 5gen71 en § 8 « Optimisation
géométrique » (après 5gen32, précédée d'un bloc `methode` « Minimiser une distance ou un temps » : AM²
par Pythagore, t = d/v, (√u)′, domaine réaliste et bornes — le § 8 ne traitait qu'aires et volumes),
5gen72 en § 7 « Étudier une fonction » (après 5gen31 : la copie mêle règles, tangente et signe) ;
libellés pilotes de 5gen31 et 5gen32 remplis au passage.
**5gen71 — Optimisation : distance et temps minimaux** (Transférer) : quatre variantes —
`pointRacine` (M(x ; √(kx)) le plus proche de A(a ; 0), on minimise D(x) = AM² = (x − a)² + kx ;
VERDICT tiré AVANT les nombres, `PROBA_BORNE` = 0,25 : x₀ = a − k/2 < 0, hors de [0 ; +∞[, minimum à
la borne x = 0, M = O), `pointHyperbole` (y = k/x, x > 0, et O : D(x) = x² + k²/x², x₀ = √k, −√k à
rejeter), `sauveteur` (course à v₁ sur le rivage puis nage à v₂ : T(x) = x/v₁ + √((L − x)² + h²)/v₂ sur
[0 ; L] ; vitesses réalistes à √(v₁² − v₂²) décimal — 5,2/2, 6,5/2,5, 5/1,4, 7,5/2,1, 4,25/2 m/s —, h
multiple du dénominateur de v₂/w : x₀ = L − h·v₂/w et MN ENTIERS ; VERDICT ≈ 25 % : L < MH, x₀ < 0, il
faut nager tout de suite ; temps au dixième, tolérance 0,05 s), `cable` (A → M sur la rive → B :
ℓ(x) = √(x² + a²) + √((L − x)² + b²), x₀ = aL/(a + b) ENTIER et longueur minimale √(L² + (a + b)²)
entière : triplets 3-4-5, 4-3-5, 12-5-13, 15-8-17, q | a). Cinq écrans : modèle (expression),
dérivée (expression), zéro x₀ (« pour x > 0 » seulement pour l'hyperbole), signe de la dérivée sur le
domaine réaliste énoncé (choix fermé à quatre motifs « − puis + », « + partout », « − partout »,
« + puis − » ; message ciblé révélé — x₀ hors / dans le domaine), optimum (x et valeur minimale ;
point : distance exacte c√r/d, approchée refusée sans tentative). Messages ciblés : distance au lieu de
son carré, carré de √(kx) oublié, signe de x_A, k²/x² écrit k/x², durée = distance × vitesse, vitesses
échangées, maison inversée, facteur −1 de la chaîne oublié, 2 de (√u)′ oublié, signe / puissance de
(1/x²)′, −√k gardée, MH donnée pour x, MK pour HM, x₀ hors domaine donné pour l'optimum, D donné pour
la distance, T(x₀) hors domaine. Figure d'énoncé (SVG sans `id`, fond blanc, écran ET papier) : courbe
et point A, M générique jamais à l'optimum, segment AM en pointillés ; plage (sable / mer, cote AH,
HN) ; rivière (A, B, H, K, M, cotes) — aucune position optimale marquée. Corrigé : a) Pythagore / t =
d/v ; b) chaîne (radicande nommé v, une règle par ligne) ; c) une transformation par ligne (sauveteur :
z = L − x, carré, regroupement, z, x₀) ; d) signe sur le DOMAINE (x₀ hors domaine : signe de la
dérivée à la borne ; sinon valeurs aux bornes ou forme factorisée) ; e) valeur, puis
« Vérification » = comparaison aux bornes (D(0), limites en 0⁺ / +∞, T(0), T(L), ℓ(0), ℓ(L)). Énoncé
papier : situation + figure + consigne globale (point / position, valeur minimale avec sa précision,
justification par la dérivée sur le domaine). **5gen72 — Détective d'erreurs : dérivées**
(Transférer, mécanique de 5gen67) : huit types d'erreur = variantes, deux groupes à verdict
`groupe_erreur_tangente` (produit (uv)′ = u′v′, quotient au numérateur inversé, chaîne sans u′,
(1/x)′ = 1/x², tangente y = f′(a)x + f(a)) et `groupe_erreur_signe` (signe du trinôme f′ inversé,
x² = k² ⇒ x = k seulement, zéro double de f′ compté comme extremum) ; ligne fausse en position 1–4 à
25 % (`d.av`, préliminaires justes : domaine, formule de la tangente / condition d'extremum) ; écran 3 :
tangente (comparée en cinq points ; messages « pente juste mais pas le point » / « point juste mais
pas la pente ») ou abscisses x_max, x_min avec « aucun » LISIBLE (aucune, rien, ∅, néant, n'existe
pas…) ; résultat de la copie repris = message ciblé ; nombres choisis pour que l'erreur se voie
(pente de la copie ≠ pente juste, extremums différents, |f(a)| ≤ 40, dénominateurs 1, 2, 4).
Corrigé : a) la ligne refaite (« et non … comme dans la copie »), b) la règle illustrée (x·x, 1/x,
(2x)², x² − 1, x² = 9, g(x) = x³), c) résolution reprise + vérification (point de tangence, f aux
extremums). Regroupement a), b), c) : **écartés tous les deux** (problème en contexte propre à
l'instance avec figure ; copie d'élève) — aucune entrée dans `REGROUPEMENTS`. Niveaux (`niveauEtDuree`,
200 tirages par variante + 300 libres, CONSTANTS dans chaque verdict, `sansCharge`) : 5gen71 cinq
étapes, méthode 2 (l'élève construit la fonction), piège 1 sauf `cable` (domaine qui peut exclure x₀,
solution négative), nombres 1 pour `sauveteur` : pointRacine et pointHyperbole niv. 5, 14 min ;
sauveteur niv. 6, 15 min ; cable niv. 4, 14 min. 5gen72 niv. 3, 8 min (comme 5gen67). Profils :
`forme` = variante (jamais le verdict « borne » ni la ligne fausse) ; `calcul` « calculatrice » pour
`sauveteur` (`calculatriceIndispensable: ["sauveteur"]`), « exacte » ailleurs ; aucun cas particulier
(la borne est un verdict). Mesures : moteurs 2 000 tirages par variante (dérivée = dérivée numérique,
x₀ zéro de f′, optimum = balayage de 20 000 points du domaine, valeur minimale recalculée, motif de
signe échantillonné ; tangente = dérivée numérique en a et passage par A, extremums par balayage du
signe de f′ ; saisies autrement écrites — « − », racine(…), sqrt, préfixes, fractions, « Aucun » —,
illisible, approchée, copie, distance au lieu de D, −√k, x₀ hors domaine ; `?code=` reproductible) :
0 anomalie ; part « borne » 24 % (pointRacine) et 24–26 % (sauveteur) ; ligne fausse ≈ 25 % par
position dans chaque variante. Collecteur (outils de `corrige-5e4` recopiés, `env.ts` : D/T/ℓ et leur
dérivée nommées, f et f′ de la copie, x₀, z) 3 000 tirages, ≈ 31 300 relations, 0 fausse. Plans réels
`construirePlan` : 5gen71 3 séries × 4 essais (interdite : pointRacine ×2, pointHyperbole, cable ;
autorisée : sauveteur ×3) même multiset (variante, forme, cas, calcul), nombres tous différents,
verdict « borne » propre à chaque série ; groupes de 5gen72 : type d'erreur B ≠ A 30 / 30 chacun.
iPhone 13 (toutes les variantes : illisible → message sans tentative, erreur ciblée, bonne réponse,
mauvais choix fermé révélé) : scrollWidth 390, 0 erreur console, 0 `.katex-error`. Documents réels
(2 plans : évaluation 2 séries + aménagée + corrigé + grille + feuille + Word du corrigé, interdite /
autorisée) : 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error` ; QR `?code=` 24 / 24.

## 5e ch. 6, lot H2 — 5gen78–5gen81 (nouveaux, notés)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé SANS modification (`bonneOption` = choix fermés
jugés ✗ / ✓, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `approchee` = saisie trop arrondie refusée SANS tentative,
`copie` pour le détective, `tableau`, `figure`, `apercuEnonce`). Briques propres au lot (noms suffixés pour ne pas croiser
le lot H1) : calculs `core5e/statistiqueLotH2.ts` (moyennes, σ division par n, Sx division par n − 1 pour les pièges, Cov,
moindres carrés, régression de x en y, Mayer avec ou sans tri, somme des carrés, médiane) ; nuage `ui5e/figureNuageLotH2.ts`
(repère « bien choisi » du § 1 : pas 1 / 2 / 2,5 / 5 × 10ᵏ, axes qui ne commencent pas à 0 avec BRISURE dessinée, titres
d'axes, droites rognées par un `<svg>` imbriqué, points étiquetés, bande « données », point entouré ; AUCUN identifiant ;
la même chaîne à l'écran, sur papier et dans le corrigé) ; nombres `ui5e/nombresStatLotH2.ts` (`nL` / `nT` virgule et espace
des milliers dès 10 000, `nPlus` qui n'écrit rien pour un zéro arrondi — « 213 » + « 0 » donnait « 2130 » —, `droiteL`,
`messageTropArrondi`). Lectures : `lireValeur` (5e ch. 2) et `lireFonctionX` (droite jugée AFFINE puis par a ± 0,005 et
b ± 0,006). Corrigés `generateurs5e/{modeliserPrevoir,meilleurAjustement,correlationCausalite,detectiveStatistique}/corrigeDetaille.ts`
(5gen80 : dans `ui5e/formatCorrelationCausalite.ts`), une lettre par écran, partagés par l'appli et l'adaptateur. Cartes :
5gen79 en fin de § 4 « Droite des moindres carrés », 5gen78, 5gen80 puis 5gen81 en fin de § 6 « Interpréter » ; AUCUN bloc
de cours ajouté. Registres par ajout (`registry.ts` sur la constante `CH_5E_STATISTIQUE_DEUX_VARIABLES` du lot AF,
`evaluationAdapterRegistry.ts` avec `versionPapier` — l'adaptateur de 5gen81 s'appelle
`adaptateurEvaluationDetectiveStatDeuxVariables`, celui du 4e `…DetectiveStatistique` existait —, `evaluationPayload.ts` :
union + entrées pilotes processus 3, `regroupementsPapier.ts` : 5gen80).

**5gen78 — Modéliser et prévoir en contexte** (§ 6, Transférer ; § 6 plutôt que § 4 : la compétence visée est le jugement
— fiabilité, interpolation / extrapolation —, la droite et r ne sont que l'outil calculatrice du § 4–5). Six contextes du
document du professeur, nombres nouveaux (variantes) : dilatation d'une barre de 10 m (seuil donné par une LONGUEUR, 10,0xx m
→ allongement en mm), charge maximale d'une grue (longueur de flèche maximale), pièces défectueuses (seuil 5 %), prix et
nombre d'entreprises acheteuses (sur 300), population d'une commune (x = années depuis 2010), consommation selon la
puissance. VERDICTS tirés à parts égales AVANT les nombres : fiable (|r| ∈ [0,86 ; 0,995]) / peu fiable ([0,45 ; 0,74], loin
du seuil 0,80 ; **« peu fiable » réservé aux contextes économiques et sociaux** — prix et acheteurs, population —, décision du
professeur : `CONTEXTES_PEU_FIABLES` ; tirage libre = contexte économique ou social une fois sur deux, verdict à pile ou face
dans ce contexte (le contexte ne trahit pas le verdict), sinon contexte physique ou technique toujours « fiable » — « peu
fiable » ≈ 25 % des exercices ; variante choisie au sélecteur : même règle), interpolation (x₀ dans ]min ; max[, hors tableau) / extrapolation ; série = loi affine + bruit gaussien
(écart-type proportionnel à l'étendue), arrondie à la précision du tableau, r recalculé sur la série ARRONDIE et accepté dans
la bande. Écrans : a, b (précision par contexte), r au millième, fiabilité (choix : |r| ≥ 0,80 / < 0,80 / « il faudrait
r = ±1 » / « r ≠ 0 suffit » ou « r négatif = pas de lien »), prévision (tolérance PROPAGÉE : a et b arrondis ou non + demi-unité),
nature (choix : interpolation / extrapolation / leurres « absent du tableau, donc … »), seuil (ax + b = seuil résolu,
tolérance propagée). Messages ciblés (jamais sur une réponse juste, garde en tête de `piege`) : a et b échangés, listes
échangées (régression de x en y), pente de Mayer, signe de a, R² au lieu de r, |r| au lieu de r négatif, x résolu au lieu de
y calculé, seuil substitué au lieu de résolu, longueur non convertie (dilatation). Figure : nuage, puis la droite dès
l'écran 2 ; corrigé : bande des données, verticale en x₀, point prévu, point du seuil. Papier : situation + tableau +
TROIS vraies questions a) droite, r, fiabilité [a, b, c] b) prévision et sa nature [d, e] c) seuil [f]. `calcul:
'calculatrice'` partout, `calculatriceIndispensable: true`, `forme` = contexte (jamais les verdicts). Niveau 4 · 14 min
pour TOUS (écran r = lecture, méthode 1, nombres 1, `sansCharge` : le verdict ne change ni niveau ni durée).

**5gen79 — Quel est le meilleur ajustement ?** (§ 4, Transférer). Variantes : `deuxDroites` (exercice 10 du document :
cinéma / révision / voitures, six points entiers, deux droites à coefficients au dixième — écarts au dixième, carrés au
centième —, écart d'un point, S₁, S₂ exactes, verdict ; |S₁ − S₂| ≥ max(0,6 ; 8 %)) ; `mayerMoindres` (six points, les
droites de Mayer et des moindres carrés données SANS leur nom ; moyennes, pentes et ordonnées EXACTES à deux décimales
trouvées par recherche ; G, S₁, S₂ au centième, verdict avec le leurre « les deux passent par G » ; S_Mayer − S_mc ≥ 0,1) ;
`aberrant` (exercice 11 : glacier et travaux, loyer modéré, élève malade, voiture accidentée ; huit relevés, |r| ≥ 0,93 sans
le point, le point aberrant est le plus éloigné de la droite des autres ; écrans : le point (choix parmi quatre), r avec et
sans, droite sans, prévision). VERDICT tiré EN PREMIER : droite gagnante (deuxDroites) ou place de la droite des moindres
carrés (mayerMoindres) à parts égales, rang du point aberrant uniforme (0–7). Messages : écart au signe inversé, écarts
additionnés sans carré, valeurs absolues, somme de l'autre droite, médiane au lieu de moyenne pour G, r avec / sans échangés,
R², droite avec le point aberrant, prévision avec cette droite. Papier : deuxDroites et mayerMoindres = situation (les deux
droites) + tableau + UNE consigne (« Justifie par la somme des carrés des écarts verticaux » / « Justifie par un calcul ») ;
aberrant = trois vraies questions [a] [b] [c, d]. Profils : aberrant `calculatrice` + `calculatriceIndispensable:
['aberrant']` ; les deux autres sans `calcul` (à la main, tirés dans les deux modes) ; `forme` = variante. Niveaux :
deuxDroites 2 · 10 min (méthode 0 : la consigne la donne), mayerMoindres 3 · 10, aberrant 4 · 10 (écran a = lecture).

**5gen80 — Corrélation ou causalité ?** (§ 6, Transférer). Banque RÉDIGÉE et relue `core5e/banqueCorrelationCausalite.ts` :
45 situations, 9 par type (cause commune, coïncidence, causalité inverse, effet décalé, causalité plausible), textes FIXES
(aucun nombre tiré ; r écrit dans le texte), sources des cas réels en tête du fichier (document du professeur, Messerli 2012,
corrélations fallacieuses de T. Vigen) ; pour chacune la bonne explication précise, trois leurres et une phrase de corrigé.
Type = variante, tiré au cinquième AVANT la situation ; `groupe_explication` (les cinq). Écrans (choix fermés, 1 tentative) :
type (cinq options fixes) puis explication précise (quatre options propres à la situation, ordre mélangé stocké pour le
`?code=` ; « Quelle troisième grandeur explique les deux ? » pour une cause commune). Papier : la situation + « Cette
corrélation traduit-elle une relation de cause à effet ? Explique-la : causalité plausible, cause commune (nomme-la),
coïncidence, causalité inverse ou effet décalé dans le temps. » ; REGROUPÉ (entrée `5gen80`, ligne = la situation,
consigne « Pour chaque situation, dis si … »). Aucun `calcul`, aucune `forme` ; niveau 2 · 6 min constant.

**5gen81 — Détective d'erreurs : statistique à deux variables** (fin, carte en fin de § 6, mécanique de 5gen72 / 6gen131).
Huit erreurs = variantes, `groupe_erreur` : Mayer sans tri (table en désordre, sommes de groupes divisibles par 3 dans
les deux partages), pente arrondie au dixième avant b (G₁, G₂ donnés, |a − a_arrondi|·x₁ ≥ 0,15), médianes au lieu des
moyennes pour G (droite donnée, la copie conclut à tort qu'elle ne passe pas par G), x̄ et ȳ échangés dans b, écarts-types
divisés par n − 1 (catégorie de r changée), covariance sans diviser par n (r > 1), extrapolation abusive (mortalité
infantile, taille à 40 ans, prix d'une voiture de 12 ans, ventes de la semaine 104), « donc x cause y » (librairies et vols de
vélos, taille et lecture, ventilateurs et glaces, églises et cafés). Séries n = 5 à moyennes entières pour les calculs de r ;
valeurs de la copie calculées avec les nombres QU'ELLE ÉCRIT (σ au millième), corrigé avec les racines exactes. Ligne fausse
précédée de 0 à 3 lignes justes (`av` tiré en dernier). Correction : droite (champ), G (deux champs), r au centième (champ),
ou conclusion (choix fermé, 1 tentative) pour les deux erreurs d'interprétation — seul écart au « corriger (champ) » du
brief, une conclusion ne se saisit pas. Papier : exercice + tableau + copie (marge rouge) + consigne globale ; aucun
`calcul`, `forme` = variante ; niveau 3 · 8 min constant.

**Mesures** : collecteur (`…/scratchpad/h2-5e6/collecteur.ts`, `evalLatex.ts` recopié) 200 tirages par variante × 22
variantes (+ 300 pour 5gen78 après la dernière retouche) : écran, aides, options, papier, barème (= 4), corrigé ; 0 NaN /
notation clavier / KaTeX invalide / majuscule d'insistance ; ≈ 21 400 relations numériques du corrigé, 0 fausse ; réponses
justes (plusieurs écritures, valeurs arrondies ou non) acceptées, pièges absents sur une réponse juste, copie du détective
refusée avec son message ; réponses recalculées indépendamment (a, b, r par les sommes, verdicts fiabilité / interpolation,
gagnante, droites de Mayer et des moindres carrés, |r| sans > |r| avec) ; verdicts 5gen78 46–57 / 200 par case (quatre
cases), 5gen79 d1 / d2 110 / 90 et 101 / 99, rangs aberrants 21–31 / 200, situations de 5gen80 14–31 / 200, ligne fausse
de 5gen81 39–60 / 200 par position ; `?code=` 160 / 160. Plans réels `construirePlan` (2 séries ; interdite × 6 : 5gen79
deuxDroites / mayerMoindres + groupes 5gen80 / 5gen81 ; autorisée × 4 : tout) : même structure, nombres tous différents,
verdicts tirés indépendamment, codes 72 + 104 / 176 ; iPhone 13 (chaque variante × 2 : illisible sans tentative, réponse
fausse, réponse juste, choix fermé faux ✗ / ✓, « Nouvel exercice » à champs vides) 367 contrôles, scrollWidth 390, 0 erreur
console, 0 `.katex-error` (le tableau d'interprétation, `array`, coupé à son « ≥ » par l'alignement du corrigé : passé en
formule dans « Ce qu'on utilise ») ; documents réels (évaluation 2 séries + aménagée + corrigé + grille + feuille +
aménagée + Word du corrigé, interdite et autorisée) 0 débordement à 680 / 820 / 1 280 px, 0 `.katex-error`.

## 5e (6h), « Nombres réels et suites », chantier F — 56gen23–56gen28 (algèbre financière, nouveaux, notés)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé SANS modification (`bonneOption` = choix jugés
✗ / ✓, `aidesChoixDeuxNiveaux`, `approchee` = montant ou taux trop arrondi refusé SANS tentative, `tableau`). Dossier
`src/entrainement/5e-6h/` : `App56genN.tsx` + `generateurs56/<nom>/{index,format,definition,corrigeDetaille,exportEvaluation}.ts`
(`quelleFormule`, `interetSimple`, `interetsComposes`, `tauxEquivalents`, `annuites`, `credit`) ; briques communes
`generateurs56/finance/commun.ts` : écriture des montants (`montantT` donnée « 1 307,50 », `centT` résultat au centime,
« € » toujours HORS du KaTeX — `\text{€}` n'est pas strict), des taux (« 3,5 % », `pourcentFixeL`), lecture d'une saisie
(`lireNombre` : « 1 307,39 € », « 1.307,39 », « 3,5 % », fraction, expression ; « € », « % », « ans » retirés), tolérances
(`statutMontant` : un centime de L'UNE des valeurs admises ; `statutTaux` : 0,01 point sur un taux annuel, 0,001 point sur un
taux périodique au millième, écriture décimale « 0,0571 » admise), `tropArrondi`, dates (année de 365 jours, jours exacts,
jamais de 29 février, `decompositionJours`), `pronom(prénom)` (il / elle), `repartir` (barème au quart de point, total 4) et
`ligneTempsSvg` (ligne du temps autonome, fond blanc, sans identifiant : versements au-dessus, flèches capitaliser /
actualiser sous les graduations, étiquettes des points marqués sous les flèches). Notations du cours (chantier C) :
`i_{\text{annuel}}`, `i_{\text{semestriel}}`, `i_{\text{trimestriel}}`, `i_{\text{mensuel}}`, TAEG ; aides Casio Graph
Math+ (menu Table pour une durée en exposant, jamais de logarithme ni de menu financier). Calculs exacts, arrondi au centime à
la fin ; quand une valeur intermédiaire arrondie est d'usage (mensualité de la banque, taux mensuel « 0,286 % », capital
restant dû imprimé, capital après les années entières de la convention mixte), le résultat calculé avec elle est AUSSI
admis et le corrigé le dit (coût du crédit avec la mensualité arrondie, puis l'écart avec la mensualité exacte).

- **56gen23 « Quelle formule ? »** (étape 14, carte en dernier, Connaître) : neuf types = variantes, tirés au neuvième AVANT
  les nombres, `groupe_type` ; trois choix fermés : famille (4 options fixes), grandeur cherchée (6 options fixes), formule
  (la juste, transformée, + 3 leurres : jamais la formule de départ ni une formule équivalente, `EQUIVALENTES`). Énoncés
  sans ambiguïté (« à intérêt simple / composés » dit, ou durée ≤ 1 an). Papier : situation + « Reconnais le type de
  problème, la grandeur cherchée et la formule à utiliser (transformée si nécessaire). Ne fais pas le calcul. » ; REGROUPÉ
  (entrée `56gen23`). Corrigé : indice décisif, données, formule de départ puis transformée, formule avec les données (sans
  calcul). Aucun `calcul`, aucune `forme` ; niveau 3 · 8 min constant.
- **56gen24 « Intérêt simple »** (étape 11) : jours exacts entre deux dates (premier mois, mois entiers sur une ligne,
  dernier mois), mois, quinzaines ; retrouver le capital (intérêt ou valeur acquise donnés), le taux (dates, taux recalculé
  depuis la valeur acquise imprimée, à 0,002 point du taux tiré), la durée en mois (données exactes au centime). Écran
  « formule » (choix) dans les variantes « retrouver ». Messages : jour du dépôt compté, mois de 30 jours, taux en %, durée
  non convertie, année de 360 jours, Cₜ(1 − i·t).
- **56gen25 « Intérêts composés »** : suite (choix) + Cₙ + intérêts ; valeur actuelle ; taux (racine n-ième) ; durée par
  la table (inéquation choisie, premier n — marges d'au moins 1 € des deux côtés —, capital atteint : vraie question
  papier) ; doublement (règle de 72 en vérification) ; convention mixte (composés puis simple sur le capital atteint).
- **56gen26 « Taux équivalents et taux réel »** : périodique ↔ annuel (relation choisie), comparer deux offres (VERDICT A / B
  tiré AVANT les nombres, contexte placement / emprunt indépendant, écart des taux annuels 0,05–0,6 point, `sansCharge`),
  précompte (donnée de l'énoncé, 25 ou 30 %), dépréciation mensuelle → annuelle + valeur après m mois, évolution sur N ans
  → taux annuel moyen. Taux d'épargne plausibles (0,3–1,2 % par trimestre, 0,1–0,4 % par mois).
- **56gen27 « Annuités »** : Vₙ au dernier versement, valeur une période après (moment choisi), V₀, retrouver a (au dernier
  versement ou un an après), versements mensuels au taux mensuel équivalent ; ligne du temps dans le corrigé.
- **56gen28 « Crédit et tableau d'amortissement »** : taux mensuel, mensualité, coût ; montant empruntable ; deux lignes du
  tableau (extrait imprimé, ligne de départ 1 ou au hasard) ; amortissement constant (suite arithmétique des intérêts,
  mensualité du mois k, total par la somme arithmétique : vraies questions papier).

Profils : `calcul: 'calculatrice'` + `calculatriceIndispensable: true` pour 56gen24–28 (puissances, racines, table — la
calculatrice ne donne jamais directement la réponse : pas d'`exacte`), `forme` = variante (+ donnée ou contexte visible),
jamais un verdict. Registres par ajout (`registry.ts`, `evaluationAdapterRegistry.ts` — dans la table `…_5E`, `versionPapier`,
adaptateurs suffixés `…56` —, `evaluationPayload.ts` : union + pilotes sections `interets`, `taux-equivalents`, `annuites`,
`credit`). **Mesures** (dossier `56-F` du scratchpad : `collecteur.ts`, `gens.ts` aux réponses recalculées par boucles,
`extra.ts`, `pw.ts`, `plans56.cjs`) : 150 tirages par variante × 34 variantes, ≈ 16 000 relations numériques du corrigé, 0
fausse ; 0 KaTeX invalide / notation clavier / NaN ; réponses justes (plusieurs écritures) acceptées, jamais de message ciblé
sur une réponse juste ; types de 56gen23 1 / 9 chacun (9 000 tirages : 956–1 050), gagnante de « comparer » 1 021 / 979 ;
niveau et durée constants par verdict ; regroupement de 56gen23 300 / 300 ; plans réels 2 séries : même structure, nombres
différents, `?code=` 58 / 58 ; iPhone 13 : 141 contrôles, 0 erreur console.

## 5e ch. 5, lot H — 5gen73–75 (nouveaux, notés)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`) réutilisé SANS modification (options `figure`,
`bonneOption` — choix fermé jugé ✗ / ✓ —, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `aReprendre`, `apercuLatex`,
`raccourcis`, `nombrePuces`). Figure commune NOUVELLE `ui5e/figureLotHDerivees.ts` (`repereSvg`, `grilleReperesSvg` :
quadrillage dont un carreau vaut `sx` en x et `sy` en y — échelles différentes permises —, graduations aux lignes,
axes fléchés, courbes et segments rognés par un `<svg>` imbriqué, AUCUN `id`). Lectures : `lireNombre` /
`lireFonctionVar` (`moteur5e/lectureApplicationsDerivees.ts`, variable x ou h), `lireLimite` (lot G du 5e ch. 4 :
±∞ lisibles), `lireEnsemble` (5e ch. 1, `moteur5e/ensemblesReels.ts` : « ℝ \ {1} », « ∅ », « aucun »). Corrigés
`generateurs5e/{lectureTangente,graphiqueDerivee,derivabilite}/corrigeDetaille.ts`, une lettre par écran, partagés
par l'adaptateur et l'appli. Cartes : 5gen73 en § 2 « Tangentes » (après 5gen68), 5gen74 en § 6 « Lecture
graphique » (après 5gen30), 5gen75 en § 4 « Signe de f′ et de f″ » (après 5gen25, précédée de l'exemple libre
« Dérivée à gauche et à droite : point anguleux, tangente verticale » — |x − 2| en 2 : −1 et 1 ; √x en 0 :
1/√h → +∞ —, énoncé de démonstration par clé dans `ENONCES_DEMONSTRATION`) ; libellés pilotes de 5gen25 et 5gen30
remplis.

**5gen73 — Lire f(a) et f′(a) sur un graphique** (Connaître, processus 1) : tout est construit en CARREAUX (A nœud
(ia ; ja), pente de t en carreaux ±1/2, ±1, ±3/2, ±2, second nœud A + (dq ; dp) dans la fenêtre, courbe
g(u) = c3(u − ia)³ + c2(u − ia)² + (dp/dq)(u − ia) + ja avec c2 ≠ 0 ; f(x) = sy·g(x/sx)) : f(a) et f′(a) tombent
sur le quadrillage. Variantes `direct` (même échelle), `echelle` (1 carreau = 1 en x et 2 en y, ou 2 et 1 : la
pente comptée en carreaux est fausse), `inverse` (t donnée par son équation, quatre graphiques numérotés 1–4 :
bon, pente de signe opposé, même droite tangente AILLEURS, tangente parallèle — mauvais f(a) —, f(a) et f′(a)
échangés quand f′(a) est entier ; trois intrus distincts par exercice). Écrans direct / echelle : f(a) → f′(a)
(Δy / Δx entre deux nœuds de t) → équation de t (comparée en cinq points) → comparaison des nombres dérivés en
P, Q, R (choix fermé jugé, une tentative : « f′ est négatif en X et le plus grand en Y » ; P, Q, R sur des nœuds
visibles, EXACTEMENT un f′ < 0 (pente ≤ −0,4 carreau), plus grand f′ dépassant le deuxième de 0,6, option
« plus basse / plus haute ordonnée » toujours proposée et toujours fausse) ; inverse : f(a) → f′(a) →
graphique (choix fermé jugé). Messages ciblés : abscisse lue, carreaux sans l'échelle, f(a) donné pour f′(a),
Δx / Δy à l'envers, signe, « y = f′(a)x + f(a) », bonne pente mais pas par A (ou l'inverse), hauteurs comparées
au lieu des pentes, intrus nommé. Énoncé papier : consigne + figure + vraies questions a) f(a) [a] b) f′(a) et t
[b, c] c) comparaison [d] (inverse : a) f(a), f′(a) [a, b] b) graphique [c]) — pas de regroupement (figure propre
à l'instance ET vraies questions). Niveaux (`sansCharge`, constants par variante) : direct 1 · 8 min, échelle
2 · 8 min (piège dans les données), inverse 2 · 7 min (méthode 1) ; `forme` = variante, aucun `calcul`, aucun cas
particulier.

**5gen74 — Du graphique de f′ aux variations de f** (Appliquer) : seul le graphique de f′ est donné (fenêtre
[−5 ; 5]², carreau 1, zéros et extremums ENTIERS dans [−4 ; 4], valeur extrême entière ≤ 4) ; variantes
`deuxZeros` k((x − h)² − d²), `zeroDouble` k(x − h)², `sansZero` k((x − h)² + e) — groupe à verdict
`groupe_zeros_parabole` (même allure de parabole : deux zéros, un palier ou aucun zéro) — et `cubique`
k(x − a)²(x − b), b = a + 3t (palier + extremum, deux points d'inflexion a et a + 2t). Écrans : signe de f′
(deux ensembles, crochets OUVERTS exigés aux zéros — sinon `aReprendre` sans tentative), extremums de f
(maximum, minimum : listes, « aucun » lisible), concavité (deux ensembles, crochets libres aux bornes finies),
points d'inflexion (liste). Messages ciblés : zéro double gardé dans « f′ > 0 », ensembles échangés, palier pris
pour un extremum, sommet de f′ pris pour un extremum de f, max / min échangés, concavité lue sur le signe de f′,
convexe / concave échangés, zéros de f′ donnés pour les inflexions. Corrigé : zéros lus puis signe par
intervalle, tableau de signes (`array`), figure des zéros ; changement de signe en chaque zéro, variations ; sens
de variation de f′ (f″), figure des sommets ; inflexions = extremums de f′. Énoncé papier : consigne (graphique
de f′, PAS de f) + figure + deux vraies questions a) [a, b] b) [c, d] — pas de regroupement. Niveau 3 · 9 min pour
TOUTES les variantes (signe = lecture, trois raisonnements, méthode 0, piège 1 constant : le graphique est celui
de f′) ; `forme` « parabole » / « cubique » (jamais le nombre de zéros).

**5gen75 — Dérivable ou non en a ? (VERSION MODESTE, décision de l'utilisateur du 24/11/2026)** (Appliquer) :
morceaux polynomiaux de degré ≤ 2 raccordés en a (`morceauxDerivable` — même valeur et même pente —,
`morceauxAnguleux`, `morceauxDiscontinu` — saut de 1 à 4), `absolue` c|x − a| + q(x), q de degré ≤ 2,
|f(a)| ≤ 6, demi-pentes ≤ 5 (point anguleux), `racine` c√(x − a) + b sur [a ; +∞[ (tangente verticale).
**PAS** de x|x|·g ni de racine cubique : une version plus poussée (∛, x|x|·g, rebroussement) est réservée à la
5e 6h, plus tard. Tirage libre : verdict d'abord, un quart chacun (anguleux : morceaux ou valeur absolue) ; groupe
à verdict `groupe_derivabilite` (les cinq variantes). Écrans : continuité (f(a), limites latérales — la racine n'a
que la droite), taux à gauche (expression en h comparée en cinq points h < 0, puis limite), taux à droite (idem,
h > 0 ; saut → terme k/h → ±∞), verdict (choix fermé jugé : dérivable / point anguleux / tangente verticale / pas
continue), tangente si dérivable ; cinq puces fixes (`nombrePuces`). Messages ciblés : f(a) avec le second
morceau, limite à droite = f(a) quand f saute, |h| = h pour h < 0, limite finie pour un taux infini (et
l'inverse), signe de l'infini, saut oublié dans le taux, « dérivable parce que continue », limite infinie prise
pour un nombre dérivé, tangente sans « − a ». Corrigé : f(a + h) développé en h, f(a + h) − f(a), division par h,
limite ; verdict justifié par les deux nombres dérivés, figure (demi-tangentes en pointillés, point creux d'un
saut). Énoncé papier : f + UNE consigne (la même pour tous les verdicts) ; pas de regroupement (a et le domaine
dans la consigne). Niveau 4 · 10 min CONSTANT (quatre étapes, méthode 1, piège 1, `sansCharge`) ; `forme`
constante, aucun `calcul`.

Mesures : moteurs 2 000 tirages par variante (f(a), f′(a) par dérivée numérique, B sur t, signe de f′ / f″ par
balayage, zéros et inflexions recalculés, limites et taux à h = ±10⁻⁷, verdict recalculé ; réponse juste
acceptée, illisible = `parse_error`, réponse fausse refusée, options distinctes et une seule juste ; textes sans
NaN / Infinity / undefined / −0 / notation clavier) : 0 anomalie ; verdicts libres de 5gen75 ≈ 25 % chacun ;
`?code=` 180 / 180 reproductibles. Plans réels `construirePlan` (3 séries, 10 essais, calculatrice interdite
puis autorisée) : même multiset (forme, cas, calcul) dans chaque série, nombres tous différents, variantes des
groupes différentes d'une série à l'autre ; documents (évaluation 2 séries + aménagée + corrigé + grille,
feuille + aménagée, Word du corrigé) : 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`. iPhone 13
(chaque variante : illisible → message sans tentative, réponse fausse ciblée, bonne réponse, choix fermé faux
révélé ✗ / ✓) : scrollWidth 390, 0 erreur console.

## 4e ch. 7, lot G — gen92–gen95 (nouveaux, notés)

Coquille `components/AppTransfertSecondDegre.tsx` réutilisée ; seule extension (ajout pur, sans effet sur
gen115–gen128) : champ `type: "personnalise"` (`ui/ecransTransfertSecondDegre.ts::ChampPersonnalise` —
`verifier(saisie)` fourni par le générateur, `apercu`, `aideSaisie` ; un `case` dans `diagnostiquerChamp`,
une entrée dans `AIDE_SAISIE`). Socle du lot : `moteur/equationXY.ts` (équation en x et y — droite ou
cercle, toute forme : cartésienne, explicite, non développée, développée, multipliée — jugée en huit points :
« gauche − droite » proportionnel à l'attendu ; préfixe « d : », « d ≡ » ignoré ; sans « = » → `forme`,
illisible → `parse_error`, aucune tentative ; `verifierEquationM` pour une équation en m ;
`verifierValeurExacte` : décimale proche d'une racine → `forme`, « valeur exacte »), `ui/geometrieLotG.ts`
(droites réduites, `pointLatex`, `colonne`, `cercleLatex` / `cercleDeveloppeLatex`, champs `champsPoint`,
`champDroite`, `champCercle`, `champExact`), `ui/corrigeLotG.ts` (briques « comme au tableau » :
`lignesDroiteNormale` a(x − x_P) + b(y − y_P) = 0 distribuée / réduite / simplifiée, `lignesMilieu`,
`lignesVecteur`, `lignesNorme`, `lignesCentreRayon`, `lignesPied` — perpendiculaire paramétrique, t, H,
raccourci droite verticale / horizontale —, `lignesDistance`, `lignesIntersection` — équation sans x ou sans
y lue directement, substitution sur un coefficient ±1, sinon combinaison —, `lignesSysteme` (étiquettes
`\text{(1)}` : « (2) x − 3 » était relu 2·(x − 3) par le collecteur), `lignesEquationCercle`,
`lignesPointSurDroite`, `lignesPointSurCercle`), `ui/figureLotG.ts` (repère carré, quadrillage d'une
unité, aucun `id`). Corrigés `4e/generateurs/{droiteCercle,cercleConditions,droitesRemarquables,droitesParametre}/corrigeDetaille.ts`,
une lettre par écran ; figure annotée en `figureHtml` du résultat final (papier) et en `figureApres` (écran,
une seule fois : l'appli retire `figureHtml` du corrigé d'écran). Jamais « déterminant » (critère de
colinéarité), aucun radian.
- **gen92** (§ 8, processus 2) : `tangente-point` (C lu, CP, CP vecteur normal — choix fermé à options
  mélangées —, tangente ; pièges CP directeur, droite par C), `position-relative` (centre et rayon par
  complétion des carrés, pied H, CH, verdict extérieure / tangente / sécante — tiré AVANT les nombres, à
  parts égales, C = H + k·n à rebours, r² à au plus CH²/2 de CH² ; comparaison des carrés), `cercle-tangent`
  (H, r = CH, équation ; pièges r au lieu de r², signes). Cas particulier `parallele-axe` (droite ou rayon
  parallèle à un axe, ≈ 17 %). Niveau 2 constant par variante (8 / 10 / 8 min).
- **gen93** (§ 8, processus 3) : `diametre` (milieu, r = AB/2, équation), `trois-points` (médiatrices de [AB]
  et [BC], centre, rayon, équation), `centre-sur-droite` (médiatrice, d ∩ médiatrice…). Centre Ω entier,
  r² somme de deux carrés, points entiers ; médiatrice parallèle à un axe bridée (≈ 25 %). Méthode 0 / 1 →
  niveaux 2 / 3, 8 / 12 / 10 min. Vérifications : ΩB = ΩA, points donnés dans l'équation.
- **gen94** (§ 6, processus 3) : médiatrices + O (O équidistant, OA² = OB² = OC²), hauteurs + H (H = A + B +
  C − 2O entier, triangle non rectangle ; vérification CH · AB = 0), médianes + G (sommes multiples de 3 ;
  vecteur 2·AM sans fraction ; contrôle par la moyenne), aire (BC, (BC), pied H, AH, aire = BC · AH / 2 —
  produit de racines entier par construction). Côtés fixés ([AB], [BC] ; issues de A et de B) pour que la
  consigne reste commune. Niveau 3 (méthode 1), 8 à 12 min.
- **gen95** (§ 4, processus 2) : dₘ ≡ a(m)x + b(m)y + c(m) = 0, questions parallèle (A·v − B·u), perpendiculaire
  (A·u + B·v), point, horizontale (a = 0), verticale (b = 0) ; écrans condition (choix fermé), équation en m,
  valeurs (liste, « aucune ») ; racine annulant a et b REJETÉE (piège ciblé, contrôle écrit dans le corrigé).
  Degré tiré (1 ou 2 ; « point » toujours 2) puis le NOMBRE de valeurs (verdict : 0/1 au degré 1 — 0 par
  une racine rejetée —, 0/1/2 au degré 2) à parts égales avant la recherche ; `forme` = type + degré.
  **Motif masqué (décision de l'utilisateur, 21/11/2026)** : au degré 1, « aucune valeur » exigeait a(m) et
  b(m) affins PROPORTIONNELS (« (m − 2)x + 2(m − 2)y »), forme qu'on ne voyait que pour ce verdict.
  Désormais : jamais de coefficients proportionnels ; au degré 1, horizontale/verticale = coefficient
  annulé affin + l'autre TOUJOURS du second degré (rejet ⇔ racine commune), parallèle/perpendiculaire =
  deux coefficients du second degré dont les termes en m² s'éliminent dans la condition
  (`famillePremierDegre`). À tout degré, la FORME visible (degrés de a, b, c) est tirée d'une instance
  libre AVANT le verdict, puis le verdict à parts égales dans cette forme : mesuré sur 15 000 tirages,
  forme et verdict indépendants (avant : « un coefficient constant » ⇒ presque jamais une seule valeur).
  Niveau CONSTANT (3 étapes `sansCharge`, méthode 0, piège 1 pour toutes les instances : 3, 8 min). Ligne
  « condition posée » longue mise entre accolades (pleine largeur : elle comprimait la colonne « = 0 »,
  2 px de débordement à 680 px avant).
Profils : `forme` = variante (gen92, gen93, gen94) ; aucun groupe à verdict (aucun nom de variante ne
donne la réponse) ; pas de `calcul` (tout exact). Regroupement a), b), c) activé pour les quatre
(`regroupementsPapier.ts`, « Dans chaque cas, … » ; ligne = les données) : 300 / 300 reconnus par variante,
une consigne par variante. Page de conception : libellés de gen45 et gen47 renseignés.
Mesures : moteurs (saisies justes autrement écrites, « − », illisible, sans « = », valeur approchée,
pièges, faux ; contrôles géométriques — H sur d, CH ⟂ d, points sur le cercle, point de concours sur les
droites, aire = ½|det| recalculée, valeurs de m recalculées par balayage) gen92 6 000 tirages / 142 849
saisies, gen93 6 000 / 149 729, gen94 4 000 / 91 311, gen95 5 000 / 49 117 : 0 anomalie ; `?code=`
100 / 100 par générateur ; collecteur (outils de `corrige-4e5-m2` recopiés, candidats = points des droites
et cercles de l'instance, t, m aux racines ; Δ < 0 : lignes en m non testables) 3 800 tirages, 57 531
relations, 0 fausse, 0 KaTeX invalide ; parcours iPhone 13 (chaque variante, illisible → sans tentative,
faux → « tentative 1/3 », trois échecs → réponse et corrigé révélés, choix fermé raté, « Nouvel exercice »
→ champs vides) : scrollWidth 390, 0 erreur console ; plans réels `construirePlan` (16 × 3 séries,
interdite / autorisée, cas particulier coché ou non) : même multiset (variante, forme, cas) 16 / 16,
énoncés tous différents, verdict B ≠ A gen95 16 / 16, gen92 9 / 16 (une seule question à verdict par
plan, issue tirée à chaque série) ; documents réels (évaluation 2 séries + aménagée + grille + feuille +
Word du corrigé, avec regroupement) : 0 débordement à 680, 820 et 1 280 px, 0 `.katex-error`.
## 4e ch. 7, lot G — gen96–gen99 (nouveaux, notés)

Coquille commune `4e/components/AppTransfertSecondDegre.tsx` réutilisée, avec deux AJOUTS : champ
`libre` (`ChampLibre` dans `ui/ecransTransfertSecondDegre.ts` : `diagnostiquer(saisie)` → correct /
faux / piège / parse_error, `aideSaisie`, `apercu`, `affichee` ; branché dans
`moteur/verificationTransfertSecondDegre.ts` et `components/EtapesTransfertSecondDegre.tsx`) et
`figureApres` non répétée quand le corrigé RÉVÉLÉ de l'étape porte déjà sa figure (ligne non « piège »).
Outils du lot `4e/ui/outilsAnalytiqueLotG.ts` : `lireDroite` (toute écriture d'une droite : cartésienne,
explicite, « x = k », fractions, « − – — » ; comparée par proportionnalité), `lirePoints`
(« (1 ; 2) ; (3 ; −1) », « aucun »), `champDroite` (pièges par droite, message « bonne direction mais
décalée » / « passe par le point mais mauvaise direction »), `champPoints`, écritures (`membreDroite`,
`parametriquesL`, `produitTerme`, `termeProduit`, `valeurSubst`), `figureRepere` (repère SVG sans `id`,
graduations 1/2/5, points sur les nœuds). Corrigés `4e/generateurs/<gen>/corrigeDetaille.ts`, une lettre
par écran, partagés appli / papier. Jamais « déterminant » (« critère de colinéarité »), jamais de radian.
- **gen96** « Projeté orthogonal, symétrique et réflexion » (§ 6, processus 3) : **symétrique**
  (écrans : perpendiculaire p — champ droite —, H, A′ ; énoncé papier une consigne, regroupable
  a), b)) ; **réflexion** (contexte billard dm / miroir cm / mur m tiré dans la variante ; écrans A′,
  (A′B), I, longueur exacte ; énoncé papier = contexte + figure (d, A, B) + DEUX vraies questions,
  `etapesParQuestion` [[a, b, c], [d]]). Corrigé : blocs titrés (Perpendiculaire, Pied H, Coordonnées
  de H, Symétrique ; Vecteur directeur, Terme constant c, Équation ; Équations paramétriques,
  Paramètre de I, Coordonnées de I), vérification milieu / appartenance, AI + IB recalculé morceau par
  morceau, figure du trajet sous le résultat d. Niveaux : symétrique 3, 10 min ; réflexion 4, 14 min.
  Cours : méthode « Projeté orthogonal et symétrique d'un point » + astuce « Réflexion : où viser ? ».
  **Carte placée après gen47** : gen94 (prévu avant elle) n'existait pas dans la branche du lot — à
  remettre après gen94 à la fusion.
- **gen97** « Trajectoires et rencontre » (§ 5, processus 3) : variantes = contextes (bateaux km/h,
  drones m/s, joueurs m/s) ; verdict collision / croisement / parallèles tiré DANS la variante (1/3
  chacun, jamais cas particulier ni `forme` — `forme` = contexte). Écrans : nature (choix fermé, une
  tentative), t₁ et t₂, K, verdict (choix fermé), instant ou écart |t₁ − t₂| ; parallèles : nature,
  verdict (`nombrePuces` = 5 : structure fixe). Critère substitué en membre de gauche (« 4·(−3) −
  (−3)·4 = −12 + 12 ») — « formule = substitution » sur une rangée dépassait le bloc de calcul à
  390 px. Niveau et durée CONSTANTS (3, 11 min : `etapesTransformation 4`, une lecture, `sansCharge`).
  Cours : encadré « Deux mobiles : deux instants » avant la carte.
- **gen98** « Intersection de deux cercles » (§ 10, processus 2) : **cercle-cercle** (droite par
  soustraction — champ droite —, solutions de l'équation après substitution — liste, « aucune » —,
  points communs — liste de points, « aucun ») ; **cercle-parabole** (choix du carré commun à
  remplacer, options mélangées ; solutions ; points, racine qui rend le carré négatif = piège ciblé).
  Nombre de points 0 / 1 / 2 tiré à 1/3 (verdict dans la variante). Corrigé : discriminant (B = 0 : carré
  isolé), blocs Substitution (isolement en introduction) / Développement / Résolution, vérification sur
  c₂ en valeurs (« 9 + 1 − 36 + 10 + 16 = 0 »), « x₁ = −2 » (jamais « 0 − 2 »). Niveaux : cercle-cercle
  3, 8 min ; cercle-parabole 4, 8 min (piège : racine à rejeter, dans les données) — constants quel que
  soit le nombre de points. Cours : astuce « Cercle et parabole : le cas du carré commun ».
- **gen99** « Détective d'erreurs : géométrie analytique » (révision, processus 3) : modèle gen112 /
  gen121 / gen127 (copie numérotée à marge rouge, « Quelle ligne ? » à une tentative, ligne fausse
  précédée de 0 à 3 lignes justes à 25 % chacune — préliminaires du scénario). **Choix : variante =
  exercice support** (droite par un point et un vecteur directeur, perpendiculaire, pente, cercle
  développé, parabole, distance point-droite), le TYPE d'erreur (deux par support : normal pris pour
  directeur / signe de c ; vecteur normal pris pour directeur / composantes échangées sans signe ;
  pente inversée / signe de p ; signe du centre / r² pris pour r ; p au lieu de p/2 / directrice du côté
  du foyer ; forme non ramenée / carré négatif) tiré à pile ou face DANS la variante, avant les nombres,
  avec les mêmes contraintes pour les deux types (aucun nombre ne trahit l'erreur). Pas de
  `groupe_erreur` : un type n'a de sens que dans son support, et le type (réponse de l'écran 2) n'est
  jamais choisi par le professeur ; `forme` = support. Écrans : ligne (choix), erreur (quatre
  descriptions : les deux types du support + deux leurres, mélangées), correction (champ droite ou
  nombres). La ligne fausse porte son calcul (« A est sur d : …, donc c = … ») : lisible même en tête
  de copie. Distance : racines EXACTES de rationnels (`racineExacteL`, √(p/q) = √(pq)/q simplifié) —
  `nombreLatex` écrivait « 4,992302 » et un gabarit « \sqrt{48.40000000000001} ». Niveau et durée
  constants : 3, 8 min (`sansCharge`).

Regroupement a), b) : gen96 symétrique (« Dans chaque cas, détermine les coordonnées du projeté… »)
et gen98 (deux consignes : cercles, cercle et parabole) dans `REGROUPEMENTS` ; écartés : gen96
réflexion (vraies questions), gen97 (contexte narratif propre à l'instance), gen99 (copie d'élève).
Pilotes `evaluationPayload.ts` : gen96 `distance`, gen97 `intersection`, gen98 `lieux`, gen99
`revision`. Tout exact (`calcul: "exacte"`), pas de case « cas particulier » (aucun raccourci).

Mesures : moteurs (5 000 tirages par variante pour l'équilibre ; 300 par variante pour les champs :
la réponse du Résultat du corrigé, convertie en saisie clavier, est acceptée ; « − » lu ; pièges
reconnus ; « 2x+ », « ((( », « = » illisibles sans tentative ; écrans sans flottant brut ; `?code=`
200 / 200 par générateur) 0 anomalie — verdicts gen97 33 / 33 / 33 %, gen98 33 / 33 / 33 %, gen99 type
50 / 50 et ligne fausse 25 % par position dans chaque support ; collecteur (outils `corrige-5e1`
recopiés, nouveau contrôle « nombre brut » : point décimal, décimal de 4 chiffres ou plus, notation
scientifique dans tout l'imprimé, `enteteHtml` compris) 2 100 tirages, ≈ 27 800 égalités, 0 fausse ;
iPhone 13 (39 parcours : illisible, réponse fausse, bonnes réponses, choix raté révélé, trois échecs
→ corrigé) 0 erreur console, scrollWidth 390 ; corrigé de chaque étape rendu à l'écran (outil
`defile.cjs`) : blocs de calcul qui défilent horizontalement gen96 1 / 659, gen97 0 / 479, gen98
11 / 708 (substitution seule ≈ 300 px), gen99 5 / 809 — tous ramenés à 0 par la réduction de police
de `CorrigeDetailleEcran` (décision de l'utilisateur : supprimer ce défilement) ; plans réels (`construirePlan`, 30 × 3 séries,
interdite / autorisée) même structure 30 / 30, verdicts différents d'une série à l'autre 30 / 30
(gen97 interdite 29 / 30), niveau et durée constants par variante ; documents (2 plans : évaluation
2 séries + aménagée + feuille + aménagée + Word copie / corrigé / grille, interdite ; autorisée en deux
colonnes) 0 `.katex-error`, 0 débordement à 680, 820 et 1 280 px. Outils du lot (dossier de travail
`4e7-B`) : `moteur.ts`, `coll/`, `ecranlotG.cjs`, `defile.cjs`, `planG.cjs`, `docsG.cjs`.

## 4e ch. 6, lot H — gen129–gen130 (nouveaux, notés)

Coquille `4e/components/AppTransfertSecondDegre.tsx` réutilisée, avec trois AJOUTS sans effet sur les
autres générateurs : écran `type: "cases"` (`EcranTSD`, choix MULTIPLE à cases carrées — jamais la
pastille ronde —, juste si l'ensemble coché est exactement `bonnes`, une tentative, « à cocher » sur une
bonne réponse oubliée ; composant `components/EtapeCasesTransfert.tsx`, `tentativesMax` = 1 pour tout
écran qui n'est pas « champs ») ; `ChampPersonnalise.vecteurColonne` (deux cases empilées entre grandes
parenthèses SVG, saisie transmise « x\ny », « Valider » actif quand les deux cases sont remplies),
`apercuLatex` et `affichee` (aperçu KaTeX et fiche propres au champ) ; message révélé d'un choix fermé
rendu en KaTeX quand il contient « $…$ ». Corrigés `4e/generateurs/{vecteursDirecteurs,chaslesSansFigure}/corrigeDetaille.ts`,
une lettre par écran. Jamais « déterminant » (« critère de colinéarité »), aucun radian.
- **gen129** « Vecteurs directeurs d'une droite » (§ 15, processus 1, Connaître) : variantes
  `deux-points`, `horizontale-verticale`, `parallele` (d passe par C, parallèle à (EF)). Écrans : a) un
  vecteur directeur lu sur le quadrillage (`moteur/vecteurColonneSaisi.ts` : tout vecteur non nul
  colinéaire accepté, fractions et décimaux lus ; pièges composantes échangées, perpendiculaire, une
  composante de signe changé, coordonnées d'un point recopiées, vecteur nul) ; b) cocher les vecteurs
  directeurs parmi cinq (2 ou 3 justes tirés à pile ou face AVANT le reste — c'est la réponse, jamais
  dans `forme` ; l'opposé toujours proposé ; leurres toujours composantes échangées + perpendiculaire,
  plus un signe changé ; aucun leurre colinéaire : pente jamais ±1) ; c) un vecteur directeur de g :
  y = mx + p (m entier |m| ≥ 2, ou fraction irréductible de dénominateur 2 à 5, p ≠ 0, p ≠ m ; (1 ; m) et
  tout multiple acceptés ; pièges (m ; 1), (1 ; p), (1 ; −m)), ou x = k / y = k (variante
  horizontale-verticale : g perpendiculaire à d). Figure : fenêtre [−6 ; 6]², carreaux de 20 px, points
  lus sur des nœuds à au moins 2 unités des axes (leur nom ne chevauche aucune graduation), nom du point
  du côté opposé aux axes, « d » posé à côté de la droite loin des points, des axes et de (EF) (l'étiquette
  automatique de `figureRepere`, près du bord, chevauchait un point ou une graduation) ; figure du corrigé
  (coordonnées lues, flèche et ses deux déplacements) en `figureHtml` du résultat a et en `figureApres`.
  Énoncé papier = figure + phrase + TROIS VRAIES questions (`etapesParQuestion` [[a], [b], [c]]) : jamais
  regroupé. Corrigé : a) points lus en intro, « arrivée moins départ » ligne à ligne, vérification par
  les carreaux ; b) une ligne de critère par vecteur proposé (`3\cdot 2-1\cdot 6=0`, « ≠ 0 ») ;
  c) m, (1 ; m), multiple sans fraction, vérification par deux points de g. Lecture : c. Méthode 0,
  piège 0 → niveau 1, 7 min, constants (aucune dépendance au nombre de justes). `forme` = variante |
  type de m (entier / fraction, 50 / 50) ; horizontale-verticale : variante seule.
- **gen130** « Chasles sans figure : réduire et démontrer une égalité vectorielle » (§ 6, processus 2) :
  saisie `moteur/expressionChasles.ts` (« AB − CB + 2CD », « 2(AB + BC) », « 2/3AB », « (2/3)AB »,
  « AB/2 », « 0 », « vec(AB) », « \vec{AB} », « → », minuscules, « − – — » ; un vecteur à une ou trois
  lettres = illisible ; un point hors de l'exercice = réponse fausse ciblée) ; égalité jugée sur les
  COEFFICIENTS DE POINTS (XY = Y − X), hypothèse substituée (I milieu : I = ½A + ½B ; M défini par
  a·MA + b·MB = 0). Statut `forme` (message, aucune tentative) pour une écriture juste mais : non réduite
  (« réduis jusqu'à un seul vecteur »), un seul terme avec « − » (« −CA = AC »), un « − » restant à l'écran
  « des + seulement », un vecteur qui ne passe pas par le point à insérer, AM écrit avec M. Variantes :
  `reduire` (3 ou 4 vecteurs, 1 ou 2 retournés — `forme` ; vecteur nul une fois sur trois, tiré AVANT ;
  lettres de la chaîne mélangées, jamais déjà dans l'ordre, premier terme positif ; écrans « + seulement »
  puis le vecteur), `coefficients` (k·XY + k·YZ, l'un éventuellement retourné, + c·XZ éventuellement
  retourné — `forme` = les deux retournements ; coefficient final r ∈ {−1, 0, 1, 2, 3} \ {k} à parts
  égales ; écrans « le groupe » puis le résultat), `demontrer` (échange PQ + RS = PS + RQ : première ligne
  juste = insérer S dans PQ ou Q dans RS, tirée ; différence PQ − RQ = PS − RS ; écran a = choix fermé
  parmi quatre lignes dont trois FAUSSES, contrôlées par l'algèbre des points, explication par option ;
  écran b = le vecteur obtenu), `inserer` (milieu : MA + MB = 2MI ; point : AM = b/(a+b)·AB, sept couples
  (a ; b) dont (1 ; 1)). Énoncé papier = données + UNE consigne (réduire / démontrer / exprimer) ;
  regroupement a), b) : « Réduis chaque expression à un seul vecteur (multiplié au besoin par un nombre)
  ou au vecteur nul. » (réduire ET simplifier, même groupe) et « Démontre chaque égalité vectorielle,
  quels que soient les points qui y figurent. » — 300 / 300 reconnus par variante ; insérer jamais regroupé
  (données propres). Corrigé : chaque ligne est une égalité vraie pour TOUS points (ou sous l'hypothèse),
  télescopage de proche en proche « Chasles en B », démontrer : un seul membre transformé + contrôle
  « mêmes origines, mêmes extrémités », insérer : vérification en plaçant M en A / en reportant AM.
  Méthode 1 pour démontrer et insérer, 0 sinon ; piège = vecteur retourné dans les données (réduire
  toujours, simplifier si `forme` ≠ 00) → niveau 2 (simplifier sans retournement : 1), 6 min, constants
  quel que soit le résultat. Aucun `calcul`, aucun cas particulier, aucun groupe à verdict.
Pilotes `evaluationPayload.ts` : gen129 `directeur` (processus 1), gen130 `chasles` (processus 2) ;
libellé de gen27 renseigné (« Réduction d'une somme de vecteurs sur une figure (gen27) »).

Mesures (outils du lot, dossier de travail `4e6-H` : `coll.mts`, `formes.mts`, `reg.mts`,
`parcours.cjs`, `equilibre.cjs`, `docsH.cjs`, `deborde3.cjs`, `figs.mts`, `page.cjs`) : collecteur
2 250 tirages (250 libres + 250 par variante) — textes écran / papier / corrigé / barème / aides /
messages, KaTeX `throwOnError`, ≈ 20 900 relations du corrigé évaluées (vecteurs en colonne et points
tirés au hasard, hypothèse appliquée ; seules les formules littérales « x_B − x_A » non évaluées) :
0 fausse, 0 KaTeX invalide, 0 NaN, 0 notation clavier ; réponse de chaque écran (convertie en saisie
clavier) acceptée, illisibles reconnus ; gen129 3 000 tirages : options bien classées, champs a et c
(multiples, opposé, fraction, pièges, vecteur nul). Fréquences (5 000 tirages par variante) : gen129
justes 2 / 3 ≈ 50 / 50 dans chaque variante, type de m 50 / 50 ; gen130 formes de réduire et simplifier
24–26 % chacune, vecteur nul 33 %, r −1 / 0 / 1 / 2 / 3 : 23 / 24 / 23 / 15 / 15 %. iPhone 13
(`parcours.cjs`, chaque variante, 2 graines : illisible sans tentative, réponse fausse = tentative 1/3,
bonne réponse, case ou choix raté révélé, « Nouvel exercice » → champs vides) : 0 erreur console,
scrollWidth 390. Plans réels `construirePlan` (10 × 3 séries par générateur, interdite / autorisée, deux
questions par variante) : même multiset (variante, forme, cas) 20 / 20, énoncés tous différents,
verdicts variés d'une série à l'autre. Documents réels (2 plans : groupés interdite, une question par
variante autorisée en deux colonnes ; évaluation 2 séries + aménagée + corrigé + grille + feuille +
aménagée + Word copie / corrigé / grille) : 0 `.katex-error`, 0 débordement à 680, 820 et 1 280 px.
Page du chapitre 390 / 1 280 px : 0 « $ » ni « ** » visible, 0 erreur.

## 4e ch. 7, lot H — gen131–gen132 (nouveaux, notés)

Coquille `4e/components/AppTransfertSecondDegre.tsx` réutilisée telle quelle (aucun ajout). Corrigés
`4e/generateurs/{traduireLieu,lireDroite}/corrigeDetaille.ts`, une lettre par écran, partagés appli / papier.
Jamais « déterminant » (« critère de colinéarité »), aucun radian.
- **gen131** « Traduire un lieu géométrique en équation » (§ 7, processus 2) : `mediatrice` (a) traduction
  MA = MB → MA² = MB², choix fermé parmi quatre équations — sans carré, coordonnées mélangées, signes —,
  b) équation de la droite (`champDroite` du lot G : toute forme), c) nature (médiatrice / (AB) / cercle de
  diamètre / perpendiculaire en A) ; `distance-droite` (nature, puis pour une droite de vecteur normal 3-4-5 :
  B = A ± (r/5)·n — `champPoints`, r = 10 ou 15 —, puis les DEUX équations dans un champ « éq ; éq »
  (`champDeuxDroites` : « ; », « et », « ou » ; une seule droite juste = piège « il en manque une »,
  terme constant décalé de r = piège) ; droite horizontale / verticale = cas particulier `parallele-axe`, deux
  écrans, |y − k| = r) ; `deux-paralleles` (nature, parallèle médiane ; d₂ écrite multipliée par k ∈ {2, −1, 3}
  une fois sur deux : piège « moyenne sans ramener ») ; `parabole` (nature, S et p signé, équation du cours ;
  la traduction directe MF² = dist² développée est acceptée) ; `cercle` (nature, équation). Énoncé papier =
  « On considère le lieu des points M(x ; y) <description>. » + « Reconnais ce lieu et détermine son
  équation (ou ses équations). » ; regroupement a), b) (`REGROUPEMENTS.gen131`, ligne = « Points … », une
  consigne pour toutes les variantes, 300 / 300 reconnus par variante). Profil : `forme` = variante
  (+ `memes` / `multipliee`, + axe et signe de p pour la parabole) ; cas particulier `parallele-axe`. Niveaux :
  cercle 1 (6 min), distance axe 1 (6), parallèles 1 / 2 (6), médiatrice 3 (8), distance oblique 3 (8), parabole
  3 / 4 (8, piège p < 0). Figure du lieu sous le dernier résultat (repère d'au plus ≈ 300 px).
- **gen132** « Lire une droite : associer droites et équations » (§ 1–3, processus 1) : a)–d) quatre droites
  (base, pente opposée, p opposé, composantes échangées ; variante `axe` : base, un leurre, y = p et x = p),
  quatre formes (implicite, explicite en y, explicite en x, paramétrique), jamais une forme impossible,
  choix fermé à une tentative avec explication (« L'équation B est celle de … ») ; e) m et p lus en escalier
  (pièges −m, Δx/Δy, p opposé, abscisse à l'origine) ; f) écriture impossible pour g verticale / horizontale
  (pile ou face, verdict hors `forme`). Énoncé papier = quatre équations, six figures, TROIS vraies questions
  (`etapesParQuestion` [[a–d], [e], [f]]) ; jamais regroupé. Lectures a–f, piège 1 → niveau 2, 8 min constants.

Mesures (outils du dossier de travail `gen-4e7-H` : `moteur.ts`, `coll/`, `parcours.cjs`, `equilibre.cjs`,
`docsH.cjs`, `deborde3.cjs`, `reg.ts`, `figs.cjs`, `page.cjs`) : moteurs 2 000 tirages par variante
(réponses recalculées géométriquement, 113 937 saisies — juste autrement écrite, « − », illisible, sans « = »,
pièges, faux) 0 anomalie ; `?code=` 100 / 100 ; collecteur 2 500 tirages, ≈ 28 500 égalités, 0 fausse,
0 KaTeX invalide ; iPhone 13 (chaque variante, 2 graines) scrollWidth 390, 0 erreur console ; plans réels
24 × 3 séries : même structure 24 / 24, énoncés tous différents ; documents (2 plans) 0 `.katex-error`,
0 débordement à 680 / 820 / 1 280 px sauf la ligne « codes a) … j) » d'une grille à 10 lignes d'un même groupe
(limite commune, voir rapport).

## 4e ch. 8, lot H — gen133–gen134 (nouveaux, notés)

Coquille NOUVELLE `4e/components/AppEspaceLotH.tsx` (aucune autre appli ne change) : figure du solide
TOUJOURS visible hors de l'énoncé repliable (`EnTeteExercice` replie son `blocDonnees` dès le premier écran
clos), `FigureCliquable` de gen102 réutilisée (cadre 400 × 320), quatre sortes d'écrans — `choix` (une
tentative, jugé ✗ / ✓ par `ui/choixFige.ts`, explication du choix faux en `messageRevele`), `cases` (choix
multiple, une tentative, case cochée à tort ✗, bonne case ✓ même oubliée), `lignes` (un verdict par ligne
parmi les mêmes étiquettes, une tentative pour l'ensemble, chaque ligne jugée ; toucher une ligne la met
en couleur sur la figure), `toucher` (point numéroté touché sur la figure ou son bouton, TROIS tentatives,
message ciblé et point essayé en rouge à chaque essai faux, numéros retirés une fois l'écran clos).
Figures `4e/ui/figureEspaceLotH.ts` (même cavalière, même visibilité des arêtes et mêmes couleurs que
gen101/gen102 ; `toutesAretesPleines` ; arêtes surlignées avec texte ; droites prolongées, parties cachées
en pointillé ; aucun identifiant SVG). Corrigés `4e/generateurs/{lectureSolide,intersectionParallele}/corrigeDetaille.ts`,
une lettre par écran, partagés appli / papier. Aucun calcul chiffré (sauf doubler une fuyante), jamais
« déterminant », aucun radian.
- **gen133** « Lire un solide en perspective : vocabulaire et positions » (§ 1–4, processus 1) : solides
  à dimensions entières DESSINÉS À L'ÉCHELLE (cube, pavé ABCDEFGH ; prisme droit COUCHÉ ABC-DEF, triangles
  avant / arrière ; tétraèdre « coin de cube » ABCD, face avant ABC, fuyante [AD]). `dessin` : a) une ligne
  par face, « vraie grandeur » / « parallélogramme » (tétraèdre : « triangle déformé ») ; b) arêtes cachées
  à cocher — l'énoncé (écran ET papier) trace TOUTES les arêtes en trait plein, les pointillés n'arrivent
  qu'une fois b) clos et dans le corrigé ; c) « dessiné à l'échelle 1 : [AD] mesure 1,5 cm sur ce dessin »,
  quatre options (double, lue directement, moitié, « on ne peut pas la connaître ») ; une fuyante 2 fois
  sur 3, sinon une arête horizontale / verticale de face (avant OU arrière) — tiré AVANT tout le reste,
  jamais dans `forme`. `appartenance` : 2 ou 3 milieux d'arêtes nommés I, J, K ; trois plans (une face, un
  plan diagonal — ou par un milieu si le solide n'en a pas —, un plan par un milieu), 1 à 3 autres points
  à cocher, chacun JUSTIFIÉ de proche en proche (milieu d'une arête du plan, point d'une droite du plan,
  parallèle à une arête ou côté d'un parallélogramme de points nommés ; un plan qui demanderait la droite
  des milieux est écarté). `positions` : quatre paires (cube, pavé, prisme ; jamais le tétraèdre), chaque
  position au moins une fois (position doublée tirée AVANT la boucle de rejet), toujours au moins une paire
  gauche qui se croise sur le dessin, parallèles le plus souvent dans deux faces différentes ; raison =
  plan commun / arête témoin / parallélogramme / « aucun plan ne contient les quatre points ». Énoncé papier
  = figure + VRAIES questions (`etapesParQuestion` [[a], [b], [c]] ; positions : consigne commune et une paire
  par question a–d, corrigé à une lettre par paire, l'appli les montre toutes sous son écran unique avec un
  seul « Ce qu'on utilise »). Jamais regroupé. `titrePapier` par variante (§ 1 « Perspective cavalière »,
  § 2 « Déterminer un plan », § 3 « Positions de deux droites »). Profil : `forme` = variante | solide ;
  aucun cas particulier, pas de `calcul`. Niveaux (lectures, méthode 0) : dessin 2 (5 min, piège face
  arrière / fuyante toujours présent), appartenance 1 (5 min), positions 2 (6 min, croisement toujours
  présent) — constants.
- **gen134** « Intersection de deux plans par parallélisme » (§ 5 et § 8, processus 2) : cube (arête 4)
  ou pavé (4 ou 6) ; faces étudiées F0 / F1 = dessous / dessus, avant / arrière ou gauche / droite (axe au
  tiers). `faces-paralleles` : P, Q à l'intérieur de deux arêtes de F0, |PQ| ≥ 2 et oblique, triangle PQR
  d'aire dessinée ≥ 3 unités², R sur une arête de F1 jamais au-dessus de P ou Q ; écrans : a) le point connu
  (R ; leurres P, Q « pas dans la face », un sommet de F1 « pas dans le plan »), b) la droite (parallèle à
  (PQ) par R — propriété 1 ; leurres (RQ) ou (RP) « traverse le solide », parallèle à une arête par R,
  parallèle à (PQ) par un sommet), c) S touché sur la figure. `point-direction` (théorème du toit, § 8,
  ajouté par le lot A) : traces des deux plans dans F0 entre sommets et MILIEUX d'arêtes (deux milieux au
  plus : « I est le milieu de [EH], J celui de [FG] »), K à l'intérieur de F0 à une unité au moins du
  bord, angle ≥ 25° ; plans nommés par trois des quatre sommets de leur section (sections en couleur) ;
  a) K (leurres : croisement du dessin de deux côtés gauches, un point d'un seul plan, deux côtés
  parallèles à l'axe), b) la direction (arête parallèle à l'axe ; leurres : la trace d'un seul plan, une
  arête d'une autre direction), c) K′ touché dans F1. Écran c : 4 ou 5 points (`candidatsEcran3`) — le bon,
  les croisements du DESSIN de la droite tracée avec des arêtes / côtés hors de la face (droites gauches,
  message « ne fait que croiser [XY] sur le dessin »), puis des points de la droite hors de la face ou
  encore dans le solide ; ≥ 26 px entre points, numérotés de gauche à droite ; un faux croisement à moins de
  14 px du bon point → instance rejetée. Énoncé papier = texte + figure (plan (PQR) et [PQ], ou les deux
  sections) + UNE consigne (« Construis le segment… » / « Détermine la droite d'intersection… ») ; étapes
  dans le corrigé (`consignesEtapesPapier`), figure de la construction finale en `figureHtml`. Jamais
  regroupé (solides et espace). `titrePapier` « Positions de deux plans » (§ 5) / « Intersection de deux
  plans » (§ 8). Profil : `forme` = variante | axe ; aucun cas particulier. Niveau : 2 étapes + 1 lecture
  (placer le point), méthode 1, `sansCharge` → 2, 7 min, constants.
Pilotes `evaluationPayload.ts` : gen133 `cavaliere` (processus 1), gen134 `deux-plans` (processus 2) ;
les libellés vides de gen39 / gen40 laissés aux lots qui les retouchent. Cartes : gen133 en § 1 (après
gen104) et § 2 (variante « Points d'un plan ») ; gen134 en § 5 et § 8 (après gen102, variante « point et
direction »).

Mesures (dossier de travail `gen-4e8-H` : `sim133.mts`, `sim134.mts`, `coll.mts`, `code.mts`,
`parcours.cjs`, `equilibre.cjs`, `docsH.cjs`, `deborde3.cjs`, `cap*.cjs`, `page.cjs`) : moteurs 300 + 2 000
tirages par variante, réponses recontrôlées géométriquement (S dans (PQR) et dans F1, (RS) ∥ (PQ), K et K′
dans les deux plans, direction ∥ (KK′)) : 0 anomalie, exactement un bon point à l'écran c ; fréquences
gen133 positions doublées ≈ 1/3 chacune, croisement présent 100 % ; collecteur 1 500 tirages : 9 545
formules KaTeX strictes, 3 822 relations du corrigé vérifiées (∈, ⊂, ∥, doublement), 0 fausse, 0 NaN /
notation clavier / « déterminant » ; `?code=` 700 / 700 identiques ; iPhone 13 (chaque variante, 3 graines :
juste, faux, toucher faux 1 ou 3 fois) scrollWidth 390, 0 erreur console, réponse + corrigé révélés,
choix vides après « Nouvel exercice » ; plans réels 24 × 3 séries : même structure 24 / 24, énoncés tous
différents ; documents (2 plans, interdite / autorisée en deux colonnes ; évaluation 2 séries + aménagée +
corrigé + grille + feuille + aménagée + Word copie / corrigé / grille) : 0 `.katex-error`, 0 débordement à
680 / 820 / 1 280 px ; page du chapitre 390 px : cartes présentes, 0 « $ » ni « ** ».

## 4e ch. 8, manuel — gen103 « Trois points alignés » (variante ajoutée, 25/11, chantier C)

D'après l'exercice 11 « Démontrer » du manuel (pyramide SABC, M, N, P sur les arêtes issues du sommet ;
a) I, J, K alignés ; b) cas MP ∥ AC). Variante `alignes` AJOUTÉE EN FIN de `CATALOGUE_VARIANTES` (indice 2) :
`?code=` des variantes 0 et 1 et tirage libre de l'adaptateur et des codes inchangés (`VARIANTES_HISTORIQUES`,
mesuré : 60 graines × libre / droite-plan / deux-plans, 180 / 180 exercices identiques au code d'avant) ;
l'appli tire « alignes » une fois sur trois (`genererExerciceDemontrerParallelismeLibre`, mesuré 34 %).
- **Situation** (`generateurs/demontrerParallelisme/alignes.ts`) : pyramide SABC propre (A(0 ; 2 ; 0), B(3 ; 0 ; 0),
  C(6 ; 3 ; 0), S(3 ; 1,7 ; 5), faces au format du socle `Solide3D` ; seule [AC] cachée, comme la figure du
  manuel — le tétraèdre du socle dessinait [DB] et [DC] presque l'un sur l'autre, N et P s'y confondaient).
  SM = a·SA, SN = b·SB, SP = c·SC, rapports continus dans [0,2 ; 0,8], jamais montrés ; (MN) coupe (AB) en
  A + λ(B − A), λ = b(1 − a)/(b − a). Rejet : rapports écartés de 0,12 (0,15 pour le côté non parallèle du cas
  toit), cadre ≤ 1,75 fois celui du solide, points construits à 40 px l'un de l'autre et à 22 px des sommets
  et de M, N, P.
- **Cas toit = cas particulier du profil** (pas une `forme`, pas une variante séparée) : tiré une fois sur trois
  AVANT les données, côté parallèle (MN ∥ AB, NP ∥ BC ou MP ∥ AC) à parts égales ; l'énoncé le DIT (« de sorte
  que les droites (MP) et (AC) sont parallèles »), la question change (« Démontre que la droite (IJ) est
  parallèle à la droite (AC). ») — ce n'est pas un verdict. Choix : en évaluation, le cas général (l'exercice
  du manuel) sort par défaut, le professeur ajoute le cas toit par la case de la rangée « Trois points
  alignés » (`LIBELLE_CAS_GEN103`, même dans toutes les séries, dernière question de la variante) ; la feuille
  d'exercices et l'appli gardent les deux cas. `forme` = variante (inchangée pour les deux autres).
- **Écrans** (choix fermés figés ✗ / ✓, une tentative, `EtapeChoixPlans`, message propre dans `messageRevele`) :
  « Méthode » (trois points communs à deux plans sécants ; toit : (IJ) = intersection des plans puis théorème
  du toit ; leurres « un même plan », « les trois côtés du triangle ABC », « à la règle », « plans
  parallèles » ; toit « droite des milieux », « (IJ) parallèle au plan (MNP) », « dessin », « même plan »),
  « Points communs » (chaque point sur un côté de MNP ⊂ (MNP) et sur un côté de ABC ⊂ (ABC) ; leurres « une
  moitié seulement », « sur les côtés des triangles », « plans des faces latérales », côtés de MNP décalés
  d'un cran — lecture de l'énoncé), « Conclusion » (plans distincts car M ∉ (ABC), sécants, droite commune ;
  leurres « confondus », « parallèles car triangles disjoints », « dans (MNP) donc alignés », « sécants en un
  point ») ou « Théorème du toit » (leurres « deux droites de (ABC) », « (IJ) et (MP) dans (MNP) », « aucun
  point commun sur la figure », « plans parallèles »). 3 leurres sur 4 tirés, ordre mélangé ; aides à deux
  niveaux (propriété du cours, puis posée pour l'instance), jamais la réponse.
- **Figure** (`ui/figureTroisPointsAlignes.ts`, même cavalière, visibilité et couleurs que gen101 / gen103,
  aucun identifiant SVG) : pyramide, M, N, P, triangle MNP (violet, côté caché en pointillé) ; côtés prolongés
  (bleu) et I, J, K (rouge) seulement une fois l'écran « Points communs » clos et dans le corrigé ; droite
  d'intersection (rouge) et, cas toit, les deux parallèles (vert) à la fin. Cadre IDENTIQUE à chaque état (il
  contient toujours I, J, K : pas de saut, et la place de construire sur papier) ; étiquettes placées une
  fois pour toutes en évitant tous les traits du dessin COMPLET (`placerEtiquettes`). Appli : figure gardée
  sous l'énoncé replié (`EnTeteExercice.figureToujoursVisible`, aperçu = la consigne) ; la copie gardée était
  aussi rendue sur bureau (≥ 1 024 px, énoncé jamais replié) : masquée par `cadre.css` (vaut pour tous les
  générateurs qui l'utilisent).
- **Papier** : énoncé en prose + figure (pyramide, M, N, P, triangle MNP) + « Démontre que les points I, J et
  K sont alignés. » ; étapes a, b, c dans le corrigé (`corrigeAlignes.ts` : `I\in(MN)\subset(MNP)`, `M\notin(ABC)`,
  `(MNP)\neq(ABC)`, `(MNP)\cap(ABC)=d`, conclusion `I,\,J,\,K\in d` ; toit : `I\neq J` justifié, `(MNP)\cap(ABC)=(IJ)`,
  `I\notin(AC)`, théorème du toit), figure complète en `figureHtml` ; barème 1 + 1,5 + 1,5 ; `titrePapier`
  « Positions de deux plans » (§ 5) ou, cas toit, « Intersection de deux plans » (§ 8). Jamais regroupé (comme
  les autres variantes de gen103). Niveau mesuré : 3 · 8 min dans les deux cas (3 étapes, méthode 1, piège 0).
- **Mesures** (dossier de travail `4e-ch8-C` : `coll.mts`, `code.mts`, `parcours.cjs`, `planche.cjs`,
  `docs.cjs`, `deborde.cjs`, `capdoc.cjs`) : 2 000 tirages (dont 400 par le tirage libre de l'appli) ;
  géométrie recalculée (chaque point construit sur ses deux droites, I, J, K alignés, (IJ) ∥ côté de la base
  dans le cas toit, parallélisme déclaré ⟺ géométrie), une seule option valable par écran, rang de la bonne
  option 25 % chacun, 27 800 relations du corrigé contrôlées sur les positions 3D : 0 anomalie, 0 KaTeX
  invalide, 0 NaN / notation clavier / majuscules d'insistance / « déterminant » ; cas toit 34 %, côtés
  parallèles 1/3 chacun ; iPhone 13 et 1 280 px (deux cas généraux, deux cas toit, réponses justes et
  fausses, et les deux anciennes variantes) : 0 erreur console, scrollWidth = largeur, I, J, K absents avant
  la fin de l'écran 2, présents après ; documents réels (2 plans, interdite / autorisée en deux colonnes, cas
  toit coché ou non : évaluation 2 séries + aménagée + corrigé + grille + feuille + aménagée + Word copie /
  corrigé / grille) : 0 `.katex-error`, 0 débordement à 680 / 820 / 1 280 px, cas toit sur une question de
  chaque série quand la case est cochée, jamais sinon.

## 4e ch. 8, manuel — gen40 « Section plane d'un solide » (chantier B, 25/11/2026)

D'après le manuel (ex. 4 a, 6 b 3–4, 7 b 2–3, exemples résolus 6 a / 7 a). **Trois variantes AJOUTÉES EN FIN de
`CATALOGUE_VARIANTES`** (indices 5, 6, 7 : `faceInterieure`, `prolongement`, `parallele`) ; tirage libre de
l'adaptateur et des codes INCHANGÉ (`genererExerciceSectionPlaneSolide`) ; l'appli les tire par
`genererExerciceSectionPlaneSolideLibre` : triangle 1 fois sur 6 (inchangé), chaque variante du manuel 1 fois sur 9,
historique 1 fois sur 2. Générateur `generateurs/sectionPlaneSolide/variantesManuel.ts` (petits outils recopiés
d'`index.ts` : pas d'import circulaire).
- **Contrat** (`core/sectionPlaneSolide.types.ts`, champs facultatifs : absents des anciennes variantes, exercices et
  `?code=` identiques) : `variante`, `pointsAppui` (point donné qui n'est PAS un sommet de la section : id
  `ID_APPUI_BASE + i` = 100 + i, nature `face` / `prolongement`, `face`, `arete`, `auDelaDe`, `facesPlan`), `planParallele`
  (sommet, K, L, M et leurs arêtes, côtés [KL], [LM], [KM] avec leur face) ; `idsDepart: number[]` (P, Q, R — sommet ou point
  d'appui ; un seul, P, pour « parallele ») : les lettres P, Q, R, S… restent l'indice dans `connus`, qui contient les ids
  d'appui. Étapes de référence nouvelles : `appui` (face, point d'appui, point connu, point trouvé) et `parallele` (face, côté
  de KLM, point connu, point trouvé). `resolutionReference(…, appuis = [])` : sans appui, comportement identique (codes).
- **« faceInterieure »** : point intérieur à une face VISIBLE (rectangle u, v ∈ [0,25 ; 0,75], triangle barycentres ≥ 0,2),
  un point sur une arête de cette face, le troisième sur une arête hors de la face, lettres mélangées ; exigés : à ≥ 9 % (taille
  du croquis) des arêtes dessinées, ≥ 12 % des sommets, ≥ 13 % des points de section (les faces fuyantes — dessus, côté, base
  du prisme — sont minces sur le dessin : première version à 6 / 10 / 8 %, étiquettes P / Q collées et point presque sur [DE]
  du prisme, vus sur capture), à ≥ 25 % du côté de chaque extrémité du côté qui le porte. Tous les gabarits (tétraèdre ≈ 50 %,
  prisme ≈ 30 %) ; k = 3 (48 %), 4 (40 %), 5, 6.
- **« prolongement »** : 2 points hors du solide 4 fois sur 5 tirés (1 sinon ; acceptés : ≈ 22 % à deux), t ∈ [−0,55 ; −0,2] ∪
  [1,2 ; 1,55] sur la droite d'une arête ; exigés : dans le cadre du croquis (marge 7 %), HORS de la silhouette du solide
  (enveloppe convexe projetée, ≥ 6 %), droite prolongée dessinée hors du solide (sinon elle passerait sur les faces), ≥ 9 % des
  sommets, ≥ 5 % des arêtes, ≥ 10 % des points de section, deux points hors du solide à ≥ 15 % l'un de l'autre ; aucune face
  TRAVERSÉE dont le plan contient deux points d'appui ; chaque point d'appui sert dans la résolution de référence. Une face non
  traversée dont le plan contient les deux (manuel 6 b 4 : (BCD)) reste un distracteur (« la droite (PQ) ne traverse pas cette
  face »). Tétraèdre rare (≈ 1 % : la droite prolongée passe presque toujours sur le dessin du solide).
- **Écran « tracer dans une face » généralisé** (variantes à points d'appui seulement) : `facesPretesPourSegment` (Couche B)
  ajoute les faces à UN point de section connu dont le plan contient un point d'appui connu, aligné (recalculé) avec ce point et
  l'autre point de section de la face → `appui`, `nouveau` ; le moteur trace le côté ET ajoute le nouveau point. Consigne « …
  dont le plan contient 2 points connus (points de section ou points donnés)… », aides (méthode ; où est chaque point, « dans le
  plan de chaque face qui contient l'arête [GH] »), messages (face non traversée dont le plan contient deux points connus, un
  seul point connu dans le plan, aucun), aperçu orange entre les deux points du plan ; écran clos : droite prolongée en violet,
  côté et nouveau point. Récapitulatif « Points donnés : P sur l'arête [GH], Q dans la face (EFGH), R sur la droite (CD),
  au-delà de D » ; compteur de points de section sans les points d'appui.
- **« parallele »** (cube ou pavé) : K, L, M sur les trois arêtes du sommet VISIBLE (t ∈ [0,3 ; 0,7]), triangle KLM dessiné en vert
  (donnée), P sur une arête qui ne part PAS de ce sommet (sur la même arête que K, étiquettes serrées : vu sur le papier) ; π à
  ≥ 0,6 de (KLM), sommets de section à ≥ 12 % de K, L, M ; k = 3 (≈ 38 %), 4 (≈ 1,4 %), 5 (≈ 9 %), 6 (≈ 52 %). Écran propre `EtapeParalleleSection` (phase `parallele`) : on fait le tour depuis P (face et point de départ
  donnés), l'élève choisit le côté de KLM parallèle (une tentative, ✗ / ✓ figés, message « [LM] est dans la face (BCGF), qui
  n'est ni la face (ABFE) ni parallèle à elle ») ; aides : propriété « deux plans parallèles coupés par un troisième » + faces
  opposées ; niveau 2 : « la face (ABFE) est parallèle à la face (DCGH) : cherche le côté de KLM tracé dans cette face-là » ;
  écran clos : côté tracé, côté de KLM repassé en orange. Dernier côté automatique. **Adaptation** : « tracer une parallèle » à
  l'écran = choisir le côté de KLM (la construction est dessinée à la validation) ; sur papier, l'élève trace réellement.
- **Tableau d'appartenance** (TOUTES les variantes, anciennes comprises) : `ui/tableauAppartenanceSection.ts`, chaîne SVG
  autonome (rasterisée par le Word, qui ne garde que les `<svg>` d'un `figureHtml`) — une colonne par face (cube / pavé :
  Haut, Bas, Gauche, Droite, Avant, Arrière + nom de la face ; prisme / tétraèdre : sommets), une ligne par point, lettre dans
  chaque face dont le PLAN le contient. Papier : DERNIÈRE ligne du corrigé (étape de fermeture, « Tableau »), points donnés puis,
  dans l'ordre de la résolution de référence, points auxiliaires I₁… (violet) et points trouvés. Appli : écran de conclusion,
  points dans l'ordre de l'élève.
- **Papier** : énoncé selon la variante (« P est sur l'arête [GH], Q est dans la face (EFGH) et R est sur la droite (CD),
  au-delà de D » ; « les points K, L et M sont sur les arêtes [FE], [FB] et [FG], et P est un point de l'arête [CG]. On coupe le
  solide par le plan π parallèle au plan (KLM) et passant par P. »), consigne globale + « Trace ta construction sur la figure de
  l'énoncé, que tu joins à ta feuille » (nouvelles variantes seulement : énoncés anciens inchangés) ; corrigé `etapesAppuiSection`
  (X ∈ face, ou X ∈ (uv) et (uv) ⊂ face ; Z ∈ face ; plan de coupe ∩ face = (XZ) ; S = (XZ) ∩ (uv) ; piège « le point donné
  n'est pas un sommet ») et `etapesParalleleSection` ((KLM) ∩ face de KLM = (KL) ; faces parallèles ; π ∥ (KLM) ; π ∩ face ∥ (KL) ;
  piège « jamais parallèle à un côté d'une face sécante »), `COURS_DEUX_PLANS` ; barèmes propres (4 points) ; figure : droite
  prolongée (gris), triangle KLM (vert), constructions d'appui (violet). « l'hexagone » (était « le hexagone », écran et corrigé).
- **Niveaux** (constants dans la variante, la forme de la section est la réponse) : `faceInterieure` et `prolongement` 4 · 9 min
  (3 étapes `sansCharge`, lecture 1, méthode 1, piège 1 : point donné hors section), `parallele` 3 · 9 min (piège 0). Profil :
  jamais le cas « triangle » pour ces variantes, `forme` = `<variante>-<k>-cotes`.
- **Mesuré** : collecteur (dossier de travail `4e-ch8-B/codes/collecteur.ts` : 300 tirages par nouvelle variante, 100 par
  ancienne ; corrigé papier, énoncés, brève, barème, ancien corrigé ; chaque ligne `\in` / `\subset` / `\parallel` / `\cap` / `=`
  évaluée sur les positions 3D ; sessions jouées juste ET faux avec textes d'écran, aides, messages et corrigés d'écran ; côté
  de KLM attendu recalculé par les directions) : 40 684 relations, 0 fausse, 0 NaN / undefined / notation clavier / KaTeX
  invalide, barèmes = 4, tableau complet sans doublon, toutes les sessions closes ; niveaux constants (ci-dessus, anciennes
  variantes inchangées : 3 · 9, triangle 1 · 7). `?code=` : 60 graines × (libre + 5 anciennes variantes) = 360 / 360 identiques.
  Playwright (iPhone 13 et 1 280 px, 12 codes, réponses justes et fausses, aides des deux niveaux) : 39 parcours, 0 erreur
  console, scrollWidth = largeur, 0 `.katex-error`, tableau présent à la conclusion. Documents réels (2 plans : 2 et 1 question
  par variante, interdite / autorisée, deux colonnes ; évaluation 2 séries + aménagée + corrigé + grille + feuille + aménagée +
  Word copie / corrigé / grille) : 0 `.katex-error`, 0 débordement à 680 / 820 / 1 280 px, structure (variante + `forme`)
  B = A. `npm run build` : 25 pages pré-rendues.

## 4e ch. 8, manuel — gen135 « Réalité ou illusion ? » (nouveau, noté, 25/11, chantier A)

D'après l'exercice 1 du manuel (fig. 35 : « Ces solides, dont les faces sont supposées planes, paraissent
« normaux »… »). § 6 « Positions de trois plans », processus 3 TRANSFÉRER (sur papier, rien n'indique ni le
théorème ni les plans ; l'élève applique le théorème par l'absurde, à travers le dessin). Coquille
`4e/components/AppEspaceLotH.tsx` réutilisée telle quelle (`AppRealiteIllusion.tsx`), trois écrans `choix`
(une tentative, ✗ / ✓ figés, message propre au choix faux) ; fichiers `core/realiteIllusion.types.ts`,
`generateurs/realiteIllusion/{index,corrigeDetaille,exportEvaluation}.ts`, `ui/formatRealiteIllusion.ts`.
- **Solide** ABCDEF : base ABC (z = 0), dessus DEF, arêtes latérales [AD], [BE], [CF], faces latérales
  ABED, BCFE, ACFD ; figure `figureEspaceSvg` du lot H (même cavalière, visibilité des arêtes). Variantes
  (= `forme` du profil, jamais le verdict) : `tronc` (sommet S au-dessus, D, E, F sur (SA), (SB), (SC) à des
  hauteurs différentes — dessus oblique) et `prisme` (arêtes verticales, hauteurs différentes ; prolongements
  vers le haut ou le bas à parts égales). Base quadrilatère ÉCARTÉE : quatre faces latérales planes n'imposent
  PAS des arêtes concourantes (contre-exemple : base [0 ; 4] × [0 ; 2], dessus [1 ; 3] × [0 ; 2] — faces
  planes, (AE) ∩ (BF) ≠ (CG) ∩ (DH)), et trois faces latérales ne sont jamais deux à deux adjacentes : le
  théorème ne conclut pas. « Cube percé » (fig. 34) écarté aussi (pas de façon sûre de le dessiner faux).
- **Verdict** existe / impossible tiré à parts égales AVANT le dessin (puis le sens, avant la boucle de rejet :
  sinon le taux de rejet propre à chaque verdict faisait du sens un indice — mesuré avant correction, 23 / 3
  « haut » sur 26 troncs). Un dessin impossible est un dessin POSSIBLE déjà contrôlé dont une arête latérale
  est déplacée (mêmes bases, dessus et hauteurs) : tronc — le sommet du dessus glisse parallèlement à (Ox)
  jusqu'à la droite (pied, J), J sur une autre arête à 35–80 px de S ; prisme — arête penchée d'au moins 12°.
  Sur le dessin : I (les deux autres arêtes), J, K ; I à 26 px au moins de l'arête déplacée, hauteurs de IJK
  ≥ 20 px, côtés ≥ 30 px, points au-delà du dessus (ou de la base) sur chaque prolongement. Contrôles communs
  aux deux verdicts : faces latérales convexes sur le dessin, dessus non aplati, arêtes du tronc ouvertes
  d'au moins 10° deux à deux, même visibilité que le solide de référence, aucun sommet à moins de 12 px d'une
  arête qui ne passe pas par lui, sommets ≥ 22 px, solide ≥ 120 × 110 px dans un cadre qui contient DÈS
  L'ÉNONCÉ les extrémités des prolongements (la figure ne saute pas ; place pour prolonger sur papier).
- **Écrans** : a) « Quels plans du solide faut-il considérer ? » (les trois faces latérales ; leurres : base
  + deux faces → trois droites par un même sommet, « on n'apprend rien » ; dessus + deux faces ; base, dessus
  et une face → pas d'arête commune) ; b) arêtes prolongées « concourantes / parallèles toutes les trois / ni
  concourantes ni parallèles » (ordre fixe ; arêtes en couleur après a, prolongements et S ou I, J, K après b
  seulement) ; c) verdict, quatre options aux textes FIXES (peut exister / impossible avec la justification
  du théorème / « arêtes toujours parallèles » / « on ne peut pas conclure sur un dessin »), explications selon
  l'instance. Ordres des écrans a et c tirés une fois (`ordre1`, `ordre3`). Aides à deux niveaux (théorème, puis
  posé pour l'instance ; jamais la réponse).
- **Corrigé** (une lettre par écran) : a) trois lignes `(ABED)\cap(BCFE)=(BE)`… ; b) cavalière = projection
  parallèle (§ 1), lignes « sur le dessin » (`\cap`, `\in`, `\notin`, `\parallel`, `\nparallel`), figure annotée
  (`figureHtml`, prolongements pointillés de la couleur de chaque arête) ; c) conclusion par l'absurde
  (impossible) ou « pyramide SABC / prisme coupé par le plan (DEF) ; trois points sont toujours dans un plan »
  (existe), remarque « une face seule ne permet pas de conclure ». Un Piège par étape.
- **Papier** : « On a dessiné en perspective cavalière le solide ABCDEF ci-dessous (base ABC, dessus DEF). » +
  figure SANS prolongement + « Ce solide, dont les faces sont supposées planes, peut-il exister ? Justifie. »
  (consigne du professeur, sans méthode) ; étapes dans le corrigé ; barème 1 + 1 + 2. Figure papier annoncée à
  300 px (`width="300"`, au lieu de 380) : un groupe a), b), c) en imprime DEUX par rangée (seuil 316 px) sur la
  copie, le corrigé et l'aménagée, une par rangée dans la feuille (QR code). **Regroupé** (`REGROUPEMENTS.gen135`,
  `fig`, ligne vide) : « On a dessiné en perspective cavalière chacun des solides ABCDEF ci-dessous (base ABC,
  dessus DEF). Chacun de ces solides, dont les faces sont supposées planes, peut-il exister ? Justifie. » —
  première exception à « solides et espace jamais regroupés » : seule la figure change d'une instance à l'autre.
- **Niveau** : deux étapes qui raisonnent + une lecture (b), méthode 2, piège 0, `sansCharge` → 3 · moyen,
  9 min, constant dans les deux verdicts et les deux variantes. Profil : `forme` = variante, aucun cas
  particulier, pas de `calcul`, aucun groupe à verdict (le nom des variantes ne dit pas la réponse). Pilote
  `trois-plans`, processus 3 ; carte en § 6 après gen101.

Mesures (dossier de travail `4e-ch8-A` : `sim135.mts`, `diag135.mts`, `code135.mts`, `figs.cjs`, `parcours.cjs`,
`docsA.cjs`, `deborde.cjs`, `page.cjs`) : 800 tirages (400 par variante) — disposition recalculée sur le dessin
(intersection des droites projetées) et planéité des faces latérales en 3D : 0 écart (existe ⟺ faces planes ⟺
concourantes / parallèles) ; verdicts 198 / 202 et 208 / 192, libres 205 / 195 ; une seule bonne option par
écran, textes d'options identiques pour tous les tirages (1 ensemble par écran) ; corrigé KaTeX strict, 0 NaN /
notation clavier / « déterminant » / radian ; barème = 4 ; niveau 3 · 9 min pour 100 % des tirages. Temps de
tirage : tronc ≈ 17 ms en moyenne (impossible : ≤ 0,3 s au pire), prisme ≈ 3 ms. `?code=` : 180 / 180 (60
graines × libre + 2 variantes) appli = adaptateur. iPhone 13 et 1 280 px (2 variantes × 3 graines : juste,
faux, mélange) : scrollWidth = largeur, 0 erreur console, réponse et corrigé révélés après un choix faux, choix
vides après « Nouvel exercice ». Documents réels (2 plans : interdite 2 × 2, autorisée deux colonnes 3 × 2 ;
évaluation 2 séries + aménagée + corrigé + grille, feuille + aménagée, Word copie / corrigé / grille) : groupes
à figure formés (4 et 6 cellules), 0 `.katex-error`, 0 débordement à 680 / 820 / 1 280 px. Page du chapitre
(390 px) : carte après gen101, 0 « $ » ni « ** ».

## 5e ch. 6, lot H1 — 5gen76, 5gen77, 5gen36–5gen38 (nouveaux, notés)


Socle d'écrans `AppEcransTrigo` sans modification (choix jugés ✗ / ✓ en une tentative, champs en trois, `approchee` et
`parse_error` refusés SANS tentative, aides à deux niveaux, corrigé après chaque réponse). Corrigés
`generateurs5e/{lireNuage,pointMoyenStat,droiteMayer,moindresCarres,covarianceCorrelation}/corrigeDetaille.ts`, partagés par
l'appli et l'adaptateur ; chaque ligne « Ce qu'on utilise » finit par son renvoi « (cours, § n) » (`avecRenvoiCours`,
`ui5e/ecrituresStat2vLotH1.ts` : 5gen77 § 1 et § 3 pour G₁G₂, 5gen76 § 2 et § 5, 5gen36 § 3, 5gen37 § 4, 5gen38 § 5).
Modules communs du lot : `core5e/stat2vLotH1.ts` (moyennes, σ divisé par n, Cov, a = Cov/V(x), r, Mayer, classes de r du
cours : nulle < 0,35 ≤ faible < 0,60 ≤ moyenne < 0,80 ≤ forte < 0,98 ≤ très forte, parfaite |r| = 1 ; `ordonneesCorrelees` :
r EXACT visé), `core5e/contextesStat2vLotH1.ts` (7 séries réelles : puissance, tension, dilatation, pièces défectueuses,
grue, cinéma, espérance de vie — Banque mondiale, abscisse = année − 2000 —, et 4 petites séries à la main),
`core5e/petitesSeriesLotH1.ts` (petites séries à moyennes entières, a ≤ 2 décimales ; série de classe de r imposée, rejetée
si |r| tombe à moins de 0,025 d'un seuil — 0,005 pour « très forte »), `ui5e/figureNuageLotH1.ts` (nuage SVG : brisure ⫽
quand un axe ne part pas de 0, au moins un demi-pas de marge sous le plus petit point, G / G₁ / G₂ en carré barré, droites
découpées dans le cadre, planche 2 × 2), lecture `moteur5e/lectureStat2vLotH1.ts` (`lireNb` : unité et point final tolérés,
« 3 4 » illisible ; `statutArrondi` : valeur exacte ou au moins d décimales à une demi-unité près, moins de décimales
mais bien arrondi → « trop arrondi » sans tentative ; `lireDroiteAffine` du 4e). Tableau papier : KaTeX `array` à la fin
de `enteteFragments` (passe dans le Word), coupé en deux blocs au-delà de 9 colonnes OU d'une largeur estimée de 62
caractères (9 colonnes + en-tête « Consommation yᵢ (L/100 km) » débordait de 22 px dans l'aménagée à 680 px). Cartes en FIN
des sections du cours réel (après les ateliers du lot G) : 5gen77 § 1 `nuage-point-moyen`, 5gen76 § 2 `ajustement`, 5gen36
§ 3 `mayer`, 5gen37 § 4 `moindres-carres`, 5gen38 § 5 `correlation`. AUCUN bloc de cours ajouté.
- **5gen76 « Lire un nuage de points »** (§ 1–2 et § 5, Connaître, choix fermés seulement) : `forme` (affine / arc / décolle
  / aucune tirées au quart AVANT le nuage, puis le sens), `intensite` (sens puis forte / moyenne / faible, |r| dans
  0,87–0,95, 0,66–0,76, 0,42–0,53), `associer` (quatre classes distinctes parmi −forte, −moyenne, nulle, +moyenne,
  +forte ; un écran par nuage, le nuage de l'écran SEUL en grand — la planche 2 × 2 sous le bandeau replié n'était plus
  lisible —, la planche reste celle du papier ; consigne d'écran « Chaque écran montre un de ces nuages »). r RECALCULÉ
  après arrondi au dixième. Figures sans graduations, marge d'une demi-unité (aucun point sur un axe),
  `figureToujoursVisible`. Message pour CHAQUE mauvaise option ; corrigé : la courbe d'ajustement tracée. Niveaux :
  forme 1 · 4 min, intensité 1 · 4, associer 1 · 6. Regroupement papier « 5gen76 » (forme, intensité).
- **5gen77 « Point moyen et valeurs manquantes »** (§ 1 et § 3, Appliquer) : `pointMoyen` (G en un écran, exacte),
  `uneValeur` (Σ = n · moyenne puis la valeur), `deuxValeurs` (une abscisse et une ordonnée effacées, dans des colonnes
  différentes), `mayerG1G2` (G₁, G₂ donnés : équation de la droite de Mayer, prévision de y, prévision de x au centième ;
  trois vraies questions a) b) c) sur papier). Messages : médiane, milieu des extrêmes, somme des connues, moyenne des
  connues, quotient renversé, signe, b d'un autre point, a et b échangés. Niveaux : pointMoyen 1 · 4, valeurs 2 · 6,
  mayerG1G2 2 · 10 à 3 · 11.
- **5gen36 « Droite de Mayer »** (§ 3, Appliquer) : `pair`, `impair` (groupes de k et k + 1 points, convention du cours),
  `desordre` (tableau à ranger d'abord) ; écrans partage → G₁ et G₂ → pente → équation (pente au millième, b au centième)
  → G sur la droite → prévision. Messages : premières colonnes d'un tableau non rangé, premier et dernier point, abscisse /
  ordonnée échangées, pente renversée, b calculé avec la pente ARRONDIE (erreur × x̄), a et b échangés. Un seul « Piège »
  par exercice. Niveaux : pair / impair 4 · 15, désordre 5 · 15.
- **5gen37 « Droite des moindres carrés »** (§ 4, profils `exacte` à la main / `calculatrice`) : `main` (petite série, G,
  tableau des écarts, a = Σ(xᵢ − x̄)(yᵢ − ȳ)/Σ(xᵢ − x̄)², équation, prévision exacte), `calculatrice` (série réelle :
  a et b de « 2-Var Stats », prévision de y puis de x ; `calculatriceIndispensable: ['calculatrice']` ; prévision de x
  jamais négative). Messages : Σ des produits sans quotient, quotient renversé, carrés des écarts de y, a et b échangés,
  pente de Mayer, x et y confondus dans la prévision. Niveaux : main 2 · 12, calculatrice 3 · 9.
- **5gen38 « Covariance et coefficient de corrélation »** (§ 5, profils idem) : `main` (Cov par les écarts puis par
  la moyenne des produits, σₓ et σᵧ, r, sens, intensité), `calculatrice` (σ par « 2-Var Stats », r, Cov = r σₓ σᵧ, sens,
  intensité) ; champs puis choix fermés dans le même exercice. Messages : somme des produits non divisée, produit des
  moyennes oublié, Sx (n − 1) au lieu de σx, variance au lieu d'écart-type, |r| > 1, signe de r ≠ signe de Cov,
  « parfaite » réservé à |r| = 1, intensité surestimée / sous-estimée (seuil le plus proche). Niveaux : main 3 · 13,
  calculatrice 2 · 9.

Vérifié : collecteur (200 tirages par variante, `scratchpad/h1-5e6/collecteur.mjs`) : 0 fausse égalité dans les
corrigés, 0 bonne réponse refusée, verdicts équilibrés (forme 51 / 54 / 41 / 54, sens 104 / 96) ; parcours réels iPhone 13
(`parcours.cjs`, 6 à 8 exercices par générateur) : largeur 390, 0 erreur console, 0 `katex-error`, saisie illisible
refusée sans tentative, champs vides après « Nouvel exercice » ; plans réels (`plan.cjs`, 4 plans, 42 instances, toutes
les variantes, dont 28 sur séries réelles) : structure B = A sur 6 tirages, aucune instance commune ; documents (évaluation
2 séries + aménagée + corrigé + grille + feuille + aménagée + Word copie / corrigé) : 0 `.katex-error`, 0 débordement à
680 / 820 / 1 280 px ; page pré-rendue du chapitre : les cinq cartes présentes.

## Page de conception — proposition A (décision de l'utilisateur, 21/11/2026)

`EvaluationGeneratorPanel.tsx` (feuille d'exercices, évaluation, examen ; maquettes `Main`,
`AEvaluation`, `ATelephone` + ajouts `CApercu` et `BAssistant`). État et règles inchangés (mêmes
`lignes`, même `construirePlan`) ; seul le rendu change. Sous-modules `components/admin/conception/` :
- **En-tête compact** : niveau / heures / chapitres (sauf page verrouillée), puis Document
  (Évaluation / Examen), titre, date, N°, vol./sem., **Séries** (compteur −/+, plus de
  `type="number"`), calculatrice, école (connecté) ; avertissement calculatrice dessous.
- **Catalogue à gauche** : « Façons de composer » repliables, recherche (sans accents, titre de
  section, nom de générateur, variantes, code genN), filtre par processus (Tout / 1 / 2 / 3 : plus
  d'onglets), sections en **accordéon** fermées (pastilles 1/2/3 des processus présents,
  « n choisis · x pts »). Lignes vides masquées (« Masqué : « Formule » … (aucune question pour ce
  point) ») ; section sans aucune question : liste « Sans question pour l'instant » sous le chapitre.
  Générateur : variantes en **puces** (clic = 1 exercice / 0 ; repère « niv. · ≈ min » DANS la puce,
  calcul paresseux inchangé), puis une rangée par variante choisie et par copie « ~n » : compteur,
  points + cadenas (`ChampPoints`), paramètres à inclure, cas particulier, « + Même variante, autres
  réglages », « Retirer cette copie » ; notes calculatrice (« Aller au réglage ») ; sous-total.
  Questions du processus 1 : compteur, « Voir et choisir » (liste `Choisir`), points.
- **Panneau de droite** (collant ≥ 960 px ; bouton « Générer » collé en bas du panneau quand il
  défile) : chiffres (questions imprimées, ≈ min, plage de niveaux tirée du cache des estimations,
  points), feuille : barre de répartition par processus ; évaluation : jauge durée / 50 min (examen :
  durée saisie si lisible), barre des points par processus (%, ≈ min), « Ajuster au total » (caché
  en examen à total fixé : la note reste) ; examen : jauge par partie. **Liste dans l'ordre
  d'impression** (`conception/ordreImpression.ts`) : éléments factices (graine fixe par générateur)
  numérotés par `questionsDeSerie` (vrai/faux en une question, regroupements a), b), c)), rangés par
  processus ou par parties (`partiesExamen`) ; exercices non regroupés d'une même ligne réunis
  (« Ex. 3–4 ×2 ») ; × remet à zéro les variantes / la ligne concernées. Résumé des options + «
  Modifier » (mise en page, consignes de l'évaluation, réglages complets de l'examen) ; Générer,
  **Aperçu**, Enregistrer (coffre / navigateur, actif dès qu'un tirage existe).
- **Aperçu** (`conception/ApercuDocument.tsx`) : `construirePlan` + `genererDocumentsDepuisPlan`
  (cartouche du panneau), document dans une fenêtre (iframe 820 px réduite à la largeur), puces
  pour passer d'un document à l'autre ; rien dans l'historique ; « Autre tirage », « Garder ce
  tirage » (= documents générés, historique). Indisponible si la génération passe par un lien.
- **Façons de composer** (`conception/composer.ts`, pur) : remplacent la sélection (bouton
  « Annuler » rend la précédente) sans rien tirer. Feuille / évaluation / examen équilibré(e) :
  ≈ 6 exercices (1 Connaître — vrai/faux 3 affirmations, sinon formule —, 4 Appliquer, 1 Transférer,
  la part d'un processus absent va à Appliquer), une notion après l'autre, chapitres en alternance ;
  « Sur quelques notions » : notions cochées, 2 exercices + 1 Connaître chacune ; « Préparer
  l'évaluation » (feuille, évaluation) / « Préparer l'examen » (examen) : durée visée 50 min (examen :
  durée saisie, sinon 50 min par chapitre, 150 au plus) répartie selon les parts
  (`ContexteComposition.repartition`, fractions) avec les durées estimées — examen : répartition
  d'examen du professeur (absente → `REPARTITION_PROCESSUS`, 25 / 50 / 25) ; évaluation / feuille :
  compétences cochées à parts égales ou parts ajustées du document (section suivante). Un processus
  à 0 % n'est JAMAIS choisi ; la part d'un processus sans question possible est cédée — examen
  (`cession` absente ou `'examen'`, `composer.ts::cederParts`) : Connaître ou Transférer → Appliquer
  s'il a des questions et une part > 0 (règle d'avant, résultat identique pour 25 / 50 / 25), sinon aux
  processus présents ayant une part, au prorata ; Appliquer absent → aux présents de la même façon
  (avant : sa part était perdue) ; évaluation / feuille (`cession: 'cochees'`, `cederPartsCochees`) :
  aux seules autres cochées présentes, au prorata (parts égales → à parts égales), jamais à une non
  cochée ; aucune présente → rien n'est composé (« Rien à proposer pour Transférer avec ces
  réglages… ») ; `ResultatComposition.cedees` = cochées sans question, dites dans le message
  (« Transférer : aucun exercice dans ces chapitres — son temps va à Connaître et Appliquer. »).
  **Respect des parts** (correction du 22/11/2026, examen ET évaluation / feuille) : un ajout n'est
  admis que s'il ne dépasse le budget du processus ni de plus de la moitié de sa durée NI de plus de
  `DEPASSEMENT_MAX` = 4 min, la PREMIÈRE question comprise ; si la question tirée pour une notion ne
  tient pas, une autre de la même notion qui tient est prise (aucun tirage de plus) ; si aucune ne
  tient, la plus courte du processus (un processus voulu est toujours présent). Avant, la première
  question était toujours admise et le dépassement allait jusqu'à la moitié de sa durée : gen35
  « classes » (28 min) remplissait un Appliquer de 15 min, 5gen31 (25 min) passait un budget de 40 min
  à 52. Équilibrée et « Sur quelques notions » inchangées. Variantes du
  panneau seulement (groupes « à verdict » = une rangée), calculatrice interdite : variantes et
  générateurs `calculatriceIndispensable` exclus, aucun cas particulier coché, jamais de
  démonstration. Mesuré (23 chapitres × modes × calculatrice, 207 compositions) : 0 défaut, 6
  exercices imprimés pour chaque « équilibrée », durée « Préparer l'évaluation » de 43 à 67 min (médiane 51,
mesurée avec l'ancienne répartition ; 25 / 50 / 25 : de 42 à 59 min, médiane 49).
- **Évaluation et feuille d'exercices : compétences cochées, parts égales** (décision de l'utilisateur,
  22/11/2026 : « hyper flexible » pour ses évaluations — une, deux ou trois compétences, sans
  répartition à respecter). Carte « Préparer l'évaluation » : « Tu choisis les compétences ; le temps
  est partagé entre elles (≈ 50 min). » (aucun pourcentage) ; bouton frère « ⚙ Compétences »
  (`aria-expanded`, nom « Choisir les compétences (Connaître, Appliquer et Transférer, parts égales) »,
  note « Appliquer · Transférer » / « parts ajustées » quand ce n'est plus le défaut). Il ouvre
  `conception/ReglageCompetences.tsx` (`#conc-comp`, mêmes classes `conc-rep-*`) : une rangée par
  compétence avec sa CASE À COCHER (cible 44 px), pastille, nom, « ≈ m min » / « non cochée » /
  « aucun exercice ici », boutons − / + ; trois cochées par défaut ; au moins une (décocher la dernière
  → « Garde au moins une compétence. ») ; parts égales EXACTES pour la composition
  (`partageEgal(cochées)`), affichées en entiers `pourcentsEgaux` (33 / 34 / 33, point restant à
  Appliquer) ; − / + (`ajusterParts`) : seules les autres COCHÉES compensent (même ordre que
  l'examen), une cochée garde au moins 5 %, une non cochée reste à 0 % (boutons désactivés) ; cocher /
  décocher remet les parts égales ; boutons « Préparer avec ces compétences » (« Préparer avec
  Transférer » s'il n'y en a qu'une), « Parts égales », « Fermer » (et Échap, focus rendu) ; une cochée
  sans question composable (`composer.ts::processusComposables`) est signalée (« son temps va à … »).
  Réglage du DOCUMENT : état du panneau (`reglageCompetences`), perdu au rechargement, JAMAIS mémorisé,
  aucun « Enregistrer » ; passer d'Évaluation à Examen ferme le réglage ouvert.
- **Examen : répartition d'examen réglable et mémorisée** (décision de l'utilisateur, 22/11/2026 ;
  mémorisation : `.claude/rules/comptes.md`, « Répartition mémorisée », `0005_repartition.sql` — SEUL
  endroit où elle apparaît). Carte « Préparer l'examen » : « Ta répartition d'examen : 25 % / 50 % /
  25 % de 50 min. » et, dans le même cadre, un bouton frère « ⚙ Modifier » (`aria-expanded`, nom
  « Modifier ta répartition d'examen (25 % / 50 % / 25 %) », note « ta répartition d'examen » /
  « réglée pour cette session »). Il ouvre sous les cartes le panneau
  `conception/ReglageRepartition.tsx` (titre « Ta répartition d'examen ») : barre empilée aux couleurs
  des processus, une rangée par compétence (pastille, nom, « ≈ m min » de la durée visée, boutons − / +
  de 5 en 5, cibles 44 px — aucune saisie, donc ni champ numérique ni valeur bloquée pendant la
  frappe). **Total toujours 100** (`repartitionProcessus.ts::ajusterRepartition`) : Appliquer compense
  quand on règle Connaître ou Transférer (Transférer si Appliquer est à 0) ; régler Appliquer reprend à
  la plus grande des deux autres (Transférer à égalité) ou donne à la plus petite (Connaître à
  égalité) ; bouton désactivé à une borne. Toutes les répartitions par pas de 5 (231) sont
  atteignables. Boutons : « Préparer l'examen avec 30 / 45 / 25 % » (compose aussitôt), « Revenir à
  25 / 50 / 25 », « Enregistrer comme ma répartition d'examen » (professeur connecté ; désactivé quand
  rien n'a changé), « Fermer » (et Échap : focus rendu à « Modifier ») ; état sous les boutons
  (`role=status`) : enregistrée (« sera proposée à chaque examen »), pas encore enregistrée (avec la
  valeur mémorisée), « Mémorisation pas encore activée : colle le fichier 0005_repartition.sql… »,
  sans compte (session seulement).
  Vérifié (`repartition/composer.cjs`, module réel, avant la décision « examen seulement ») : contrôle
  d'origine (207 compositions, 0 défaut), non-régression 1 863 / 1 863 compositions identiques au code
  d'avant à graine égale, 1 242 compositions sous 9 autres répartitions (0/100/0, 100/0/0, 0/0/100,
  50/50/0, 0/50/50, 40/40/20, 10/80/10, 35/30/35, 30/45/25) : 0 question d'un processus à 0 %, rien
  de vide, temps par processus à quelques minutes de sa part (écart médian 0 à 4 min) ; 1 346
  contrôles purs. Playwright : `.claude/rules/comptes.md`.
- **Vérifié — 22/11, compétences / examen** (outils `tests.mjs`, `ui.mjs` du dossier de travail
  `repartition-examen`, module réel via Vite) : 1 161 contrôles purs (`partageEgal` exact pour les
  7 combinaisons, toutes les suites de clics `ajusterParts` — 19 états à deux cochées, 136 à trois :
  total 100, non cochées à 0, cochées ≥ 5 —, cessions) ; 2 277 compositions « Préparer l'évaluation »
  (23 chapitres × feuille / évaluation × calculatrice × 7 combinaisons × 3 graines, parts égales et
  828 ajustées) : 0 question d'une compétence non cochée, 0 composition vide, `cedees` toujours juste,
  parts effectives exactement égales, temps par compétence de −5 à +13 min de la part égale (médiane
  1–2 ; après la correction « respect des parts » : de −6 à +4 min) ; examen : écart cible / obtenu
  par processus (`examen-ecarts.mjs`, 23 chapitres × calculatrice × 10 répartitions — 25/50/25,
  20/60/20, 30/45/25, 10/80/10, 35/30/35, 40/40/20, 0/50/50, 50/50/0, 0/100/0, 100/0/0 — × 3 graines,
  1 380 compositions, 3 144 mesures ; cible = part APRÈS cession) : code d'avant moy. |écart| 2,0 min,
  de −6 à +13,3 min, 95,2 % à 5 min près ; après correction moy. 1,8 min, de −5,5 à +7 min, 99,5 % à
  5 min près, 100 % à 8 min ; les +7 restants = un Transférer de 5 min dont l'exercice le plus court
  dure 12 min (incompressible). 0 processus à 0 % choisi, cession toujours d'abord à Appliquer ;
  compositions identiques au code d'avant quand le choix d'avant tient (848 / 1 380 ; équilibrée et
  notions : toutes) ; cession d'une
  compétence retirée des lignes : 88 / 88 (temps aux autres cochées seulement) ; assistant élève
  (5 chapitres × 2 types) : 420 compositions + 100 plans, 0 compétence non cochée, temps à ±9 min de
  la part égale (médiane 0), blanche 20 / 10-10 / 7-6,5-6,5 pts, une compétence = composition d'avant
  (90 / 90). Playwright (faux client, 1 280 px et iPhone 13) : 174 vérifications (carte sans
  pourcentage, cases, 33 / 34 / 33, décocher, ajuster, dernière gardée, compositions sans compétence
  non cochée, profil inchangé, rechargement → défaut ; examen : répartition du profil, réglage,
  enregistrer, relire ; assistant : aide, phrase des niveaux, récapitulatif « temps partagé à parts
  égales ») ; 0 erreur console, `scrollWidth` = largeur, aucun champ numérique.
- **Téléphone (< 960 px)** : une colonne ; barre fixée en bas « Ma feuille · n exercices ▴ ·
  ≈ m min · niveaux » + « Générer » ; le panneau s'ouvre en feuille du bas (voile, « Fermer ») ;
  cibles ≥ 44 px, champs à 16 px.
- **Vérifié** : non-régression (3 plans — feuille 4e ch. 6, évaluation 5e ch. 4 à 2 séries, examen
  4e ch. 2 + ch. 4 à total fixé — importés dans l'ancien et le nouveau panneau, « Générer » avec
  `Math.random` à graine fixe) : export après import = plan importé ; plans et 13 documents
  identiques ; sélection refaite à la main (puces, compteurs, options) = mêmes lignes, en-tête,
  séries et graines ; professeur connecté (faux client) : école, coffre, rechargement ; 1 280 px et
  iPhone 13 (clair / sombre) : scrollWidth = largeur, 0 erreur console du panneau. Outils :
  dossier de travail `conception-prof/` (`nonreg.cjs`, `uifeuille.cjs`, `facons.cjs`,
  `captures.cjs`, `connecte.cjs`).


## Voir des exemples (20/12/2026)

Décision du professeur (maquettes A « lien par générateur », énoncé SEUL) : avant de choisir une variante, voir un vrai énoncé.
- **Professeur** (`EvaluationGeneratorPanel::renduGenerateur`, feuille, évaluation, examen) : bouton « Voir des exemples » dans
  `.conc-gen-tete` (style « Voir et choisir », `aria-haspopup="dialog"`, `aria-expanded`, 44 px sous 960 px) → `panneauExemples` :
  une carte par entrée de `catalogueVariantesExercice` (même mode, groupes à verdict compris, même ordre que les pastilles), repère
  `RepereNiveauDuree` de la pastille, énoncé, « ↻ Autre exemple », « + Ajouter à la feuille / à l’évaluation / à l’examen » =
  `mettreAJourVariante(…, 1)` (le clic de la pastille) ; variante choisie : carte encadrée + « ✓ Dans l’évaluation ×n » (état,
  `aria-disabled`, garde le focus) ; exclue (calculatrice) : grisée, raison de la pastille, sans « Ajouter », exemple tiré SANS la
  contrainte de calculatrice ; groupe à verdict : « Exemple d’une des variantes du groupe ; le verdict change d’une question à
  l’autre. ». Contrainte de tirage = `contrainteRangee(ligne, cle)` (sortie d'`optionsEstimation`, partagée avec le repère).
- **Élève** (`AssistantEleve`) : « Voir un exemple de chaque type » sous le titre de chaque point de « Exercice par exercice »
  (types venant d'un générateur seulement : ni vrai/faux, ni formule, ni compréhension, ni démonstration) ; « + Ajouter à ma
  feuille » = « Un de plus » (borné à `maxType`). Interro blanche (type par défaut) : composée au TEMPS, sans choix type par type —
  UN lien sous les puces des notions, cartes de tous les types qu'elle peut tirer (intertitre par point), SANS « Ajouter » (choix
  tranché : il n'y a rien à quoi ajouter). Contrainte = `compositionEleve.ts::contrainteExempleEleve` (= `contrainteEleve` du
  moteur : complet, calculatrice cochée ou non) + niveaux cochés (`categories`, comme `retoucher`).
- **Une seule source** (`lib/exempleVariante.ts`, chargé par `import()` avec `components/exemples/PanneauExemples.tsx`, lui-même
  `lazy`) : graine `tirerGraine`, variante réelle (`varianteReelle` : membre `graine % n` d'un groupe, en « autorisée » sans les
  membres toujours exacts), `tirerInstance`, `respecteContrainte`, recherche bornée 150 ms / 4 000 essais (repli : contrainte sans
  niveaux, puis tirage libre), « Autre exemple » évite l'empreinte montrée ; énoncé = `enoncePapier(instance).section` sinon
  `construireEnonce`, rendu par `assemblerEvaluationHtml.ts::enonceSeulHtml` (= `corpsQuestionHtml` + `grillesLisiblesAImpression`,
  sans titre, points, niveau ni QR). Aucun enregistrement (ni plan, ni historique anti-doublon, ni stockage du navigateur).
- **Rendu** (`components/exemples/EnoncePapier.tsx`) : shadow DOM ; UNE feuille de style partagée (`adoptedStyleSheets`) = règles
  `.katex` du site (jamais les polices en base64 des documents : les `@font-face` KaTeX du document valent dans le shadow DOM) +
  `STYLE_COMMUN` (`:root` → `:host`) + reflux (`svg[viewBox] { height: auto }`, `max-width: 100%`, tableau large défilant) ; papier
  blanc même en thème sombre ; polices Source Serif 4 / Archivo posées une fois (lien Google Fonts des documents).
- **Panneau** : `PanneauLateral` (prop `classe` ajoutée : `exv-fond`) + `components/exemples/exemples.css` (mise en page du
  panneau reprise sans `carnet.css`, feuille du bas < 760 px). Paresseux : rien n'est tiré avant l'ouverture ; IntersectionObserver
  (marge 300 px) puis une carte à la fois dans `requestIdleCallback` (« Autre exemple » d'abord) ; « Préparation de l’exemple… ».
- **Vérifié** : même instance → même énoncé que la feuille générée (`exempleDepuisGraine`, 348 variantes de 82 générateurs : 347
  identiques au texte et aux figures près ; la seule différence était gen41 « direction inconnue », qui ne rejouait pas toujours la même
  instance pour une graine dans Chromium — corrigé le 20/12/2026, voir « gen41 : tri au hasard reproductible ») ; tirage ≤ 35 ms ; Playwright
  `scripts/verif-panneau-eval/verif-exemples.mjs` (build de test + faux client ; `SEUL=professeur|eleve`) : 340 vérifications,
  1 280 px et iPhone 13, clair et sombre — feuille, évaluation, variante exclue (gen75), groupe à verdict (gen1), élève feuille et
  interro blanche : dialog modal, une carte par pastille, énoncé dans chaque carte, aucun débordement, 0 `.katex-error`, signes
  KaTeX dessinés (√), ni réponse ni corrigé, « Autre exemple » change l'énoncé, « Ajouter » = pastille / « Un de plus » (sous-total,
  compteur), focus piégé, Échap / × / focus rendu, cibles ≥ 44 px, feuille du bas sur téléphone, `scrollWidth` = largeur, 0 erreur
  console. Ouverture : ≈ 0,9 s la première fois (morceau chargé, build de test), 0,1–0,2 s ensuite. JS et CSS principaux
  identiques au octet près (7 722 478 / 346 280 octets) ; morceaux à la demande `PanneauExemples` 83 Ko (26 Ko gzip),
  `exempleVariante` 38 Ko (11 Ko gzip), CSS 4 Ko.

## Panneau de conception : document en cours, « Tout effacer », total par compétence (09/12/2026)

Demandes du professeur : (1) un bouton de remise à zéro des questions choisies ; (2) « Ajuster au total » PAR COMPÉTENCE (20,
12,5, tout nombre saisi) ; (3) une sauvegarde moins « basique » — trois améliorations choisies : nom / classe / date en haut du
panneau, « Reprendre » / récents, document lié au carnet + versions (PAS d'enregistrement automatique). Partie comptes (0021,
coffre, fiche du carnet) : `.claude/rules/comptes.md`, « Document en cours, rattachement au carnet et versions (0021) ».

- **Bloc « Document »** en tête du panneau (`EvaluationGeneratorPanel`, `.conc-document`, évaluation / examen / feuille) :
  barre d'état (« Nouveau document », « Document ouvert : X · dans Mes documents, modifiée hier », ou « Reprendre : X (modifiée
  hier) » + bouton), « Récents (n) » (les 5 derniers documents du MÊME type : feuilles sur `/exercice`, évaluations ET examens
  sur `/evaluation` ; page d'un chapitre : ceux de ce chapitre ; connecté : le coffre, sinon ce navigateur), « Nouveau
  document » ; puis **Nom du document**, **Classe** (connecté, classes du carnet de l'année choisie — celles sans année
  aussi ; aucune de l'année → toutes ; « Aucune ») et **Date** (le champ Date de l'en-tête y a été déplacé, comme le Titre).
  Le champ Titre de l'en-tête a disparu : son rôle est repris par le Nom (imprimé en titre des copies, repris dans Mes
  documents ET dans le nom des fichiers — `nomBase` ; une remédiation garde le sien).
  **Depuis le 17/12/2026, titre ≠ nom** : le champ s'appelle « Titre (imprimé) » (imprimé seulement) ; le nom de
  l'enregistrement et des fichiers est le champ « Nom du fichier » (+ « N° du document »), proposé au format « numéro –
  classe – titre » du professeur — voir `.claude/rules/comptes.md`, « Nom des documents, tri et filtre par classe ».
- **Nom proposé d'office** (`lib/documentConception.ts::titreParDefaut`) : « Évaluation 4Gb — Fonction du second degré »,
  « Contrôle 5e A — Suites » (nom de l'évaluation annoncée, depuis la fiche du carnet), « Examen 4Gb — Session de juin 2027 ».
  **Sans classe : EXACTEMENT le titre d'avant** (« Évaluation — <chapitre> », « … — 2 chapitres », « Examen — <session> ») →
  documents identiques. Tant que le professeur ne l'a pas changé (`titreModifie`), il suit la classe et les chapitres ; changé :
  « Proposé : « … » · Reprendre ce nom » ; vidé puis quitté : le nom proposé revient. `titreEffectif` alimente l'en-tête
  (`preparerGeneration`), l'aperçu et les fichiers.
- **« Enregistrer » sans fenêtre de saisie** (plus de `window.prompt`) : le nom est celui du bloc. Document ouvert (coffre ou
  navigateur) → MIS À JOUR (« Enregistrer les modifications (nouvelle version) ») ; sinon nouveau document ; bouton discret
  « Enregistrer comme nouveau document » quand un document est ouvert. Connecté : version gardée à chaque enregistrement (0021)
  et copie figée des questions (0019) comme avant ; message « « X » mis à jour dans vos documents (version 3). Questions
  comprises… » (sans 0021 : la phrase de migration en plus). Sans compte (`/admin` historique) : « Enregistrer dans ce
  navigateur » garde sa place — nom et date oui, classe et carnet non ; `evaluationLocal.ts::enregistrerPlan(nom, plan, id?)`
  REMPLACE l'enregistrement ouvert (remis en tête), pas de versions. Documents ouverts par « Reprendre », « Récents »,
  `?plan=`, « Recharger (mêmes exercices) » ; un import JSON ouvre un NOUVEAU document (nom = titre du plan).
- **`PlanDocument.rattachement`** (facultatif) : classe (id + nom), évaluation annoncée (`evenementId`), rôle « rattrapage » +
  document d'origine. Posé SEULEMENT à l'enregistrement (`rattachementCourant`), jamais lu par le pipeline (documents identiques
  avec ou sans) ; un plan sans la clé se relit à l'identique ; un document rouvert garde son rôle de rattrapage.
- **« Tout effacer »** (en-tête « Mon évaluation / Mon examen / Ma feuille », grisé sans question) : confirmation DANS le
  panneau (`ConfirmationRemise`, `role="alertdialog"`, focus sur « Garder », Échap = garder), puis bandeau « Sélection effacée :
  la mise en page, l'école et le nom du document sont gardés. » + **« Annuler »** qui rend la sélection (comme les « Façons de
  composer »). Remet `lignesInitiales(chapitres)` ; ne touche ni aux options de mise en page, ni aux consignes, ni à l'école /
  cartouche, ni au nom / classe / date, ni aux documents générés. **« Nouveau document »** : même confirmation, remet aussi le
  nom (proposé), la classe, l'évaluation du carnet, la date (aujourd'hui), oublie le document ouvert et les documents générés ;
  « Annuler » rend tout.
- **Total par compétence** (panneau « Mon évaluation » / « Mon examen », sous « Ajuster au total », `fieldset` « Total par
  compétence ») : une rangée par compétence (pastille, nom, points actuels — ceux de la barre par processus, série A), champ texte
  libre (`lireTotal`, `normaliserSigneMoins`, jamais de champ numérique ; « 20 », « 12,5 ») et « Ajuster ». Logique PURE
  `lib/ajusterPoints.ts::ajusterUnites(unités, cible, processus?)` (aussi utilisée par le total général, même message
  `messageAjustement`) : seules les unités NON verrouillées de la compétence sont mises à l'échelle (`mettreAEchelleParGroupes` :
  proportionnelles, demi-points, 0,5 pt au moins par question, somme exacte, rangées verrouillées comptées telles quelles) ; les
  autres compétences ne bougent pas, le total général suit ; unités ajustées en `modePoints: 'ajuste'` (comme le total).
  **Ce qui l'emporte** : le DERNIER réglage — le total général met à l'échelle toutes les compétences du même facteur et GARDE
  leurs proportions (à l'arrondi près ; dit dans le message « Les proportions entre compétences sont gardées » et sous les
  rangées). Refus avec message : compétence sans question (« Aucune question Transférer dans la sélection : ajoutez-en avant
  d'ajuster son total. »), toutes verrouillées, total trop petit (minimum calculé), somme exacte impossible (« essayez 13 ou
  12 »), saisie illisible (message de `lireTotal`, rien n'est écrasé). **Séries** : les unités sont celles de la SÉRIE A
  (`unitesDePoints` → `vueSerieA`) — « Différent pour chaque série » : les autres séries reprennent ses points (vérifié : 3
  séries, Appliquer 12,5 dans chacune). **Examen** : total libre → comme l'évaluation ; total fixé par partie → masqué comme le
  total général (les parties sont mises à l'échelle à l'impression). **Documents** : la copie d'évaluation et sa grille
  impriment déjà le total par compétence (tableau « Points » par processus, résumé de la grille) ; examen « par processus » :
  les parties sont les compétences ; examen « par chapitre » : la grille HTML ajoute une ligne « Connaître 5 · Appliquer 10 ·
  Transférer 5 » sous le résumé des parties (`grilleExamenHtml`, seulement avec ≥ 2 compétences ; copie, corrigé, Word
  inchangés).
- **Depuis la fiche du carnet** (« Préparer le document », paramètres `evenement`, `date`, `comp`, `nom` ajoutés au lien
  `?matiere=` + `classe` / `cid` — `documentConception.ts::parametresPreparation` / `lirePreparation`, lecture tolérante) : classe,
  date, chapitres, points, exercices, compétences cochées (`reglageCompetences`), nom proposé « Interro 5e A — Suites », ligne
  « Pour l'évaluation annoncée dans Mes classes (« Interro », 5e A) : une fois enregistré, ce document apparaît dans sa fiche. ·
  Ne pas le rattacher ». Le lien `?matiere=` d'avant (sans ces paramètres) garde son comportement ; `cid` seul choisit déjà la
  classe.
- **Vérifié** : tests purs `node scripts/verif-panneau-eval/lancer.mjs` (73 : totaux par compétence 20 / 12,5 sur chaque
  compétence, verrou compté tel quel, compétence sans question, toutes verrouillées, trop petit, inexacte, total général =
  proportions, ordre des réglages, 4 000 tirages au hasard exacts ; 3 séries « différent » → 12,5 dans chacune via `construirePlan`
  ; rattrapage même structure / autre tirage ; nom proposé avec / sans classe ; dates relatives ; récents ; paramètres du carnet
  aller-retour ; rattachement tolérant et jamais partagé ; enregistrement du navigateur remplacé ; ancien plan relu) ; Playwright
  `scripts/verif-panneau-eval/verif-panneau.mjs` (voir `comptes.md`).

## Coupures autour des formules (papier, 25/11/2026)

- **Ponctuation collée** (`genererFeuilleExercicesHtml.ts::fragmentsVersHtml` → `collerAFormule`) : Chromium coupait
  entre une formule KaTeX (morceaux `.katex-base` en inline-block) et la ponctuation qui la suit (« , . ; : ! ? … ) ] » »)
  ou entre « ( », « [ », « « » et la formule — ni le `nowrap` sur un parent, ni U+2060 n'y font rien. La formule est
  scindée entre ses `.katex-base` en deux ou trois `.katex` côte à côte (MathML dans le premier seulement) : le PREMIER
  morceau est collé à l'ouvrant, le DERNIER à la ponctuation, dans un `<span style="white-space:nowrap">` ; les coupures
  À L'INTÉRIEUR d'une longue formule restent permises (tout en `nowrap` déborderait). Pas en mode bloc (formule
  affichée), pas pour une formule à `\\` ou `\tag`. Mesuré (KaTeX 0.18, 30 à 300 px) : virgule seule 8 largeurs → 0,
  ouvrant seul 87 → 0, largeur sur une ligne identique. Vaut pour tout ce qui passe par `fragmentsVersHtml` (énoncés,
  corrigés, brèves, barèmes, feuilles, évaluations, examen, aménagée). Les documents changent donc (seulement des
  coupures en mieux) : la comparaison « octet pour octet » des lots précédents ne vaut plus pour les formules suivies
  d'une ponctuation.
- **Formulaire en annexe** (`annexesPapier.ts::formulesVersHtml`) : une formule du formulaire qui en réunit plusieurs
  par `\qquad` est rendue partie par partie (un blanc de 1,6 em entre elles), une partie courte (≤ 32 signes de
  source) en `nowrap` : « σx = √V(x) » ne se coupe plus après « = » dans la colonne étroite. 26 formules à `\qquad`
  dans les formulaires, toutes à accolades équilibrées une fois découpées (contrôlé).

## 5e (6h) — convention de dossier des générateurs 56genN (chantier D, 26/11/2026)

À suivre par TOUS les chantiers de générateurs de la 5e (6h) (copies 56gen1–13, nouveaux 56gen14–28…) :

- **Appli** : `src/entrainement/5e-6h/App56genN.tsx` (export `App56genN`), entrée `'56genN'` de
  `entrainement/registry.ts` avec `CH_56_NOMBRES_REELS_SUITES` (chantier `'5e-6h'`).
- **Code propre au générateur** : `src/entrainement/5e-6h/generateurs56/<nom>/` — générateur (`index.ts` +
  modules), `exportEvaluation.ts` (adaptateur papier), `corrigeDetaille.ts`, profil (`profilEvaluation.ts`), et au
  besoin les sous-dossiers `core/` (types), `moteur/` (session, vérification), `ui/` (textes, aides, format),
  `composants/` (écrans React), `export/` (SVG papier). Profils communs à plusieurs copies :
  `generateurs56/profilsEvaluationSuites56.ts`.
- **Infrastructure partagée IMPORTÉE, jamais dupliquée** : `entrainement/components`, `entrainement/export`,
  `5e-4h/components5e` génériques (`SelecteurVarianteDev`, `RecapitulatifPanel`, `EnTeteExercice`, `BoutonAide`,
  `PiedEcranFonctions`, `EcranSaisieLimites`…), `5e-4h/moteur*`, `5e-4h/ui*` génériques (`formatExpressionLatex`,
  `corrigeSuites1/2`…), `4e/…`. Une COPIE d'un générateur 5e (4h) copie exactement les fichiers que seul ce générateur
  utilise (appli + adaptateur) ; ce que plusieurs générateurs de la 4h partagent reste importé (outil :
  `copier.mjs` du dossier de travail `56-D`, qui réécrit les imports relatifs). Chaque fichier copié porte en tête
  « Copie 5e (6h) de `…` ».
- **Registres** : `lib/evaluationAdapterRegistry.ts::EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier(...)`),
  `lib/evaluationPayload.ts` (union `IdGenerateurPilote`, `GENERATEURS_EVALUATION_PILOTE` avec `chapitreSlug:
  'nombres-reels-suites'` et l'id de l'étape, `processus`), `export/regroupementsPapier.ts` si l'énoncé se regroupe.
- **Calculatrice** des élèves : Casio Graph Math+ (menus Récurrence, Table, Équation) — `calcul: 'exacte'` seulement
  si elle donne la réponse directement ; le menu Récurrence donne directement un terme d'une suite définie par
  récurrence ou par formule explicite (voir « Profils revus pour la Casio Graph Math+ » ci-dessous).
- **Variantes ajoutées à une copie** (socle commun `src/entrainement/5e-6h/commun56/`) : une nouvelle variante va
  EN FIN de catalogue ; l'adaptateur d'origine reste tel quel (`genererInstance` = tirage d'origine : mêmes indices,
  mêmes `?code=`) ; l'appli tire la nouvelle variante une fois sur n par une fonction `genererExercice56genNLibre`.
  Deux voies : (1) la variante se coule dans les écrans de la copie (56gen11 « Malthus » = famille
  `villesCroissance` avec un contexte et un drapeau `malthus`) ; (2) sinon, elle est écrite sur le socle d'écrans
  partagé (`DefinitionEcrans`, `AppEcransTrigo`) et l'appli devient « mixte » : `commun56/AppMixte56.tsx` tient
  l'exercice courant, rend l'appli copiée (renommée `App56genNAncienne`, pilotée par `premier` / `controle`) ou le
  socle d'écrans (crochets FACULTATIFS ajoutés à `ConfigAppEcrans` : `premierExercice`, `auNouvelExercice`,
  `auChoixVariante` — absents, rien ne change pour les autres générateurs) ; papier :
  `commun56/adaptateurEcrans56.ts` (adaptateur tiré de la `DefinitionEcrans` : énoncé = données + UNE consigne,
  écrans = « Étape n » du corrigé, barème par écran, critères) et `commun56/adaptateurMixte.ts` (aiguillage par
  instance, catalogue concaténé, `calculatriceIndispensable` fusionné), exporté par
  `generateurs56/<nom>/exportEvaluation56.ts`. Lecture des saisies : `commun56/lecture56.ts` (virgule, milliers,
  « − », fractions, √, préfixe « q = », unité finale ; `null` = illisible, refusé sans tentative), rationnels exacts
  `commun56/fraction56.ts`.

## 5e (6h), chantier D — copies enrichies 56gen1–56gen13 (26/11/2026)

- **Copies** (189 fichiers, `copier.mjs`) : 56gen1 ← 5gen14, 56gen2 ← 5gen15, 56gen3 ← 5gen44, 56gen4 ← 5gen45,
  56gen5 ← 5gen46, 56gen6 ← 5gen16, 56gen7 ← 5gen48, 56gen8 ← 5gen17, 56gen9 ← 5gen47, 56gen10 ← 5gen49,
  56gen11 ← 5gen18, 56gen12 ← 5gen19, 56gen13 ← 5gen41. Seuls changements visibles : en-tête « 5e (6h) —
  Entraînement », sous-titre « Nombres réels et suites » (plus de « Chapitre 3 »). Regroupements : 56gen5 et 56gen6
  reprennent ceux de 5gen46 et 5gen16. Mesuré (`identite.cjs`) : 60 graines × (tirage libre + chaque variante
  d'origine), 3 720 tirages, instance ET sorties papier (énoncé papier, corrigé, brève, barème, profil, critères,
  regroupement) identiques à la 4h. Seule nuance : 56gen8 a désormais un `profilInstance` (celui des fractales),
  qui rend `{ casParticulier: null }` pour les scénarios d'origine — équivalent à l'absence de profil.
- **Profils revus pour la Casio Graph Math+** : aucun `calcul: 'exacte'` changé. Les `exacte` des copies (5gen15
  termes calculables à la main, 5gen19 termes et L au centième, 5gen47 et 5gen49 « mode exact », 5gen48
  « périodique ») sont tous dans des variantes MÊLÉES (`exacte` / `calculatrice` tirés dans la même variante) :
  `exacte` y veut dire « faisable sans calculatrice » pour le mode « interdite », comme décidé le 24/11 pour les
  générateurs mêlés ; la Casio (menu Récurrence, S⇔D pour 0,3777… → 17/45) ne donne pas davantage la réponse que
  la TI-30XB à la question posée (retrouver q, poser la récurrence, trouver L). Nouvelles variantes : aucune
  `exacte` ; `calculatrice` + `calculatriceIndispensable` pour « données arrondies », « triangle rectangle »
  (côté moyen arrondi) et « point fixe et erreur d'arrondi ».
- **Variantes ajoutées** (en fin de catalogue, taux de tirage de l'appli entre parenthèses) :
  56gen2 `inserer` (1/5 ; q^(k+1) = b/a, une ou deux raisons à parts égales selon la parité de k + 1 ; écrans :
  q^(k+1), raison(s), termes) ; 56gen3 `arrondies` (1/5 ; cinq mesures arrondies d'un phénomène géométrique — bactéries
  et rayons X ≈ 1,41, désintégration ≈ 0,78… — ou arithmétique, verdict à parts égales ; écarts, quotients au
  centième, nature (choix), raison approchée et estimation de u₈ acceptées dans la plage des valeurs observées ;
  étendue relative de la bonne grandeur ≤ le tiers de l'autre) ; 56gen5 `quatre-somme`, `quatre-produit`, `triangle`
  (1/3 ; système à choisir parmi quatre, inconnues, termes ; produit : u₁ et −u₁, deux suites ; triangle :
  q⁴ = q² + 1, q² = Φ exact, côté exact, côté moyen au centième) ; 56gen8 `koch`, `sierpinski` (1/4 ; figure des
  étapes 0 à 2, étape demandée ≥ 3 ; nombre de côtés / triangles, périmètre, aire, limites ; aire du flocon → 8A₀/5
  par la somme infinie) ; 56gen11 `malthus` (1/4) ; 56gen12 `instable` (1/4 ; u₁ = L point fixe, la calculatrice
  part d'un arrondi ; u₂ exact, eₙ₊₁ = a·eₙ, eₙ à 1 % près, comportement ; |a| > 1 ou < 1 à parts égales).
  Choix fermés jugés ✗ / ✓ (`bonneOption`), message ciblé sous la réponse révélée (`piegeChoixRevele`), aides à
  deux niveaux (propriété du cours, puis posée pour l'instance), valeur décimale approchée refusée SANS tentative
  quand la forme exacte est demandée (`approchee`), corrigé « comme au tableau » consultable après chaque réponse.
  Aucun verdict dans `forme` ; niveau et durée constants par verdict (inserer 4 · 8, arrondies 4 · 11, fractales
  4 · 10, instable 5 · 11 ; quatre-somme 3 · 8, quatre-produit 4 · 8, triangle 5 · 11).
- **Quiz 56gen13** : 16 thèmes dans l'ordre des étapes — réels (`irrationnels`, `ecrituresDecimales`,
  `quantificateursAxiomes`, `valeurAbsolue`, `densiteApproximation` : 16 affirmations chacun), suites (les sept
  thèmes de 5gen41, 20 chacun, barres « / » remplacées par `\dfrac`), finance (`interetsSimplesComposes` 16,
  `tauxEquivalents`, `annuites`, `creditTaeg` 14) ; autant de vraies que de fausses, vérification rapide seulement
  (valeurs recalculées : `verif` du dossier `56-D`) ; `nombreExercices` = taille réelle du thème (`nombreQuestions`).
  Banque unique `quizNombresReelsSuites/banqueChapitre.ts` (appli ET `lib/banquesVraiFaux.ts`, chapitre
  `nombres-reels-suites`), thèmes reliés aux étapes dans `QUIZ_THEMES_EVALUATION_PILOTE` ; carte
  `recap.entrainement` du chapitre.
- **Mesuré** : collecteur (`collecteur.cjs`) 400 tirages par famille nouvelle : bonnes réponses jugées justes à chaque
  écran, réponse modifiée jugée fausse, illisible → `parse_error`, KaTeX strict de tous les textes (écran, aides,
  corrigé, papier, barème), aucune notation clavier / NaN / majuscule d'insistance, contrôles mathématiques
  indépendants, verdicts ≈ 50 / 50 : 0 anomalie ; Malthus 400 tirages, bascule recalculée par balayage, 0 écart.
  Playwright (`parcours.cjs`, iPhone 13 clair et 1 280 px sombre, 11 parcours chacun, `?code=` par variante) :
  0 erreur console, scrollWidth = largeur, aucun « $ », « [[ » ni `.katex-error` ; quiz (`quiz.cjs`) : sessions de
  14 et 20 affirmations sans répétition, bon dénominateur. Documents réels (`docs.cjs`, 4 plans : nouvelles
  variantes + vrai/faux réels et finance, anciennes variantes ; calculatrice interdite / autorisée ; évaluation
  2 séries + aménagée + corrigé + grille + Word, feuille + aménagée) : 40 HTML, 0 débordement à 680 / 820 / 1 280 px,
  0 `.katex-error`.
  récurrence ou par formule explicite (voir « 56gen : profils » ci-dessous).

## 5e (6h) — nouveaux générateurs 56gen20–56gen22 (chantier E2, 26/11/2026, notés)

Socle d'écrans du 5e (`AppEcransTrigo`, sans modification : champs à trois tentatives, choix fermé jugé ✗ / ✓ en une
tentative, `parse_error` / `approchee` / `aReprendre` SANS tentative, aides à deux niveaux, corrigé de l'étape après
chaque réponse, `?code=` par `genererAvecCode`). Applis `5e-6h/App56gen20–22.tsx` (en-tête « 5e (6h) — Entraînement » /
« Nombres réels et suites », jamais de numéro de chapitre). Code propre : `generateurs56/{heron,sommeSigma,rangEpsilon}/`
(`index.ts` types + générateur, `ui/format….ts` textes, `ui/definition….ts` contrat `DefinitionEcrans`,
`moteur/verification….ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` avec le profil). Communs aux trois :
`generateurs56/nombres56.ts` (10⁻ᵏ KaTeX / Unicode, `egalOuEnvironL`, `scientifiqueL`, `tronqueL` « 3{,}272727\ldots »,
par défaut / par excès, `affineVarL`, `fractionL`, `avecNotationE` : « 9,2e-5 » lu comme 9,2·10⁻⁵) et
`generateurs56/expression56.ts` (expression en i, j ou n par `evaluerExpressionGenerale` du 5e, comparée en plusieurs
valeurs : toute forme équivalente acceptée ; erreur de syntaxe ou autre lettre = `parse_error`). Renvois « (cours, § n) » =
numéros d'étape du chapitre (5, 7, 8, 9). Registres : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`),
`evaluationPayload.ts` (union, pilote : `approcher-densite`, `suites-arithmetiques`, `limite-suite`, processus 2),
`REGROUPEMENTS["56gen21"]` et `["56gen22"]`.
- **56gen20 « Héron et encadrements successifs »** (étape 5). Variantes `rectangle` (p × q entiers, 2 ≤ p, q ≥ p + 3, A non
  carré), `unite` (rectangle A × 1, 5 ≤ A ≤ 40), `puissances`. Héron (notations du cours : rectangle n de longueur aₙ, largeur
  A/aₙ, a₁ = q) : écrans deuxième rectangle (a₂ exact, largeur au dix-millième ±1,1·10⁻⁴), encadrement par le troisième
  (minorant par défaut, majorant par excès ; arrondi ordinaire accepté), premier rectangle dont l'écart aₙ − A/aₙ est < 10⁻ᵏ
  (k ∈ {3 ; 4 ; 5 ; 6}, menu Récurrence ; réponse entre le 4ᵉ et le 9ᵉ rectangle, écart trouvé ≤ ε/2 et précédent ≥ 2ε),
  valeur approchée (|x − √A| ≤ 10⁻ᵏ, lecture). Puissances : c = entier le plus proche de √P (P sans facteur carré, 2 à 23),
  base √P − c ou c − √P dans ]0 ; 1/2[ ; écrans base² = u₁ − v₁√P, base⁴ = u₂ − v₂√P (u, v entiers), fraction irréductible
  u₂/v₂ (décimal refusé sans tentative, fraction non simplifiée « à reprendre »), écart fraction − √P à deux chiffres
  significatifs — toujours POSITIF (base⁴/v₂ : valeur par excès), d'où aucun écran « par défaut / par excès » (verdict
  constant). Deux écrans au carré suffisent (2 − √3)⁴ = 97 − 56√3 donne 97/56 comme le manuel (1552/896 réduit). Papier :
  deux vraies questions (encadrements des rectangles 2 et 3 ; rang et valeur — puissances : fraction ; écart). Profil
  `calcul: 'calculatrice'` partout, `calculatriceIndispensable: true`. Niveaux : Héron 3 · 10 min, puissances 3 · 11 (méthode 0,
  piège 0, nombres 1 ; Héron d = lecture).
- **56gen21 « Calculer avec le symbole Σ »** (étape 7 ; Σ géométrique de l'étape 8). Variantes `ecrire` (somme en extension
  u₁ + u₂ + u₃ + ⋯ + uₙ, arithmétique ou géométrique : terme général en i, borne n, valeur), `developper` (i² + b, i(i + b),
  2ⁱ − i, (−1)ⁱ·i ; i de k ∈ {0…3} : nombre de termes, premier et dernier, valeur), `uneSuite` (nature arithmétique /
  géométrique tirée à PARTS ÉGALES avant les nombres = choix fermé « ni l'une ni l'autre » en leurre ; puis éléments et
  valeur), `mixte` (Σ(c·qⁱ + a·i + b) comme l'exercice 23 d : partie géométrique, partie arithmétique, total), `litteral`
  (Σ_{i=1}^{n} (a·i + b) ou c·qⁱ en fonction de n, comparée en n = 1…8), `changementIndice` (j = i − k + 1 : borne, g(j),
  valeur). Valeurs entières calculables à la main (termes ≤ 3 000, partie géométrique ≤ 5 000). Papier : la somme + une
  consigne (« Calcule cette somme. », « Développe… », « … en fonction de n », « Écris… avec Σ… ») ; regroupés : calculer
  (uneSuite + mixte), développer, en fonction de n. **Profil `calcul`** : la touche Σ de la Casio Graph Math+ donne
  directement la valeur d'une somme numérique → `exacte` pour `developper`, `uneSuite`, `mixte` ; rien pour `ecrire`,
  `changementIndice`, `litteral` (démarche évaluée). `forme` = variante (+ arithmétique / géométrique quand l'énoncé le
  montre), jamais la nature de `uneSuite`. Niveaux : ecrire 2 · 8, developper 2–3 · 8 (piège 1 si k ≠ 1), uneSuite 3–4 · 8
  (méthode 1, piège si k ≠ 1 — indépendant du verdict), mixte 3 · 8, litteral 2 · 6, changementIndice 2 · 8.
- **56gen22 « Rang à partir duquel |uₙ − ℓ| < ε »** (étape 9). Définition du cours : n > m ⇒ |uₙ − ℓ| < ε ; on demande le PLUS
  PETIT m (= premier rang qui convient moins 1, comme l'exemple résolu du cours « m = 999 », « m = 27 »). Variantes
  `rationnelle` (uₙ = (an + b)/(cn + d), c, d > 0 ; signe de bc − ad tiré à parts égales AVANT les nombres ; écrans limite
  exacte — décimal approché refusé sans tentative —, |uₙ − ℓ| = K/(c(cn + d)) sans valeur absolue, borne B de « n > B »
  (exacte ou au centième ; calcul en entiers, ε = μ·10⁻ᵏ, μ ∈ {1 ; 2 ; 5}), m = ⌊B⌋ ; B entier : au rang B l'écart vaut
  exactement ε), `geometrique` (ℓ + k/qⁿ, ℓ + k·rⁿ avec r décimal, ℓ + k/(−q)ⁿ ; premier rang N par la table, N ≤ 60, aucun
  écart à moins de 4 % de ε ; m = N − 1), `fibonacci` (vₙ = Fₙ₊₁/Fₙ : v_{n₀} en fraction, Φ exact ou ±6·10⁻⁴, premier rang
  par le menu Récurrence — |vₙ − Φ| = 1/(Fₙ Φⁿ) décroissant, marge 15 % —, m = N − 1). Messages ciblés : signe gardé dans
  la valeur absolue, premier rang donné pour m, borne prise pour le premier rang, inverses sans changer le sens… Papier :
  « Détermine la limite ℓ de cette suite, puis le plus petit rang m… » (regroupé : ligne « uₙ = … ; ε = … ») ; Fibonacci :
  deux vraies questions. Profil : `calculatrice` + `calculatriceIndispensable` pour `geometrique` et `fibonacci`, rien pour
  `rationnelle` ; `forme` = variante (+ forme géométrique). Niveaux : rationnelle 3 · 9, géométrique 4 · 10, Fibonacci 4 · 10
  (méthode 1 — l'énoncé ne dit ni inéquation ni table —, d = lecture).

Mesures (dossier de travail `56-E2` : `banc20/21/22.mts` + `collecteur.mts`, `reg.mts`, `parcours.cjs`, `docs.cjs`,
`deborde.cjs`) : 300 tirages par variante (3 600) — réponses canoniques saisies comme un élève (« − », virgule, « 3·2^(i−1) »,
« (1+√5)/2 », « 9,2e-5 ») toutes acceptées, réponses fausses refusées, réponses recalculées indépendamment (écart de Héron
par itération, base⁴ = u₂ − v₂√P, Sₙ par sommation, m par balayage et en entiers exacts, écart décroissant), KaTeX strict
de toutes les consignes, aides, réponses, corrigés, barèmes et énoncés papier, 0 notation clavier / NaN / point décimal,
barème = 4, niveau jamais provisoire ; verdicts (5 000 tirages) : nature arithmétique 50,7 %, suite au-dessus de ℓ 49,7 % ; `?code=` 900 / 900 (60 graines ×
(libre + variantes)) appli = adaptateur ; regroupement 30 / 30 par variante visée, 0 ailleurs. Parcours réels (iPhone 13
clair et 1 280 px sombre, 6 à 9 exercices par générateur, juste / faux / épuisé / aides / illisible) : scrollWidth = largeur,
0 erreur console, 0 `.katex-error`, 0 « $ » visible, saisie illisible refusée sans tentative, champs vides au nouvel
exercice. Documents réels (évaluation 2 séries + aménagée + corrigé + grille, feuille + aménagée, Word copie / corrigé /
grille) : 0 `.katex-error`, 0 débordement à 680 (impression) / 820 / 1 280 px.

## 5e (6h), « Les nombres réels » — 56gen14–56gen19 (nouveaux, notés, chantier E1, 26/11/2026)

Convention de dossier du chantier D (`5e-6h/App56genN.tsx`, code propre au générateur dans
`5e-6h/generateurs56/<nom>/{core,moteur,ui}/`, `corrigeDetaille.ts`, `exportEvaluation.ts`). Socle d'écrans du 5e
(`AppEcransTrigo` + `DefinitionEcrans`, SANS modification) : choix fermés jugés ✗ / ✓ et figés (`bonneOption`),
`piegeChoixRevele`, `aidesChoixDeuxNiveaux`, champs à trois tentatives, saisie illisible et forme à reprendre
(`aReprendre`) ou valeur approchée (`approchee`) refusées SANS tentative, corrigé « comme au tableau » après chaque
réponse, `?code=` par `genererAvecCode` avec les fonctions de l'adaptateur. En-tête « 5e (6h) — Entraînement » /
« Nombres réels et suites » (jamais de numéro de chapitre). Renvois du corrigé « (cours, étape n) » (les sections du
chapitre sont des étapes). Modules communs `generateurs56/communReels/` : `outilsReels.ts` (tirages, facteurs premiers
`decomposer` / `decompositionL` / `decompositionTexte`, LECTURE d'une décomposition `lireDecomposition` — « 2³ · 3² »,
« 2^3*3^2 », « 2 · 2 · 2 · 3 · 3 », préfixe « 72 = » —, racines simplifiées, rationnels), `corrigeReels.ts`
(`lignesDecomposition` : une division par ligne, arrêt dès que le reste est premier, puis regroupement),
`ensemblesExacts.ts` (ensembles à bornes EXACTES — rationnels, ±c√r — écrits en KaTeX : ∅, ℝ, ℝ∖{a}, {a ; b},
réunions ; conversion vers `5e-4h/moteur5e/ensemblesReels.ts`, qui lit la saisie et compare ; `nombreExactL` pour
l'aperçu). Exposants tapés par boutons « ² … ⁹ » (jamais de « ^ » visible), placeholders sans notation clavier.

- **56gen14 « Rationnel ou irrationnel ? »** (étape 1, Connaître) : quatre nombres, un choix fermé par nombre (ℕ, ℤ,
  ℚ, ℝ∖ℚ, ordre fixe). L'ensemble de CHAQUE nombre est tiré au quart AVANT le nombre, indépendamment (pas de
  déduction par élimination) ; gabarits par famille et par ensemble (`core/nombres.ts`) : racines
  (√(9/4), √8·√2, √50/√2, ∛(−27), √0,49, √n, ∛n, √(2/9)…), écritures (fraction égale à un entier, (−2)⁴, 3,7·10²,
  k,(9) = k + 1, 0,(12), 3·10⁻⁶, −12,03, 22/7, 2⁻³, 0,101001000…, 0,123456789101112…, 1,1223334444…), expressions
  ((√a)², (√a − √b)(√a + √b), (1 + √a)² − 2√a, √12 − √3…) et constantes (valeurs remarquables, sin²α + cos²α, π,
  π/2, Φ, Φ² − Φ, Φ(Φ − 1)…). Variantes : les quatre familles + `melange` (tirage libre). Au moins une écriture
  « déguisée » par exercice (sinon retiré : 1 / 256) → piège CONSTANT 1. Papier : consigne + quatre VRAIES questions
  a)–d) (non regroupé). Profil `forme` = variante, `calcul: 'exacte'` (la Graph Math+ affiche la forme simplifiée).
  Niveau 3 · 10 min partout.
- **56gen15 « Démontrer qu'un nombre est irrationnel »** (étape 1, Appliquer) : ᵏ√N en cinq écrans (hypothèse
  ᵏ√N = m/n — choix —, mᵏ = ?·nᵏ — champ —, décomposition de N — champ, juste en valeur mais facteur non premier = à
  reprendre —, exposants — choix —, conclusion — choix). Verdict irrationnel / naturel à 50/50 AVANT N, N dans la même
  plage pour les deux verdicts (carree 12–200, grande 200–1 000, cubique 16–1 000), jamais premier ; textes d'options
  FIXES, mêmes écrans dans les deux verdicts. Papier : « Le nombre √N est-il rationnel ou irrationnel ? Démontre ta
  réponse. » ; regroupé (« Chacun des nombres suivants… »). Pas de `calcul` (on démontre). Niveau 3 · 12 min
  (méthode 1, `sansCharge`) dans les deux verdicts.
- **56gen16 « Écriture décimale et fraction »** (étape 2, Appliquer) : `diviser` (fraction périodique, période ≤ 6
  chiffres ; écriture tapée « 0,2(428571) », affichée avec la barre du cours, comparée en VALEUR exacte ; écriture
  coupée « … » à reprendre ; longueur de la période — lecture — ; borne n − 1 par les restes — choix —) ;
  `versFraction` (0 à 2 chiffres avant la période, période minimale de 1 à 3 chiffres ; multiples 10ᵏ⁺ᵖx et 10ᵏx —
  choix —, différence, fraction irréductible ; une fois sur six période « 9 » : 7,07(9) = 177/25, `forme`
  `versFraction-neuf`, piège 1) ; `critere` (verdict limitée / périodique à 50/50 AVANT la fraction ; fraction donnée
  TOUJOURS réductible, facteur commun pris dans la même liste pour les deux verdicts — piège constant 1 ;
  simplification, décomposition du dénominateur, verdict à trois options dont « illimitée non périodique »).
  Regroupé (une consigne par variante). Niveaux : diviser 1 · 7, versFraction 2 · 8 (neuf 3 · 8), critere 3 · 8
  (deux verdicts).
- **56gen17 « Énoncés quantifiés et axiomes »** (étape 3, Connaître) : `quantifies` — deux énoncés vrai / faux (verdict
  de chacun à 50/50 AVANT l'énoncé ; la FORME — ∀x ∃y, ∃y ∀x, ∀, ∃ — est tirée indépendamment du verdict : sans cela,
  « ∃y ∀x » était faux 82 fois sur 100 ; 19 prédicats à deux quantificateurs avec leurs deux ordres, 11 énoncés à un
  quantificateur ; témoin ou contre-exemple au corrigé) puis la négation d'un troisième (quatre options mélangées une
  fois : juste / condition seule niée / quantificateurs seuls / ordre inversé) ; `axiomes` — huit gabarits de calcul
  numérotés (associativité, commutativité, neutre, symétrique, distributivité, définitions de la soustraction et de
  la division, axiomes de l'ordre) : l'axiome de chaque étape (bonne réponse + trois leurres, deux de la même famille).
  Non regroupé. Niveaux 3 · 8 (quantifies, tous verdicts), 2 · 8 (axiomes).
- **56gen18 « Équations et inéquations avec valeurs absolues »** (étape 4, Appliquer) : `equation` |ax + b| = c et
  `inequation` |ax + b| ⋚ c — signe de c (négatif, nul, positif) tiré au tiers AVANT les nombres, symbole au quart —,
  `deuxAbsolues` |ax + b| = |cx + d| (cas A = B, A = −B, réunion), `carre` |x² − k| ⋚ c (1 ≤ c < k : bornes ±√(k − c),
  ±√(k + c) simplifiées). Écran « traduction » (choix fermé, quatre options prises dans une liste canonique selon le
  cas — le signe de c est visible dans l'énoncé), puis l'ensemble des solutions tapé librement ({−3 ; 7}, ]1 ; 4] ∪ …,
  ℝ ∖ {2}, ∅, « x = 3 ou x = −5 » lu comme {3 ; −5}, bornes avec √). Valeur décimale proche d'une solution exacte :
  approchée, sans tentative. Papier « Résous dans ℝ : … » ; regroupé (« chaque équation » / « chaque inéquation »).
  `forme` = variante (+ « petit » / « grand » pour les inéquations), jamais le signe de c. Niveaux 3 · 6 (equation,
  inequation dans les trois signes, carre), 2 · 8 (deuxAbsolues).
- **56gen19 « Écrire sans valeur absolue »** (étape 4, Appliquer) : α|x − p| + β|bx + c| + k (`somme`, `difference`,
  `coefficient`), zéros distincts à au moins 1 d'écart, morceaux voisins jamais identiques. Écrans : zéros rangés (deux
  champs ; zéros échangés : message ciblé), puis l'expression réduite sur x < z₁, z₁ ≤ x < z₂, x ≥ z₂ (lecture
  `polynomeSaisi` ; juste mais non réduite ou avec parenthèses : à reprendre ; « 0 » accepté). Corrigé : chaque |…|
  remplacé (signe justifié), distribution, réduction ; f par morceaux (`cases`) et raccord aux zéros. Regroupé
  (« Écris chaque expression sans valeur absolue. »). Niveau 3 · 10 min.

Mesures (dossier de travail `56-E1` : `outils/collecteur.ts` — évaluateur `evalLatex.ts` recopié de `corrige-6e2-m2` —,
`outils/verdicts.ts`, `parcours.cjs`, `docs.cjs`) : collecteur 300 tirages par variante + 300 libres (7 800 instances) :
KaTeX strict valide partout, aucune notation clavier, « - » au clavier, majuscule d'insistance, NaN ; chaque étape a
« Ce qu'on utilise », « Calcul » (lignes toutes avec une relation, aucune répétée) et « Résultat » ; 10 219 égalités
numériques des corrigés, 0 fausse ; une seule option juste par choix fermé ; réponses justes acceptées (et jamais
« à reprendre » ni message ciblé), saisie illisible refusée ; barème = 4 ; contrôles indépendants (classe de chaque nombre
de 56gen14 évaluée numériquement, produit des facteurs et puissance parfaite de 56gen15, valeur du développement et
critère 2/5 de 56gen16, ensemble des solutions de 56gen18 testé en 300 points + bornes ± 10⁻⁶, morceaux de 56gen19 en
200 points) : 0 écart ; niveau et durée constants dans chaque verdict ; regroupement reconnu 100 % (56gen15, 16, 18, 19).
Verdicts sur 20 000 tirages : 56gen15 naturel 49,7–50,4 %, 56gen17 vrai 49,7 % (50,0–50,9 % dans chaque forme), 56gen18
signe de c 33,1–33,9 %. `?code=` : même instance pour un même code (libre + chaque variante, 20 graines).
Playwright (`parcours.cjs`, iPhone 13 et 1 280 px, clair / sombre, ouverture par `?code=`, passe « fausse » —
illisible sans tentative, réponses fausses jusqu'à la réponse révélée — et passe « juste » — réponses calculées par les
modules du générateur, corrigé déplié) : 128 / 128 parcours sans défaut (0 erreur console, scrollWidth = largeur, aucun
« $ », « [[ », NaN ni `.katex-error` visible). Documents réels (`docs.cjs`, deux plans : évaluation 2 séries +
aménagée + corrigé + grille + Word copie / corrigé / grille, feuille + aménagée, une et deux colonnes, calculatrice
interdite / autorisée) : 0 débordement ni formule coupée à 680 / 820 / 1 280 px, 0 `.katex-error`, structure B = A.
**Piège d'outil** : le serveur Vite de contrôle (`watch: null`) garde en mémoire les modules déjà transformés — le
REDÉMARRER (et vider son `cacheDir`) après chaque modification, sinon parcours et documents testent l'ancien code ;
de même, rebâtir le collecteur (esbuild, `NODE_PATH` vers `node_modules` pour résoudre `katex`) avant de le relancer.

## 5e (6h), « Fonctions trigonométriques » — 56gen43–56gen46 (nouveaux, notés, chantier E1, 02/12/2026)

Convention de dossier du chantier D (`5e-6h/App56genN.tsx`, code propre dans `5e-6h/generateurs56/<nom>/` :
`index.ts` types + générateur, `ui/format.ts` textes, `ui/definition.ts` contrat `DefinitionEcrans`,
`moteur/verification.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` avec le profil). Socle d'écrans du 5e
(`AppEcransTrigo`, SANS modification : choix fermés jugés ✗ / ✓ et figés par `bonneOption`, `piegeChoixRevele`,
`aidesChoixDeuxNiveaux`, champs à trois tentatives, illisible / `approchee` / `aReprendre` SANS tentative, corrigé
« comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`). Papier : `commun56/adaptateurEcrans56.ts`
(énoncé = données + UNE consigne, écrans = étapes du corrigé ; 56gen45 « vrai ou faux » et « cercle » : trois
VRAIES questions par un `enoncePapier` propre). En-tête « 5e (6h) — Entraînement » / « Fonctions trigonométriques ».
Renvois « (cours, point n) » (5, 6, 7). Modules communs `generateurs56/communTrigo56/` : `outilsTrigo56.ts` (tirages ;
lectures `lireRadians` — π, fractions, √, « rad » final —, `lireDegres` — « ° » ou « degrés » final —, `lireEntier`,
préfixe « x = » / « α ≈ » retiré ; `formeFractionPi` : forme « 43π/36 » NON réduite, pour demander de simplifier ;
écritures `piL`, `piBrutL` — énoncés à dénominateur commun comme le manuel, 27π/12 —, nombres c·πᵉ `NombrePi`,
familles « x = π/4 + kπ/2 (k ∈ ℤ) » `familleL`) et `figureCercle56.ts` (cercle trigonométrique quadrillé au dixième,
fond blanc, sans identifiant, écran = papier : droites y = c, x = c ou (OT) avec la tangente en A et T(1 ; c),
étiquette de la droite loin des points, points nommés dehors ou DANS le cercle quand ils frôlent un axe). Cartes
posées aux emplacements réservés de `partie-cercle-fonctions.ts` (points 5, 5, 6, 7) ; registres : `registry.ts`,
`EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts` (sections
`cercle-radian` ×2, `sinus-cosinus`, `tangente` ; processus 1, 1, 2, 1), `REGROUPEMENTS["56gen43"…"56gen46"]`.
`chapitresFonctionnels.ts` reste au chantier D1 (ligne commentée).
- **56gen43 « Degrés, radians et mesure principale »** (point 5, Connaître ; manuel ex. 2, 7, synth. 4). Variantes
  `versRadians` (exact trois fois sur quatre : entier de degrés, 215° = 43π/36, 1 025° = 205π/36 ; sinon deux décimales,
  234,15° ≈ 4,0867 rad au dix-millième), `versDegres` (fraction de π, 16π/5 = 576°, 3π/8 = 67,5° ; ou décimal à deux ou
  trois décimales, 1,37 rad ≈ 78,50°), `principale` (quadrant tiré au quart AVANT les nombres, jamais sur un axe ;
  x = α + k·2π, k ∈ ±{1…4} ; exact 17π/6 → 5π/6, ou décimal −5,175 → 1,1082), `memeAngle` (verdict à parts égales AVANT
  les nombres ; « non » : un sur trois multiple impair de π — points opposés —, sinon écart voisin d'un tour ou
  quelconque ; a et b au même dénominateur). Écrans : facteur (choix π/180, 180/π, π/360, 360/π) puis mesure ; k, α,
  quadrant ; b − a, (b − a)/(2π), verdict. Fraction juste mais non irréductible ou écrite avec une virgule : à reprendre ;
  décimal proche quand l'exact est demandé, arrondi trop court : sans tentative. Messages ciblés : facteur inversé,
  signe, mesure juste à 2π près hors de ]−π ; π], signe de k, a − b, division par π. Papier : « Un angle mesure 215°. »
  + « Donne sa mesure en radians, sous la forme d'une fraction de π irréductible. » (ou « arrondie à 10⁻⁴ », « en
  degrés », « Détermine sa mesure principale… et le quadrant de son point image. », « Ces deux mesures sont-elles celles
  d'un même angle orienté ? Justifie. ») ; regroupé (sept formes : une par variante et précision). **Profil**
  (Casio Graph Math+ : le menu Angle convertit directement) : conversion exacte `exacte`, décimale `calculatriceDirecte`
  (tirée ni « interdite » ni « autorisée ») ; principale décimale `calculatrice`, exacte rien ; memeAngle rien ;
  `forme` = variante + exact / décimal, jamais le verdict ni le quadrant. Niveaux : conversions 1 · 6 (exact) ou
  2 · 7 (décimal), principale 1 · 7 / 2 · 8 (écran « quadrant » de lecture), memeAngle 3 · 8 (méthode 1) dans les deux
  verdicts.
- **56gen44 « Repérer un angle par son sinus, son cosinus ou sa tangente »** (point 5, Connaître ; manuel ex. 1).
  LECTURE GRAPHIQUE seulement (décision du 02/12/2026) : jamais de famille x + 2kπ. L'angle s'appelle θ (x et y restent
  les coordonnées). Variantes `sinus`, `cosinus`, `tangente` ; signe de c tiré à parts égales AVANT la valeur ; |c| non
  remarquable (0,1 à 0,95 sauf 0,5 ; tangente 0,2 à 2 sauf 1). Écrans : droite à tracer (choix : horizontale y = c,
  verticale x = c, (OT)), quadrants des deux points (six paires), α = sin⁻¹ c (cos⁻¹, tan⁻¹) au centième, deux mesures
  principales dans un ordre libre à 0,012 près (θ₂ calculé depuis α arrondi accepté). Figure propre à l'écran : cercle
  seul, puis la droite, puis M et M′ (jamais la réponse de l'écran en cours) ; corrigé : figure finale sous le
  résultat. Mesure juste à 2π près hors de ]−π ; π] : à reprendre ; réponse en degrés (calculatrice en mode degré) ou
  arrondi trop court : sans tentative. Messages ciblés : sinus / cosinus confondus, −α pour le sinus, π − α pour le
  cosinus, ni l'un ni l'autre pour la tangente, deux fois le même angle. Papier : « Sur le cercle trigonométrique,
  repère les angles θ dont le sinus vaut 0,7 : sin θ = 0,7. » + « Donne leurs deux mesures principales, arrondies au
  centième. » ; regroupé (ligne = l'égalité). Profil `calculatrice` + `calculatriceIndispensable`, `forme` = variante.
  Niveau 3 · 9 min partout (droite et quadrants = lectures, piège constant, nombres 1).
- **56gen45 « Angles associés »** (point 6, Appliquer ; manuel expl. 7 g). Règles du cours `regle(fn, assoc)` (−a, π − a,
  π + a pour sin, cos, tan ; π/2 ± a pour sin, cos). Variantes `vraiFaux` (trois égalités, verdict de CHACUNE à parts
  égales AVANT l'égalité ; fausses : signe changé, ou fonction échangée — gardée avec π/2 ± a, comme les items 3 et 7 du
  manuel), `valeurExacte` (signe tiré à parts égales AVANT (fonction, quadrant) ; θ = π − a, π + a ou a − π, −a ou
  2π − a, a ∈ {π/6, π/4, π/3} ; écrans angle aigu a, signe, valeur exacte — décimal proche refusé sans tentative),
  `simplifier` (E = f₁(u₁) ± f₂(u₂) ; chaque terme en choix fermé parmi ± sin a, ± cos a, puis E tapée librement —
  « a » remplacé par quatre valeurs, toute écriture équivalente acceptée, encore écrite avec π : à reprendre ; résultat
  nul limité), `cercle` (M image de a, 0,3 ≤ a ≤ 0,6, et les cinq points associés nommés N, P, Q, R, S au hasard ; trois
  questions). Message ciblé du vrai ou faux : contrôle numérique en a = π/6. Papier : valeur exacte « On considère le
  nombre sin(5π/6). » + « Détermine sa valeur exacte à l'aide d'un angle associé. », simplifier « … Simplifie E pour
  l'écrire avec sin a et cos a seulement. » (regroupés) ; vrai ou faux et cercle : trois vraies questions (seuls).
  Profil : `exacte` pour la valeur exacte (mode Math de la Graph Math+), rien ailleurs ; `forme` = variante. Niveaux :
  vraiFaux 2 · 8, valeurExacte 3 · 7 (méthode 1, piège constant, « signe » de lecture) dans les deux signes, simplifier
  2 · 8, cercle 1 · 5 (lectures).
- **56gen46 « Caractéristiques de sin, cos et tan »** (point 7, Connaître ; synth. 5–7). Variantes `reference` (sin, cos,
  tan : domaine, période, ensemble image, racines, amplitude — « aucune » pour tan —, asymptotes pour tan), `sinusoide`
  (A sin(ωx) + b, A cos(ωx) + b : période 2π/|ω| tapée, amplitude |A| tapée, ensemble image tapé en intervalle
  — `ensemblesReels.lireEnsemble`, à l'envers : à reprendre —, racines en choix seulement si b = 0, une fois sur deux),
  `tangente` (A tan(ωx) : période π/|ω|, domaine, racines, amplitude). ω ∈ {2, 3, 4, 1/2, 1/3, π, π/2, 2π} (période sans π
  quand ω contient π : T = 2, 4, 1) ; jamais de décalage horizontal. Options de familles calculées, sans doublon (ω = 2 :
  2kπ/ω = kπ écarté). Notation du cours `\text{dom}\,f`, `\text{im}\,f`. Papier : « On considère la fonction f(x) = …
  (x en radians). » + « Donne sa période, son amplitude et son ensemble image. » (liste = écrans) ; regroupé (une
  consigne par liste). Aucun `calcul` ; `forme` = variante (+ tan / sin-cos, + « racines »). Niveaux : référence 1 · 7–8
  (caractéristiques à restituer comptées comme lectures, sinon 12 à 14 min pour un tableau du cours), sinusoïde 1–2 · 7–9,
  tangente 2 · 9.

Mesures (dossier de travail `c56-trigo/e1` : `outils/collecteur.ts`, `verdicts.ts`, `reponses.ts`, `parcours.cjs`,
`docs.cjs`, `figures.ts`) : collecteur 300 tirages par variante (4 200) : KaTeX strict de toutes les consignes, options, aides, réponses, corrigés, énoncés papier, barèmes, lignes regroupées ; aucune notation clavier, NaN, point décimal, tiret pour « − » ni majuscule d'insistance ; chaque étape du corrigé a « Ce qu'on utilise », « Calcul » (chaque ligne avec une relation) et « Résultat », une lettre par écran ; réponses justes tapées comme un élève (« −3π/4 », « 78,50° », « k = −1 », « 2 sin a », « [−4 ; 2] ») acceptées sans « à reprendre » ni message ciblé, réponses fausses refusées, illisible → `parse_error` ; contrôles indépendants (conversion, α = x − 2kπ dans ]−π ; π] et quadrant, verdict par (b − a)/(2π), f(θ₁) = f(θ₂) = c, égalités du vrai ou faux en trois valeurs de a, simplification en trois valeurs, f(x + T) = f(x) et T minimale, bornes de l'ensemble image par balayage, racines) : 0 anomalie ; barème = 4 ; niveau jamais provisoire, constant dans chaque verdict ; regroupement reconnu 100 % des variantes visées, 0 pour vrai ou faux et cercle ; `?code=` 360 / 360 reproductibles. Écritures variées (`saisies.ts`, 60 cas : « -3pi/4 », « (3/4)π », « x = … », « -6π/8 » et « -0,75π » à reprendre, « −2,3562 » approchée, « cos⁻¹(−0,45) », « arccos », degrés au lieu de radians, mesure à 2π près hors de ]−π ; π]). Verdicts sur 5 000 tirages : même angle oui 51,0 %, quadrants 25,3 / 24,5 / 24,5 / 25,7 %, c > 0 51,3 / 50,6 / 48,8 % (sinus, cosinus, tangente), vrai 50,0 %, signe positif 51,1 %. Playwright (build de test, `parcours.cjs`, iPhone 13 clair dsf 3 et 1 280 px sombre, ouverture par `?code=` de chaque variante, passe « juste » et passe « fausse » — illisible sans tentative, réponses fausses jusqu'à la réponse révélée) : 56 / 56 parcours sans défaut (0 erreur console, scrollWidth = largeur, aucun « $ », « [[ », NaN ni `.katex-error`). Documents réels (`docs.cjs` + `controle-docs.cjs`, cinq plans : évaluation 2 séries + aménagée + corrigé + grille, une et deux colonnes, calculatrice interdite / autorisée, deux exercices par variante pour les groupes ; feuille + aménagée, une et deux colonnes ; Word copie / corrigé / grille) : 28 HTML, 0 élément hors du cadre, 0 formule coupée ou tronquée, 0 `.katex-error` à 680 (impression) / 820 / 1 280 px ; 9 Word non vides. Figures relues (`figures.ts`) : noms des points dans le cercle quand ils frôlent un axe, étiquette de la droite loin des points. `]−π ; π]` écrit `\mathopen{]}…\mathclose{]}` (sinon « ] − π » espacé comme une soustraction) ; formules courtes des options et de l'énoncé de 56gen44 groupées `{…}` (« y = » et « −0,85 » se séparaient à 390 px).

## 5e (6h), « Fonctions trigonométriques », chantier D2 — copies enrichies 56gen38–56gen42 (02/12/2026)

- **Copies** (`copier.mjs` refait dans le dossier de travail `c56-trigo/d2`, fichiers propres + fichiers à faire
  diverger, imports réécrits, en-tête « Copie 5e (6h) de … ») : 56gen38 ← 5gen54 (`generateurs56/phiHorsExtremum`),
  56gen39 ← 5gen13 (`modelisationSinusoide`), 56gen40 ← 5gen50 (`detectiveTrig`, coque copiée `CoqueTrig56` : seul
  l'en-tête « 5e (6h) — Entraînement » change), 56gen41 ← 5gen57 (`relevesSinusoide` ; `tableauHtml` reste importé de
  la 4h), 56gen42 ← 5gen40 (`quizFonctionsTrigonometriques`). Identité AVANT enrichissement (`identite.ts`) : 1 020
  tirages (60 graines × tirage libre + chaque variante), instance et sorties papier identiques à la 4h. Alias
  provisoires du registre remplacés ; renvois « (cours, point n) » remis aux numéros du chapitre 6h (secteur 2,
  paramètres 8, modéliser 10 ; `COURS_MODELISER` local à la copie de 5gen13).
- **Retraits (équations, inéquations, extremums hors du chapitre)** : 56gen39 — phase 2 (résoudre f(t) = k,
  extremums, inéquation) jamais tirée (`construirePhase2` → `null`, tirage de 5gen13 gardé en
  `construirePhase2Origine`, plus appelé) ; l'appli copiée ne sert plus qu'à B1 et B3. 56gen40 — supports
  « équation » et « produit nul » `retiree: true` (indices gardés, un code rouvre un tirage libre, filtrés du
  sélecteur). 56gen41 — écran « durée au-dessus d'un seuil » supprimé (une inéquation). Quiz — thèmes
  `extremumsSinusoide`, `equationsTrigonometriques`, `identitesEtFactorisation` retirés, 4 affirmations
  « inéquation » de `geometrieEtModelisation` retirées.
- **56gen38** : variante `roueForaine` EN FIN (exploration « La grande roue » : diamètre D, sommet H, nacelles — donnée
  inutile —, N tours/h ⇒ T = 3600/N s entier, ω = Nπ/1800 exact ; départ à 30° au-dessus / au-dessous de
  l'horizontale du centre ou à sa hauteur ⇒ sin φ ∈ {½ ; −½ ; 0}, mode « exact » ; écran « sin φ » : h(0) = b + A sin α
  à calculer) ; tirage libre de l'adaptateur et des codes = celui de 5gen54, l'appli tire la roue foraine une fois
  sur trois (`genererExercice56gen38Libre`, premier exercice par `premierExercice`). Pièges ajoutés : vitesse en
  degrés par seconde au lieu de ω (toutes variantes), ω en radians par heure, b = sommet, angle en radians donné
  pour son sinus.
- **56gen39** (appli mixte `AppMixte56`, adaptateur `exportEvaluation56.ts` = `adaptateurMixte` + catalogue dans
  l'ordre de 5gen13) : b1 0 et b3 2 = appli copiée sans phase 2 ; **b2** 1 (max, min, extremum en t₀ ⇒ A b ω, φ
  exact ramené dans ]−π ; π], puis **f(t₁)** au centième, t₁ hors des quarts de période) et **donnee** 3 (h(t) =
  b − A cos(πt/(T/2)), exercice 21 du manuel : tour et hauteur maximale, premier maximum (demi-tour), réécriture
  A sin(ωt − π/2) + b, décalage horizontal Φ = T/4 s et fréquence 1/T Hz) réécrites sur le socle d'écrans
  (`variantes56.ts`) ; **roueForaine** 4 EN FIN (vitesse en °/s puis ω, A et b, φ = −π/2, hauteurs à deux instants,
  Φ et fréquence). Tirage libre (appli ET papier) : les cinq à parts égales.
- **56gen40** : quatre supports EN FIN, erreur tirée AVANT les nombres (`moteur/supports56.ts`, une seule source
  copie / écran / papier / corrigé) : `cercle` (mesure principale de (p + 2k)π puis degrés ; multiple impair de π
  retiré, mesure laissée dans ]π ; 2π[, π rad = 360°), `associes` (sin, cos ou tan de π − a, π + a, 2π − a ;
  décomposition fausse, signe de la formule, table confondue), `tangente` (asymptotes de tan(ωx) dans [0 ; 2π[ ;
  période 2π, u = kπ, kπ non divisé), `son` (période en ms ⇒ f ⇒ λ = v/f ; ms mal converties, f = T, λ = v·f).
  Résultat « valeur » ajouté au type (`ResultatDetectiveTrig`) ; « ° » et « m » finaux tolérés ; mesure principale
  donnée en radians : message sans tentative. Le « retournement oublié (A < 0) » du plan est déjà l'erreur « ordre »
  du support `parametres`.
- **56gen41** : relevés EN FIN — `juneau` (18 h 16 min 50 s / 6 h 22 min 50 s, jour 171, 365 j ; lecture = conversion
  en heures décimales, comptée comme une étape), `uccle` (12 minimales mensuelles réelles 1971–2000, maximum en
  juillet t = 7 ; écran **écart** relevé − modèle au centième ; corrigé : comparaison sur quatre mois), `maree12`
  (tableau de la règle des douzièmes, heure-marée de 54 / 60 / 66 min, marnage 4–10 m ; T = 2 × durée de montée ;
  écart règle − modèle après 1 ou 5 heures-marée — nul après 2 et 4), `temp24h` (exercice 22 : minimum, première
  moyenne montante ou deux moyennes données ⇒ t_max à déduire sur l'écran φ ; piège 1). φ ramené dans ]−π ; π] (ligne
  « on ajoute / retire un tour » au corrigé). L'appli tire un relevé du manuel une fois sur deux.
- **Quiz 56gen42** : huit thèmes dans l'ordre des points (arcs et secteurs 35, cercle trigonométrique 20, fonctions
  sin / cos / tan 20, angles associés 20 — dont 5 identités reprises —, paramètres 35, lecture graphique 35, géométrie
  et modélisation 31, son / courant / marées 20) ; nouveaux thèmes 10 vraies / 10 fausses, vérification rapide, valeurs
  recalculées ; `nombreExercices` = taille réelle du thème. Banque `BANQUE_QUIZ_FONCTIONS_TRIGONOMETRIQUES` (appli ET
  `lib/banquesVraiFaux.ts`), thèmes reliés aux points dans `QUIZ_THEMES_EVALUATION_PILOTE`.
- **Registres** : adaptateurs 56gen38–41 (`versionPapier`), union `IdGenerateurPilote`, pilote (section `modeliser`,
  processus 3 pour 56gen40 et 56gen41), cartes du point 10 et du quiz réécrites. Profils : `calcul: 'calculatrice'`
  pour 56gen39 (socle) et 56gen41 (inchangé), 56gen38 « exacte » / « calculatrice » d'origine (roue foraine : exacte),
  56gen40 sans `calcul` ; aucun regroupement a), b), c) (contexte propre à chaque instance, comme les 4h).
- **Mesuré** (outils du dossier de travail `c56-trigo/d2`, à recopier : `copier.mjs`, `identite.ts`, collecteurs,
  `parcours.ts`, `docs.cjs`, `debord.cjs`) : collecteurs 56gen38 + 56gen41 (300 tirages par variante, 3 000), 56gen40
  (400 par support, 2 400), 56gen39 (300 par variante, 1 500) : bonnes réponses justes à chaque écran, réponse modifiée
  fausse, illisible → `parse_error`, KaTeX strict de tous les textes (écran, aides, corrigé, papier, barème, brève),
  aucune notation clavier / NaN / majuscule d'insistance, aucune phrase de plus de 25 mots, contrôles indépendants
  (f(0), sens, premier maximum, y₀ = b + A sin α, mesure principale, valeur associée et asymptotes recalculées,
  λ = 344 T, réécriture en sinus, extrema et moyennes de temp24h, écarts) : 0 anomalie ; 56gen40 : erreur visible à
  chaque tirage, verdicts ≈ 1/3, résultat de la copie → message ciblé, variantes retirées jamais tirées ; quiz : thèmes
  sans répétition sur une session complète, KaTeX strict, aucun doublon. Niveaux (niveau · min) : 56gen38 4–5 · 12–13
  (roue foraine 4 · 12) ; 56gen39 b1 4 · 10, b2 5 · 9, b3 4 · 9–11, donnee 3 · 9, roue foraine 4 · 13 ; 56gen40 4 · 8
  (tangente 4 · 8–10 selon ω, pas selon l'erreur) ; 56gen41 5 · 12–14, temp24h 6 · 12 (piège : instant du maximum à
  déduire). Playwright (build de test, `vite preview`, iPhone 13 clair et 1 280 px sombre, ouverture par `?code=` de
  chaque variante, deux graines, BONNES réponses saisies écran par écran jusqu'à « Nouvel exercice » — B1 et B3 de
  56gen39 : affichage seul —, quiz : thèmes de 20 et de 35, dénominateur et absence de répétition) : 90 / 90 parcours,
  0 erreur console, scrollWidth = largeur, aucun « $ », « [[ », NaN ni `.katex-error`. Documents réels (serveur Vite
  de contrôle, `construirePlan` → `genererDocumentsDepuisPlan` : évaluation 2 séries calculatrice autorisée — 4
  générateurs, toutes leurs variantes, vrai/faux de trois thèmes — et interdite, + aménagée + corrigé + grille + Word
  copie / corrigé ; feuille + aménagée) : 18 HTML, 0 débordement de formule, figure ou tableau, 0 formule scindée,
  0 `.katex-error` à 680 / 820 / 1 280 px ; séries de même longueur (23 / 23, 10 / 10).

## 5e (6h), « Fonctions trigonométriques », chantier D1 — copies enrichies 56gen29–56gen37 (02/12/2026)

- **Copies** (85 fichiers + 9 `exportEvaluation56.ts`) : 56gen29 ← 5gen56, 56gen30 ← 5gen6, 56gen31 ← 5gen7,
  56gen32 ← 5gen12, 56gen33 ← 5gen51, 56gen34 ← 5gen8, 56gen35 ← 5gen52, 56gen36 ← 5gen9, 56gen37 ← 5gen53. L'outil
  `copier.mjs` du dossier 56-D n'existait plus : sa méthode est reproduite (`scratchpad/c56-trigo/d1/copier.mjs` :
  graphe des imports relatifs de `src/`, fichiers de `5e-4h/` atteints SEULEMENT depuis l'appli et l'adaptateur du
  générateur → copiés dans `generateurs56/<nom>/{core,moteur,ui,composants,export}`, imports réécrits, en-tête « Copie
  5e (6h) de … »). En-tête « 5e (6h) — Entraînement » / « Fonctions trigonométriques » ; crochets `__debug56genN`.
  Deux crochets FACULTATIFS ajoutés au socle partagé `5e-4h/components5e/CoqueTrig5e.tsx` (`eyebrow`,
  `auNouvelExercice`, `auChoixVariante` ; absents : rendu et comportement de 5gen50–53 inchangés). Alias provisoires
  du registre remplacés ; adaptateurs dans `EVALUATION_ADAPTER_REGISTRY_56` ; union `IdGenerateurPilote` ;
  `generateursPilote.ts` (sections `encadrer-pi` … `lecture-graphique`, processus 2/2/2/3/1/2/2/2/1) ;
  regroupements = ceux de la 4h (56gen30, 32–37) ; **chapitre activé** dans `chapitresFonctionnels.ts`.
- **Identité** (`identite.ts`, 60 graines × (tirage libre + chaque variante d'origine), 1 920 tirages) : instance ET
  sorties papier (énoncé, énoncé papier, corrigé, brève, barème, profil, critères, regroupement) identiques à la 4h,
  avant ET après les enrichissements. Nuance : `calculatriceIndispensable: true` devient la liste explicite des ids
  (forme d'`adaptateurMixte`, même sens).
- **Casio Graph Math+** : aucun `calcul: 'exacte'` changé dans les copies. Nouvelles variantes : `exacte` seulement
  pour « mesure principale » (56gen33) et « expressions du manuel » (56gen34) — faisables sans calculatrice, et la
  Casio en mode Math donnerait cos(17π/6) = −√3/2 directement : tirées seulement en « calculatrice interdite » ; les
  variantes de calcul (tableur, degrés, partage, polygone inscrit, terrain, plat) : `calculatrice` +
  `calculatriceIndispensable`.
- **Variantes ajoutées** (fin de catalogue ; taux de tirage de l'appli) :
  56gen29 `tableur` (1/4 ; doublements 6 → 96, α = π/n EXACT en radians, une ligne du tableau au dix-millième, premier
  n dont l'écart < ε — seuils à 15 % au moins de chaque écart —, encadrement d'Archimède 3 + 10/71 < π < 3 + 1/7 jugé) ;
  56gen30 `degres` (formes arc + aire en degrés, deux arcs, deux aires, deux rayons depuis un arc — un angle en degrés,
  l'autre en radians) et `partage` (n arcs égaux : 360°/n, 2π/n exact, arc, aire) (1/3 à elles deux) ; 56gen31
  `inscrit` (1/4 ; octogone / décagone / dodécagone, r = 2 et r = 1 du manuel une fois sur trois : angle AOB exact,
  petit arc couvrant k côtés, aire du triangle AOB ½r² sin θ, aire hors du polygone) ; 56gen32 `terrainJeu` (verdict
  « la zone convient ? » à parts égales AVANT les nombres, superficie à ≥ 5 % de l'aire, |PH|² = |OH|·|HM|, rayon,
  angle 180° − 2 arctan, aire) et `fragmentPlat` (R = (c²/4 + f²)/(2f), angle, arc, périmètre) (2/5) ; 56gen33
  `principale` (1/3 ; 17π/6, −23π/4… ou 1 230°, −495°… ; ]−π ; π] ; cos, sin ; tan lue sur la tangente en A, figure
  avec T) ; 56gen34 `manuel` (1/3 ; a sin(b(x + c/b)) + d, ω en π, A = −√2 ou −√3, A sin(π(x − h)/m) ; A, ω, φ, b,
  amplitude, T, f, Φ exacts ; φ ∈ ]−π ; π] non nul) ; 56gen35 `cosinus` et `unites` — **voie 1** (mêmes écrans de
  placement de points) : le cosinus est tracé en interne comme A sin(ωx + φ + π/2) + b avec φ + π/2 NON ramené, pour
  que Φ (sinus) + T/4 = −φ/ω du cosinus EXACTEMENT ; période affichée = points j = 1…5, report j = −2, −1, 0, 6
  (`variantes56.ts::PhiAffiche`, `pointsPeriode56`, textes, messages et corrigé sensibles à la variante) ; `unites` :
  ω = π/2, π/6, π/12 (T = 4, 12, 24) ; 56gen36 `periodesCourtes` (voie 1 ; T = 2π/3 ou π/2, Φ = −T/8, −T/4, −3T/8) et
  `oscillogramme` (socle d'écrans ; écran quadrillé 10 × 8 divisions, ms et V par division, T = 4, 8, 16 ou 20 ms :
  Uₘₐₓ, T, f en Hz, Φ à une période près, φ à 2π près) — 5gen9 n'avait pas de catalogue : catalogue de l'appli =
  celui de l'adaptateur + « tirage d'origine » en dernier (jamais dans un code), sélecteur ajouté à l'appli d'origine
  quand elle est pilotée ; 56gen37 `equivalentes` (1/4 ; quatre courbes A·g(ωx) + b, g ∈ {sin, cos, −sin, −cos},
  A = 1/2 possible, ω = 1/2 possible, b négatif possible ; SIX expressions par angles associés, un écran par
  expression « quelle courbe ? », puis amplitude, période, décalage vertical).
- **Écarts au plan** : 56gen37 « ex. 9 » (paramètres qui diffèrent par expression) n'est pas une variante à part :
  la variante d'origine « mélange » le couvre, et amplitude 1/2, x/2, b < 0 sont dans `equivalentes` ;
  l'oscilloscope y = 2 sin x (expl. 9 a) n'est pas une variante (sans décalage, rien de nouveau à construire).
- **Mesuré** : collecteur (`collecteur.ts`, 400 tirages par famille nouvelle, réponses RECALCULÉES depuis les seules
  données de l'instance) : bonnes réponses jugées justes, réponse modifiée jugée fausse, option fausse refusée,
  illisible → `parse_error`, KaTeX strict de tous les textes (écran, aides, pièges, corrigé, papier, barème), aucune
  notation clavier / NaN / point décimal : 0 anomalie ; verdict du terrain 204 / 196 ; 56gen35 cosinus / unités :
  paramètres, période et report justes acceptés, faux refusés. Playwright (`parcours-d1.cjs`, iPhone 13 clair et
  1 280 px sombre, chaque variante par `?code=` ; variantes du socle : passe juste, passe fausse — illisible sans
  tentative, réponses fausses jusqu'à la réponse révélée —, puis « Nouvel exercice » ; variantes d'origine et voie 1 :
  ouverture) : 92 parcours, 0 erreur console, scrollWidth = largeur, aucun « $ », « [[ », `.katex-error`, numéro de
  chapitre. Documents réels (`docs-d1.cjs`, repris du chantier E1 ; nouvelles variantes puis variantes d'origine ;
  évaluation 2 séries + aménagée + corrigé + grille + Word copie / corrigé / grille, feuille + aménagée, une et deux
  colonnes, calculatrice interdite / autorisée) : 38 HTML, 0 `.katex-error`, 0 formule coupée, 0 débordement à 820
  et 1 280 px ; à 680 px, la feuille A4 elle-même (794 px) dépasse la fenêtre, pour TOUS les documents, variantes
  d'origine comprises (mise en page, pas contenu). Placeholders des champs hors de l'espace des tirages
  (dénominateur 7, comme 5gen9).

## 5e (6h), « Fonctions trigonométriques » — 56gen47–56gen50 (nouveaux, notés, chantier E2, 02/12/2026)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`, SANS modification : champs à trois tentatives, choix fermé
jugé ✗ / ✓ en une tentative avec `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, `parse_error` / `approchee` /
`aReprendre` SANS tentative, corrigé « comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`). Applis
`5e-6h/App56gen47–50.tsx` (en-tête « 5e (6h) — Entraînement » / « Fonctions trigonométriques »). Code propre :
`generateurs56/{formeSinus,son,douziemes,oscillogramme}/` (`index.ts` types + générateur, `format.ts` textes,
`definition.ts`, `verification.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` avec le profil). Commun aux quatre :
`generateurs56/communOndes/outilsOndes.ts` (multiples rationnels de π `Rat`, `reduirePhase` dans ]−π ; π], `piL`,
`pulsationL`, `produitL` « \dfrac{\pi t}{40} », sin exact aux multiples de π/6 et π/4 `sinExact` / `bPlusASL`, lecture
`lireAvecUnite` — « 0,0025 s », « 2,5 ms », « 440 Hz », « 2,5e-3 », « 500π », préfixe « T = » —, `nombreL` avec espace
fine des milliers) et `communOndes/figureOndes.ts` (chaîne SVG écran = papier = corrigé : quadrillage, axes fléchés et
nommés « t (ms) », « p (Pa) », « U », « i (A) », graduations aux seules lignes demandées, place ajoutée à gauche pour
celles de l'axe vertical, style « écran d'oscilloscope » sans chiffres, points marqués, légende ; courbes dans un groupe
décalé — **jamais de `<svg>` imbriqué** : dans les documents, `svg { height: auto }` le redimensionnait et la courbe ne
passait plus par le point M marqué, bug vu sur la copie d'évaluation et corrigé). Renvois « (cours, point 8) »,
« (cours, point 6) », « (cours, point 11) ». Registres : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_56`
(`versionPapier`), union `IdGenerateurPilote`, `GENERATEURS_EVALUATION_PILOTE` (`parametres` processus 2 ;
`ondes-marees` processus 2, 2, 3), `REGROUPEMENTS["56gen47"]`.
- **56gen47 « Écrire une sinusoïde sous la forme A sin(ωx + φ) + b »** (point 8, exercice 21 d, synthèse 8). Variantes
  `cosinus` A cos(ωx + ψ) + b, `moinsCosinus` b − A cos(ωx + ψ) (ou −A cos(…) + b), `moinsSinus` −A sin(ωx + ψ) + b,
  `factorisee` A sin(ω(x − h)) + b (l'écriture a sin(b(x + c/b)) + d du manuel), `grandeRoue` h(t) = b − A cos(πt/D)
  (exercice 21). Forme unique demandée : A > 0, ω > 0, φ ∈ ]−π ; π]. ψ et h multiples de π/6 ou π/4. Écrans : A et b,
  égalité (choix fermé à cinq options FIXES : cos u = sin(u + π/2), le leurre cos u = sin(u − π/2), −cos u =
  sin(u − π/2), −sin u = sin(u + π), distribuer ω), ω et φ (juste à 2π près hors de l'intervalle : à reprendre ; décimal
  proche : approchée), vérification f(0) (grande roue : h(D) = b + A) en valeur exacte ou au centième. Messages : A
  négative, b de signe changé, angle de départ gardé, décalage dans l'autre sens, −h au lieu de −ωh. Papier : la fonction
  + « Écris f(x) sous la forme …, avec A > 0, ω > 0 et φ ∈ ]−π ; π]. Vérifie ton résultat en calculant f(0) avec les
  deux expressions. » ; regroupé (« Écris chaque fonction… », ligne « f(x) = … ») sauf la grande roue. Pas de `calcul`
  (la calculatrice ne réécrit pas l'expression). Niveaux (écran a = lecture ; méthode 1, 0 pour la factorisée ; piège 1
  si coefficient négatif ou angle à ramener) : cosinus 3–4 · 9, moinsCosinus 4 · 9, moinsSinus 4 · 9, factorisée
  2–3 · 9, grande roue 4 · 9. Angle à ramener (5 000 tirages) : 20 % (cosinus), 26 %, 47 %, 41 %.
- **56gen48 « Le son : période, fréquence et longueur d'onde »** (point 11, exercice 15 — λ pour la longueur d'onde et T
  pour la période, à l'inverse du manuel ; v = 344 m/s). Variantes `lireCourbe` (pression p(t) sur un quadrillage en ms
  et Pa, période sur des lignes, fréquence entière : T, f, λ au centième, A et ω = 2πf exacte), `deuxSons` (deux courbes,
  A en trait plein, B en pointillés ; le plus aigu tiré à parts égales AVANT les nombres — 49,8 % sur 5 000 —, amplitudes
  toujours différentes et indépendantes du verdict : le plus fort n'est pas forcément le plus aigu ; périodes, fréquences,
  choix, longueurs d'onde), `frequence` (f donnée : T, λ, ω, « lequel est le plus aigu ? » face à un son de période donnée
  en ms — 49,5 %), `longueurOnde` (λ donnée : T, f, ω, « lequel a la plus grande longueur d'onde ? » face à un son de
  fréquence donnée — 50,2 % ; écart des périodes ≥ 20 %). Période en ms (unité « ms » tapée ou nombre égal à la période en
  ms) : message de conversion SANS tentative. Messages : demi-période, fréquence prise pour la période, ms gardées dans
  f = 1/T ou λ = 344·T, facteur 2 ou π oublié, le plus fort pris pour le plus aigu, « plus grande fréquence = plus grande
  longueur d'onde ». Papier : situation (+ figure en `enteteHtml`) + UNE consigne ; pas de regroupement. Profil :
  `calculatrice` pour `frequence` / `longueurOnde`, rien sinon ; `forme` = variante. Niveaux : lireCourbe 2 · 9, deuxSons
  3 · 9 (piège 1 constant, deux verdicts), frequence / longueurOnde 3 · 11 (deux verdicts).
- **56gen49 « Règle des douzièmes : hauteur de la marée »** (point 11, exercice 16). Variantes `montante`,
  `descendante`. Durée D multiple de 6 (heure-marée entière — le manuel arrondit 323/6 à 54 min et son tableau finit à
  11 h 16 au lieu de 11 h 17), marnage multiple de 0,12 m (un douzième au centième), k de 1 à 5. Écrans : durée et
  heure-marée (« 372 », « 6 h 12 »), marnage et fraction cumulée (1, 3, 6, 9, 11 douzièmes ; décimal arrondi : approchée),
  heure (« 8 h 59 », « 8:59 ») et hauteur par la règle, hauteur du modèle h(t) = b ∓ A cos(πt/D) au même instant (donné
  dans la consigne de l'écran) et écart avec la règle (nul en k = 2, 3, 4). Aucune question « à quelle heure… » (équation).
  Messages : durée « h min » lue comme un décimal, divisé par 12, douzième de la seule heure k, un douzième par heure,
  somme au lieu de différence, départ de la fin de la marée, calculatrice en degrés. Papier : deux VRAIES questions (règle :
  étapes a–c ; modèle : d) ; pas de regroupement. Profil `calculatrice` + `calculatriceIndispensable` (cosinus en radians).
  Niveau 3 · 11 dans les deux variantes. Heures et sensibilités écrites avec espaces insécables (« 7 h 42 » se coupait).
- **56gen50 « Tension et courant alternatifs : lire un oscillogramme »** (point 11, exercices 19 et 20). Variantes
  `oscillogramme` (écran d'oscilloscope, sensibilités 0,5–5 ms et 0,5–5 V par division, U(t) = a sin(ωt + φ) avec t EN
  SECONDES — le manuel prend t en ms ; période de 4, 8 ou 10 divisions, fréquence entière ; écrans a, T et f, ω exacte, φ
  par l'abscisse du maximum M : ωt_M + φ = π/2, ramené dans ]−π ; π]) et `courant` (i(t) = I_max sin(100πt + φ),
  quadrillage de 0,0025 s : T = 0,02 s et f = 50 Hz depuis ω, I_max lu, φ par le premier maximum, i(0) exact). Messages :
  double de l'amplitude, divisions sans la sensibilité, demi-période, ms dans f ou ω, signe de φ inversé, angle 0 au lieu
  de π/2 au maximum, cosinus au lieu de sinus. Papier : oscillogramme UNE consigne (« Détermine l'expression de U(t)… ») ;
  courant trois VRAIES questions (a ; b–c ; d). Pas de `calcul`. Niveau 2 · 9 (écran de lecture : amplitude).

Mesures (dossier de travail `scratchpad/c56-trigo/e2` : `collecteur.ts`, `verdicts.ts`, `parcours.mjs`, `docs.mjs`) :
collecteur 300 tirages par variante (3 900) — réponses canoniques saisies comme un élève (« − », virgule, « 5π/6 »,
« 0,0025 s », « 6 h 12 », « 3/12 ») toutes acceptées, jamais approchées / à reprendre / ciblées ; réponses fausses
refusées, illisible → `parse_error`, toute option fausse refusée ; KaTeX strict de toutes les consignes, aides, réponses,
corrigés, barèmes et énoncés papier ; 0 notation clavier / NaN / point décimal / majuscule d'insistance ; barème = 4 ;
niveau jamais provisoire ; contrôles indépendants (forme sinus = expression de départ en 5 points, φ ∈ ]−π ; π], A > 0 ;
fréquences entières, période sur le quadrillage ; règle = modèle en k = 2, 3, 4, modèle exact aux deux bouts ; M est un
maximum, signal(0) = i(0), M dans la première période) : 0 anomalie ; regroupement 56gen47 1 200 / 1 200 hors grande
roue, 0 ailleurs ; `?code=` déterministe (30 graines × libre + chaque variante). Parcours réels (build de test, iPhone 13
clair dsf 3 et 1 280 px sombre, `?code=` de chaque variante, passe fausse — aides, illisible sans tentative, trois
réponses fausses puis réponse révélée — et passe juste) : 52 parcours, 0 défaut (scrollWidth = largeur, 0 erreur
console, 0 `.katex-error`, 0 « $ », champs vides au nouvel exercice). Documents réels (évaluation 2 séries + aménagée +
corrigé + grille + Word copie / corrigé / grille, calculatrice interdite — 56gen49 retiré — et autorisée, une et deux
colonnes ; feuille + aménagée) : 20 HTML, 0 `.katex-error`, 0 débordement ni formule coupée à 680 (impression) / 820 /
1 280 px, 8 lignes regroupées de 56gen47 par document.

## 5e (6h), « Limites et asymptotes », chantier D1 — copies enrichies 56gen51–56gen58 (04/12/2026)

- **Copies** (98 fichiers, `copier.mjs` du dossier de travail `c56-limites/D1`, méthode de `c56-trigo/d1`) : 56gen51 ← 5gen1
  (`generateurs56/domaineDefinition`), 56gen52 ← 5gen2 (`decompositionFonction`), 56gen53 ← 5gen60 (`composeePoint`),
  56gen54 ← 5gen3 (`composerFonctions`), 56gen55 ← 5gen4 (`composeeGraphique`), 56gen56 ← 5gen22 (`lectureGraphiqueLimites`),
  56gen57 ← 5gen20 (`limitesReconnaissance`, pas `limites` : nom laissé libre aux autres chantiers), 56gen58 ← 5gen67
  (`detectiveLimites`). En-tête « 5e (6h) — Entraînement » / « Limites et asymptotes » ; crochets `__debug56genN`. Alias
  provisoires du registre remplacés ; adaptateurs dans `EVALUATION_ADAPTER_REGISTRY_56` (`exportEvaluation56.ts` = adaptateur
  mixte pour 56gen51–57 ; 56gen58 garde le sien, catalogue allongé) ; union `IdGenerateurPilote` ; `generateursPilote.ts`
  (sections `domaine-operations`, `composer-decomposer` ×4, `lecture-graphique`, `rationnelles-reel`, `rationnelles-infini` ;
  processus 2 pour 56gen53, 3 pour 56gen58) ; regroupements = ceux de la 4h (56gen51–57 ; 5gen67 n'en a pas) ; **chapitre
  activé** dans `chapitresFonctionnels.ts`. Carte 56gen56 DÉPLACÉE du point 4 au point 14 « lecture graphique » (décision du
  professeur), juste après l'astuce « horizontale ou oblique » ; descriptions des huit cartes réécrites (phrases courtes).
- **Renvois et notation** : « (cours, point n) » remis aux numéros du chapitre 6h — constantes LOCALES aux copies quand celles
  de la 4h étaient importées (`COURS_COMPOSER` / `COURS_GRAPHIQUE` → point 2 ; `COURS_REEL` point 8, `COURS_INFINI` point 9 ;
  `COURS_LECTURE` point 14 ; insécable gardée) ; détective : ∞⁄∞, ∞ − ∞, degrés, simplification → 9 ; signe de 0± et
  limite latérale → 8 ; √(x²) → 10 ; asymptote oblique → 12. Asymptote oblique notée **y = mx + p** (réponse du professeur) :
  corrigé de 56gen56 (« m = … », « p = … », « AO : y = mx + p »), aide de son écran « asymptotes » (module
  `retoursLectureGraphiqueLimites.ts` COPIÉ dans `lectureGraphiqueLimites/ui/` : il est partagé en 4h avec les dérivées),
  règle du support « oblique prise pour horizontale » de 56gen58.
- **Identité** (`identite.ts`, 60 graines × (tirage libre + chaque variante d'origine), 3 960 tirages) : instance ET sorties
  papier (énoncé, énoncé papier, corrigé, brève, barème, profil, critères, regroupement) identiques à la 4h AVANT les
  enrichissements ; APRÈS, identiques une fois normalisés les seuls renvois « (cours, point n) » et la notation de
  l'oblique (`identite-norm.ts`, 0 écart). Seul champ changé : `calculatriceIndispensable` (liste des variantes ajoutées
  qui en ont besoin).
- **Variantes ajoutées** (EN FIN de catalogue ; tirage libre de l'adaptateur et des `?code=` inchangé ; l'appli en tire une
  une fois sur trois ; socle d'écrans `DefinitionEcrans` + `AppMixte56`, sauf 56gen58 voie 1) — outils communs
  `generateurs56/outilsLimites56.ts` (valeur exacte, valeur arrondie, limite ± ∞, ensemble, liste, « n'existe pas »,
  fonction de x avec sin / cos / tan / √ / |…| comparée point par point par le MÊME évaluateur que la cible) :
  56gen51 `irr-*` (fonctions irrationnelles du manuel : √(x² + 4) − √(x² − 4), −1 − 2x + √(4x² − 2x), √((4x + 1) ⁄ (2x + 3)),
  (3 − x) ⁄ √(x² − 2x) et leurs familles ; conditions (choix jugé), valeurs qui annulent, domaine) ; 56gen52 `etagesTrigo`
  (tan(ax + b), cos²(x ⁄ k), sin²(ax + b), 1 ⁄ (ax + b)², 1 ⁄ √x, (ax + b)³, √(ax − b) ; nombre d'étages annoncé, toute
  décomposition juste acceptée sauf un étage « x », ordre inverse signalé ; chaîne des valeurs en x₀ au millième en radians,
  mode Degré signalé ; manuel : sin²(3x − 1) en 1,2 → 2,6 → 0,516 → 0,266) ; 56gen53 `ctx-ceramiste` (A(x) = −0,01x² + 9x + 52,
  V = 2,1A + 3 : A(8) = 123,36, V ≈ 262,06 €, (V ∘ A)(x)), `ctx-gaz` (V(t) = V₀ − kt², p = 5 432 ⁄ V ; pression double à
  t = √(V₀ ⁄ (2k)), manuel √10 ≈ 3,16 s ; volume nul signalé) et `ctx-imagesH` (h = √(ax + b) : trois images dont une qui
  n'existe pas, valeurs exactes) ; 56gen54 `paires-*` (2x² − 1 et 1 ⁄ x : f ∘ g, g ∘ f, f ∘ f, g ∘ g = x sur ℝ \ {0} ; x² et
  √x : x sur [0 ; +∞[, |x| sur ℝ ; ax + b et √x ; trois étages √(k ⁄ (x + c)), manuel ]−4 ; +∞[ ; valeurs interdites
  irrationnelles écrites exactement, ±√2 ⁄ 2) puis `image-*` = « domaine par l'image » de 5gen62 (tirage importé ; textes,
  vérification, corrigé et adaptateur COPIÉS dans `composerFonctions/domaineParImage/`, renvois point 2, deux phrases
  raccourcies ; une définition « aiguillée » `mixte56.ts` sert les deux natures) ; 56gen55 `racineInverse` (exercice 16 :
  f(x) = p + √(x − h) avec point plein, g(x) = w + k ⁄ (x − v) sur ]v ; +∞[ ; quatre compositions lues, dont f(g(v)) qui
  n'existe pas, et 1 ou 2 « n'existe pas » au total ; valeurs sur le quadrillage) ; 56gen56 `formes-coteFini` (point vide
  d'un côté, AV de l'autre), `formes-tangente` (A tan x + b près de ±π ⁄ 2, AV x = π ⁄ 2 + kπ), `formes-trou` (point vide
  et point plein en a, AH) — figure `grapheSvg` du lot G, limites x → a⁻ ⁄ a⁺ puis asymptotes (choix jugé) ; 56gen57
  `manuel` (polynôme 7x³ − 5x + 2, (x² − 5) ⁄ (x − 2) en 4 = 11 ⁄ 2, (3x² + 7x + 5) ⁄ (x² − 2x − 3) en −1, k ⁄ (x − a)ⁿ pair ou
  impair, (3x² − 5x − 2) ⁄ (x² − 5x + 6) en 2 = −7, (x² − 9) ⁄ (x + 3) en −3 = −6, double simplification
  (x³ + 2x² − x − 2) ⁄ (x² + x − 2), (x² + x − 2) ⁄ (x³ − x² + x − 1) en 1 = 3 ⁄ 2, et leurs familles ; écrans N(a) et D(a),
  situation (choix jugé), fraction simplifiée, limite(s)) ; 56gen58 voie 1 (`moteur/supports56.ts`, catalogue d'origine
  `CATALOGUE_ORIGINE` pour le tirage libre, supports EN FIN) : « 0 · ∞ = 0 », « limite = f(p) » en un pôle, sin u ⁄ u → 0
  en 0, signe de xⁿ en −∞ ; groupe à verdict `groupe_erreur` étendu aux douze supports.
- **Écarts au plan** : 56gen53 — « l'étage intermédiaire sort du domaine » est une variante (`ctx-imagesH`), les autres
  « n'existe pas » restant aux variantes d'origine (≈ 40 %) ; 56gen55 — graphes de l'exercice 16 REFAITS (fonctions dont les
  lectures tombent sur le quadrillage) plutôt que copiés ; 56gen56 — « deux AV » déjà couvert par la copie (2va-*).
- **Mesuré** (outils du dossier de travail `c56-limites/D1` : `copier.mjs`, `copier62.mjs`, `identite.ts`, `identite-norm.ts`,
  `collecteur.ts`, `reponses.ts`, `parcours.cjs`, `docs.cjs`) : collecteur, 300 tirages par famille ajoutée (22 familles,
  6 600 tirages, + 120 de « domaine par l'image ») — réponses RECALCULÉES depuis les seules données de l'instance jugées
  justes, réponse modifiée fausse, option fausse refusée, illisible → `parse_error`, KaTeX strict de tous les textes
  (écran, aides, pièges, corrigé, papier, barème), barème = 4, aucune notation clavier / NaN / point décimal / phrase de
  plus de 25 mots : 0 anomalie ; 56gen55 : 1 « n'existe pas » 144 fois, 2 « n'existe pas » 156 fois ; 56gen58 : supports
  ajoutés tirés 998 fois sur 3 000 par l'appli. Playwright (build de test, `vite preview`, iPhone 13 clair et 1 280 px
  sombre, chaque variante ajoutée par `?code=` — passe juste puis passe fausse : illisible sans tentative, réponses fausses
  jusqu'à la réponse révélée, « Nouvel exercice » — ; variantes d'origine et « domaine par l'image » : ouverture) :
  122 parcours, 0 défaut (0 erreur console, scrollWidth = largeur, aucun « $ », « [[ », NaN, `.katex-error`, numéro de
  chapitre). Documents réels (évaluation 2 séries calculatrice interdite / autorisée, une et deux colonnes, + aménagée +
  corrigé + grille + Word copie / corrigé / grille ; feuille + aménagée ; variantes ajoutées puis variantes d'origine) :
  38 HTML, 0 `.katex-error`, 0 formule coupée, 0 débordement à 820 et 1 280 px (à 680 px, la page A4 de 794 px dépasse
  la fenêtre pour tous les documents, comme au chantier D1 des fonctions trigonométriques). Défaut de la 4h retrouvé tel
  quel dans la copie (non corrigé, identité) : `construireAvecCombos("racineSurFraction+fractionSousRacine")` (5gen3 et
  56gen54) échoue pour 1 graine sur 3 000 (« impossible d'obtenir une instance non dégénérée »).
## 5e (6h), « Limites et asymptotes », chantier D2 — copies enrichies 56gen59–56gen65 (04/12/2026)

- **Copies** (`copier.mjs` du chantier D1 trigo repris dans le dossier de travail `c56-limites/D2`, option `--force=` pour
  copier un fichier partagé : 92 fichiers, en-tête « Copie 5e (6h) de … ») : 56gen59 ← 5gen64 (`generateurs56/limitesConjuguee`),
  56gen60 ← 5gen21 (`asymptoteOblique`, profils `profilsEvaluationLimites20-21.ts` forcés pour les libellés), 56gen61 ← 5gen66
  (`tableauLimitesGraphique`), 56gen62 ← 5gen65 (`fonctionAsymptotes`), 56gen63 ← 5gen23 (`limitesContexte`), 56gen64 ←
  5gen24 (`etudeComplete`), 56gen65 ← 5gen42 (`quizLimitesAsymptotes`, banque forcée). En-tête « 5e (6h) — Entraînement » /
  « Limites et asymptotes ». **Identité avant enrichissement** (`identite.ts`, 60 graines × tirage libre + chaque variante
  d'origine) : 2 880 tirages, instance ET sorties papier identiques à la 4h ; après enrichissement, instances toujours
  identiques (2 880 / 2 880 : codes 0–n et tirage libre de chaque adaptateur inchangés). Alias provisoires du registre
  remplacés ; regroupements = ceux de la 4h (56gen59, 60, 62, 64).
- **Notation y = mx + p** (décision du professeur, 04/12/2026) dans les écrans, aides, messages, corrigés, barèmes, papier et
  libellés du panneau : 56gen60 (coefficients m et p, formules de Cauchy m = lim f(x)/x, p = lim [f(x) − mx], cases
  « Pente m ≠ ±1 » / « Ordonnée à l'origine p ≠ 0 »), 56gen64 (écrans « m = … », « p = … », « Ordonnée à l'origine de
  l'asymptote (p) »), 56gen63 (club : pente m de l'asymptote), 56gen61 (aides et corrigé), 56gen62 (forme oblique écrite
  f(x) = mx + p + c/(x − r) : AV x = r, champs r, m, p), quiz (29 affirmations). Saisies : « m = 2 », « p = −3 »,
  « y = 2x − 3 » acceptées (préfixe ignoré par `lireLimite` / `retirerMembreGauche`). La forme homographique (ax + b)/(x + d)
  de 56gen62 garde ses lettres (pas une asymptote oblique).
- **Renvois au cours** : module `generateurs56/coursLimitesEtAsymptotes.ts` (`COURS_*_56` : formes 7, réel 8, infini 9,
  conjuguée 10, oblique 12, lecture 14, contexte 15, étude 16 — point 15 découpé par R4) à la place des `COURS_*` de la 4h ;
  littéraux « (cours, point n) » des copies remis aux numéros 6h.
- **Variantes ajoutées** (EN FIN de catalogue, tirage libre de l'adaptateur et des codes = celui de la 4h, l'appli tire la
  nouveauté par `genererExercice56genNLibre` ; applis du socle avec `premierExercice` pour le `?code=`) :
  56gen59 `differenceCoefficient` (F : √(qx² + ax + c) − √(qx² + bx + d), q ∈ {2, 3, 5, 6, 7} → (a − b)/(2√q), limite
  partielle 2√q écrite exactement, `partiellesL`) et `quotientRacines` (G : (√(x + p) − n)/(√(x + r) − k) en a, deux
  conjuguées demandées — échangées refusées avec message —, simplification par x − a, limite k/n) (1/3) ; 56gen60
  `sommeCauchy` (f = mx + p + c/D(x) DONNÉE en somme, D = x − k ou kx, six ordres de termes ; écrans « via les limites »,
  aides et corrigé terme à terme, forme de profil `sommeCauchy-degre1`) (1/4) ; 56gen61 `ahAo` (asymptote horizontale d'un
  côté, oblique de l'autre ; ligne « f(x) − (mx + p) » du tableau limitée au côté oblique ; deux champs « en −∞ / en +∞ »,
  côtés échangés refusés avec message) (1/5) ; 56gen62 `deuxAV` (f = k + n/((x − r)(x − s)), manuel ex. 22 c : r et s dans
  un ordre libre, k, n, f(x), limite à droite de r ; figure à trois branches) (1/5) ; 56gen64 `manuel` (f₁, f₂, f₆, f₇, f₈,
  f₁₁ de l'exercice « À la limite ? », construites par les règles du tirage ; le corrigé estime f(100) et f(−100) par
  l'asymptote et compare à f) (1/5).
- **Quiz 56gen65** : 15 thèmes dans l'ordre des points — six NOUVEAUX de 20 affirmations (10 vraies / 10 fausses, vérification
  rapide) : `operationsComposition` (dont 8 reprises de la banque 5gen39), `definitionsFormelles`, `sandwichComparaison`,
  `droiteAcheveeComposee`, `limitesTrigonometriques`, `fonctionsIrrationnelles` ; neuf thèmes 4h de 35. Banque
  `BANQUE_QUIZ_LIMITES_ET_ASYMPTOTES` (appli ET `lib/banquesVraiFaux.ts`), 18 lignes `QUIZ_THEMES_EVALUATION_PILOTE` ;
  `nombreExercices` = taille réelle du thème.
- **Registres** : adaptateurs 56gen59–64 (`versionPapier`), union `IdGenerateurPilote`, pilote (binome-conjugue 59,
  asymptotes-cauchy 60, lecture-graphique 61–62, contexte-etude 63–64 ; 56gen64, etudeComplete et piegesClassiques à
  rattacher à l'id du point « Étude complète » après la découpe), cartes des points 10, 12, 14, 15 et du quiz réécrites.
- **Écarts au plan** : 56gen63 sans nouveau contexte (citerne, photocopies 0,03 €, club x/4, revue, gaz parfait, parachute :
  modèles à coefficients décimaux ou familles nouvelles, hors des écrans copiés) ; 56gen59 racines cubiques (option) non
  faites ; 56gen60 « à droite / à gauche » non distingué (même droite des deux côtés pour une rationnelle ; traité par
  56gen61 `ahAo` et 56gen74) ; 56gen61 « limite finie d'un seul côté, point vide » non fait ; 56gen64 : estimation de
  f(±100) dans le corrigé seulement (pas d'écran) ; f₁₀ et f₁₂ du manuel exclues (dénominateur sans racine, ou 2 − x).
- **Mesuré** (outils du dossier `c56-limites/D2` : `copier.mjs`, `identite.ts`, `collecteur.ts`, `quiz.ts`, `niveaux.ts`,
  `parcours.ts`, `docs.cjs`) : collecteur 300 tirages par variante ajoutée + 30 par variante de chaque adaptateur :
  5 706 écrans / sorties papier, réponses recalculées (limites numériques, données cohérentes, P = (mx + p)D + c, AV, AH, AO
  et signes latéraux des fonctions du manuel), justes acceptées, modifiées refusées, illisible → `parse_error`, KaTeX strict,
  aucune notation clavier, NaN, point décimal ni ancienne notation : 0 anomalie. Quiz : 435 affirmations, sans doublon,
  KaTeX strict, sessions complètes sans répétition. Niveaux (niveau · min) : 56gen59 F et G 3 · 10 ; 56gen60 somme 1 · 7 ;
  56gen61 ahAo 2 · 6 ; 56gen62 deuxAV 3–4 · 12 ; 56gen64 manuel 3–5 · 12–22. Playwright (build de test, iPhone 13 clair et
  1 280 px sombre, `?code=` de chaque variante ajoutée parcourue avec les bonnes réponses, variantes d'origine ouvertes,
  quiz : quatre thèmes complets) : 76 parcours, 0 erreur console, scrollWidth = largeur, aucun « $ », « [[ »,
  `.katex-error`, numéro de chapitre ni « y = ax + b ». Documents réels (serveur Vite de contrôle, `construirePlan` → `genererDocumentsDepuisPlan` : évaluation 2 séries calculatrice autorisée — 56gen59–64, toutes leurs variantes, vrai/faux de trois thèmes nouveaux — et interdite, + aménagée + corrigé + grille + Word copie / corrigé ; feuille + aménagée) : 18 HTML, 0 `.katex-error`, 0 débordement réel ni formule scindée à 680 / 820 / 1 280 px (`debord.cjs`, 54 rendus) ; séries de même longueur (51 / 51).
## 5e (6h), « Limites et asymptotes » — 56gen71–56gen74 (nouveaux, notés, chantier E2, 04/12/2026)

Socle d'écrans du 5e (`AppEcransTrigo` + `DefinitionEcrans`, SANS modification : champs à trois tentatives, choix fermés
jugés ✗ / ✓ en une tentative (`bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`), `parse_error` / `approchee`
SANS tentative, corrigé « comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`). Applis
`5e-6h/App56gen71–74.tsx` (en-tête « 5e (6h) — Entraînement » / « Limites et asymptotes »). Code propre :
`generateurs56/{limiteComposee,discussionParametre,limitesTrigo,asymptotesIrrationnelles}/` (`index.ts` types + générateur
+ fonction numérique pour les contrôles, `format.ts` textes, `definition.ts`, `verification.ts`, `corrigeDetaille.ts`,
`exportEvaluation.ts` sur `commun56/adaptateurEcrans56.ts` : données + UNE consigne, écrans = « Étape n » du corrigé).
Module commun `generateurs56/communLimitesCalcul/outils.ts` : valeurs de limites `Valeur` (nombre exact, `PLUS_INF`,
`MOINS_INF`, `PAS_DE_LIMITE` = NaN) avec leur KaTeX ; lecture `lireValeurLimite` (`lireLimite` du 5e ch. 4 lot G :
fractions, √, π, « +∞ », « inf », « plus l'infini », préfixe « lim … = » ; en plus « pas de limite », « n'existe pas »,
« aucune », « ∄ » et « 0⁺ » / « 0+ » lus 0) ; `approcheeValeur` (décimal proche d'une valeur exacte : sans tentative) ;
expression en r `lireExpressionR` (`evaluerExpressionGenerale` avec la variable r, comparée en cinq valeurs du bon signe) ;
`polyL`, `angleL`, sinus / cosinus exacts des angles remarquables ; `sousL` / `limL` : fractions en `\tfrac` sous « lim »
(un `\dfrac` y était démesuré). Asymptote oblique notée **y = mx + p** (décision du professeur). Renvois « (cours, point n) »
(6, 7, 8, 9, 10, 11, 12, 13). Typographie : jamais « 0⁄0 » collé dans un texte — HarfBuzz met les chiffres autour de « ⁄ »
(U+2044) en fraction et l'écran affichait « % » (« Quand a-t-on % ? ») ; écrire « 0 ⁄ 0 » (espaces) ou du KaTeX.
Registres : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`), union `IdGenerateurPilote`,
`GENERATEURS_EVALUATION_PILOTE` (`regles-calcul`, `binome-conjugue`, `limites-trigonometriques`,
`asymptotes-irrationnelles`, processus 2), `REGROUPEMENTS["56gen71"…"56gen74"]` ; cartes aux emplacements réservés de
`partie-calculer.ts` (points 7, 10, 11) et `partie-asymptotes.ts` (point 13). Aucun `calcul` (la calculatrice ne donne
ni la limite ni la discussion) : tirés « interdite » ET « autorisée ».
- **56gen71 « Limite d'une fonction composée »** (point 7 ; th. 4.25, ex. 17 série 7 j, ex. 24). Variantes `racine`
  (√(R(x)) en ±∞, R de degrés égaux → a/d choisi pour que √(a/d) soit exact — 2, 3/2, √2, √3/3… — ou numérateur de
  degré 3 → +∞ une fois sur trois), `trigo` (sin / cos de (nπx + c)/(dx + e) → angle remarquable, ou de k/x, kπ/(x − b)
  → 0), `unCote` (√(N/((x − p)(x − q))) ou k/√(…) en p : u tend vers +∞ d'un côté, −∞ de l'autre ; côté tiré à parts
  égales AVANT les nombres), `theoreme` (f : x sin(1/x), k/x en ±∞, (x² − a²)/(x − a), sin x / x ; g : affine ou
  (y² − β²)/(y − β) — le théorème s'applique —, ou g « point déplacé » (c si y ≠ β, d en β) et g « saut » — il ne
  s'applique pas ; verdict tiré à parts égales AVANT la famille). Écrans : décomposition h = g ∘ f (choix : la bonne,
  l'ordre inversé, un « morceau » — g qui dépend encore de x, ou l'expression intérieure écrite deux fois —, ordre tiré),
  limite de u, limite de h ; unCote : limites de u en p⁻ et p⁺, côté où h existe (choix), limite ; theoreme : limite de f,
  hypothèses (choix « oui » / « non : g n'a pas de limite en β » / « non : f n'a pas de limite »), limite de g(f(x)) ou
  « pas de limite » (sans le théorème : x sin(1/x) vaut 0 en 1/(kπ) → pas de limite ; k/x ne vaut jamais 0 → c ;
  « saut » et f d'un seul côté de 0 → d ou c). Définition du cours (définition B, x = β compris) : g « point déplacé »
  n'a pas de limite en β. Messages : ordre inversé, racine du numérateur seul, limite de h donnée pour u, π oublié,
  calculatrice en degrés, sinus / cosinus échangés, côtés échangés, racine négative, f(x) = β infiniment souvent.
  Papier : « On considère la limite … » + « Calcule cette limite en écrivant la fonction comme une composée g ∘ f. »,
  « … près de x = p » + « De quel côté de ce nombre la fonction h est-elle définie ? Calcule sa limite de ce côté. »
  (regroupés), theoreme : f, g et « Peut-on appliquer … ? Justifie, puis calcule cette limite si elle existe. » (seul).
  Niveaux : racine / trigo 2 · 8 (méthode imposée par l'énoncé), unCote 4 · 8 et theoreme 4 · 8 (méthode 1, piège 1)
  dans les deux verdicts.
- **56gen72 « Discuter une limite selon un paramètre r »** (point 10 ; ex. 18 a, b). Variantes `rationnelle`
  ((px − qr)/(c(x − a)(x − b)) en a : r₀ = pa/q, limite p/(c(a − b)) pour r = r₀, ±∞ selon le côté et le signe de
  pa − qr sinon ; écrans r₀, cas critique, r > r₀ et r < r₀ — deux champs chacun) et `racine` ((r ± √(x² + r²)) /
  (±(√(x² + m²) − m)) en 0, quatre combinaisons de signes à parts égales, m de 1 à 6 : forme 0 ⁄ 0 pour r ⩽ 0 ou r ⩾ 0
  (choix parmi cinq ensembles), limite −s·m/r tapée comme une expression en r (toute écriture équivalente), puis r = 0
  et l'autre signe : la même infinie). Ex. 18 c et d non repris (cinq cas, r à l'intérieur de la racine : trop long pour
  un écran par cas). Messages : signe de r₀, fraction inversée, x confondu avec r, « ±∞ » pour le cas critique, facteur
  restant oublié, même limite des deux côtés, signe du numérateur pris constant, r = 0 oublié, √(r²) = r pour r < 0.
  Papier : « Soit r un nombre réel. On considère la limite … » + « Discute cette limite selon la valeur de r. »
  (regroupé). Niveaux : rationnelle 4 · 10, racine 4 · 8.
- **56gen73 « sin x ⁄ x et limites trigonométriques »** (point 11 ; synth. 23, ex. 21). Variantes `quotient`
  (k sin(ax)/(bx), tan(ax)/(bx), sin(ax)/sin(bx) en 0 : réécriture en (constante)·sin u ⁄ u choisie parmi trois —
  constante inversée, sin(ax) = a sin x ou « on simplifie les x » —, limite remarquable, conclusion), `unMoinsCos`
  ((1 − cos(ax))/(bx), /(bx²) → a²/(2b), /sin(bx) : produit (1 − c)(1 + c) choisi parmi sin², cos², (1 − c)², 1 ;
  1 + cos → 2 ; conclusion), `cotes` (k/sin x en jπ, k/cos x et k tan x en ±π/2, 3π/2, kx/(tan x + 1) en −π/4, 3π/4 :
  numérateur, signes du dénominateur à gauche / à droite parmi quatre, deux limites infinies), `infini` (k sin(ax)/(bx)
  → 0, cos(a/x) → 1, sin(a/x) → 0, x + k sin x → ±∞, (ax + cos x)/(bx) → a/b : outil choisi — sandwich, composée,
  comparaison, limite remarquable — puis limite). Messages : calculatrice en degrés (c·π/180), constante oubliée ou
  inversée, « sin 0 ⁄ 0 = 0 », facteur 1/(1 + cos) oublié, côtés échangés, signe du numérateur, « sin u ⁄ u → 1 » en
  l'infini (piège dans les données : piège 1 pour k sin(ax)/(bx) en ±∞), « pas de limite » parce que sin oscille.
  Papier : « On considère la limite … » + « Calcule cette limite (angles en radians). » ; cotes : « … près de x = α » +
  « Calcule les limites de f à gauche et à droite de ce nombre (angles en radians). » (regroupés). Niveaux : quotient
  et unMoinsCos 3 · 8, cotes 4 · 8, infini 2 · 6 (3 · 6 pour sin(ax)/(bx)).
- **56gen74 « Asymptotes d'une fonction irrationnelle »** (point 13 ; synth. 22, ex. 19 série 2, ex. 20). Variantes
  `affineRacine` (αx + β + s√(c²x² + dx + e) : en +∞, √ ≈ cx + d/(2c), en −∞, √ ≈ −cx − d/(2c) ; sept fois sur dix AH
  d'un côté et AO de l'autre — synth. 22 ex. 2 —, sinon deux AO de pentes différentes ; radicande (cx − p₁)(cx − p₂)
  — domaine ]−∞ ; r₁] ∪ [r₂ ; +∞[ — ou Δ < 0 — ℝ) et `quotientRacine` ((αx + β)/√(x² − k²) ou (αx + √(x² + e))/√(x² − k²),
  synth. 22 ex. 3 : numérateur JAMAIS nul en ±k — pas de « 0 ⁄ 0 » fantôme, l'erreur du manuel —, AV x = k à droite et
  x = −k à gauche, AH différentes en +∞ et −∞). Écrans : domaine (choix, ordre tiré : bonne réponse, [r₁ ; r₂], bornes
  exclues, ℝ ; ou ℝ, [0 ; +∞[, ]0 ; +∞[ ; ou bornes ±k comprises, ]−k ; k[, ℝ ∖ {−k ; k}), limites en +∞ et −∞
  séparées, Cauchy (m, p) du côté (des côtés) sans AH ; quotient : limites en k⁺ et (−k)⁻, puis en ±∞. Messages :
  « |x| = −x en −∞ » (même réponse des deux côtés, pente α ± c échangée), limites échangées, ∞ − ∞ sans conjuguée,
  p = β (terme d/(2c) oublié), « 0 ⁄ 0 » annoncé alors que le numérateur ne s'annule pas, signe d'une racine. Papier :
  la fonction + « Détermine le domaine de f, puis les équations de toutes ses asymptotes, en distinguant +∞ et −∞. »
  (regroupé). Niveaux : 4 · 8 (deux AO : 4 · 10), quotient 4 · 8.

Mesures (dossier de travail `scratchpad/c56-limites/E2` : `collecteur.ts`, `saisies.ts`, `parcours.mjs`, `docs.mjs`,
`apercu.ts`) : collecteur 300 tirages par variante (3 600) — KaTeX strict de toutes les consignes, options, aides, réponses,
corrigés, énoncés papier, barèmes et lignes regroupées ; 0 notation clavier / NaN / point décimal / tiret pour « − » /
majuscule d'insistance / signes doublés ; chaque étape du corrigé a « Ce qu'on utilise », « Calcul » (chaque ligne avec une
relation) et « Résultat », une lettre par écran ; réponses justes tapées comme un élève (« (2)/(3) », « √(5) », « π/6 »,
« −∞ », « pas de limite », « −5/r ») acceptées sans approchée ni message ciblé, fausses refusées, toute option fausse
refusée, illisible → `parse_error` ; barème = 4 ; niveau jamais provisoire ; contrôles numériques indépendants (h en
±10⁶, signes de u en p ± 10⁻⁷ et côté, limite critique et signes en r₀ ± 1, cas 0 ⁄ 0 en trois valeurs de r, f en
10⁻⁵ / α ± 10⁻⁷ / ±10⁷, écart f − (mx + p) < 10⁻⁴ en ±10⁶, racines du radicande, AV et AH) : 0 anomalie ; verdicts :
theoreme applicable 145 / 300, unCote à droite 160 / 300, r₀ positif 153 / 300, quatre signes de `racine` 70 à 82 ;
regroupement 3 300 / 3 300 hors théorème ; `?code=` déterministe (30 graines × libre + chaque variante). Saisies
(`saisies.ts`, 33 cas + 9 expressions en r : « ∞ », « +inf », « moins l'infini », « N’existe pas », « sqrt(3)/2 »,
« 1/3π », « lim = 3/2 », « 0+ », « 0,866 » approchée, « −3r » faux) : 0 écart. Parcours réels (build de test, iPhone 13
clair dsf 3 et 1 280 px sombre, `?code=` de chaque variante, passe fausse — aides, illisible sans tentative, trois réponses
fausses ou choix faux puis réponse révélée — et passe juste) : 48 parcours, 0 défaut (scrollWidth = largeur, 0 erreur
console, 0 `.katex-error`, 0 « $ », champs vides au nouvel exercice). Documents réels (évaluation 2 séries + aménagée +
corrigé + grille + Word copie / corrigé / grille, calculatrice interdite et autorisée, une et deux colonnes ; feuille +
aménagée, une et deux colonnes ; deux exercices par variante) : 20 HTML, 6 Word non vides, 0 `.katex-error`, 0 débordement
ni formule coupée à 680 (impression) / 820 / 1 280 px, 22 lignes regroupées par document (24 exercices moins les deux
« théorème »).
## 5e (6h), « Limites et asymptotes » — 56gen66–56gen70 (nouveaux, notés, chantier E1, 04/12/2026)

Convention de dossier du chantier D (`5e-6h/App56genN.tsx`, code propre dans `5e-6h/generateurs56/<nom>/` : `index.ts`
types + générateur, `ui/format.ts` textes, `ui/definition.ts` contrat `DefinitionEcrans`, `moteur/verification.ts`,
`corrigeDetaille.ts`, `exportEvaluation.ts` avec le profil). Socle d'écrans `AppEcransTrigo` SANS modification (choix
fermés jugés ✗ / ✓ par `bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`, champs à trois tentatives, illisible /
`approchee` / `aReprendre` SANS tentative, corrigé « comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`).
Papier : `commun56/adaptateurEcrans56.ts` (énoncé = données + UNE consigne sans verdict, écrans = étapes du corrigé). En-tête
« 5e (6h) — Entraînement » / « Limites et asymptotes ». Renvois « (cours, point n) » (1, 3, 5, 6, 7). Module commun
`generateurs56/communRbarre56/` : `index.ts` (tirages ; limites dans ℝ̄ `Lim` — réel non nul, 0, 0⁺, 0⁻, ±∞ — et leurs
écritures `limL` « 0^{+} » ; lecture `lireLim` : « +∞ », « inf », « plus l'infini », « −∞ », fractions, √, « 0⁺ » / « 0+ »
lu 0, préfixe « lim … = » retiré ; `nExistePas`, `aucun`) et `ecriture.ts` (polynômes `polyL`, monômes, binômes x − a,
point de la limite). Formes « k ⁄ 0⁺ », « ∞ − ∞ » écrites SANS guillemets dans KaTeX (`\text{« }` n'est pas strict),
comme la 4h. Cartes posées aux emplacements réservés (points 1, 3, 5, 6, 7) ; registres : `registry.ts`,
`EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts` (sections
`domaine-operations`, `limite-reel`, `definition-formelle`, `sandwich-comparaison`, `regles-calcul` ; processus 2, 1, 2, 2, 1),
`REGROUPEMENTS["56gen69"]` et `["56gen70"]`. `chapitresFonctionnels.ts` reste au chantier D1 (ligne commentée).
- **56gen66 « Opérations sur les fonctions : domaine et zéros »** (point 1, Appliquer ; manuel synth. 3, ex. 1, 15).
  Variantes `domaines` (ex. 1 : dom f = [a ; b], dom g = [c ; d] — chevauchement ou inclusion —, deux zéros chacun, SANS les
  expressions ; opération tirée au tiers ; un zéro commun une fois sur deux, tiré AVANT les nombres ; au moins un zéro dans
  la partie commune) — écrans domaine (ensemble) puis zéros (liste ou « aucun » ; pour f + g, choix fermé : « les zéros
  communs en sont ; pour les autres, on ne peut pas savoir », pièges « zéros de f et de g » — faux : en un zéro de f seul,
  f + g = g ≠ 0 — et « exactement les zéros communs ») ; `expressions` (ex. 15 : f = x + α, g = k ⁄ x, h = √x, i = x³ − m³ ;
  combinaison f + g — racines entières r, s : α = −(r + s), k = rs —, f · g, f ⁄ h, f · h, g · h, i ⁄ f) — expression
  (comparée en six points du domaine), domaine, zéros (solution hors du domaine rejetée : f ⁄ h avec −α < 0, f · h) ;
  `graphes` (fig. 27–29 : deux fonctions affines par morceaux, nœuds aux abscisses paires et pentes paires → valeurs
  entières à toutes les abscisses entières de [−4 ; 4] ; (f + g)(a), (f · g)(b), (f ⁄ g)(c) ; g(c) = 0 une fois sur trois,
  tiré AVANT les courbes : « n'existe pas »). Domaine lu par `ensemblesReels.lireEnsemble` après `normaliserEnsemble`
  (« ℝ₀ », « R0 » → ℝ ∖ {0}, « ℝ⁺ », « ℝ₀⁺ ») ; crochet fermé sur un infini : à reprendre. Figure `construireSvgFonction`
  (f bleu plein, g orange en pointillés, légende sous le graphique, quadrillage d'une unité), écran = papier. Papier :
  « Détermine le domaine et les zéros de f · g. Justifie. » (somme : « … Que peut-on dire de ses zéros ? Justifie. »),
  « Écris l'expression de (f + g)(x), puis détermine son domaine et ses zéros. », « Calcule (f + g)(0), (f · g)(4) et
  (f ⁄ g)(−3), s'ils existent. » ; pas de regroupement (données ou figure propres). Profil : `forme` = variante +
  opération / combinaison, aucun `calcul`. Niveaux : domaines 2 · 6 (les deux verdicts), expressions 3 · 8, graphes 2 · 8.
- **56gen67 « Limite en un réel : suites et tableaux »** (point 3, Connaître ; expl. 4, 6, 7, 10, synth. 6–8, ex. 3).
  Variantes `reel` (verdict « la limite existe » tiré à parts égales AVANT la fonction : même signe (px + q) ⁄ (x − a)² → ±∞
  des deux côtés, point vide (x − a)(x + p) ⁄ (x − a) ; ou signes opposés (px + q) ⁄ (x − a), saut défini par morceaux ;
  images de a ∓ 10⁻ⁿ, n = 1, 2, 3, EXACTES par des formules sans perte — (pa + q)·10²ⁿ + ps·10ⁿ… ; écrans image manquante
  f(a − 0,001), limite à gauche, à droite, existence), `infini` (images de ±10ⁿ arrondies à 10⁻⁴ avec les zéros ;
  (px + q) ⁄ (x + r), (px + q) ⁄ (x² + r), (px + q) ⁄ (|x| + r) — deux asymptotes horizontales différentes —, (x² + q) ⁄ (x + r) ;
  f constante d'un côté exclue ; écrans f(1 000) arrondi, limites en +∞ et −∞, asymptotes horizontales une / deux / aucune),
  `deuxSuites` (expl. 10 : f(x) = b + mx + cos(π ⁄ x), suites 10⁻ⁿ → b + 1 et 3·10⁻ⁿ → b − 1 ⁄ 2 — 10ⁿ = 6k + 4 —, images
  exactes ; écrans limite de chaque suite, existence : « non, deux suites, deux résultats »). Tableau de données de l'écran
  (texte : « − », virgule, espaces des milliers), sur papier en KaTeX `array` (donc repris en Word) à DEUX colonnes x | f(x)
  (en ligne, sept colonnes débordaient d'une colonne de la mise en page à deux colonnes, de 3 à 178 px), f au-dessus du
  tableau dans UNE formule affichée après une phrase sans formule (`fragmentsEnteteHtml` n'affiche en bloc que si tout ce
  qui précède est du texte : sinon le tableau restait collé au texte). Image exacte attendue
  (reel) : décimal arrondi proche refusé SANS tentative ; infini : tout arrondi au moins à 10⁻⁴ accepté, plus court et proche
  refusé SANS tentative. Profil : `forme` = variante (jamais la famille, qui dit le verdict) ; `calcul: 'calculatrice'`
  pour `infini` seulement. Lectures (limites de chaque côté, de chaque suite) ; niveaux reel 2 · 8 (les deux verdicts),
  infini 3 · 9, deuxSuites 2 · 6.
- **56gen68 « Définition ε–δ : trouver δ pour un ε donné »** (point 5, Appliquer ; expl. 11, synth. 10, ex. 6). Variantes
  `affine` (mx + p, |m| ∈ {2, 3, 4, 5, 10}, δ = ε ⁄ |m|), `oscillante` (b + k(x − a) sin(1 ⁄ (x − a)) ou cos, comme
  l'exploration 11, |f(x) − b| ≤ |k||x − a|), `infinie` (c ⁄ (x − a) en a⁻ ou a⁺, seuil B, δ = |c| ⁄ B ; lettre B comme le
  marqueur du point 5), `infini` (b + c ⁄ x en ±∞, r = |c| ⁄ ε). Écrans : définition (choix parmi quatre énoncés mélangés :
  quantificateurs échangés, rôles ε ⁄ δ échangés, implication inversée ; pour les limites infinies : inégalité du mauvais
  sens, condition des deux côtés ; à l'infini : x < r, écart > ε), constante k de l'écart, δ (ou r) pour une marge numérique,
  δ (ou r) en fonction de ε (ou B). **TOUT δ strictement positif ≤ δ_max (tout r ≥ r_min) est juste** : vérification, pas
  égalité ; la formule est essayée pour six marges (7 à 10⁻⁵, ou B de 0,5 à 3·10⁸). Lecture : préfixe « δ = », « δ ≤ »,
  « r ≥ » retiré ; ε tapé « ε », « eps », « epsilon » (bouton ε) ; B ou b. Messages ciblés : δ = ε, ε multiplié par k,
  fraction à l'envers, formule constante, arrondi d'un cheveu trop grand (« arrondis vers le bas, ou garde la fraction »).
  Placeholders neutres (« un nombre strictement positif », « une formule avec ε ») : un exemple chiffré tombait parfois sur
  la réponse. Papier : « Écris la définition de lim… = b. Pour ε = 0,01, trouve un nombre δ > 0 qui convient, puis donne δ en
  fonction de ε. » (marge dans la consigne : pas de regroupement). Profil `forme` = variante (+ côté), aucun `calcul`.
  Niveau 3 · 10 partout.
- **56gen69 « Théorème du sandwich »** (point 6, Appliquer ; synth. 13, expl. 13, ex. 8, 17 série 6). Variantes `reel`
  (verdict tiré à parts égales AVANT les nombres : b + k(x − a)ⁿ T(c ⁄ (x − a)), n = 1 ou 2, sandwich concluant ; ou
  b + k T(c ⁄ (x − a)), bornes de limites différentes, aucune conclusion), `infini` (b + k T(px) ⁄ x en ±∞, ou b + k T(px)),
  `comparaison` (mx + k T(px) en ±∞, th. 4.21). Écrans : encadrement obtenu depuis −1 ≤ T ≤ 1 (choix parmi quatre : le bon
  et trois erreurs de calcul — facteur oublié ou inventé, valeur absolue oubliée pour x − a ou pour x < 0, b ou k oublié,
  multiplié au lieu de divisé par x —, mélangés), limites des deux bornes (deux champs), conclusion (« même limite : f aussi »,
  « limites différentes : pas de conclusion », « T oscille donc pas de limite » — piège —, « moyenne » ; comparaison : f tend
  vers ±∞ / 0 / rien). Papier : « Détermine cette limite à l'aide du théorème du sandwich, si c'est possible. Justifie. »
  (comparaison : « … à l'aide d'un encadrement de f(x) ») ; regroupé (ligne « lim f(x), avec f(x) = … »). Profil : `forme` =
  variante (+ côté), jamais le verdict ; niveau 3 · 8 dans les deux verdicts.
- **56gen70 « Opérations dans ℝ̄ et formes indéterminées »** (point 7, Connaître ; synth. 14, tableaux 10–12, expl. 14).
  Variantes `somme`, `produit`, `quotient` (lim f et lim g parmi réel non nul, 0, 0⁺, 0⁻, ±∞ ; règles `operer` des tableaux
  du cours ; k ⁄ 0 sans signe exclu ; verdict « forme indéterminée » tiré à parts égales AVANT les limites, paire tirée dans
  la classe) — écrans nature (choix), puis la limite (champ) ou « que peut-on dire ? » (0 toujours, 1 toujours, n'existe
  jamais, ou « il faut transformer les expressions » ✓ ; corrigé : deux exemples de même forme, deux limites) ;
  `technique` (dix gabarits : (x² − a²) ⁄ (x − a), deux facteurs communs, quotients et polynômes à l'infini, √(x + c) − √x,
  √(x² + cx) − x, (x − a)·p ⁄ (x² − a²), calcul direct, k ⁄ (x − a)²) — écrans forme (∞ − ∞, 0 · ∞, ∞ sur ∞, 0 sur 0,
  aucune), technique (direct, factoriser, plus haut degré, conjuguée), limite ; corrigé avec contrôle numérique. Papier :
  « Détermine lim(f(x) + g(x)) si les règles du cours le permettent ; sinon, nomme la forme indéterminée obtenue. » ;
  « Détermine cette limite. Précise la forme obtenue et la technique utilisée. » ; regroupé (une consigne par opération, le
  point de la limite reste dans la ligne). Profil `forme` = opération ou « technique|réel / infini ». Niveaux 2 · 6
  (opérations, les deux verdicts), 3 · 8 (technique).

Mesures (dossier de travail `c56-limites/E1/outils` : `collecteur.ts`, `reponses.ts`, `saisies.ts`, `parcours.cjs`,
`capture.cjs`, `docs.cjs`, `controle-docs.cjs`, `apercu.ts`) : collecteur 300 tirages par variante (5 100) : KaTeX strict de
toutes les consignes, options, aides, réponses, corrigés, énoncés papier, barèmes, lignes regroupées ; aucune notation
clavier, NaN, point décimal, tiret pour « − », signes doublés, coefficient 1 écrit ni majuscule d'insistance ; chaque étape du
corrigé a « Ce qu'on utilise », « Calcul » (chaque ligne avec une relation), « Résultat » et UN « Piège », une lettre par
écran ; options distinctes à l'écran ; réponses justes tapées comme un élève (et, pour 56gen68, un δ plus petit, une formule
plus petite) acceptées sans « à reprendre », « approchée » ni message ciblé ; fausses refusées ; illisible → `parse_error` ;
contrôles indépendants (domaines balayés au demi-entier, zéros recalculés, images exactes comparées à l'évaluation directe,
limites latérales en a ± 10⁻⁷ et en ±10⁷, δ_max vérifié sur 200 points de chaque côté et pas maximal dépassé pour les
affines, encadrement vrai en 300 points, limites des bornes, résultat recalculé par les règles, limite de l'expression
« technique » évaluée près du point) : 0 anomalie ; barème = 4 ; niveau jamais provisoire, constant dans chaque verdict ;
regroupement 56gen69 et 56gen70 reconnu 100 % ; `?code=` 440 / 440 reproductibles. Verdicts (300 par variante) : 56gen66
zéro commun 52,0 %, quotient existant 66,7 % (visé ⅔) ; 56gen67 existe 51,7 % ; 56gen69 concluant 50,3 / 47,0 % ; 56gen70
forme indéterminée 45,7 / 46,3 / 51,0 %. Écritures variées (`saisies.ts`, 70 cas : ℝ₀, R0, ℝ \ {0}, réunions, crochet fermé
sur ∞ à reprendre, « x = −4 ou x = −3 », « {…} », « ∅ », « impossible », « plus l'infini », milliers espacés, arrondi court
sans tentative, « 0⁺ », « eps/4 », « 0,25ε », « δ ≤ ε/4 », « 3/b », « x/4 » illisible, formule constante refusée) : 0 écart.
Playwright (build de test, `parcours.cjs`, iPhone 13 clair dsf 3 et 1 280 px sombre, ouverture par `?code=` de chaque
variante, passe « juste » et passe « fausse » — illisible sans tentative, réponses fausses jusqu'à la réponse révélée) :
68 / 68 parcours sans défaut (0 erreur console, scrollWidth = largeur, aucun « $ », « [[ », NaN ni `.katex-error`).
Documents réels (`docs.cjs` + `controle-docs.cjs` + `coupees.cjs`, cinq plans : évaluation 2 séries + aménagée + corrigé +
grille, une et deux colonnes, calculatrice interdite / autorisée, deux exercices par variante pour les groupes ; feuille +
aménagée, une et deux colonnes ; Word copie / corrigé / grille) : 28 HTML, 0 élément hors du cadre, 0 formule coupée,
tronquée ou qui dépasse son bloc, 0 `.katex-error` à 680 (impression) / 820 / 1 280 px ; 9 Word non vides. Données d'énoncé
groupées `{f(x)=…}`, `{\lim … = …}` : « f(x) = −1 + 5(x + » se coupait en fin de ligne dans une colonne. Cartes : un lien
par carte vers 56gen66–56gen70 dans les points 1, 3, 5, 6, 7 (iPhone 13, scrollWidth 390, 0 erreur).

## 5e (6h) — Saisie, lot 1 : familles ajoutées remises sur les écrans de leur copie (05/12/2026)

Règle : `.claude/rules/saisie-reponses.md` (« voie 1 »). Périmètre : tableau B-1 de l'audit — 56gen2 `inserer`, 56gen8
`koch`/`sierpinski`, 56gen12 `instable`, 56gen30 `degres`/`partage`, 56gen31 `inscrit`, 56gen32 `terrainJeu`/`fragmentPlat`,
56gen34 `manuel`, 56gen36 `oscillogramme`, 56gen39 `b2`/`donnee`/`roueForaine`, 56gen51 `irr-*`, 56gen52 `etagesTrigo`,
56gen54 `paires-*`/`image-*`, 56gen55 `racineInverse`, 56gen56 `formes-*`, 56gen57 `manuel`.

- **Mécanisme** : `AppMixte56` reçoit l'option `voie1 = { rendreEcran, definitionEcran?, texteSaisie? }` ; la nouvelle
  variante est alors rendue par `commun56/AppVoie156.tsx` (cadre des applis copiées : en-tête, puces, « Ce qu'on sait
  déjà », `SelecteurVarianteDev` sous l'en-tête) avec le moteur `sessionEcransTrigo` importé (le socle `AppEcransTrigo`
  n'est pas touché, lot 2). `rendreEcran` (fichier `generateurs56/<nom>/ecrans<Famille>56.tsx`) monte les écrans de la
  copie ; le contexte fournit énoncé, aides, tentatives, lecture (`illisible`, `approchee`, `aReprendre`, `cible`),
  `valider` et `cloreSurChoix` (choix fermé faux à l'intérieur d'un écran de champ — « N'existe pas / Existe » de 5gen4,
  « Aucune asymptote » de 5gen22 : l'écran se clôt tout de suite, comme dans la copie).
- **Écrans** : `commun56/ecransVoie1.tsx` — `ecranChamps` (= `EcranSaisieLimites`, même DOM que les écrans de champ des
  copies : « étiquette KaTeX = [champ] », « ex : … », pied commun), `EcranChoixColonne` (choix à phrases longues, comme
  `EtapeQCMClassique`), `EcranListeValeurs` (« x = » + « + Ajouter une valeur »), `EcranEnsembleVoie1`
  (`EnsembleReelGuideBuilder`) ; conversions `guideVersTexte` / `guideVersLignes` (ensemble construit → texte lu par
  `lireEnsemble` / lignes lues par `lireEnsembleSaisi`, bornes en fractions exactes). Copies montées telles quelles avec des
  props FACULTATIVES (absentes : écran d'origine inchangé) : `EtapeTrouverQ` (`surMesure`), `EtapeDecompositionFonction`
  (`surMesure`), `EtapeQuestionComposeeGraphique` (`surMesure`), `EtapeEquationsAsymptotes` (`surMesure`),
  `EtapeDomaineComposerFonctions` / `EtapeFormuleComposerFonctions` (`enTete`, `aidesSurMesure`).
- **Définitions d'ÉCRAN** (le papier garde la définition d'origine, l'adaptateur n'est pas touché) : 56gen34
  `DEFINITION_MANUEL_ECRAN` (A, ω, φ, b sur quatre écrans) et 56gen39 `DEFINITION_56GEN39_ECRAN`
  (`scinderDefinition` de `commun56/scissionEcrans56.ts` : un écran par champ, statut et message ciblé du champ, corrigé
  de la phase d'origine renuméroté) ; 56gen52 `DEFINITION_TRIGO_DECOMP_ECRAN` (nombre d'étages libre, ≥ 2, sans étage
  « x ») ; 56gen56 `DEFINITION_FORMES_ECRAN` (asymptotes nommées, trois tentatives) ; 56gen57
  `DEFINITION_LIMITE_MANUEL_ECRAN` (limites k ⁄ 0 = choix fermé ±∞). La vérification accepte tout ce qu'elle acceptait.
- **Ce qui change pour l'élève** : plus aucune liste « ; », ensemble tapé, mot « n'existe pas » à taper, rangée de boutons
  ∞ / ∪ / ℝ / « / », consigne dans le placeholder ni « ex. : » dans ces familles ; messages d'illisible de la copie
  (`MESSAGES_ILLISIBLE_TRIG`, `MESSAGES_ILLISIBLE_LIMITES`, `MESSAGES_ILLISIBLE_FONCTIONS`, ceux de 5gen22 pour les
  asymptotes et les limites lues). 56gen56 `formes-tangente` : l'écran de 5gen22 n'a pas de « k » — les quatre asymptotes
  visibles (« AV : x = » −3π/2, −π/2, π/2, 3π/2) ou une ligne « π/2 + kπ » (« pi/2+k*pi ») sont acceptées.
- **Mesuré** : `tsc -b` ; collecteur (`scratchpad/saisie-lot1/outils/collecteur.ts`) 150 tirages par générateur
  (≈ 9 000 écrans) : réponse attendue acceptée par l'écran (conversions comprises), fausse refusée, illisible →
  `parse_error` : 0 anomalie (hors une coïncidence d'angle modulo 2π de la définition d'origine) ; `?code=` + sorties de
  l'adaptateur (4 840 tirages, toutes variantes) identiques à la base 79616a7 ; 30 documents HTML réels (évaluation 2 séries,
  aménagée, corrigé, grille, feuille) identiques à la base (polices embarquées mises à part) ; Playwright (build de test,
  iPhone 13 clair + 1 280 px sombre, 124 parcours justes / faux) : 0 erreur console, 0 débordement, réponses justes
  acceptées, illisible → message au gabarit sans tentative, « Incorrect — tentative 1/3 », réponse révélée.

## 5e (6h) — Saisie, lot 2 : socle d'écrans, nouveaux générateurs, familles B-3 (05/12/2026)

Règle : `.claude/rules/saisie-reponses.md` (section « Socle d'écrans » et décisions du 05/12/2026). **Le papier n'est pas
concerné** : seul l'écran change ; tout ce que lit l'adaptateur (`consigne`, réponses, corrigé, barème, tirages) est intact.

- **Socle** (`EtapeEcransTrigo`, `ecransTrigo.types.ts`, `sessionEcransTrigo.ts`, `AppEcransTrigo`) : étiquette à gauche
  (`field field-inline`), unité dans l'étiquette, `raccourcis` supprimés (→ `aideSaisie`), modes `liste` / `existence` /
  `limite` / `ensemble`, choix en grille, `consigneEcran` (consigne d'ÉCRAN ; le papier lit toujours `consigne`),
  `cloreEcran`. Chaque mode transmet la chaîne que la vérification lisait déjà (liste jointe par « ; », « n'existe pas »,
  « +∞ », texte d'ensemble) : `diagnostiquer` inchangé (sauf 56gen18 : lignes d'intervalles converties par
  `lignesVersTexte` avant la lecture d'origine).
- **Définitions d'ÉCRAN** (le papier garde la définition d'origine) : 56gen47 `DEFINITION_FORME_SINUS_ECRAN`, 56gen48
  `DEFINITION_SON_ECRAN`, 56gen50 `DEFINITION_OSCILLO_ECRAN` (un paramètre par écran, `scinderDefinition` + textes par écran),
  56gen74 `DEFINITION_IRRATIONNELLE_ECRAN` (asymptote oblique tapée « y = mx + p », jugée sur m et p).
- **Mesuré** : `?code=` + sorties de l'adaptateur de TOUS les générateurs 5e (4h), 5e (6h), 6e (6h) (300 générateurs, 24 972
  tirages, toutes variantes) identiques à la base ec19dec ; documents HTML réels (évaluation 2 séries, aménagée, corrigé, grille,
  feuille) des 44 générateurs 5e (6h) touchés : chapitres « Fonctions trigonométriques » et « Limites et asymptotes » identiques
  (22/22) ; « Nombres réels et suites » (8 documents) diffère d'un tirage à l'autre AUSSI entre deux passages du même code
  (ordre des sections non reproductible de l'outil), l'égalité des sorties de l'adaptateur couvre ces générateurs ; collecteur
  (145 applis du socle, 40 tirages, ≈ 18 000 écrans, mêmes graines base / lot 2) : aucun écran où la réponse attendue était
  acceptée avant et ne l'est plus, illisible toujours refusé, choix fermés à une seule bonne option ; contrôles d'ensembles
  (56gen46, 56gen66, 56gen18) : 1 743 justes, 0 anomalie ; Playwright (build de test, iPhone 13 clair + 1 280 px sombre, 61 générateurs : les 44 de 5e (6h) sur le socle et un
  échantillon de 5gen55–76 et 6gen100–162, toutes variantes, passes juste / fausse) : 1 171 parcours, 0 erreur console,
  0 débordement, aucune étiquette au-dessus du champ, aucun bouton d'insertion, réponses justes acceptées, illisible → message
  au gabarit sans tentative, « Incorrect — tentative 1/3 », réponse révélée ; 80 écrans dont l'outil ne sait pas reconstruire la
  réponse (intervalles de 5gen55, ensemble tapé de 5gen59, relation de 5gen60, heure de 56gen49…) ne sont parcourus qu'en partie ;
  un défaut réel corrigé (56gen23 à 1 280 px : la racine KaTeX d'une option débordait sur l'option voisine,
  `overflow: hidden` sur les options) puis 180 parcours sans défaut ; écrans copiés hors socle (56gen4, 7, 9, 10, 33, 35, 40 ; 5gen50–52) :
  156 ouvertures sans défaut.

## 5e (4h) et 6e (6h) — Saisie, lot 3 : générateurs agents (05/12/2026)

Règle : `.claude/rules/saisie-reponses.md` (Historique, « lot 3 fait »). **Le papier n'est pas concerné** : seul l'écran change
(définitions d'ÉCRAN, `consigneEcran`, placeholders, messages, modes de saisie) ; l'adaptateur lit les mêmes fonctions.

- **Socle** : 6gen144–147 et 6gen152–155 passent sur `AppEcransTrigo` (`ui6e/ecransExp.types.ts` réexporte le contrat du
  socle) ; copie `AppEcransExp` / `EtapeEcransExp` / `sessionEcransExp` retirée.
- **Définitions d'ÉCRAN** (le papier lit la définition d'origine ou les `format….ts`) : 5gen54 `DEFINITION_PHI_HORS_EXTREMUM_ECRAN`,
  5gen57 `DEFINITION_RELEVES_SINUSOIDE_ECRAN`, 56gen38 / 56gen41 `…_ECRAN` (A, b, ω sur trois écrans) ; 5gen74
  `DEFINITION_GRAPHIQUE_DERIVEE_ECRAN` (un ensemble construit par écran, listes d'abscisses) ; 6gen154 (domaine, image construits) ;
  `avecEnsemblesConstruits` (6gen144, 152, 157, 158, 159) et définitions de 5gen58, 5gen59, 5gen62 (+ copie 5e (6h)), 56gen74.
- **Mesuré** : `?code=` + sorties de l'adaptateur de 426 générateurs (5gen, 56gen, 6gen et gen de 4e ; 32 868 tirages, toutes
  variantes) identiques à la base 4637226 ; collecteur (153 applis du socle, 200 tirages, ≈ 98 000 écrans, mêmes graines) : aucun
  écran juste avant et faux après, illisible toujours refusé (70 527 / 70 527), ensembles construits justes 4 213 / 4 213 (base :
  419 réponses attendues non reconstruites par l'outil sur les anciens écrans tapés), exemples des placeholders jamais jugés justes
  dans les générateurs 5gen / 6gen touchés ; `npm run build` passe (28 pages pré-rendues) ; Playwright (builds de test base / lot 3,
  iPhone 13 clair + 1 280 px sombre, 24 écrans cibles atteints en épuisant les écrans précédents + 6 modèles du professeur) : 0 erreur
  console, 0 débordement horizontal. Captures : `scratchpad/saisie-lot3/captures/`.

## 5e (4h), 5e (6h) et 6e (6h) — Saisie, lot 4 : décisions du professeur du 05/12/2026

Règle : `.claude/rules/saisie-reponses.md` (Historique, « lot 4 fait »). **Le papier n'est pas concerné** : seul l'écran change.

- **Définitions d'ÉCRAN** (le papier lit toujours la définition d'origine ou les `format….ts`) : 56gen46
  `caracteristiquesTrigo/ui/definitionEcran.ts::DEFINITION_ECRAN_CT` (le papier garde `DEFINITION_CT`, ses choix et ses consignes) ;
  5gen60 / 5gen63 : `definitionComposeePoint.ts` / `definitionComposeeDiagonale.ts` ne servent qu'à l'écran (deux écrans, existence +
  valeur ensemble) — l'adaptateur lit `formatComposeePoint.ts` / `formatComposeeDiagonale.ts` (trois questions, inchangées) ;
  6gen157 : écran « variations » en boutons par intervalle, le papier garde la phrase des variations ; coniques et lieux
  6gen123–143 : placeholders et `consigneEcran` seulement.
- **Vérification modifiée** (seul l'écran juge des réponses ; le papier n'en dépend pas) : `6e-6h/moteur6e/lectureLieuxLotH2.ts::proportionnelle`,
  écart relatif au lieu d'absolu (6gen142 acceptait n'importe quelle équation « … = 1 » avec a = 60, b = 80).
- **Mesuré** : sorties de l'adaptateur et `?code=` de 426 générateurs (32 868 tirages, toutes variantes) identiques à la base
  3d561a4 ; collecteur (153 applis, 200 tirages, ≈ 100 000 écrans) : aucun écran juste avant et faux après, illisible toujours
  refusé (73 237 / 73 237), ≈ 108 000 exemples tapés — aucun jugé juste, aucun illisible ; contrôles dédiés de 5gen60, 5gen63,
  6gen157 et 56gen46 (16 392) ; `npm run build` passe (28 pages pré-rendues) ; Playwright (iPhone 13 clair + 1 280 px sombre) :
  0 erreur console, 0 débordement, parcours « Bonne réponse » pour 5gen60, 5gen63 (existe / n'existe pas), 6gen157, 56gen46.
  Captures : `scratchpad/saisie-lot4/captures/`.

## 5e (6h) — Continuité, 56gen75–81 (nouveaux, notés, chantier GÉNÉRATEURS, 06/12/2026)

Convention de dossier du chantier D (`5e-6h/App56genN.tsx`, code propre dans `5e-6h/generateurs56/<nom>/` : `index.ts`
types + générateur + fonction numérique pour les contrôles, `format.ts` textes, `definition.ts`, `verification.ts`,
`corrigeDetaille.ts`, `exportEvaluation.ts` sur `commun56/adaptateurEcrans56.ts`). Socle d'écrans `AppEcransTrigo` SANS
modification, écrans à la façon du professeur (`saisie-reponses.md`) : étiquette KaTeX à gauche, « ex : » hors tirages
(contrôlé), messages au gabarit, une tentative sur un choix (`bonneOption` ✗ / ✓, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`),
trois sur un champ, illisible / approchée SANS tentative, deux niveaux d'aide (propriété du cours, puis posée pour l'instance,
jamais la réponse), corrigé « comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`. En-tête « 5e (6h) —
Entraînement » / « Continuité ». Chapitre `continuite` référencé par son slug (`CH_56_CONTINUITE` du registre) : le fichier de
chapitre et les cartes `entrainement` sont au chantier COURS. Module commun `generateurs56/communContinuite/` (`coursPoint`
« (cours, point n) », `casesL` définition par morceaux, `substPoly` x remplacé par un nombre, conclusion « continue / non
continue en a » à quatre options dans l'ordre des critères — continue, a ∉ dom, pas de limite, limite ≠ image —, messages
ciblés et explications partagés par 56gen75 et 56gen77). Registres : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_56`
(`versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts` (sections `continuite-reel` ×2, `critere-epsilon-delta`,
`partie-entiere`, `valeurs-intermediaires` ×2, processus 2), `QUIZ_THEMES_EVALUATION_PILOTE` (un thème par point, les pièges
avec le point 5), `banquesVraiFaux.ts` (`continuite`), `chapitresFonctionnels.ts` (feuilles et évaluations générées
localement), `REGROUPEMENTS["56gen75"|"56gen76"|"56gen78"|"56gen79"]`. `CHAPITRES_ENONCES_VERIFIES` laissé au chantier COURS.
- **56gen75 « Continue en a ? »** (point 1 ; ex. 1, 4, exploration 2). Variantes `morceaux` (deux polynômes, ou √(x + s) à
  droite, ligne fermée « x ⩽ a » / « x ⩾ a » tirée ; verdict continue / pas de limite tiré AVANT), `pointIsole` (quotient
  simplifiable, k(x² + m), sin(kx) ⁄ (mx), q·x·sin(1 ⁄ x) ; ou sin(1 ⁄ x), cos(1 ⁄ x) sans limite ; f(a) = c égal ou non à la
  limite ; verdicts continue 40 % / limite ≠ image 40 % / pas de limite 20 %), `horsDomaine` (quotient simplifiable, k ⁄ (x − a),
  k ⁄ (x − a)², sin(kx) ⁄ (mx) en 0). TROIS écrans toujours : f(a) (« N'existe pas / Existe », comme 5gen4), limites à gauche et
  à droite (comme 5gen20 : finie tapée « ex : 2,5 », ±∞ et « la limite n'existe pas » par boutons), conclusion (quatre options).
  Messages : mauvaise ligne (« ⩽ » / « ⩾ »), f(a) donné pour la limite, côtés échangés, « bornée donc limite », dénominateur
  nul, 0 ⁄ 0 pris pour ∞, sin(kx) ⁄ x pris égal à 1. Papier : la fonction et le réel + « La fonction f est-elle continue en a ?
  Justifie à l'aide de la définition. » (regroupé : « Dans chaque cas… »). Niveau 3 · 8 dans TOUTES les variantes (piège 1
  partout : en `horsDomaine` la limite peut exister sans f(a) — sinon la feuille trahissait le verdict « domaine » par un 2).
- **56gen76 « Rendre f continue : le paramètre »** (point 1 ; ex. 5). Variantes `lineaire` (k·a·x + p ⁄ q·x + m·a : 0 solution
  ⅓ — même coefficient de a, égalité impossible — ou 1), `quadratique` ((ax)² + u·a ⁄ v·a·x + w : 0 (Δ < 0), 1 (racine double),
  2 entières, ou 2 irrationnelles (p ± q√m) ⁄ d comme le manuel), `sinus` (a·x² + a² + t·a, ou a·x² + t·a, ⁄ (a·x + m)·sin(nx) ⁄ x
  en 0 : limite m·n). Nombre de solutions tiré AVANT les nombres. Écrans : f(c) et lim_{x→c⁺} f(x) en fonction de a
  (expressions en a, comparées en six valeurs ; x écrit = faux ciblé), l'équation (« ex : 2a^3 − 1 = 5a » ; juste si membre de
  gauche − membre de droite est un multiple non nul de T(a) ; sans solution, toute égalité impossible est équivalente), les
  valeurs (« Aucune valeur / Au moins une valeur » + un champ par valeur « a = », « a₁ = », « ex : 7/9 », √ accepté, décimal
  proche d'une racine irrationnelle refusé SANS tentative). Messages : lignes échangées, (a·c)² = c·a², limite de sin(nx) ⁄ x
  prise égale à 1 ou à 0, valeur manquante, signe. Papier : « Détermine la ou les valeurs du paramètre a pour lesquelles f est
  continue en c, s'il y en a. » (regroupé, c dans la ligne). Niveau 4 · 8 partout.
- **56gen77 « La partie entière »** (point 4 ; synth. 4, ex. 4 f). Variantes `E` (E(x) = k, continuité de E) et `D`
  (E(px + q) = k avec p ∈ {2, 3, −1}, continuité de D(x) = x − E(x)) ; a entier ou non tiré à parts égales AVANT. Écrans : trois
  parties entières (décimal positif, décimal NÉGATIF — piège du manuel —, kπ ou ±√n ; « ex : 47 »), l'équation (ensemble
  construit avec `EnsembleReelGuideBuilder` — bornes rationnelles, pas de mode exact ; crochets jugés), limites à gauche et à
  droite en a (comme 5gen20), conclusion (options de 56gen75 avec E ou D). Papier : définition de E (et de D) + « Calcule …,
  résous …, … est-elle continue en a ? Justifie. » (pas de regroupement). Niveau 3 · 9 (images = lecture).
- **56gen78 « Valeurs intermédiaires et Bolzano »** (point 5 ; th. 5.5, 5.6, fig. 3, ex. 9, 10). Variantes `bolzano`
  (polynôme et f(a)·f(b) < 0 ½, polynôme et même signe ¼, f NON continue ¼ : m + k ⁄ (x − d) avec |m| < |k| ou saut d'une
  fonction par morceaux, SANS zéro dans ]a ; b[ — contrôlé), `valeurK` (g = f − k ; ¾ / ¼), `intersection` (h = f − g ; ¾ / ¼).
  Écrans : (se ramener à un zéro : choix entre g = f − k, f, f + k, f(k) ; ou h = f − g, f·g, f + g, f ⁄ g, ordre tiré), images
  aux bornes (entiers), continuité sur [a ; b] (choix), signe du produit (choix), conclusion (« il existe au moins un c… »,
  « le théorème ne permet rien d'affirmer », « aucun zéro », « exactement un »). Papier : « À l'aide du théorème de Bolzano,
  que peux-tu affirmer sur … dans ]a ; b[ ? Justifie. » (trois formes regroupées, l'intervalle dans la ligne). Niveau 3 · 10
  (bolzano) et 3 · 12, constant dans chaque verdict (`sansCharge`).
- **56gen79 « Dichotomie »** (point 5 ; exploration 3, ex. 8). Variantes `polynome` (x⁵ + x³ + c, x³ + x + c, x³ + 2x + c,
  x⁷ + x + c, croissantes : un seul zéro dans [n ; n + 1], jamais près d'un entier) et `trigo` (cos x − x, 3 − tan x sur
  [1 ; 1,5], 2 sin x − x, cos x − x², x + sin x − 1, cos x − 2x, radians) ; une fois sur cinq (tirée AVANT) le cas
  « impossible » de l'ex. 8 d (x⁴ + x² + c, x⁶ + 3x² + c, 2x⁴ + x² + c, x² + 1 + ∛(x²), 2 ou 3 + sin x / cos x : f > 0). Écrans :
  images aux bornes (exactes, ou au centième pour trigo), « Peut-on commencer ? » (oui / même signe / pas continue), deux pas
  (milieu m, signe de f(m) et nouvel intervalle par boutons propres au champ — mode `boutons`), nombre de pas pour une amplitude
  < 10⁻ᵖ (p = 2, 3, 4), valeur approchée (toute valeur à moins de 10⁻ᵖ du zéro) ; cas impossible : images, « commencer ? »,
  zéros de f (« aucun : f(x) > 0 pour tout x » contre « aucun car f(a)·f(b) > 0 » — remarque 3 —, « intervalle plus petit »,
  « plus de pas »), puces fixes à six (`nombrePuces`). |f(m)| > 10⁻⁴ exigé (pas d'ambiguïté à la calculatrice). Papier : « Si
  c'est possible, détermine par dichotomie un zéro de f à 0,01 près. Sinon, justifie. » (même consigne dans les deux verdicts ;
  regroupé par précision). `calcul: 'calculatrice'`, `calculatriceIndispensable: true`. Niveau 5 · 14 dans les deux verdicts
  (`criteresDifficulte` fixe : cinq transformations + une lecture, `sansCharge`).
- **56gen80 « Trouver δ pour ε »** (point 2 ; synth. 2, ex. 6) — copie adaptée de 56gen68 (`epsilonDelta` → `deltaContinuite`) :
  critère 5.2 (|x − a| < δ ⇒ |f(x) − f(a)| < ε, « ∀x ∈ dom f »), variantes `affine` (δ = ε ⁄ |m|), `constante` (k = 0, TOUT δ > 0,
  toute formule positive), `carre` (x² + p en a ≠ 0 : |x + a| < 2|a| + 1 si |x − a| < 1, δ = min(1 ; ε ⁄ (2|a| + 1)) ; juste :
  tout δ ⩽ √(a² + ε) − |a|). Écrans : critère (choix parmi quatre : quantificateurs, rôles, implication), constante k, δ pour
  ε = 0,01…, δ en fonction de ε (« min(1 ; eps/5) » et « min(1, …) » lus ; six marges de 7 à 10⁻⁵). Exemples hors réponses :
  « ex : 0 » pour la constante (tout δ > 0 y est juste), « ex : 7eps − 1 » (négatif pour les petites marges). Messages : δ = ε,
  ε multiplié par k, « min » oublié, formule négative ou constante. Papier : « Écris le critère de continuité de f en a. Pour
  ε = …, trouve un nombre δ > 0 qui convient, puis donne δ en fonction de ε. » (marge dans la consigne : pas de regroupement).
  Niveau 3 · 10.
- **56gen81 « Vrai ou faux : continuité »** — copie de la mécanique du quiz 56gen65 (`quizContinuite/`), banque propre de 96
  affirmations (six thèmes : un par point + pièges classiques, 8 vraies et 8 fausses chacun), vérification rapide seulement
  (`quiz-generators.md`), `nombreExercices` = taille réelle du thème.

Mesures (dossier de travail `scratchpad/c56-continuite/generateurs/` : `outils/collecteur.ts`, `verif.py`, `outils/parcours.mjs`,
`outils/docs.mjs`) : collecteur 300 tirages par variante (4 800) — KaTeX strict de toutes les consignes, étiquettes, options,
aides, réponses, corrigés, énoncés papier, barèmes et lignes regroupées ; 0 notation clavier / NaN / point décimal / tiret /
majuscule d'insistance ; corrigé : une lettre par écran, « Ce qu'on utilise », « Calcul » (chaque ligne avec une relation),
« Résultat », un « Piège » ; 28 739 réponses justes tapées de plusieurs façons (« f(−1) = 3 », fraction, √, membres échangés,
équation ×(−2), autre δ plus petit, √(a² + ε) − |a|, « min(1, epsilon/k) »…) acceptées sans approchée ni message ciblé ;
fausses refusées ; illisible → `parse_error` ; exemple du placeholder jamais juste et toujours lisible ; barème = 4 ; niveau
jamais provisoire ; `?code=` 660 / 660 ; contrôles numériques indépendants (limites en a ± 10⁻⁷, verdict recalculé, continuité
pour chaque a solution et discontinuité hors solution, E par `floor`, crochets aux bornes, images aux bornes, aucun zéro dans
le contre-exemple, zéro et nombre de pas, δ du cours vérifié sur 401 points et δmax dépassé) : 0 anomalie ; Python (`verif.py`,
960 tirages relus) : racines de T, parties entières et ensembles en `Fraction`, images, zéros par bissection, nombre de pas,
δ : 0 écart. Erreurs du manuel recalculées : p. 188 rem. 4 (5.5 et 5.6), ex. 8 b (x = 1 exactement), ex. 8 d (≥ 1, aucune
racine), ex. 8 a ≈ −1,2824, 8 c ≈ 1,2490, 8 e ≈ 0,7391, exploration 3 ≈ −0,8376, ex. 9 ≈ −0,5544, ex. 10 ≈ ±0,6905, ex. 5 a
(3 ± √73) ⁄ 8. Playwright (build de test, iPhone 13 clair dsf 2 et 1 280 px sombre, `?code=` de chaque variante ×2, réponse
JUSTE donnée par l'interface — « Existe », boutons ±∞, « Au moins une valeur » + « + Ajouter une valeur », constructeur
d'ensembles, boutons de champ, choix —, passe illisible sur le premier écran à champs ; quiz : un thème entier, 16 / 16) :
66 parcours, 255 écrans validés, 0 défaut (0 erreur console, scrollWidth = largeur, 0 `.katex-error`, 0 « $ »). Documents
réels (évaluation 2 séries + aménagée + corrigé + grille + Word copie / corrigé / grille, calculatrice interdite et autorisée,
une et deux colonnes ; feuille + aménagée, une et deux colonnes ; deux exercices par variante + trois vrai/faux) : 20 HTML,
6 Word non vides, 0 `.katex-error`, 0 débordement ni formule coupée à 680 / 820 / 1 280 px, 18 à 21 lignes regroupées.

## 5e (6h), « Dérivées et applications », chantier D1 — copies enrichies 56gen82–56gen91 (07/12/2026)

- **Copies** (119 fichiers, `copier.mjs` du dossier de travail `c56-derivees/D1`, repris de `c56-limites/D1`) : 56gen82 ← 5gen26
  (`generateurs56/definitionDerivee`), 56gen83 ← 5gen28 (`tangentes`), 56gen84 ← 5gen73 (`lectureTangente`), 56gen85 ← 5gen27
  (`fonctionDerivee`), 56gen86 ← 5gen75 (`derivabilite`), 56gen87 ← 5gen29 (`etudeLocale`), 56gen88 ← 5gen34 (`extremaBornes`),
  56gen89 ← 5gen25 (`association`), 56gen90 ← 5gen30 (`lectureGraphiqueDerivees`), 56gen91 ← 5gen74 (`graphiqueDerivee`). En-tête
  « 5e (6h) — Entraînement » ⁄ « Dérivées et applications » ; crochets `__debug56genN`. Alias provisoires du registre remplacés ;
  adaptateurs dans `EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`) ; union `IdGenerateurPilote` ; `generateursPilote.ts`
  (sections `nombre-derive`, `equation-tangente` ×2, `regles-derivation`, `points-non-derivables`, `extremums-etude-locale` ×2,
  `concavite-inflexion`, `lecture-graphique-fprime` ×2 ; processus de la 4h : 1 pour 56gen84, 2 pour 56gen86 et 56gen91, 3 pour
  56gen88) ; regroupements = ceux de la 4h (56gen82, 83, 85, 87, 90) ; **chapitre activé** dans `chapitresFonctionnels.ts`.
  Descriptions des dix cartes réécrites (phrases courtes, variantes ajoutées nommées).
- **Identité** (`identite.ts`, 60 graines × (tirage libre + chaque variante d'origine), 5 040 tirages) : instance ET sorties papier
  (énoncé, énoncé papier, corrigé, brève, barème, profil, critères, regroupement) identiques à la 4h AVANT les enrichissements ;
  APRÈS, identiques une fois normalisés les renvois « (cours, point n) » et, pour 56gen86, le verdict « point de rebroussement »
  ajouté à la liste de l'énoncé papier et à la règle du corrigé (`identite-norm.ts`, 0 écart).
- **Renvois au cours** remis à la numérotation 6h (16 points) : constantes LOCALES aux corrigés à la place des `COURS_*` importés de
  `ui5e/corrigeDerivees1|2` — définition 1, tangentes 2, dérivées usuelles 3, règles 4 (dont « dérivable donc continue »), chaîne
  5, nombres dérivés à gauche ⁄ à droite et points non dérivables 6, signe de f′ 7, extremums et étude locale 8 (ex-points 5 et 10
  de la 4h), concavité 9, lecture graphique 10.
- **Profils revus pour la Casio Graph Math+** : aucun `calcul: 'exacte'` dans les dix copies (déjà retirés en 4h) ; la Graph Math+
  donne f′(a) numérique (d⁄dx) mais la démarche est demandée partout : rien à changer. 56gen88 garde `calculatriceIndispensable`.
- **Variantes ajoutées** (EN FIN de catalogue, sur les ÉCRANS de la copie — voie 1 ; tirage libre de l'adaptateur et des `?code=`
  = celui de la 4h ; l'appli tire la nouveauté par `genererExercice56genNLibre`, un `?code=` libre rejoue le tirage d'origine) :
  56gen82 `racineLineaire` (1⁄4 ; f(x) = k√(px + c), p de 2 à 5, pa + c = s² — exercice « utiliser la définition » du manuel,
  √(2x + 6) en 5 → f′(5) = 1⁄4 ; famille « racine » avec un facteur `p` FACULTATIF, types locaux `definitionDerivee/core/types56.ts` ;
  taux k·p ⁄ (√(ph + s²) + s) ; message de forme propre) ; 56gen84 `penteFine` (1⁄4 ; pente de t en tiers ou en quarts, B à trois
  ou quatre carreaux de A ; ≈ deux tiers des tirages acceptés ont une pente négative) ; 56gen86 `absolueCarre` (c|x² − r²| + b en
  ±r, demi-pentes ∓2|a|c — exploration 11), `rebroussement` (c√|x − a| + b : taux −c ⁄ √(−h) et c ⁄ √h) et `produitAbsolue`
  (c(x − a)|x − a| + mx + p : dérivable, f′(a) = m) (1⁄3, un tiers chacune) — verdict « point de rebroussement » (cours, point 6)
  proposé pour TOUTES les variantes (sinon l'option trahirait la variante), messages ciblés du verdict, corrigé et figure (deux
  branches, demi-tangente verticale commune) ; 56gen91 `affine` (1⁄5 ; f′(x) = k(x − h), f parabole : un extremum, convexe ou
  concave sur ℝ, aucun point d'inflexion — dérivées −2x et 2x − 1 de l'exercice « à chaque fonction, sa dérivée »).
- **Écarts au plan** (§ 3.1, enrichissements « proposés ») : 56gen82 — « borne du domaine » (√(2x + 6) en −3) non faite : l'écran
  « limite » de la copie n'a pas de bouton « n'existe pas » ; vitesse instantanée couverte par 56gen99 ⁄ 56gen100. 56gen83 — x² + 5x − 2,
  x²(x + 2) et la double tangence (exercice 47) sont déjà dans les familles d'origine ; √(5x + 3) en 3 (f(3) = 3√2) et
  (1 + sin x) ⁄ (1 + cos x) sortent des écrans (valeurs exactes en nombres entiers). 56gen84 — tangente verticale non faite (écrans
  « f′(a) = » et « y = … ») : couverte par 56gen86. 56gen85 — radicaux et exposants rationnels non faits : un nouveau noyau aurait
  touché une vingtaine d'aiguillages de types partagés avec la 4h ; dérivation des radicaux couverte par 56gen102 (E1). 56gen87,
  56gen88 — non faits : le générateur (`index.ts`) est partagé en 4h avec d'autres générateurs (copie supplémentaire nécessaire),
  l'exercice 43 a des coefficients décimaux (moteur à coefficients entiers) et le point non dérivable de √(x³ + x²) demande un écran
  nouveau (couvert par 56gen105) ; l'exercice 39 (minimum à une borne) est trigonométrique. 56gen89 — l'exercice 11 est déjà la famille
  « graphe ↔ énoncé verbal » ; « trois colonnes » = écran nouveau. 56gen90 — exercice 12 (rebroussement, anguleux sur le graphique) :
  figures nouvelles, non fait. 56gen91 — exercice 24 b (choisir le graphique de f) : écran de choix nouveau, non fait.
- **Mesuré** (outils du dossier `c56-derivees/D1` : `copier.mjs`, `identite.ts`, `identite-norm.ts`, `t82.ts`, `t84.ts`, `t86.ts`,
  `t91.ts`, `parcours.cjs`, `docs.cjs`) : 300 tirages par variante ajoutée (6 variantes, 1 800 tirages) — réponses RECALCULÉES
  indépendamment (dérivée par différences finies, carré parfait sous la racine, limites du taux à 10⁻⁸, coefficients de f′) jugées
  justes à chaque écran, réponse modifiée refusée, facteur p oublié refusé (56gen82), forme non réduite refusée sans tentative,
  illisible → `parse_error`, exemples des champs jamais justes (56gen84), message ciblé pour chaque verdict faux (56gen86), KaTeX
  strict de tous les textes (écran, aides, réponses, corrigé, papier, barème ; 68 400 formules) : 0 anomalie.
  Playwright (build de test `--mode test`, `vite preview`, iPhone 13 clair et 1 280 px sombre ; dix applis, variantes d'origine
  première et dernière et variantes ajoutées ouvertes par `?code=` ; 56gen84 `penteFine` et les trois variantes de 56gen86 :
  passe juste complète — boutons ±∞ du mode `limite`, verdict — jusqu'à « Nouvel exercice », passe fausse — illisible sans
  tentative, réponses fausses jusqu'à la réponse révélée —) : 60 parcours, 0 défaut (0 erreur console, scrollWidth = largeur,
  aucun « $ », « [[ », NaN, `.katex-error` ni numéro de chapitre).
  Documents réels (serveur Vite de contrôle, `construirePlan` → `genererDocumentsDepuisPlan` : évaluation 2 séries calculatrice
  interdite (deux colonnes) ⁄ autorisée, deux exercices par variante ajoutée, + aménagée + corrigé + grille + Word copie ⁄ corrigé ⁄
  grille ; feuille + aménagée, une et deux colonnes ; puis TOUTES les variantes d'origine des dix copies) : 38 HTML, 12 Word non
  vides, 0 `.katex-error`, 0 formule coupée ni tronquée, 0 débordement à 820 et 1 280 px (à 680 px, la page A4 de 794 px dépasse
  la fenêtre pour tous les documents, comme aux chantiers D1 précédents).

## 5e (6h), « Dérivées et applications » — 56gen106–56gen108 (nouveaux, notés, chantier E2, 07/12/2026)

Convention de dossier du chantier D (`5e-6h/App56genN.tsx`, code propre dans `5e-6h/generateurs56/<nom>/` : `index.ts`
types + générateur, `format.ts` textes, `definition.ts`, `verification.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` sur
`commun56/adaptateurEcrans56.ts`). Socle d'écrans `AppEcransTrigo` SANS modification, écrans à la façon du professeur
(`saisie-reponses.md`) : étiquette KaTeX à gauche (« f′(x) = », « x₂ ≈ », « h′ (en cm/s) = »), « ex : » hors tirages
(contrôlé), aperçu KaTeX des expressions, rappel de syntaxe sous le champ, limites comme 5gen20 (finie tapée, ±∞ et « la
limite n'existe pas » par boutons), choix jugés ✗ / ✓ en une tentative (`bonneOption`, `piegeChoixRevele`,
`aidesChoixDeuxNiveaux`), trois tentatives sur un champ, illisible / trop arrondi SANS tentative, deux niveaux d'aide
(propriété du cours, puis posée pour l'instance, jamais la réponse), corrigé « comme au tableau » après chaque réponse,
`?code=` par `genererAvecCode`. En-tête « 5e (6h) — Entraînement » / « Dérivées et applications », renvois « (cours,
point 12 ⁄ 13 ⁄ 16) ». Module commun `generateurs56/communApplicationsDerivees/` : `coursPoint`, `lireFonctionX` (évaluateur
du 6e `expressionExponentielle` — trigonométrie en RADIANS, l'évaluateur du 5e lit sin / cos en degrés —, préfixe « f′(x) = »
retiré, virgule décimale, « sin²x », « sin^2(3x) », « tan⁴x » réécrits avant lecture : l'évaluateur ne lisait pas une
puissance collée au nom de la fonction), comparaison en six points (écart relatif 10⁻⁷), `decimalesEcrites` (trop arrondi).
Registres : `registry.ts` (`CH_56_DERIVEES`), `EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`), union `IdGenerateurPilote`,
`generateursPilote.ts` (`regle-hospital` et `approximation-newton` processus 2, `vitesses-taux-lies` processus 3),
`REGROUPEMENTS["56gen106"|"56gen107"]` ; cartes aux emplacements réservés de `partie-appliquer.ts` (points 12, 13, 16).
- **56gen106 « Règle de L'Hospital »** (point 12 ; synth. 15, expl. 15, ex. 22). Variantes `zeroSurZero` ((xⁿ − aⁿ) ⁄ sin πx
  — ex. 22 b —, (px + sin²x) ⁄ (x² + qx cos x) — synth. 15 ex. 1 —, (√(x + b) − c) ⁄ (x − a), tan(px) ⁄ sin(qx),
  (√2 + 2 cos x) ⁄ (tan²x − 1) en 3π ⁄ 4 — ex. 22 a —, (xᵐ − aᵐ) ⁄ (xⁿ − aⁿ)), `infiniSurInfini` ((p tan x + k) ⁄ (q tan x + m)
  et (tan⁴x + k) ⁄ (tan²x + m) en π ⁄ 2 — synth. 15 ex. 2 —, (px + k tan 2x) ⁄ (qx + m tan 2x) en π ⁄ 4 — ex. 22 h —, k√x + c et
  px + q en +∞), `lateral` (f′ ⁄ g′ → k ⁄ 0 : côtés contraires — (x³ + px) ⁄ (x⁴ + sin²x) de la synth. 15 b, px ⁄ sin²(qx) de
  l'ex. 22 c, (xⁿ − aⁿ) ⁄ (x − a)² — ou même infini des deux côtés — sin(px) ⁄ (qx − sin qx), (xⁿ − aⁿ) ⁄ (x − a)³ — ; verdict tiré
  AVANT, moitié-moitié), `deuxFois` ((1 − cos px) ⁄ (qx²), (cos px − 1) ⁄ sin²(qx), (ax² + b) ⁄ (cx² + dx) en ±∞, racine double
  (x − a)²(x + b) ⁄ ((x − a)²(x + c))). Dans chaque variante, une fois sur cinq (tirée AVANT), le PIÈGE de l'ex. 22 j : une
  expression qui ressemble (signe changé, cos à la place de sin…) mais dont la forme n'est PAS indéterminée (numérateur non
  nul, ou dénominateur non nul : (√2 − 2 cos x) ⁄ (tan²x − 1) donne +∞ à gauche et −∞ à droite, tan(px) ⁄ cos(qx) → 0…).
  Écrans : forme (choix « 0 ⁄ 0 », « ∞ ⁄ ∞ », « pas une forme indéterminée : on calcule directement »), f′ et g′ (deux champs),
  [f″ et g″], limite (un champ) ou limites à gauche, à droite et en a (trois champs, « la limite n'existe pas » sur le
  troisième) ; piège : forme, limites de f et de g, limite. Puces fixes à quatre (`NOMBRE_PUCES`). Messages : dérivée du
  QUOTIENT tapée (détectée numériquement), f′ et g′ échangées, fonction recopiée sans être dérivée, règle de la chaîne, quotient
  à l'envers, côtés échangés, côtés différents ⇒ pas de limite, forme non indéterminée (limites de f et g rappelées). Papier :
  « On considère la limite … (angles en radians). » + « Calcule cette limite, à l'aide de la règle de L'Hospital s'il y a
  lieu. » (même consigne avec ou sans piège ; regroupé, la limite est la ligne). Aucun `calcul` (la calculatrice ne donne
  pas la limite exacte). Niveau constant dans chaque variante (piège compris : `criteresDifficulte` fixe, méthode 1, piège 1,
  `sansCharge`) : 4 · 8 min, 4 · 10 pour `deuxFois`.
- **56gen107 « Méthode de Newton-Raphson »** (point 13 ; ex. 20, formule CORRIGÉE x₂ = x₁ − f(x₁) ⁄ f′(x₁) — le manuel écrit
  f′ ⁄ f). Variantes `polynome` (x³ + px + q à un seul zéro réel loin d'un entier, dont les trois fonctions de l'ex. 20 ; départ
  entier à moins de 1,6 du zéro, suite qui converge en huit pas au plus sans tangente presque horizontale), `trigo`
  (x − cos x, cos x − 2x, 2 sin x − x, x + sin x − 1, x − 2 cos x, cos x − x², 3 sin x − x ; radians), `cycle` (mise en garde de
  l'ex. 20 : f(x) = u³ − 2t²u + 2t³, u = x − s, départ s ou s + t, la suite tourne en rond s → s + t → s ; t = 1, s = 0 donne
  x³ − 2x + 2 depuis 0). Tirage libre 2 ⁄ 5, 2 ⁄ 5, 1 ⁄ 5. Cinq écrans dans tous les cas : f′(x), formule (choix : la bonne, f′ ⁄ f
  — l'erreur du manuel en leurre —, signe +, produit), x₂ puis x₃ au millionième (à 10⁻⁶ près ; x₃ calculé depuis x₂ exact OU
  arrondi accepté ; décimal plus court proche = « trop arrondi » sans tentative), zéro à 10⁻⁴ près (« quand deux valeurs
  successives ont les mêmes quatre décimales ») ou, pour le cycle, conclusion (choix : « la suite tourne en rond… »,
  « x₁ est un zéro », « il suffit de continuer », « f n'a aucun zéro »). Messages : formule inversée, signe, x₂ recopié pour x₃,
  mode radian, x₃ donné pour le zéro, f(x₁) ≠ 0. Corrigé : formule DÉMONTRÉE depuis l'équation de la tangente, pas de calcul
  f(xᵢ), f′(xᵢ), xᵢ₊₁, suite à huit décimales jusqu'aux quatre décimales stables, contrôle f(zéro) ≈ 0 ; cycle : x₃ = x₁,
  f(x₁) ≠ 0, x₄ = x₂. Papier : « On considère la fonction … et le départ x₁ = … » + « Applique la méthode de Newton-Raphson :
  calcule x₂ et x₃ (arrondis au millionième). Si la suite s'approche d'un zéro de f, donne ce zéro à 10⁻⁴ près ; sinon,
  explique ce qui se passe. » (même consigne pour le cycle ; regroupé). `calcul: 'calculatrice'`, `calculatriceIndispensable`.
  Niveau 4 · 12 min dans les trois variantes (quatre étapes + la formule comptée comme lecture, méthode 0, piège 1, nombres 1,
  `sansCharge`).
- **56gen108 « Taux liés : des vitesses qui dépendent l'une de l'autre »** (point 16 ; ex. 28, 35 b, 36). Variantes (contextes)
  `echelle` (x² + y² = L², L de 5 à 25, triplets pythagoriciens ou racines — √91 de l'ex. 36 — ; vitesse du haut quand le pied
  glisse, ou du pied quand le haut descend : signe = sens, moitié-moitié), `entonnoir` (cône pointe en bas, Thalès r = kh,
  k = 1 ⁄ 2, 1 ⁄ 3, 2 ⁄ 3, V = πk²h³ ⁄ 3 ; on vide ou on remplit ; ex. 28 : −40 ⁄ (9π) ≈ −1,415 cm ⁄ s), `hyperbole` (xy = k,
  y′ = −k·x′ ⁄ x² ; ex. 35 b : −6), `ballon` (V = 4πr³ ⁄ 3, on gonfle ou on dégonfle). Trois écrans : relation (choix : la bonne,
  somme, carré oublié, r = h, rayon fixe, rapport non élevé au carré, aire de la sphère…), relation dérivée (choix : la bonne,
  règle de la chaîne oubliée, constante dérivée, valeur de l'instant remplacée AVANT de dériver, produit des dérivées, exposant
  non descendu), valeur (y à l'instant puis la vitesse pour l'échelle et l'hyperbole ; exacte — fraction, √, π — ou décimale
  à un demi-millième ; plus court proche = « trop arrondi » sans tentative). Ordre des options tiré avec l'exercice. Messages :
  signe ≠ sens, grandeur de l'instant à calculer d'abord, et un message par leurre. Papier : la situation et sa question +
  « Réponds en dérivant par rapport au temps une relation entre les grandeurs (valeur exacte, ou arrondie au millième). »
  (contexte propre : pas de regroupement). Aucun `calcul` (valeur exacte acceptée). Niveaux : échelle et entonnoir 5 · 11 min
  (méthode 2 : Pythagore, Thalès), hyperbole et ballon 4 · 9 (méthode 1 : relation donnée ou connue).

Mesures (dossier de travail `scratchpad/c56-derivees/E2/outils` : `collecteur.ts`, `verif.py`, `parcours.mjs`, `docs.mjs`) :
collecteur 300 tirages par variante (3 300) — KaTeX strict de toutes les consignes, étiquettes, options, aides, réponses,
corrigés, énoncés papier, barèmes et lignes regroupées ; 0 notation clavier / NaN / point décimal / tiret / majuscule
d'insistance ; corrigé : une lettre par écran, « Ce qu'on utilise », « Calcul » (chaque ligne avec une relation, au plus neuf
lignes), « Résultat », un « Piège » ; ≈ 21 000 réponses justes tapées comme un élève (dérivées relues depuis le LaTeX du
corrigé — « ((1)/(cos^(2)x)) », « sin^(2)x » —, préfixe « f′(x) = », fraction, √, π, x₂ à huit décimales ou x₃ depuis x₂
arrondi, zéro tronqué, vitesse exacte ou à trois et cinq décimales) acceptées sans approchée ni message ciblé ; fausses
refusées ; illisible → `parse_error` ; exemple du placeholder jamais juste et toujours lisible ; barème = 4 ; niveau jamais
provisoire et constant dans chaque verdict ; `?code=` 420 / 420 ; contrôles numériques indépendants (dérivées f′, g′, f″, g″
contre la dérivée numérique en six points, forme 0 ⁄ 0 ou ∞ ⁄ ∞ en a + 10⁻⁵, limites en a ± 10⁻⁴ / 10⁻⁶ et en ±10⁷, limites
de f et g du piège, x₂ par la dérivée numérique, f(zéro) < 10⁻⁹, quatre décimales stables, x₃ = x₁ du cycle, vitesse des taux
liés par dérivation numérique d'une simulation dans le temps, écriture exacte relue = valeur, signe = sens) : 0 anomalie.
Verdicts : piège 20 à 25 % par variante, côtés contraires ⁄ même infini 44 ⁄ 35 % (+ 21 % de piège), diminue ⁄ augmente 46 à
54 %. Python (`verif.py`, sympy, 280 tirages relus depuis le LaTeX de l'énoncé) : limites (à gauche, à droite, en ±∞), dérivée
de Newton, x₂ et x₃ exacts, zéro (`nsolve`), cycle : 0 écart — il a trouvé un défaut que le collecteur ne voyait pas (énoncés
« xⁿ ± c » écrits au degré n + 1 alors que la fonction calculée était de degré n : corrigé). Manuel recalculé : ex. 20 a
(2,36 ; 2,12719678 ; 2,09513604 ; 2,09455167 ; 2,09455148), ex. 22 a (√2 ⁄ 4) et j (+∞ à gauche, −∞ à droite), ex. 28
(−40 ⁄ (9π) ≈ −1,4147), ex. 35 b (−6), ex. 36 (−3√91 ⁄ 910 ≈ −0,0314). Parcours réels (build de test, iPhone 13 clair dsf 3 et
1 280 px sombre, `?code=` de chaque variante × 3 : passe juste par l'interface — champs, boutons ±∞ et « la limite n'existe
pas », choix —, passe illisible sur le premier écran à champs, passe fausse — trois réponses fausses ou un choix faux, réponse
révélée) : 66 parcours, 218 écrans validés, 22 passes fausses, 0 défaut (0 erreur console, scrollWidth = largeur, 0
`.katex-error`, 0 « $ »). Documents réels (évaluation 2 séries + aménagée + corrigé + grille + Word copie ⁄ corrigé ⁄ grille,
calculatrice interdite — 56gen107 exclu — et autorisée, une et deux colonnes ; feuille + aménagée, une et deux colonnes ; deux
exercices par variante) : 20 HTML, 6 Word non vides, 0 `.katex-error`, 0 débordement ni formule coupée à 680 ⁄ 820 ⁄ 1 280 px,
8 à 14 lignes regroupées par document.

## 5e (6h), « Dérivées et applications » — 56gen102–56gen105 (nouveaux, notés, chantier E1, 07/12/2026)

Convention de dossier du chantier D (`5e-6h/App56genN.tsx`, code propre dans `5e-6h/generateurs56/<nom>/` : `index.ts` types +
générateur, `format.ts` textes, `definition.ts`, `verification.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` sur
`commun56/adaptateurEcrans56.ts`). Socle `AppEcransTrigo` SANS modification, écrans à la façon du professeur (`saisie-reponses.md`) :
étiquette KaTeX à gauche (« f′(x) = », « g′(u) = », « r = », « c = »), « ex : » hors tirages (contrôlé), messages au gabarit, une
tentative sur un choix (`bonneOption`, `piegeChoixRevele`), trois sur un champ, illisible / approchée / à reprendre SANS tentative, deux
niveaux d'aide, corrigé « comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`. En-tête « 5e (6h) — Entraînement » /
« Dérivées et applications ». Renvois « (cours, point n) » en numérotation 6h (3, 5, 6, 7, 8, 9). Module commun
`generateurs56/communDerivees56/` : nombres DUAUX (`Dual`, `powQ` à signe préservé pour q impair, `sinD`, `cosD`, `tanD`, `polyD` —
valeur ET dérivée exactes d'une fonction écrite une fois : toutes les cibles « f′(x) = », « u′(x) = », « g′(u) = » en viennent) et
lecture des saisies `preparerSaisie` / `lireFonction` (variable x ou u ; l'évaluateur partagé `evaluerExpressionGenerale` lit sin, cos,
tan en DEGRÉS : l'argument de chaque appel trigonométrique est réécrit × 180 ⁄ π AVANT, évaluateur non touché ; « sin^2(x) »,
« sin²(x) », « sin x », « sin 2x », « sinx », « ∛ », « ∜ », « ⁵√ », « x⁷ », « 3x√x », « xsin(x) » lus ; l'autre lettre — x dans g(u) —
est une réponse fausse ciblée), `memesValeurs` (6 à 8 points du domaine, tolérance relative 10⁻⁷), `lireListeD` (mode `liste` du
socle), `decimalApproche`. Registres : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`), union `IdGenerateurPilote`,
`generateursPilote.ts` (sections `fonction-derivee-usuelles` processus 1, `derivee-composee`, `lagrange-croissance`,
`concavite-inflexion` processus 2), `REGROUPEMENTS["56gen102"…"56gen105"]` ; cartes posées aux emplacements réservés (points 3, 5, 9) et,
faute d'emplacement, juste avant `// ⟨fin-point lagrange-croissance⟩` (point 7).
- **56gen102 « Puissances à exposant rationnel et radicaux »** (point 3 ; synth. 6, expl. 8–9, ex. 6, 14, 15 série 1). Bases des
  puissances TOUJOURS > 0 (décision du professeur, 07/12) ; x > 0. Variantes `calculer` (a^(m ⁄ n) avec a = kⁿ, (1 ⁄ a)^(m ⁄ n),
  (ⁿ√(k^q))ᵖ, décimal à exposant négatif 0,0625^(−1 ⁄ 4) — au plus quatre décimales —, produit ⁄ quotient de radicaux de même base
  « Marie, Arthur », (a^(1 ⁄ p))^q ; écrans « A = kʳ : r = » puis A exact), `ecrire` (radical → exposant r de x ; xˢ → radical, une
  réponse juste sans racine est « à reprendre »), `deriver` (c·ⁿ√(xᵐ), c ⁄ ⁿ√(xᵐ), c·xᵃ·ⁿ√(xᵐ) ; écrans r puis f′(x) — message ciblé
  « il manque le facteur r » : l'erreur du manuel sur la racine onzième de x⁷, rappelée dans le Piège du corrigé), `vraiFaux` (deux
  égalités de thèmes différents — définition, produit, puissance de puissance, ⁿ√(aⁿ) = |a| ou a selon la parité, a^((q + p) ⁄ q) =
  a·ᵠ√(aᵖ), inverse —, chaque verdict tiré à parts égales AVANT les nombres). Papier : « Calcule la valeur exacte de A sans
  calculatrice, en l'écrivant d'abord comme une puissance d'un nombre entier. », « Écris f(x) sous la forme d'une puissance de x, puis
  écris g(x) avec un radical. », « Écris f(x) avec une puissance de x, puis calcule f′(x). », « Ces égalités sont-elles vraies ou
  fausses ? Justifie. » ; regroupé (sauf vrai ⁄ faux). Profil : `calcul: 'exacte'` pour `calculer` seulement (la Graph Math+ donne la
  fraction), `forme` = variante (+ forme). Niveaux 1–3 · 6 min (piège lu dans les données : exposant négatif, inverse, valeur absolue).
- **56gen103 « Dériver une composée : racines, puissances et trigonométrie »** (point 5 ; synth. 9, expl. 10 c, ex. 16). Lettres du
  cours : u intérieure, g extérieure. Familles `puissance` ((ax + b)ⁿ, (ax² + bx + c)ⁿ, k ⁄ (ax + b)ⁿ), `racine` (√(trinôme),
  k√(ax + b), ∛(ax² + b), √((p + x) ⁄ (p − x)), 1 ⁄ √(ax + b)), `trigo` (tan kx, cos(ax + b), sin(trinôme), sin²(ax + b), cos³ kx —
  radians), `melange` (∛(m + sin(ax² + b)), k tan √x, √(m + cos x), (m + sin x)ⁿ). Quatre écrans : u(x) et g(u) (toute décomposition
  valable non triviale acceptée — les écrans suivants rappellent celle du cours), u′(x), g′(u), f′(x) (forme brute g′(u(x))·u′(x) ou
  simplifiée). Messages : fonctions échangées, x dans g, u′ oublié, g′(x)·u′(x), signe du cosinus, 2 de la racine. Papier : « Calcule
  f′(x) (angles en radians). » ; regroupé (précision « Les angles sont en radians. »). Méthode 0, piège 0.
- **56gen104 « Théorèmes de Lagrange et de Rolle »** (point 7 ; synth. 11, expl. 12, ex. 29 b ; théorèmes admis). Variantes
  `hypotheses` (s'applique ou non tiré à parts égales AVANT : polynôme, √(x − a) sur [a ; b] — dérivable seulement sur ]a ; b] : il
  s'applique —, |x − c| et k ⁄ (x − c) avec c hors de l'intervalle ; |x − c| et ∛(x − c) avec c dans ]a ; b[, k ⁄ (x − c), saut ; écrans
  continue ? dérivable ? conclusion à quatre options — au moins un c ✓, rien ⁄ aucun ⁄ exactement un), `trouverC` (trinôme : c = milieu ;
  cubique construite pour que f′(x) = taux ait ses racines (3S ± √(9D² + 3w²)) ⁄ 6 — toboggan 2 ± 2 ⁄ √3 compris —, une parfois hors de
  ]a ; b[ à rejeter ; √x sur [p² ; q²] ; k ⁄ x sur [a ; b], ab carré : c = √(ab), −√(ab) rejeté ; écrans taux exact, f′(x), valeurs de c
  en mode `liste`), `rolle` (α(x − a)(x − b) + k, p(x − a)(x − b)(x − r) + k, k sin x sur [0 ; π], k cos x sur [0 ; 2π] ; écrans f(a) et
  f(b), f′(x), valeurs de c), `contexte` (toboggan, TGV, voiture : moyenne avec unité dans l'étiquette, puis « au moins un point ⁄
  instant » contre « au milieu », « partout », « rien sans la formule »). Résolution exacte par `parametreContinuite::resoudre`.
  Papier : « Peut-on appliquer le théorème de Lagrange à f sur cet intervalle ? Justifie, et dis ce qu'il permet d'affirmer. » (même
  consigne dans les deux verdicts), « Détermine tous les réels c ∈ ]a ; b[ où la tangente … est parallèle à la sécante … », « Vérifie que
  f(a) = f(b), puis … horizontale. » ; regroupé (sauf contexte). Niveaux : hypothèses 4 · 8 dans les trois verdicts (`sansCharge`),
  trouverC ⁄ rolle 2–3 · 8 (piège lu sur la FORME cubique ⁄ inverse, jamais sur le nombre de solutions), contexte 2 · 6.
- **56gen105 « Points critiques : extremum, inflexion ou point non dérivable »** (point 9 ; synth. 10, 12–14, ex. 11, 12, 21).
  Variantes `polynome` (cubique à deux extremums, p(3x⁴ − 4sx³) + t, p(x⁴ − 2m²x²) + t, p(x − r)³ + t, p(x − r)⁴ + t), `rationnelle`
  (kx ⁄ (x² + m²), x² + 2c³ ⁄ x et (x² + m²) ⁄ x — 0 hors du domaine, message ciblé), `nonDerivable` (∛((x² − m²)²), ∛(x³ − kx²) — ex. 21.6,
  √(x³ + kx²) — ex. 21.5, borne −k exclue ; toutes dérivables par la règle de la chaîne), `concavite` (0, 1, 2 ou 3 points d'inflexion :
  (x − r)⁴ + sx + t sans inflexion, kx ⁄ (x² + m²) en 0 et ±m√3). Écrans : f′(x), réels critiques (« Aucun ⁄ Au moins un réel
  critique » + un champ par valeur), nature (mode `boutons`, une ligne par réel : trois boutons « maximum ⁄ minimum ⁄ inflexion à
  tangente horizontale » si f′ s'annule, « anguleux ⁄ rebroussement ⁄ tangente verticale » sinon) ; concavité : f′(x), f″(x), points
  d'inflexion. Papier : « Détermine les points critiques de f et la nature de chacun … Justifie. », « Calcule f″(x) et détermine les
  points d'inflexion de f, s'il y en a. Justifie. » ; regroupé. Piège 1 dans TOUTES les variantes (sinon le niveau imprimé trahissait
  « aucun point d'inflexion ») : 4 · 8 partout.

Mesures (dossier de travail `scratchpad/c56-derivees/E1/outils` : `collecteur.ts`, `gens*.ts`, `saisie.ts`, `apercu.ts`, `dump.ts`,
`verif.py`, `parcours.mjs`, `docs.mjs`, `coupees.mjs`) : collecteur 300 tirages par variante (4 800) — KaTeX strict de toutes les
consignes, étiquettes, options, aides, réponses, corrigés (lignes ENTIÈRES et découpées à leur relation, comme le papier), énoncés
papier, barèmes, lignes regroupées ; 0 notation clavier, NaN, point décimal, tiret, coefficient 1, majuscule d'insistance ; une lettre
par écran avec « Ce qu'on utilise », « Calcul », « Résultat », un « Piège » ; ≈ 21 000 réponses justes tapées comme un élève (forme
brute et simplifiée, radical ou puissance, autre décomposition, ordre des valeurs, « f′(x) = », décimal exact) acceptées sans
approchée, « à reprendre » ni message ciblé ; fausses refusées, illisible → `parse_error`, exemple du placeholder jamais juste et
toujours lisible ; barème = 4 ; niveau jamais provisoire, constant dans chaque verdict ; regroupement 100 % des variantes visées ;
`?code=` 400 / 400 ; contrôles numériques indépendants (formules LaTeX réévaluées : dérivées numériques, g(u(x)) = f(x), taux, f(a) =
f(b), valeurs de c et balayage de f′ − taux sur ]a ; b[, continuité et dérivabilité recalculées en c, natures recalculées par le signe de
f′ et les taux à gauche ⁄ à droite, inflexions par balayage de f″) : 0 anomalie. Verdicts : hypothèses s'applique 53 %, vrai ⁄ faux VV 20 /
VF 25 / FV 23 / FF 32 %, points d'inflexion 0 ⁄ 1 ⁄ 2 ⁄ 3 ≈ un quart chacun. Python (`verif.py`, sympy, 780 tirages) : valeurs exactes de A,
xʳ, dérivées symboliques, valeurs de c (solve), natures (limites latérales), inflexions : 0 écart (5 signalements « f(0) ≠ f(π) » =
π transmis en flottant à l'outil, sin(π) ≈ 10⁻¹⁶). Playwright (serveur de développement — le build de test `NODE_ENV=development`
dépassait 4 Go de mémoire —, iPhone 13 clair dsf 3 et 1 280 px sombre, deux `?code=` par variante, réponse JUSTE par l'interface —
champs, listes « Au moins un… » + « + Ajouter une valeur », boutons de nature, choix —, passe illisible et passe fausse) : 64 parcours,
188 écrans, 0 erreur console, 0 débordement, 0 `.katex-error` ⁄ « $ » ⁄ NaN, illisible sans tentative, « tentative 1/3 » (une réponse
fausse SANS racine à l'écran « avec un radical » est « à reprendre », sans tentative — voulu). Documents réels (évaluation 2 séries +
aménagée + corrigé + grille + Word copie ⁄ corrigé ⁄ grille, calculatrice interdite et autorisée, une et deux colonnes ; feuille +
aménagée, une et deux colonnes ; deux exercices par variante) : 20 HTML, 6 Word non vides, 0 `.katex-error`, 0 débordement ni formule
coupée à 680 ⁄ 820 ⁄ 1 280 px, 26 à 28 lignes regroupées. Deux défauts trouvés ainsi et corrigés : « f′(c − h)\ > 0 » coupé par
l'alignement du papier à sa relation (`.katex-error`), et « ∃ c ∈ ]a ; b[ » qui dépassait sa colonne à 680 px.

## 5e (6h), « Dérivées et applications », chantier D2 — copies enrichies 56gen92–56gen101 (07/12/2026)

- **Copies** (`copier.mjs` du dossier de travail `c56-derivees/D2`, repris de `c56-limites/D2`, option `--force=` pour un
  fichier partagé : 115 fichiers, en-tête « Copie 5e (6h) de … ») : 56gen92 ← 5gen31 (`generateurs56/etudierFonction`),
  56gen93 ← 5gen69 (`fonctionConditions`), 56gen94 ← 5gen72 (`detectiveDerivees`), 56gen95 ← 5gen68 (`approximationAffine`),
  56gen96 ← 5gen32 (`optimisationGeometrique`), 56gen97 ← 5gen71 (`optimisationDistance`), 56gen98 ← 5gen33
  (`contexteEconomique`), 56gen99 ← 5gen70 (`tauxInstantane`), 56gen100 ← 5gen35 (`vitessePosition`), 56gen101 ← 5gen43
  (`quizDeriveesApplications`, banque et types forcés). En-tête « 5e (6h) — Entraînement » / « Dérivées et applications »
  (plus de « Chapitre 5 ») ; crochets `__debug56genN` (socle). **Identité avant enrichissement** (`identite.ts`, 60 graines ×
  tirage libre + chaque variante d'origine) : 3 420 tirages, instance ET sorties papier identiques à la 4h ; après
  enrichissement, identiques une fois normalisés les seuls renvois « (cours, point n) » et la notation de l'oblique
  (`identite-norm.ts`, 0 écart). Alias provisoires du registre remplacés ; adaptateurs (`versionPapier`), union
  `IdGenerateurPilote`, pilote (`etude-complete-derivees` ×3, `approximation-newton`, `optimiser-geometrie` ×2,
  `cout-marginal-benefice`, `vitesses-taux-lies` ×2 ; processus de la 4h) ; regroupements = ceux de la 4h (56gen93 ← 5gen69,
  56gen95 ← 5gen68 ; les autres n'en ont pas).
- **Renvois et notation** : module `generateurs56/renvoisCoursEtudeApplications.ts` (`COURS_*_56` : tangente 2, usuelles 3,
  règles 4, chaîne 5, « points 4 et 5 », signe de f′ 7, étude locale 8, concavité 9, étude complète 11, approximation 13,
  optimisation 14, économie 15, vitesse 16) à la place des `COURS_*` de `5e-4h/ui5e/corrigeDerivees2.ts` (importés sous le
  même nom, `COURS_X_56 as COURS_X`) ; contextes f″ de 56gen92 → 9, quotient + chaîne → « points 4 et 5 » ; littéraux
  « (cours, point n) » des copies remis un par un (56gen93 : extremum 8, inflexion 9, « points 4 et 9 » ; 56gen94 : produit
  et quotient 4, chaîne 5, trinôme 7, « points 7 et 8 » ; 56gen95 : approximation 13 ; 56gen97 : optimisation 14, chaîne 5 ;
  56gen99 : taux moyen ⁄ instantané 16). Asymptote oblique notée **y = mx + p** (corrigé de 56gen92, quiz).
- **Profils pour la Casio Graph Math+** : revus, inchangés — 56gen94 `exacte` (la calculatrice donne directement la tangente
  — Sketch ⁄ Tangent — et les extremums — G-Solve), 56gen97 `calculatrice` pour le sauveteur, `exacte` ailleurs (G-Solve
  donne le minimum) ; les autres copies sans `calcul` (sans objet) ; variantes ajoutées : pas de `calcul`.
- **Variantes ajoutées** (EN FIN de catalogue, sur les ÉCRANS de la copie — voie 1 ; tirage libre de l'adaptateur et des
  codes = celui de la 4h, `VARIANTES_ORIGINE` ; l'appli tire la nouveauté par `genererExercice56genNLibre`, `premierExercice`
  pour le `?code=`) : 56gen94 `puissanceRationnelle` (famille tangente, groupe `groupe_erreur_tangente` : f(x) = k·ⁿ√(xᵐ) en
  a = bⁿ, ligne fausse « (x^(m⁄n))′ = x^(m⁄n − 1) », facteur r oublié — l'erreur du manuel ¹¹√x⁷ — ; trois descriptions
  leurres, corrigé, tangente de la copie refusée avec message) (1/5) ; 56gen95 `manuel` (√(x + c) avec a + c carré parfait,
  √(1 + x) près de 0 compris ; 1 ⁄ (x² + 1) en ±1, ±2, ±3 ; p·x³ + q·x² + r près d'un entier — exercice « approximation
  affine » du manuel : f(1,01), f(2,99), −2x³ + 7x² − 9 près de 2 ; aides et corrigé par la règle de la chaîne, messages
  « facteur 2 », « u′ oublié », « constante ») (1/4) ; 56gen97 `station` (instance de la famille `cable` avec `d.station = 1`,
  comme `malthus` : usines à a et b km d'une route, longueur minimale c√r écrite exactement — exercice « station
  d'épuration », 4 km ⁄ 2 km ⁄ 6 km → x = 4, 6√2 ; AM et MB en valeur exacte, aussi pour le câble, même texte quand ils sont
  entiers) (1/5) ; 56gen99 `debit` (V(t) = −t² + 2k·t + V₀, L ⁄ min), `reaction` (C(t) = −t³ + 3k·t² + δ, mmol ⁄ L par seconde),
  `dilatation` (V(T) = 0,5T² − 4T + γ, cm³ ⁄ °C, volume minimal à 4 °C) — grandeurs de la synthèse « taux de variation en
  contexte », nom propre du taux dans l'énoncé (débit, vitesse de réaction, coefficient de dilatation) ; taux moyen 0 ou ±1
  rejeté (un message ciblé tombait sur la bonne réponse) ; la vérification lit la variable en minuscules (« T ») (1/3).
  Niveau · durée (`niveauEtDuree`, 200 tirages) identiques aux variantes d'origine : 56gen94 3 · 8 ; 56gen95 4–5 · 13 ;
  56gen97 4 · 14 ; 56gen99 3 · 12.
- **Quiz 56gen101** : 20 thèmes dans l'ordre des points — dix de la 4h (35, 18 V ⁄ 17 F) et dix NOUVEAUX de 16 (8 V ⁄ 8 F,
  vérification rapide) : `definitionFormelle`, `exposantsRationnels`, `derivableContinue`, `composee`, `pointsNonDerivables`,
  `lagrangeRolle`, `concavite`, `hospital`, `newtonRaphson`, `tauxLies` ; banque `BANQUE_QUIZ_DERIVEES_ET_APPLICATIONS`
  (appli ET `lib/banquesVraiFaux.ts`), 24 lignes `QUIZ_THEMES_EVALUATION_PILOTE` (chaque thème relié à au moins un point) ;
  `nombreExercices` = taille réelle du thème ; valeurs recalculées (`verif-quiz.py`, sympy, 38 contrôles).
- **Cartes** réécrites : 56gen94, 95, 97, 99 (variantes ajoutées), 56gen96 (phrase raccourcie), quiz.
- **Écarts au plan** : 56gen92, 93, 96, 98, 100 sans variante ajoutée — écrans faits sur mesure (5gen31, 32, 33, 35) ou
  exemples du manuel hors des écrans de la copie : ex. 26 (tableau récapitulatif f″, |x − 2|) demande un écran nouveau dans
  l'appli de 5gen31 ; ex. 29 a (toboggan) a des coefficients non entiers (x³ ⁄ 16 − 3x² ⁄ 8 + 2) alors que 5gen69 tire et lit
  des entiers ; ex. 48 ⁄ 49 b (famille, condition sur p) n'ont pas l'écran « système » ; ex. 30 (gouttière) est DÉJÀ la
  variante « trapèze » de 5gen32 ; ex. 34, 45, 46 b, 27, 31, 42, exploration 5 et l'oscillateur demandent des familles
  nouvelles dans les applis sur mesure. 56gen94 : un seul support ajouté (Newton f′ ⁄ f, composée, L'Hospital sans forme
  indéterminée : valeur corrigée = un nombre ou une limite, hors des deux familles « tangente » ⁄ « extremums » ; « f′(a) = 0
  donc extremum » existe déjà, `sansChangement`). 56gen97 : désert (ex. 38) non ajouté (ses vitesses donnent 20 ⁄ √3, hors
  des vitesses « décimales » du sauveteur), deux avions (ex. 40) non plus.
- **Mesuré** (outils du dossier `c56-derivees/D2` : `copier.mjs`, `identite.ts`, `identite-norm.ts`, `collecteur.ts`,
  `quiz.ts`, `niveaux.ts`, `verif-quiz.py`, `parcours.ts`, `docs.cjs`) : collecteur 300 tirages par variante ajoutée + 30 par
  variante de chaque adaptateur (10 890 écrans ⁄ sorties) — réponses RECALCULÉES depuis les données (racine carrée parfaite,
  décimaux exacts, erreur dans la plage, taux entier, minimum de la dilatation à 4 °C, x₀ de la station par balayage,
  longueur c√r non entière, pente exacte k·m·b^(m − n) ⁄ n), justes acceptées (aussi « y = … », « 6sqrt(2) »), modifiées
  refusées, options fausses refusées, illisible → `parse_error`, exemple du placeholder jamais juste, message illisible au
  gabarit, aucun message ciblé sur une réponse juste, KaTeX strict de tous les textes, barème = 4, aucun renvoi > 16 ni
  numéro de chapitre : 0 anomalie ; part des variantes ajoutées au tirage libre de l'appli 0,25 ⁄ 0,34 ⁄ 0,20 ⁄ 0,21. Quiz :
  510 affirmations, sans doublon, KaTeX strict, sessions complètes sans répétition, 0 anomalie. Playwright (build de test, `vite
  preview`, iPhone 13 clair dsf 3 et 1 280 px sombre ; `?code=` de chaque variante ajoutée parcouru avec les BONNES réponses
  — choix compris —, passe illisible sur le premier écran à champs : message au gabarit, aucune tentative comptée ; variantes
  d'origine et applis sur mesure 56gen92, 93, 96, 98, 100 ouvertes ; quiz : thèmes `definitionFormelle` et `tauxLies`
  (16 ⁄ 16) et `calculParDefinition` (35 ⁄ 35) sans répétition, bon dénominateur) : 98 parcours, 0 défaut (0 erreur console,
  scrollWidth = largeur, aucun « $ », « [[ », `.katex-error`, numéro de chapitre ni « y = ax + b », en-tête « 5e (6h) »).
  Documents réels (serveur Vite de contrôle, `construirePlan` → `genererDocumentsDepuisPlan` : évaluation 2 séries calculatrice
  autorisée — 56gen92–100, toutes leurs variantes, vrai ⁄ faux `lagrangeRolle`, `hospital`, `tauxLies` — et interdite — six
  générateurs, vrai ⁄ faux `composee`, `pointsNonDerivables`, `exposantsRationnels` —, + aménagée + corrigé + grille + Word
  copie ⁄ corrigé ; feuille + aménagée) : 18 HTML, séries de même longueur (43 ⁄ 43, 40 ⁄ 40), toutes les variantes ajoutées
  présentes, 0 `.katex-error`, 0 « $ », 0 débordement réel ni formule scindée à 680 ⁄ 820 ⁄ 1 280 px (`debord.cjs` de
  `c56-limites/D2`, 54 rendus ; à 680 px la page A4 de 794 px dépasse la fenêtre, comme aux chantiers précédents).
  `controle:lecture`, `controle:lisibilite` (chapitre déclaré : 0 phrase > 25 mots), liens nommés, énoncés : verts.

## 5e (6h), « Statistique à deux variables » — copies 56gen109–56gen118 (08/12/2026)

- **Copies identiques, sans enrichissement** (décision du professeur : le chapitre 4h couvre déjà le manuel 6h). 77 fichiers,
  `copier.mjs` du dossier de travail `c56-stat/work` (repris de `c56-derivees/D2`, en-tête « Copie 5e (6h) de … ») : 56gen109 ← 5gen77
  (`generateurs56/pointMoyenStat`), 56gen110 ← 5gen76 (`lireNuage`), 56gen111 ← 5gen36 (`droiteMayer`), 56gen112 ← 5gen37
  (`moindresCarres`), 56gen113 ← 5gen79 (`meilleurAjustement`), 56gen114 ← 5gen38 (`covarianceCorrelation`), 56gen115 ← 5gen78
  (`modeliserPrevoir`), 56gen116 ← 5gen80 (`correlationCausalite`), 56gen117 ← 5gen81 (`detectiveStatistique`), 56gen118 ← 5gen82
  (`quizStatDeuxVariables`, banque et types forcés : banque renommée `BANQUE_QUIZ_STATISTIQUE_A_DEUX_VARIABLES`, importée sous
  l'ancien nom dans `index.ts`) — numérotés dans l'ordre d'apparition des cartes. En-tête « 5e (6h) — Entraînement » ⁄
  « Statistique à deux variables » (plus de « Chapitre 6 ») ; `id` du socle et crochets `__debug56genN`. Hors en-têtes des dix
  applis, les 66 autres fichiers copiés sont identiques à leurs originaux, chemins d'import mis à part (`diffcode.py`).
- **Registres** : `registry.ts` (`CH_56_STATISTIQUE`), `EVALUATION_ADAPTER_REGISTRY_56` (56gen109–117, `versionPapier` ; le quiz
  n'a pas d'adaptateur), union `IdGenerateurPilote`, `generateursPilote.ts` (sections et processus de la 4h :
  `nuage-et-point-moyen` 2, `ajuster-affine-ou-pas` 1, `droite-de-mayer` 2, `droite-moindres-carres` 2 et 3,
  `covariance-et-correlation` 2, `interpreter-la-liaison` 3 ×3), `chapitresFonctionnels.ts` (**chapitre activé**),
  `banquesVraiFaux.ts` + six lignes `QUIZ_THEMES_EVALUATION_PILOTE` (slug `statistique-a-deux-variables`, sans `quizChapitre`),
  `regroupementsPapier.ts` (= ceux de la 4h : 56gen110 ← 5gen76, 56gen116 ← 5gen80). Renvois « (cours, point n) » : inchangés
  (mêmes six points dans le même ordre).
- **Calculatrice** (seul écart au « copie identique ») : les textes que l'élève lit nommaient la TI-30XB (listes L1 ⁄ L2,
  « 2-Var Stats ») ; ils nomment la Casio Graph Math+ de la 6h (menu Statistiques, List 1 ⁄ List 2, calcul à deux variables,
  régression « ax+b »), 18 remplacements (`calculatrice.py`) : aides de 56gen112, 56gen113, 56gen114 ; corrigés de 56gen112,
  56gen113, 56gen114, 56gen115 ; messages de 56gen112 et 56gen115 ; deux affirmations du quiz (régression ax + b → a, b et r :
  vrai ; covariance affichée directement : faux). Profils `calcul` revus pour la Graph Math+ : inchangés (elle donne aussi
  x̄, ȳ, σ, a, b et r directement ; pas de droite de Mayer). Commentaires de code laissés tels quels.
- **Identité** (`identite.ts`, 60 graines × (tirage libre + chaque variante d'origine), 2 700 tirages, instance ET sorties papier
  — énoncé, énoncé papier, corrigé, brève, barème, profil, critères, regroupement) : 0 écart AVANT le changement de calculatrice ;
  APRÈS, 0 écart une fois les 18 textes de calculatrice normalisés (`identite-norm.ts`) ; banque du quiz (6 thèmes,
  210 affirmations) identique à la 4h après la même normalisation.
- **Mesuré** (outils du dossier `c56-stat/work` : `copier.mjs`, `diffcode.py`, `calculatrice.py`, `identite.ts`, `identite-norm.ts` ;
  `c56-stat/integ` : `verif-page.mjs`, `verif-gens.mjs`) : les dix générateurs ouverts DEPUIS LEUR CARTE du chapitre (iPhone 13,
  build complet servi par `vite preview`) — titre de la carte = titre de l'appli, en-tête « 5e (6h) », 0 erreur console,
  0 `.katex-error`, 0 NaN, `scrollWidth` = largeur ; les sept ateliers du chapitre ouverts dans leur panneau sans erreur.

## 5e (6h), « Équations et inéquations trigonométriques » — copies 56gen119–56gen121, nouveaux 56gen122–56gen125 (08/12/2026)

- **Copies identiques** (52 fichiers, `copier.mjs` du dossier de travail `c56-eqtrig/generateurs/outils`, repris de
  `c56-derivees/D1`, en-tête « Copie 5e (6h) de … ») : 56gen119 ← 5gen10 (`generateurs56/equationsTrigonometriques`, point 4),
  56gen120 ← 5gen55 (`inequationsTrigo`, point 7), 56gen121 ← 5gen11 (`extremumsSinusoide`, point 8). En-tête « 5e (6h) —
  Entraînement » ⁄ « Équations et inéquations trigonométriques » (plus de « Chapitre 2 — Trigonométrie ») ; `id` du socle
  « 56gen120 ». **Renvois au cours** remis à la numérotation 6h par des constantes LOCALES (méthode D1) : `COURS_EQUATIONS`
  « (cours, point 4) » dans le corrigé de 56gen119 (la 4h importait le point 7), `COURS_EXTREMUMS` « (cours, point 8) » dans
  celui de 56gen121 (point 6 en 4h), « (cours, point 7) » dans l'aide et le corrigé de 56gen120 (point 8 en 4h). Aucune
  calculatrice nommée dans les textes des trois copies (calculatrice intégrée générique) : rien à changer pour la Casio
  Graph Math+ ; profils `calcul` inchangés. Identité (`identite.ts`, 60 graines × (tirage libre + chaque variante),
  660 tirages, instance ET sorties papier) : 0 écart une fois les renvois « (cours, point n) » normalisés.
- **Convention des nouveaux** : celle du chantier D (`5e-6h/App56genN.tsx`, code dans `5e-6h/generateurs56/<nom>/` : `index.ts`
  types + générateur, `format.ts` textes, `definition.ts`, `verification.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` sur
  `commun56/adaptateurEcrans56.ts`) ; socle d'écrans `AppEcransTrigo` SANS modification ; écrans à la façon du professeur
  (`saisie-reponses.md`) : étiquette KaTeX à gauche, « ex : » hors tirages (contrôlé), messages au gabarit, choix jugés ✗ ⁄ ✓
  en une tentative (`bonneOption`, `piegeChoixRevele`, `aidesChoixDeuxNiveaux`), trois tentatives sur un champ, illisible ⁄
  approchée SANS tentative, deux niveaux d'aide (propriété du cours, puis posée pour l'instance, jamais la réponse), corrigé
  « comme au tableau » après chaque réponse, `?code=` par `genererAvecCode`. **Séries de solutions saisies comme 5gen10** :
  « Aucune solution ⁄ Au moins une série d'angles », puis « x = » par ligne, « ex : π/5 + kπ/7 ou pi/5 + kpi/7 », « + Ajouter
  une série », lecture `lireReseau` du professeur, réunions comparées (« kπ » = « 2kπ » et « π + 2kπ ») — exactes à 10⁻⁶
  près (décimal proche = « valeur approchée » sans tentative) ou au centième. Module commun
  `generateurs56/communEquationsTrigo/` : `coursPoint` (points 1–8), nombres EXACTS à racines `Rad` (somme de c·√n, produit,
  quotient par p + q√n rendu rationnel, écriture `radL` au dénominateur commun « \dfrac{\sqrt{6}-\sqrt{2}}{4} », « 2+\sqrt{3} »),
  sin ⁄ cos ⁄ tan exacts des multiples de π ⁄ 6 et π ⁄ 4, arcsin ⁄ arctan remarquables, angles mixtes qπ + r (déphasages
  entiers « 3x − 4 »), `elementaires.ts` (trig(kx) = v → séries exactes ou arrondies), `series.ts` (lecture, comparaison des
  réunions à tolérance donnée, champ « séries »). Registres : `registry.ts` (`CH_56_EQUATIONS_TRIGO`),
  `EVALUATION_ADAPTER_REGISTRY_56` (56gen119–125, `versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts`
  (`equations-elementaires`, `inequations-trigonometriques` ×2, `extremums-sinusoide`, `formules-addition`, `equations-formules`,
  `a-cos-b-sin` ; processus de la 4h pour les copies), `chapitresFonctionnels.ts` (**chapitre activé**), `REGROUPEMENTS` (copies =
  ceux de 5gen10, 5gen55, 5gen11 ; nouveaux : voir chaque générateur). Pas de quiz (aucune banque vrai ⁄ faux demandée).
- **56gen122 « Formules trigonométriques »** (points 1–3 ; ex. 5 A et B, synth. 1–5). Variantes `valeurExacte` (sin, cos ou
  tan de 15°, 75°, 105°, 165°, 195°, 255°, 285°, 435° = 405° + 30°, π ⁄ 12, 5π ⁄ 12, 7π ⁄ 12, 11π ⁄ 12, 13π ⁄ 12, 17π ⁄ 12, 19π ⁄ 12,
  −π ⁄ 12 ; écrans : décomposition en deux angles remarquables — choix, leurres 2 × θ ⁄ 2, (θ + 10°) − 10°, 3 × θ ⁄ 3 —,
  formule — choix : la bonne, sin a ± sin b (exploration 1), signe changé, formule d'une autre fonction —, valeur exacte
  « ex : (√7 − 1)/5 » avec le rappel « Saisie : sqrt(…) pour √ »), `quadrants` (sin a ou cos a et cos b ou sin b donnés avec
  l'intervalle — degrés ou radians —, valeurs 3 ⁄ 5, 5 ⁄ 13, 8 ⁄ 17, 7 ⁄ 25, 1 ⁄ 3, 2 ⁄ 3, 1 ⁄ 4, 2 ⁄ 5 (écrite « −0,4 » comme le
  manuel) ; écrans : l'autre nombre de a (signe !), de b, puis sin(a ± b), cos(a ± b), sin 2a, cos 2a ou tan 2a), `produitSomme`
  (sin px ± sin qx, cos px ± cos qx → produit ; sin ax cos bx, cos cos, sin sin → somme ; écrans : la formule — choix du SECOND
  MEMBRE parmi les quatre formules —, les deux angles « (p + q) ⁄ 2 = », « (p − q) ⁄ 2 = » ou « a − b = », « a + b = », expressions
  en x comparées en quatre points, signe libre quand l'angle est porté par un cosinus). Messages : sin(a + b) = sin a + sin b,
  signe du quadrant, carré donné au lieu de la racine, angles échangés, demi-somme non divisée par 2. Papier : « Calcule la
  valeur exacte de … à l'aide d'une formule d'addition, sans calculatrice. », « On sait que … Calcule la valeur exacte de … »,
  « Transforme … en produit ⁄ en somme ou en différence. » (quatre formes regroupées). `valeurExacte` : `calcul: 'exacte'` (la
  Graph Math+ affiche sin 15° exact en mode Math). Niveaux : valeur exacte 3 · 8, quadrants 3 · 8 (deux angles) ⁄ 2 · 6 (angle
  double), produit ⁄ somme 1 · 6.
- **56gen123 « Équations avec formules »** (point 5 ; synth. 7, 8, 9, ex. 7). Variantes `duplication` (sin 2x + c·sin x = 0 ou
  + c·cos x = 0, c ∈ {±1, ±√2, ±√3, ±2}, parfois écrite « sin 2x = 2 sin x » ; écrans : transformation — choix : mise en évidence
  juste, 2 oublié, division par le facteur (solutions perdues), sin 2x = 2 sin x —, équations simples — choix : « ou », « et »,
  signe, facteur oublié —, solutions), `simpson` (sin px ± sin qx = 0, cos px ± cos qx = 0, et sin x + sin 2x + sin 3x = 0 ⁄ cos
  du manuel ; leurres : angles non divisés par 2, autre formule, sin p + sin q = sin(p + q)), `secondDegre` (A·t² + B·t + C, t =
  cos x ou sin x, racines dans {0, ±1 ⁄ 2, ±1, ±3 ⁄ 2, ±2, 3}, une au moins dans [−1 ; 1] ; écrite telle quelle, avec sin² ⁄ cos² à
  remplacer — « cos²x − sin²x − 3 cos x − 1 = 0 » de la synthèse 8 — ou avec cos 2x ; écrans : équation en t — choix : leurres
  sin² = 1 + cos², constante oubliée, cos 2x = 2 cos² x, cos 2x = 1 − 2 cos² x, signe —, valeurs de t (« t₁ = », « t₂ = »,
  « + Ajouter une valeur », TOUTES les racines même hors de [−1 ; 1]), solutions), `homogene` (a sin²x + b sin x cos x + c cos²x
  = 0 ; racines en tan rationnelles — arctan 2 ≈ 1,11 —, ±√3, ±√3 ⁄ 3, ou a = 0 un quart des fois : cos x = 0 DONNE des solutions ;
  écrans : « cos x = 0 ? » — choix : aucune solution, on peut diviser ⁄ des solutions, on les garde ⁄ inutile de vérifier —,
  équation en t = tan x — choix : 1 ⁄ tan x (division par sin²), signes, terme du milieu —, valeurs de t, solutions). Papier :
  « On considère l'équation … Résous cette équation dans ℝ (valeurs exactes si possible, sinon arrondies au centième). »
  (regroupée). `calcul: 'calculatrice'` pour les racines arctan non remarquables. Niveaux : duplication et Simpson 3 · 8,
  second degré 4 · 8 (piège 1 constant : racine à écarter possible), homogène 4 · 10 ⁄ 5 · 11 (arrondis).
- **56gen124 « a·cos x + b·sin x = c »** (point 6 ; expl. 5, synth. 10, ex. 7 série 5). Convention du manuel : a cos x + b sin x =
  r sin(x + θ), r = √(a² + b²), **sin θ = a ⁄ r, cos θ = b ⁄ r** (tan θ = a ⁄ b, quadrant donné par les signes : le manuel
  n'écrit que tan θ, valable pour a, b > 0). Variantes `remarquable` ((1 ; √3), (√3 ; 1), (1 ; 1) × λ, signes tirés : θ multiple
  de π ⁄ 12, c ⁄ r ∈ {±1 ⁄ 2, ±√2 ⁄ 2, ±√3 ⁄ 2, ±1}), `approche` (a, b entiers non proportionnels — (5 ; 2), (3 ; 4)… —, θ et
  solutions au centième, valeurs jamais à un demi-centième d'un arrondi), `aucune` (c entier, c² > a² + b², base de l'une ou de
  l'autre). Écrans : r (exact, « ex : 3√7 ou 3sqrt(7) »), θ (« θ (radians) = », à 2π près ; exact si remarquable, sinon au
  centième), l'équation (choix : r sin(x + θ), r sin(x − θ), r cos(x + θ), (a² + b²) sin(x + θ)), solutions (« Aucune solution ⁄
  Au moins une série d'angles »). Messages : a² + b² sans racine, a + b, θ décalé de π (arctan sans le quadrant), a et b
  échangés, valeurs de x + θ données pour x, une série oubliée, période π. Papier : « … en écrivant son premier membre sous la
  forme r sin(x + θ) (valeurs exactes si possible, sinon arrondies au centième). » (regroupée ; même consigne sans solution).
  Niveaux : 4 · 10 (exact), 5 · 11 (arrondis).
- **56gen125 « Inéquations sur le cercle »** (point 7 ; synth. 11, ex. 8). trig(mx + p) ⋚ a dans ℝ, m de 1 à 6, p = 0, ±π ⁄ k ou
  un entier (« cos(3x − 4) »). Variantes `remarquable` (sin, cos), `approche` (a décimal), `tangente` (remarquable ou non ;
  extrémité ±π ⁄ 2 toujours ouverte), `special` (|a| ⩾ 1 : toujours vraie, impossible, ou un seul point — sin(6x + 3) ⩽ −1 —, un
  tiers de « point » ; « tout sauf un point » écarté). Écrans : nature (choix : un arc, un seul point, tous les points (S = ℝ),
  aucun (S = ∅)) ; arc : u₁, u₂ dans le sens trigonométrique (u₁ à une période près, u₂ jugé avec u₁ : même tour), retour à x :
  x₁, x₂ (même règle) et T = période ⁄ m (exacte), crochets (choix entre quatre ensembles ⋃ₖ ]x₁ + kT ; x₂ + kT[…) ; point : u₀
  puis la série. Puces fixes à quatre. Exemples « kπ/7 ou kpi/7 » choisis loin de la réponse (même à une période près).
  Messages : arc complémentaire, u₂ < u₁, plus d'un tour, symétries sin (α, π − α) ⁄ cos (±β), période non divisée,
  déphasage retiré après la division, signe, asymptote de la tangente. Papier : « On considère l'inéquation … Résous cette
  inéquation dans ℝ à l'aide du cercle trigonométrique (valeurs exactes si possible, sinon arrondies au centième). » (regroupée,
  même consigne pour toutes les natures). Cas particulier (`special`, « Inéquation toujours vraie, impossible ou réduite à un
  point ») : critères FIXES (4 · 8) — une, deux ou trois étapes selon la nature, le niveau de la feuille ne la trahit pas.
  Niveaux : 3 · 10 (exact), 4 · 11 (arrondis).
- **Mesuré** (dossier de travail `c56-eqtrig/generateurs/outils` : `collecteur.ts`, `identite.ts`, `parcours.mjs`, `docs.mjs` ;
  `manuel.py` sympy) : collecteur 300 tirages par variante (4 200) — KaTeX strict de toutes les consignes, étiquettes, options,
  aides, réponses, corrigés, énoncés papier, barèmes et lignes regroupées ; 0 notation clavier ⁄ NaN ⁄ point décimal ⁄ tiret ⁄
  majuscule d'insistance ⁄ numéro de chapitre ; renvois « (cours, point n) » dans les points du générateur ; corrigé : une lettre
  par écran, « Ce qu'on utilise », « Calcul » (chaque ligne avec une relation), « Résultat », un « Piège » ; 23 650 réponses
  justes tapées comme un élève (écriture clavier « (√6 − √2)/4 », LaTeX recopié, séries coupées en deux — période doublée —,
  « x = » de tête, θ + 2π, arc et bornes décalés d'une période, ordre des racines inversé, « (8x)/2 ») acceptées sans approchée
  ni message ciblé ; fausses refusées ; illisible → `parse_error` ; exemple du placeholder jamais juste et toujours lisible ;
  barème = 4 ; niveau jamais provisoire ; `?code=` 540 ⁄ 540 ; contrôles numériques indépendants (valeur = Math.sin ⁄ cos ⁄ tan de
  l'angle, sin² + cos² = 1 et quadrant, cible recalculée par atan2, identité produit ⁄ somme en quatre points ; équations : chaque
  série annule l'équation de départ — relue depuis son LaTeX — ET chaque zéro de [0 ; 2π] (balayage 20 000 points, bissection,
  zéros doubles) est dans une série ; racines de t ; r sin(x + θ) = a cos x + b sin x, |c| > r pour « aucune » ; inéquations :
  vérité numérique sur 4 000 points de [−2π ; 2π] = appartenance à l'ensemble, crochets aux extrémités, point solution) :
  0 anomalie. Répartition : 56gen123 homogène exact 12 % ; 56gen125 tangente exacte 78 %, cas particulier tout ⁄ aucun ⁄ point
  30 ⁄ 32 ⁄ 38 %. Phrases des textes de l'élève : aucune de plus de 25 mots (`phrases.ts`, 7 entre 21 et 24). Parcours réels
  (build de test, iPhone 13 clair dsf 2 et 1 280 px sombre ; `?code=` de chaque variante × 3 : passe juste par l'interface —
  choix, champs, « Aucune solution ⁄ Au moins une série d'angles » et « + Ajouter une série ⁄ valeur » —, passe illisible sur le
  premier écran à champs, passe fausse — trois réponses fausses ou un choix faux, réponse révélée — ; copies 56gen119–121 ouvertes
  quatre fois chacune, en-tête vérifié) : 24 ouvertures, 84 parcours, 255 écrans validés, 28 passes fausses, 0 défaut (0 erreur
  console, scrollWidth = largeur, 0 `.katex-error`, 0 « $ », 0 numéro de chapitre). Documents réels (serveur Vite de contrôle,
  `construirePlan` → `genererDocumentsDepuisPlan`, les sept générateurs, toutes leurs variantes : évaluation 2 séries + aménagée
  + corrigé + grille + Word copie ⁄ corrigé ⁄ grille, calculatrice interdite et autorisée (deux colonnes) ; feuille + aménagée,
  une et deux colonnes) : 20 HTML, 6 Word non vides, 0 `.katex-error`, 0 débordement à 680 ⁄ 820 ⁄ 1 280 px, 17 à 42 lignes
  regroupées ; une formule de 56gen119 (famille « produit » héritée de 5gen10, « (cos(x + 1) − 0,7)(tan(x + π/3) + √3/3) = 0 »)
  dépasse de 21 px sa colonne en feuille DEUX colonnes à 680 px — copie identique à la 4h, laissée telle quelle. Données des
  quadrants de 56gen122 écrites en formules séparées (une seule formule dépassait de 10 px en deux colonnes).

## 5e (6h), « Orthogonalité dans l'espace » — nouveaux 56gen126–56gen130 (chantier GÉNÉRATEURS, 13/12/2026)

- **Convention** : celle du chantier D (`5e-6h/App56genN.tsx`, code dans `5e-6h/generateurs56/<nom>/` : `index.ts` types +
  générateur + DÉCOMPOSITION en tête (raisonnement, pièges, écrans, aides, vérification), `format.ts` textes et vérification,
  `definition.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts` sur `commun56/adaptateurEcrans56.ts` avec `figurePapier`) ;
  socle `AppEcransTrigo`. En-tête « 5e (6h) — Entraînement » ⁄ « Orthogonalité dans l'espace » ; chapitre `orthogonalite-espace`
  (`CH_56_ORTHOGONALITE` du registre ; fichier du chapitre et cartes au chantier COURS). Registres : `registry.ts`,
  `EVALUATION_ADAPTER_REGISTRY_56` (56gen126–129, `versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts`
  (`droites-orthogonales`, `droite-perpendiculaire-plan`, `plans-perpendiculaires`, `distances` ; processus 2, 2, 2, 3),
  `QUIZ_THEMES_EVALUATION_PILOTE` (un thème par point ; `critere-droites-orthogonales` avec « droite ⊥ plan », les pièges avec
  les droites orthogonales), `banquesVraiFaux.ts` (`orthogonalite-espace`), `chapitresFonctionnels.ts` (chapitre activé). Pas de
  `REGROUPEMENTS` : chaque exercice a SA figure (comme les solides de la 4e, gen39–41). `ENONCES_DEMONSTRATION` ⁄
  `QUESTIONS_COMPREHENSION` ⁄ `CHAPITRES_ENONCES_VERIFIES` : chantier COURS.
- **Désignation par la figure** (décision du professeur du 13/12/2026) : nouveau mode de saisie du socle
  `{ type: "sommets", nature: "droite" | "plan" | "point", figure }` et composant partagé `components/DesignationSommets.tsx` —
  voir `saisie-reponses.md`, « Socle d'écrans ». Ajout pur : les autres générateurs du socle ne changent pas.
- **Module commun** `generateurs56/communOrthogonalite/` : `index.ts` (cube ou parallélépipède ABCDEFGH, base ABCD, arêtes AE,
  BF, CG, DH ; points en plus ; droites, plans, positions, orthogonalité, perpendicularité EXACTES en coordonnées internes ;
  dimensions des parallélépipèdes sans rectangle diagonal carré — (5, 3, 4) et (5, 4, 3) retirés), `figure.ts` (perspective
  cavalière des croquis de la 4e, `4e/ui/solide3DSketch.ts` : arêtes cachées en pointillé, droites prolongées et pointillées
  dans le solide, plans teintés = section du solide, noms α, β, d, d₁, d₂ ; une chaîne SVG pour l'écran, la figure touchable
  et le papier ; fond blanc), `justifications.ts` (corrigé SANS coordonnées : arête ⊥ face, diagonales d'un carré ⁄ d'un
  rectangle non carré, plan diagonal et critère, triangle rectangle ⇒ angle aigu, triangle de trois diagonales de faces
  — équilatéral ou réciproque de Pythagore —, rectangle diagonal non carré, plan témoin de deux droites gauches),
  `designation.ts` (lecture et messages d'illisible des désignations).
- **56gen126 « Deux droites de l'espace »** (droites orthogonales ; expl. 1, ex. 1). Variantes `aretes` (arêtes et diagonales de
  faces), `diagonaleSolide` ; catégorie tirée AVANT (perpendiculaires, sécantes, parallèles, gauches orthogonales, gauches),
  cube ou parallélépipède (dimensions données). Deux écrans à choix : position (sécantes ⁄ parallèles ⁄ gauches), puis
  « perpendiculaires ⁄ orthogonales, pas perpendiculaires ⁄ ni l'un ni l'autre » (expl. 1 c). Messages : gauches qui semblent se
  croiser, « pas de point commun » pris pour parallèles, « perpendiculaires » pour des gauches orthogonales. Papier : figure +
  « Précise la position relative…, puis dis si elles sont perpendiculaires, orthogonales…, ou ni l'un ni l'autre. Justifie. ».
  Niveau 3 · 6 min partout (piège constant).
- **56gen127 « Droite perpendiculaire à un plan ? »** (synth. 2, ex. 6). Variantes `cube`, `pave` ; verdict tiré ½ – ½ ; d plutôt
  une diagonale ; « non » seulement si une droite de α est orthogonale à d. Écrans : verdict (choix), puis justification
  DÉSIGNÉE : deux droites sécantes de α orthogonales à d (toute paire juste acceptée ; parallèles, confondues, hors de α ou non
  orthogonales refusées avec un message), ou une droite de α non orthogonale à d. Corrigé : étape a sans le raisonnement (il
  donnerait la réponse de l'écran 2), étape b par le critère. Papier : « … Justifie à l'aide du critère, en nommant les droites du
  plan que tu utilises. ». Niveau 4 · 7 min (méthode 2, piège 1, verdict = lecture).
- **56gen128 « Plans perpendiculaires »** (expl. 3, ex. 3 ; cube ou parallélépipède à faces BCGF et ADHE carrées). `verifier` :
  verdict (choix), puis une droite de β perpendiculaire à α (oui) ou la perpendiculaire à α menée par un point X de β (non :
  elle sort de β ; argument « deux droites perpendiculaires à un même plan sont parallèles ») ; `construire` (« le plan
  contenant DG et perpendiculaire à ABF ») : une perpendiculaire à α qui coupe l, puis le plan cherché (trois sommets ; points
  alignés = faux avec message). Niveaux 4 · 7 (vérifier), 3 · 6 à 4 · 8 (construire).
- **56gen129 « Distances dans un cube »** (synth. 6). Treize gabarits placés par une des 48 symétries du cube (noms réels
  partout, corrigé compris : `renommer.ts`), arête 2–12 cm ou littérale a (¼) : sommet → plan BDE (a√3 ⁄ 3 ; 2a√3 ⁄ 3 depuis G),
  ACGE, ABGH (a√2 ⁄ 2) ; sommet → BH (a√6 ⁄ 3), BD depuis E (a√6 ⁄ 2), BD depuis A (a√2 ⁄ 2), CG (a√2) ; droites gauches AB-CG,
  AB-CH, BD-EG (a), AE-BD, AE-BH (a√2 ⁄ 2). Points en plus nommés et définis dans l'énoncé (centres de faces, milieux, centre du
  cube, centre du triangle, points au tiers) — dont des leurres. Écrans : pied ou perpendiculaire commune DÉSIGNÉS (toute paire de
  points de la bonne droite), puis la distance (« ex : 5√7/2 ou 5sqrt(7)/2 », « ex : a√5/4 ou a*sqrt(5)/4 » ; décimal proche =
  approchée sans tentative ; carré et longueurs voisines = message ciblé). Niveaux 3 · 7 et 4 · 8.
- **56gen130 « Vrai ou faux : orthogonalité dans l'espace »** — mécanique de 56gen81, banque propre de 95 affirmations (sept thèmes :
  droites orthogonales, droite ⊥ plan, plans ⊥, perpendiculaire commune, distances, plan médiateur, pièges ; 12 à 16 par
  thème), propriétés de l'exercice 2 (a–k) et leurs fausses variantes, vérification rapide seulement.

## 5e (6h), « Géométrie vectorielle du plan et de l'espace » — 56gen131–56gen142 (chantier GÉNÉRATEURS A, 13/12/2026)

- **Décision du professeur** : « les 4e passés en 3D » — NOUVEAUX fichiers 56genN (les générateurs de 4e ne changent pas),
  vecteurs à trois composantes, figure en perspective cavalière à 30° quand il y en a une. Partage : A = calcul vectoriel dans
  l'espace (56gen131–142), B = produit scalaire (56gen143–152). Chapitre `geometrie-vectorielle` (`CH_56_VECTORIELLE`, créée à
  l'identique par A et B ; chapitre et cartes : chantier COURS).
- **Socle « étapes en données »** (`generateurs56/communVectorielle/`) : chaque exercice est une liste d'`EtapeV` (consigne,
  saisie, vérification, deux aides, réponse, récapitulatif, corrigé « comme au tableau » de l'étape) ; `definitionEtapes` en tire
  la `DefinitionEcrans` du socle (`AppEcransTrigo`) — écran, `?code=`, papier (`commun56/adaptateurEcrans56.ts`) et corrigé lisent
  la même source. Saisies : `triplet` (coordonnées ⁄ composantes, trois champs côte à côte), `nombres` (a, b, c ; r, s ; carrés),
  `exact` (√, décimal proche refusé sans tentative), `existence` (« N'existe pas ⁄ Existe », comme 5gen4), `liste` (« Aucune
  valeur ⁄ Au moins une valeur », « + Ajouter une valeur »), `choix` (jugé ✗ ⁄ ✓), `designation` (point ou VECTEUR touché sur la
  figure). Briques partagées `briques.ts` (composantes AB = B − A, k·u, point d'arrivée, norme exacte) ; lecture `lireNombreV`
  (fraction, virgule, « − », √ ⁄ sqrt ⁄ rac, préfixe « x = », unité finale tolérée ; toute autre lettre ou « 3 4 » = illisible —
  `lireNombre56` lisait « 3x » comme 0) ; écritures `nbL` (demis en décimal « 2,5 » comme le manuel, tiers en fraction),
  `racineL` (√q simplifiée), `colL`. Figure du repère `repere.ts` (axes Ox vers l'avant, Oy, Oz, graduations, pavé aux arêtes
  parallèles aux axes ; sans axes : trièdre d'orientation dans un coin) ; cube ⁄ pavé : `communOrthogonalite/figure.ts`.
- **Exemples des champs** : « ex : 13/7 » (un septième n'est jamais une coordonnée tirée : demis et tiers seulement), « ex : 3√7 ou
  3sqrt(7) » (√63 : 63 = 8·7 + 7 n'est la somme de trois carrés ni de trois quarts de carrés — aucune distance entre points à
  coordonnées entières ou demi-entières), « ex : 107 » (carrés de côtés ≤ 108, 107 jamais atteint), « ex : 13,071 » ⁄ « ex : 1071 »
  (distances arrondies). Contrôlés par le collecteur (jamais justes, toujours lisibles).
- **Générateurs** (source 4e ou nouveau ; écrans ; niveau · durée mesurés sur 300 tirages par variante) :
  - **56gen131 « Coordonnées d'un point de l'espace »** — NOUVEAU (expl. 1–2, synth. 1, ex. 9, 21 a). `origine` : pavé OABCDEFG sur
    les axes (fig. 2 du manuel) ; `decale` : pavé ABCDEFGH ailleurs, un sommet connu. Écrans : sommet, milieu d'une diagonale,
    distance exacte. Pièges : x et y échangés (Ox vient vers nous), cote oubliée, écarts au lieu des coordonnées, sens des axes.
    3 · 8 (origine), 4 · 8 (décalé).
  - **56gen132 « Point défini par une relation vectorielle »** ← gen20, gen21. `translation` (1 écran), `symetrique` (AB, A′ = B + AB),
    `relation` (« AM = k·BC » ou « BM = k·AC », ex. 10 b : BC, k·BC, M ; k ∈ {±1, ±2, ±3, ±½, 3⁄2}). 1 · 4, 2 · 6, 3 · 8.
  - **56gen133 « Combinaison de vecteurs de l'espace »** ← gen22 (+ ex. 10 a). `points` (u = AB, v = CD, αu + βv ; ½ avec des
    composantes paires), `parentheses` (réduire en a·u + b·v + c·w, un vecteur répété, « − » devant une parenthèse ; puis
    composantes). 2 · 6–8.
  - **56gen134 « Somme de vecteurs dans un parallélépipède »** ← gen27 (ex. 1, 2 a). Cube ou pavé, somme de trois vecteurs (au moins un
    à remplacer par un vecteur égal), résultat DÉSIGNÉ (origine puis extrémité ; tout représentant accepté). `somme` (deux premiers,
    puis les trois), `comparer` (ex. 1 b : égaux ⁄ opposés ⁄ ni l'un ni l'autre, tiré au tiers ; piège constant). Corrigé : « XY = PQ :
    XYQP est un parallélogramme », Chasles. 2 · 6, 3 · 6.
  - **56gen135 « Placer un point dans un cube »** ← gen23 (ex. 2 b : AM = CG + ½FG). Cube d'arête 6 (internes), quatre points nommés et
    DÉFINIS dans l'énoncé (milieux d'arêtes, centres de faces, centre), dont des leurres d'erreurs typiques ; deux directions
    distinctes. Écrans : point atteint après le premier terme, puis M (désignés). 3 · 6.
  - **56gen136 « Vecteurs colinéaires, points alignés »** ← gen24, gen129. `vecteurs`, `alignes` (AB, CD ⁄ AC, puis k « N'existe pas ⁄
    Existe » — verdict tiré une fois sur deux, non colinéaires : la cote décalée une fois sur deux), `parametre` (ex. 20 a : CD, k, m),
    `directeur` (AB, puis le vecteur directeur parmi quatre : la cote, deux composantes échangées, un signe). 3–4 · 6–8.
  - **56gen137 « Points coplanaires, vecteurs coplanaires »** — NOUVEAU (10.8, 10.9, ex. 3 c, 11 b). `parametre` (AB, AC, r et s par
    deux composantes, m), `vecteurs` (r et s par x et y, puis le verdict : la troisième composante décide, tiré une fois sur deux).
    4 · 10, 3 · 6.
  - **56gen138 « Norme et distance dans l'espace »** ← gen26. `distance` (AB, |AB|), `norme`, `triangle` (les trois carrés, nature :
    quelconque, isocèle, rectangle, rectangle isocèle, équilatéral — au cinquième ; sommet de l'angle particulier au hasard),
    `parametre` (|AB| = N : (m − a)², puis les valeurs de m ; deux ⁄ une ⁄ aucune solution 70 ⁄ 15 ⁄ 15, tiré AVANT les nombres).
    1 · 4–6, 3 · 6, 4 · 8.
  - **56gen139 « Milieu et centre de gravité »** (ex. 4, 9 a, 11 a). `milieu`, `extremite` (AM, B = A + 2AM), `gravite` (I milieu de [BC],
    G), `sommet` (C = 3G − A − B). 1–3 · 4–6.
  - **56gen140 « Décomposer un vecteur dans un parallélépipède »** ← gen82 (remarque de 10.9). Points en plus aux demi-arêtes, AM =
    a·AB + b·AD + c·AE (`depuisA`) ou AI, AJ puis IJ = AJ − AI (`deuxPoints`). 2 · 4, 4 · 10.
  - **56gen141 « Parallélogramme dans l'espace »** ← gen84 (synth. 2, ex. 21–22). `verifier` (AB, DC, verdict : oui ½, ABDC ¼ — l'ordre des
    lettres —, D décalé ¼), `nature` (D = A + BC, |AB|² et |AD|², |AC|² et |BD|², nature au quart : rectangle reconnu par ses
    diagonales égales, sans produit scalaire). 4 · 8–10.
  - **56gen142 « Avions et drone : vecteurs-positions »** ← gen86 (expl. 4 et 8 e). `avions` (position en km, altitude donnée en m ;
    vecteur du premier au second ; distance au mètre près), `drone` (somme de cinq déplacements en m, distance à la base). Profil
    `calcul: 'calculatrice'`, `calculatriceIndispensable`. 5 · 9, 4 · 7.
- **Écartés (4e → 5e (6h))** : gen25 orthogonalité, gen29 ⁄ gen90 applications physiques, gen64 quiz → chantier B (produit scalaire,
  quiz du chapitre) ; gen28 comparaison (lecture de longueur ⁄ direction ⁄ sens sur un quadrillage : sans objet sur une perspective)
  ; gen83 construire une somme au quadrillage (plan ; la somme dans l'espace est 56gen134) ; gen85 démontrer avec des vecteurs
  (écrans de rédaction plane ; l'alignement et le parallélogramme dans l'espace sont 56gen136, 56gen141) ; gen87 rivière, gen88
  terrains, gen89 viser une cible (intrinsèquement plans, ne servent pas le chapitre) ; gen91 détective (non repris) ; gen130 Chasles
  sans figure (indépendant de la dimension : la 4e suffit).
- **Branchements** : `registry.ts` (bloc « 56gen131–142 »), `chapitresFonctionnels.ts`, `EVALUATION_ADAPTER_REGISTRY_56`
  (`versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts` (ids de section PROVISOIRES : repere, composantes, chasles,
  definition, colinearite, coplanarite, norme, decompositionGeometrique, comparaison, applications — à ajuster à la fusion). Pas de
  `REGROUPEMENTS`. Profils sans cas particulier (aucun cas « bidon » tiré : vecteurs jamais nuls, au plus une composante nulle) ;
  verdicts hors de la `forme` et des critères.
- **Vérifié** (outils `scripts/verif-vectorielle/generateursA-*` ; les `.ts` se lancent après `esbuild --bundle --platform=node
  --alias:@src=src`) : collecteur 300 tirages par variante + 300 libres (13 800 tirages, 30 009 écrans) — réponses RECALCULÉES par
  des solveurs indépendants (`generateursA-solveurs.ts` : Cramer pour r et s, rapports pour k, classement des triangles et des
  parallélogrammes, chemins dans le solide) et écrites de plusieurs façons (fractions, virgule, « − », √ ⁄ sqrt, « km »), chaque champ
  modifié refusé, « abc » illisible, exemple du placeholder lisible et jamais juste, aucun message ciblé ni « approchée » sur une
  réponse juste, ?code= rejoué identique, 599 841 formules KaTeX strictes, 46 857 égalités numériques du corrigé vérifiées, aucune
  majuscule d'insistance : 0 anomalie. Verdicts (2 000 tirages) : 134 égaux ⁄ opposés ⁄ aucun 35 ⁄ 31 ⁄ 34 % ; 136 colinéaires 51 %,
  non colinéaires par la cote 54 % ; 137 coplanaires 52 % ; 138 natures 19–21 % chacune, solutions 2 ⁄ 1 ⁄ 0 70 ⁄ 16 ⁄ 14 % ; 141
  oui ⁄ ABDC ⁄ décalé 50 ⁄ 24 ⁄ 26 %, natures 25 % chacune. Playwright (build de test, iPhone 13 clair au toucher et 1 280 px sombre,
  deux `?code=` par variante) : 124 parcours, 221 écrans justes validés (désignation touchée, existence, liste, choix), 62 passes
  fausses (écran clos, réponse révélée), 54 passes illisibles (message au gabarit, aucune tentative), aides à deux niveaux ouvertes,
  cibles des points 54–57 px : 0 défaut (0 erreur console, scrollWidth = largeur, 0 `.katex-error`, 0 « $ », figures et champs jamais
  rognés). « Je bloque » : n'apparaît qu'avec la carte du générateur dans le chapitre (chantier COURS, non fusionné ici).
  Documents réels (serveur Vite de contrôle, `construirePlan` → `genererDocumentsDepuisPlan`, toutes les variantes : évaluation
  2 séries calculatrice interdite ⁄ autorisée + aménagée + corrigé + grille + Word copie ⁄ corrigé ⁄ grille ; feuille une et deux
  colonnes) : 20 HTML, 0 débordement ni formule coupée à 680 ⁄ 820 ⁄ 1 280 px, 0 `.katex-error`. Build complet : vert.

## 5e (6h), « Géométrie vectorielle du plan et de l'espace » — 56gen143–56gen152 (chantier GÉNÉRATEURS B, 13/12/2026)

- **Convention** : celle de 56gen126–130 (`5e-6h/App56genN.tsx` sur le socle `AppEcransTrigo`, code dans
  `5e-6h/generateurs56/<nom>/` : `index.ts` + DÉCOMPOSITION en tête, `format.ts`, `definition.ts`, `corrigeDetaille.ts`,
  `profil.ts` (module LÉGER, lu par l'appli et l'adaptateur), `exportEvaluation.ts` sur `commun56/adaptateurEcrans56.ts`).
  En-tête « 5e (6h) — Entraînement » ⁄ « Géométrie vectorielle du plan et de l'espace » ; chapitre `geometrie-vectorielle`
  (`CH_56_VECTORIELLE`, même constante que le chantier A, une seule fois dans le registre). Registres : `registry.ts`,
  `EVALUATION_ADAPTER_REGISTRY_56` (56gen143–151, `versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts`,
  `QUIZ_THEMES_EVALUATION_PILOTE` (56gen152), `banquesVraiFaux.ts`, `chapitresFonctionnels.ts`. **Ids de section
  PROVISOIRES** (plan du COURS inconnu au moment du chantier) : `produit-scalaire`, `projection-orthogonale`,
  `produit-scalaire-composantes`, `angle-deux-vecteurs`, `orthogonalite`, `al-kashi`, `travail-force`,
  `proprietes-produit-scalaire` — à ajuster à la fusion. Pas de `REGROUPEMENTS` (énoncés à figure ou à données propres).
- **Module commun** `generateurs56/communProduitScalaire/` : `index.ts` (vecteurs du plan ⁄ de l'espace, valeurs exactes
  (p ⁄ q)·√m `Rad` — cosinus des angles remarquables, normes —, lecture `lireNombreV` : unités « ° », « J », « N »
  retirées, milliers espacés ; `statutExact` (10⁻⁹), `statutArrondi` (écart ≤ une demi-unité du rang demandé : l'arrondi
  et toute valeur plus précise sont justes), `estApprochee` (décimal proche d'une valeur exacte → message SANS tentative),
  `lireExpression` (expression en k ou m comparée en trois valeurs ; sans `nettoyer56`, qui retirait un « m » final pris
  pour une unité), `champsComposantes` (un champ par composante « x_{\overrightarrow{AB}} = », comme la 4e)) et
  `figures.ts` (deux vecteurs de même origine et leur angle ; quadrillage ; triangle équilatéral, cube et tétraèdre
  régulier en perspective cavalière à 30° avec figure touchable `FigureSommets` ; plan incliné ; pointes de flèche en
  polygones, jamais de `<marker>` à identifiant ; fond blanc ; deux vecteurs portés par la même droite décalés de 6 px).
- **Notation** : produit scalaire u⃗ • v⃗ (`\bullet`, comme le manuel), g = 9,81 N/kg écrit dans chaque énoncé qui
  utilise le poids.
- **56gen143 « Produit scalaire : la définition »** (expl. 6–7, synth. 4, ex. 16 a–b) : `remarquable` (signe puis valeur
  exacte ; 90° = cas particulier facultatif `angle-droit`), `quelconque` (signe puis centième), `angle` (cos θ fraction
  puis θ au dixième, « L'angle existe ⁄ n'existe pas » comme 5gen4), `cauchySchwarz` (même écran, impossible une fois sur
  deux). Profil `exacte` ⁄ `calculatrice` ; `calculatriceIndispensable` : quelconque, angle.
- **56gen144 « Produit scalaire par projection »** (synth. 5, ex. 16 c) : quadrillage, un vecteur horizontal (ou vertical)
  et un oblique ; longueur de la projection, sens (choix), produit. Corrigé avec la figure annotée (projetés en
  pointillé). Jamais de vecteurs perpendiculaires.
- **56gen145 « Produit scalaire dans une figure »** (ex. 12, 14, 15) : triangle équilatéral (13 gabarits), cube (15),
  tétraèdre régulier (13), côté 2 à 6 ; méthode de l'ANGLE (angle en degrés puis valeur exacte k·a²) ou du PROJETÉ (désigné
  en touchant la figure, mode `sommets`, puis valeur). Chaque gabarit recalculé en coordonnées par le collecteur (angle
  remarquable, pied nommé, égalités de vecteurs des aides). `forme` = méthode.
- **56gen146 « Produit scalaire par les composantes »** (synth. 6, ex. 16 d, 17) : `plan`, `espace` (produit puis
  normes exactes), `points` (composantes de AB⃗, de CD⃗, puis le produit), `pointDroite` (AB⃗ • AB⃗, t, coordonnées de
  E ; ex. 17 b 2).
- **56gen147 « Angle entre deux vecteurs »** (synth. 7, ex. 18 a) : `plan`, `espace`, `triangle` (angle en un sommet d'un
  triangle de l'espace) ; produit, normes, angle au dixième ; aigu ⁄ obtus tirés à parts égales ; `calcul: calculatrice`.
- **56gen148 « Vecteurs orthogonaux et paramètres »** (RECOPIE 3D de gen25 ; synth. 8, ex. 8, 19, 20 b) : `test` (produit
  puis verdict), `parametre1` (expression en k ou m avec aperçu, puis la valeur ; paramètre dans un point une fois sur
  trois), `parametre2` (expression, puis « Aucune valeur ⁄ Au moins une valeur » + un champ par valeur ; deux solutions
  55 %, double 15 %, aucune 30 %), `triangle` (trois produits, puis rectangle en A, B, C ou pas). Verdicts jamais cas
  particulier.
- **56gen149 « Théorème d'Al Kashi »** (synth. 9, ex. 18 b) : `cote` (a² puis a ; exacts si l'angle vaut 60° ou 120°),
  `angle` (cos fraction puis angle), `coordonnees` (trois longueurs exactes puis angle), `resultante` (RECOPIE de gen29
  écrite avec le produit scalaire : F⃗₁ • F⃗₂ puis ‖F⃗₁ + F⃗₂‖, signe « + »).
- **56gen150 « Travail d'une force »** (expl. 5, ex. 6, 29 c, 30) : `angle` (nature puis W ; tracteur, cheval, chariot
  retenu, freins, plateau porté : 90° une fois sur dix), `poids` (P puis W, monte-charge ⁄ funiculaire), `pente` (angle
  90° ± α puis W ; train, luge, funiculaire), `composantes` (W = F⃗ • d⃗ puis nature).
- **56gen151 « Équilibre de forces dans l'espace »** (RECOPIE 3D de gen90 ; ex. 29 a–b) : lustre à trois câbles ou anneau
  tenu par trois cordes ; composantes de F⃗₃ = −(F⃗₁ + F⃗₂), puis intensité au dixième.
- **56gen152 « Vrai ou faux : produit scalaire »** — mécanique de 56gen130, banque propre de 102 affirmations (neuf thèmes :
  nombre ou vecteur (ex. 5), définition et signe, projection, propriétés 10.13, repère orthonormé, orthogonalité,
  Al Kashi, travail, pièges ; 11 ou 12 par thème), vérification rapide seulement.
- **Générateurs 4e de « Calcul vectoriel » repris par B** : gen25 (→ 56gen148), gen29 (→ famille `resultante` de 56gen149),
  gen90 (→ 56gen151), gen64 (le quiz 4e : remplacé par 56gen152, centré sur le produit scalaire ; le calcul vectoriel de
  base est au chantier A). Les autres 4e sont au chantier A.

## 5e (6h), « Géométrie analytique de l'espace » — 56gen153–56gen164 (chantier GÉNÉRATEURS A, 14/12/2026)

- **Décision du professeur** : les générateurs 4e de « Géométrie analytique plane » qui ont un sens dans l'espace, passés en
  3D (NOUVEAUX fichiers 56genN, la 4e ne change pas), plus des nouveaux. Partage : A = droites et plans (56gen153–164), B =
  matrices, déterminants, systèmes, quiz (56gen165–176). Chapitre `geometrie-analytique-espace` (`CH_56_ANALYTIQUE_ESPACE`,
  créée à l'identique par A et B ; chapitre et cartes : chantier COURS).
- **Socle** `generateurs56/communAnalytique/` : `etapes.ts` (`definitionEtapesA` : les saisies du socle vectoriel passent par
  `communVectorielle/etapes.ts::definitionEtapes`, INCHANGÉ ; saisies propres `equation`, `droiteCart`, `parametriques`,
  `parametriquesPlan`, `affine`, `direction`, `pointDe` — voir `saisie-reponses.md`, « Équations de plans et de droites »),
  `lineaire.ts` (lecture du premier degré, aperçu KaTeX de ce qui est tapé), `index.ts` (plan = vecteur normal + second
  membre, droite = point + vecteur ; écritures du manuel : « π ≡ 2x − 3y + z = 5 », paramétriques en accolade, cartésiennes
  « (x − 2)/3 = (y + 1)/2 = (z − 3)/(−1) » et cas à composante nulle), `briques.ts` (étapes partagées : paramétriques,
  cartésiennes, équation de plan, vecteur directeur ⁄ normal, milieu, appartenance à un plan, distance exacte ; exemples des
  champs paramétriques choisis POUR L'INSTANCE), `figure.ts` (repère en perspective cavalière à 30°, plans teintés, droites,
  pointillés de lecture). Tous les tirages sont construits À REBOURS (point d'intersection, pied, paramètre choisis d'abord) ;
  verdicts tirés AVANT la boucle de rejet.
- **Corrigé** : une ligne de calcul est alignée sur son premier « = » — un système (`cases`) dans une ligne de calcul est mis
  entre accolades (`{\begin{cases}…\end{cases}}`), sinon il est coupé (`.katex-error`). Le collecteur rend séparément les deux
  morceaux de chaque ligne.
- **Générateurs** (source 4e ou nouveau ; écrans ; niveau · durée mesurés) :
  - **56gen153 « Équations d'une droite de l'espace »** ← gen42 (synth. 1–3, expl. 2 e, ex. 7 série 1). `pointVecteur`
    (paramétriques, cartésiennes) 1 · 6 ; `deuxPoints` (vecteur directeur, paramétriques, cartésiennes) 3 · 8 ;
    `composanteNulle` (une ou deux composantes nulles : coordonnée fixe) 3 · 6 ; `appartient` (λ par la première équation,
    verdict ½ – ½) 3 · 6.
  - **56gen154 « Droite donnée par deux plans »** — NOUVEAU (synth. 4 et 12, ex. 7 série 2, 2 c). `systeme` (z = λ : x puis y
    en fonction de λ, vecteur directeur ; leurres = vecteurs normaux) 4 · 8 ; `planRepere` (d = Oxy ∩ π : un point, un vecteur
    directeur, paramétriques) 4 · 8 ; `orthogonale` (par M ⊥ π : vecteur directeur, paramétriques, cartésiennes) 3 · 8.
  - **56gen155 « Équations d'un plan »** — NOUVEAU (synth. 5–7, 11, expl. 3, ex. 10). `pointVecteurs` (paramétriques,
    cartésienne) 2 · 6 ; `troisPoints` (AB, AC, cartésienne) 3 · 8 ; `parametriquesVersCart` (cartésienne, D ∈ π ? ½ – ½)
    3 · 6 ; `paralleleDroite` (BC, cartésienne) 2 · 6. Aide 2 = le déterminant posé pour l'instance ; leurre « signe du
    cofacteur de la deuxième ligne ».
  - **56gen156 « Plan et vecteur normal »** — recopie de l'idée de gen45 ⁄ gen46 (synth. 13–14, expl. 5, ex. 10 série 2, 11,
    16 k). `pointNormal` (équation, D ∈ π ?), `perpendiculaireDroite`, `parallelePlan`, `normalParam` (vecteur normal, équation)
    2 · 6 ; `mediateur` (milieu, vecteur normal, équation) 3 · 8. Vecteur normal jamais parallèle à un axe en `normalParam`
    (l'exemple « 13/7 » y serait juste).
  - **56gen157 « Plans et droites particuliers »** — NOUVEAU (expl. 4, ex. 1). `lire` (nature — quatre descriptions, jamais une
    autre vraie ; un point parmi quatre, l'ordre x ⁄ y échangé en leurre) 2 · 5 ; `ecrire` (plan x = k, droite à deux
    coordonnées fixes) 2 · 6 ; `figure` (le plan ou la droite dessiné, équation parmi quatre ; droite dessinée à au moins 0,8
    unité de l'axe parallèle, pointillés jusqu'aux axes) 2 · 3.
  - **56gen158 « Traces d'un plan »** — NOUVEAU (synth. 15, expl. 6, ex. 3). `axes` (x, y, z des points d'intersection —
    « N'existe pas ⁄ Existe », trois écrans toujours ; trace sur un plan du repère) 3 · 10 ; `depuisTraces` (x/p + y/q + z/r = 1,
    D ∈ π ?) 3 · 6. Figure des traces dans le corrigé (et l'énoncé de `depuisTraces`) ; |p| ≤ 4 sur Ox.
  - **56gen159 « Deux plans : parallèles, perpendiculaires »** ← gen45, gen95 (synth. 16–18, ex. 13, 15 b). `position`
    (parallèles ⁄ confondus ⁄ sécants ¼ ⁄ ¼ ⁄ ½, puis perpendiculaires ? — 60 % des sécants) 2 · 6 ; `parametrePerp` (n₁ • n₂ en
    fonction de m, m) 2 · 6 ; `parametrePara` (k, valeurs de m — aucune une fois sur trois) 3 · 6.
  - **56gen160 « Droite et plan : point de percée, parallélisme »** ← gen48, gen95 (synth. 16, 17, 19, expl. 7, ex. 12, 14,
    20). `percee` (λ, I) 2 · 6 ; `deuxPoints` (AB, λ, I) 3 · 8 ; `position` (u • n, sécante ⁄ parallèle ⁄ incluse au tiers)
    3 · 6 ; `parametre` (m, strictement parallèle ou incluse ½ – ½) 3 · 6.
  - **56gen161 « Deux droites de l'espace »** ← gen48, gen95, gen97 (expl. 7 c, ex. 12 d, f, 15 a). `position` (vecteurs
    colinéaires ?, position : sécantes ⁄ gauches ⁄ parallèles ⁄ confondues 3 ⁄ 3 ⁄ 2 ⁄ 1) 3 · 6 ; `intersection` (λ et μ, I)
    2 · 6 ; `orthogonales` (u₁ • u₂ en fonction de m, m) 2 · 6 ; `drones` (trajectoires sécantes ⁄ parallèles ⁄ gauches,
    collision ? — collision ⁄ croisement ⁄ gauches ⁄ parallèles 30 ⁄ 30 ⁄ 25 ⁄ 15) 3 · 6.
  - **56gen162 « Distance d'un point à un plan »** ← gen47, gen96 (synth. 19 a, ex. 4 b, 16). `projection` (paramétriques de
    la perpendiculaire, λ, Q, distance) 3 · 10 ; `formule` (numérateur signé, distance) 1 · 6 ; `paralleles` (un point de α,
    distance) 2 · 6 ; `symetrique` (Q, P′) 2 · 6.
  - **56gen163 « Distance d'un point à une droite »** ← gen47, gen96 (synth. 19 b, expl. 8 d, ex. 16 d–g). `plan` (plan ⊥ d
    par P, λ, Q, distance) 3 · 10 ; `symetrique` (Q, P′) 2 · 6.
  - **56gen164 « Perpendiculaire commune de deux droites gauches »** — NOUVEAU (ex. 15 c, 32). Six écrans : PQ • u₁ = 0 et
    PQ • u₂ = 0 tapées en λ et μ (à un facteur près), λ et μ, P, Q, distance. 6 · 16 (méthode 2).
- **Écartés (4e → 5e (6h))** : gen43 lecture graphique, gen44 construction, gen132 « lire une droite » (lecture sur un
  quadrillage plan : sans objet en perspective — la lecture dans l'espace est 56gen157 `figure`) ; gen46 caractéristiques
  (pente, ordonnée à l'origine, angle avec Ox : notions du plan ; le vecteur normal est 56gen156) ; gen49, gen50, gen92, gen93,
  gen98 (cercle), gen51–53 (parabole), gen54, gen131 (lieux), gen94 (droites remarquables d'un triangle : géométrie plane) —
  propres au plan, hors du chapitre ; gen65 quiz → chantier B (56gen176) ; gen99 détective (non repris).
- **Branchements** : `registry.ts` (bloc « 56gen153–164 »), `chapitresFonctionnels.ts`, `EVALUATION_ADAPTER_REGISTRY_56`
  (`versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts` (ids de section PROVISOIRES : droites, plans,
  vecteur-normal, plans-droites-particuliers, traces, parallelisme-orthogonalite, point-de-percee, positions-droites,
  distances — à ajuster à la fusion). Pas de `REGROUPEMENTS`. Profils sans cas particulier ; verdicts hors de la `forme`.
- **Même `?code=`, même exercice partout** : jamais de `.sort(() => Math.random() - 0.5)` dans un tirage — le nombre
  d'appels du comparateur dépend du moteur JavaScript (mesuré le 14/12/2026 : 536 tirages dans Node, 499 dans Chromium pour
  les mêmes 199 tris), donc la suite du tirage diverge (56gen158 : énoncé de Chromium ≠ corrigé calculé dans Node). Mélange
  de Fisher-Yates (nombre de tirages fixe). Même défaut, non corrigé ici (hors plage), dans `orthogonaliteParametres` et
  `distancesCube`.
- **Vérifications** (`scripts/verif-analytique/generateursA-*`) : `generateursA-collecteur.ts` (300 tirages par variante +
  libre, soit 15 300 : 38 247 écrans, 61 209 réponses justes en plusieurs écritures acceptées, champs modifiés refusés,
  « abc » → `parse_error`, exemples « ex : … » jamais justes, aperçus KaTeX et lignes de calcul coupées au « = » rendues en
  `strict`, 28 124 égalités du corrigé recalculées, comptes des verdicts ; 0 anomalie) avec les solveurs indépendants de
  `generateursA-solveurs.ts` ; `generateursA-verif.mjs <build> [captures]` (Playwright, iPhone 13 clair et 1280 px sombre,
  toutes les variantes : réponses justes, passe fausse, saisie illisible, aides, défauts mesurés — `PORT_VERIF` si le port
  est pris) ; `generateursA-documents.mjs` (pipeline papier DANS le navigateur — serveur vite de dev — : évaluation 2 séries,
  version aménagée, feuille, Word copie ⁄ corrigé ⁄ grille ; débordements mesurés contre le conteneur A4, pas la fenêtre).

## 5e (6h) — Détective d'erreurs 56gen177–56gen180 (chantier DÉTECTIVES, 14/12/2026)

Quatre « Détective d'erreurs » (processus 3 TRANSFÉRER), un par chapitre, mécanique de 56gen94 ⁄ 56gen117 : une copie
d'élève de quelques lignes, UNE seule ligne fausse (position tirée : ≈ 25 % pour chacune des quatre places possibles), les
lignes suivantes en découlent (erreur propagée, jamais une seconde erreur). Variantes = types d'erreur (`groupe_erreur`).

- **Socle commun** `5e-6h/generateurs56/communDetective56/` : `index.ts` (`ScenarioDetective` : énoncé, tableau ⁄ figure,
  trois lignes justes d'avance dont `av` (0 à 3) sont gardées, ligne fausse, lignes propagées, règle du cours, correction ;
  `outilsDetective(spec)` → copie, définition d'écrans, corrigé détaillé, adaptateur papier), `ecriture.ts` (écriture
  LaTeX des polynômes, intervalles, coefficients sans « 1m »), `saisie.ts` (liste « Aucune valeur ⁄ Au moins une valeur » +
  un champ par valeur, lecture d'un nombre avec unité). Un dossier par générateur : `index.ts` (DÉCOMPOSITION en tête,
  catalogue, tirage), `modele.ts` (scénarios), `definition.ts`, `exportEvaluation.ts` ; appli `5e-6h/App56gen17x.tsx`
  sur le socle `AppEcransTrigo` (crochet `window.__debug56genN` en dev ou `?dev=1`).
- **Écrans** (toujours trois, le nombre d'écrans ne trahit rien) : (1) « Quelle ligne est fausse ? » (choix parmi les
  lignes, une tentative) ; (2) « Quelle erreur a été commise à la ligne k ? » (quatre descriptions, la bonne + trois
  erreurs voisines, une tentative ; message ciblé du choix faux) ; (3) « Corrige la résolution à partir de la ligne k » :
  SAISIE (trois tentatives, valeur de la copie → message ciblé, illisible → sans tentative, au gabarit) ou, pour une
  erreur de raisonnement, « Corrige la conclusion de l'élève » (choix, une tentative). Aides à deux niveaux, jamais la
  réponse. Corrigé « comme au tableau » : la ligne refaite ≠ la copie, blocs « Ligne k » ; une transformation par ligne de
  calcul (`eclaterLigneCalcul` du socle : « , », « ; », `\quad`, « ou », ⟺ ⁄ ⇒ ouvrent une ligne, chaîne longue coupée en
  « A = B », « = C »), pour tenir à 390 px.
- **56gen177 « continuité »** (`detectiveContinuite`, `CH_56_CONTINUITE`, point 5 `valeurs-intermediaires`) :
  `domaineOublie`, `pointIsole`, `parametreDivision` (liste des m, « Aucune ⁄ Au moins une valeur »), `factorisation`
  (k = a − r), `epsilonDelta` (tout 0 < δ ≤ ε ⁄ |m| est juste), `bolzanoSansContinuite`, `produitPositif`, `dichotomie`
  (a₃ et b₃ côte à côte).
- **56gen178 « équations trigonométriques »** (`detectiveEquationsTrigo`, `CH_56_EQUATIONS_TRIGO`, point 8
  `extremums-sinusoide`) : `secondeFamille`, `periodeNonDivisee`, `tangentePeriode`, `tanMoins`, `divisionCos`,
  `duplicationFausse` (cos 2x, quatre formes), `inequationArc` (x₁, x₂ exacts « ex : 3π/7 ou 3pi/7 », lus modulo 2π),
  `extremumNegatif`. Solutions = une SÉRIE par ligne (outils de `communEquationsTrigo` : découpage libre, kπ = 2kπ ∪ π + 2kπ).
- **56gen179 « orthogonalité dans l'espace »** (`detectiveOrthogonalite`, `CH_56_ORTHOGONALITE`, point 7 `plan-mediateur`,
  figure du cube de `communOrthogonalite`) : `uneSeuleDroite` (désigner une droite du plan, sécante à la première et ⟂ d,
  au TOUCHER), `parallelesEspace`, `gauchesOrthogonales` (cinq positions), `plansSansDroite`, `distanceOblique` (longueur
  exacte « ex : 4√7 ou 4sqrt(7) », unité cm), `perpendiculaireCommune`, `planMediateur` (désigner le plan par trois
  sommets). Configurations canoniques renommées par une des 48 symétries du cube (noms rangés : « (BD) », « carré ABCD »).
- **56gen180 « géométrie vectorielle »** (`detectiveVectorielle`, `CH_56_VECTORIELLE`, point 17
  `applications-geometriques`) : `ordreAB` (trois composantes côte à côte), `coteOubliee` (|AB| exact), `colineariteDeux`,
  `coplanariteTroisieme`, `travailSinus` (W à l'unité, J), `angleSupplementaire` (angle au dixième, °),
  `orthoParColinearite` (m en fraction), `alKashiSigne` (a au dixième, cm). Valeur trop arrondie : message sans tentative.
- **Niveau constant** : `criteresDifficulte` {3 étapes, méthode 1, piège 0, nombres 0, `sansCharge`} → niveau 3 · 8 min
  pour toutes les variantes ; `profilInstance` = { forme: variante }.
- **Branchements** (blocs commentés « 56gen177–180 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_56` (`versionPapier`),
  union `IdGenerateurPilote`, `generateursPilote.ts`. Papier : énoncé, figure ⁄ tableau, « Copie de l'élève : » (lignes
  numérotées, marge rouge), « Une seule ligne de cette résolution est fausse… Trouve-la, explique l'erreur et corrige la
  résolution. » ; corrigé = ligne, erreur, correction.
- **Vérifications** (`scripts/verif-detectives/`) : `collecteur.ts` + `solveurs.ts` (solveurs indépendants ; 500 tirages
  par variante = 15 500 tirages, 1 036 182 formules KaTeX strictes, 37 950 réponses justes acceptées, 28 325 fausses
  refusées, 10 500 valeurs de la copie refusées avec leur message, 14 000 saisies illisibles sans tentative, exemples des
  placeholders jamais justes, `?code=` reproductible, 0 anomalie) ; `attentes.ts` → `verif-generateurs.mjs` (Playwright,
  iPhone 13 clair au toucher et 1 280 px sombre, trois `?code=` par variante : parcours juste avec aides, illisible,
  deux essais faux puis « Je bloque » au bon point, conclusion fausse close, corrigé déplié ; 186 parcours, 353 écrans
  validés, 44 saisies illisibles sans tentative, 44 « Je bloque » au bon point, 441 contrôles de page — 0 erreur console,
  0 débordement ; sur téléphone, la feuille « Aide » se ferme avant de toucher la figure, comme le ferait l'élève) ; `documents-navigateur.ts` →
  `documents.mjs` (documents réels du panneau : évaluations 2 séries interdite ⁄ autorisée, aménagées, corrigés, grilles,
  feuilles ; 72 documents, 140 contrôles, 216 mesures — 680 px en impression, 820 et 1 280 px à l'écran —, 0 débordement,
  0 `.katex-error`).

## 5e (6h), « Géométrie analytique de l'espace » — 56gen165–56gen176 (chantier GÉNÉRATEURS B, 14/12/2026)

- **Convention** : celle de 56gen126–152 (`5e-6h/App56genN.tsx` sur le socle `AppEcransTrigo`, code dans
  `5e-6h/generateurs56/<nom>/` : `index.ts` + DÉCOMPOSITION en tête, `etapes.ts`, `definition.ts`, `exportEvaluation.ts`).
  En-tête « 5e (6h) — Entraînement » ⁄ « Géométrie analytique de l'espace » ; chapitre `geometrie-analytique-espace`
  (`CH_56_ANALYTIQUE_ESPACE`, même constante que le chantier A). Lignes de registre en blocs commentés « 56gen165–176 » :
  `registry.ts`, `chapitresFonctionnels.ts`, `EVALUATION_ADAPTER_REGISTRY_56` (56gen165–175, `versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts`, `QUIZ_THEMES_EVALUATION_PILOTE` (56gen176), `banquesVraiFaux.ts`,
  `REGROUPEMENTS`. **Ids de section PROVISOIRES** (plan du COURS inconnu au moment du chantier, à ajuster à la fusion) :
  `matrices`, `determinants`, `proprietes-determinants`, `equation-plan-determinant`, `methode-gauss`, `regle-cramer`,
  `systemes-lineaires`, `interpretation-geometrique`, `discussion-systeme` ; quiz : `equations-droite`, `equations-plan`,
  `vecteur-normal`, `parallelisme-orthogonalite` en plus.
- **« Étapes en données »** `generateurs56/communSystemes/` (module commun, NOUVEAU) : `rationnel.ts` (rationnels exacts),
  `polynome.ts` (lecteur EXACT de polynômes : x, y, z, λ ⁄ lambda ⁄ l, μ ⁄ mu ⁄ µ, m, L1…L3, produit implicite, indices
  Unicode), `matrices.ts` (déterminant, mineur, cofacteur, Sarrus, Gauss de RÉFÉRENCE — α > 0, coefficients premiers entre
  eux —, écritures KaTeX `matriceL`, `systemeL`, `equationL`…), `etapes.ts` (une étape = consigne, saisie, aides, réponse,
  récapitulatif, corrigé ; `definitionSysteme` en fait une `DefinitionEcrans` ; saisies : nombres, existence, choix (message
  ciblé jamais sur la bonne option), matrice, opération de Gauss + nouvelle ligne, ensemble des solutions, expression en m,
  équation de plan à un facteur près, liste), `resolution.ts` (remontée d'un système échelonné, inconnues libres λ puis μ).
  Écran = papier = corrigé : mêmes fonctions.
- **Socle (ajouts purs)** : modes `matrice` et `ensembleSolutions` (`ecransTrigo.types.ts`, `EtapeEcransTrigo.tsx`),
  composants NOUVEAUX `entrainement/components/GrilleMatrice.tsx` et `EnsembleSolutionsSysteme.tsx` — voir
  `saisie-reponses.md`, « Grille de MATRICE » et « Ensemble des solutions d'un SYSTÈME ».
- **56gen165 « Lire et écrire une matrice »** : `genre` (genre p × n, un terme a_ij, la place d'un nombre), `termeGeneral`
  (grille p × n depuis a_ij = …), `systeme` (grille 3 × 4 à barre depuis des équations écrites dans le désordre : membres
  échangés, inconnue absente).
- **56gen166 « Déterminant d'ordre 2, règle de Sarrus »** : `ordre2`, `sarrus` (somme descendante, somme montante, |A|),
  `sens` (deux matrices, carrée ou non tiré une fois sur deux pour CHACUNE : « N'existe pas ⁄ Existe » puis la valeur).
- **56gen167 « Mineurs, cofacteurs, développement »** : `cofacteur` (mineur, cofacteur ; signe « − » plus souvent),
  `developpement` (ordre 3) et `ordre4` : la rangée la plus pratique est UNIQUE par construction (deux zéros à l'ordre 3,
  trois à l'ordre 4, aucune autre rangée n'en a autant) — choix de la rangée, cofacteur du seul terme non nul, |A|.
  **Piège corrigé (14/12/2026)** : les zéros étaient placés par `sort(() => Math.random() − 0.5)` — le résultat d'un tri à
  comparateur aléatoire DÉPEND DU MOTEUR (Node et Chromium donnaient deux matrices différentes pour le même `?code=`, Safari
  aurait pu en donner une troisième) ; remplacé par le mélange de Fisher-Yates (`melanger`). Contrôle : 1 480 instances
  (40 graines × variante, 56gen165–175) identiques en Node et dans Chromium. **À ne jamais réutiliser** dans un générateur.
- **56gen168 « Propriétés des déterminants »** : `sansCalcul` (propriété — rangée nulle, deux rangées proportionnelles, une
  rangée combinaison des deux autres, aucune — puis |A| ; une seule propriété s'applique, cherchée par orientation),
  `transformation` (|A| donné ; |B| et |C| obtenus par permutation, multiplication d'une rangée, de toute la matrice (r³),
  ajout d'un multiple d'une autre rangée).
- **56gen169 « Équation d'un plan par un déterminant »** : `troisPoints` (AB⃗, AC⃗, cofacteurs a b c, équation) et `vecteurs`
  (a b c, équation) ; équation tapée jugée à un facteur non nul près ; placeholder = équation lisible et FAUSSE de l'instance.
- **56gen170 « Méthode de Gauss, ligne par ligne »** (décision du professeur) : pour chaque opération, l'élève ÉCRIT
  l'opération (« L₂ → 3L₂ − 2L₁ », toute combinaison α·L_i + β·L_j avec α ≠ 0 qui annule le terme est acceptée) puis remplit
  la nouvelle ligne (jugée pour SON opération) ; l'écran suivant repart de la ligne de référence. Puis l'ensemble S construit
  (substitution) et l'interprétation (choix). Familles `unique`, `simple`, `double`, `impossible` (trois plans),
  `rectangulaire` (deux équations, trois inconnues : droite 70 %, plan 15 %, vide 15 %), `troisDroites` (trois équations, deux
  inconnues : point ⁄ vide). Groupe à verdict `groupe_systeme_3x3` (unique, simple, double, impossible). Corrigé : la
  combinaison des lignes sur une ligne, « = » la nouvelle ligne sur la suivante (d'un seul tenant, elle sortait de la page).
- **56gen171 « Règle de Cramer »** : `deux` (|A|, |A₁|, |A₂|, puis le couple, fractions exactes) et `trois` (solution entière).
  Corrigé de Sarrus (56gen166, 56gen171) : produits descendants sur toute la largeur, « = » leur somme, de même pour les
  montants, puis |A| = … − (…) (d'un seul tenant, la ligne sortait de la page, surtout dans un groupe a), b), c)).
- **56gen172 « Solution unique ou non ? »** : `systeme` (même membre de gauche, deux équations, multiple, « 0 = 0 », |A| ≠ 0,
  |A| = 0 : verdict puis raison) et `ensemble` (ensembles possibles ou non, dont plan ∪ point DU plan — possible — et réunion de
  deux droites ; verdict puis nature ⁄ raison). Énoncé : ensemble écrit SANS `\left…\right` (`ensembleSecable`) pour que la
  ligne se coupe après « + », « ∈ », « ∪ ».
- **56gen173 « Interprétation géométrique d'un système »** : `deuxDroites` (position — choix — puis ensemble des points
  communs construit) ; `troisPlans` (matrice échelonnée DONNÉE, nature de l'intersection puis configuration parmi sept :
  point, droite (plans distincts ⁄ deux confondus), plan, vide (droites parallèles deux à deux ⁄ deux plans parallèles ⁄ trois
  plans parallèles) ; « aucun point commun ⇒ parallèles » est le piège visé).
- **56gen174 « Discuter un système avec un paramètre »** : `deux` (|A| du 1er degré en m, une valeur) et `trois` (|A| du
  2e degré, deux racines entières) ; |A| tapé (polynôme en m comparé exactement, aperçu), valeurs (« Aucune ⁄ Au moins une
  valeur »), nature pour chaque valeur (choix). Coefficient monôme écrit « 2mx » (sans parenthèses), binôme « (m − 1)z ».
- **56gen175 « Détective d'erreurs : géométrie analytique de l'espace »** (mécanique de 56gen94 ⁄ 56gen117 : copie, ligne
  fausse, type d'erreur, correction) : dix variantes, une par erreur — vecteur normal pris pour directeur, (a ; b ; c) pris pour
  un point, élimination qui reprend deux fois le même groupe d'équations (synthèse 7), distance sans valeur absolue, sans la
  racine, Sarrus avec les produits montants ajoutés, cofacteur sans (−1)^(i+j), Gauss sans le terme indépendant, « 0z = 0 »
  conclu impossible, Cramer avec |A| = 0. Niveau CONSTANT (3 · 8 min, `sansCharge`) ; ligne fausse tirée en dernier, hors
  `forme` ; `groupe_erreur`. Copie de la distance : produits déjà effectués (« −16 − 8 + 1 − 12 ») pour tenir dans une colonne.
- **56gen176 « Vrai ou faux : géométrie analytique de l'espace »** — mécanique de 56gen152, banque propre de 104
  affirmations (neuf thèmes : droites, plans, vecteur normal, positions relatives, matrices, déterminants, systèmes, Cramer,
  pièges ; 11 ou 12 par thème, au plus 7 d'une même réponse), vérification rapide seulement ; contrôle
  `scripts/verif-analytique/B-quiz.ts`.
- **Regroupement a), b), c)** (`REGROUPEMENTS`, bloc « 56gen165–176 ») : 56gen165 `termeGeneral` et `systeme`, 56gen166
  `ordre2` et `sarrus`, 56gen167 `developpement` ⁄ `ordre4`, 56gen168 `sansCalcul`, 56gen169, 56gen170 (ligne « système de
  matrice … »), 56gen171, 56gen172, 56gen173 `deuxDroites`, 56gen174. Seuls : 56gen165 `genre`, 56gen166 `sens`, 56gen167
  `cofacteur` (valeurs propres à l'instance dans la consigne), 56gen168 `transformation`, 56gen173 `troisPlans` (données
  longues), 56gen175 (copie d'élève).
- **Niveaux et durées** (mesurés, constants par variante sauf le tirage libre) : 165 1–2 · 4–5 min ; 166 ordre2 1 · 4,
  sarrus 2 · 8, sens 2 · 6 ; 167 cofacteur 1 · 6, développement ⁄ ordre4 2 · 7 ; 168 sansCalcul 3 · 6, transformation 2 · 6 ;
  169 troisPoints 2 · 10, vecteurs 1 · 6 ; 170 unique 3 · 11, simple ⁄ impossible ⁄ troisDroites 4 · 11, double 4 · 9,
  rectangulaire 3 · 7 ; 171 2 · 10–12 ; 172 3 · 6 ; 173 3 · 5–6 ; 174 4 · 8–10 ; 175 3 · 8.
- **Vérifications** (outils gardés dans `scripts/verif-analytique/B-*`) : `B-solveurs.ts` (réponses recalculées
  indépendamment, fractions BigInt, trois styles d'écriture), `B-collecteur.ts` (tirages, KaTeX strict, égalités du corrigé,
  `?code=`, verdicts), `B-reponses.ts` + `B-verif.mjs` (Playwright, iPhone 13 clair et 1 280 px sombre : passes juste, fausse,
  illisible, aides, grilles ≥ 64 × 44 px), `B-quiz.ts`. Documents réels (évaluation 2 séries interdite ⁄ autorisée, deux
  colonnes, aménagée, corrigé, grille, Word, feuille une et deux colonnes) : 0 débordement ni formule coupée à 680 ⁄ 820 ⁄
  1 280 px, 0 `.katex-error`. Mesuré (14/12/2026) : collecteur 300 tirages par variante — 14 700 tirages, 127 164 écrans
  jugés, 450 816 formules KaTeX, ≈ 19 700 égalités du corrigé, 0 anomalie ; Playwright 148 parcours, 370 écrans validés
  justes, 74 passes fausses (écran clos, réponse révélée), 58 illisibles (message au gabarit, aucune tentative), 0 erreur
  console, 0 défaut ; quiz : chaque thème ouvert, trois affirmations répondues.
- **Générateurs 4e** : aucun repris par B (matrices, déterminants et systèmes 3 × 3 sont nouveaux en 5e) ; les générateurs 4e
  de géométrie analytique (droites, plans) relèvent du chantier A.

## 6e (4h), « Fonctions exponentielles et logarithmes » — 64gen1–64gen8 (chantier GÉNÉRATEURS A, 14/12/2026)

Décision du professeur (14/12/2026) : pour la nouvelle année 6e (4h), **pas de nouveau générateur** — des COPIES SÉPARÉES
(nouveaux fichiers, ids `64genN`) de générateurs de la 6e (6h), **réduites aux familles que le manuel 4h demande**. Les
générateurs 6e (6h) d'origine ne changent pas.

- **Convention de dossier** : appli `src/entrainement/6e-4h/App64genN.tsx`, code propre dans
  `src/entrainement/6e-4h/generateurs64/<nom>/` (générateur `index.ts` + familles, `core/`, `moteur/`, `ui/`, `composants/`,
  corrigé, adaptateur `exportEvaluation.ts`, profil quand il était propre au générateur). Copie FAITE par l'outil
  `copier.mjs` (dossier de travail `6e4h/generateurs-A`) : fermeture des imports de l'appli et de l'adaptateur dans
  `6e-6h/`, seuls les fichiers EXCLUSIFS au générateur sont copiés (imports relatifs réécrits, en-tête « Copie 6e (4h) de
  `…` ») ; tout ce que plusieurs générateurs partagent (`components6e`, `core6e/*.types` partagés, profils
  `profilsEvaluation{Exponentielles,Logarithmes}.ts`, lectures, `RecapitulatifPanel`, socle `AppEcransTrigo`…) est IMPORTÉ.
  En-tête des applis : « 6e (4h) — Entraînement », sous-titre « Fonctions exponentielles et logarithmes » (jamais de
  numéro de chapitre). Familles retirées : enlevées du CATALOGUE et du tirage libre ; leur code reste (branches mortes,
  ids hors catalogue) pour ne pas toucher aux types partagés.
- **Registres** : `registry.ts` (`CH_64_EXPO_LOG`, `LEVEL_LABELS['6e-4h']`, bloc « 64gen1–8 »),
  `evaluationAdapterRegistry.ts` (bloc `EVALUATION_ADAPTER_REGISTRY_6E['64genN'] = versionPapier(…)`), `evaluationPayload.ts`
  (`'6e|4H': '6e-4h'`, ids dans `IdGenerateurPilote`), `chapitresFonctionnels.ts` (`LEVELSLUG_FONCTIONNEL_6E_4H`, chapitre
  `fonctions-exponentielles-logarithmes`), `evaluationLocal.ts` (`LEVELSLUGS_GENERATION_LOCALE` : génération locale,
  aucune page plateforme-maths), `generateursPilote.ts` (sections du cours), `regroupementsPapier.ts` (découpes reprises des
  originaux). Profils `calcul` gardés tels quels (calculatrice des élèves de 6e (4h) non précisée : à revoir si ce n'est
  pas la Casio Graph Math+ de la 6e (6h)).
- **Générateurs** (source ← familles gardées ; exercices du manuel 4h) :
  - `64gen1` ← 6gen154 « Graphe de la réciproque » : croissante, décroissante ; **écran « pentes » retiré** (dérivée de la
    réciproque, pas au manuel 4h) : papier à trois questions (point A′, domaine et image, graphe), barème 1 + 2 + 1, figure
    sans tangente, corrigé sans l'étape d. Ex. 1 a. La famille « injectivité » de 6gen1 n'est PAS reprise (autre moteur,
    écran « bijection » hors programme 4h) : l'ex. 1 b (expression de la réciproque, est-ce une fonction ?) reste sans
    générateur.
  - `64gen2` ← 6gen146 « Puissances à exposant réel sans calculatrice » : simplifier, inverse ; « comparer » retirée.
    Ex. 4 b, 16 (réécrire une base comme puissance).
  - `64gen3` ← 6gen148 « Lire une courbe exponentielle » : droite, gauche (tout). Ex. 2, 4 c, 5, 9, 17.
  - `64gen4` ← 6gen13 « Propriétés du logarithme » : les 5 combinaisons SANS changement de base (C(4,3) + C(4,4)) ; 10
    retirées. Ex. 20 a, 21 b. 6gen86 (comparer / encadrer) non repris : autre moteur, ses familles ne sont pas au manuel 4h.
  - `64gen5` ← 6gen14 « Équations exponentielles et logarithmiques » : A à E ; G « toujours vrai / faux » retirée. Ex. 16,
    22, 23, 24. Seul écart d'écran voulu : les écrans « liste » (valeurs de t, de x, solutions de E,
    `composants/EtapeListeEquationsExpLog.tsx`) refusent une valeur illisible SANS tentative (message au gabarit, même lecteur
    `evaluerValeurExponentielle` que la vérification, prop `diagnostiquer`) — en 6gen14, « abc » comptait comme une réponse
    fausse (défaut de l'original, trouvé par `A-verif.mjs`, NON corrigé en 6e (6h) : à reprendre si le professeur le demande).
  - `64gen6` ← 6gen10 + 6gen15 « Inéquations exponentielles et logarithmiques », UN générateur fait de deux copies :
    `App64gen6Expo` (A, B, C-f, D-constant, D-variable ; C-k et E retirées) et `App64gen6Log` (A, B direct, C produit /
    quotient, base > 1 et < 1 ; B racine, D, E, F retirées). Ex. 49, 50. Appli `App64gen6.tsx` sur
    `6e-4h/commun64/AppDeuxCopies64.tsx` (comme `AppMixte56`, mais deux applis copiées pilotées par `premier` /
    `controle` : « Nouvel exercice » et variante remontés à la parente, catalogue complet dans le sélecteur) ; tirage et
    `?code=` dans `generateurs64/inequations/index.ts` (catalogue concaténé, exponentielle puis logarithmique, ids
    d'origine ; libre : une chance sur deux ; `estInequationLog` = présence de `ceEcran1`) ; adaptateur
    `generateurs64/inequations/exportEvaluation.ts` = `adaptateurMixte` (5e (6h)) des deux adaptateurs copiés. Regroupement :
    formes de 6gen10 et de 6gen15 (deux consignes, deux groupes).
  - `64gen7` ← 6gen7 « Domaine et dérivée : exponentielles » : A à E ; F (arccos) retirée. Ex. 25, 26.
  - `64gen8` ← 6gen16 « Domaine et dérivée : logarithmes » : A à E ; F (arcsin, hyperboliques) et G (dérivation
    logarithmique) retirées. Ex. 25, 26. (6gen7 et 6gen16 ont deux moteurs distincts : deux générateurs.)
- **Vérifications** (`scripts/verif-6e4h/`) : `A-pur.mjs` (tests purs, esbuild) — 500 tirages libres par générateur : seules
  les familles gardées sortent, toutes sortent ; copie = original (même graine → même instance ET mêmes sorties papier :
  énoncé, énoncé papier, corrigé, barème, réponse brève, critères, profil) sur 100 graines par variante gardée — la copie
  hérite donc des mesures de l'original (réponses, écritures, `parse_error`, exemples hors tirages) ; KaTeX strict de toutes
  les formules papier ; `?code=` libre et par variante (fonctions de l'appli = celles de l'adaptateur) ; 64gen1 : réponses
  recalculées (A′, domaine et image échangés, graphe), réponses fausses, « abc » illisible, exemples jamais justes, aucune
  « pente / tangente » sur papier, barème = 4. `A-documents.mjs` — documents réels (évaluation 2 séries + aménagée +
  corrigé + grille + Word, feuille + aménagée) par générateur, toutes variantes, 0 débordement à 680 / 820 / 1 280 px.
  `A-verif.mjs` (Playwright, build de test) — chaque variante par `?code=` à 390 px clair et 1 280 px sombre, tous les écrans
  parcourus (aides, « abc », réponses fausses jusqu'à la réponse révélée et le corrigé, « Je bloque »), en-tête 6e (4h),
  sélecteur = catalogue réduit, 0 erreur console. `A-panneau.mjs` (build de test, faux client) — `/evaluation`, 6e + 4H : chapitre
  actif, 64gen1–8 listés avec leurs variantes (groupe à verdict de 64gen6 compris). Le texte du panneau « Sont fonctionnels… »
  compte désormais cinq niveaux. « Je bloque » n'apparaît qu'avec les exemples du cours : non vérifiable sans le chapitre du
  chantier COURS.
## 6e (4h), « Fonctions exponentielles et logarithmes » — 64gen9–64gen15 (chantier GÉNÉRATEURS B, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) (décision du professeur : aucun nouveau générateur, moins de familles, seulement
ce que le manuel 4h demande ; les 6gen d'origine ne changent pas — `git diff` : 0 fichier de `6e-6h/` modifié).

- **Convention de dossier** : appli `src/entrainement/6e-4h/App64genN.tsx` ; fichiers PROPRES au générateur source (graphe
  des imports : utilisés par lui seul) copiés sous `6e-4h/generateurs64/<nom>/`, même arborescence relative qu'en 6e-6h
  (`core6e/`, `moteur6e/`, `ui6e/`, `components6e/`, `generateurs6e/<famille>/`), imports réécrits ; tout ce que plusieurs
  générateurs 6h partagent (types, moteurs, composants, `RecapitulatifPanel`, `Katex`…) reste IMPORTÉ de `6e-6h/`. Chaque
  fichier copié porte en tête « Copie 6e (4h) de `…` » ; l'`index.ts` copié porte la décomposition (familles gardées et
  retirées, exercices du manuel). En-tête « 6e (4h) — Entraînement », sous-titre « Fonctions exponentielles et
  logarithmes » (jamais « Chapitre n »), « l'Hospital » (orthographe du manuel). Renvois au cours des corrigés : par NOTION
  (`commun64/coursPoints64.ts` : « (cours : limites et règle de l'Hospital) »…), jamais « (cours, point n) » du chapitre 6h.
- **Deux générateurs réunis** (64gen10, 64gen14) : appli mixte (`commun64/AppMixte64.tsx` pour deux applis faites sur
  mesure ; `5e-6h/commun56/AppMixte56.tsx` IMPORTÉE pour appli + socle d'écrans) ; les applis copiées reçoivent `premier` et
  `controle` (props facultatives) ; instances du second côté marquées `cote64: "B"` (`commun64/cote.ts`) ; papier :
  `commun64/adaptateurMixte64.ts` (aiguillage d'`adaptateurMixte` de la 5e (6h) + tirage libre des DEUX côtés, le même que
  l'appli : un `?code=` libre rouvre le même exercice). Identifiants du catalogue uniques (64gen10 : « exp-A », « log-C »…).
- **64gen9** ← 6gen6 « Limites et règle de l'Hospital » : A (limite directe : k^{g(x)} en ±∞, e^{N(x)/x^s} en 0±), C
  (xʳ et e^{±xˢ}, produit ⁄ quotient), H (Hospital 0/0) — ex. 12, 27. Retirées B, I, J, K, L, N. Ajustement : aide et
  corrigé de C par la règle de l'Hospital (une application puis simplification) au lieu des « croissances comparées ».
- **64gen10** ← 6gen8 (A a·x·eˣ, C (e^{kx}+e^{−kx})/2) + 6gen20 (A k·log_a(x)/x, C k·x·ln x) — ex. 28 (exactement ses quatre
  fonctions). Retirées 6gen8 B, D et 6gen20 B.
- **64gen11** ← 6gen12 : A, B, C, E, F, G (ex. 3, 4 c, 30, 31, 33–36, 38–41, 43) ; retirée D (asymptote non nulle).
- **64gen12** ← 6gen90 : db-sources, db-reduire, db-combien, db-comparer, seisme-energie, seisme-magnitude, ph-comparer
  (ex. 14, 19, 44, 46 ; log E = 4,8 + 1,5 M) ; retirées seisme-amplitude, ph-diluer, etoiles-eclat, etoiles-magnitude.
- **64gen13** ← 6gen89 : les trois variantes (semilog, loglog, choisir — ex. 45, 47, 48).
- **64gen14** ← 6gen88 (huit erreurs sur les logarithmes) + 6gen144 (sept sur huit : `dominance` retirée, règle 6h).
- **64gen15** ← 6gen65 + 6gen66 : banque TRIÉE `generateurs64/quizExpLog/…/banqueChapitre.ts` (15 thèmes, 516 affirmations,
  264 vraies ; source annotée sur chaque affirmation ; retirés : hyperboliques, études de fonction, arcfonctions, dérivation
  logarithmique, 1^∞, dominance ⁄ croissances comparées, démonstrations « par l'absurde », un doublon) ;
  `QUIZ_THEMES_EVALUATION_PILOTE` + `banquesVraiFaux.ts` (chapitre `fonctions-exponentielles-logarithmes`).
- **Branchements** (blocs « 64gen9–16 ») : `registry.ts` (`CH_64_EXPO_LOG`, `LEVEL_LABELS['6e-4h']`),
  `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`), union `IdGenerateurPilote`, `generateursPilote.ts` (ids de section
  PROVISOIRES du plan du chantier COURS : hospital, derivees, problemes, echelles, equations), `regroupementsPapier.ts`
  (64gen9 = 6gen6 ; 64gen10 = 6gen8 + 6gen20), année : `'6e|4H'`, `LEVELSLUG_FONCTIONNEL_6E_4H`, `LEVELSLUGS_GENERATION_LOCALE`.
- **Vérifications** (`scripts/verif-6e4h/genB-*`) : `genB-collecteur.ts` (500 tirages libres + 250 par variante : familles
  gardées seulement, `?code=` reproductible, KaTeX strict de toutes les sorties papier, réponses recalculées à part et jugées
  justes par la vérification de l'écran, réponse modifiée refusée, illisible → `parse_error`, quiz) ; `genB-parcours.mjs`
  (Playwright, 390 px clair et 1 280 px sombre, un `?code=` par variante, parcours complet) ; `genB-documents.mjs` (documents
  réels du panneau, 680 ⁄ 820 ⁄ 1 280 px).

## 6e (4h), « Intégrales et primitives » — 64gen16–21 (chantier GÉNÉRATEURS A, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h), même méthode que 64gen1–8 (outil `copier.mjs`, en-tête « Copie 6e (4h) de `…` »,
appli « 6e (4h) — Entraînement », sous-titre « Intégrales et primitives », jamais « Chapitre n ») ; les 6gen d'origine ne
changent pas (`git diff` : 0 fichier de `6e-6h/`). Constante `CH_64_INTEGRALES` (slug `integrales-primitives`, créée à
l'identique par A et B), ligne du chapitre dans `chapitresFonctionnels.ts`.

- **Constructeurs restreints PARTAGÉS par 64gen16, 17, 19** : `6e-4h/generateurs64/calculPrimitives/` — `familles/A.ts`
  (termes de la somme : k, xⁿ, 1/x, eˣ, aˣ, cos x ; arctan ⁄ arcsin retirés), `familles/B.ts` (g(u) = uⁿ, 1/u, eᵘ, cos u, sin u ;
  arctan ⁄ arcsin retirés), `familles/D.ts` (D3 : ln x seul), `index.ts` (catalogue et tirage 4h), `corrigeDetaille.ts`
  (renvois par notion), `ui/formatCalculPrimitives64.ts` (textes de 6gen23 réexportés, sauf l'écran « choix de u et dv » de
  l'intégration par parties : plus de « fonction cyclométrique »). Les familles C, F sont IMPORTÉES de 6e-6h (constructeurs
  granulaires C1, C4, F_tan).
- **64gen16** ← 6gen23 « Calcul de primitives » : A (directe, diviser une fraction, diviser x·√x), B (composée, ajustement
  numérique), C1 (x·√(ax+b)), C4 (u = eˣ + 1), D1–D5 (par parties : polynôme × trigo, deux fois polynôme × exp, ln x, cyclique
  eᵏˣ·sin ⁄ cos — ex. 14 e —, piège aˣ·eˣ), F « tan x » (ex. 13 p). Retirées : C2, C3, E, F (angle double, pythagoricienne,
  puissances impaires), G (éléments simples — G2 « fraction impropre » fait la division euclidienne du manuel, ex. 17 e, n, mais
  enchaîne deux écrans « décomposition en éléments simples » ⁄ « coefficient A » que le manuel 4h ne fait pas : non reprise).
  Tirage : familles A, B, C, D deux parts, F une part. Ex. 10, 12, 13, 14, 15, 17.
- **64gen17** ← 6gen24 « Quelle primitive ? (condition initiale) » : A et B (restreintes) ; C, G retirées. Ex. 11. CORRIGÉ dans
  la copie (`moteur/verificationQuellePrimitive.ts`) : 6gen24 retenait les 16 premiers points sûrs de [−8 ; 8] AVANT de les
  filtrer par l'intervalle de validité — sur ]1/2 ; +∞[ (ln|2x − 1|…), F(x) n'était plus comparé du tout (« abc » accepté dès
  que C était juste) ; l'intervalle filtre désormais d'abord. Défaut NON corrigé en 6gen24.
- **64gen18** ← 6gen78 « La fonction aire » : les cinq variantes (valeurs par aires signées, sens de variation, extremums,
  A′ = f pente et tangente, reconnaître le graphique de A). Synthèse 5, ex. 9, 16. Pas de famille rectangles ⁄ trapèzes.
  CORRIGÉ dans la copie (NON corrigé en 6gen78) : placeholders « ex. 3/2 ou −2 », « ex. −3/2 », « ex. 2x − 1/2 » (forme
  « ex. » et valeurs souvent justes : aires en demi-unités) → « ex : 13/7 » (« ex : 13/7 − π/3 » avec un demi-disque),
  « ex : −13/7 », « ex : 9x − 13/7 » ; message d'illisible remis au gabarit (aucune tentative, comme avant).
- **64gen19** ← 6gen25 « Intégrales définies et valeur moyenne » : scénario « simple » (A, B, C1, C4 — C : synthèse 8,
  intégrale définie par changement de variable, sans exercice au manuel) et « valeur moyenne » (A, B) ; scénario
  « paramètre » retiré (le manuel 4h ne le fait pas ; `parametre.ts` non copié). Ex. 18, 30.
- **64gen20** ← 6gen77 « L'intégrale lue sur un graphique » : les six variantes (calcul, aire ou intégrale, additivité et bornes
  inversées ; avec ou sans portion de disque). Ex. 3, 4, 5, 6. CORRIGÉ dans la copie : l'exemple « ex : 7/2 − π » pouvait être
  la bonne réponse (quart de disque de rayon 2) → « ex : 13/7 − π/3 » (jamais tiré) ; message d'illisible au gabarit
  (« Nombre non reconnu : écris une valeur exacte, par exemple 13/7 − π/3 … »). NON corrigé en 6gen77.
- **64gen21** ← 6gen84 Détective d'erreurs : les sept types d'erreur (toutes dans la matière 4h) ; « méthode des disques »
  → « formule du volume de révolution » (vocabulaire du manuel 4h) ; messages d'illisible ⁄ de valeur approchée au gabarit.
- **Renvois au cours** : `commun64/coursPoints64.ts` (bloc « 64gen16–21 » : calcul de primitives, primitives et intégrale
  indéfinie, intégrale définie et ses propriétés, théorème fondamental, calcul d'aires, volume d'un solide de révolution,
  applications), jamais « (cours, point n) » du chapitre 6h.
- **Branchements** (blocs « 64gen16–21 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_6E` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS : `primitives-usuelles`, `primitive`,
  `theoreme-fondamental` ×2, `proprietes`, `applications`), `regroupementsPapier.ts` (découpes de 6gen23, 24, 25, 77).
- **Vérifications** (`scripts/verif-6e4h/ch2-A-*`) : `ch2-A-pur.mjs` (500 tirages par générateur + 100 par variante : familles
  gardées seulement, `?code=`, KaTeX strict, rien de hors 4h sur le papier ; copie = original variante par variante à la
  normalisation près des renvois ; réponses RECALCULÉES (primitives tapées d'après les formules du cours et jugées justes avec
  et sans « + C », F′ = f par dérivée numérique, C = b − F(a), intégrales par Simpson ET par F(b) − F(a) tapé en forme exacte) ;
  « abc » = `parse_error` sur chaque champ ; exemples « ex : » jamais justes), `ch2-A-verif.mjs` (Playwright, chaque variante),
  `ch2-A-documents.mjs` (documents réels), `ch2-A-panneau.mjs` (panneau 6e + 4H, avec un chapitre factice temporaire tant que
  le chapitre du chantier COURS n'est pas fusionné).
## 6e (4h), « Intégrales et primitives » — 64gen22–64gen27 (chantier GÉNÉRATEURS B, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) (même méthode que 64gen9–15 : fichiers propres au générateur source copiés sous
`6e-4h/generateurs64/<nom>/`, même arborescence relative, imports réécrits, le partagé IMPORTÉ ; les 6gen d'origine ne
changent pas — `git diff` : 0 fichier de `6e-6h/` modifié). En-tête « 6e (4h) — Entraînement », sous-titre « Intégrales et
primitives ». Renvois au cours des corrigés par NOTION (`commun64/coursPointsIntegrales64.ts` : « (cours : calcul
d'aires) », « (cours : volume d'un solide de révolution) », « (cours : applications des intégrales) », « (cours : approcher
une intégrale) »), jamais « (cours, point n) ». Quand le dossier d'un générateur 6h est PARTAGÉ (6gen26 `calculAires/` :
ses polynômes servent à 6gen27 ; 6gen27 `volumesRevolution/` : ses familles servent à 6gen28 et 6gen29), l'`index.ts` (catalogue + tirage libre),
l'adaptateur et le corrigé sont copiés de force (`inclure` de l'outil de copie) et les familles restent IMPORTÉES.

- **64gen22** ← 6gen26 « Calcul d'aires par intégrale » : A (exponentielle, 1 ⁄ x, cosinus ; bornes données), B parabole
  (bornes = racines), C (trois racines, découper et sommer), D bornes données ⁄ à trouver — ex. 19, 20, 21, 22, 23. Retirées :
  B « cubique à racine double », D « paramètre m ». Écart voulu : les écrans « racines » (copie
  `calculAires/components6e/EtapeRacinesCalculAires.tsx`) refusent une saisie illisible SANS tentative (prop `diagnostiquer`) —
  en 6gen26 (et 6gen27 B ⁄ C), « 12abc » compte comme une réponse fausse (défaut de l'original, non corrigé en 6e (6h)).
- **64gen23** : NON utilisé. 6gen81 « Aires de formes réelles » (mur à fronton et peinture, vitrail, volume d'un canal ⁄
  tunnel, coût d'une parcelle) ne pose aucune des questions de l'ex. 33 (pont : ouverture ≤ tiers de la façade, hauteur
  moyenne) ; seule l'étape « parabole d'un arc retrouvée depuis ses cotes, puis son aire » est commune.
- **64gen24** ← 6gen27 « Volumes de révolution » : A polynomiale (droite y = ax + b : cylindre, cône, tronc de cône),
  A exponentielle (a·eˣ + b), D (paraboloïde k√x et son cylindre) — ex. 24, 25 b, 34, 38 b. Retirées : A trigonométrique
  (cos² linéarisé), B (parabole tournée entre ses racines), C (rondelles). Écart voulu : la consigne de l'écran 1 de A ne cite
  plus cos²x = (1 + cos 2x) ⁄ 2 (`volumesRevolution/ui6e/consigneVolumes64.ts`, enveloppe de la consigne 6h partagée).
- **64gen25** ← 6gen83 « Contenance d'objets de révolution » : verre (profil racine ; transferts « hauteur du liquide » et
  « comparer » avec un verre conique) et pot (tronc de cône ; « hauteur du liquide ») — ex. 34, 35, 25. Retirés : vase,
  tonneau, flacon ; transfert « nombre de récipients ». Ajustements : `TRANSFERTS_PAR_OBJET` réduit ; le mot « rondelles »
  retiré (consigne papier, aide 2 du modèle → « limite d'une somme de fins cylindres », piège du corrigé) ; l'exemple du champ
  « t = » n'est plus jamais la bonne réponse (« ex : 5,3 » était jugé juste quand t ≈ 5,3 : défaut de 6gen83).
- **64gen26** ← 6gen29 « Problèmes » : A trapèzes (synthèse 2, ex. 26 b), B « évaluer » (a → v → x, ex. 26, 27), C ressort (un ou
  deux intervalles, ex. 29), D coût marginal (ex. 28 a), E valeur moyenne en contexte (ex. 30, 31), F surplus (ex. 32), G
  soustraction ⁄ Archimède ⁄ calotte (ex. 38 c, 35, 36 b). Retirée : B « résoudre x(t) = cible ». Ajustements de la copie : G
  « soustraction » sans pièce a·cos x ; E sans intégrale nulle (la moyenne valait alors l'intégrale : l'oubli de la division
  était jugé juste) ; G « calotte » sans h = 1,5·r (le piège πh³ ⁄ 3 y vaut la bonne réponse) — deux défauts de 6gen29, non
  corrigés en 6e (6h). Les familles de 6gen80 « Accumuler une grandeur » ne sont PAS reprises (aucune ne correspond aux
  ex. 26–32). Regroupement papier : aucun (6gen29 n'en a pas).
- **64gen27** ← 6gen67 quiz vrai ⁄ faux : banque TRIÉE `quizIntegrales/…/banqueChapitre.ts` (6 thèmes dans l'ordre du cours,
  183 affirmations, 97 vraies ; source annotée sur chacune) ; retirés : thème « longueur d'arc », arcfonctions, cos²,
  substitution trigonométrique, paramètre m, parité, théorème de la moyenne, rondelles, sections S(x), « primitive définie
  avant l'intégrale » ; `nombreExercices` = taille réelle du thème. `QUIZ_THEMES_EVALUATION_PILOTE` + `banquesVraiFaux.ts`.
- **Branchements** (blocs « 64gen22–27 ») : `registry.ts` (`CH_64_INTEGRALES`, identique à celle du chantier A),
  `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`), `IdGenerateurPilote`, `generateursPilote.ts` (sections `aire-courbe`,
  `volumes`, `applications`), `regroupementsPapier.ts` (64gen22 = 6gen26, 64gen24 = 6gen27), `chapitresFonctionnels.ts`
  (`integrales-primitives`).
- **Vérifications** (`scripts/verif-6e4h/ch2-B-*`) : `ch2-B-collecteur.ts` (500 tirages libres + 250 par variante : familles
  gardées seulement et toutes tirées, `?code=` reproductible, instance = original à graine et variante égales, sorties papier =
  adaptateur original aux écarts voulus près, KaTeX strict, réponses recalculées à part — Simpson, racines, formules — et jugées
  justes, pièges refusés, illisibles → `parse_error`, exemples « ex : … » jamais justes, banque du quiz) ; `ch2-B-parcours.mjs`
  (Playwright, 390 px clair et 1 280 px sombre, un `?code=` par variante) ; `ch2-B-documents.mjs` (documents réels du
  panneau, 680 ⁄ 820 ⁄ 1 280 px) ; `ch2-B-panneau.ts` (branchements) et `ch2-B-panneau.mjs` (panneau `/evaluation`, sur un
  build de test avec un chapitre FACTICE temporaire, jamais commité). « Je bloque » : non vérifiable sans le chapitre du COURS.

## 6e (4h), « Calcul vectoriel dans l'espace » — 64gen28–34 (chantier GÉNÉRATEURS A, 14/12/2026)

COPIES SÉPARÉES de générateurs **5e (6h)** (« Géométrie vectorielle », 56gen131–142, socle « étapes en données »
`5e-6h/generateurs56/communVectorielle/` IMPORTÉ tel quel, comme `communOrthogonalite/` — figure du solide, désignation —,
`commun56/adaptateurEcrans56.ts` et le socle d'écrans `AppEcransTrigo`) : seuls les dossiers propres à chaque générateur
(`index.ts`, `etapes.ts`, `definition.ts`, `exportEvaluation.ts`) sont copiés sous `6e-4h/generateurs64/<nom>/`, en-tête
« Copie 6e (4h) de `…` », imports réécrits ; appli `App64genN.tsx` « 6e (4h) — Entraînement », sous-titre « Calcul vectoriel
dans l'espace ». Les 56gen d'origine ne changent pas (`git diff bf8389fd -- src/entrainement/5e-6h` vide). Constante
`CH_64_VECTEURS_ESPACE` (slug `calcul-vectoriel-espace`, créée à l'identique par A et B), ligne du chapitre dans
`chapitresFonctionnels.ts`. **Jamais « produit scalaire »** : aucune famille copiée n'en parle (le rectangle de 64gen31 est
reconnu par ses diagonales égales) ; contrôlé (0 « scalaire » à l'écran, sur papier, au panneau).

- **64gen28** ← 56gen131 « Coordonnées d'un point de l'espace » : les deux familles, `origine` (pavé OABCDEFG construit sur les
  axes, fig. 17 du manuel ; distance du sommet à l'origine, synthèse 2, ex. 1 d) et `decale` (un sommet connu, ex. 12). Écrans :
  sommet, milieu d'une diagonale (centre de face, ex. 6 b), distance exacte. Ex. 1, 6 a–b, 12. 3 · 8 (origine), 4 · 8 (décalé).
- **64gen29** ← 56gen134 « Somme de vecteurs dans un parallélépipède » : `somme` gardée (ex. 3 a 1–3, 4 a) ; `comparer` RETIRÉE
  (égaux ⁄ opposés : aucun exercice du manuel 4h) ; `difference` = la famille `somme` avec UN terme soustrait, au deuxième ou au
  troisième rang (petit ajustement de la copie pour ex. 3 a 4–6 « EF − BF », ex. 4 d « u + v − t ») : champ `signes`, terme
  écrit = un représentant de l'OPPOSÉ du pas du chemin ; corrigé « −XY = YX = PQ : …, YXQP est un parallélogramme », aide 1
  (« soustraire un vecteur, c'est ajouter son opposé »), aide 2 posée sur le terme soustrait, message ciblé « tu as ajouté le
  vecteur qui est soustrait ». Mêmes écrans (deux désignations) ; à graine égale, `somme` = l'original. 2 · 6 (somme), 3 · 6
  (différence : piège 1).
- **64gen30** ← 56gen135 « Placer un point dans un cube » : `demi` et `entiers` (ex. 2, 3 b) ; relations à trois termes (ex. 2 d)
  non tirées (comme l'original). Renvoi « (10.2) » du corrigé → « (cours : vecteurs de l'espace) »
  (`commun64/coursPointsVecteurs64.ts`, bloc « 64gen28–34 »). 3 · 6.
- **64gen31** ← 56gen141 « Parallélogramme dans l'espace » : il colle au manuel (3.3 vecteurs égaux ⇔ parallélogramme, composantes,
  distance) ; `verifier` et `nature` gardées (ex. 12 b losange, 13 b rectangle). 4 · 8 (vérifier), 4 · 10 (nature).
- **64gen32** ← 56gen132 « Point défini par une relation vectorielle » : `relation` seule (« AM = k·BC », ex. 8 b), k = ¼ AJOUTÉ
  (ex. 6 b 2 « OP = ¼·OB ») et k = −1 RETIRÉ (l'original écrivait « CM = −1 AB », « −1·AB » : défaut d'écriture de 56gen132, non
  corrigé en 5e (6h)) ; `translation`, `symetrique` RETIRÉES. 3 · 8.
- **64gen33** ← 56gen133 « Combinaison de vecteurs de l'espace » : `points` seule (u = AB, v = CD, αu + βv — ex. 8 a, 6 c), couple
  (1 ; 1) AJOUTÉ (« u + v ») et calcul du corrigé sans « 1· » ; `parentheses` RETIRÉE. 2 · 8.
- **64gen34** ← 56gen139 « Milieu d'un segment » (titre changé) : `milieu` et `extremite` (AB = 2·AM, remarque AM = MB ; ex. 6 b, 7) ;
  `gravite` et `sommet` RETIRÉES (centre de gravité : pas au manuel 4h). 1 · 4 (milieu), 3 · 6 (extrémité).
- **Non utilisé** dans la plage : aucun id (64gen28–34 tous pris). **Exercices du manuel non couverts** par 64gen28–34 : ex. 1 a–c
  (placer des points dans un repère : tracé), ex. 2 d (relation à trois termes), ex. 4 b–c (½·t, ½(u + v) : constructions avec
  coefficient ½ dans un parallélépipède), ex. 7 (démonstration de la formule du milieu), ex. 14 a–b (points définis par des
  fractions ⅓, ⅔ dans un tétraèdre ; DE en fonction de SB) — le reste (alignés, coplanaires, normes, orthogonaux) est au chantier B.
- **Branchements** (blocs « 64gen28–34 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_6E` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS : `repere`, `vecteurs` ×3, `composantes-ab-milieu` ×2,
  `composantes`), `chapitresFonctionnels.ts`. Pas de `REGROUPEMENTS` (les originaux n'en ont pas).
- **Vérifications** (`scripts/verif-6e4h/ch3-A-*`) : `ch3-A-pur.mjs` (500 tirages par variante + 500 libres par générateur :
  familles gardées seulement et toutes tirées, `?code=` encodé ⁄ décodé ⁄ rejoué, COPIE = ORIGINAL à graine égale pour les
  familles au tirage inchangé — instance et sorties papier hors barème —, réponses RECALCULÉES par `ch3-A-solveurs.ts` (somme
  des termes signes compris pour 64gen29) et écrites de plusieurs façons, champ modifié refusé, « abc » = `parse_error` au
  gabarit, exemples « ex : … » jamais justes, KaTeX strict, égalités numériques du corrigé, 0 « scalaire ⁄ gravité ⁄
  translation ⁄ symétrique ⁄ (10.n) ⁄ 5e (6h) ») ; `ch3-A-verif.mjs` (Playwright, iPhone 13 clair au toucher et 1 280 px sombre,
  deux `?code=` par variante) ; `ch3-A-documents.mjs` (documents réels du panneau, 680 ⁄ 820 ⁄ 1 280 px) ; `ch3-A-panneau.mjs`
  (panneau 6e + 4H, build de test avec un chapitre FACTICE temporaire, jamais commité). « Je bloque » : non vérifiable sans les
  cartes du chapitre du COURS.
## 6e (4h), « Calcul vectoriel dans l'espace » — 64gen35–64gen42 (chantier GÉNÉRATEURS B, 14/12/2026)

COPIES SÉPARÉES de générateurs 5e (6h) du chapitre « Géométrie vectorielle du plan et de l'espace » (fichiers propres au
générateur copiés sous `6e-4h/generateurs64/<nom>64/`, imports réécrits vers le partagé IMPORTÉ : socle `AppEcransTrigo`,
`communVectorielle`, `communProduitScalaire` (outils de calcul seulement), `communDetective56`, `commun56/adaptateurEcrans56`) ;
les 56gen d'origine ne changent pas (`git diff bf8389fd -- src/entrainement/5e-6h src/entrainement/6e-6h` vide). En-tête
« 6e (4h) — Entraînement », sous-titre « Calcul vectoriel dans l'espace », espace insécable avant « : » dans les titres.
**Jamais « produit scalaire »** (ni u⃗ • v⃗) : le manuel 4h écrit le critère x_u x_v + y_u y_v + z_u z_v = 0 (3.12, démontré par
Pythagore) ; les copies disent « somme des produits des composantes », notée x_ux_v+y_uy_v+z_uz_v (ou S_A, S_B, S_C aux sommets
d'un triangle, définies dans la consigne). Renvois au cours par NOTION (`commun64/coursPointsVecteurs64.ts`), jamais « (cours,
point n) ». Condition de coplanarité écrite JUSTE (u⃗, v⃗ non colinéaires ; A, B, C non alignés ; r et s peuvent être nuls).

- **64gen35** ← 56gen140 « Décomposer un vecteur dans un parallélépipède » : `depuisA`, `deuxPoints` gardées (lecture inverse de
  l'ex. 4 — u⃗ = AB⃗, v⃗ = AD⃗, t⃗ = AE⃗ — et des ex. 2, 3 b ; Chasles « en passant par A », ex. 14 b). Instance = original.
- **64gen36** ← 56gen138 « Norme et distance dans l'espace » : `distance`, `norme`, `triangle` (ex. 12 b, 13 b–c) gardées ;
  `origine` AJOUTÉE par petit ajustement de `distance` (|OP| en un écran, ex. 1 d, 3.1) ; `parametre` retirée (aucun exercice).
  Message d'illisible des carrés remis au gabarit (« un entier comme 107 » → « un nombre entier, par exemple 107 » : écart de
  56gen138, non corrigé en 5e (6h)).
- **64gen37** ← 56gen142 « Avions et tour de contrôle : vecteurs-positions » : `avions` gardée (exploration 5) avec un écran
  AJOUTÉ « distance du premier avion à la tour » (question c de l'exploration), entre la position et le vecteur ; `drone`
  retirée. Quatre écrans, 1 point chacun.
- **64gen38** ← 56gen136 « Vecteurs colinéaires, points alignés » : `vecteurs`, `alignes` (ex. 5 a), `parametre` (ex. 10 a ;
  « colinéaires » au lieu de « parallèles ») ; `directeur` retirée (le manuel 4h ne parle pas de vecteur directeur).
- **64gen39** ← 56gen137 « Points coplanaires, vecteurs coplanaires » : `vecteurs` gardée ; `parametre` (valeur de m pour D dans
  le plan ABC) AJUSTÉE en `points` : mêmes données et mêmes écrans AB, AC, r et s, puis un écran VERDICT (ex. 12 a, 13 a, 14 c)
  au lieu de m. Verdict tiré une fois sur deux AVANT les nombres (non coplanaires : la coordonnée de contrôle de D décalée).
- **64gen40** ← 56gen148 « Vecteurs orthogonaux et paramètres » : `test` (ex. 9 a), `parametre1` (ex. 10 b, lettre dans un
  point une fois sur trois), `triangle` (angle droit, ex. 13 b) ; `parametre2` (second degré) retirée. Tous les textes
  réécrits sans « produit scalaire » (`format.ts`, `corrigeDetaille.ts`).
- **64gen41** ← 56gen180 « Détective d'erreurs : calcul vectoriel dans l'espace » : `ordreAB`, `coteOubliee`, `colineariteDeux`,
  `coplanariteTroisieme`, `orthoParColinearite` (critère x_ux_v+… au lieu de « u⃗·v⃗ », renvois par notion) ; retirées :
  `travailSinus`, `angleSupplementaire`, `alKashiSigne`. Niveau et durée constants (3 · 8).
- **64gen42** ← 56gen152 (mécanique) quiz vrai ⁄ faux : la banque de 56gen152 portait sur le produit scalaire ; banque PROPRE
  `quizVecteursEspace64/banque.ts` (8 thèmes dans l'ordre de la synthèse — repère, distances et norme, vecteurs, colinéaires,
  coplanaires, composantes et milieu, orthogonaux, pièges —, 99 affirmations, 58 vraies, 12 ou 13 par thème ; reprises de
  56gen152 réécrites sans produit scalaire) ; `nombreExercices` = taille réelle du thème.
- **Écartés** : 56gen143–147 (produit scalaire, angle), 56gen149 (Al Kashi), 56gen150 (travail), 56gen151 (équilibre de forces).
  **Non couverts** (pas de nouveau générateur sans l'accord du professeur) : ex. 9 b (w⃗ orthogonal à u⃗ ET à v⃗ : système en a
  et b), ex. 12 b ⁄ 13 c en entier (aire d'une section : les longueurs sont dans 64gen36, pas l'aire), ex. 14 d (droites
  parallèles à un plan).
- **Branchements** (blocs « 64gen35–42 ») : `registry.ts` (`CH_64_VECTEURS_ESPACE`, identique à celle du chantier A),
  `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`), `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS :
  `composantes`, `distance-norme`, `colineaires-coplanaires`, `orthogonaux`), `QUIZ_THEMES_EVALUATION_PILOTE` (thèmes du quiz
  sur `repere`, `distance-origine`, `vecteurs`, `colineaires-coplanaires`, `composantes`, `composantes-ab-milieu`,
  `distance-norme`, `orthogonaux`), `banquesVraiFaux.ts`, `chapitresFonctionnels.ts` (`calcul-vectoriel-espace`). Pas de
  `REGROUPEMENTS` (les 56gen n'en ont pas).
- **Vérifications** (`scripts/verif-6e4h/ch3-B-*`) : `ch3-B-collecteur.ts` + `ch3-B-solveurs.ts` (500 tirages libres + 500 par
  variante : familles gardées seulement et toutes tirées, `?code=` reproductible, instance = original 5e (6h) à graine et
  variante égales quand la famille n'a pas changé, réponses recalculées par des solveurs indépendants — Cramer et déterminant
  pour la coplanarité, rapports pour k, classement des triangles, somme des produits pour l'orthogonalité — écrites de
  plusieurs façons et jugées justes, champ modifié refusé, « abc » → `parse_error` au gabarit, exemples jamais justes, KaTeX
  strict, égalités du corrigé, 0 « scalaire » ; banque du quiz : KaTeX, doublons, équilibre, affirmations chiffrées
  recalculées) ; `ch3-B-reponses.ts` + `ch3-B-verif.mjs` (Playwright, iPhone 13 clair et 1 280 px sombre, deux `?code=` par
  variante, passes juste ⁄ fausse ⁄ illisible, quiz : un thème complet) ; `ch3-B-documents.mjs` (documents réels, 680 ⁄ 820 ⁄
  1 280 px) ; `ch3-B-panneau.ts` (branchements) et `ch3-B-panneau.mjs` (panneau `/evaluation` sur un build de test avec un
  chapitre FACTICE temporaire, jamais commité).
## 6e (4h), « Intégrales et primitives » — constante d'intégration k (64gen16–64gen27, 14/12/2026)

Décision du professeur : comme le manuel et le cours 4h, la constante d'intégration s'écrit **k**, jamais C, dans tout ce
que l'élève ou le professeur voit (énoncés, consignes, aides, corrigés, messages, « ex : … », récapitulatifs, feuille,
évaluation, corrigé, grille, Word, quiz, détective). La 6e (6h) garde C (`git diff` vide sur `6e-6h/`).
- **Textes des copies 4h** écrits directement en k (corrigés, `formatQuellePrimitive` : « k = », « F(x) (avec la valeur de
  k) = », « isole k » ; détective ; banque du quiz ; 64gen26 : « + k₁ », « + k₂ » (cinématique), « + k » au lieu de « + K »
  (coût total, C(q) reste le coût)).
- **Textes repris tels quels de 6gen23** (`6e-6h/ui6e/formatCalculPrimitives.ts`, partagé) : passent par
  `commun64/constanteK.ts::constanteK` (« + C » → « + k », rien d'autre) dans le répartiteur
  `calculPrimitives/ui/formatCalculPrimitives64.ts` (consigne générale, consignes, données, état, champs, aides, réponses
  attendues) ; `formatQuellePrimitive`, `formatIntegralesDefinies` et le récapitulatif importent ce répartiteur, plus le
  module 6h.
- **Détective 64gen21** : `moteur/modeleDetectiveIntegrales64.ts` et `moteur/verificationDetectiveIntegrales64.ts` sont des
  COPIES 4h (lignes de copie, corrections, « k = », valeurs `k` à 0 dans la vérification) ; mêmes tirages et valeurs.
- **Jamais deux sens de k dans un exercice** : fonction constante « c → cx », « ∫ c dx = cx », « primitive de c : cx »
  (64gen16, 64gen24) ; coefficient de l'IPP qui reboucle « I = … − m I ⟹ (1 + m) I » ; détective « ∫ cos(ax) dx =
  (1/a) sin(ax) + k » ; quiz « ∫ c·f = c·∫ f », paraboloïde « c√x ». La raideur k du ressort (64gen26 famille C, quiz Hooke)
  RESTE k : aucune constante d'intégration n'y apparaît. Identifiants internes gardés (« C-egal-b », familles « C — … »).
- **Saisie** : « F(x) + k », « F(x)+k », « F(x)+C », « + K » et sans constante acceptés là où une primitive est demandée —
  déjà par `verificationCalculPrimitives.ts::retirerConstanteIntegration` (6h, `[CcKk]`, inchangé) pour 64gen16 ⁄ 17 ⁄ 19 ; détective :
  `c` ET `k` valent 0 dans une ligne « une primitive ». 64gen17, écran final : la lettre k (ou C) laissée dans F(x) est
  refusée avec « Dans F(x), remplace la lettre k par la valeur que tu as trouvée. ».
- **Contrôle** : `node scripts/verif-6e4h/ch2-constante-k.mjs [N]` (500 tirages par générateur + N ⁄ 5 par variante :
  adaptateur papier, fonctions d'écran, corrigés, détective, banque du quiz ; échec sur une constante C, un K, ou deux sens
  de k dans une même sortie ; saisies « + k ⁄ + C ⁄ sans » acceptées) ; `ch2-A-pur` ⁄ `ch2-B-collecteur` comparent copie et
  original après `memeConstante` (C ⁄ k ⁄ K, c ⁄ k, a ⁄ k ramenés à un même jeton).
## 6e (4h), « Géométrie analytique de l'espace » — 64gen43–48 (chantier GÉNÉRATEURS A, 14/12/2026)

COPIES SÉPARÉES de générateurs **5e (6h)** (« Géométrie analytique de l'espace », 56gen153–158 ; socle « étapes en données »
`5e-6h/generateurs56/communAnalytique/` IMPORTÉ tel quel — saisies `equation`, `droiteCart`, `parametriques`,
`parametriquesPlan`, `affine`, `direction`, `pointDe` —, `commun56/adaptateurEcrans56.ts` et socle d'écrans `AppEcransTrigo`) :
seuls les dossiers propres à chaque générateur (`index.ts`, `etapes.ts`, `definition.ts`, `exportEvaluation.ts`) sont copiés
sous `6e-4h/generateurs64/<nom>64/`, en-tête « Copie 6e (4h) de `…` », imports réécrits ; appli `App64genN.tsx` « 6e (4h) —
Entraînement », sous-titre « Géométrie analytique de l'espace ». Les 56gen d'origine ne changent pas (`git diff 9c248fb6 --
src/entrainement/5e-6h src/entrainement/6e-6h` vide). Constante `CH_64_ANALYTIQUE_ESPACE` (slug `analytique-espace`, créée à
l'identique par A et B), ligne du chapitre dans `chapitresFonctionnels.ts`.
- **Notation du manuel 4h** : paramètres **r** (droite par un point et un vecteur directeur), **k** (droite AB définie par deux
  points : 64gen43 `deuxPoints`), **r et s** (plan), jamais λ ⁄ μ ; plans du repère **xOy, yOz, xOz** (5e (6h) : Oxy…) ;
  « π ≡ … », « d ≡ … ». Les textes écrits dans les copies le sont directement ; ceux des briques PARTAGÉES de la 5e (6h)
  (`communAnalytique/briques.ts` et `etapes.ts` : consignes, aides, corrigés, rappels de saisie, messages d'illisible et
  messages ciblés, exemples « ex : 7 − 13λ ») passent par l'enveloppe de la `DefinitionEcrans`
  `commun64/parametresManuel64.ts::avecParametresManuel` (fichier du chantier B, repris À L'IDENTIQUE : λ → r, μ → s à
  l'affichage, r ⁄ s tapés relus λ ⁄ μ) ; pour la droite AB de 64gen43 (lettre k), `commun64/parametresDroiteK64.ts`
  (`avecParametresLettre` : enveloppe de B pour r ⁄ s, réécriture λ → k sinon, la lettre écrite `{k}` dans une formule pour ne
  jamais se coller à une commande KaTeX) — même principe que `constanteK.ts` (chapitre « Intégrales et primitives »). λ ⁄ μ
  tapés restent acceptés.
- **Jamais** « produit scalaire », « n • AP », « déterminant », « cofacteur », « mineur », « Cramer », « Sarrus », « médiateur »,
  « distance » : « n est orthogonal à AP », « la somme des produits des composantes est nulle » (relation entre les composantes
  de vecteurs orthogonaux du manuel). **Équation cartésienne d'un plan SANS déterminant** (64gen45,
  `etapeEquationParVecteurs64`) : aide 1 = éliminer r et s, ou chercher un vecteur normal n(a ; b ; c) orthogonal aux deux
  vecteurs directeurs ; aide 2 = ce système posé pour l'instance ; corrigé = le système, une inconnue choisie (celle dont la
  composante de n n'est pas nulle), les deux autres, les deux vérifications, a(x − x_A) + … = 0 ; leurres = un vecteur
  directeur pris pour normal (le leurre « cofacteur » de 56gen155 est retiré).
- **64gen43** ← 56gen153 « Équations d'une droite de l'espace » : `pointVecteur` (ex. 10 s1 a, s3 b), `deuxPoints` (ex. 2,
  10 s2, s3 c ; paramètre k), `composanteNulle` (ex. 1 c, 2 b, 10 s1 c–e) gardées, tirage identique ; `droiteParallele`
  AJOUTÉE (petit ajustement de `pointVecteur`, ex. 10 s1 b : vecteur directeur lu sur d′ en équations cartésiennes, leurre =
  le point de d′) ; `appartient` RETIRÉE, ajustée en `pointDeDroite` (ex. 3 a–b : r lu sur la coordonnée donnée — ou valeur
  commune des rapports, étiquette = le rapport —, puis le point). 1–4 · 6–8 min.
- **64gen44** ← 56gen154 « Droite donnée par deux plans » : `systeme` (pose z = r, ex. 15 a), `planRepere` (ex. 10 s3 a),
  `orthogonale` (ex. 10 s3 d) gardées ; `pointsConnus` AJOUTÉE (ajustement de `systeme`, ex. 3 c : points A, B, C d'abscisse,
  d'ordonnée, de cote données — trois écrans « nombres » en ligne, leurre « valeurs échangées » ; u_x, u_y ≠ 0). Calcul
  « n • u » du corrigé de `planRepere` réécrit en somme des produits des composantes. 3–4 · 8 min.
- **64gen45** ← 56gen155 « Équations d'un plan » : `pointVecteurs` (ex. 11 s1 e), `troisPoints` (ex. 4, 11 s1 d),
  `parametriquesVersCart` (ex. 4 b) gardées, tirage identique ; `paralleleDroite` RETIRÉE, ajustée en `paralleleAxe`
  (ex. 11 s1 a–b : « comprenant l'axe Ox et passant par P » ⁄ « par A et B, parallèle à l'axe Oy » ; écrans OP ou AB, puis
  l'équation) ; `pointsDuPlan` AJOUTÉE (ajustement de l'écran d'appartenance, ex. 5 a : cote de A, abscisse de B, ordonnée de
  C). 2–3 · 6–8 min.
- **64gen46** ← 56gen156 « Plan et vecteur normal » : `pointNormal` (ex. 11 s2 a), `perpendiculaireDroite` (ex. 11 s2 b),
  `parallelePlan` (ex. 11 s1 c) gardées, tirage identique ; `mediateur` RETIRÉE, ajustée en `orthogonalAB` (ex. 11 s2 c : plan
  par A orthogonal à AB, l'écran « milieu » disparaît) ; `normalParam` RETIRÉE (aucun exercice). 2 · 6 min.
- **64gen47** ← 56gen157 « Plans et droites particuliers » : `lire`, `ecrire`, `figure` gardées (ex. 1, 9), tirage et papier
  identiques au nom des plans du repère près. 2 · 3–6 min.
- **64gen48** ← 56gen158 « Traces d'un plan » : `axes` (ex. 6 a), `depuisTraces` (ex. 6 b) gardées, tirage et papier
  identiques (plans du repère) ; `associer` AJOUTÉE (ex. 13 : figure des traces de `depuisTraces`, graduations écrites, une
  équation parmi quatre — mêmes nombres sur d'autres axes, signes opposés, fractions à l'envers px + qy + rz = 1 ;
  intersections 1 à 4, un ou deux coefficients nuls une fois sur trois). 3 · 3–10 min.
- **Exercices du manuel non couverts par 64gen43–48** (pas de nouveau générateur sans l'accord du professeur) : ex. 1 a (équations
  des plans et des axes du repère — cas k = 0 de `lire` seulement), ex. 4 a (vérifier que trois points ne sont pas alignés :
  64gen38), ex. 5 b (deux points d'un plan, puis un vecteur directeur), ex. 6 c (intersections de x/a + y/b + z/c = 1, en
  lettres), ex. 12 (valeurs de m, a, b pour qu'un point appartienne à un plan ⁄ une droite), ex. 7–8 (vrai ⁄ faux : quiz du
  chantier B). Ex. 14–18, 24–28 : chantier B.
- **Branchements** (blocs « 64gen43–48 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_6E` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS : `equations-droite`, `intersection-deux-plans`,
  `equations-plan`, `vecteur-normal`, `traces-plan` ×2), `chapitresFonctionnels.ts`. Pas de `REGROUPEMENTS` (les originaux n'en
  ont pas). Verdicts (D ∈ π, bonne option) hors de la `forme`.
- **Vérifications** (`scripts/verif-6e4h/ch4-A-*`) : `ch4-A-pur.mjs` + `ch4-A-solveurs.ts` (500 tirages par variante + 500
  libres par générateur : familles gardées seulement et toutes tirées, `?code=` encodé ⁄ décodé ⁄ rejoué, COPIE = ORIGINAL à
  graine égale pour les familles au tirage inchangé — instance, et papier pour 64gen47 ⁄ 48 —, réponses RECALCULÉES par des
  solveurs indépendants et écrites de plusieurs façons — autre point, multiple, facteur, paramètre r ⁄ k ⁄ s ⁄ t ⁄ λ —, champ
  modifié, « abc » = `parse_error` au gabarit, exemples « ex : … » jamais justes, aperçus KaTeX, KaTeX strict, lignes du corrigé
  coupées au « = », commande KaTeX sans barre oblique, égalités du corrigé, 0 mot interdit) ; `ch4-A-verif.mjs` +
  `ch4-A-reponses.ts` (Playwright, iPhone 13 clair au toucher et 1 280 px sombre, deux `?code=` par variante, passes juste ⁄
  fausse ⁄ illisible, aides ; `?code=` encodés comme `codeExercice.ts` — graine × 64 + variante : les scripts Playwright des
  chapitres précédents, recopiés, multiplient par 32 et ouvrent donc d'autres variantes que celles annoncées, défaut des outils
  non corrigé hors de cette plage) ; `ch4-A-documents.mjs` (documents réels, 680 ⁄ 820 ⁄ 1 280 px) ; `ch4-A-panneau.mjs` (panneau 6e
  + 4H, build de test avec un chapitre FACTICE temporaire, jamais commité).

## 6e (4h), « Géométrie analytique de l'espace » — 64gen49–64gen56 (chantier GÉNÉRATEURS B, 14/12/2026)

COPIES SÉPARÉES de générateurs 5e (6h) du chapitre « Géométrie analytique de l'espace » (fichiers propres au générateur
copiés sous `6e-4h/generateurs64/<nom>64/`, imports réécrits vers le partagé IMPORTÉ : socle `AppEcransTrigo`,
`communAnalytique`, `communSystemes`, `communVectorielle`, `commun56/adaptateurEcrans56`) ; les 56gen d'origine ne changent pas
(`git diff 9c248fb6 -- src/entrainement/5e-6h src/entrainement/6e-6h` vide). En-tête « 6e (4h) — Entraînement », sous-titre
« Géométrie analytique de l'espace », espace insécable avant « : » dans les titres. Chapitre `analytique-espace`
(`CH_64_ANALYTIQUE_ESPACE`, identique à celle du chantier A). Jamais « produit scalaire », « déterminant », « Cramer »,
« mineur », « cofacteur », « Sarrus », distance ni discussion avec paramètre dans ce que voit l'élève ou le professeur :
deux plans perpendiculaires ⟺ **aa′ + bb′ + cc′ = 0** (manuel, synthèse 8), droite ∥ plan ⟺ **x_u x_n + y_u y_n + z_u z_n = 0**,
droites orthogonales ⟺ **x_{u₁}x_{u₂} + y_{u₁}y_{u₂} + z_{u₁}z_{u₂} = 0**. Renvois au cours par NOTION
(`commun64/coursPointsAnalytique64.ts`, bloc « 64gen49–56 »).
- **Paramètres r et s du manuel** (`commun64/parametresManuel64.ts`, nouveau) : les modules partagés de la 5e (6h) écrivent λ, μ
  (remontée d'un système, ensemble des solutions, lecteur de polynômes). Comme `constanteK.ts` au chapitre 2, `avecParametresManuel`
  enveloppe la `DefinitionEcrans` : SORTIE réécrite (λ → r, μ → s, en texte et en KaTeX, rappels « λ s'écrit lambda » remplacés),
  ENTRÉE relue (r ⁄ R tapé seul → λ, s ⁄ S → μ ; « lambda », « l », « mu » restent acceptés) ; `fragsManuel` pour les fragments
  du papier, `profond` pour la copie du détective. Les copies écrites ici (64gen50, 64gen51) écrivent r, s directement (k pour
  la droite AB, comme le manuel). **Socle (ajout pur)** : `SaisieEnsembleSolutions.parametres?: [string, string]` (noms KaTeX des
  boutons « Une infinité, en fonction de … », défaut λ, μ), passé par `EtapeEcransTrigo` à `components/EnsembleSolutionsSysteme.tsx`
  — aucun autre générateur ne change.
- **64gen49** ← 56gen159 « Deux plans : parallèles, perpendiculaires » : `position` (ex. 14), `parametrePerp` (ex. 17 b),
  `parametrePara` (ex. 16 c) — toutes gardées, textes en aa′ + bb′ + cc′. Instance = original (même graine, même variante).
- **64gen50** ← 56gen160 « Droite et plan : point de percée, parallélisme » : `percee` (ex. 15 b, 16 a ; paramètre r),
  `deuxPoints` (ex. 15 c ; paramètre k), `position` (ex. 16 a–b) ; `parametre` RETIRÉE (aucun exercice). Le tirage propre à la
  famille retirée reste fait (même graine → même instance que l'original pour les trois familles gardées).
- **Piège trouvé (même `?code=`, même exercice partout)** : pour garder la suite des tirages de l'original quand une famille
  est retirée, le tirage propre à cette famille reste fait — mais un appel NU (`Math.random();`, `selonPoids(…);` sans
  utiliser le résultat) est RETIRÉ par le minifieur du build de production (fonction réputée sans effet) : Node et le site
  tiraient alors deux instances différentes pour le même code (Playwright : réponses justes refusées en 64gen50). Le résultat
  est donc utilisé dans une condition (`if (!(Math.random() >= 0)) throw …`). Vérifié : mêmes instances dans Node et dans le
  build de test. Outils de vérification : le codage d'un `?code=` réécrit dans un script doit être celui de
  `export/codeExercice.ts` (6 bits de variante, × 64) — `ch3-B-verif.mjs` multiplie par 32 (une graine impaire y devient un
  tirage libre) ; corrigé dans `ch4-B-verif.mjs`.
- **64gen51** ← 56gen161 « Deux droites de l'espace » : `position` (ex. 15 e–g), `intersection` (ex. 15 d ; r et s),
  `orthogonales` (ex. 17 a ; corrigé avec la ligne développée) ; `drones` RETIRÉE (aucun exercice). Instance = original.
- **64gen52** ← 56gen170 « Méthode de Gauss, ligne par ligne » : `unique`, `simple`, `double`, `impossible` (synthèses 11–12,
  exploration 7, ex. 18) ; `rectangulaire` et `troisDroites` RETIRÉES (le manuel 4h ne résout par Gauss que des systèmes 3 × 3) ;
  mêmes flèches « L₂ ← … » que la 5e (6h) ; inconnues libres r (et s) ; interprétation « trois plans » seule ; `forme`
  « systeme3x3 », groupe `groupe_systeme_3x3` ; `REGROUPEMENTS["64gen52"] = REGROUPEMENTS["56gen170"]`. Instance = original.
- **64gen53** ← 56gen173 « Interprétation géométrique d'un système » : `troisPlans` seule (matrice échelonnée donnée, nature,
  puis les sept configurations des figures du manuel, synthèse 10) ; `deuxDroites` RETIRÉE (droites du PLAN par |A|). Instance =
  original pour `troisPlans` ; plus de regroupement (56gen173 ne regroupait que « deux droites »).
- **64gen54** ← 56gen172 « Solution unique ou non ? » : **NON FAIT** — la famille `systeme` repose sur |A| (cas `detNonNul`,
  `detNul` : 48 % des tirages et le seul verdict « oui ») : sans déterminant, le verdict serait toujours « non » ; la famille
  `ensemble` (ensembles de solutions possibles) n'a aucun équivalent dans le manuel 4h (synthèse 12 et ex. 18 font résoudre puis
  interpréter). Id laissé libre.
- **64gen55** ← 56gen175 « Détective d'erreurs : géométrie analytique de l'espace » : `normalDirecteur`, `elimination` (r et s,
  synthèse 3), `gaussIndependant`, `zeroImpossible` ; retirées : `pointNormal`, `distanceAbsolue`, `distanceRacine` (distance),
  `sarrusSigne`, `cofacteurSigne`, `cramerNul`. Leurres = les trois autres erreurs. Niveau et durée constants (3 · 8 min).
  Règle de chaque erreur précédée de sa notion (« Méthode de Gauss (cours : méthode de Gauss) : … »).
- **64gen56** ← 56gen176 (mécanique) quiz vrai ⁄ faux : banque PROPRE `quizAnalytiqueEspace64/banque.ts`, 7 thèmes dans l'ordre de
  la synthèse (droites ; plans et traces ; vecteur normal ; parallélisme et orthogonalité ; intersection de plans et trois plans ;
  Gauss et interprétation ; pièges), 84 affirmations (12 par thème, 41 vraies, au plus 7 d'une même réponse) ; sources : ex. 7
  (a, b, c) et 8 (a à i) du manuel, reprises de 56gen176 réécrites (sans matrice comme objet, déterminant, Cramer, distance).
- **Écartés d'office** : 56gen162–164 (distances, perpendiculaire commune), 56gen165–169 (matrices, déterminants), 56gen171
  (Cramer), 56gen174 (discussion avec paramètre). **Problèmes à trois inconnues (ex. 24–28)** : aucun générateur du site (toutes
  années) ne mène d'un énoncé à un système 3 × 3 — à décider par le professeur.
- **Branchements** (blocs « 64gen49–56 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`),
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du COURS : `parallelisme-orthogonalite` 49, 50 ; `droites-orthogonales`
  51 ; `methode-gauss` 52 ; `trois-plans` 53 ; `interpretation-solutions` 55), `QUIZ_THEMES_EVALUATION_PILOTE` (12 lignes, sept
  thèmes sur les douze sections sauf `problemes`), `banquesVraiFaux.ts`, `chapitresFonctionnels.ts` (`analytique-espace`),
  `REGROUPEMENTS` (64gen52).
- **Niveaux et durées** (mesurés, 500 tirages par variante) : 49 position ⁄ parametrePerp 2 · 6, parametrePara 3 · 6 ; 50 percee
  2 · 6, deuxPoints 3 · 8, position 3 · 6 ; 51 position 3 · 6, intersection ⁄ orthogonales 2 · 6 ; 52 unique 3 · 11,
  simple ⁄ impossible 4 · 11, double 4 · 9 ; 53 3 · 5 ; 55 3 · 8.
- **Vérifications** (`scripts/verif-6e4h/ch4-B-*`) : `ch4-B-collecteur.ts` + `ch4-B-solveurs.ts` (500 tirages libres + 500 par
  variante : familles gardées seulement et toutes tirées, `?code=` reproductible, instance = original, réponses recalculées par
  des solveurs indépendants — Gauss-Jordan en fractions pour les systèmes et les configurations de trois plans, opérations de Gauss
  NON réduites, ensembles écrits en r ⁄ s ⁄ R —, champ modifié refusé, « abc » → `parse_error` au gabarit, exemples jamais justes,
  KaTeX strict, égalités du corrigé, 0 mot interdit (λ, μ, scalaire, déterminant…) ; quiz : KaTeX, doublons, équilibre, 20
  affirmations chiffrées recalculées) ; `ch4-B-reponses.ts` + `ch4-B-verif.mjs` (Playwright, iPhone 13 clair et 1 280 px sombre,
  boutons de l'ensemble en r et s) ; `ch4-B-documents.mjs` (documents réels, 680 ⁄ 820 ⁄ 1 280 px) ; `ch4-B-panneau.ts` (branchements)
  et `ch4-B-panneau.mjs` (panneau `/evaluation` sur un build de test avec un chapitre FACTICE temporaire, jamais commité).
## 6e (4h), « Probabilité » — 64gen57–62 (chantier GÉNÉRATEURS A, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) du chapitre « Les probabilités » (outil `copier.mjs` des chapitres 1 et 2 : fichiers
EXCLUSIFS au générateur copiés sous `6e-4h/generateurs64/<nom>64/`, imports réécrits, en-tête « Copie 6e (4h) de `…` » ; le
partagé IMPORTÉ : `ui6e/corrigeProbabilites.ts`, `moteur6e/verificationProbabilites.ts`, `lectureProbaLotG.ts`, socle
`AppEcransTrigo`, et pour 64gen61 ⁄ 64gen62 la vérification et le cœur de 6gen31 ⁄ 6gen162, partagés avec 6gen33 ⁄ 6gen163) ;
appli `App64genN.tsx` « 6e (4h) — Entraînement », sous-titre « Probabilité », jamais « Chapitre n ». Les 6gen d'origine ne
changent pas (`git diff 9c248fb6 -- src/entrainement/6e-6h` vide). Constante `CH_64_PROBABILITE` (slug `probabilite`, créée à
l'identique par A et B), ligne du chapitre dans `chapitresFonctionnels.ts`. **Sans dénombrement** : jamais « combinaison »,
« arrangement », « n! », « C(n », « Bayes », « espérance », « variable aléatoire », « binomiale » dans ce que voit l'élève ou le
professeur (contrôlé : sorties papier, textes d'écran, chaînes du code des copies). Vocabulaire du manuel 4h : « formule de
« A ou B » » (P(A ∪ B) = P(A) + P(B) − P(A ∩ B)) au lieu de « inclusion-exclusion », « catégorie d'épreuves Ω » au lieu de
« univers ». Renvois au cours par NOTION (`commun64/coursPointsProba64.ts`, ids du plan du COURS), jamais « (cours, point n) ».

- **64gen57** ← 6gen30 « Probabilités et ensembles » : les 13 variantes gardées — A (tableau à double entrée depuis P(A),
  P(B) et P(A ∩ B) ⁄ P(A ∪ B) ⁄ P(ni A ni B) ; relation incompatibles ⁄ indépendants ⁄ ni l'un ni l'autre, ou comparaison
  de deux conditionnelles), B (52 cartes ou deux dés à 4 ou 6 faces : A, B, A et B ⁄ A ou B, P(A|B), indépendance), C (Venn
  à trois ensembles). Ex. 2, 3, 8, 12, 14, 20, 24, 28. Retouche du corrigé C : la vérification « inclusion-exclusion à trois
  ensembles » (hors manuel 4h) devient « les huit zones redonnent le total ».
- **64gen58** ← 6gen75 « Fréquence et probabilité » : les 6 variantes (un dé équilibré ⁄ truqué, somme de deux dés — grille
  des 36 couples contre « 11 sommes équiprobables », le contre-exemple de la synthèse 5 —, objet sans modèle a priori).
  Exploration 1 et 3, ex. 1, 10, 19 ; synthèse 3. **À signaler au professeur** : la règle de décision (écart relatif ≤ seuil
  selon le nombre d'essais) n'est pas au manuel 4h ; elle est DONNÉE dans l'énoncé (tableau des seuils), comme en 6e (6h).
- **64gen59** ← 6gen74 « Arbre, tableau, effectifs » : les 4 variantes (pourcentages, arbre partiel, tableau partiel,
  indépendants). Ex. 7, 12, 25, 26, 27 ; synthèses 6 à 10 (P(B|A) = P(B) : synthèse 10).
- **64gen60** ← 6gen160 « Indépendants ou incompatibles ? » : les 4 variantes (Venn, tableau, valeurs, contexte). Ex. 12 c,
  20 c, 21. Regroupement repris de 6gen160 (variante `valeurs`).
- **64gen61** ← 6gen31 « Tirages et arbres » : A (2 ou 3 tirages avec ⁄ sans remise — ex. 13, 33 A–B), B **à 3 objets
  seulement** (lettres et enveloppes, ex. 15 « Le courrier » : 1⁄6, 1⁄2, 1⁄3 — textes réécrits : « les 3 × 2 × 1 = 6 chemins de
  l'arbre des placements », jamais « 3! » ni « arrangement »), C (dé truqué, ex. 16 a–b), D (arbre pondéré, ex. 6, 13).
  Retirées : B à 4 ou 5 objets (dénombrement de placements). Tirage libre : famille B → 3 objets.
  CORRIGÉ dans la copie (écrans seulement, papier inchangé) : 6gen31 écrivait des placeholders DESCRIPTIFS (« forme exacte ou
  arrondi au centième ⁄ au millième », « équation d'inconnue p », « exacte ou au centième ») que le message de saisie illisible
  citait comme exemple (« …, par exemple équation d'inconnue p. ») et qui trahissaient si la réponse est sous 0,1 ; en 4h :
  exemples hors tirages « ex : 13/97 », « ex : 3/11 + 9p = 1 », « ex : p = 7q », « ex : 5p + 5q = 1 », et la précision
  acceptée écrite SOUS les champs, la même pour tous (`PRECISION_PROBA_64`). Défaut NON corrigé en 6gen31.
- **64gen62** ← 6gen162 « Probabilités géométriques » : `cible` seule (couronne ou disque central — ex. 36, parachutiste,
  rayons 10 ⁄ 20 ⁄ 40, P(Z₁ ou Z₂) = 1⁄4) ; `cibleInverse`, `carreDisque`, `rectangleQuart`, `segment`, `rendezVous` retirées
  (aucun exercice du manuel 4h). Format des aides copié (`--force`) pour le renvoi au cours.
- **Exercices du manuel non couverts par 64gen57–62** (pas de nouveau générateur sans l'accord du professeur) : ex. 1
  (tortue, (5⁄6)⁶), 4 (équiprobables ? — la somme de deux dés est dans 64gen58), 5 (événements impossible ⁄ élémentaire ⁄
  certain), 9 (étagères : « triple de », « quadruple de », somme = 1 — même méthode que 64gen61 C, autre contexte), 11
  (indépendance « intuitive »), 22 (histogramme des salaires), 23 (naissances 2014), 38 (extensions de garantie) ; les
  ex. 17, 18, 25–27, 29–35, 37 relèvent du chantier B (64gen63–69).
- **Branchements** (blocs « 64gen57–62 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_6E` (`versionPapier`),
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS : `venn-tableau`, `frequence-probabilite`,
  `probabilite-conditionnelle`, `operations-evenements`, `arbre-pondere`, `equiprobabilite`), `regroupementsPapier.ts`
  (64gen60 = 6gen160), `chapitresFonctionnels.ts` (`probabilite`).
- **Vérifications** (`scripts/verif-6e4h/ch5-A-*`) : `ch5-A-pur.mjs` + `ch5-A-solveurs.ts` (500 tirages libres par générateur
  + 100 par variante : familles gardées seulement et toutes tirées, `?code=` rejoué, COPIE = ORIGINAL à graine et variante
  égales — instance, et sorties papier à la normalisation près des retouches —, réponses RECALCULÉES en fractions exactes
  depuis les données brutes (effectifs, zones, arbres énumérés, permutations de 3 objets, aires) et jugées justes en fraction
  et en décimal exact, fraction voisine jugée fausse, bouton juste ⁄ faux, « abc » = `parse_error` par champ, exemples
  « ex : » jamais justes, KaTeX strict, 0 mot interdit) ; `ch5-A-verif.mjs` (Playwright, iPhone 13 clair et 1 280 px sombre,
  chaque variante par `?code=`) ; `ch5-A-documents.mjs` (documents réels du panneau, 680 ⁄ 820 ⁄ 1 280 px) ;
  `ch5-A-panneau.mjs` (panneau 6e + 4H, build de test avec un chapitre FACTICE temporaire, jamais commité).

## 6e (4h), « Probabilité » — 64gen63–64gen67 (chantier GÉNÉRATEURS B, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) du chapitre « Les probabilités » (outil de copie du chapitre 2 : fichiers propres au
générateur source copiés sous `6e-4h/generateurs64/<nom>/`, même arborescence relative, imports réécrits, le partagé
IMPORTÉ ; en tête de chaque fichier « Copie 6e (4h) de `…` ») ; les 6gen d'origine ne changent pas (`git diff 9c248fb6 --
src/entrainement/6e-6h` vide). En-tête « 6e (4h) — Entraînement », sous-titre « Probabilité », espace insécable avant « : »
dans les titres. Constante `CH_64_PROBABILITE` (slug `probabilite`, créée à l'identique par A et B), ligne du chapitre dans
`chapitresFonctionnels.ts`. Renvois au cours par NOTION (`commun64/coursPointsProba64.ts`, bloc « 64gen63–69 » : propriétés,
opérations, équiprobabilité, arbre pondéré, Venn ⁄ tableau, probabilité conditionnelle), jamais « (cours, point n) ».
**Jamais** « Bayes », « probabilités totales », « combinaison », « dénombrement », « espérance », « binomiale » dans ce que
voient l'élève ou le professeur : la conditionnelle se calcule par la définition P(A|B) = P(A ∩ B) ⁄ P(B) lue sur l'arbre
(synthèses 9–10 du manuel), P(E) « en additionnant les chemins qui mènent à E ».

- **64gen63** ← 6gen32 « Indépendance et probabilité conditionnelle » : TOUTES les familles gardées (A pannes — ex. 17 a–b, 18,
  29 ; A union — ex. 21 ; B test d'indépendance — ex. 20 c, 12 c ; B tableau donné — ex. 20 b, 23, 26 b, 27 a ; B reconstruire
  — ex. 12 a, 26 a, 27 ; C arbre conditionnel — ex. 25, 34). Dossier 6h PARTAGÉ (familles de 6gen32 réutilisées par 6gen33) :
  `index.ts`, adaptateur, corrigé et `formatIndependanceBayes.ts` copiés de force (`inclure`), familles et vérification
  IMPORTÉES ; instance = original à graine et variante égales. Textes réécrits : consigne et aides de C (« Utilise la
  définition de la probabilité conditionnelle », « On additionne les deux chemins qui mènent à E »), libellés d'étapes, du
  catalogue et de la famille, corrigé, barème (« somme des chemins vers E », « 0 pt sur la probabilité conditionnelle »),
  titre du document « Indépendance et probabilité conditionnelle — Évaluation ».
- **64gen64** ← 6gen33 « Probabilité : problèmes » : A anniversaires (ex. 30), B épreuves répétées, chemins comptés dans l'arbre
  (ex. 31, 32, 13 a), C trois éléments indépendants, exactement 1 ou 2 (ex. 35 d, 37 b, 29 b), E arbre conditionnel en problème
  (ex. 25, 34), F série ⁄ parallèle ⁄ mixte (ex. 37 c–d). RETIRÉE : G « mélange de deux urnes » (dé truqué choisi au hasard
  puis probabilités totales : aucun exercice du manuel 4h de cette forme) — supprimée des types, des phases, du format, de la
  vérification, du corrigé et de l'adaptateur ; tirage libre parmi 5 familles (instance = original à variante égale).
- **64gen65** ← 6gen76 « Quand l'intuition se trompe » : Méré (événement contraire et produit, introduction du manuel, ex. 1)
  et deux enfants (compositions non équiprobables : synthèse 5, contre-exemple de l'équiprobabilité, ex. 4 c). RETIRÉE : Monty
  Hall (aucun exercice du manuel 4h) — supprimée partout ; tirage libre Méré ⁄ deux enfants à parts égales (instance = original
  à variante égale). Écarts voulus : placeholders « ex. 7 » → « ex : 7 » (convention « ex : », exemples jamais justes) ;
  réponse acceptée « au lieu de compter les issues » (6gen76 : « au lieu du dénombrement »).
- **64gen66** ← 6gen163 « Détective d'erreurs : probabilités » : les six erreurs gardées (toutes possibles en matière 4h :
  mauvais contraire de « au moins un », réunion sans l'intersection, conditionnelle inversée, produit sans remise, chemin non
  multiplié, un seul ordre compté) ; renvois au cours par notion, « probabilités totales » → « somme des chemins vers D »,
  libellé « Un seul ordre compté (couples ordonnés) » (6gen163 : « (dénombrement) »). Instance = original.
- **64gen67** ← 6gen69 quiz vrai ⁄ faux : mécanique copiée, banque TRIÉE ⁄ RÉÉCRITE `quizProbabilite64/…/banque.ts` (8 thèmes =
  les 8 points du cours, dans l'ordre de la synthèse ; 116 affirmations, 60 vraies, 13 à 17 par thème ; reprises de 6gen69
  annotées « 6gen69 thème#n », réécrites sans Bayes ni probabilités totales ; retirées : dérangements, 4!, partition, vestiaire,
  bourse ; nouvelles depuis le manuel 4h — expérience aléatoire, Ω, fréquence a posteriori ⁄ a priori, ex. 2–6, 10, 12–14, 16,
  21, 24, 25, 28, 31, 32, 34 ; « A impossible ⇔ P(A) = 0 » seulement pour Ω fini) ; `nombreExercices` = taille réelle du thème.
- **64gen68–69** : réserve, non utilisés. **Écarté d'office** : 6gen161 (espérance).
- **Branchements** (blocs « 64gen63–69 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (64gen63 et 64gen66 → `probabilite-conditionnelle`, 64gen64 → `arbre-pondere`,
  64gen65 → `equiprobabilite`), `QUIZ_THEMES_EVALUATION_PILOTE` (un thème par point du cours), `banquesVraiFaux.ts`
  (`probabilite`), `chapitresFonctionnels.ts`. Pas de `REGROUPEMENTS` (les originaux n'en ont pas).
- **Vérifications** (`scripts/verif-6e4h/ch5-B-*`) : `ch5-B-collecteur.ts` (500 tirages libres + 250 par variante : familles
  gardées seulement et toutes tirées, `?code=` reproductible, instance = original à graine et variante égales, sorties papier
  en KaTeX strict, 0 mot interdit, réponses recalculées par des solveurs indépendants — fractions exactes des tableaux,
  énumération des chemins et des configurations, issues des deux enfants, scénarios du détective — et jugées justes, pièges
  refusés, illisibles → `parse_error`, « ex : … » jamais justes ; banque du quiz : KaTeX, doublons, équilibre, 42 affirmations
  chiffrées recalculées, sessions sans répétition) ; `ch5-B-parcours.mjs` (Playwright, 390 px clair et 1 280 px sombre, un
  `?code=` par variante, parcours complet, quiz : un thème) ; `ch5-B-panneau.ts` (branchements) et `ch5-B-panneau.mjs`
  (panneau `/evaluation` sur un build de test avec un chapitre FACTICE temporaire, jamais commité).
- **Mesuré (14/12/2026)** : collecteur 10 750 tirages (500 libres + 250 par variante), ≈ 551 000 formules KaTeX, 31 378 réponses
  justes recalculées acceptées, 15 119 pièges ⁄ réponses modifiées refusés, 10 750 illisibles → `parse_error`, instances =
  original 9 750 ⁄ 9 750 comparables, 0 anomalie ; verdicts du test d'indépendance 198 ⁄ 175 ⁄ 192, affirmations F 382 vraies ⁄
  405 fausses. Playwright : 78 parcours complets (390 px clair, 1 280 px sombre), 150 écrans, 0 erreur console, 0 débordement,
  « Je bloque » ouvert 336 fois (chapitre factice) ; écran « configurations » de 64gen64 C : « 12abc » est LU « 1 et 2 »
  (lecture souple des chiffres 1 à 3 de 6gen33, gardée). Documents : 82 HTML (évaluations 2 séries interdite ⁄ autorisée,
  aménagées, corrigés, grilles, feuilles, vrai ⁄ faux du quiz), 246 mesures 680 ⁄ 820 ⁄ 1 280 px, 0 défaut. Panneau 6e + 4H :
  22 ⁄ 22 (390 et 1 280 px), branchements 46 ⁄ 46.

## 6e (4h), « Analyse combinatoire » — 64gen70–75 (chantier GÉNÉRATEURS A, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) du chapitre 7 « Analyse combinatoire » (outil `copier.mjs` : fichiers propres au
générateur sous `6e-4h/generateurs64/<nom>64/`, en-tête « Copie 6e (4h) de `…` », le partagé IMPORTÉ — `saisieCombinatoire`,
`attentesCombinatoire`, `sessionCombinatoire`, `EcranCombinatoire`, `corrigeCombinatoire`, `adaptateurCombinatoire`,
`nombresCombinatoireLotH(2)`, `lectureCombinatoireLotH(2)`, `motsLotH`, socle `AppEcransTrigo`) ; les 6gen d'origine ne changent
pas (`git diff 9c248fb6 -- src/entrainement/6e-6h` vide). Constante `CH_64_COMBINATOIRE` (slug `combinatoire` — le slug `analyse-combinatoire` est celui de la 6e (6h) —, créée à
l'identique par A et B), ligne du chapitre dans `chapitresFonctionnels.ts`. Notations du manuel : Aₙᵖ, Bₙᵖ = nᵖ, Pₙ = n!,
Qₙ^{n₁,…} = n!/(n₁!…), Cₙᵖ. Jamais Γ, « combinaison avec répétition », « inclusion-exclusion », « multinomiale », permutation
circulaire (contrôlé à l'écran, sur papier, dans les chaînes du code des copies).

- **Socle copié** `6e-4h/commun64/AppCombinatoire64.tsx` (64gen70, 64gen75) : copie de `components6e/AppCombinatoire.tsx` dont
  seul l'en-tête change (« 6e (4h) — Entraînement », sous-titre « Analyse combinatoire » ; l'original écrit « 6e — Entraînement »
  en dur) ; les champs de texte reçoivent un EXEMPLE « ex : 1 037 » ⁄ « ex : 17!/(4!·9!) » (formule)
  (`commun64/exemplesCombinatoire64.ts` ; les écrans de 6gen43–48 n'ont pas de placeholder : écart de l'original à la règle A-0.3,
  non corrigé en 6e (6h)). Renvois au cours par NOTION : `commun64/coursPointsCombinatoire64.ts` (`RENVOI_…`, sans parenthèses :
  `utiliseCours` les ajoute), jamais « (cours, point n) ».
- **64gen70** ← 6gen43 « Dénombrement fondamental et arrangements » : A (cases : total, dernier chiffre imposé, premier(s)
  imposé(s), contient un chiffre par le contraire, premier chiffre borné, pair ⁄ multiple de 5), B diagonales (directe), C
  (reconnaître Pₙ, Aₙᵖ, Bₙᵖ, Cₙᵖ puis calculer), D (blocs) — ex. 2, 3 a b c e f, 4, 6, 7 c, 8, 9 a, 11 a–c, 13, 14 a, 15 b.
  RETIRÉES (code supprimé) : A « contient deux chiffres » (inclusion des complémentaires), B « trouver n » (second degré), E
  (table ronde, collier) et `groupe_cercle`. 15 variantes. Instance et papier = 6gen43 (renvois près) pour les variantes gardées.
- **64gen71** ← 6gen100 « Quelle formule ? » : les CINQ groupements du schéma de décision du manuel (fig. 1) — arrangement,
  combinaison, permutation, arrangement avec répétition, permutation avec répétition (Q, groupes nommés compris) ; retirés : la
  combinaison avec répétition et la permutation circulaire (contextes glaces, dominos, dés identiques, table, ronde, bracelet).
  Ajustement : comme le schéma du manuel, « l'ordre compte-t-il ? » non → combinaison, sans les questions 2 et 3 (3 écrans au
  lieu de 4 ; 5 puces gardées) ; barème toujours 4 (calcul 2,5 sans ordre, 1,5 sinon) ; options « Q_n^{n_1,…} » ; regroupement
  propre (`REGROUPEMENTS["64gen71"]`, consigne « l'ordre compte-t-il ? si oui : … »). Ex. 4 a–l.
- **64gen72** ← 6gen101, AJUSTÉ (« Factorielles : simplifier, puis calculer ») : le manuel 4h ne fait PAS d'équation combinatoire.
  Gardés : les tirages de « quotient », « Aₙ² », « Cₙ² » (m puis V = P(m)) et l'écran 1 « polynôme » (ex. 1 b 2–3 :
  (n + 1)!/(n − 1)! = n² + n) ; l'écran 2 demande la VALEUR du quotient numérique (9!/7!, A₁₂², C₁₅²) par le polynôme (ex. 1 a)
  au lieu de résoudre P(n) = V ; « 9!/7! » ou « A(12 ; 2) » recopiés sont « à reprendre » sans tentative ; message ciblé « n
  remplacé par le nombre du haut ». Retirées : « Cₙ² + n », « symétrie » (et les écrans racines ⁄ admissible ⁄ propriété). Pas
  de regroupement (celui de 6gen101 lit « Résous l'équation »).
- **64gen73** ← 6gen103 « Anagrammes et contraintes » : anagrammes (− 1 ; expl. 2, ex. 11 d, 4 i), commence par (ex. 11 c),
  voyelles en bloc (ex. 11 c) ; « jamais côte à côte » retirée du catalogue (son tirage reste, jamais appelé). Aide et corrigé
  avec Qₙ^{n₁,n₂,…} ; « permutation avec répétition » (singulier, comme le manuel).
- **64gen74** ← 6gen105 « Au moins un : le complément » : toutes les familles (comité, cartes, ampoules, délégation × au moins
  un ⁄ au plus un ⁄ exactement j) — expl. 5, ex. 9 b c, 10 c, 17 b, 18 ; renvois par notion, « Passer par le contraire ».
- **64gen75** ← 6gen44, titre « Sélections avec contraintes » : A groupes NOMMÉS (Q, ex. 19), B rôle à part ⁄ et ⁄ ou ⁄ un seul
  choix (ex. 9 a, 10, 13, 18), D jamais ensemble ⁄ ensemble ou pas du tout ⁄ deux catégories (ex. 17 b c). RETIRÉES (code
  supprimé) : C (combinaisons avec répétition, discernables ⁄ indiscernables), E (anagrammes, faites par 64gen73).
- **Branchements** (blocs « 64gen70–75 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_6E` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS : `arrangements`, `reconnaitre-groupement`,
  `permutations`, `permutations-repetitions`, `combinaisons` ×2), `regroupementsPapier.ts` (64gen70 = 6gen43, 64gen73 = 6gen103,
  64gen75 = 6gen44, 64gen71 propre), `chapitresFonctionnels.ts`.
- **Non couverts** par 64gen70–75 (pas de nouveau générateur) : ex. 1 a 8 (7!/10!, inverse), ex. 3 d (contient 7 ET 9),
  ex. 5 (skis : somme de produits), ex. 6 c d (consonne puis voyelle), ex. 12 (dominos, dés, triominos), ex. 14 b (A₂₄²·A₁₀³),
  ex. 15 a (13!), ex. 16, 17 a (collier, table ronde : hors synthèse).
- **Vérifications** (`scripts/verif-6e4h/ch6-A-*`) : `ch6-A-pur.mjs` + `ch6-A-solveurs.ts` (500 tirages libres + 100 par
  variante : familles gardées seulement et toutes tirées, `?code=` reproductible, instance = original à graine et variante
  égales, sorties papier = original aux retouches voulues près, KaTeX strict, barème = 4, réponses RECALCULÉES par des solveurs
  indépendants — énumération des nombres ⁄ des mots quand elle tient, BigInt, contexte relu dans la prose — écrites de plusieurs
  façons et jugées justes, valeur modifiée refusée, « abc » → `parse_error`, exemples « ex : … » jamais justes, 0 mot interdit) ;
  `ch6-A-reponses.ts` + `ch6-A-verif.mjs` (Playwright, iPhone 13 clair et 1 280 px sombre, deux `?code=` par variante) ;
  `ch6-A-documents.mjs` (documents réels, 680 ⁄ 820 ⁄ 1 280 px) ; `ch6-A-panneau.mjs` (panneau 6e + 4H, build de test avec un
  chapitre FACTICE temporaire, jamais commité). « Je bloque » : non vérifiable sans les cartes du chapitre du COURS.
## 6e (4h), « Analyse combinatoire » — 64gen76–64gen82 (chantier GÉNÉRATEURS B, 14/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) (même méthode que 64gen9–15, 64gen22–27, 64gen63–67 : outil `copier.mjs` du dossier de
travail `6e4h/ch6/generateurs-B`, fichiers PROPRES au générateur source copiés sous `6e-4h/generateurs64/<nom>/` avec la même
arborescence relative, en-tête « Copie 6e (4h) de `…` », le partagé IMPORTÉ) ; les 6gen d'origine ne changent pas (`git diff
9c248fb6 -- src/entrainement/6e-6h` vide). En-tête « 6e (4h) — Entraînement », sous-titre « Analyse combinatoire », espace
insécable avant « : ». Constante `CH_64_COMBINATOIRE` (slug **`combinatoire`** — `analyse-combinatoire` est pris par la 6e (6h) et plusieurs registres cherchent un chapitre par son slug seul —, titre « Analyse combinatoire », créée à l'identique par A et B), ligne du
chapitre dans `chapitresFonctionnels.ts`. Notations du manuel : Aₙᵖ, Bₙᵖ, Pₙ, Qₙ^{n₁,…}, Cₙᵖ, n!. Jamais « hypergéométrique »,
« binomiale », Γ, « étoiles et barres », « binôme de Newton », « terme indépendant », ni « P(X = k) » (le manuel 4h ne fait pas
de variable aléatoire). Renvois au cours par NOTION (`commun64/coursPointsCombinatoire64.ts`, `RENVOI_*` sans parenthèses :
`utiliseCours` les entoure) au lieu des `COURS_*` « cours, point n » de `ui6e/corrigeCombinatoire.ts`.

- **Appli commune** : 6gen46 et 6gen47 tournent sur `components6e/AppCombinatoire.tsx`, qui écrit « 6e — Entraînement » EN DUR ;
  copie 4h `commun64/AppCombinatoireB64.tsx` (seul l'en-tête change ; moteur `sessionCombinatoire`, écran `EcranCombinatoire`,
  récapitulatif IMPORTÉS). Le chantier A (64gen70, 64gen75 ← 6gen43, 6gen44) a le même besoin : à dédoublonner à la fusion.
- **64gen76** ← 6gen46 « Problèmes de dénombrement » : A poker (carré, brelan, une paire, deux paires sur un jeu h × c ; ex. 18,
  jeu de 32 cartes : 224 ⁄ 10 752 ⁄ 107 520 ⁄ 24 192), C réglages indépendants Bₙᵖ = nᵖ (ex. 7 a, 11 a, 14 a, 20 a), D trois dés
  (ex. 27, prince de Toscane : 25 ⁄ 27 triplets). Retirée : B « groupes sans nom » (et son cas particulier « deux groupes » :
  plus de case au panneau). Écart voulu : placeholder des décompositions « a ; b ; c » (format) → « ex : 2 ; 3 ; 9 » (lisible,
  jamais juste). Non couverts par 64gen76 (pas de famille 6h) : ex. 5, 12, 13, 14 b, 15, 19 (chantier A : 64gen70, 73, 75).
- **64gen77** ← 6gen47 « Probabilités par dénombrement » : A aucun ⁄ que des ⁄ exactement k éléments cherchés (cas favorables
  Cₖᴷ·Cₙ₋ₖᴺ⁻ᴷ sur cas possibles Cₙᴺ ; ex. 21, 23 a, 24, 26 a, 28 a–c, exploration 5), B tirages successifs sans remise
  (séquence, ordres C₃ᵃ, composition ; ex. 22). Retirée : C (deux urnes indépendantes, loterie et bonus). Textes réécrits sans
  loi nommée ni « P(X = k) » (consigne générale, aide, corrigé, brève « P = … », barème « Cas favorables et cas possibles posés
  avec les nombres »). Non couverts : ex. 20 b, 22 avec remise, 23 b, 25 b–c (ordres, B et P : pas de famille 6h).
- **64gen78** ← 6gen102 « Triangle de Pascal et propriétés » : `ligne`, `symetrie`, `identite` (ex. 29 A–B ; la somme d'une ligne
  2ⁿ = nombre de chemins d'une planche de Galton, ex. 30 d). Retirée : `parties` (2ⁿ − 1, nombre de parties d'un ensemble).
  Non couverts : ex. 29 A (développer (a + b)ⁿ), 29 C, 30 a–c (boîtes de Galton).
- **64gen79** ← 6gen109 « Détective d'erreurs » : `ordre` (A ⁄ C confondus), `denominateur` (mauvais nombre de cas possibles),
  `exposants` (kⁿ pour nᵖ, contexte « mots » seulement), `moinsUn` (anagrammes sans « − 1 », contexte « mots » seulement),
  `repetitions` (lettres répétées non divisées). Retirés : `collier` (permutations circulaires), contextes « loi binomiale » et
  « pizza ⁄ partie vide » ; `VARIANTES_DETECTIVE_COMBI` (groupe à verdict `groupe_erreur`) réduit en conséquence.
- **64gen80** ← 6gen70 (mécanique) quiz vrai ⁄ faux : banque TRIÉE `quizCombinatoire64/…/banque.ts`, 8 thèmes = les 8 points du
  cours (groupements 18, arrangements 13, permutations 13, permutations avec répétitions 14, combinaisons 23, reconnaître le
  groupement 22, probabilités 28, triangle de Pascal 19 ; 150 affirmations, 78 vraies) ; source annotée sur chaque affirmation
  (reprise, « réécrite », ou « nouvelle — ex. n » recalculée par `calculs.py`). Retirés : binôme de Newton (sauf triangle),
  binomiale, Γ, permutations circulaires, groupes nommés, loi nommée, loterie à bonus, équation n(n − 3)/2 = 27.
- **Slug `combinatoire`** (décision du coordinateur, 15/12/2026) : clé de `banquesVraiFaux.ts`, de `QUIZ_THEMES_EVALUATION_PILOTE`,
  de `generateursPilote.ts` et de `chapitresFonctionnels.ts` ; thèmes du quiz = ids des points du cours (`groupements`,
  `arrangements`, `permutations`, `permutations-repetitions`, `combinaisons`, `reconnaitre-groupement`, `probabilites`,
  `triangle-pascal`). La 6e (6h) `analyse-combinatoire` est intacte.
- **Branchements** (blocs « 64gen76–82 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`), `IdGenerateurPilote`,
  `generateursPilote.ts` (`reconnaitre-groupement`, `probabilites` ×2, `triangle-pascal`), `QUIZ_THEMES_EVALUATION_PILOTE` (8 thèmes,
  sans `quizChapitre`), `banquesVraiFaux.ts`, `regroupementsPapier.ts` (64gen76 = 6gen46, 64gen77 = 6gen47, 64gen78 = 6gen102),
  `chapitresFonctionnels.ts`. 64gen81–82 : non utilisés.
- **Vérifications** (`scripts/verif-6e4h/ch6-B-*`) : `ch6-B-collecteur.ts` (500 tirages libres + 500 par variante : familles gardées
  seulement et toutes tirées, `?code=` reproductible, copie = original à graine égale pour les familles inchangées, KaTeX strict,
  mots interdits, réponses recalculées — poker par répartition des hauteurs, trois dés par énumération, probabilités par
  combinaisons ET par tirages successifs —, écritures variées, pièges refusés, illisible → `parse_error`, exemples jamais justes,
  banque du quiz, banque vrai ⁄ faux 4h sous `combinatoire` et banque 6h intacte) ; `ch6-B-parcours.mjs` (Playwright, 390 px clair et 1 280 px
  sombre, un `?code=` par variante) ; `ch6-B-documents.mjs` (documents réels) ; `ch6-B-panneau.ts` ⁄ `.mjs` (branchements ⁄ panneau,
  build de test avec un chapitre FACTICE temporaire, jamais commité).

## 6e (4h), « Variables aléatoires et lois de probabilités » — 64gen83–89 (chantier GÉNÉRATEURS A, 15/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) du chapitre « Variables aléatoires » (outil `copier.mjs` des chapitres précédents :
fichiers EXCLUSIFS au générateur sous `6e-4h/generateurs64/<nom>64/`, en-tête « Copie 6e (4h) de `…` », le partagé IMPORTÉ —
`saisieCombinatoire`, `saisieVariablesAleatoires`, `attentesCombinatoire`, `sessionCombinatoire`, `corrigeCombinatoire`,
`corrigeVariablesAleatoires`, `outilsVariablesAleatoiresLotH1`, `figuresVariablesAleatoiresLotH1`, `lectureVariablesAleatoiresLotH1`,
composants `TableauLoi` et `DiagrammeBarres`, socles `AppEcransTrigo` et `commun64/AppCombinatoire64` (copie 4h déjà là pour le
chapitre 6, sous-titre en paramètre : aucun nouveau socle)) ; les 6gen d'origine ne changent pas (`git diff 608d5f59 --
src/entrainement/6e-6h` vide). Constante `CH_64_LOIS_PROBABILITE` (slug `lois-probabilite`, créée à l'identique par A et B),
ligne du chapitre dans `chapitresFonctionnels.ts`. En-tête « 6e (4h) — Entraînement », sous-titre « Variables aléatoires et lois
de probabilités ». Renvois au cours par NOTION (`commun64/coursPointsLois64.ts`, bloc A, constantes préfixées `A_` : `A_RENVOI_…`
sans parenthèses pour `utiliseCours`, `A_COURS_…` avec), jamais « (cours, point n) ». Jamais « hypergéométrique » (un tirage
simultané se calcule « cas favorables sur cas possibles, comptés avec des combinaisons »), ni « formule de König » (« formule
V(X) = E(X²) − [E(X)]² » ou « formule de calcul de la variance »), ni Bayes, correction de continuité, Tchebychev, Poisson
(contrôlé à l'écran, sur papier et dans les chaînes du code des copies).

- **64gen83** ← 6gen49 « Variables aléatoires discrètes et espérance » : toutes les familles gardées — A loi donnée, P(E₁), P(E₂),
  contraires ? (ex. 7), B construire la loi (dé, roue, enquête — ex. 1 a–c, 8 ; tirage simultané sans remise — ex. 1 d, 9) et
  E(X), C jeu avec mise : E du gain net et conclusion, ou mise équitable puis jugement d'une mise (ex. 17). Retouches : aide, corrigé
  et barème du tirage simultané sans le nom de la loi ; vérification « on retrouve nK/N » (espérance d'un tirage sans remise, hors
  manuel 4h) retirée du corrigé. **Écart de l'original corrigé** : les champs de 6gen49 n'ont aucun placeholder (le socle 4h aurait
  mis « ex : 1 037 ») → exemples propres au champ (`commun64/exemplesLoisA64.ts` : « ex : 13/97 » pour une probabilité, « ex :
  37,13 » pour un montant, hors tirages). Regroupement repris de 6gen49.
- **64gen84** ← 6gen110 « Variance et écart-type d'une loi discrète » : `calcul` seul (E, E(X²), V = E(X²) − [E(X)]², σ décimal
  exact — ex. 2 c, 3 b). RETIRÉE (code supprimé de la copie) : `risque` (deux jeux de même espérance, lequel est le plus risqué ? —
  aucun exercice du manuel 4h). « formule de König » → « formule V(X) = E(X²) − [E(X)]² » (consignes, aide, corrigé, barème).
- **64gen85** ← 6gen50 « Loi binomiale » : A reconnaître un schéma de Bernoulli, n et p ou la condition qui échoue (ex. 4 B, 10 a,
  11 a, 12 a), B loi complète de B(n ; p) pour n ≤ 5, diagramme en bâtons, E, V, σ (ex. 11 c, 14, 15 b, 18, 28, 29 : les P(X = k)
  de la loi), C plus petit n tel que P(au moins un succès) dépasse un seuil (ex. 15 a 2, 16 c, 26 d, 30). Catalogue identique à
  6gen50 (variantes `retiree` gardées à leur place pour les `?code=`). **Écarts de l'original corrigés** : placeholders
  DESCRIPTIFS « inéquation en n », « n seul d'un côté » → exemples « ex : 1 − 0,999^n > 0,5 », « ex : n > ln(0,5)/ln(0,999) »
  (frontière 693, hors des n possibles : 3 à 230 — un premier essai « 0,87^n … 0,93 » était jugé JUSTE quand le n minimal de
  l'instance valait 20, l'inéquation étant jugée par son ensemble de solutions entières) ; champs sans placeholder → « ex : 37 »,
  « ex : 0,37 », « ex : 13/97 », « ex : 1037 ». Regroupement repris de 6gen50.
- **64gen86** ← 6gen112 « Fonction de répartition » : `escalier` (F aux valeurs, probabilité d'un intervalle, complément — ex. 2 b,
  7, 15 b 2) et `continue` (laquelle de deux fonctions est une fonction de répartition, P(X ≤ a) ⁄ P(X > a), P(a < X < b) =
  F(b) − F(a), f = F′ — synthèse 5, propriétés de la fonction de répartition et de la densité). Renvois par notion seulement.
- **64gen87** ← 6gen113 « Densité de probabilité » : `trace` (densité affine par morceaux tracée, k pour que l'aire vaille 1, aires
  — ex. 5 CORRIGÉ : k est à trouver, jamais une « densité » d'aire ≠ 1 donnée comme densité) et `formule` (f = k·g sur [0 ; L], k,
  P(a ≤ X ≤ b) par une primitive, E(X) = ∫ x f(x) dx — ex. 6 b c, 7.16). Renvois par notion seulement.
- **64gen88** ← 6gen114 « Discrète ou continue ? » : les 16 situations (tableau de la synthèse 6). Regroupement repris de 6gen114.
- **64gen89** ← 6gen115 « Loi uniforme continue » : `direct` (densité 1/(b − a), probabilité — intervalle intérieur, au moins ⁄ au
  plus, intervalle qui déborde —, E, V, σ ; ex. 6, 32 b, 7.17–7.18). RETIRÉE : `inverse` (retrouver a et b depuis E et V — aucun
  exercice du manuel 4h), retirée du catalogue et du tirage (code laissé, jamais appelé).
- **Non couverts** (pas de nouveau générateur sans l'accord du professeur) : ex. 1 e (tirages jusqu'à une boule blanche), 2 a (loi
  déduite de relations entre probabilités), 3 a (« est-ce une loi ? » : somme ≠ 1), 3 b (compléter le tableau), **3 c et 7.6–7.7
  (loi uniforme discrète, E = (n + 1)/2, V = (n² − 1)/12 : aucune famille 6h, pas un « petit ajustement » — σ jamais décimal
  exact)**, 6 d (fonction de répartition de la loi uniforme), 10 b, 12 b c, 13 (au moins k parmi n grand, loterie sans remise),
  19 (ALEA), 27, 33 (formules et pourcentages).
- **Branchements** (blocs « 64gen83–89 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_6E` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (sections du plan du COURS : `variable-discrete` ×2, `esperance-variance`,
  `loi-binomiale`, `variable-continue`, `discrete-ou-continue`, `loi-uniforme-continue`), `regroupementsPapier.ts` (64gen83 =
  6gen49, 64gen85 = 6gen50, 64gen88 = 6gen114), `chapitresFonctionnels.ts` (`lois-probabilite`).
- **Vérifications** (`scripts/verif-6e4h/ch7-A-*`) : `ch7-A-pur.mjs` + `ch7-A-solveurs.ts` (500 tirages libres + 100 par variante :
  familles gardées seulement et toutes tirées, `?code=` reproductible, instance = original à graine et variante égales, sorties
  papier = original aux renvois près, KaTeX strict, réponses RECALCULÉES par des solveurs indépendants — fractions exactes,
  binomiale exacte Cₙᵏ pᵏ(1 − p)ⁿ⁻ᵏ en BigInt, variance par la DÉFINITION Σ pᵢ(xᵢ − E)², aires par trapèzes, primitives écrites à
  part, n minimal par une boucle, ensemble des valeurs établi à la main pour chaque situation —, écritures variées acceptées,
  valeur modifiée refusée, « abc » → `parse_error`, exemples « ex : … » jamais justes et toujours lisibles, 0 mot interdit) ;
  `ch7-A-reponses.ts` + `ch7-A-verif.mjs` (Playwright, iPhone 13 clair et 1 280 px sombre, deux `?code=` — 6 bits de variante —
  par variante) ; `ch7-A-documents.mjs` (documents réels, 680 ⁄ 820 ⁄ 1 280 px) ; `ch7-A-panneau.mjs` (panneau 6e + 4H, build de
  test avec un chapitre FACTICE temporaire, jamais commité, qui pose aussi les cartes pour « Je bloque »).
- **Mesuré (15/12/2026)** : tests purs 5 600 tirages (500 libres + 100 par variante), ≈ 683 000 formules KaTeX, 13 673 écrans à
  champs recalculés justes, 14 065 autres écritures acceptées, 4 045 choix recalculés, 18 631 illisibles → `parse_error`, 19 831
  exemples « ex : » contrôlés (jamais justes, toujours lisibles), instances = original 2 100 ⁄ 2 100, sorties papier = original
  1 900 ⁄ 1 900 comparables (64gen83 tirage simultané et 64gen84 réécrits), 0 anomalie ; verdicts : 64gen83 A contraires 107 ⁄
  non 95, C favorable 123 ⁄ défavorable 138 ⁄ équitable 123 ; 64gen85 A binomiale 238 ⁄ non 187 ; 64gen86 fonction valide 1 ⁄ 2 :
  170 ⁄ 186 ; 64gen88 discrète 344 ⁄ continue 356. Playwright : 64 parcours (390 px clair, 1 280 px sombre), 160 écrans justes,
  32 passes fausses (« Je bloque » vu 23 fois, chapitre factice), 27 passes illisibles, options de 45 à 102 px, 0 erreur console,
  0 débordement. Documents : 70 HTML (évaluations 2 séries, aménagées, corrigés, grilles, feuilles) × 3 largeurs, 0 défaut ; Word
  copie ⁄ corrigé ⁄ grille produits. Panneau 6e + 4H : 26 ⁄ 26.
## 6e (4h), « Variables aléatoires et lois de probabilités » — 64gen90–64gen99 (chantier GÉNÉRATEURS B, 15/12/2026)

COPIES SÉPARÉES de générateurs 6e (6h) du chapitre 8 « Variables aléatoires » (outil `copier.mjs` du dossier de travail
`6e4h/ch7/generateurs-B` : fichiers PROPRES au générateur source sous `6e-4h/generateurs64/<nom>64/`, même arborescence relative,
en-tête « Copie 6e (4h) de `…` », le partagé IMPORTÉ — table de Φ `lib/tablePhi.ts` et `core6e/tablePhi.ts`, `textesLoisLotH2`,
`verificationLoisLotH2`, `lectureVariablesAleatoires`, `figureCloche`, `saisieVariablesAleatoires`, `corrigeVariablesAleatoires`,
socle `AppEcransTrigo`) ; les 6gen d'origine ne changent pas (`git diff 608d5f59 -- src/entrainement/6e-6h` vide). En-tête
« 6e (4h) — Entraînement », sous-titre « Variables aléatoires et lois de probabilités ». Constante `CH_64_LOIS_PROBABILITE` (slug
**`lois-probabilite`** — `variables-aleatoires` est celui de la 6e (6h) —, créée à l'identique par A et B), ligne du chapitre dans
`chapitresFonctionnels.ts`. Renvois au cours par NOTION (`commun64/coursPointsLois64.ts`, bloc « 64gen90–99 », constantes
préfixées `B_RENVOI_…`, sans parenthèses), jamais « (cours, point n) ». **Jamais** « Bayes », « correction de continuité »,
« Tchebychev », « hypergéométrique », « König » ; « Poisson » seulement dans 64gen95, dans deux erreurs de 64gen96 (λ non ajusté,
mauvais contraire de « au moins k » : matière du complément, ex. 34 du manuel) et dans le thème `loiPoisson` du quiz. Notation des
copies : Φ, Z (le manuel écrit T = (X − μ)/σ ; le cours 4h fait le lien) ; pourcentages 68,3 ⁄ 95,4 ⁄ 99,7 % du manuel (les
valeurs exactes 68,27 ⁄ 95,45 ⁄ 99,73 % ne paraissent que dans une vérification du corrigé et la grille, acceptées à 0,05 près).

- **Appli commune** : 64gen90 et 64gen95 tournent sur le socle combinatoire ; ils utilisent la copie 4h DÉJÀ en place
  `commun64/AppCombinatoire64.tsx` (chantier A du chapitre 6 : en-tête « 6e (4h) », sous-titre passé par la config). Les écrans
  de 6gen51 et 6gen53 n'ont pas d'exemple dans leurs champs (6gen51 les avait retirés à l'audit) : écart de l'original à la règle
  A-0.3, corrigé dans la COPIE par des exemples hors tirages (`PH_*` de `formatLoiNormale.ts`, `formatLoiPoisson.ts`).
- **64gen90** ← 6gen51 « Loi normale » : B (X suit N(μ, σ) en contexte, P(X ≤ x), P(X ≥ x), P(x₁ ≤ X ≤ x₂), effectif attendu —
  ex. 20 b, 22, 23, 24) et D (sens inverse en contexte, P(X ≤ a) = p, P(X ≥ a) = p, P(μ ≤ X ≤ a) = p — ex. 20 d 1–3, 31 a b).
  RETIRÉES (tirage et catalogue ; branches de texte inaccessibles) : A (Z seule) et C (sens inverse sur Z), faites par 64gen91 ;
  E (68,3 ⁄ 95,4 ⁄ 99,7 %), faite par 64gen92 ; D « intervalle centré » (aucun exercice du manuel). Instance = 6gen51 à graine et
  variante égales. Exemples : « ex : 0,0003 », « ex : −3,71 », « ex : 3,7 », « ex : 9876 ». Pas de regroupement (celui de 6gen51 ne
  vise que A et C).
- **64gen91** ← 6gen116 « Lire la table de Φ » : les six variantes (directe, complément, symétrie, intervalle, inverse, inverse
  avec symétrie — ex. 20 a, 20 c) ; regroupement = celui de 6gen116.
- **64gen92** ← 6gen117 « Courbe de Gauss : aires et règle empirique » : les quatre variantes (aire, figure — effet de σ, fig. 11
  —, pourcentages dans ⁄ hors de [μ − kσ ; μ + kσ], d'un côté — ex. 24, 25).
- **64gen93** ← 6gen120 « Loi normale : retrouver μ ou σ » : `sigma` et `mu` (z par la table à l'envers, puis T = (X − μ)/σ,
  synthèse 9 ; l'inverse de l'ex. 31) ; RETIRÉE : `systeme` (deux proportions, deux équations : aucun exercice du manuel).
- **64gen94** ← **6gen118** (et non 6gen52 : 6gen52 ne contient AUCUNE approximation normale — ses familles sont « trouver n »,
  Bayes à trois catégories et loi reconstruite ; l'approximation normale du 6e (6h) est 6gen118) « Approximer une loi binomiale
  par une loi normale », **SANS correction de continuité** (le manuel 4h ne la fait pas, synthèse 11) : P(X ≤ k) ≈ P(Y ≤ k),
  P(X ≥ k) ≈ P(Y ≥ k), P(k₁ ≤ X ≤ k₂) ≈ P(k₁ ≤ Y ≤ k₂) ; verdict « approximable ? » (n > 30, 0,3 < p < 0,7, conventions), μ et
  σ, z, probabilité — ou condition en défaut et loi binomiale exacte. Écran « bornes corrigées » supprimé (4 écrans ⁄ 3, 4 puces
  dans les deux cas), messages, aides, corrigé, barème (1 + 1 + 1 + 1) et titres sans correction ; RETIRÉS : « exactement »
  (aire nulle sans correction) et « moins de » (P(Y < k) ou P(Y ≤ k − 1) : deux lectures défendables). Ex. 21.
- **64gen95** ← 6gen53 « Loi de Poisson (complément) » : A (conditions n ≥ 30, p ≤ 0,1, np ≤ 15 — ex. 35, 36, 39, 41–43 ; λ = np ;
  P(X = k)) et B (λ ajusté à la durée ⁄ à l'effectif ; exactement, au plus, au moins, entre — ex. 34, 37, 38, 40, 42) ; toutes
  gardées ; regroupement = celui de 6gen53. Exemples « ex : 0,37 » (λ) et « ex : 0,0003 ».
- **64gen96** ← 6gen122 « Détective d'erreurs » : moyenne non pondérée, σ = V², Φ(−z) = Φ(z), « / 2 » oublié, λ non ajusté,
  mauvais contraire de « au moins k », (b − a)/12, Cₙᵏ oublié ; RETIRÉE : « correction de continuité oubliée ». Leurre « il fallait
  une loi hypergéométrique » → « la loi binomiale ne s'applique pas ici » ; « formule de König » → V(X) = E(X²) − [E(X)]².
  **Défaut de l'original corrigé dans la copie** : l'exemple « ex : 0,0137 » des corrections à quatre décimales était JUSTE pour
  « symétrie » quand z = 2,21 (1 − Φ(2,21) = 0,0136, tolérance 10⁻⁴) → « ex : 0,0003 ».
- **64gen97** ← 6gen71 (mécanique) quiz vrai ⁄ faux : banque TRIÉE ⁄ réécrite `quizLois64/…/banque.ts`, **12 thèmes = les 12
  points du cours** (variable discrète 18, espérance ⁄ variance 22, uniforme discrète 12, binomiale 30, variable continue 20,
  discrète ou continue 14, uniforme continue 21, loi normale 18, calculer avec la loi normale 24, suit une loi normale 10,
  approximation normale 13, Poisson 28 ; 230 affirmations, 120 vraies) ; source annotée sur chaque affirmation (reprise,
  « réécrite », ou « nouvelle — ex. n ⁄ synthèse n », valeurs recalculées par `calculs.py`). Retirés : Bayes, loi des tirages sans
  remise nommée, correction de continuité, « Poisson ou normale au choix », 68,27 ⁄ 95,45 %, König nommé, récurrence et valeur la
  plus probable de Poisson.
- **64gen98–99** : réserve, non utilisés. **Écartés d'office** : 6gen111, 6gen118 en tant que « correction de continuité » (copié
  SANS elle pour 64gen94), 6gen119, 6gen121.
- **Branchements** (blocs « 64gen90–99 ») : `registry.ts`, `EVALUATION_ADAPTER_REGISTRY_64` (`versionPapier`), `IdGenerateurPilote`,
  `generateursPilote.ts` (`calculer-loi-normale` ×4, `loi-normale`, `approximation-normale`, `loi-poisson`),
  `QUIZ_THEMES_EVALUATION_PILOTE` (12 thèmes, sans `quizChapitre`), `banquesVraiFaux.ts` (`lois-probabilite`),
  `regroupementsPapier.ts` (64gen91 = 6gen116, 64gen95 = 6gen53), `chapitresFonctionnels.ts`.
- **Non couverts** par 64gen90–97 (pas de nouveau générateur) : ex. 19 et 21 au tableur (comparaison graphique), ex. 20 d 4
  (impossible : P(X ≤ 5) ≈ 0,1587 < 0,8547), ex. 24 en entier (normes non symétriques 3,9 ⁄ 5,6 : deux z différents ; 64gen90 B
  « intervalle » + effectif en approche), ex. 32 a (probabilités conditionnelles, chapitre « Probabilité »).
- **Vérifications** (`scripts/verif-6e4h/ch7-B-*`) : `ch7-B-collecteur.ts` (500 tirages libres + 500 par variante : familles
  gardées seulement et toutes tirées, `?code=` reproductible, copie = original à graine égale quand le tirage est inchangé,
  KaTeX strict, mots interdits, Poisson à sa place, barème = 4, réponses RECALCULÉES — Φ par intégration de Simpson et table
  comparée case par case à `lib/tablePhi.ts`, lecture inverse par balayage, loi binomiale exacte, loi de Poisson —, pièges
  refusés, « abc » → `parse_error`, exemples jamais justes et lisibles ; banque du quiz) ; `ch7-B-parcours.mjs` (Playwright,
  390 px clair et 1 280 px sombre, un `?code=` par variante) ; `ch7-B-documents.mjs` (documents réels) ; `ch7-B-panneau.ts` ⁄
  `.mjs` (branchements ⁄ panneau, build de test avec un chapitre FACTICE temporaire aux titres de points réels « Qu'est-ce
  que … ? », jamais commité).

## 5e (4h) ch. 1 — 5gen83 « Somme, produit et quotient : domaine et zéros » (copie de 56gen66, 19/12/2026)

Décision du professeur (« générateur + atelier ») pour le point 9 `operations-fonctions` de « Fonctions : rappels et compléments »,
redécoupé le même jour : COPIE ADAPTÉE de 56gen66 (5e (6h), « Limites et asymptotes », point 1 ; section « 5e (6h), « Limites et
asymptotes » — 56gen66–56gen70 » plus haut). Dossier `5e-4h/generateurs5e/operationsFonctions/` (même découpage que l'original :
`index.ts`, `ui/format.ts`, `ui/definition.ts`, `moteur/verification.ts`, `corrigeDetaille.ts`, `exportEvaluation.ts`), appli
`App5gen83.tsx` (socle `AppEcransTrigo`, en-tête « Chapitre 1 — Fonctions : rappels et compléments »). Outils PARTAGÉS importés de
la 5e (6h) sans copie (comme les copies 4h qui importent `scissionEcrans56`) : tirages et `aucun` ⁄ `nExistePas` de
`communRbarre56`, lectures `lecture56`, messages `MESSAGES_56`, fractions `fraction56`, adaptateur papier `adaptateurEcrans56`.
- **Gardé** (tout est au cours de 5e (4h) : intersection des domaines, g(x) ≠ 0 au point 9 ; racine et dénominateur au point 2 ;
  zéros au point 1 ; rien des limites ni de ℝ̄) : les trois variantes `domaines`, `expressions`, `graphes`, MÊMES tirages — un même
  `?code=` rouvre le même exercice dans les deux années (contrôlé sur 6 000 graines) —, mêmes écrans (ensemble construit, un champ
  par zéro avec « Aucun zéro », choix fermé pour les zéros de f + g, « N'existe pas ⁄ Existe » pour le quotient lu), mêmes
  vérifications, corrigé « comme au tableau », barème, profil (`forme` = variante + opération ⁄ combinaison, aucun cas
  particulier, aucun `calcul` : la TI-30XB MultiView ne donne ni un domaine ni des zéros — rien à revoir), niveaux, pas de
  regroupement (données ou figure propres à l'instance).
- **Adapté** : renvois `COURS` = `COURS_OPERATIONS_FONCTIONS` « (cours, point 9) » et `COURS_CE` = `COURS_DOMAINE_DEFINITION`
  « (cours, point 2) » (aide 1 du domaine des expressions, « Ce qu'on utilise » de l'étape b de leur corrigé) — jamais un numéro
  du chapitre de 5e (6h) ; notation du cours `\operatorname{dom}` (au lieu de `\text{dom}\,`) ; mots du cours : « intersection
  des domaines » (au lieu de « partie commune ») dans les aides, les messages, le corrigé et le barème ; titre « Somme, produit et
  quotient de deux fonctions — Évaluation » ; aide 1 de l'expression en trois fragments KaTeX en ligne (le bloc à `\qquad`
  sortait de l'écran à 390 px) ; placeholder de l'expression « ex : 3x^2 − √x » (la seconde écriture était tronquée à 390 px ;
  « sqrt(…) » est rappelé sous le champ). Ces deux derniers défauts restent dans 56gen66.
- **Registres** : `registry.ts` (`CH_5E_FONCTIONS_COMPOSEES`), `EVALUATION_ADAPTER_REGISTRY_5E` (`versionPapier`), union
  `IdGenerateurPilote`, `generateursPilote.ts` (section `operations-fonctions`, processus 2 APPLIQUER), commentaire de
  `regroupementsPapier.ts`, inventaire du guide (`contenuDetail.ts`, régénéré). Carte « S'entraîner » en fin de point 9.
- **Mesures** (outils du dossier de travail `revision-points/5e4h-finitions/`) : tests purs (2 000 tirages par variante, 482 096
  contrôles, 0 échec) — domaine recalculé au quart d'unité sur [−12 ; 14], zéros sûrs recalculés (somme : zéros communs ;
  produit : ceux de f et de g ; quotient : ceux de f qui ne sont pas des zéros de g), combinaisons recalculées depuis f, g, h, i
  (domaine et zéros au balayage), valeurs lues sur les courbes recalculées par interpolation propre ; réponses justes tapées comme
  un élève (ensemble « [2 ; 5[ ∪ ]5 ; 7] », zéros dans l'ordre inverse, expression brute « (x+1)+(-12/x) », fraction « 3/2 »,
  « n'existe pas ») justes, réponses fausses refusées, illisible → `parse_error` ; rejeu de graine identique ET identique à
  56gen66 ; KaTeX strict de toutes les consignes, aides, réponses et lignes du corrigé ; aucun « point 1 », aucun « $ »,
  « NaN », « ^ », « sqrt » ni majuscule d'insistance dans les textes ; une lettre de corrigé par écran ; barème = 4 ; niveau
  jamais provisoire. Documents réels (build de test : évaluation 2 séries interdite ⁄ autorisée + aménagée + corrigé + grille,
  feuille + aménagée, Word copie ⁄ corrigé ⁄ grille) : 24 documents, 0 débordement à 680 ⁄ 820 ⁄ 1 280 px, 0 `.katex-error`,
  0 « $ », mêmes variantes dans les deux séries, `?code=` distincts. `verif-enonce-complet/lancer.mjs` 41 ⁄ 41 (1 833 instances)
  et `verif-meme-exercice.mjs --ids 5gen83` (P→E, P→E→P, E→P→E, type choisi : tous ✓). iPhone 13 (390 px, clair ⁄ sombre) : un
  `?code=` par variante, aides ouvertes, scrollWidth 390, 0 erreur console.

- **gen41 : tri au hasard reproductible (20/12/2026)** — « direction inconnue » rangeait les sommets à projeter par
  `Array.prototype.sort` avec un comparateur qui TIRE AU HASARD (`Math.random() - 0.5`, l'apex S d'abord). Dans Chromium (pas
  dans Node), ce tri n'appelait pas toujours le comparateur le même nombre de fois : ≈ 1 % des graines (4 / 200) décalaient la
  suite des tirages, et un `?code=` imprimé rouvrait un autre exercice. Remplacé par `trierCommeV8` (`ombreSoleil/index.ts`) :
  copie exacte du TimSort de V8 pour un petit tableau (première série retournée si strictement décroissante, puis insertion
  binaire), dont le nombre d'appels ne dépend que des réponses du comparateur. Vérifié : 3 000 graines (variante forcée et tirage
  libre) identiques à avant dans Node (les codes déjà imprimés rejouent le même exercice) ; Chromium, même graine deux fois :
  0 / 2 000 écarts. C'était le seul tri au hasard de `src/` (`grep "\.sort(.*Math\.random"`) : n'en jamais réintroduire dans un
  générateur — mélanger par Fisher-Yates.

