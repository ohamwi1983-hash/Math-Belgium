/**
 * « Je n'ai pas compris ce point » (côté élève, décision du professeur du 29/11/2026, planches 1 à 5) — ce qui est
 * gardé SUR L'APPAREIL : les points que l'élève a gardés « pas encore compris », la réponse qu'il a choisie à
 * « Qu'est-ce qui coince ? », sa question pour le professeur (champ libre, jamais filtré) et les points déjà
 * signalés au professeur (option « Prévenir sans mon nom », une fois par point et par appareil).
 *
 * Clé `pasCompris:v1` : `{ v: 1, p: { "niveau/slug#section": { t, r?, q?, b? } }, s: ["niveau/slug#section", …], l? }` —
 * `b` (30/11/2026, « Montre-moi ce que tu n'as pas compris ») = les passages désignés `[{ i, k }, …]` (rang du bloc dans
 * la section + type, voir `lib/passagesPoint.ts`) ; depuis le 01/12/2026 une LISTE (plusieurs passages d'un même point,
 * sans doublon, 30 au plus) — l'ancien `b` unique `{ i, k }` est lu comme une liste d'un passage ; absent dans les
 * anciennes données, lues sans erreur. `l` (01/12/2026, 0017) = par point déjà signalé, l'identifiant de LOT aléatoire
 * propre à ce point et à cet appareil (jamais réutilisé ailleurs : il ne relie aucun signalement entre points), les
 * passages déjà envoyés et si la question est déjà partie — « Prévenir aussi pour ce passage » n'envoie que les nouveaux.
 * Rien n'est envoyé : seule exception, le bouton explicite « Prévenir sans mon nom » (code de classe, chapitre, point,
 * réponse, passage, jour ; la question SEULEMENT si l'élève coche « Joindre ma question », 0016 du 01/12/2026). Toutes les lectures / écritures sont protégées (navigation privée, stockage
 * plein ou bloqué) ; événement local `pasCompris:modifie` (même onglet), `storage` (autres onglets).
 */

import type { ChapterSection } from '../content/types'
import { findChapter } from '../content/chaptersIndex'
import { aDesAnciensPoints, blocActuel, pointActuel, pointsActuels } from './correspondancePoints'

export const CLE_PAS_COMPRIS = 'pasCompris:v1'

/** Passage désigné d'un point (« Montre-moi ce que tu n'as pas compris ») : identifiant STABLE = rang du bloc dans
 * `section.blocks` (comme les annotations de projection) + son type ; « L'essentiel » = rang −1, type `essentiel`.
 * Libellés et liste : `lib/passagesPoint.ts`. */
export interface IdPassage {
  /** Rang du bloc dans `section.blocks` ; −1 = « L'essentiel » du point. */
  i: number
  /** `Block['kind']`, ou `essentiel`. */
  k: string
}

export const RANG_PASSAGE_MAX = 499
export const TYPE_PASSAGE_RE = /^[a-zA-Z]{1,30}$/

/** Même règle que la contrainte `pas_compris_bloc_valide` de 0015. */
export function estIdPassage(x: unknown): x is IdPassage {
  if (!x || typeof x !== 'object') return false
  const o = x as { i?: unknown; k?: unknown }
  return typeof o.i === 'number' && Number.isInteger(o.i) && o.i >= -1 && o.i <= RANG_PASSAGE_MAX && typeof o.k === 'string' && TYPE_PASSAGE_RE.test(o.k) && (o.i === -1) === (o.k === 'essentiel')
}
export const EVENEMENT_PAS_COMPRIS = 'pasCompris:modifie'

/** Les quatre réponses de « Qu'est-ce qui coince ? ». `exemple` = « Montre-moi ce que tu n'as pas compris » depuis le
 * 30/11/2026 (identifiant historique gardé : 0014 ne connaît que ces quatre valeurs). */
export type ReponseCoince = 'mot' | 'exemple' | 'avant' | 'sais-pas'
export const REPONSES_COINCE: ReponseCoince[] = ['mot', 'exemple', 'avant', 'sais-pas']

/** Libellés courts (carte du professeur, Ma progression). */
export const LIBELLE_REPONSE: Record<ReponseCoince, string> = {
  mot: 'un mot',
  exemple: 'un passage montré',
  avant: 'il manque quelque chose d’avant',
  'sais-pas': 'ne sait pas dire',
}

export interface EntreePasCompris {
  /** `Date.now()` du « Pas encore ». */
  t: number
  /** Dernière réponse choisie à « Qu'est-ce qui coince ? ». */
  r?: ReponseCoince
  /** Question pour le professeur (gardée telle quelle, 600 signes au plus). */
  q?: string
  /** Passages désignés (« Montre-moi ce que tu n'as pas compris »), sans doublon, rang croissant. */
  b?: IdPassage[]
}

/** Ce qui est déjà parti chez le professeur pour un point (0017) : lot, passages envoyés (`cleIdPassage`, `-` = sans
 * passage), question partie. */
export interface EnvoiPoint {
  /** Identifiant de lot (uuid aléatoire tiré sur l'appareil pour CE point). */
  l: string
  e: string[]
  q?: true
}

export interface EtatPasCompris {
  v: 1
  p: Record<string, EntreePasCompris>
  /** Points déjà signalés au professeur depuis cet appareil. */
  s: string[]
  /** 0017 : lot et passages déjà envoyés, par point (absent : rien envoyé avec un lot). */
  l?: Record<string, EnvoiPoint>
}

/** Passages gardés au plus par point (même plafond que les lignes d'un lot dans 0017). */
export const PASSAGES_MAX = 30
const LOT_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** « rang:type » d'un passage (comparaisons, `data-passage`). `-` = signalement sans passage. */
export function cleIdPassage(p: IdPassage | null | undefined): string {
  return p ? `${p.i}:${p.k}` : '-'
}

export function estLot(x: unknown): x is string {
  return typeof x === 'string' && LOT_RE.test(x)
}

/** PUR : lecture tolérante d'une liste de passages (ancien `b` unique compris) : valides, sans doublon, rang croissant. */
export function lirePassages(x: unknown): IdPassage[] {
  const brut = Array.isArray(x) ? x : x ? [x] : []
  const vus = new Set<string>()
  const res: IdPassage[] = []
  for (const p of brut) {
    if (!estIdPassage(p)) continue
    const c = cleIdPassage(p)
    if (vus.has(c)) continue
    vus.add(c)
    res.push({ i: p.i, k: p.k })
  }
  return res.sort((a, b) => a.i - b.i).slice(0, PASSAGES_MAX)
}

export const QUESTION_MAX = 600

/* ------------------------------------------- question ENVOYÉE au professeur (0016, décision du 01/12/2026) */

/** Longueur maximale d'une question envoyée (contrainte `pas_compris_question_valide` de 0016). La frappe n'est
 * JAMAIS bornée (pas de `maxLength`) : au-delà, message et envoi refusé. */
export const QUESTION_ENVOI_MAX = 200
/** Caractères de contrôle (retours à la ligne compris) et de sens d'écriture : même liste que 0016. */
const CONTROLE_QUESTION = /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g

/** PUR : nettoyage à l'envoi (même règle que `nettoyer_question_pas_compris` de 0016) — contrôles → espace, espaces
 * regroupés, bords retirés. Jamais appliqué pendant la frappe. */
export function nettoyerQuestion(texte: string): string {
  return texte.replace(CONTROLE_QUESTION, ' ').replace(/\s+/g, ' ').trim()
}

/** PUR : nombre de caractères de la question nettoyée, compté comme Postgres (`char_length` : points de code). */
export function longueurQuestion(texte: string): number {
  return [...nettoyerQuestion(texte)].length
}

/** PUR : la question peut-elle partir ? `vide` (rien à joindre), `trop-longue` (> 200), sinon `ok` + texte nettoyé. */
export function questionAEnvoyer(texte: string): { etat: 'ok'; texte: string; n: number } | { etat: 'vide'; n: 0 } | { etat: 'trop-longue'; n: number } {
  const t = nettoyerQuestion(texte)
  const n = [...t].length
  if (n === 0) return { etat: 'vide', n: 0 }
  if (n > QUESTION_ENVOI_MAX) return { etat: 'trop-longue', n }
  return { etat: 'ok', texte: t, n }
}
const CLE_POINT = /^[a-z0-9-]{1,20}\/[a-z0-9-]{1,80}#[A-Za-z0-9_.-]{1,80}$/

/** Clé d'un point : `niveau/slug#section`. */
export function clePoint(niveau: string, slug: string, section: string): string {
  return `${niveau}/${slug}#${section}`
}

export function estReponse(x: unknown): x is ReponseCoince {
  return typeof x === 'string' && (REPONSES_COINCE as string[]).includes(x)
}

export function etatVide(): EtatPasCompris {
  return { v: 1, p: {}, s: [] }
}

/** Lecture tolérante (PURE) : toute entrée mal formée est ignorée. */
export function lireEtatPasCompris(brut: unknown): EtatPasCompris {
  const etat = etatVide()
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return etat
  const o = brut as { p?: unknown; s?: unknown }
  if (o.p && typeof o.p === 'object' && !Array.isArray(o.p)) {
    for (const [cle, e] of Object.entries(o.p as Record<string, unknown>)) {
      if (!CLE_POINT.test(cle) || !e || typeof e !== 'object') continue
      const x = e as { t?: unknown; r?: unknown; q?: unknown; b?: unknown }
      if (typeof x.t !== 'number' || !Number.isFinite(x.t)) continue
      const b = lirePassages(x.b)
      etat.p[cle] = {
        t: x.t,
        ...(estReponse(x.r) ? { r: x.r } : {}),
        ...(typeof x.q === 'string' && x.q.trim() ? { q: x.q.slice(0, QUESTION_MAX) } : {}),
        ...(b.length ? { b } : {}),
      }
    }
  }
  if (Array.isArray(o.s)) etat.s = [...new Set(o.s.filter((c): c is string => typeof c === 'string' && CLE_POINT.test(c)))].slice(-500)
  const l = (brut as { l?: unknown }).l
  if (l && typeof l === 'object' && !Array.isArray(l)) {
    const envois: Record<string, EnvoiPoint> = {}
    const lots = new Set<string>()
    for (const [cle, v] of Object.entries(l as Record<string, unknown>)) {
      if (!CLE_POINT.test(cle) || !etat.s.includes(cle) || !v || typeof v !== 'object') continue
      const x = v as { l?: unknown; e?: unknown; q?: unknown }
      // Un lot n'appartient qu'à UN point : un lot lu deux fois (données trafiquées) est ignoré la seconde fois.
      if (!estLot(x.l) || lots.has(x.l)) continue
      lots.add(x.l)
      const e = Array.isArray(x.e) ? [...new Set(x.e.filter((c): c is string => typeof c === 'string' && /^(-|-?\d{1,3}:[a-zA-Z]{1,30})$/.test(c)))].slice(0, PASSAGES_MAX + 1) : []
      envois[cle] = { l: x.l, e, ...(x.q === true ? { q: true as const } : {}) }
    }
    if (Object.keys(envois).length) etat.l = envois
  }
  return etat
}

/** PUR : marque un point « pas encore compris » (garde la question déjà écrite). Passage donné : il S'AJOUTE à ceux
 * déjà gardés (sans doublon, rang croissant, 30 au plus — 01/12/2026) ; sans réponse nouvelle, les passages d'avant
 * restent ; une autre réponse sans passage (« Un mot »…) les oublie. */
export function avecPasCompris(etat: EtatPasCompris, cle: string, reponse: ReponseCoince | undefined, quand: number, passage?: IdPassage | null): EtatPasCompris {
  const avant = etat.p[cle]
  const b = passage && estIdPassage(passage) ? lirePassages([...(avant?.b ?? []), passage]) : !reponse ? avant?.b : undefined
  return { ...etat, p: { ...etat.p, [cle]: { t: quand, ...(reponse ? { r: reponse } : avant?.r ? { r: avant.r } : {}), ...(avant?.q ? { q: avant.q } : {}), ...(b && b.length ? { b } : {}) } } }
}

/** PUR : « C'est bon pour celui-ci » — le passage quitte la liste du point (le point reste « pas encore compris » ; rien
 * n'est retiré chez le professeur). */
export function sansPassage(etat: EtatPasCompris, cle: string, passage: IdPassage): EtatPasCompris {
  const avant = etat.p[cle]
  if (!avant?.b?.some((p) => p.i === passage.i && p.k === passage.k)) return etat
  const b = avant.b.filter((p) => !(p.i === passage.i && p.k === passage.k))
  const { b: _ancien, ...reste } = avant
  void _ancien
  return { ...etat, p: { ...etat.p, [cle]: b.length ? { ...reste, b } : reste } }
}

/** PUR : où en est l'envoi du point — `jamais` (rien envoyé), `sans-lot` (signalé avant 0017 ou sans elle : « Déjà
 * signalé », rien de plus, sinon l'élève compterait deux fois), `nouveaux` (des passages marqués depuis ne sont pas
 * partis), `a-jour`. */
export function etatEnvoi(etat: EtatPasCompris, cle: string): 'jamais' | 'sans-lot' | 'nouveaux' | 'a-jour' {
  if (!etat.s.includes(cle)) return 'jamais'
  const envoi = etat.l?.[cle]
  if (!envoi) return 'sans-lot'
  return passagesNonEnvoyes(etat, cle).length > 0 ? 'nouveaux' : 'a-jour'
}

/** PUR : passages gardés du point qui ne sont pas encore partis avec son lot (tous s'il n'y a pas d'envoi). */
export function passagesNonEnvoyes(etat: EtatPasCompris, cle: string): IdPassage[] {
  const deja = new Set(etat.l?.[cle]?.e ?? [])
  return (etat.p[cle]?.b ?? []).filter((p) => !deja.has(cleIdPassage(p)))
}

/** PUR : envoi réussi avec un lot (0017) — le point est signalé, ses passages envoyés (et la question) notés. */
export function avecEnvoi(etat: EtatPasCompris, cle: string, lot: string, envoyes: (IdPassage | null)[], questionPartie: boolean): EtatPasCompris {
  if (!estLot(lot)) return avecSignale(etat, cle)
  const avant = etat.l?.[cle]
  if (avant && avant.l !== lot) return avecSignale(etat, cle)
  const e = [...new Set([...(avant?.e ?? []), ...envoyes.map(cleIdPassage)])]
  const q = avant?.q || questionPartie
  const s = etat.s.includes(cle) ? etat.s : [...etat.s, cle]
  return { ...etat, s, l: { ...(etat.l ?? {}), [cle]: { l: lot, e, ...(q ? { q: true as const } : {}) } } }
}

/** PUR : question pour le professeur (vide = retirée). Sans effet si le point n'est pas gardé « pas encore compris ». */
export function avecQuestion(etat: EtatPasCompris, cle: string, question: string): EtatPasCompris {
  const avant = etat.p[cle]
  if (!avant) return etat
  const q = question.slice(0, QUESTION_MAX)
  const reste: EntreePasCompris = { t: avant.t, ...(avant.r ? { r: avant.r } : {}), ...(avant.b?.length ? { b: avant.b } : {}) }
  return { ...etat, p: { ...etat.p, [cle]: q.trim() ? { ...reste, q } : reste } }
}

/** PUR : le point est compris (« Oui, j'ai compris », « J'ai compris », « C'est bon, j'ai compris ») : il quitte la liste.
 * La trace « déjà signalé » reste (une fois par point et par appareil). */
export function sansPasCompris(etat: EtatPasCompris, cle: string): EtatPasCompris {
  if (!etat.p[cle]) return etat
  const p = { ...etat.p }
  delete p[cle]
  return { ...etat, p }
}

export function avecSignale(etat: EtatPasCompris, cle: string): EtatPasCompris {
  return etat.s.includes(cle) ? etat : { ...etat, s: [...etat.s, cle] }
}

/** PUR : sections « pas encore comprises » d'un chapitre (ids de section). */
export function sectionsPasComprises(etat: EtatPasCompris, niveau: string, slug: string): Set<string> {
  const prefixe = `${niveau}/${slug}#`
  return new Set(Object.keys(etat.p).filter((k) => k.startsWith(prefixe)).map((k) => k.slice(prefixe.length)))
}

/* ------------------------------------------------- carte du professeur (« Ce qui coince », 0014) */

export interface LigneCoince {
  chapitre: string
  section: string
  total: number
  parReponse: Record<ReponseCoince, number>
  /** Passages désignés (0015) : rang + type du bloc, nombre d'élèves (lots distincts, 0017) ; le plus montré d'abord.
   * Vide sans 0015. */
  passages: (IdPassage & { n: number })[]
  /** Questions reçues (0016), la plus récente d'abord : texte BRUT (jamais interprété), jour, passage éventuel. Vide
   * sans 0016. */
  questions: QuestionRecue[]
}

export interface QuestionRecue {
  /** Identifiant de la ligne (pour « Supprimer »). */
  id: number | string
  /** AAAA-MM-JJ. */
  jour: string
  texte: string
  passage?: IdPassage
}

/** Un signalement tel que lu (0015 : `bloc` / `bloc_type` facultatifs, absents sans la migration). */
export interface SignalementLu {
  classe_id: string
  chapitre: string
  section: string
  reponse: ReponseCoince | null
  bloc?: number | null
  bloc_type?: string | null
  /** 0016 : identifiant de la ligne, jour, question (absents sans la migration). */
  id?: number | string
  jour?: string
  question?: string | null
  /** 0017 : lot du signalement (un élève, un point, un appareil) ; absent sans la migration ou pour un envoi sans lot. */
  lot?: string | null
}

/** PUR : regroupe les signalements d'une classe par point (le plus signalé d'abord), et par passage dans chaque point.
 * 0017 : un élève = un LOT (`count(distinct coalesce(lot, id))`) — plusieurs lignes d'un même lot (un passage chacune)
 * comptent une fois pour le point, une fois par passage désigné, une fois dans la répartition par réponse (réponse de
 * sa première ligne qui en a une). Sans lot (avant 0017, ou envoi sans lot), chaque ligne est un élève, comme avant. */
/** Signalement envoyé pour un ANCIEN point d'un chapitre redécoupé (`correspondancePoints.ts`) : relu sous le point qui
 * porte aujourd'hui le passage désigné (rang traduit ; « L'essentiel » et sans passage → héritier principal). Rien n'est
 * réécrit en base ; un point qui existe encore est rendu tel quel. */
export function traduireSignalement(l: SignalementLu, chapitreDe: (niveau: string, slug: string) => { sections: readonly ChapterSection[] } | undefined = findChapter): SignalementLu {
  const m = /^([^/]+)\/(.+)$/.exec(l.chapitre ?? '')
  const c = m ? chapitreDe(m[1], m[2]) : undefined
  if (!c || !aDesAnciensPoints(c) || c.sections.some((x) => x.id === l.section)) return l
  const principal = pointActuel(c, l.section)
  if (!principal) return l
  const id = { i: l.bloc, k: l.bloc_type }
  if (!estIdPassage(id) || id.i === -1) return { ...l, section: principal }
  const place = blocActuel(c, l.section, id.i)
  return place ? { ...l, section: place.section, bloc: place.rang } : { ...l, section: principal, bloc: null, bloc_type: null }
}

export function regrouperSignalements(lignesLues: SignalementLu[], classeId: string): LigneCoince[] {
  const lignes = lignesLues.map((l) => traduireSignalement(l))
  interface Groupe extends LigneCoince {
    lots: Map<string, ReponseCoince | null>
    parPassage: Map<string, { i: number; k: string; lots: Set<string> }>
  }
  const m = new Map<string, Groupe>()
  lignes.forEach((l, rang) => {
    if (l.classe_id !== classeId) return
    const cle = `${l.chapitre}#${l.section}`
    const g: Groupe = m.get(cle) ?? { chapitre: l.chapitre, section: l.section, total: 0, parReponse: { mot: 0, exemple: 0, avant: 0, 'sais-pas': 0 }, passages: [], questions: [], lots: new Map(), parPassage: new Map() }
    const lot = typeof l.lot === 'string' && l.lot ? `l:${l.lot}` : l.id !== undefined && l.id !== null ? `i:${String(l.id)}` : `r:${rang}`
    if (!g.lots.has(lot) || (g.lots.get(lot) === null && l.reponse)) g.lots.set(lot, l.reponse ?? null)
    const id = { i: l.bloc, k: l.bloc_type }
    if (estIdPassage(id)) {
      const c = `${id.i}:${id.k}`
      const p = g.parPassage.get(c) ?? { i: id.i, k: id.k, lots: new Set<string>() }
      p.lots.add(lot)
      g.parPassage.set(c, p)
    }
    if (typeof l.question === 'string' && l.question.trim() && l.id !== undefined && l.id !== null) {
      // Bornée à l'affichage aussi (la base l'impose déjà) ; le texte reste BRUT.
      g.questions.push({ id: l.id, jour: typeof l.jour === 'string' ? l.jour.slice(0, 10) : '', texte: [...l.question].slice(0, QUESTION_ENVOI_MAX).join(''), ...(estIdPassage(id) ? { passage: { i: id.i, k: id.k } } : {}) })
    }
    m.set(cle, g)
  })
  const res: LigneCoince[] = []
  for (const g of m.values()) {
    const parReponse: Record<ReponseCoince, number> = { mot: 0, exemple: 0, avant: 0, 'sais-pas': 0 }
    for (const r of g.lots.values()) if (r) parReponse[r]++
    const passages = [...g.parPassage.values()].map((p) => ({ i: p.i, k: p.k, n: p.lots.size })).sort((a, b) => b.n - a.n || a.i - b.i)
    const questions = g.questions.sort((a, b) => (a.jour < b.jour ? 1 : a.jour > b.jour ? -1 : String(b.id).localeCompare(String(a.id), undefined, { numeric: true })))
    res.push({ chapitre: g.chapitre, section: g.section, total: g.lots.size, parReponse, passages, questions })
  }
  return res.sort((a, b) => b.total - a.total || a.chapitre.localeCompare(b.chapitre) || a.section.localeCompare(b.section))
}

/* ------------------------------------------------------------------------------- navigateur */

export function lirePasCompris(): EtatPasCompris {
  try {
    return traduireEtatPasCompris(lireEtatPasCompris(JSON.parse(window.localStorage.getItem(CLE_PAS_COMPRIS) ?? 'null')), findChapter)
  } catch {
    return etatVide()
  }
}

/**
 * PUR : points d'un chapitre REDÉCOUPÉ (`correspondancePoints.ts`) rangés sous leurs points actuels, à la lecture.
 * - un ancien point gardé « pas encore compris » avec des passages : chaque passage va au point qui a reçu son bloc (rang
 *   traduit ; « L'essentiel » → héritier principal) ; sans passage : tous les héritiers (le point entier n'était pas compris) ;
 *   réponse et date suivent, la question va à l'héritier principal ;
 * - un ancien point déjà signalé : tous ses héritiers sont « déjà signalés » ; son lot (0017) va à l'héritier principal
 *   seulement (un lot n'appartient qu'à un point) : les autres restent « Déjà signalé » sans « Prévenir aussi » — l'élève
 *   n'est jamais compté deux fois.
 * Une entrée déjà présente sous la nouvelle clé l'emporte (plus récente).
 */
export function traduireEtatPasCompris(etat: EtatPasCompris, chapitreDe: (niveau: string, slug: string) => { sections: readonly ChapterSection[] } | undefined): EtatPasCompris {
  const decouper = (cle: string) => {
    const m = /^([^/]+)\/([^#]+)#(.+)$/.exec(cle)
    const c = m ? chapitreDe(m[1], m[2]) : undefined
    if (!m || !c || !aDesAnciensPoints(c) || c.sections.some((x) => x.id === m[3])) return null
    const principal = pointActuel(c, m[3])
    return principal ? { c, base: `${m[1]}/${m[2]}#`, ancien: m[3], principal } : null
  }
  let change = false
  const p: Record<string, EntreePasCompris> = {}
  for (const [cle, e] of Object.entries(etat.p)) {
    const d = decouper(cle)
    if (!d) {
      p[cle] = e
      continue
    }
    change = true
    const parPoint = new Map<string, IdPassage[]>()
    for (const passage of e.b ?? []) {
      const place = passage.i === -1 ? { section: d.principal, rang: -1 } : blocActuel(d.c, d.ancien, passage.i)
      if (!place) continue
      parPoint.set(place.section, [...(parPoint.get(place.section) ?? []), { i: place.rang, k: passage.k }])
    }
    const cibles = parPoint.size ? pointsActuels(d.c, d.ancien).filter((h) => parPoint.has(h)) : pointsActuels(d.c, d.ancien)
    // La question de l'élève reste UNE : sur l'héritier principal s'il est gardé, sinon sur le premier point gardé.
    const porteQuestion = cibles.includes(d.principal) ? d.principal : cibles[0]
    for (const id of cibles) {
      const nouvelle = `${d.base}${id}`
      if (etat.p[nouvelle] || p[nouvelle]) continue
      const b = lirePassages(parPoint.get(id) ?? [])
      p[nouvelle] = { t: e.t, ...(e.r ? { r: e.r } : {}), ...(e.q && id === porteQuestion ? { q: e.q } : {}), ...(b.length ? { b } : {}) }
    }
  }
  const s: string[] = []
  const l: Record<string, EnvoiPoint> = {}
  for (const cle of etat.s) {
    const d = decouper(cle)
    if (!d) {
      if (!s.includes(cle)) s.push(cle)
      continue
    }
    change = true
    for (const id of pointsActuels(d.c, d.ancien)) if (!s.includes(`${d.base}${id}`)) s.push(`${d.base}${id}`)
  }
  for (const [cle, envoi] of Object.entries(etat.l ?? {})) {
    const d = decouper(cle)
    if (!d) {
      l[cle] = envoi
      continue
    }
    change = true
    const nouvelle = `${d.base}${d.principal}`
    if (etat.l?.[nouvelle]) continue
    const e = envoi.e.flatMap((x) => {
      if (x === '-') return ['-']
      const [i, k] = x.split(':')
      const place = Number(i) === -1 ? { section: d.principal, rang: -1 } : blocActuel(d.c, d.ancien, Number(i))
      return place && place.section === d.principal ? [`${place.rang}:${k}`] : []
    })
    l[nouvelle] = { ...envoi, e }
  }
  if (!change) return etat
  return { v: 1, p, s, ...(Object.keys(l).length ? { l } : {}) }
}

function ecrire(etat: EtatPasCompris): void {
  try {
    if (Object.keys(etat.p).length === 0 && etat.s.length === 0) window.localStorage.removeItem(CLE_PAS_COMPRIS)
    else window.localStorage.setItem(CLE_PAS_COMPRIS, JSON.stringify(etat))
  } catch {
    // Stockage indisponible : rien n'est gardé, la page reste utilisable.
  }
  try {
    window.dispatchEvent(new Event(EVENEMENT_PAS_COMPRIS))
  } catch {
    /* rien */
  }
}

function modifier(f: (e: EtatPasCompris) => EtatPasCompris): void {
  const avant = lirePasCompris()
  const apres = f(avant)
  if (apres !== avant) ecrire(apres)
}

export function marquerPasCompris(cle: string, reponse?: ReponseCoince, passage?: IdPassage | null): void {
  modifier((e) => avecPasCompris(e, cle, reponse, Date.now(), passage))
}

export function noterQuestion(cle: string, question: string): void {
  modifier((e) => avecQuestion(e, cle, question))
}

export function oublierPasCompris(cle: string): void {
  modifier((e) => sansPasCompris(e, cle))
}

export function noterSignale(cle: string): void {
  modifier((e) => avecSignale(e, cle))
}

/** « C'est bon pour celui-ci » : le passage quitte la liste du point. */
export function oublierPassage(cle: string, passage: IdPassage): void {
  modifier((e) => sansPassage(e, cle, passage))
}

/** Envoi réussi avec un lot (0017). */
export function noterEnvoi(cle: string, lot: string, envoyes: (IdPassage | null)[], questionPartie: boolean): void {
  modifier((e) => avecEnvoi(e, cle, lot, envoyes, questionPartie))
}

/** Lot du point : celui déjà utilisé pour CE point sur cet appareil, sinon un nouveau, tiré au hasard (jamais dérivé
 * d'autre chose : il ne relie aucun signalement d'un autre point ou d'un autre chapitre). */
export function lotDuPoint(cle: string): string {
  return lirePasCompris().l?.[cle]?.l ?? nouveauLot()
}

/** uuid v4 aléatoire (`crypto.randomUUID`, à défaut `getRandomValues`). */
export function nouveauLot(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  const o = new Uint8Array(16)
  c.getRandomValues(o)
  o[6] = (o[6] & 0x0f) | 0x40
  o[8] = (o[8] & 0x3f) | 0x80
  const h = [...o].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** « Effacer ma progression » : tout part. */
export function effacerPasCompris(): void {
  try {
    window.localStorage.removeItem(CLE_PAS_COMPRIS)
  } catch {
    /* rien */
  }
  try {
    window.dispatchEvent(new Event(EVENEMENT_PAS_COMPRIS))
  } catch {
    /* rien */
  }
}

/** Abonnement : même onglet (`pasCompris:modifie`) et autres onglets (`storage`). */
export function ecouterPasCompris(f: () => void): () => void {
  const surStockage = (e: StorageEvent) => {
    if (e.key === null || e.key === CLE_PAS_COMPRIS) f()
  }
  window.addEventListener(EVENEMENT_PAS_COMPRIS, f)
  window.addEventListener('storage', surStockage)
  return () => {
    window.removeEventListener(EVENEMENT_PAS_COMPRIS, f)
    window.removeEventListener('storage', surStockage)
  }
}
