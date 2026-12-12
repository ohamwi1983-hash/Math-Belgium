/**
 * Renvois CALCULÉS à un point du même chapitre (« Renumérotation des points dans l'ordre du professeur », 12/12/2026).
 *
 * Le texte du cours n'écrit plus « au point 7 » en dur : seule la partie NUMÉRO est un renvoi, résolu d'après la
 * numérotation qui s'applique (site, professeur connecté, classe de l'élève) — le mot « point » reste écrit tel quel.
 * Syntaxe (n'importe quel champ de texte d'un chapitre, lexique compris ; voir `.claude/rules/content-authoring.md`) :
 * - `point [[#resoudre]]`                 → « point 3 »
 * - `points [[#a,#b]]`, `[[#a,#b,#c]]`    → « 2 et 3 », « 4, 8 et 9 » (liste ; `|ou` : « 1, 2 ou 3 »)
 * - `points [[#a..#c]]`                   → « 7 à 9 » (plage : les points du site de a à c)
 * Point masqué par le professeur : son TITRE (court) entre guillemets à la place du numéro — « au point « Résoudre » ».
 * Après réordonnancement, une liste est triée (numéros puis titres des masqués) et une plage qui n'est plus contiguë
 * s'écrit en liste (« 2, 5 et 6 »). Dans l'ordre du site, le rendu est STRICTEMENT le texte d'avant.
 *
 * Résolution sur les DONNÉES (jamais au rendu) : `chaptersIndex.ts` ouvre chaque chapitre une fois avec les numéros du
 * site (`ouvrirRenvois`) — tout ce qui lit un chapitre (pré-rendu, lecture à voix haute, recherche, documents, contrôles du
 * build) voit le texte d'avant — et garde, par chapitre, la table « texte du site → texte brut ». Une vue renumérotée
 * (`renvoisNumerotes`) remplace chaque chaîne connue de cette table par le texte brut résolu avec les numéros du
 * professeur ; une chaîne inconnue (corrigée par l'administrateur, 0018) est laissée telle quelle.
 * PUR : n'importe ni le registre des chapitres ni React.
 */
import type { ChapterContent, ChapterSection } from '../content/types'

/** Un renvoi `[[#…]]` (global : remettre `lastIndex` à 0 avant une boucle `exec`). */
export const RENVOI_POINT_RE = /\[\[#([^\]]+)\]\]/g

type SectionRenvoi = Pick<ChapterSection, 'id' | 'number' | 'title' | 'titreCourt'>

/** Numéro AFFICHÉ d'un point (`null` : masqué, sans numéro) ; `undefined` = numérotation du site. */
export type Numeroteur = (id: string) => number | null

export interface RenvoiLu {
  ids: string[]
  plage: boolean
  liaison: 'et' | 'ou'
}

/** Lit le corps d'un renvoi (`a`, `a,#b`, `a..#c`, `…|ou`) ; `null` si un id est inconnu ou la plage à l'envers. */
export function lireRenvoi(corps: string, sections: readonly Pick<ChapterSection, 'id'>[]): RenvoiLu | null {
  const [liste, option] = corps.split('|')
  if (option !== undefined && option.trim() !== 'ou') return null
  const liaison = option?.trim() === 'ou' ? 'ou' : 'et'
  const id = (x: string) => x.trim().replace(/^#/, '')
  const index = (x: string) => sections.findIndex((s) => s.id === id(x))
  if (liste.includes('..')) {
    const [a, b, reste] = liste.split('..')
    const ia = index(a)
    const ib = index(b ?? '')
    if (reste !== undefined || ia < 0 || ib <= ia) return null
    return { ids: sections.slice(ia, ib + 1).map((s) => s.id), plage: true, liaison }
  }
  const ids = liste.split(',').map(id)
  if (ids.some((x) => !x || index(x) < 0) || new Set(ids).size !== ids.length) return null
  return { ids, plage: false, liaison }
}

/** « a, b et c » (« ou »). */
function enumerer(morceaux: string[], liaison: 'et' | 'ou'): string {
  if (morceaux.length <= 1) return morceaux.join('')
  return `${morceaux.slice(0, -1).join(', ')} ${liaison} ${morceaux[morceaux.length - 1]}`
}

/** Titre d'un point masqué, tel qu'il remplace son numéro. */
export function titreRenvoi(s: Pick<ChapterSection, 'title' | 'titreCourt'>): string {
  return `« ${s.titreCourt ?? s.title} »`
}

/** Texte d'un renvoi : site (`numero` absent) = exactement le texte d'avant ; sinon numéros / titres du professeur. */
export function formaterRenvoi(corps: string, sections: readonly SectionRenvoi[], numero?: Numeroteur): string {
  const lu = lireRenvoi(corps, sections)
  if (!lu) return `[[#${corps}]]`
  const sec = (id: string) => sections.find((s) => s.id === id)!
  if (!numero) {
    const n = lu.ids.map((id) => sec(id).number)
    return lu.plage ? `${n[0]} à ${n[n.length - 1]}` : enumerer(n.map(String), lu.liaison)
  }
  const visibles: number[] = []
  const masques: string[] = []
  for (const id of lu.ids) {
    const n = numero(id)
    if (n === null) masques.push(titreRenvoi(sec(id)))
    else visibles.push(n)
  }
  if (lu.ids.length === 1) return visibles.length ? String(visibles[0]) : masques[0]
  visibles.sort((a, b) => a - b)
  const contigus = visibles.length >= 2 && visibles.every((v, i) => i === 0 || v === visibles[i - 1] + 1)
  if (lu.plage && contigus && masques.length === 0) return `${visibles[0]} à ${visibles[visibles.length - 1]}`
  return enumerer([...visibles.map(String), ...masques], lu.liaison)
}

/** Résout tous les renvois d'un texte. */
export function resoudreRenvois(texte: string, sections: readonly SectionRenvoi[], numero?: Numeroteur): string {
  if (!texte.includes('[[#')) return texte
  return texte.replace(RENVOI_POINT_RE, (_, corps: string) => formaterRenvoi(corps, sections, numero))
}

/** Tous les renvois d'un texte (contrôle du build). */
export function renvoisDe(texte: string): string[] {
  if (!texte.includes('[[#')) return []
  return [...texte.matchAll(RENVOI_POINT_RE)].map((m) => m[1])
}

const estObjetSimple = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null)

/** Applique `f` à chaque chaîne d'une donnée de contenu, COPIE SUR ÉCRITURE : un objet ou tableau sans chaîne changée est
 * rendu tel quel (même référence). Seuls les objets simples et les tableaux sont parcourus (fonctions, Map… intactes). */
export function mapperChaines<T>(valeur: T, f: (s: string) => string): T {
  if (typeof valeur === 'string') return f(valeur) as T
  if (Array.isArray(valeur)) {
    let copie: unknown[] | null = null
    for (let i = 0; i < valeur.length; i++) {
      const v = mapperChaines(valeur[i], f)
      if (v !== valeur[i]) {
        copie ??= valeur.slice()
        copie[i] = v
      }
    }
    return (copie ?? valeur) as T
  }
  if (estObjetSimple(valeur)) {
    let copie: Record<string, unknown> | null = null
    for (const [k, x] of Object.entries(valeur)) {
      const v = mapperChaines(x, f)
      if (v !== x) {
        copie ??= { ...valeur }
        copie[k] = v
      }
    }
    return (copie ?? valeur) as T
  }
  return valeur
}

/* ---------------------------------------------------------------- table « site → brut » par chapitre */

interface Table {
  sections: SectionRenvoi[]
  bruts: Map<string, string>
}
const tables = new Map<string, Table>()
const cleDe = (c: { levelSlug: string; slug: string }) => `${c.levelSlug}/${c.slug}`

/** Ouvre un chapitre BRUT avec les numéros du site (même objet s'il n'a aucun renvoi) et retient ses textes bruts. */
export function ouvrirRenvois<C extends ChapterContent>(brut: C): C {
  const sections = brut.sections.map(({ id, number, title, titreCourt }) => ({ id, number, title, titreCourt }))
  const bruts = new Map<string, string>()
  const ouvert = mapperChaines(brut, (s) => {
    if (!s.includes('[[#')) return s
    const site = resoudreRenvois(s, sections)
    bruts.set(site, s)
    return site
  })
  tables.set(cleDe(brut), { sections, bruts })
  return ouvert
}

/** Vrai si le chapitre a au moins un renvoi calculé. */
export function aDesRenvois(chapitre: { levelSlug: string; slug: string }): boolean {
  return (tables.get(cleDe(chapitre))?.bruts.size ?? 0) > 0
}

/** Texte brut (avec ses `[[#…]]`) d'un texte du site, s'il en a. */
export function texteBrutDe(chapitre: { levelSlug: string; slug: string }, texteSite: string): string | undefined {
  return tables.get(cleDe(chapitre))?.bruts.get(texteSite)
}

/** Résout UN texte du site (déjà ouvert) avec une autre numérotation (texte inconnu : tel quel). */
export function texteNumerote(chapitre: { levelSlug: string; slug: string }, texteSite: string, numero: Numeroteur): string {
  const t = tables.get(cleDe(chapitre))
  const brut = t?.bruts.get(texteSite)
  return brut && t ? resoudreRenvois(brut, t.sections, numero) : texteSite
}

/** Le chapitre (ouvert, éventuellement corrigé) avec les renvois résolus par `numero` ; même objet sans renvoi. */
export function renvoisNumerotes<C extends { levelSlug: string; slug: string }>(chapitre: C, numero: Numeroteur): C {
  const t = tables.get(cleDe(chapitre))
  if (!t || t.bruts.size === 0) return chapitre
  return mapperChaines(chapitre, (s) => {
    const brut = t.bruts.get(s)
    return brut ? resoudreRenvois(brut, t.sections, numero) : s
  })
}
