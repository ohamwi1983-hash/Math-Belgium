/**
 * Correspondance des ANCIENS points d'un chapitre redécoupé (« Redécouper un chapitre : correspondance des anciens
 * points », `.claude/rules/content-authoring.md`) — module PUR, LE seul endroit qui sait traduire un id de point, un rang
 * de bloc ou une carte « Teste-toi » d'avant un redécoupage. Tout ce qui RELIT une donnée gardée (navigateur de l'élève,
 * Supabase du professeur, adresse, lien partagé) passe par ici, AU MOMENT DE LA LECTURE : rien n'est réécrit à
 * distance, aucune migration de base.
 *
 * Données (champs facultatifs de `ChapterSection`, `content/types.ts`) :
 * - `anciensIds` : ids d'avant dont CE point est l'héritier PRINCIPAL (adresse `#ancien`, « Reprendre », dernière étape) ;
 * - `origineBlocs` : pour chaque bloc du point, `'ancien:rang'` (son ancienne place) ou `null` (bloc nouveau) ;
 * - `origineCartes` : pour chaque carte « Teste-toi », `'ancien:indice'` ou `null`.
 * Les HÉRITIERS d'un ancien point = tous les points qui ont reçu au moins un de ses blocs (ou une de ses cartes), dans
 * l'ordre du chapitre : « J'ai compris » ou « point vu en classe » d'un ancien point valent pour chacun d'eux.
 *
 * Règle qui rend la traduction sans ambiguïté (contrôlée au build, `scripts/verifier-correspondance-points.mjs`) : un
 * point dont les blocs changent de rang CHANGE d'id (l'ancien id passe dans `anciensIds`) ; un point qui garde son id ne
 * gagne des blocs qu'à la FIN. Une donnée qui porte un id encore existant est donc toujours au bon format.
 *
 * Introduction redécoupée (4e « Fonctions de référence », 17/12/2026) : quand l'`intro` « Avant de commencer » d'un chapitre
 * devient des points, ses blocs portent l'origine « intro:n » — `intro` se lit comme l'id d'un ancien point (l'héritier
 * principal porte `anciensIds: ['intro']`). Le chapitre n'a alors plus d'`intro` (sinon « intro/blocks/n » serait ambigu).
 * L'introduction n'était pas un point : aucune donnée d'élève ne la cite ; seuls les corrections du cours
 * (`correctionsCours.ts::traduireCibleCorrection`) et « Mon ordre des points » (`placerHeritiersIntroduction`) en tiennent
 * compte.
 */
import type { ChapterSection } from '../content/types'

type Sections = { sections: readonly ChapterSection[] }

export interface PlaceBloc {
  /** Id du point (actuel) où se trouve le bloc. */
  section: string
  /** Rang du bloc dans `blocks` de ce point. */
  rang: number
}

export interface Correspondance {
  /** Ancien id → héritier principal. */
  principal: Map<string, string>
  /** Ancien id → héritiers (ordre du chapitre). */
  heritiers: Map<string, string[]>
  /** `'ancien:rang'` → place actuelle du bloc. */
  blocs: Map<string, PlaceBloc>
  /** Ancien id → places actuelles de ses blocs, indexées par l'ANCIEN rang (le point d'avant reconstitué). */
  anciensBlocs: Map<string, PlaceBloc[]>
  /** `'ancien:indice'` → `'actuel:indice'` (cartes « Teste-toi »). */
  cartes: Map<string, string>
}

const VIDE: Correspondance = { principal: new Map(), heritiers: new Map(), blocs: new Map(), anciensBlocs: new Map(), cartes: new Map() }
const cache = new WeakMap<readonly ChapterSection[], Correspondance>()

/** Découpe `'id:n'` (le dernier « : » sépare : un id de point n'en contient pas). */
function origine(o: string): { id: string; n: number } | null {
  const i = o.lastIndexOf(':')
  if (i <= 0) return null
  const n = Number(o.slice(i + 1))
  return Number.isInteger(n) && n >= 0 ? { id: o.slice(0, i), n } : null
}

/** Table de correspondance d'un chapitre (calculée une fois par tableau de sections). */
export function correspondance(chapitre: Sections): Correspondance {
  const sections = chapitre.sections
  if (!sections.some((s) => s.anciensIds?.length || s.origineBlocs || s.origineCartes)) return VIDE
  const deja = cache.get(sections)
  if (deja) return deja
  const c: Correspondance = { principal: new Map(), heritiers: new Map(), blocs: new Map(), anciensBlocs: new Map(), cartes: new Map() }
  const ajouterHeritier = (ancien: string, id: string) => {
    const l = c.heritiers.get(ancien) ?? []
    if (!l.includes(id)) l.push(id)
    c.heritiers.set(ancien, l)
  }
  for (const s of sections) {
    for (const a of s.anciensIds ?? []) {
      if (!c.principal.has(a)) c.principal.set(a, s.id)
      ajouterHeritier(a, s.id)
    }
    s.origineBlocs?.forEach((o, rang) => {
      const p = o ? origine(o) : null
      if (!p) return
      c.blocs.set(`${p.id}:${p.n}`, { section: s.id, rang })
      const l = c.anciensBlocs.get(p.id) ?? []
      l[p.n] = { section: s.id, rang }
      c.anciensBlocs.set(p.id, l)
      ajouterHeritier(p.id, s.id)
    })
    s.origineCartes?.forEach((o, i) => {
      const p = o ? origine(o) : null
      if (!p) return
      c.cartes.set(`${p.id}:${p.n}`, `${s.id}:${i}`)
      ajouterHeritier(p.id, s.id)
    })
  }
  // Héritiers dans l'ordre du chapitre ; un ancien id sans héritier principal déclaré prend le premier.
  const rangDe = new Map(sections.map((s, i) => [s.id, i]))
  for (const [a, l] of c.heritiers) {
    l.sort((x, y) => (rangDe.get(x) ?? 0) - (rangDe.get(y) ?? 0))
    if (!c.principal.has(a) && l[0]) c.principal.set(a, l[0])
  }
  cache.set(sections, c)
  return c
}

const existe = (chapitre: Sections, id: string) => chapitre.sections.some((s) => s.id === id)

/** Vrai si le chapitre a été redécoupé (au moins une correspondance). */
export function aDesAnciensPoints(chapitre: Sections): boolean {
  return correspondance(chapitre).principal.size > 0
}

/** Id ACTUEL d'un point : lui-même s'il existe, son héritier principal s'il a été redécoupé, sinon `null`. */
export function pointActuel(chapitre: Sections, id: string): string | null {
  if (existe(chapitre, id)) return id
  return correspondance(chapitre).principal.get(id) ?? null
}

/** Points ACTUELS qui couvrent un point (`[id]` s'il existe, ses héritiers s'il a été redécoupé, sinon `[]`). */
export function pointsActuels(chapitre: Sections, id: string): string[] {
  if (existe(chapitre, id)) return [id]
  return correspondance(chapitre).heritiers.get(id) ?? []
}

/** Liste d'ids traduite : chaque ancien id remplacé par ses héritiers, sans doublon, ordre d'arrivée. Un id inconnu est
 * gardé tel quel si `garderInconnus` (« rien n'est perdu »), sinon retiré. */
export function traduireIdsPoints(chapitre: Sections, ids: readonly string[], garderInconnus = false): string[] {
  const res: string[] = []
  for (const id of ids) {
    const l = pointsActuels(chapitre, id)
    for (const x of l.length ? l : garderInconnus ? [id] : []) if (!res.includes(x)) res.push(x)
  }
  return res
}

/** Ids traduits vers l'héritier PRINCIPAL seulement (sans doublon) — ordre d'un chapitre, choix d'un point unique. */
export function traduireIdsPrincipaux(chapitre: Sections, ids: readonly string[], garderInconnus = false): string[] {
  const res: string[] = []
  for (const id of ids) {
    const x = pointActuel(chapitre, id) ?? (garderInconnus ? id : null)
    if (x !== null && !res.includes(x)) res.push(x)
  }
  return res
}

/** Place ACTUELLE d'un bloc désigné par (point, rang) : inchangée si le point existe, traduite s'il a été redécoupé,
 * `null` si le bloc n'existe plus (ou n'a jamais existé). */
export function blocActuel(chapitre: Sections, id: string, rang: number): PlaceBloc | null {
  const s = chapitre.sections.find((x) => x.id === id)
  if (s) return rang >= -1 && rang < s.blocks.length ? { section: id, rang } : null
  return correspondance(chapitre).blocs.get(`${id}:${rang}`) ?? null
}

/** Clé de carte « Teste-toi » actuelle (`idSection:indice`), `null` si la carte n'existe plus. */
export function carteActuelle(chapitre: Sections, cle: string): string | null {
  const p = origine(cle)
  if (!p) return null
  const s = chapitre.sections.find((x) => x.id === p.id)
  if (s) return p.n < (s.cartes?.length ?? 0) ? cle : null
  return correspondance(chapitre).cartes.get(cle) ?? null
}

/** Pseudo-id d'ancien point qui désigne l'introduction « Avant de commencer » redécoupée en points. */
export const ANCIENNE_INTRODUCTION = 'intro'

/**
 * Ordre de points enregistré AVANT qu'une introduction ne soit redécoupée en points (« Mon ordre des points », traduit par
 * `ordrePoints.ts::reglageTraduit`) : l'introduction n'y figurait pas, elle était montrée avant tous les points. Chacun de
 * ses héritiers absent de `ordre` est rangé juste APRÈS le point le plus proche qui le précède dans l'ordre du site et figure
 * dans `ordre` (en tête s'il n'y en a aucun). Avec l'ordre du site, on retrouve l'ordre du site. Sans introduction redécoupée : `ordre` tel quel.
 */
export function placerHeritiersIntroduction(chapitre: Sections & { intro?: unknown }, ordre: readonly string[]): string[] {
  if (chapitre.intro) return [...ordre]
  const heritiers = correspondance(chapitre).heritiers.get(ANCIENNE_INTRODUCTION) ?? []
  const res = [...ordre]
  for (const h of heritiers) {
    if (res.includes(h)) continue
    // Le point le plus proche AVANT lui dans le site qui figure dans l'ordre ; aucun : en tête.
    let k = -1
    for (let j = chapitre.sections.findIndex((s) => s.id === h) - 1; j >= 0 && k < 0; j--) k = res.indexOf(chapitre.sections[j].id)
    res.splice(k + 1, 0, h)
  }
  return res
}

/** Ancien point reconstitué : place actuelle de chacun de ses blocs (indice = ancien rang). `null` si l'id n'est pas un
 * ancien point. */
export function ancienPoint(chapitre: Sections, id: string): PlaceBloc[] | null {
  if (existe(chapitre, id)) return null
  return correspondance(chapitre).anciensBlocs.get(id) ?? null
}

/**
 * Clé de diapo de projection (`diapos.ts` : `<id>:titre`, `<id>:essentiel`, `<id>:<rang>`, `<id>:carte<n>`, suivie
 * éventuellement de `~<page>`) traduite ; inchangée si son point existe ou si rien ne correspond.
 */
export function traduireCleDiapo(chapitre: Sections, cle: string): string {
  const m = /^([^:~]+):([^~]+)(~\d+)?$/.exec(cle)
  if (!m || existe(chapitre, m[1])) return cle
  const [, id, reste, page = ''] = m
  const principal = correspondance(chapitre).principal.get(id)
  if (!principal) return cle
  if (reste === 'titre' || reste === 'essentiel') return `${principal}:${reste}${page}`
  if (/^\d+$/.test(reste)) {
    const b = blocActuel(chapitre, id, Number(reste))
    return b ? `${b.section}:${b.rang}${page}` : cle
  }
  const carte = /^carte(\d+)$/.exec(reste)
  if (carte) {
    const c = carteActuelle(chapitre, `${id}:${carte[1]}`)
    if (!c) return cle
    const p = origine(c)!
    return `${p.id}:carte${p.n}${page}`
  }
  return cle
}
