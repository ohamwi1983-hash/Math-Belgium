import type { ChapterContent, ChapterSection, UtiliseEntree } from '../content/types'
import { LIEN_CHAPITRE_RE, resoudreReference } from './lienChapitre'
import type { CibleResolue } from './lienChapitre'

/**
 * Prérequis d'une étape (champ `utilise` des sections, chapitres autonomes) — PUR, sans DOM. Servent à
 * l'encadré « Ce chapitre utilise… » (carte), à « Cette étape utilise » (en tête d'étape) et au bloc
 * « Tu as besoin de… » de « Je bloque » (`lib/exempleJeBloque.ts`).
 */
export interface PrerequisResolu {
  entree: UtiliseEntree
  cible: CibleResolue & { section: ChapterSection; numero: number }
}

/** Entrées `utilise` résolues (celles dont la cible est inconnue sont ignorées : le build les refuse). */
export function resoudreUtilise(entrees: UtiliseEntree[] | undefined): PrerequisResolu[] {
  const res: PrerequisResolu[] = []
  for (const entree of entrees ?? []) {
    const cible = resoudreReference(entree.cible)
    if (cible?.section && cible.numero) res.push({ entree, cible: cible as PrerequisResolu['cible'] })
  }
  return res
}

/** Phrases du rappel : `rappel` de l'entrée, sinon « L'essentiel » de l'étape citée. */
export function phrasesRappel(p: PrerequisResolu): string[] {
  return p.entree.rappel ? [p.entree.rappel] : (p.cible.section.essentiel ?? [])
}

/** Prérequis montrés par « Je bloque » pour ce générateur : les indispensables de l'étape, plus les
 * entrées `utile` dont `jeBloque` cite le générateur. */
export function prerequisJeBloque(section: ChapterSection, generatorId: string): PrerequisResolu[] {
  return resoudreUtilise(section.utilise).filter((p) => p.entree.poids === 'indispensable' || p.entree.jeBloque?.includes(generatorId))
}

/**
 * « Je n'ai pas compris ce point », réponse « Il me manque quelque chose d'avant » (29/11/2026) : points d'AVANT du MÊME
 * chapitre que le point cite — entrées `utilise` vers ce chapitre, liens nommés `[[niveau/slug#section]]` de son texte
 * (« L'essentiel », blocs) —, dans l'ordre du chapitre ; à défaut, les deux points qui le précèdent (un seul pour le
 * point 2, aucun pour le premier). PUR.
 */
export function pointsDAvant(chapter: ChapterContent, section: ChapterSection): ChapterSection[] {
  const index = chapter.sections.findIndex((s) => s.id === section.id)
  if (index <= 0) return []
  const avant = new Set(chapter.sections.slice(0, index).map((s) => s.id))
  const cites = new Set<string>()
  const base = `${chapter.levelSlug}/${chapter.slug}`
  for (const e of section.utilise ?? []) {
    const [ref, id] = e.cible.split('#')
    if (ref === base && id && avant.has(id)) cites.add(id)
  }
  // Chaque texte séparément (une sérialisation JSON commence par « [[ » et fausserait le repérage).
  const textes: string[] = []
  const parcourir = (v: unknown) => {
    if (typeof v === 'string') textes.push(v)
    else if (Array.isArray(v)) v.forEach(parcourir)
    else if (v && typeof v === 'object') Object.values(v).forEach(parcourir)
  }
  parcourir([section.essentiel ?? [], section.blocks])
  for (const texte of textes) {
    if (!texte.includes('[[')) continue
    LIEN_CHAPITRE_RE.lastIndex = 0
    for (let m = LIEN_CHAPITRE_RE.exec(texte); m; m = LIEN_CHAPITRE_RE.exec(texte)) {
      if (m[1] === base && m[2] && avant.has(m[2])) cites.add(m[2])
    }
  }
  LIEN_CHAPITRE_RE.lastIndex = 0
  if (cites.size > 0) return chapter.sections.slice(0, index).filter((s) => cites.has(s.id))
  return chapter.sections.slice(Math.max(0, index - 2), index)
}
