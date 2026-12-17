import { LEVELS } from '../content/chaptersIndex'
import type { ChapterContent, ChapterSection } from '../content/types'
import { numeroAffichePoint, ordrePointsDuSite, reglagePointsDe, type OrdrePoints } from './ordrePoints'

/**
 * Lien NOMMÉ vers un autre chapitre (ou une autre étape) — chapitres autonomes, décision du professeur
 * du 25/11/2026 : les professeurs ne suivent pas tous l'ordre du site, donc le texte du cours ne dit
 * jamais « au chapitre 2 » / « au chapitre précédent », mais nomme ce qu'il cite.
 *
 * Syntaxe de contenu (champs RichText seulement — voir `.claude/rules/content-authoring.md`) :
 * - `[[4e/equations-inequations-second-degre#sans-discriminant]]` → « Équations et inéquations du second degré », point 1
 * - `[[4e/geometrie-analytique-plane]]` → « Géométrie analytique plane »
 * - `[[4e/calcul-vectoriel#norme|la norme]]` → « la norme » (texte choisi)
 *
 * Numéro du point : celui qui s'applique au site (« Mon ordre des points » du professeur connecté ou de la classe de
 * l'élève, sinon le site — `ordrePoints.ts`) ; point masqué : « « Titre », point « titre court » ». Un texte choisi
 * « point 7 » (7 = numéro du site de la cible, contrôlé au build) suit la même numérotation.
 *
 * Résolution par `chaptersIndex.ts` ; une cible inconnue fait ÉCHOUER le build
 * (`scripts/verifier-liens-chapitres.mjs`). Même référence (`niveau/slug#section`) pour les entrées
 * `utilise` des sections (encadré « Ce chapitre utilise… »).
 */

/** Motif d'un lien nommé (global : à remettre à zéro, `lastIndex = 0`, avant chaque usage en boucle). */
export const LIEN_CHAPITRE_RE = /\[\[([^\]|#]+?)(?:#([^\]|]+?))?(?:\|([^\]]+?))?\]\]/g

export interface CibleResolue {
  chapitre: ChapterContent
  /** Absent : lien vers le chapitre entier (sa carte). */
  section?: ChapterSection
  /** Numéro AFFICHÉ du point (ordre qui s'applique au site) ; absent pour un chapitre entier ou un point masqué. */
  numero?: number
  /** « point 3 », ou « point « Titre court » » (masqué) ; absent pour un chapitre entier. */
  point?: string
  /** Adresse interne : `/4e/slug` ou `/4e/slug#section`. */
  href: string
  /** Texte affiché par défaut : « « Titre », étape n » ou « « Titre » ». */
  libelle: string
  /** Titre court de l'étape (texte brut) — info-bulle et lecteurs d'écran. */
  titreEtape?: string
}

/** « niveau/slug#section » → ses morceaux (`null` si la forme est fausse). */
export function decouperReference(reference: string): { niveau: string; slug: string; section?: string } | null {
  const m = /^([^/#|\s]+)\/([^/#|\s]+)(?:#([^/#|\s]+))?$/.exec(reference.trim())
  return m ? { niveau: m[1], slug: m[2], section: m[3] } : null
}

const cache = new Map<string, CibleResolue | null>()
const cacheOrdre = new WeakMap<OrdrePoints, Map<string, CibleResolue | null>>()

/** Résout une référence `niveau/slug[#section]` (null si chapitre ou étape inconnus), avec la numérotation des points
 * qui s'applique au site (`ordre`, par défaut celle du moment). */
export function resoudreReference(reference: string, ordre: OrdrePoints | null = ordrePointsDuSite().ordre): CibleResolue | null {
  const memoire = ordre ? (cacheOrdre.get(ordre) ?? cacheOrdre.set(ordre, new Map()).get(ordre)!) : cache
  const deja = memoire.get(reference)
  if (deja !== undefined) return deja
  let res: CibleResolue | null = null
  const r = decouperReference(reference)
  const chapitre = r ? LEVELS.find((l) => l.slug === r.niveau)?.chapters.find((c) => c.slug === r.slug) : undefined
  if (r && chapitre) {
    const base = `/${chapitre.levelSlug}/${chapitre.slug}`
    if (!r.section) res = { chapitre, href: base, libelle: `« ${chapitre.title} »` }
    else {
      const section = chapitre.sections.find((s) => s.id === r.section)
      if (section) {
        const titreEtape = section.titreCourt ?? section.title.replace(/\$([^$]+)\$/g, '$1')
        const numero = numeroAffichePoint(chapitre, section.id, reglagePointsDe(ordre, chapitre))
        const point = numero === null ? `point « ${titreEtape} »` : `point ${numero}`
        res = { chapitre, section, ...(numero === null ? {} : { numero }), point, href: `${base}#${section.id}`, libelle: `« ${chapitre.title} », ${point}`, titreEtape }
      }
    }
  }
  memoire.set(reference, res)
  return res
}

/** Une référence `[[…]]` reconnue dans un texte : sa cible (ou `null`) et son texte choisi. */
export function resoudreLien(reference: string, section: string | undefined, texte: string | undefined, ordre?: OrdrePoints | null): { cible: CibleResolue | null; texte: string } {
  const cible = resoudreReference(section ? `${reference}#${section}` : reference, ordre === undefined ? ordrePointsDuSite().ordre : ordre)
  const choisi = texte?.trim()
  // Texte choisi « point 7 » / « Point 7 » : le numéro suit la numérotation (7 = numéro du site, contrôlé au build).
  const point = choisi && cible?.section && cible.point && /^([Pp])oints? (\d+)$/.exec(choisi)
  if (point && Number(point[2]) === cible!.section!.number) return { cible, texte: `${point[1]}${cible!.point!.slice(1)}` }
  return { cible, texte: choisi || cible?.libelle || reference }
}

/** Texte BRUT : chaque lien nommé remplacé par son texte (export papier, notes, méta, recherche). */
export function texteSansLiens(texte: string): string {
  if (!texte.includes('[[')) return texte
  return texte.replace(LIEN_CHAPITRE_RE, (_, ref: string, section: string | undefined, choisi: string | undefined) => resoudreLien(ref, section, choisi).texte)
}

/** Toutes les références `[[…]]` d'un texte (contrôle du build). */
export function referencesDe(texte: string): string[] {
  const res: string[] = []
  LIEN_CHAPITRE_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = LIEN_CHAPITRE_RE.exec(texte)) !== null) res.push(m[2] ? `${m[1]}#${m[2]}` : m[1])
  return res
}
