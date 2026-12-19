/*
 * Page du 4e « Cercle trigonométrique et triangles quelconques » après le redécoupage (15/12/2026), build de PRODUCTION
 * (pré-rendu) servi en local. NON importé par l'application. Usage :
 *   PORT_VERIF=4196 node scripts/verif-revision-points/chapitre.mjs <dist> [dossier des captures] [dist d'avant]
 *   CHAPITRE_VERIF=complexes … : même contrôle pour le 6e (6h) « Nombres complexes » redécoupé en 15 points (15/12/2026).
 *   CHAPITRE_VERIF=probabilites … : même contrôle pour le 6e (6h) « Les probabilités » redécoupé en 12 points (15/12/2026).
 *   CHAPITRE_VERIF=integrales … : même contrôle pour le 6e (6h) « Intégrales et primitives » redécoupé en 17 points (16/12/2026).
 *   CHAPITRE_VERIF=lieux … : même contrôle pour le 6e (6h) « Lieux géométriques » redécoupé en 10 points (16/12/2026).
 *   CHAPITRE_VERIF=combinatoire … : même contrôle pour le 6e (6h) « Analyse combinatoire » redécoupé en 14 points (16/12/2026).
 *   CHAPITRE_VERIF=variables-aleatoires … : même contrôle pour le 6e (6h) « Variables aléatoires » redécoupé en 13 points (16/12/2026).
 *   CHAPITRE_VERIF=coniques … : même contrôle pour le 6e (6h) « Les coniques » redécoupé en 10 points (16/12/2026).
 *   CHAPITRE_VERIF=logarithmes … : même contrôle pour le 6e (6h) « Fonctions logarithmes » redécoupé en 16 points (16/12/2026).
 *   CHAPITRE_VERIF=reciproques … : même contrôle pour le 6e (6h) « Fonctions réciproques & cyclométriques » redécoupé en 11 points (17/12/2026).
 *   CHAPITRE_VERIF=exponentielles … : même contrôle pour le 6e (6h) « Fonctions exponentielles » redécoupé en 12 points (17/12/2026).
 *   CHAPITRE_VERIF=calcul-vectoriel … : même contrôle pour le 4e « Calcul vectoriel » enrichi sans redécoupage (17/12/2026).
 *   CHAPITRE_VERIF=geometrie-analytique … : même contrôle pour le 4e « Géométrie analytique plane » redécoupé en 15 points (17/12/2026).
 *   CHAPITRE_VERIF=equations-second-degre … : même contrôle pour le 4e « Équations et inéquations du second degré » redécoupé en
 *     13 points (17/12/2026).
 *   CHAPITRE_VERIF=geometrie-espace … : même contrôle pour le 4e « Géométrie dans l'espace » redécoupé en 14 points (17/12/2026) ;
 *     blocs repliés OUVERTS avant chaque capture (`ouvrir`), pour montrer les blocs nouveaux.
 *   CHAPITRE_VERIF=second-degre … : même contrôle pour le 4e « La fonction du second degré » redécoupé en 14 points (17/12/2026).
 *   CHAPITRE_VERIF=fonctions-reference … : même contrôle pour le 4e « Caractéristiques d'une fonction et fonctions de
 *     référence » redécoupé en 16 points, introduction comprise (17/12/2026) ; blocs repliés ouverts (`ouvrir`).
 *   CHAPITRE_VERIF=statistique … : même contrôle pour le 4e « Statistique descriptive à une variable » redécoupé en 15 points,
 *     introduction comprise (17/12/2026) ; blocs repliés ouverts (`ouvrir`).
 *   CHAPITRE_VERIF=limites … : même contrôle pour le 5e (4h) « Limites et asymptotes » redécoupé en 14 points (18/12/2026) ;
 *     blocs repliés ouverts (`ouvrir`).
 *   CHAPITRE_VERIF=derivees … : même contrôle pour le 5e (4h) « Dérivées et applications » redécoupé en 18 points (19/12/2026) ;
 *     blocs repliés ouverts (`ouvrir`).
 *   CHAPITRE_VERIF=composees … : même contrôle pour le 5e (4h) « Fonctions : rappels et compléments » redécoupé en 10 points,
 *     introduction comprise (19/12/2026) ; blocs repliés ouverts (`ouvrir`).
 *   CHAPITRE_VERIF=trigo … : même contrôle pour le 5e (4h) « Trigonométrie » redécoupé en 18 points (19/12/2026) ; blocs
 *     repliés ouverts (`ouvrir`).
 *   CHAPITRE_VERIF=suites … : même contrôle pour le 5e (4h) « Suites » redécoupé en 14 points (19/12/2026) ; blocs repliés
 *     ouverts (`ouvrir`).
 * Carte, les 11 points, Réviser, S'entraîner — 390 × 844 et 1 280 × 800, clair et sombre : aucun « $ » visible, aucune
 * formule KaTeX en erreur, aucun débordement horizontal, 0 erreur console. Captures (panneaux fermés) : carte après (et avant
 * si le build d'avant est donné), points 6 à 9 sur téléphone et ordinateur (complexes : points 1 à 10, et 2, 3, 9 sur téléphone).
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , DIST, CAPTURES = join(ICI, 'captures'), DIST_AVANT] = process.argv
if (!DIST) {
  console.error('Usage : node scripts/verif-revision-points/chapitre.mjs <dist> [captures] [dist d\'avant]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const PORT = Number(process.env.PORT_VERIF) || 4196
const CONFIGS = {
  '4e': { annee: '4e', ch: '/4e/cercle-trigonometrique-triangles', points: ['cercle', 'identite', 'remarquables', 'associes', 'equations', 'loi-sinus', 'loi-cosinus', 'quelle-formule', 'aire-triangle', 'triangulation', 'revision'], partie: /triangles quelconques/i, captures: [5, 6, 7, 8], telephone: [5, 6, 7, 8] },
  complexes: {
    annee: '6e-6h',
    ch: '/6e-6h/nombres-complexes',
    points: ['ensemble-c', 'plan-gauss', 'addition', 'multiplication', 'inverse-quotient', 'racines-carrees', 'equationscomplexes', 'module-argument', 'forme-exponentielle', 'proprietes-trigo', 'formulemoivre', 'racinesniemes', 'transformationsplan', 'trianglescomplexes', 'problemesavances'],
    partie: /forme trigonométrique et exponentielle/i,
    // Captures : les points nouveaux ou redécoupés (ordinateur), trois d'entre eux sur téléphone.
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    telephone: [1, 2, 8],
  },
  probabilites: {
    annee: '6e-6h',
    ch: '/6e-6h/probabilites',
    points: ['experience-aleatoire', 'operations-evenements', 'frequence-probabilite', 'proprietes', 'equiprobabilite', 'arbre-pondere', 'venn-tableau', 'denombrement', 'probabilite-conditionnelle', 'independance', 'probabilites-totales-bayes', 'probabilitesproblemes'],
    partie: /modéliser et compter/i,
    // Captures : les 11 points nés du redécoupage (ordinateur), trois d'entre eux sur téléphone (tableaux larges).
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    telephone: [0, 2, 6],
  },
  integrales: {
    annee: '6e-6h',
    ch: '/6e-6h/primitives-integrales',
    points: ['integrale-definie', 'approximation-numerique', 'proprietes-integrale', 'notion-primitive', 'theoreme-fondamental', 'primitives-usuelles', 'conditioninitiale', 'substitution', 'changement-variable', 'integration-parties', 'fonctions-trigonometriques', 'fractions-rationnelles', 'calcul-integrale-definie', 'aires', 'volumes', 'longueurarc', 'problemes'],
    partie: /méthodes d'intégration/i,
    // Captures : les 12 points nés du redécoupage (ordinateur), trois d'entre eux sur téléphone (formules longues).
    captures: [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12],
    telephone: [1, 8, 11],
  },
  lieux: {
    annee: '6e-6h',
    ch: '/6e-6h/lieux-geometriques',
    points: ['choisir-repere', 'caracteriser-droite', 'problemes-droite', 'triangle-coordonnees', 'equation-cercle', 'tangentes-cercle', 'methode-generale-demonstration', 'lieux-elimination', 'methode-generatrices', 'lieu-parametrique'],
    partie: /outils de la géométrie analytique/i,
    // Captures : les 6 points nés du redécoupage et les 4 points gardés qui reçoivent des blocs à la fin (ordinateur),
    // trois points nouveaux sur téléphone (formules, figures).
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    telephone: [0, 2, 5],
  },
  combinatoire: {
    annee: '6e-6h',
    ch: '/6e-6h/analyse-combinatoire',
    points: ['denombrer-groupements', 'arrangements-simples', 'arrangements-repetition', 'permutations-simples', 'permutations-repetition', 'combinaisons-simples', 'combinaisons-repetition', 'choisir-groupement', 'denombrements-combines', 'triangle-de-pascal', 'binome-newton', 'denombrementproblemes', 'probabilitehypergeometrique', 'binomialesequence'],
    partie: /dénombrer : les groupements/i,
    // Captures : les 11 points nés du redécoupage (ordinateur), trois d'entre eux sur téléphone (tableaux, figures).
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    telephone: [0, 7, 9],
  },
  'variables-aleatoires': {
    annee: '6e-6h',
    ch: '/6e-6h/variables-aleatoires',
    points: ['loi-et-repartition', 'esperance-ecart-type', 'uniforme-discrete', 'bernoulli-binomiale', 'variablecontinue', 'discreteoucontinue', 'loiuniformecontinue', 'courbe-de-gauss', 'calculer-avec-phi', 'tester-normalite', 'binomiale-vers-normale', 'epreuves-composees-bayes', 'loipoisson'],
    partie: /variables aléatoires discrètes/i,
    // Captures : les 9 points nés du redécoupage et les 2 points gardés qui gagnent des blocs (ordinateur), trois sur
    // téléphone (tableaux, figures).
    captures: [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12],
    telephone: [0, 3, 9],
  },
  coniques: {
    annee: '6e-6h',
    ch: '/6e-6h/coniques',
    points: ['caracteriser-parabole', 'caracteriser-ellipse', 'caracteriser-hyperbole', 'caracteristiques-communes', 'reduire-equation', 'airefocale', 'intersection', 'tangente-en-un-point', 'tangentes-pente-et-point', 'proprietes-optiques'],
    partie: /trois courbes, trois définitions/i,
    // Captures : les 8 points nés du redécoupage (ordinateur), trois d'entre eux sur téléphone (figures, formules longues).
    captures: [0, 1, 2, 3, 4, 7, 8, 9],
    telephone: [0, 3, 8],
  },
  logarithmes: {
    annee: '6e-6h',
    ch: '/6e-6h/fonctions-logarithmes',
    points: ['definir-logarithme', 'caracteristiques-graphiques', 'echelle-logarithmique', 'calculer-logarithmes', 'changement-de-base', 'logarithme-neperien', 'equations', 'inequations', 'deriver-logarithmes', 'croissances-comparees', 'exprimer-avec-exp', 'parametres', 'hyperboliques', 'graphique', 'etude', 'problemes'],
    partie: /définir et représenter/i,
    // Captures : les 9 points nés du redécoupage et les 3 points gardés qui gagnent des blocs (ordinateur), trois sur
    // téléphone (échelle et figure semi-logarithmique, formules longues).
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15],
    telephone: [2, 9, 10],
  },
  reciproques: {
    annee: '6e-6h',
    ch: '/6e-6h/fonctions-reciproques-cyclometriques',
    points: ['definir-reciproque', 'trouver-reciproque', 'restreindre-domaine', 'deriver-reciproque', 'definir-arcfonctions', 'proprietes-arcfonctions', 'composer-arcfonctions', 'equations', 'derivees', 'graphiques', 'etude'],
    partie: /fonctions réciproques/i,
    // Captures : les 7 points nés du redécoupage (ordinateur), trois d'entre eux sur téléphone (exemples nouveaux, figures).
    captures: [0, 1, 2, 3, 4, 5, 6],
    telephone: [1, 2, 4],
  },
  exponentielles: {
    annee: '6e-6h',
    ch: '/6e-6h/fonctions-exponentielles',
    points: ['lineaire-ou-exponentielle', 'definir-exponentielle', 'courbe-exponentielle', 'puissances-reelles', 'reconnaitre-exponentielle', 'deriver-exponentielle', 'graphique', 'calcul-limites', 'equations', 'inequations', 'etude', 'modeles-exponentiels'],
    partie: /définir et représenter/i,
    // Captures : les 8 points nés du redécoupage et les 3 points gardés qui gagnent des blocs (ordinateur), trois sur
    // téléphone (carbone 14, tableaux de variations, exemple de la base).
    captures: [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11],
    telephone: [0, 2, 4],
  },
  // 4e « Calcul vectoriel » enrichi SANS redécoupage (17/12/2026) : mêmes 18 points, blocs ajoutés à la fin de 6 points.
  'calcul-vectoriel': {
    annee: '4e',
    ch: '/4e/calcul-vectoriel',
    points: ['definition', 'oppose', 'multiplicationGeometrique', 'additionGeometrique', 'soustractionGeometrique', 'chasles', 'decompositionGeometrique', 'composantes', 'additionReperes', 'multiplicationReperes', 'norme', 'relation', 'colinearite', 'orthogonalite', 'directeur', 'comparaison', 'applications', 'revision'],
    partie: /sans repère/i,
    // Captures : les 6 points qui gagnent des blocs (ordinateur), trois sur téléphone (figures, exemple de l'hélicoptère).
    captures: [0, 5, 7, 12, 13, 16],
    telephone: [0, 5, 16],
  },
  'geometrie-analytique': {
    annee: '4e',
    ch: '/4e/geometrie-analytique-plane',
    points: ['vectorielle-parametriques', 'equation-cartesienne', 'caracteristiques', 'ecrire-equation', 'lire-tracer', 'paralleles', 'perpendiculaires', 'intersection', 'distance', 'notion-lieu', 'cercle', 'foyer-directrice', 'equation-parabole', 'lieux', 'revision'],
    partie: /deux droites : position et distance/i,
    // Captures : les 7 points nés du redécoupage et le point gardé qui gagne des blocs (ordinateur), trois sur téléphone
    // (paramétriques, méthode « écrire directement », exemple de la parabole à directrice verticale).
    captures: [0, 1, 2, 3, 5, 6, 11, 12],
    telephone: [0, 3, 12],
  },
  'equations-second-degre': {
    annee: '4e',
    ch: '/4e/equations-inequations-second-degre',
    points: ['sans-discriminant', 'formule-discriminant', 'somme-produit', 'factoriser-ecrire', 'parametre-bicarree', 'etudier-signe', 'inequation-second-degre', 'signe-produit', 'simplifier', 'inconnue-denominateur', 'inequations-rationnelles', 'contexte', 'revision'],
    partie: /étudier un signe/i,
    // Captures : les 7 points nés du redécoupage et les 4 points gardés qui gagnent des exemples (ordinateur), trois sur
    // téléphone (raccourcis, discriminant et lecture graphique, inéquation en 4 temps).
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11],
    telephone: [0, 1, 6],
  },
  'geometrie-espace': {
    annee: '4e',
    ch: '/4e/geometrie-dans-espace',
    points: ['cavaliere', 'determiner-plan', 'deux-droites', 'position', 'deux-plans', 'trois-plans', 'parallelisme', 'point-de-percee', 'intersection-plans', 'section', 'fenetre-durer', 'point-de-fuite', 'ombre', 'revision'],
    partie: /constructions sur un solide/i,
    // Captures : les 2 points nés du redécoupage et les 8 points gardés qui gagnent des blocs (ordinateur), trois sur
    // téléphone (point de percée, intersection, point de fuite), blocs repliés ouverts.
    captures: [0, 1, 2, 4, 6, 7, 8, 9, 10, 11],
    telephone: [7, 8, 11],
    ouvrir: true,
  },
  'second-degre': {
    annee: '4e',
    ch: '/4e/fonction-second-degre',
    points: ['allure-parabole', 'lire-coefficients', 'tableau-valeurs', 'sommet-axe', 'domaine-image', 'zeros', 'signes-variations', 'translations', 'etirement-symetrie', 'forme-canonique', 'trois-ecritures', 'modeliser', 'optimum', 'revision'],
    partie: /reconnaître et lire une parabole/i,
    // Captures : les 13 points nés du redécoupage (ordinateur), trois sur téléphone (choc frontal, exemple des zéros,
    // tableau récapitulatif des transformations).
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    telephone: [0, 5, 8],
  },
  'fonctions-reference': {
    annee: '4e',
    ch: '/4e/caracteristiques-fonctions-reference',
    points: ['definition-fonction', 'domaine', 'image-zeros', 'parite', 'variations', 'resoudre-graphiquement', 'six-fonctions', 'carre-cube', 'racines', 'inverse', 'valeur-absolue', 'algebrique', 'transformations', 'forme-canonique', 'domaine-image-transformee', 'revision'],
    partie: /les six fonctions de référence/i,
    // Captures : les 14 points nés du redécoupage (ordinateur), trois sur téléphone (domaine, racines, valeur absolue),
    // blocs repliés ouverts.
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14],
    telephone: [1, 8, 10],
    ouvrir: true,
  },
  statistique: {
    annee: '4e',
    ch: '/4e/statistique-descriptive',
    points: ['vocabulaire', 'frequences', 'histogramme', 'moyenne', 'mediane-quartiles', 'polygone-cumule', 'mode', 'valeur-centrale', 'boite', 'etendue', 'variance-ecart-type', 'transformer-donnees', 'tchebychev', 'comparaison', 'revision'],
    partie: /mesurer la dispersion/i,
    // Captures : les points nouveaux et ceux qui reçoivent des blocs (ordinateur), trois sur téléphone (vocabulaire, polygone,
    // valeur centrale : tableaux et exemples longs), blocs repliés ouverts.
    captures: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    telephone: [0, 5, 7],
    ouvrir: true,
  },
  limites: {
    annee: '5e-4h',
    ch: '/5e-4h/limites-asymptotes',
    points: ['bornes-domaine', 'limite-en-un-reel', 'gauche-droite', 'limites-en-infini', 'operations-limites', 'limites-polynome', 'rationnelle-en-un-reel', 'rationnelle-en-infini', 'expression-conjuguee', 'definir-asymptote', 'calcul-asymptote-oblique', 'lecture-graphique', 'limites-contexte', 'etude-complete'],
    partie: /qu.est-ce qu.une limite/i,
    // Captures : les 11 points nés du redécoupage et l'étude complète (textes corrigés) sur ordinateur ; trois sur téléphone
    // (parking en escalier, limite en l'infini, asymptotes d'une rationnelle), blocs repliés ouverts.
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13],
    telephone: [2, 3, 9],
    ouvrir: true,
  },
  derivees: {
    annee: '5e-4h',
    ch: '/5e-4h/derivees-applications',
    points: ['taux-moyen', 'derivee-en-un-point', 'tangente-equation', 'approximation-affine', 'derivabilite', 'interpreter-derivee', 'derivees-de-reference', 'somme-produit-quotient', 'regle-chaine', 'sens-variation', 'concavite', 'etude-locale', 'lecture-graphique-derivees', 'etudier-fonction', 'optimisation-geometrique', 'contexte-economique', 'extrema-bornes', 'vitesse-position'],
    partie: /le nombre dérivé et la tangente/i,
    // Captures : les 11 points nés du redécoupage et les points gardés qui gagnent un bloc ou une retouche (étude locale,
    // lecture graphique, étude complète, optimisation) sur ordinateur ; trois sur téléphone (taux de variation, règle de
    // la chaîne, concavité), blocs repliés ouverts.
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    telephone: [0, 8, 10],
    ouvrir: true,
  },
  composees: {
    annee: '5e-4h',
    ch: '/5e-4h/fonctions-composees',
    points: ['vocabulaire-fonction', 'domaine', 'composer-deux-fonctions', 'ordre-composition', 'decomposer-fonction', 'domaine-composee', 'graphique', 'isoler-reinjecter', 'operations-fonctions', 'cout-recette-profit'],
    partie: /décrire une fonction et son domaine/i,
    // Captures : tous les points (8 nés du redécoupage, 2 gardés qui gagnent un bloc) sur ordinateur ; trois sur téléphone
    // (vocabulaire, somme de fonctions, entreprise : figures et exemples longs), blocs repliés ouverts.
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    telephone: [0, 8, 9],
    ouvrir: true,
  },
  trigo: {
    annee: '5e-4h',
    ch: '/5e-4h/trigonometrie',
    points: ['encadrer-nombre-pi', 'radian', 'arc-secteur', 'polygones', 'geometrie-cercle', 'cercle-trigonometrique', 'valeurs-exactes', 'fonction-sinus', 'fonction-cosinus', 'fonction-tangente', 'parametres-sinusoide', 'lecture-graphique', 'extremums', 'equations-de-base', 'equation-argument', 'equations-a-transformer', 'modeliser-sinusoide', 'inequations-sinusoidales'],
    partie: /le cercle trigonométrique/i,
    // Captures : les 14 points nés du redécoupage et le point gardé qui gagne un exemple (géométrie du cercle) sur
    // ordinateur ; trois sur téléphone (le radian, la fonction cosinus, modéliser), blocs repliés ouverts.
    captures: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17],
    telephone: [1, 8, 16],
    ouvrir: true,
  },
  suites: {
    annee: '5e-4h',
    ch: '/5e-4h/suites',
    points: ['suite-numerique', 'arithmetique-formule', 'somme-arithmetique', 'inconnue-arithmetique', 'geometrique-formule', 'pourcentages-raison', 'somme-geometrique', 'inconnue-geometrique', 'limite-convergence', 'somme-infinie-geometrique', 'comparer-degres', 'problemes-classiques', 'comparaison-suites', 'recurrente-affine'],
    partie: /suites numériques et suites arithmétiques/i,
    // Captures : les 11 points nés du redécoupage et les 2 points gardés qui gagnent un « Le sais-tu ? » sur ordinateur ; trois
    // sur téléphone (suite numérique, suite géométrique : figure nouvelle, pourcentages), blocs repliés ouverts.
    captures: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    telephone: [0, 4, 5],
    ouvrir: true,
  },
}
const CONFIG = CONFIGS[process.env.CHAPITRE_VERIF || '4e']
const CH = CONFIG.ch
const POINTS = CONFIG.points

let ok = 0
const echecs = []
const verifier = (cond, quoi) => {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

async function controles(page, quoi) {
  const r = await page.evaluate(() => {
    const zone = document.querySelector('.chapter-layout') ?? document.body
    const texte = zone.innerText
    return {
      dollars: (texte.match(/\$/g) ?? []).length,
      etoiles: (texte.match(/\*\*/g) ?? []).length,
      katex: [...document.querySelectorAll('.katex-error')].filter((e) => e.getClientRects().length > 0).length,
      deborde: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  verifier(r.dollars === 0 && r.etoiles === 0, `${quoi} : aucun « $ » ni « ** » visible (${r.dollars}, ${r.etoiles})`)
  verifier(r.katex === 0, `${quoi} : 0 formule en erreur (${r.katex})`)
  verifier(r.deborde <= 0, `${quoi} : aucun débordement (${r.deborde} px)`)
}

const browser = await navigateur()
// Capture pleine page découpée en tranches : chaque image fait moins de 8 000 pixels de haut (densité 2 comprise).
async function capturer(page, base) {
  const { h, w, dpr } = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.clientWidth, dpr: window.devicePixelRatio || 1 }))
  const tranche = Math.floor(7900 / dpr)
  if (h <= tranche) return page.screenshot({ path: `${base}.png`, fullPage: true })
  for (let y = 0, k = 1; y < h; y += tranche, k++) await page.screenshot({ path: `${base}-${k}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(tranche, h - y) } })
}
async function contexte(mobile, sombre) {
  const ctx = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE' })
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1'); localStorage.setItem('accueil:annee', '${CONFIG.annee}') } catch {}`)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('console', (m) => m.type() === 'error' && !/favicon|i\.ytimg|youtube|Failed to load resource/.test(m.text()) && erreurs.push(m.text()))
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

const srv = await demarrerServeur(DIST, PORT)
try {
  for (const [mobile, sombre] of [[true, false], [false, false], [true, true], [false, true]]) {
    const nom = `${mobile ? '390' : '1280'} ${sombre ? 'sombre' : 'clair'}`
    console.log(nom)
    const { ctx, page, erreurs } = await contexte(mobile, sombre)
    await page.goto(`http://localhost:${PORT}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await page.$$eval('.liste-carte a.etape-lien', (l) => l.map((a) => a.getAttribute('href')))
    verifier(JSON.stringify(liens) === JSON.stringify(POINTS.map((p) => `#${p}`)), `${nom} : carte des ${POINTS.length} points dans l'ordre`)
    const parties = await page.$$eval('.liste-carte .liste-partie', (l) => l.map((p) => p.textContent))
    verifier(parties.some((p) => CONFIG.partie.test(p ?? '')), `${nom} : partie ${CONFIG.partie} (${parties.join(' | ')})`)
    await controles(page, `${nom} carte`)
    if (!sombre) await capturer(page, join(CAPTURES, `carte-apres-${mobile ? 'telephone' : 'ordinateur'}`))
    for (const [i, p] of POINTS.entries()) {
      await page.goto(`http://localhost:${PORT}${CH}#${p}`)
      await page.waitForFunction((id) => !!document.querySelector(`#${id} h2`) && document.querySelector(`#${id} h2`).getClientRects().length > 0, p, { timeout: 10000 }).catch(() => {})
      const visible = await page.locator(`#${p} h2`).first().isVisible().catch(() => false)
      verifier(visible, `${nom} : point ${i + 1} (${p}) affiché`)
      await page.waitForTimeout(250)
      await controles(page, `${nom} point ${i + 1}`)
      if (!sombre && (mobile ? CONFIG.telephone : CONFIG.captures).includes(i)) {
        if (CONFIG.ouvrir) {
          // Blocs repliés (exemples, démonstrations) ouverts pour la capture, puis mêmes contrôles une fois ouverts.
          await page.evaluate((id) => {
            const zone = document.getElementById(id)?.closest('.chapter-layout') ?? document
            for (const d of zone.querySelectorAll('details:not([open])')) d.open = true
            for (const b of zone.querySelectorAll('.tiroir-bouton[aria-expanded="false"]')) b.click()
          }, p)
          await page.waitForTimeout(400)
          // Pas à pas des exemples : « Tout montrer » dans chaque tiroir ouvert.
          await page.evaluate(() => {
            for (const b of document.querySelectorAll('button')) if (/^\s*Tout montrer\s*$/.test(b.textContent ?? '')) b.click()
          })
          await page.waitForTimeout(500)
          await controles(page, `${nom} point ${i + 1} ouvert`)
        }
        await capturer(page, join(CAPTURES, `point-${i + 1}-${p}-${mobile ? 'telephone' : 'ordinateur'}`))
      }
    }
    for (const vue of ['reviser', 'entrainer']) {
      await page.goto(`http://localhost:${PORT}${CH}#${vue}`)
      await page.waitForTimeout(800)
      verifier((await page.evaluate(() => document.querySelector('.chapter-layout')?.getAttribute('data-vue'))) === vue, `${nom} : vue ${vue}`)
      await controles(page, `${nom} ${vue}`)
    }
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
} finally {
  srv.close()
}

if (DIST_AVANT) {
  const avant = await demarrerServeur(DIST_AVANT, PORT + 1)
  try {
    for (const mobile of [true, false]) {
      const { ctx, page } = await contexte(mobile, false)
      await page.goto(`http://localhost:${PORT + 1}${CH}`)
      await page.waitForSelector('.liste-carte a.etape-lien')
      await capturer(page, join(CAPTURES, `carte-avant-${mobile ? 'telephone' : 'ordinateur'}`))
      await ctx.close()
    }
  } finally {
    avant.close()
  }
}
await browser.close()
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
process.exit(echecs.length ? 1 : 0)
