import type { ChapterContent } from './types'
import { ouvrirRenvois } from '../lib/renvoisPoints'
import { fonctionsComposees } from './chapters/5e-4h/fonctions-composees'
import { trigonometrie } from './chapters/5e-4h/trigonometrie'
import { suites } from './chapters/5e-4h/suites'
import { limitesAsymptotes } from './chapters/5e-4h/limites-asymptotes'
import { deriveesApplications } from './chapters/5e-4h/derivees-applications'
import { statistiqueDeuxVariables } from './chapters/5e-4h/statistique-deux-variables'
import { fonctionSecondDegre } from './chapters/4e/fonction-second-degre'
import { equationsInequationsSecondDegre } from './chapters/4e/equations-inequations-second-degre'
import { caracteristiquesFonctionsReference } from './chapters/4e/caracteristiques-fonctions-reference'
import { statistiqueDescriptive } from './chapters/4e/statistique-descriptive'
import { cercleTrigonometriqueTriangles } from './chapters/4e/cercle-trigonometrique-triangles'
import { calculVectoriel } from './chapters/4e/calcul-vectoriel'
import { geometrieAnalytiquePlane } from './chapters/4e/geometrie-analytique-plane'
import { geometrieDansEspace } from './chapters/4e/geometrie-dans-espace'
import { fonctionsReciproquesCyclometriques } from './chapters/6e-6h/fonctions-reciproques-cyclometriques'
import { fonctionsExponentielles } from './chapters/6e-6h/fonctions-exponentielles'
import { fonctionsLogarithmes } from './chapters/6e-6h/fonctions-logarithmes'
import { primitivesIntegrales } from './chapters/6e-6h/primitives-integrales'
import { nombresComplexes } from './chapters/6e-6h/nombres-complexes'
import { probabilites } from './chapters/6e-6h/probabilites'
import { analyseCombinatoire } from './chapters/6e-6h/analyse-combinatoire'
import { variablesAleatoires } from './chapters/6e-6h/variables-aleatoires'
import { lieuxGeometriques } from './chapters/6e-6h/lieux-geometriques'
import { coniques } from './chapters/6e-6h/coniques'
import { nombresReelsSuites } from './chapters/5e-6h/nombres-reels-suites'
import { fonctionsTrigonometriques } from './chapters/5e-6h/fonctions-trigonometriques'
import { limitesEtAsymptotes } from './chapters/5e-6h/limites-et-asymptotes'
import { continuite } from './chapters/5e-6h/continuite'
import { deriveesEtApplications } from './chapters/5e-6h/derivees-et-applications'
import { statistiqueADeuxVariables } from './chapters/5e-6h/statistique-a-deux-variables'
import { equationsInequationsTrigonometriques } from './chapters/5e-6h/equations-inequations-trigonometriques'
import { orthogonaliteEspace } from './chapters/5e-6h/orthogonalite-espace'
import { geometrieVectorielle } from './chapters/5e-6h/geometrie-vectorielle'
import { geometrieAnalytiqueEspace } from './chapters/5e-6h/geometrie-analytique-espace'
import { fonctionsExponentiellesLogarithmes } from './chapters/6e-4h/fonctions-exponentielles-logarithmes'
import { integralesPrimitives } from './chapters/6e-4h/integrales-primitives'
import { calculVectorielEspace } from './chapters/6e-4h/calcul-vectoriel-espace'
import { analytiqueEspace } from './chapters/6e-4h/analytique-espace'
import { probabilite } from './chapters/6e-4h/probabilite'
import { combinatoire } from './chapters/6e-4h/combinatoire'
import { loisProbabilite } from './chapters/6e-4h/lois-probabilite'

export interface LevelEntry {
  slug: string
  label: string
  chapters: ChapterContent[]
}

const NIVEAUX_BRUTS: LevelEntry[] = [
  { slug: '4e', label: '4e', chapters: [fonctionSecondDegre, equationsInequationsSecondDegre, caracteristiquesFonctionsReference, statistiqueDescriptive, cercleTrigonometriqueTriangles, calculVectoriel, geometrieAnalytiquePlane, geometrieDansEspace] },
  { slug: '5e-4h', label: '5e (4h)', chapters: [fonctionsComposees, trigonometrie, suites, limitesAsymptotes, deriveesApplications, statistiqueDeuxVariables] },
  { slug: '5e-6h', label: '5e (6h)', chapters: [nombresReelsSuites, fonctionsTrigonometriques, equationsInequationsTrigonometriques, limitesEtAsymptotes, continuite, deriveesEtApplications, orthogonaliteEspace, geometrieVectorielle, geometrieAnalytiqueEspace, statistiqueADeuxVariables] },
  { slug: '6e-4h', label: '6e (4h)', chapters: [fonctionsExponentiellesLogarithmes, integralesPrimitives, probabilite, combinatoire, loisProbabilite, calculVectorielEspace, analytiqueEspace] },
  { slug: '6e-6h', label: '6e (6h)', chapters: [fonctionsReciproquesCyclometriques, fonctionsExponentielles, fonctionsLogarithmes, primitivesIntegrales, nombresComplexes, probabilites, analyseCombinatoire, variablesAleatoires, lieuxGeometriques, coniques] },
]

/**
 * Chapitres tels qu'ÉCRITS (renvois calculés `[[#section]]` encore présents) : contrôles du build seulement
 * (`scripts/verifier-liens-chapitres.mjs`). Tout le reste du site lit `LEVELS`.
 */
export const LEVELS_BRUTS: readonly LevelEntry[] = NIVEAUX_BRUTS

/**
 * Registre de navigation : un niveau (4e / 5e-4h / 5e-6h / 6e-4h / 6e-6h) et la liste de ses chapitres.
 * Ajouter un chapitre = ajouter son fichier de données ici, jamais une nouvelle route codée à la main.
 * Chaque chapitre est OUVERT une fois avec les numéros du site (`lib/renvoisPoints.ts::ouvrirRenvois`) : « point
 * [[#resoudre]] » y devient « point 3 », exactement le texte d'avant ; la numérotation du professeur (« Mon ordre des
 * points ») est appliquée à l'affichage par `ordrePoints.ts::chapitreDuSite`.
 */
export const LEVELS: LevelEntry[] = NIVEAUX_BRUTS.map((l) => ({ ...l, chapters: l.chapters.map(ouvrirRenvois) }))

export function findChapter(levelSlug: string, chapterSlug: string): ChapterContent | undefined {
  return LEVELS.find((l) => l.slug === levelSlug)?.chapters.find((c) => c.slug === chapterSlug)
}

/** Retrouve la section du chapitre qui contient la carte "S'entraîner" pointant vers ce
 * générateur — utilisé par `EntrainementPage` pour proposer un retour direct à cette section
 * plutôt qu'au sommet du chapitre. `undefined` si le générateur n'est référencé que depuis
 * l'intro (pas de section à rouvrir) ou pas référencé du tout. */
export function trouverSectionGenerateur(chapter: ChapterContent, generatorId: string): { id: string; title: string } | undefined {
  const section = chapter.sections.find((s) => s.blocks.some((b) => b.kind === 'entrainement' && b.generatorId === generatorId))
  return section ? { id: section.id, title: section.title } : undefined
}
