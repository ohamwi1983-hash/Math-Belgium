import { EVALUATION_ADAPTER_REGISTRY } from './evaluationAdapterRegistry'
import { tirerInstance, varianteToujoursExacte, type Adaptateur } from './tirageInstance'
import { empreinteSection, respecteContrainte, type ContrainteTirage } from './evaluationLocal'
import { tirerGraine } from '../entrainement/export/codeExercice'
import { groupeVerdict } from '../entrainement/export/groupesVerdict'
import { categorieDuNiveau, niveauEtDuree, type CategorieNiveau } from '../entrainement/export/niveauDifficulte'
import { enonceSeulHtml } from '../entrainement/export/assemblerEvaluationHtml'
import type { SectionExercice } from '../entrainement/export/genererFeuilleExercices'

/**
 * « Voir des exemples » (page de conception du professeur, assistant de l'élève — 20/12/2026) : UN énoncé
 * tiré au hasard pour une variante, tel que la feuille / la copie l'imprime. Même chemin que le document :
 * adaptateur du registre (enveloppé `versionPapier`…), `tirerInstance` (= le `?code=` du QR), contrainte de
 * la rangée (`respecteContrainte` : exercice complet, paramètres décochés absents, calculatrice ; jamais de
 * cas particulier), énoncé papier (`enoncePapier`, sinon `construireEnonce`) rendu par `enonceSeulHtml`.
 * Rien n'est enregistré (ni plan, ni historique anti-doublon, ni stockage du navigateur).
 */

export interface DemandeExemple {
  generatorId: string
  /** Variante réelle, ou id d'un groupe « à verdict » (un membre est tiré). Absente du catalogue : tirage libre. */
  varianteId: string
  /** Contrainte de la rangée (celle du moteur) ; absente : aucune (générateur sans profil). */
  contrainte?: ContrainteTirage | null
  /** Catégories de niveau admises (assistant de l'élève : niveaux cochés) ; absent : toutes. */
  categories?: readonly CategorieNiveau[]
  /** Empreinte de l'exemple montré : « Autre exemple » en tire un différent quand c'est possible. */
  eviter?: string
}

export interface ExempleTire {
  graine: number
  /** Variante RÉELLE tirée (un membre pour un groupe à verdict). */
  varianteId: string
  html: string
  empreinte: string
  /** La contrainte de la rangée a été tenue (sinon : tirage libre de la variante, recherche bornée épuisée). */
  contrainteTenue: boolean
}

/** Recherche bornée (comme `graineInedite` : quelques µs à ~1 ms par tirage). */
const BUDGET_MS = 150
const ESSAIS_MAX = 4000

function adaptateurDe(generatorId: string): Adaptateur | undefined {
  return EVALUATION_ADAPTER_REGISTRY[generatorId] as Adaptateur | undefined
}

/** Énoncé papier d'une instance : exactement la `section` que `itemExercice` imprime. */
export function sectionPapier(adaptateur: Adaptateur, instance: never): SectionExercice {
  return adaptateur.enoncePapier ? adaptateur.enoncePapier(instance).section : adaptateur.construireEnonce(instance)
}

/** Variante réelle tirée pour une graine : un membre du groupe « à verdict » (mêmes membres que
 * `construirePlan` : en « calculatrice autorisée », jamais un membre toujours exact), sinon la variante. */
export function varianteReelle(generatorId: string, varianteId: string, graine: number, calculatrice?: 'interdite' | 'autorisee'): string {
  const adaptateur = adaptateurDe(generatorId)
  const groupe = groupeVerdict(adaptateur, varianteId)
  if (!groupe) return varianteId
  let membres = groupe.variantes
  if (calculatrice === 'autorisee') {
    const restants = membres.filter((v) => !varianteToujoursExacte(generatorId, v))
    if (restants.length > 0) membres = restants
  }
  return membres[graine % membres.length]!
}

/** Énoncé d'une graine précise (vérifications : même instance → même énoncé que la feuille générée). */
export function exempleDepuisGraine(generatorId: string, varianteId: string, graine: number): { html: string; empreinte: string } | null {
  const adaptateur = adaptateurDe(generatorId)
  if (!adaptateur) return null
  const instance = tirerInstance(adaptateur, varianteId, graine)
  return { html: enonceSeulHtml(sectionPapier(adaptateur, instance)), empreinte: empreinteSection(generatorId, adaptateur.construireEnonce(instance)) }
}

/** Un exemple : la première graine (recherche bornée) dont l'instance respecte la contrainte et les niveaux
 * admis, et diffère de l'exemple montré ; sinon la meilleure trouvée (contrainte sans les niveaux, puis tirage
 * libre). `null` : générateur inconnu ou tirage impossible. */
export function tirerExemple(d: DemandeExemple): ExempleTire | null {
  const adaptateur = adaptateurDe(d.generatorId)
  if (!adaptateur) return null
  const profilDe = adaptateur.profilInstance
  const fin = Date.now() + BUDGET_MS
  let repliContrainte: ExempleTire | null = null
  let repliLibre: ExempleTire | null = null
  for (let essai = 0; essai < ESSAIS_MAX && (essai < 4 || Date.now() < fin); essai++) {
    const graine = tirerGraine()
    const varianteId = varianteReelle(d.generatorId, d.varianteId, graine, d.contrainte?.calculatrice)
    let instance: never
    try {
      instance = tirerInstance(adaptateur, varianteId, graine)
    } catch {
      continue
    }
    let tenue = true
    if (d.contrainte && profilDe) {
      try {
        tenue = respecteContrainte(profilDe(instance), d.contrainte, true)
      } catch {
        tenue = false
      }
    }
    if (!tenue && repliLibre) continue
    let empreinte: string
    let html: string
    try {
      empreinte = empreinteSection(d.generatorId, adaptateur.construireEnonce(instance))
      if (tenue && repliContrainte && empreinte === d.eviter) continue
      html = enonceSeulHtml(sectionPapier(adaptateur, instance))
    } catch {
      continue
    }
    const exemple: ExempleTire = { graine, varianteId, html, empreinte, contrainteTenue: tenue }
    if (!tenue) {
      repliLibre ??= exemple
      continue
    }
    let niveauOk = true
    if (d.categories && d.categories.length > 0) {
      try {
        const n = niveauEtDuree(adaptateur, instance)
        niveauOk = !n || d.categories.includes(categorieDuNiveau(n.niveau))
      } catch {
        niveauOk = true
      }
    }
    if (niveauOk && empreinte !== d.eviter) return exemple
    if (!repliContrainte || (repliContrainte.empreinte === d.eviter && empreinte !== d.eviter)) repliContrainte = exemple
  }
  return repliContrainte ?? repliLibre
}
