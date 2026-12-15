import type { FragmentConsigne } from '../entrainement/export/genererFeuilleExercices'

/**
 * Banques vrai/faux LOCALES (générateurs `quiz*` déjà portés dans `src/entrainement/`), par
 * chapitre — permet de générer les questions vrai/faux d'une évaluation/feuille d'exercices sans
 * passer par plateforme-maths (qui exécuterait ses propres banques, potentiellement différentes).
 *
 * Toutes les banques ont la même forme (`Record<thème, { enonce, reponse, justification }[]>`) ;
 * seules les banques de 6e (logarithmes, exponentielles, …) écrivent `enonce`/`justification` en
 * fragments texte/LaTeX, les autres en chaîne `RichText` (`$…$`) — normalisées ici en fragments.
 *
 * Import dynamique par chapitre : une banque pèse plusieurs centaines d'affirmations, inutile de
 * les embarquer toutes dans le bundle du panneau.
 *
 * Chapitre absent de cette table ou thème absent de la banque chargée : l'appelant retombe sur
 * plateforme-maths (`peutGenererLocalement`).
 */

export interface AffirmationVraiFaux {
  enonce: FragmentConsigne[]
  reponse: boolean
  justification: FragmentConsigne[]
}

type QuestionBrute = { enonce: string | FragmentConsigne[]; reponse: boolean; justification: string | FragmentConsigne[] }
type BanqueBrute = Record<string, QuestionBrute[]>

const CHARGEURS: Record<string, () => Promise<BanqueBrute>> = {
  // 4e
  'fonction-second-degre': () => import('../entrainement/4e/generateurs/quizFonctionSecondDegre/banque').then((m) => m.BANQUE_QUIZ_FONCTION_SECOND_DEGRE),
  'equations-inequations-second-degre': () => import('../entrainement/4e/generateurs/quizEquationsSecondDegre/banque').then((m) => m.BANQUE_QUIZ_EQUATIONS_SECOND_DEGRE),
  'caracteristiques-fonctions-reference': () => import('../entrainement/4e/generateurs/quizFonctionsReference/banque').then((m) => m.BANQUE_QUIZ_FONCTIONS_REFERENCE),
  'statistique-descriptive': () => import('../entrainement/4e/generateurs/quizStatistiqueDescriptive/banque').then((m) => m.BANQUE_QUIZ_STATISTIQUE_DESCRIPTIVE),
  'cercle-trigonometrique-triangles': () => import('../entrainement/4e/generateurs/quizCercleTriangles/banque').then((m) => m.BANQUE_QUIZ_CERCLE_TRIANGLES),
  'calcul-vectoriel': () => import('../entrainement/4e/generateurs/quizCalculVectoriel/banque').then((m) => m.BANQUE_QUIZ_CALCUL_VECTORIEL),
  'geometrie-analytique-plane': () => import('../entrainement/4e/generateurs/quizGeometrieAnalytique/banque').then((m) => m.BANQUE_QUIZ_GEOMETRIE_ANALYTIQUE),
  'geometrie-dans-espace': () => import('../entrainement/4e/generateurs/quizGeometrieEspace/banque').then((m) => m.BANQUE_QUIZ_GEOMETRIE_ESPACE),
  // 5e (4h)
  'fonctions-composees': () => import('../entrainement/5e-4h/generateurs5e/quizFonctions5e/banque').then((m) => m.BANQUE_QUIZ_FONCTIONS_5E),
  trigonometrie: () => import('../entrainement/5e-4h/generateurs5e/quizTrigonometrie5e/banque').then((m) => m.BANQUE_QUIZ_TRIGONOMETRIE_5E),
  suites: () => import('../entrainement/5e-4h/generateurs5e/quizSuites5e/banque').then((m) => m.BANQUE_QUIZ_SUITES_5E),
  'limites-asymptotes': () => import('../entrainement/5e-4h/generateurs5e/quizLimites5e/banque').then((m) => m.BANQUE_QUIZ_LIMITES_5E),
  'derivees-applications': () => import('../entrainement/5e-4h/generateurs5e/quizDerivees5e/banque').then((m) => m.BANQUE_QUIZ_DERIVEES_5E),
  'statistique-deux-variables': () => import('../entrainement/5e-4h/generateurs5e/quizStatDeuxVariables5e/banque').then((m) => m.BANQUE_QUIZ_STAT_DEUX_VARIABLES_5E),
  // 5e (6h) — quiz 56gen13 (réels, suites, algèbre financière)
  'nombres-reels-suites': () => import('../entrainement/5e-6h/generateurs56/quizNombresReelsSuites/banqueChapitre').then((m) => m.BANQUE_QUIZ_NOMBRES_REELS_SUITES),
  'fonctions-trigonometriques': () => import('../entrainement/5e-6h/generateurs56/quizFonctionsTrigonometriques/banque').then((m) => m.BANQUE_QUIZ_FONCTIONS_TRIGONOMETRIQUES),
  'limites-et-asymptotes': () => import('../entrainement/5e-6h/generateurs56/quizLimitesAsymptotes/banque').then((m) => m.BANQUE_QUIZ_LIMITES_ET_ASYMPTOTES),
  continuite: () => import('../entrainement/5e-6h/generateurs56/quizContinuite/banque').then((m) => m.BANQUE_QUIZ_CONTINUITE),
  'orthogonalite-espace': () => import('../entrainement/5e-6h/generateurs56/quizOrthogonalite/banque').then((m) => m.BANQUE_QUIZ_ORTHOGONALITE),
  // 56gen152 (chantier GÉNÉRATEURS B, 13/12/2026)
  'geometrie-vectorielle': () => import('../entrainement/5e-6h/generateurs56/quizProduitScalaire/banque').then((m) => m.BANQUE_QUIZ_PRODUIT_SCALAIRE),
  // --- 56gen176 (chantier GÉNÉRATEURS B, 14/12/2026) ---
  'geometrie-analytique-espace': () => import('../entrainement/5e-6h/generateurs56/quizAnalytiqueEspace/banque').then((m) => m.BANQUE_QUIZ_ANALYTIQUE_ESPACE),
  // --- fin 56gen165–176 ---
  'derivees-et-applications': () => import('../entrainement/5e-6h/generateurs56/quizDeriveesApplications/banque').then((m) => m.BANQUE_QUIZ_DERIVEES_ET_APPLICATIONS),
  'statistique-a-deux-variables': () => import('../entrainement/5e-6h/generateurs56/quizStatDeuxVariables/banque').then((m) => m.BANQUE_QUIZ_STATISTIQUE_A_DEUX_VARIABLES),
  // 6e (6h)
  'fonctions-reciproques-cyclometriques': () => import('../entrainement/6e-6h/generateurs6e/quizFonctionsReciproquesCyclometriques/banque').then((m) => m.BANQUE_QUIZ_FONCTIONS_RECIPROQUES_CYCLOMETRIQUES),
  'fonctions-exponentielles': () => import('../entrainement/6e-6h/generateurs6e/quizFonctionsExponentielles/banque').then((m) => m.BANQUE_QUIZ_FONCTIONS_EXPONENTIELLES),
  'fonctions-logarithmes': () => import('../entrainement/6e-6h/generateurs6e/quizFonctionsLogarithmes/banque').then((m) => m.BANQUE_QUIZ_FONCTIONS_LOGARITHMES),
  'primitives-integrales': () => import('../entrainement/6e-6h/generateurs6e/quizIntegralesPrimitives/banque').then((m) => m.BANQUE_QUIZ_INTEGRALES_PRIMITIVES),
  'nombres-complexes': () => import('../entrainement/6e-6h/generateurs6e/quizNombresComplexes/banque').then((m) => m.BANQUE_QUIZ_NOMBRES_COMPLEXES),
  probabilites: () => import('../entrainement/6e-6h/generateurs6e/quizProbabilites/banque').then((m) => m.BANQUE_QUIZ_PROBABILITES),
  'analyse-combinatoire': () => import('../entrainement/6e-6h/generateurs6e/quizCombinatoire/banque').then((m) => m.BANQUE_QUIZ_COMBINATOIRE),
  'variables-aleatoires': () => import('../entrainement/6e-6h/generateurs6e/quizVariablesAleatoires/banque').then((m) => m.BANQUE_QUIZ_VARIABLES_ALEATOIRES),
  'lieux-geometriques': () => import('../entrainement/6e-6h/generateurs6e/quizLieuxGeometriques/banque').then((m) => m.BANQUE_QUIZ_LIEUX_GEOMETRIQUES),
  coniques: () => import('../entrainement/6e-6h/generateurs6e/quizConiques/banque').then((m) => m.BANQUE_QUIZ_CONIQUES),
  // --- 64gen15 (chantier GÉNÉRATEURS B, 14/12/2026) : 6e (4h), banque triée des quiz 6gen65 + 6gen66 ---
  'fonctions-exponentielles-logarithmes': () => import('../entrainement/6e-4h/generateurs64/quizExpLog/generateurs6e/quizFonctionsExponentielles/banqueChapitre').then((m) => m.BANQUE_QUIZ_EXP_LOG_64),
  // --- fin 64gen15 ---
  // --- 64gen27 (chantier GÉNÉRATEURS B, 14/12/2026) : 6e (4h), banque triée du quiz 6gen67 ---
  'integrales-primitives': () => import('../entrainement/6e-4h/generateurs64/quizIntegrales/generateurs6e/quizIntegralesPrimitives/banqueChapitre').then((m) => m.BANQUE_QUIZ_INTEGRALES_64),
  // --- fin 64gen27 ---
  // --- 64gen42 (chantier GÉNÉRATEURS B, 14/12/2026) : 6e (4h), banque propre du quiz « Calcul vectoriel dans l'espace » ---
  'calcul-vectoriel-espace': () => import('../entrainement/6e-4h/generateurs64/quizVecteursEspace64/banque').then((m) => m.BANQUE_QUIZ_VECTEURS_ESPACE_64),
  // --- fin 64gen42 ---
  // --- 64gen56 (chantier GÉNÉRATEURS B, 14/12/2026) : 6e (4h), banque propre du quiz « Géométrie analytique de l'espace » ---
  'analytique-espace': () => import('../entrainement/6e-4h/generateurs64/quizAnalytiqueEspace64/banque').then((m) => m.BANQUE_QUIZ_ANALYTIQUE_ESPACE_64),
  // --- fin 64gen56 ---
  // --- 64gen67 (chantier GÉNÉRATEURS B, 14/12/2026) : 6e (4h), banque triée ⁄ réécrite du quiz « Probabilité » ---
  probabilite: () => import('../entrainement/6e-4h/generateurs64/quizProbabilite64/generateurs6e/quizProbabilites/banque').then((m) => m.BANQUE_QUIZ_PROBABILITE_64),
  // --- fin 64gen67 ---
  // --- 64gen80 (chantier GÉNÉRATEURS B, 14/12/2026) : 6e (4h), banque triée du quiz 6gen70 (slug `combinatoire`) ---
  combinatoire: () => import('../entrainement/6e-4h/generateurs64/quizCombinatoire64/generateurs6e/quizCombinatoire/banque').then((m) => m.BANQUE_QUIZ_COMBINATOIRE_64),
  // --- fin 64gen80 ---
  // --- 64gen97 (chantier GÉNÉRATEURS B, 15/12/2026) : 6e (4h), banque triée du quiz 6gen71 (slug `lois-probabilite`) ---
  'lois-probabilite': () => import('../entrainement/6e-4h/generateurs64/quizLois64/generateurs6e/quizVariablesAleatoires/banque').then((m) => m.BANQUE_QUIZ_LOIS_64),
  // --- fin 64gen97 ---
}

/** Même découpage que `parseRichText` (evaluationPayload.ts) : `$…$` → latex, `**gras**` aplati. */
function versFragments(valeur: string | FragmentConsigne[]): FragmentConsigne[] {
  if (Array.isArray(valeur)) return valeur
  const morceaux = valeur.replace(/\*\*(.*?)\*\*/g, '$1').split(/\$([^$]+)\$/g)
  const fragments: FragmentConsigne[] = []
  morceaux.forEach((v, i) => {
    if (v !== '') fragments.push(i % 2 === 1 ? { type: 'latex', valeur: v } : { type: 'texte', valeur: v })
  })
  return fragments
}

const cache = new Map<string, Promise<BanqueBrute | null>>()

function charger(chapitreSlug: string): Promise<BanqueBrute | null> {
  const chargeur = CHARGEURS[chapitreSlug]
  if (!chargeur) return Promise.resolve(null)
  let p = cache.get(chapitreSlug)
  if (!p) {
    p = chargeur().catch(() => null)
    cache.set(chapitreSlug, p)
  }
  return p
}

export function chapitreAUneBanqueVraiFauxLocale(chapitreSlug: string): boolean {
  return chapitreSlug in CHARGEURS
}

/** Affirmations d'un thème, normalisées — `null` si le chapitre ou le thème n'existe pas localement. */
export async function chargerThemeVraiFaux(chapitreSlug: string, theme: string): Promise<AffirmationVraiFaux[] | null> {
  const banque = await charger(chapitreSlug)
  const questions = banque?.[theme]
  if (!questions || questions.length === 0) return null
  return questions.map((q) => ({ enonce: versFragments(q.enonce), reponse: q.reponse, justification: versFragments(q.justification) }))
}
