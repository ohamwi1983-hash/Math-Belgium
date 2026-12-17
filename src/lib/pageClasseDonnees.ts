/**
 * Page de classe à code — accès Supabase (`supabase/migrations/0010_page_classe.sql`, client injecté).
 *
 * Professeur (carnet) : `chargerPagesClasse` (ses pages, `{ actif: false }` sans 0010), `nouveauCode`
 * (« Créer le code » / « Nouveau code » : la BASE tire le code, l'ancien cesse aussitôt), `couperCode`,
 * `enregistrerReglagesPage` (interrupteurs) et `publierContenu` (copie construite par
 * `pageClasseContenu.ts`). Le site n'écrit jamais le code ni les dates (droits de colonne de 0010).
 *
 * Élève (`/classe`, sans compte) : `lirePageClasse(code)` → fonction `lire_page_classe` (SECURITY
 * DEFINER, seule porte ouverte à `anon`) : seules les rubriques publiées, limite d'essais.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { lireReponsePageClasse, REGLAGES_PAGE_DEFAUT, rognerContenu, TAILLE_MAX_CONTENU_0010, type ContenuPageClasse, type ReglagesPageClasse, type ReponsePageClasse } from './pageClasse'

export interface PageClasseProf extends ReglagesPageClasse {
  classe_id: string
  /** `null` : code coupé (ou jamais créé). */
  code: string | null
  code_cree_le: string | null
  contenu: Partial<ContenuPageClasse>
  publie_le: string | null
  /** « Recevoir les « pas encore compris » de cette classe » (0014) ; `null` : 0014 pas collée. */
  recevoir_pas_compris: boolean | null
  /** Mode des exercices en ligne montré d'office aux élèves de la classe (0026) : `null` = « Pas à pas » (défaut du site) ;
   * `undefined` : 0026 pas collée (réglage désactivé, avec son message). */
  mode_exercices?: 'pas-a-pas' | 'enonce-complet' | null
}

const COLONNES = 'classe_id, code, code_cree_le, publier_interros, publier_devoirs, publier_matiere, publier_heure, publier_nom, contenu, publie_le'
const COLONNE_0014 = 'recevoir_pas_compris'
const COLONNE_0026 = 'mode_exercices'

/** 0026 pas collée : colonne `mode_exercices` inconnue. */
export function modeExercicesAbsent(erreur: unknown): boolean {
  const e = (erreur ?? {}) as { code?: string; message?: string }
  const m = String(e.message ?? '')
  return /mode_exercices/i.test(m) && (['42703', 'PGRST204'].includes(String(e.code ?? '')) || /schema cache|could not find|does not exist/i.test(m))
}

/** 0014 pas collée : colonne, table ou fonction de « pas encore compris » inconnue. */
export function pasComprisAbsent(erreur: unknown): boolean {
  const e = (erreur ?? {}) as { code?: string; message?: string }
  const code = String(e.code ?? '')
  const m = String(e.message ?? '')
  return (['42703', 'PGRST204', 'PGRST205', 'PGRST202', '42P01', '42883'].includes(code) && /pas_compris/i.test(m)) || (/pas_compris/i.test(m) && /schema cache|could not find|does not exist/i.test(m))
}

/** 0010 pas appliquée : table ou fonction inconnue de PostgREST / Postgres. */
export function pageClasseAbsente(erreur: unknown): boolean {
  const e = (erreur ?? {}) as { code?: string; message?: string }
  return ['PGRST205', 'PGRST202', '42P01', '42883'].includes(String(e.code ?? '')) || /pages_classe|lire_page_classe|nouveau_code_classe|couper_code_classe/i.test(String(e.message ?? '')) && /schema cache|could not find|does not exist/i.test(String(e.message ?? ''))
}

export class ErreurPageClasse extends Error {
  readonly absente: boolean
  constructor(brute: unknown) {
    const b = (brute ?? {}) as { code?: string; message?: string }
    const absente = pageClasseAbsente(brute)
    let message: string
    if (absente) message = 'Page de classe pas encore activée : collez le fichier supabase/migrations/0010_page_classe.sql dans l’éditeur SQL de Supabase (SQL Editor → New query → coller → Run).'
    else if (b.code === '23514' && /pages_classe_contenu/i.test(String(b.message ?? ''))) message = 'Le serveur a refusé ce qui devait être publié (trop long ?) : réessayez, ou retirez une rubrique.'
    else if (b.code === 'P0002') message = 'Classe introuvable (supprimée ?) : rechargez la page.'
    else if (b.code === '42501') message = 'Action refusée par le serveur : reconnectez-vous.'
    else if (/fetch|network|failed to fetch|load failed/i.test(String(b.message ?? ''))) message = 'Serveur injoignable : vérifiez la connexion, puis réessayez.'
    else message = String(b.message ?? 'Erreur inattendue du serveur.')
    super(message)
    // Même nom que les erreurs déjà traduites : `messageErreur` (carnet) les affiche telles quelles.
    this.name = 'ErreurCompte'
    this.absente = absente
  }
}

function lireLigne(l: Record<string, unknown>, avec0026: boolean): PageClasseProf {
  const bool = (k: keyof ReglagesPageClasse) => (typeof l[k] === 'boolean' ? (l[k] as boolean) : REGLAGES_PAGE_DEFAUT[k])
  return {
    classe_id: String(l.classe_id),
    code: typeof l.code === 'string' ? l.code : null,
    code_cree_le: typeof l.code_cree_le === 'string' ? l.code_cree_le : null,
    publier_interros: bool('publier_interros'),
    publier_devoirs: bool('publier_devoirs'),
    publier_matiere: bool('publier_matiere'),
    publier_heure: bool('publier_heure'),
    publier_nom: bool('publier_nom'),
    contenu: l.contenu && typeof l.contenu === 'object' ? (l.contenu as Partial<ContenuPageClasse>) : {},
    publie_le: typeof l.publie_le === 'string' ? l.publie_le : null,
    recevoir_pas_compris: typeof l.recevoir_pas_compris === 'boolean' ? l.recevoir_pas_compris : null,
    // Colonne lue (0026 collée) : `null` = « Pas à pas » ; sinon la clé reste absente (réglage désactivé).
    ...(avec0026 ? { mode_exercices: l.mode_exercices === 'pas-a-pas' || l.mode_exercices === 'enonce-complet' ? l.mode_exercices : null } : {}),
  }
}

export type PagesClasse = { actif: true; pages: PageClasseProf[] } | { actif: false; pages: [] }

export async function chargerPagesClasse(c: SupabaseClient): Promise<PagesClasse> {
  // Colonnes facultatives : 0014 (« pas encore compris ») et 0026 (mode des exercices). Une migration pas collée : on relit
  // sans SA colonne (l'option reste cachée ou désactivée), jamais un échec.
  let avec0014 = true
  let avec0026 = true
  const lire = () => c.from('pages_classe').select([COLONNES, ...(avec0014 ? [COLONNE_0014] : []), ...(avec0026 ? [COLONNE_0026] : [])].join(', '))
  let { data, error } = await lire()
  for (let essai = 0; essai < 2 && error; essai++) {
    if (avec0026 && modeExercicesAbsent(error)) avec0026 = false
    else if (avec0014 && pasComprisAbsent(error)) avec0014 = false
    else break
    ;({ data, error } = await lire())
  }
  if (error) {
    if (pageClasseAbsente(error)) return { actif: false, pages: [] }
    throw new ErreurPageClasse(error)
  }
  return { actif: true, pages: ((data ?? []) as unknown as Record<string, unknown>[]).map((l) => lireLigne(l, avec0026)) }
}

/** Nouveau code pour la classe (crée la page si besoin). Renvoie le code tiré par la base. */
export async function nouveauCode(c: SupabaseClient, classeId: string): Promise<string> {
  const { data, error } = await c.rpc('nouveau_code_classe', { p_classe: classeId })
  if (error) throw new ErreurPageClasse(error)
  return String(data)
}

export async function couperCode(c: SupabaseClient, classeId: string): Promise<void> {
  const { error } = await c.rpc('couper_code_classe', { p_classe: classeId })
  if (error) throw new ErreurPageClasse(error)
}

export async function enregistrerReglagesPage(c: SupabaseClient, classeId: string, r: ReglagesPageClasse): Promise<void> {
  const { error } = await c
    .from('pages_classe')
    .update({ publier_interros: r.publier_interros, publier_devoirs: r.publier_devoirs, publier_matiere: r.publier_matiere, publier_heure: r.publier_heure, publier_nom: r.publier_nom })
    .eq('classe_id', classeId)
  if (error) throw new ErreurPageClasse(error)
}

/** 0022 (`ordre` dans la copie publiée) refusée par la base pendant cette visite : la contrainte de 0010 / 0020 ne
 * connaît pas la clé (23514). On republie alors SANS l'ordre et on ne le renvoie plus (rien de cassé : les élèves gardent
 * l'ordre du site). Relu au prochain chargement de la page (le professeur a pu coller 0022 entre-temps). */
let ordreRefuse = false
/** Même règle pour 0023 (`points`, « Mon ordre des points ») : retirée D'ABORD (0022 peut être là sans 0023). */
let pointsRefuses = false

export function ordrePageRefuse(): boolean {
  return ordreRefuse
}

export function pointsPageRefuses(): boolean {
  return pointsRefuses
}

/** La copie telle qu'elle partira vraiment : sans `points` si la base les a déjà refusés (0023 absente), sans `ordre` si
 * elle l'a refusé (0022 absente). Le carnet compare CETTE copie à celle du serveur (sinon il republierait à chaque
 * ouverture). */
export function contenuAPublier(contenu: ContenuPageClasse): ContenuPageClasse {
  let x = contenu
  if (pointsRefuses && x.points) {
    const { points: _p, ...sans } = x
    void _p
    x = sans
  }
  if (ordreRefuse && x.ordre) {
    const { ordre: _o, ...sans } = x
    void _o
    x = sans
  }
  return x
}

const refusContenu = (error: { code?: unknown; message?: unknown } | null) => !!error && String(error.code) === '23514' && /pages_classe_contenu/i.test(String(error.message ?? ''))

/** Publie la copie ; renvoie la date de publication et la copie réellement enregistrée (sans `points` sans 0023, sans
 * `ordre` sans 0022, séances
 * rognées sans 0020). */
export async function publierContenu(c: SupabaseClient, classeId: string, contenu: ContenuPageClasse): Promise<{ publieLe: string; contenu: ContenuPageClasse }> {
  let envoye = contenuAPublier(contenu)
  const ecrire = (x: ContenuPageClasse) => c.from('pages_classe').update({ contenu: x }).eq('classe_id', classeId).select('publie_le').maybeSingle()
  let { data, error } = await ecrire(envoye)
  // 0023 pas encore collée : la clé `points` est refusée (23514) → republiée sans elle, jamais un échec.
  if (refusContenu(error) && envoye.points) {
    pointsRefuses = true
    envoye = contenuAPublier(envoye)
    ;({ data, error } = await ecrire(envoye))
  }
  // 0022 pas encore collée : la clé `ordre` est refusée (23514) → republiée sans elle, jamais un échec.
  if (refusContenu(error) && envoye.ordre) {
    ordreRefuse = true
    envoye = contenuAPublier(envoye)
    ;({ data, error } = await ecrire(envoye))
  }
  // 0020 pas encore collée : la base refuse au-delà de 64 Ko (toutes les séances de l'année) → les plus anciennes partent.
  if (refusContenu(error) && JSON.stringify(envoye).length > TAILLE_MAX_CONTENU_0010) {
    envoye = rognerContenu(envoye, TAILLE_MAX_CONTENU_0010)
    ;({ data, error } = await ecrire(envoye))
  }
  if (error) throw new ErreurPageClasse(error)
  const d = data as { publie_le?: unknown } | null
  return { publieLe: d && typeof d.publie_le === 'string' ? d.publie_le : new Date().toISOString(), contenu: envoye }
}

/** « Mode des exercices en ligne » de la classe (0026) : `null` = « Pas à pas » (défaut du site). */
export async function enregistrerModeExercices(c: SupabaseClient, classeId: string, mode: 'pas-a-pas' | 'enonce-complet' | null): Promise<void> {
  const { error } = await c.from('pages_classe').update({ mode_exercices: mode === 'pas-a-pas' ? null : mode }).eq('classe_id', classeId)
  if (error) throw new ErreurPageClasse(error)
}

/* ------------------------------------------------------- « pas encore compris » (0014, professeur) */

/** « Recevoir les « pas encore compris » de cette classe » (désactivé d'office). */
export async function enregistrerPasCompris(c: SupabaseClient, classeId: string, recevoir: boolean): Promise<void> {
  const { error } = await c.from('pages_classe').update({ recevoir_pas_compris: recevoir }).eq('classe_id', classeId)
  if (error) throw new ErreurPageClasse(error)
}

/** Un signalement reçu : jamais de nom, d'identifiant, de question ni de résultat. */
export interface SignalementPasCompris {
  classe_id: string
  /** `niveau/slug`. */
  chapitre: string
  section: string
  reponse: 'mot' | 'exemple' | 'avant' | 'sais-pas' | null
  /** AAAA-MM-JJ. */
  jour: string
  /** 0015 : passage désigné (rang du bloc dans la section, −1 = « L'essentiel ») et son type ; null sinon ou sans 0015. */
  bloc?: number | null
  bloc_type?: string | null
  /** Identifiant de la ligne (« Supprimer » une question). */
  id?: number | string
  /** 0016 : question envoyée SANS NOM par l'élève (texte brut, 200 caractères au plus) ; null sinon ou sans 0016. */
  question?: string | null
  /** 0017 : lot (un élève, un point, un appareil — tiré au hasard par l'appareil) ; absent sans 0017 ou sans lot. */
  lot?: string | null
}

/** 0017 pas collée : colonne `lot` inconnue (lecture), fonction à huit arguments inconnue (envoi). */
export function lotAbsent(erreur: unknown): boolean {
  const e = (erreur ?? {}) as { code?: string; message?: string }
  const code = e.code ?? ''
  const m = e.message ?? ''
  return (['42703', 'PGRST204', 'PGRST202', '42883'].includes(code) && /p_lot|\blot\b|signaler_pas_compris/i.test(m)) || (/p_lot|\.lot\b/i.test(m) && /schema cache|could not find|does not exist/i.test(m))
}

/** 0016 pas collée : colonne `question` inconnue (lecture), fonction à sept arguments inconnue (envoi). */
export function questionAbsente(erreur: unknown): boolean {
  const e = (erreur ?? {}) as { code?: string; message?: string }
  const code = e.code ?? ''
  const m = e.message ?? ''
  return (['42703', 'PGRST204', 'PGRST202', '42883'].includes(code) && /question|signaler_pas_compris|supprimer_question/i.test(m)) || (/p_question|\.question\b/i.test(m) && /schema cache|could not find|does not exist/i.test(m))
}

/** 0015 pas collée : colonnes `bloc` / `bloc_type` inconnues (lecture), fonction à six arguments inconnue (envoi). */
export function passageAbsent(erreur: unknown): boolean {
  const e = (erreur ?? {}) as { code?: string; message?: string }
  const code = e.code ?? ''
  const m = e.message ?? ''
  return (['42703', 'PGRST204', 'PGRST202', '42883'].includes(code) && /bloc|signaler_pas_compris/i.test(m)) || (/p_bloc|bloc_type|\.bloc\b/i.test(m) && /schema cache|could not find|does not exist/i.test(m))
}

export type SignalementsPasCompris = { actif: true; lignes: SignalementPasCompris[] } | { actif: false; lignes: [] }

const REPONSES = new Set(['mot', 'exemple', 'avant', 'sais-pas'])

/** Signalements des `jours` derniers jours (les siens seulement : RLS). `{ actif: false }` sans 0014 (rien n'apparaît). */
export async function chargerSignalements(c: SupabaseClient, depuis: string): Promise<SignalementsPasCompris> {
  // Du plus complet au plus simple : sans 0016, relu sans la question ; sans 0015, sans le passage (la carte reste comme
  // avant, sans erreur).
  // Sans 0017, relu sans le lot (chaque ligne compte alors pour un élève, comme avant).
  const essais = [
    'id, classe_id, chapitre, section, reponse, jour, bloc, bloc_type, question, lot',
    'id, classe_id, chapitre, section, reponse, jour, bloc, bloc_type, question',
    'id, classe_id, chapitre, section, reponse, jour, bloc, bloc_type',
    'id, classe_id, chapitre, section, reponse, jour',
  ]
  let r: { data: unknown[] | null; error: unknown } = { data: null, error: null }
  for (const [i, cols] of essais.entries()) {
    r = await c.from('pas_compris_signalements').select(cols).gte('jour', depuis)
    if (!r.error || i === essais.length - 1 || !(lotAbsent(r.error) || questionAbsente(r.error) || passageAbsent(r.error))) break
  }
  const { data, error } = r
  if (error) {
    if (pasComprisAbsent(error) || pageClasseAbsente(error)) return { actif: false, lignes: [] }
    throw new ErreurPageClasse(error)
  }
  const lignes: SignalementPasCompris[] = []
  for (const l of (data ?? []) as Record<string, unknown>[]) {
    if (typeof l.classe_id !== 'string' || typeof l.chapitre !== 'string' || typeof l.section !== 'string' || typeof l.jour !== 'string') continue
    lignes.push({
      classe_id: l.classe_id,
      chapitre: l.chapitre,
      section: l.section,
      reponse: typeof l.reponse === 'string' && REPONSES.has(l.reponse) ? (l.reponse as SignalementPasCompris['reponse']) : null,
      jour: l.jour.slice(0, 10),
      ...(typeof l.bloc === 'number' && typeof l.bloc_type === 'string' ? { bloc: l.bloc, bloc_type: l.bloc_type } : {}),
      ...(typeof l.id === 'number' || typeof l.id === 'string' ? { id: l.id } : {}),
      ...(typeof l.question === 'string' && l.question.trim() ? { question: l.question } : {}),
      ...(typeof l.lot === 'string' && l.lot ? { lot: l.lot } : {}),
    })
  }
  return { actif: true, lignes }
}

/** 0016 : le professeur supprime une question reçue (ses lignes seulement ; le signalement reste compté). */
export async function supprimerQuestionPasCompris(c: SupabaseClient, id: number | string): Promise<void> {
  const { error } = await c.rpc('supprimer_question_pas_compris', { p_id: id })
  if (error) throw new ErreurPageClasse(error)
}

/* ------------------------------------------------------------------------------------- élève */

/**
 * « Prévenir sans mon nom » (bouton explicite de l'élève, jamais coché d'office) : code de classe, chapitre, point,
 * réponse choisie, depuis 0015 le passage désigné (rang du bloc + type, JAMAIS de texte) et, depuis 0016, la question
 * SEULEMENT si l'élève a coché « Joindre ma question » (texte déjà nettoyé, 200 caractères au plus) — rien d'autre (le
 * jour est posé par la base). La fonction ne répond rien (même réponse qu'un code inconnu ou une classe qui n'a pas
 * activé l'option : rien à deviner). Sans 0016 (fonction à sept arguments inconnue) : renvoyé SANS la question ; sans
 * 0015 : SANS le passage, par l'ancienne signature (0014). Résultat : `true` envoyé tel quel, `'sans-question'` envoyé
 * mais la question n'a pas pu partir (0016 absente), `false` pas envoyé (réseau, serveur).
 */
export async function signalerPasCompris(c: SupabaseClient, code: string, chapitre: string, section: string, reponse: string | null, passage?: { i: number; k: string } | null, question?: string | null): Promise<boolean | 'sans-question'> {
  try {
    const base = { p_code: code, p_chapitre: chapitre, p_section: section, p_reponse: reponse }
    let questionPerdue = false
    if (question) {
      const { error } = await c.rpc('signaler_pas_compris', { ...base, p_bloc: passage ? passage.i : null, p_bloc_type: passage ? passage.k : null, p_question: question })
      if (!error) return true
      if (!questionAbsente(error)) return false
      questionPerdue = true
    }
    if (passage) {
      const { error } = await c.rpc('signaler_pas_compris', { ...base, p_bloc: passage.i, p_bloc_type: passage.k })
      if (!error) return questionPerdue ? 'sans-question' : true
      if (!passageAbsent(error)) return false
    }
    const { error } = await c.rpc('signaler_pas_compris', base)
    if (error) return false
    return questionPerdue ? 'sans-question' : true
  } catch {
    return false
  }
}

/** Résultat d'un envoi avec lot : `envoye` (au moins une ligne partie), `lot` (0017 présente : les lignes portent le
 * lot), passages réellement partis (`null` = ligne sans passage), question partie, question perdue (0016 absente). */
export interface EnvoiPasCompris {
  envoye: boolean
  lot: boolean
  passages: ({ i: number; k: string } | null)[]
  question: boolean
  questionPerdue: boolean
}

/**
 * « Prévenir sans mon nom » avec PLUSIEURS passages (0017, 01/12/2026) : une ligne par passage, toutes du même `lot`
 * (uuid tiré par l'appareil pour CE point) — l'élève compte une fois chez le professeur ; la question (déjà nettoyée)
 * part avec la PREMIÈRE ligne seulement. Relancer ne double rien (unicité lot + passage dans la base). Une ligne qui
 * échoue en cours de route arrête l'envoi : ce qui est parti est rendu (le reste pourra partir avec « Prévenir aussi »).
 * Sans 0017 (fonction à huit arguments inconnue) : retombe sur `signalerPasCompris` — premier passage seulement, sans lot,
 * comme avant. Rien d'autre ne part (ni nom, ni identifiant d'élève, ni résultat).
 */
export async function signalerPasComprisLot(
  c: SupabaseClient,
  envoi: { code: string; chapitre: string; section: string; reponse: string | null; passages: { i: number; k: string }[]; question?: string | null; lot: string },
): Promise<EnvoiPasCompris> {
  const base = { p_code: envoi.code, p_chapitre: envoi.chapitre, p_section: envoi.section, p_reponse: envoi.reponse }
  const lignes: ({ i: number; k: string } | null)[] = envoi.passages.length ? envoi.passages : [null]
  const partis: ({ i: number; k: string } | null)[] = []
  let questionPartie = false
  try {
    for (const [n, p] of lignes.entries()) {
      const q = n === 0 && envoi.question ? envoi.question : null
      const { error } = await c.rpc('signaler_pas_compris', { ...base, p_bloc: p ? p.i : null, p_bloc_type: p ? p.k : null, p_question: q, p_lot: envoi.lot })
      if (error) {
        if (n === 0 && lotAbsent(error)) break
        return { envoye: partis.length > 0, lot: true, passages: partis, question: questionPartie, questionPerdue: false }
      }
      partis.push(p)
      if (q) questionPartie = true
    }
    if (partis.length) return { envoye: true, lot: true, passages: partis, question: questionPartie, questionPerdue: false }
  } catch {
    return { envoye: partis.length > 0, lot: true, passages: partis, question: questionPartie, questionPerdue: false }
  }
  // 0017 absente : comme avant (7 / 6 / 4 arguments), le premier passage seulement.
  const premier = envoi.passages[0] ?? null
  const r = await signalerPasCompris(c, envoi.code, envoi.chapitre, envoi.section, envoi.reponse, premier, envoi.question ?? null)
  return { envoye: r !== false, lot: false, passages: r !== false ? [premier] : [], question: r === true && !!envoi.question, questionPerdue: r === 'sans-question' }
}

export type LecturePageClasse = ReponsePageClasse | { statut: 'absente' } | { statut: 'injoignable' }

/** Lecture par code (élève, sans compte). Une panne réseau ou un serveur en veille → `injoignable`
 * (la page montre alors la dernière version gardée sur l'appareil). */
export async function lirePageClasse(c: SupabaseClient, code: string): Promise<LecturePageClasse> {
  try {
    const { data, error } = await c.rpc('lire_page_classe', { p_code: code })
    if (error) return pageClasseAbsente(error) ? { statut: 'absente' } : { statut: 'injoignable' }
    return lireReponsePageClasse(data) ?? { statut: 'injoignable' }
  } catch {
    return { statut: 'injoignable' }
  }
}
