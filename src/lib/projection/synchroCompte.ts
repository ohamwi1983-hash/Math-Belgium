/**
 * Synchronisation des annotations de projection avec le COMPTE du professeur (09/12/2026, migration 0020).
 *
 * Le navigateur reste la source immédiate (IndexedDB, hors ligne compris : `useConservation`) ; ce moteur, partagé par
 * le lanceur et la page de projection d'un même onglet (`synchroPour`), envoie au compte :
 * - après chaque enregistrement local (`signaler`), avec anti-rebond — 5 s après le dernier changement, au plus 30 s
 *   après le premier changement non envoyé (une longue séance d'écriture continue est quand même gardée) ; une ligne
 *   par chapitre et classe, jamais de rafale ;
 * - tout de suite quand la page se cache (`vider`) et, à sa fermeture, par un `fetch` keepalive (`sortie`, ≤ 60 Ko) ;
 * - échec réseau : on réessaie plus tard (15 s, 30 s… 5 min, et au retour en ligne), rien de bloquant, rien perdu (la
 *   version locale reste, et un prochain lancement l'enverra).
 * Au lancement (`reconcilier`) : lecture du compte, `decider` (compte plus récent → on le prend ; les deux ont changé →
 * on garde le plus récent et l'autre est MIS DE CÔTÉ dans ce navigateur, proposé au professeur, jamais perdu en
 * silence). Un envoi refusé parce que la ligne a changé ailleurs (version) repasse par `reconcilier`.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { clientDeTest, pointAccesPublic } from '../supabase'
import { enregistrerAnnotationsCle, garderMiseDeCote, lireAnnotationsCle, lireMiseDeCote, type DonneesAnnotations, type VersionMiseDeCote } from './annotations'
import { ecrireAnnotationsCompte, envoyerALaSortie, lireAnnotationsCompte } from './annotationsCompte'
import { EMPREINTE_VIDE, TAILLE_MAX_COMPTE, TAILLE_MAX_SORTIE, decider, empreinte, encoderAnnotations, encoderJson, lireMeta, type Encodage, type MetaSynchro } from './synchroAnnotations'

export type StatutCompte =
  | { etat: 'inactif' }
  /** 0020 pas encore collée : annotations dans ce navigateur seulement. */
  | { etat: 'absente' }
  | { etat: 'ok' }
  | { etat: 'envoi' }
  /** Pas de connexion au serveur : gardées dans ce navigateur, envoyées plus tard. */
  | { etat: 'attente' }
  | { etat: 'trop-gros'; taille: number }
  | { etat: 'refus'; message: string }

export interface CibleSynchro {
  /** `<niveau>/<slug>`. */
  chapitre: string
  classeId: string | null
  /** Clé de conservation (`cleConservation`). */
  cle: string
}

interface Attente {
  cible: CibleSynchro
  donnees: DonneesAnnotations
  depuis: number
  enc?: Encodage
  encEmpreinte?: string
}

const ANTI_REBOND = 5000
const ATTENTE_MAX = 30000
const REESSAI_MIN = 15000
const REESSAI_MAX = 300000

export class SynchroCompte {
  statut: StatutCompte = { etat: 'ok' }
  /** Versions mises de côté (conflit non tranché), par clé. */
  conflits = new Map<string, VersionMiseDeCote>()
  /** Le compte a gagné pendant une séance (envoi refusé, version plus récente ailleurs) : la page remplace sur place.
   * Plusieurs écouteurs (26/12/2026) : la couche du jour et « Ma préparation » ont chacune le leur (par clé). */
  remplacements = new Set<(cle: string, d: DonneesAnnotations | null) => void>()
  ecouterRemplacement = (f: (cle: string, d: DonneesAnnotations | null) => void) => {
    this.remplacements.add(f)
    return () => {
      this.remplacements.delete(f)
    }
  }
  private abonnes = new Set<() => void>()
  private version = 0
  private attentes = new Map<string, Attente>()
  private minuterie: number | undefined
  private reessai: number | undefined
  private essais = 0
  private vidage: Promise<void> = Promise.resolve()
  private jeton: string | null = null
  private client: SupabaseClient
  readonly uid: string

  constructor(client: SupabaseClient, uid: string) {
    this.client = client
    this.uid = uid
    try {
      void client.auth.getSession().then((r) => {
        this.jeton = r.data.session?.access_token ?? null
      })
      client.auth.onAuthStateChange((_e, s) => {
        // Seulement retenir le jeton (jamais d'appel Supabase dans ce rappel : verrou de supabase-js).
        this.jeton = s?.access_token ?? null
      })
    } catch {
      // faux client minimal : pas de jeton (sortie par le client)
    }
    if (typeof window !== 'undefined') window.addEventListener('online', () => void this.vider())
  }

  abonner = (f: () => void) => {
    this.abonnes.add(f)
    return () => {
      this.abonnes.delete(f)
    }
  }
  lireVersion = () => this.version
  private avis() {
    this.version++
    for (const f of this.abonnes) f()
  }
  private changerStatut(s: StatutCompte) {
    this.statut = s
    this.avis()
  }

  // ---------- mémoire de la dernière synchronisation (localStorage, par professeur) ----------

  private lireMeta(cle: string): MetaSynchro | null {
    try {
      const brut = JSON.parse(localStorage.getItem(`projection-synchro:${cle}`) ?? 'null') as { uid?: unknown } | null
      return brut && brut.uid === this.uid ? lireMeta(brut) : null
    } catch {
      return null
    }
  }
  private ecrireMeta(cle: string, m: MetaSynchro) {
    try {
      localStorage.setItem(`projection-synchro:${cle}`, JSON.stringify({ ...m, uid: this.uid }))
    } catch {
      // sans stockage : chaque lancement relira le compte et comparera les contenus (rien perdu)
    }
  }

  // ---------- lancement ----------

  /**
   * Lit le compte et décide. `local` : ce que garde ce navigateur (lu ici si absent). Renvoie la version à afficher et
   * `remplace` quand elle vient du compte (la page doit la poser sur place).
   */
  async reconcilier(cible: CibleSynchro, localConnu?: DonneesAnnotations | null): Promise<{ donnees: DonneesAnnotations | null; remplace: boolean }> {
    const local = localConnu !== undefined ? localConnu : await lireAnnotationsCle(cible.cle)
    const deCote = await lireMiseDeCote(cible.cle)
    if (deCote) this.conflits.set(cible.cle, deCote)
    const r = await lireAnnotationsCompte(this.client, this.uid, cible.chapitre, cible.classeId)
    if (r.etat === 'absente') {
      this.changerStatut({ etat: 'absente' })
      return { donnees: local, remplace: false }
    }
    if (r.etat === 'panne') {
      this.changerStatut({ etat: 'attente' })
      if (local && empreinte(local) !== this.lireMeta(cible.cle)?.empreinte) this.signaler(cible, local)
      this.planifierReessai()
      return { donnees: local, remplace: false }
    }
    const ligne = r.ligne
    const meta = this.lireMeta(cible.cle)
    const d = decider(local, meta, ligne)
    if (d.action === 'rien') {
      if (ligne?.donnees) this.ecrireMeta(cible.cle, { version: ligne.version, empreinte: empreinte(local) })
      this.changerStatut({ etat: 'ok' })
      return { donnees: local, remplace: false }
    }
    if (d.action === 'compte' && ligne?.donnees) {
      this.attentes.delete(cible.cle)
      await enregistrerAnnotationsCle(cible.cle, ligne.donnees)
      this.ecrireMeta(cible.cle, { version: ligne.version, empreinte: empreinte(ligne.donnees) })
      this.changerStatut({ etat: 'ok' })
      return { donnees: ligne.donnees, remplace: true }
    }
    if (d.action === 'envoyer' && local) {
      this.attentes.set(cible.cle, { cible, donnees: local, depuis: Date.now() })
      void this.vider()
      return { donnees: local, remplace: false }
    }
    if (d.action === 'conflit' && ligne?.donnees) {
      // L'autre version est gardée dans ce navigateur jusqu'au choix du professeur.
      const autre: VersionMiseDeCote = d.garder === 'navigateur' ? { donnees: ligne.donnees, source: 'compte', maj: ligne.maj } : { donnees: local!, source: 'navigateur', maj: local?.maj ?? 0 }
      await garderMiseDeCote(cible.cle, autre)
      this.conflits.set(cible.cle, autre)
      this.ecrireMeta(cible.cle, { version: ligne.version, empreinte: empreinte(ligne.donnees) })
      if (d.garder === 'compte') {
        this.attentes.delete(cible.cle)
        await enregistrerAnnotationsCle(cible.cle, ligne.donnees)
        this.changerStatut({ etat: 'ok' })
        return { donnees: ligne.donnees, remplace: true }
      }
      this.attentes.set(cible.cle, { cible, donnees: local!, depuis: Date.now() })
      this.avis()
      void this.vider()
      return { donnees: local, remplace: false }
    }
    return { donnees: local, remplace: false }
  }

  // ---------- envois ----------

  /** Après chaque enregistrement local : envoi groupé plus tard (anti-rebond). */
  signaler(cible: CibleSynchro, donnees: DonneesAnnotations) {
    if (this.statut.etat === 'absente') return
    const e = empreinte(donnees)
    const meta = this.lireMeta(cible.cle)
    const deja = this.attentes.get(cible.cle)
    if (!deja && (meta ? meta.empreinte === e : e === EMPREINTE_VIDE)) return
    const a: Attente = { cible, donnees, depuis: deja?.depuis ?? Date.now() }
    this.attentes.set(cible.cle, a)
    // Encodé d'avance : la sortie de page (synchrone) peut l'envoyer tel quel.
    void encoderAnnotations(donnees).then((enc) => {
      if (this.attentes.get(cible.cle) === a) {
        a.enc = enc
        a.encEmpreinte = e
      }
    })
    window.clearTimeout(this.minuterie)
    const delai = Math.min(ANTI_REBOND, Math.max(0, a.depuis + ATTENTE_MAX - Date.now()))
    this.minuterie = window.setTimeout(() => void this.vider(), delai)
  }

  /** Envoie tout ce qui attend, maintenant (page cachée, changement de classe, « Quitter »). */
  vider(): Promise<void> {
    window.clearTimeout(this.minuterie)
    this.vidage = this.vidage.then(async () => {
      for (const cle of [...this.attentes.keys()]) await this.pousser(cle)
    })
    return this.vidage
  }

  /** Quelque chose attend d'être envoyé (indicateur « en attente »). */
  enAttente(): boolean {
    return this.attentes.size > 0
  }

  private planifierReessai() {
    window.clearTimeout(this.reessai)
    const delai = Math.min(REESSAI_MAX, REESSAI_MIN * 2 ** this.essais)
    this.essais++
    this.reessai = window.setTimeout(() => void this.vider(), delai)
  }

  private async pousser(cle: string): Promise<void> {
    const a = this.attentes.get(cle)
    if (!a) return
    const e = empreinte(a.donnees)
    const meta = this.lireMeta(cle)
    if (meta && meta.empreinte === e) {
      if (this.attentes.get(cle) === a) this.attentes.delete(cle)
      this.changerStatut({ etat: 'ok' })
      return
    }
    const enc = a.enc && a.encEmpreinte === e ? a.enc : await encoderAnnotations(a.donnees)
    if (enc.taille > TAILLE_MAX_COMPTE) {
      if (this.attentes.get(cle) === a) this.attentes.delete(cle)
      this.changerStatut({ etat: 'trop-gros', taille: enc.taille })
      return
    }
    this.changerStatut({ etat: 'envoi' })
    const r = await ecrireAnnotationsCompte(this.client, this.uid, a.cible.chapitre, a.cible.classeId, enc, meta?.version ?? null)
    if (r.etat === 'ok') {
      this.essais = 0
      this.ecrireMeta(cle, { version: r.version, empreinte: e })
      if (this.attentes.get(cle) === a) this.attentes.delete(cle)
      this.changerStatut(this.attentes.size ? { etat: 'envoi' } : { etat: 'ok' })
      return
    }
    if (r.etat === 'conflit') {
      if (this.attentes.get(cle) === a) this.attentes.delete(cle)
      const res = await this.reconcilier(a.cible, a.donnees)
      if (res.remplace) for (const f of this.remplacements) f(cle, res.donnees)
      return
    }
    if (r.etat === 'absente') {
      this.attentes.clear()
      this.changerStatut({ etat: 'absente' })
      return
    }
    if (r.etat === 'panne') {
      this.changerStatut({ etat: 'attente' })
      this.planifierReessai()
      return
    }
    if (this.attentes.get(cle) === a) this.attentes.delete(cle)
    this.changerStatut({ etat: 'refus', message: r.message })
  }

  /** Fermeture de la page : envoi de dernière chance (keepalive, ≤ 60 Ko) de ce qui attend encore. */
  sortie() {
    for (const [cle, a] of this.attentes) {
      const e = empreinte(a.donnees)
      const enc = a.enc && a.encEmpreinte === e ? a.enc : encoderJson(a.donnees)
      if (enc.taille > TAILLE_MAX_SORTIE) continue
      const base = this.lireMeta(cle)?.version ?? null
      if (clientDeTest()) {
        void ecrireAnnotationsCompte(this.client, this.uid, a.cible.chapitre, a.cible.classeId, enc, base)
        continue
      }
      const pa = pointAccesPublic()
      if (pa && this.jeton) envoyerALaSortie({ url: pa.url, cle: pa.cle, jeton: this.jeton, uid: this.uid, chapitre: a.cible.chapitre, classeId: a.cible.classeId, enc, base })
    }
  }

  // ---------- conflit ----------

  conflit(cle: string): VersionMiseDeCote | null {
    return this.conflits.get(cle) ?? null
  }

  /** Version du compte arrivée alors que la page avait déjà changé : mise de côté (proposée), jamais posée par-dessus. */
  async mettreDeCote(cle: string, v: VersionMiseDeCote) {
    await garderMiseDeCote(cle, v)
    this.conflits.set(cle, v)
    this.avis()
  }

  /** « Garder celle-ci » : l'autre version est oubliée (la version affichée est déjà, ou sera, dans le compte). */
  async garderCelleCi(cle: string) {
    this.conflits.delete(cle)
    await garderMiseDeCote(cle, null)
    this.avis()
  }

  /** « Reprendre l'autre » : renvoie l'autre version (à poser sur place) ; elle sera envoyée au compte. */
  async reprendreAutre(cle: string): Promise<DonneesAnnotations | null> {
    const autre = this.conflits.get(cle) ?? (await lireMiseDeCote(cle))
    this.conflits.delete(cle)
    await garderMiseDeCote(cle, null)
    this.avis()
    return autre?.donnees ?? null
  }
}

const moteurs = new Map<string, SynchroCompte>()

/** Un moteur par professeur et par onglet (le lanceur et la page de projection le partagent). */
export function synchroPour(client: SupabaseClient, uid: string): SynchroCompte {
  let m = moteurs.get(uid)
  if (!m) {
    m = new SynchroCompte(client, uid)
    moteurs.set(uid, m)
  }
  return m
}
