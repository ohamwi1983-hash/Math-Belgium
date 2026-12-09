/**
 * Page de classe des élèves (`/classe`), refaite le 04/12/2026 (maquette A « Ma semaine d'abord » + deux emprunts à B) —
 * logique PURE de l'affichage : phrase-résumé, frise des prochains jours, chapitre en cours, dernières séances
 * regroupées par chapitre, case « J'ai fait mon devoir » (gardée dans le navigateur SEULEMENT).
 *
 * Aucune dépendance au contenu des chapitres ni à React : le composant passe la structure du chapitre (ids,
 * numéros, titres) et la progression de l'élève (lue par `parcoursChapitre.ts`) quand il en a besoin.
 */
import { CLE_DEVOIRS_FAITS, MAX_SEANCES_AFFICHEES, chapitresInterro, joursAvant, nomInterro, type DevoirPublie, type EtapePubliee, type InterroPubliee, type SeancePubliee } from './pageClasse'

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

function jourDe(iso: string): string {
  return JOURS[new Date(`${iso.slice(0, 10)}T12:00:00Z`).getUTCDay()]
}

/** « 8/12 ». */
function jourMois(iso: string): string {
  return `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`
}

/** Quand, vu d'aujourd'hui, pour une date à venir : « aujourd'hui », « demain (samedi) », « mardi » (dans la
 * semaine), « mardi 15/12 » (plus loin) — jamais « demain » seul : la date réelle reste lisible. */
export function quandJour(date: string, aujourdhui: string): string {
  const n = joursAvant(date, aujourdhui)
  if (n <= 0) return 'aujourd’hui'
  if (n === 1) return `demain (${jourDe(date)})`
  if (n <= 6) return jourDe(date)
  return `${jourDe(date)} ${jourMois(date)}`
}

/** Compte à rebours : « aujourd'hui », « demain », « dans 4 jours ». */
export function dansJours(date: string, aujourdhui: string): string {
  const n = joursAvant(date, aujourdhui)
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`
}

/** Pour une date passée : « aujourd'hui », « hier », « mercredi » (cette semaine), « le 12 novembre ». */
export function vuLe(date: string, aujourdhui: string): string {
  const n = joursAvant(aujourdhui, date)
  if (n <= 0) return 'aujourd’hui'
  if (n === 1) return 'hier'
  if (n <= 6) return jourDe(date)
  const j = Number(date.slice(8, 10))
  return `le ${j === 1 ? '1er' : j} ${MOIS[Number(date.slice(5, 7)) - 1]}`
}

/* ------------------------------------------------------------------ « J'ai fait mon devoir » (appareil seul) */

/** Empreinte courte et stable d'un texte (FNV-1a 32 bits, hexadécimal) : la clé d'un devoir ne recopie pas son texte. */
export function empreinte(texte: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

/** Clé STABLE d'un devoir publié : jour où il a été donné | date de remise | empreinte du texte et des exercices joints.
 * La même tant que le professeur ne change pas le devoir ; un devoir modifié redevient « à faire ». */
export function cleDevoir(d: Pick<DevoirPublie, 'donne_le' | 'pour' | 'texte' | 'generateurs'>): string {
  return `${d.donne_le}|${d.pour ?? ''}|${empreinte(`${d.texte.trim()}|${d.generateurs.map((g) => g.id).join(',')}`)}`
}

const CLE_VALIDE = /^(\d{4}-\d{2}-\d{2})?\|(\d{4}-\d{2}-\d{2})?\|[0-9a-f]{8}$/
export const MAX_DEVOIRS_FAITS = 80

/** Lecture tolérante de la valeur gardée (`{ v: 1, f: [clé, …] }`). */
export function lireFaits(brut: unknown): string[] {
  const o = brut && typeof brut === 'object' && !Array.isArray(brut) ? (brut as { f?: unknown }) : null
  if (!o || !Array.isArray(o.f)) return []
  return [...new Set(o.f.filter((c): c is string => typeof c === 'string' && CLE_VALIDE.test(c)))].slice(-MAX_DEVOIRS_FAITS)
}

/** Liste après avoir coché / décoché un devoir (les plus anciennes coches partent au-delà de 80). */
export function avecFait(liste: string[], cle: string, fait: boolean): string[] {
  const sans = liste.filter((c) => c !== cle)
  return (fait ? [...sans, cle] : sans).slice(-MAX_DEVOIRS_FAITS)
}

export function lireDevoirsFaits(): string[] {
  try {
    return lireFaits(JSON.parse(localStorage.getItem(CLE_DEVOIRS_FAITS) ?? 'null'))
  } catch {
    return []
  }
}

/** Coche gardée dans CE navigateur seulement (jamais envoyée). Renvoie la nouvelle liste (en mémoire même sans stockage). */
export function noterDevoirFait(cle: string, fait: boolean): string[] {
  const liste = avecFait(lireDevoirsFaits(), cle, fait)
  try {
    if (liste.length === 0) localStorage.removeItem(CLE_DEVOIRS_FAITS)
    else localStorage.setItem(CLE_DEVOIRS_FAITS, JSON.stringify({ v: 1, f: liste }))
  } catch {
    /* navigation privée, stockage bloqué : la coche vaut pour la visite */
  }
  return liste
}

/* ------------------------------------------------------------------ phrase-résumé */

export interface MorceauResume {
  t: string
  fort?: boolean
  accent?: boolean
}

export interface ChapitreResume {
  /** Titre publié sans le numéro du professeur (« Logarithmes »). */
  titre: string
}

/**
 * UNE phrase en tête de page : l'interro la plus proche (« Interro mardi, dans 4 jours. ») et les devoirs encore à faire
 * avant elle (« Avant, 1 devoir pour lundi. ») ; sans interro, les devoirs (« 1 devoir pour lundi, dans 3 jours. ») ;
 * sans rien à faire, « Rien à rendre cette semaine. » + le chapitre en cours. Les rubriques non publiées (`null`)
 * ne sont pas évoquées.
 */
export function resumeClasse(o: { interros: InterroPubliee[] | null; devoirs: DevoirPublie[] | null; faits: Iterable<string>; aujourdhui: string; chapitre: ChapitreResume | null }): MorceauResume[] {
  const faits = new Set(o.faits)
  const interro = (o.interros ?? []).filter((i) => i.date >= o.aujourdhui).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))[0]
  const aFaire = (o.devoirs ?? [])
    .filter((d) => !faits.has(cleDevoir(d)))
    .sort((a, b) => ((a.pour ?? '9999') < (b.pour ?? '9999') ? -1 : (a.pour ?? '9999') > (b.pour ?? '9999') ? 1 : 0))
  const pour = (d: DevoirPublie) => (d.pour ? `pour ${quandJour(d.pour, o.aujourdhui)}` : 'sans date de remise')
  const res: MorceauResume[] = []
  if (interro) {
    const n = joursAvant(interro.date, o.aujourdhui)
    res.push({ t: `${nomInterro(interro)} ${quandJour(interro.date, o.aujourdhui)}`, fort: true })
    if (n >= 2) res.push({ t: ', ' }, { t: `dans ${n} jours`, accent: true })
    res.push({ t: '.' })
    const avant = aFaire.filter((d) => d.pour !== null && d.pour <= interro.date)
    if (avant.length === 1) res.push({ t: ` Avant, 1 devoir ${pour(avant[0])}.` })
    else if (avant.length > 1) res.push({ t: ` Avant, ${avant.length} devoirs, le premier ${pour(avant[0])}.` })
    return res
  }
  if (aFaire.length > 0) {
    const d = aFaire[0]
    const n = d.pour ? joursAvant(d.pour, o.aujourdhui) : -1
    res.push({ t: aFaire.length === 1 ? `1 devoir ${pour(d)}` : `${aFaire.length} devoirs, le premier ${pour(d)}`, fort: true })
    if (n >= 2) res.push({ t: ', ' }, { t: `dans ${n} jours`, accent: true })
    res.push({ t: '.' })
    return res
  }
  if (o.devoirs !== null || o.interros !== null) {
    const faitsTous = (o.devoirs ?? []).length > 0
    res.push({ t: faitsTous ? 'Tes devoirs sont faits.' : o.devoirs === null ? 'Aucune interro annoncée.' : 'Rien à rendre cette semaine.' })
  }
  if (o.chapitre) res.push({ t: `${res.length ? ' ' : ''}En classe, vous êtes sur le chapitre ` }, { t: o.chapitre.titre, fort: true }, { t: '.' })
  return res
}

/* ------------------------------------------------------------------ frise des prochains jours */

export type ElementFrise = { sorte: 'interro'; date: string; interro: InterroPubliee } | { sorte: 'devoir'; date: string | null; devoir: DevoirPublie; cle: string }

/** Interros et devoirs dans l'ordre des jours (le même jour : l'interro d'abord) ; devoirs sans date à la fin. */
export function elementsFrise(interros: InterroPubliee[] | null, devoirs: DevoirPublie[] | null): ElementFrise[] {
  const liste: ElementFrise[] = [
    ...(interros ?? []).map((interro) => ({ sorte: 'interro' as const, date: interro.date, interro })),
    ...(devoirs ?? []).map((devoir) => ({ sorte: 'devoir' as const, date: devoir.pour, devoir, cle: cleDevoir(devoir) })),
  ]
  const rang = (e: ElementFrise) => `${e.date ?? '9999-99-99'}${e.sorte === 'interro' ? '0' : '1'}`
  return liste.map((e, i) => ({ e, i })).sort((a, b) => (rang(a.e) < rang(b.e) ? -1 : rang(a.e) > rang(b.e) ? 1 : a.i - b.i)).map((x) => x.e)
}

/* ------------------------------------------------------------------ chapitre en cours, séances */

/** « Chapitre 3 — Suites » → numéro du PROFESSEUR (publié dans le titre) + titre ; jamais le numéro du site. */
export function separerNumero(titre: string): { numero: string | null; titre: string } {
  const r = /^Chapitre\s+(\d+)\s+—\s+(.+)$/.exec(titre.trim())
  return r ? { numero: r[1], titre: r[2] } : { numero: null, titre: titre.trim() }
}

/** Séances les plus récentes d'abord (ordre publié gardé à date égale). */
export function seancesRecentes(seances: SeancePubliee[]): SeancePubliee[] {
  return seances
    .map((s, i) => ({ s, i }))
    .sort((a, b) => (a.s.date > b.s.date ? -1 : a.s.date < b.s.date ? 1 : a.i - b.i))
    .map((x) => x.s)
}

export interface PointVu extends EtapePubliee {
  /** Dernier jour où la classe l'a vu (`AAAA-MM-JJ`). */
  vuLe: string
}

export interface ChapitreEnCours {
  niveau: string
  chapitre: string
  /** Titre publié sans numéro (« Logarithmes »). */
  titre: string
  /** Numéro du professeur s'il est publié (« 3 »), jamais celui du site. */
  numero: string | null
  /** Points vus en classe, dans l'ordre du chapitre. */
  points: PointVu[]
}

/** Chapitre de la dernière séance et tout ce que la classe y a vu (séances publiées de ce chapitre). */
export function chapitreEnCours(seances: SeancePubliee[]): ChapitreEnCours | null {
  const recentes = seancesRecentes(seances).filter((s) => s.niveau && s.chapitre)
  const tete = recentes[0]
  if (!tete) return null
  const points = new Map<string, PointVu>()
  for (const s of recentes.filter((x) => x.niveau === tete.niveau && x.chapitre === tete.chapitre)) {
    for (const e of s.etapes) {
      const deja = points.get(e.id)
      if (!deja) points.set(e.id, { ...e, precision: '', vuLe: s.date })
      else if (s.date > deja.vuLe) deja.vuLe = s.date
    }
  }
  const { numero, titre } = separerNumero(tete.titre)
  return { niveau: tete.niveau, chapitre: tete.chapitre, titre, numero, points: [...points.values()].sort((a, b) => a.numero - b.numero) }
}

export interface GroupeSeances {
  niveau: string
  chapitre: string
  titre: string
  enCours: boolean
  seances: SeancePubliee[]
}

/** « Mes dernières séances » : les 3 plus récentes, regroupées par chapitre (ordre d'apparition), « en cours » sur le
 * chapitre de la dernière séance. */
export function groupesSeances(seances: SeancePubliee[], max = MAX_SEANCES_AFFICHEES): GroupeSeances[] {
  const dernieres = seancesRecentes(seances).slice(0, max)
  const groupes: GroupeSeances[] = []
  for (const s of dernieres) {
    const cle = `${s.niveau}/${s.chapitre}`
    const g = groupes.find((x) => `${x.niveau}/${x.chapitre}` === cle && (s.chapitre || x.titre === s.titre))
    if (g) g.seances.push(s)
    else groupes.push({ niveau: s.niveau, chapitre: s.chapitre, titre: separerNumero(s.titre).titre, enCours: groupes.length === 0 && Boolean(s.chapitre), seances: [s] })
  }
  return groupes
}

/** « Voir les séances précédentes » (09/12/2026) : affichées par tranches pour rester lisibles au téléphone. */
export const TRANCHE_SEANCES = 15

/**
 * Séances ANTÉRIEURES aux 3 dernières (toute l'année publiée), plus récentes d'abord, regroupées par chapitre comme
 * « Mes dernières séances » (groupes consécutifs : un chapitre repris plus tard forme un nouveau groupe) ; `nombre` =
 * combien en montrer (tranches de 15).
 */
export function groupesPrecedentes(seances: SeancePubliee[], nombre: number, apres = MAX_SEANCES_AFFICHEES): { groupes: GroupeSeances[]; total: number; montrees: number } {
  const anciennes = seancesRecentes(seances).slice(apres)
  const montrees = anciennes.slice(0, Math.max(0, nombre))
  const groupes: GroupeSeances[] = []
  for (const s of montrees) {
    const dernier = groupes[groupes.length - 1]
    if (dernier && dernier.niveau === s.niveau && dernier.chapitre === s.chapitre && (s.chapitre || dernier.titre === separerNumero(s.titre).titre)) dernier.seances.push(s)
    else groupes.push({ niveau: s.niveau, chapitre: s.chapitre, titre: separerNumero(s.titre).titre, enCours: false, seances: [s] })
  }
  return { groupes, total: anciennes.length, montrees: montrees.length }
}

/** Cours projeté publié pour CE jour et CE chapitre (« Revoir le cours de ce jour ») : son id, sinon null. */
export function coursDuJour(cours: { id: string; chapitre: string; jour: string }[], s: Pick<SeancePubliee, 'date' | 'niveau' | 'chapitre'>): string | null {
  if (!s.niveau || !s.chapitre) return null
  return cours.find((c) => c.chapitre === `${s.niveau}/${s.chapitre}` && c.jour === s.date)?.id ?? null
}

/** Précision d'un point vu dans une séance (sous-parties seulement) : « seulement : la définition, … ». */
export function precisionSeance(p: string): string {
  const t = p.trim()
  if (!t) return ''
  return /^(seulement|sans)\s*:/.test(t) ? t : `seulement : ${t}`
}

/* ------------------------------------------------------------------ progression de l'élève (lecture seule) */

export interface Parcours {
  lues: string[]
  derniere: string | null
}

export type EtatPoint = 'compris' | 'en-cours' | null

/** « ✓ compris » (« J'ai compris » touché), « en cours » (dernier point ouvert, pas encore compris), sinon rien. */
export function etatPoint(id: string, p: Parcours | null): EtatPoint {
  if (!p) return null
  if (p.lues.includes(id)) return 'compris'
  return p.derniere === id ? 'en-cours' : null
}

export type Segment = 'ok' | 'cours' | 'vu' | ''

/** Barre du chapitre : un segment par point (compris / en cours / vu en classe / pas encore). */
export function segmentsChapitre(ids: string[], vus: Set<string>, p: Parcours | null): Segment[] {
  return ids.map((id) => {
    const e = etatPoint(id, p)
    return e === 'compris' ? 'ok' : e === 'en-cours' ? 'cours' : vus.has(id) ? 'vu' : ''
  })
}

/** Où reprendre : le point ouvert pas encore compris, sinon le premier point vu en classe pas compris, sinon le premier
 * point du chapitre pas compris ; `null` si tout est compris. */
export function pointReprise(ids: string[], vus: Set<string>, p: Parcours | null): string | null {
  const lues = new Set(p?.lues ?? [])
  if (p?.derniere && ids.includes(p.derniere) && !lues.has(p.derniere)) return p.derniere
  return ids.find((id) => vus.has(id) && !lues.has(id)) ?? ids.find((id) => !lues.has(id)) ?? null
}

/** Rang (1…N) du dernier point vu par la classe dans l'ordre du chapitre : repère « ta classe en est ici ». */
export function rangClasse(ids: string[], vus: Set<string>): number {
  let r = 0
  ids.forEach((id, i) => {
    if (vus.has(id)) r = i + 1
  })
  return r
}

/** Points d'un chapitre au programme de l'interro annoncée la plus proche (pastille « interro mardi »). */
export function pointsInterro(interros: InterroPubliee[] | null, niveau: string, chapitre: string, aujourdhui: string): { libelle: string; ids: Set<string> } | null {
  const prochaines = (interros ?? []).filter((i) => i.date >= aujourdhui).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  for (const i of prochaines) {
    const ch = chapitresInterro(i).find((c) => c.niveau === niveau && c.chapitre === chapitre)
    if (ch && ch.points.length > 0) {
      const quand = quandJour(i.date, aujourdhui).replace(/ \(.*\)$/, '')
      return { libelle: `${nomInterro(i).toLowerCase()} ${quand}`, ids: new Set(ch.points.map((p) => p.id)) }
    }
  }
  return null
}
