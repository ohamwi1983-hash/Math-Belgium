/**
 * « Je n'ai pas compris ce point » (côté élève, décision du professeur du 29/11/2026, planches 1 à 5) — ce qui est
 * gardé SUR L'APPAREIL : les points que l'élève a gardés « pas encore compris », la réponse qu'il a choisie à
 * « Qu'est-ce qui coince ? », sa question pour le professeur (champ libre, jamais filtré) et les points déjà
 * signalés au professeur (option « Prévenir sans mon nom », une fois par point et par appareil).
 *
 * Clé `pasCompris:v1` : `{ v: 1, p: { "niveau/slug#section": { t, r?, q? } }, s: ["niveau/slug#section", …] }`.
 * Rien n'est envoyé : seule exception, le bouton explicite « Prévenir sans mon nom » (code de classe, chapitre, point,
 * réponse, jour — jamais la question). Toutes les lectures / écritures sont protégées (navigation privée, stockage
 * plein ou bloqué) ; événement local `pasCompris:modifie` (même onglet), `storage` (autres onglets).
 */

export const CLE_PAS_COMPRIS = 'pasCompris:v1'
export const EVENEMENT_PAS_COMPRIS = 'pasCompris:modifie'

/** Les quatre réponses de « Qu'est-ce qui coince ? ». */
export type ReponseCoince = 'mot' | 'exemple' | 'avant' | 'sais-pas'
export const REPONSES_COINCE: ReponseCoince[] = ['mot', 'exemple', 'avant', 'sais-pas']

/** Libellés courts (carte du professeur, Ma progression). */
export const LIBELLE_REPONSE: Record<ReponseCoince, string> = {
  mot: 'un mot',
  exemple: 'l’exemple',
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
}

export interface EtatPasCompris {
  v: 1
  p: Record<string, EntreePasCompris>
  /** Points déjà signalés au professeur depuis cet appareil. */
  s: string[]
}

export const QUESTION_MAX = 600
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
      const x = e as { t?: unknown; r?: unknown; q?: unknown }
      if (typeof x.t !== 'number' || !Number.isFinite(x.t)) continue
      etat.p[cle] = { t: x.t, ...(estReponse(x.r) ? { r: x.r } : {}), ...(typeof x.q === 'string' && x.q.trim() ? { q: x.q.slice(0, QUESTION_MAX) } : {}) }
    }
  }
  if (Array.isArray(o.s)) etat.s = [...new Set(o.s.filter((c): c is string => typeof c === 'string' && CLE_POINT.test(c)))].slice(-500)
  return etat
}

/** PUR : marque un point « pas encore compris » (garde la question déjà écrite). */
export function avecPasCompris(etat: EtatPasCompris, cle: string, reponse: ReponseCoince | undefined, quand: number): EtatPasCompris {
  const avant = etat.p[cle]
  return { ...etat, p: { ...etat.p, [cle]: { t: quand, ...(reponse ? { r: reponse } : avant?.r ? { r: avant.r } : {}), ...(avant?.q ? { q: avant.q } : {}) } } }
}

/** PUR : question pour le professeur (vide = retirée). Sans effet si le point n'est pas gardé « pas encore compris ». */
export function avecQuestion(etat: EtatPasCompris, cle: string, question: string): EtatPasCompris {
  const avant = etat.p[cle]
  if (!avant) return etat
  const q = question.slice(0, QUESTION_MAX)
  const reste: EntreePasCompris = { t: avant.t, ...(avant.r ? { r: avant.r } : {}) }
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
}

/** PUR : regroupe les signalements d'une classe par point (le plus signalé d'abord). */
export function regrouperSignalements(lignes: { classe_id: string; chapitre: string; section: string; reponse: ReponseCoince | null }[], classeId: string): LigneCoince[] {
  const m = new Map<string, LigneCoince>()
  for (const l of lignes) {
    if (l.classe_id !== classeId) continue
    const cle = `${l.chapitre}#${l.section}`
    const g = m.get(cle) ?? { chapitre: l.chapitre, section: l.section, total: 0, parReponse: { mot: 0, exemple: 0, avant: 0, 'sais-pas': 0 } }
    g.total++
    if (l.reponse) g.parReponse[l.reponse]++
    m.set(cle, g)
  }
  return [...m.values()].sort((a, b) => b.total - a.total || a.chapitre.localeCompare(b.chapitre) || a.section.localeCompare(b.section))
}

/* ------------------------------------------------------------------------------- navigateur */

export function lirePasCompris(): EtatPasCompris {
  try {
    return lireEtatPasCompris(JSON.parse(window.localStorage.getItem(CLE_PAS_COMPRIS) ?? 'null'))
  } catch {
    return etatVide()
  }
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

export function marquerPasCompris(cle: string, reponse?: ReponseCoince): void {
  modifier((e) => avecPasCompris(e, cle, reponse, Date.now()))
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
