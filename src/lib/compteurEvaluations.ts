/**
 * Compteur d'évaluations et de devoirs PAR CLASSE pendant la période du bulletin (02/12/2026, demande du professeur :
 * « combien j'ai fait d'évaluations (et devoirs) pendant la période… avant la fin de la remise des points » ; décision
 * « Tableau de bord + classe »). Logique PURE, sans React ni supabase-js, testée seule (esbuild + node). AUCUNE
 * migration : tout se déduit des données du carnet (périodes du bulletin et interros de 0006, séances et devoirs de
 * 0002 / 0007). Voir `.claude/rules/comptes.md`, « Compteur d'évaluations et de devoirs par classe ».
 *
 * - Période en cours d'une classe : périodes du bulletin de SON école pour l'année scolaire d'aujourd'hui ; celle qui
 *   contient aujourd'hui va du LENDEMAIN de la remise précédente (rentrée FWB pour P1) à SA remise INCLUSE. Après la
 *   dernière remise : la période suivante, sans date (« date de remise pas encore fixée »), depuis le lendemain de la
 *   dernière remise jusqu'à la fin de l'année scolaire. Sans période réglée (0006 absente ou aucune date) : depuis la
 *   rentrée jusqu'à la fin de l'année scolaire.
 * - Évaluations : événements « Interrogation » de la classe datés dans la période (intitulé « Contrôle-bilan » pour un
 *   bilan, nom libre depuis 0013) + interros « faites aujourd'hui » notées dans une séance (`evaluation_type = 'faite'`).
 *   Une séance d'ANNONCE (`annonce` / `bilan`, liée par `evaluation_evenement`) n'est jamais comptée elle-même :
 *   l'évaluation est son événement, compté à SA date (une annonce dont l'événement a été supprimé n'est plus une
 *   évaluation). Une interro « faite » notée le JOUR d'une interro de l'agenda de la même classe est la même
 *   évaluation (comptée une fois, par l'événement). Faite = date ≤ aujourd'hui ; à venir = date future.
 * - Devoirs : séances de la classe dont `aUnDevoir` (consigne ou exercices joints, `carnetDevoirs.ts`) avec
 *   `date_seance` dans la période ; « à rendre » = date de remise ≥ aujourd'hui.
 */
import { joursDeClasse, jourMoisCourt, periodesDe, type Evenement, type PeriodeBulletin } from './agendaEvenements'
import { ajouterJours, anneeScolaireDe, CALENDRIER_FWB } from './calendrierFwb'
import { aUnDevoir } from './carnetDevoirs'
import { nomEvaluation } from './nomEvaluation'
import type { Classe, Seance } from './carnet'

/* ------------------------------------------------------------------------------- période */

export interface PeriodeCompteur {
  /** Numéro de la période (P2) ; `null` : aucune période réglée pour l'école cette année. */
  numero: number | null
  /** Premier jour compté (inclus). */
  du: string
  /** Dernier jour compté (inclus) : la remise, sinon la fin de l'année scolaire. */
  au: string
  /** Date de remise des points ; `null` : pas encore fixée, ou aucune période. */
  remise: string | null
  /** Aucune période réglée : « depuis la rentrée ». */
  sansPeriode: boolean
  annee: string
}

/** Rentrée FWB de l'année scolaire (« 2026-2027 ») : calendrier officiel, sinon le 1er septembre. */
export function rentreeFwb(annee: string): string {
  return CALENDRIER_FWB.find((a) => a.annee === annee)?.debut ?? `${annee.slice(0, 4)}-09-01`
}

/** Dernier jour de l'année scolaire pour le comptage (même borne que la contrainte de `periodes_bulletin.remise`). */
export function finAnneeScolaire(annee: string): string {
  return `${Number(annee.slice(0, 4)) + 1}-07-31`
}

/**
 * Toutes les périodes de l'année scolaire d'aujourd'hui pour l'école, dans l'ordre (P1, P2…), bornes calculées ; la
 * période suivante sans date est ajoutée quand aujourd'hui est après la dernière remise. Sans période réglée : une
 * seule entrée « depuis la rentrée ».
 */
export function periodesDeLAnnee(ecoleId: string, periodes: PeriodeBulletin[], aujourdhui: string): PeriodeCompteur[] {
  const annee = anneeScolaireDe(aujourdhui)
  const rentree = rentreeFwb(annee)
  const fin = finAnneeScolaire(annee)
  const liste = periodesDe(periodes, ecoleId, annee).sort((a, b) => (a.remise < b.remise ? -1 : a.remise > b.remise ? 1 : a.numero - b.numero))
  if (liste.length === 0) return [{ numero: null, du: rentree, au: fin, remise: null, sansPeriode: true, annee }]
  const r: PeriodeCompteur[] = liste.map((p, i) => ({ numero: p.numero, du: i === 0 ? rentree : ajouterJours(liste[i - 1].remise, 1), au: p.remise, remise: p.remise, sansPeriode: false, annee }))
  const derniere = liste[liste.length - 1]
  if (aujourdhui > derniere.remise) r.push({ numero: derniere.numero + 1, du: ajouterJours(derniere.remise, 1), au: fin, remise: null, sansPeriode: false, annee })
  return r
}

/** Indice de la période en cours dans `periodesDeLAnnee` : la première qui finit aujourd'hui ou après. */
export function indicePeriodeEnCours(liste: PeriodeCompteur[], aujourdhui: string): number {
  const i = liste.findIndex((p) => p.au >= aujourdhui)
  return i < 0 ? liste.length - 1 : i
}

/** Période en cours de l'école (voir l'en-tête du module). */
export function periodeEnCours(ecoleId: string, periodes: PeriodeBulletin[], aujourdhui: string): PeriodeCompteur {
  const liste = periodesDeLAnnee(ecoleId, periodes, aujourdhui)
  return liste[indicePeriodeEnCours(liste, aujourdhui)]
}

/* ------------------------------------------------------------------------------- comptage */

export interface EvaluationComptee {
  cle: string
  date: string
  /** « agenda » : événement « Interrogation » (fiche `?fiche=`) ; « faite » : interro faite notée dans une séance. */
  source: 'agenda' | 'faite'
  /** « Interro », « Contrôle-bilan », « Bilan », nom libre… */
  nom: string
  /** « niveau/slug » du (premier) chapitre, ou `null`. */
  chapitre: string | null
  evenementId: string | null
  seanceId: string | null
  /** Date ≤ aujourd'hui. */
  faite: boolean
}

export interface DevoirCompte<S extends DevoirSource = Seance> {
  seance: S
  /** Date où le devoir a été donné (`date_seance`). */
  date: string
  /** Date de remise, ou `null`. */
  pour: string | null
  /** Date de remise ≥ aujourd'hui. */
  aRendre: boolean
}

type DevoirSource = Pick<Seance, 'id' | 'classe_id' | 'date_seance' | 'devoir' | 'devoir_pour' | 'devoir_generateurs'>
type SeanceComptee = DevoirSource & Pick<Seance, 'niveau' | 'chapitre' | 'evaluation_type' | 'evaluation_evenement'>

export interface CompteurPeriode<S extends SeanceComptee = Seance> {
  periode: PeriodeCompteur
  /** Toutes les évaluations de la période, par date (faites puis à venir). */
  evaluations: EvaluationComptee[]
  faites: number
  aVenir: number
  /** Devoirs donnés dans la période, par date. */
  devoirs: DevoirCompte<S>[]
  aRendre: number
}

const dansLaPeriode = (date: string, p: PeriodeCompteur) => date >= p.du && date <= p.au

/** Évaluations et devoirs d'une classe pendant une période (sans double compte, voir l'en-tête du module). */
export function compterPeriode<S extends SeanceComptee>(o: { classeId: string; periode: PeriodeCompteur; evenements: Evenement[]; seances: S[]; aujourdhui: string }): CompteurPeriode<S> {
  const { classeId, periode, aujourdhui } = o
  const seances = o.seances.filter((s) => s.classe_id === classeId)
  const interros = o.evenements.filter((e) => e.type === 'interrogation' && e.classe_id === classeId)
  const evaluations: EvaluationComptee[] = []
  for (const e of interros) {
    if (!dansLaPeriode(e.du, periode)) continue
    const annonce = seances.find((s) => s.evaluation_evenement === e.id)
    evaluations.push({ cle: `e-${e.id}`, date: e.du, source: 'agenda', nom: nomEvaluation(e.intitule, annonce?.evaluation_type ?? null), chapitre: e.chapitre || null, evenementId: e.id, seanceId: annonce?.id ?? null, faite: e.du <= aujourdhui })
  }
  for (const s of seances) {
    if (s.evaluation_type !== 'faite' || !dansLaPeriode(s.date_seance, periode)) continue
    // Même jour qu'une interro de l'agenda de la classe : c'est la même évaluation (déjà comptée par l'événement).
    if (interros.some((e) => e.du <= s.date_seance && e.au >= s.date_seance)) continue
    evaluations.push({ cle: `s-${s.id}`, date: s.date_seance, source: 'faite', nom: 'Interro', chapitre: s.niveau && s.chapitre ? `${s.niveau}/${s.chapitre}` : null, evenementId: null, seanceId: s.id, faite: s.date_seance <= aujourdhui })
  }
  evaluations.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.cle < b.cle ? -1 : 1))
  const devoirs: DevoirCompte<S>[] = seances
    .filter((s) => aUnDevoir(s) && dansLaPeriode(s.date_seance, periode))
    .map((s) => ({ seance: s, date: s.date_seance, pour: s.devoir_pour ?? null, aRendre: !!s.devoir_pour && s.devoir_pour >= aujourdhui }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.seance.id < b.seance.id ? -1 : 1))
  const faites = evaluations.filter((e) => e.faite).length
  return { periode, evaluations, faites, aVenir: evaluations.length - faites, devoirs, aRendre: devoirs.filter((d) => d.aRendre).length }
}

/* ------------------------------------------------------------------------------- textes */

/** « 2 évaluations (+ 1 à venir) », « 0 évaluation ». */
export function texteEvaluations(c: Pick<CompteurPeriode, 'faites' | 'aVenir'>): string {
  return `${c.faites} évaluation${c.faites > 1 ? 's' : ''}${c.aVenir > 0 ? ` (+ ${c.aVenir} à venir)` : ''}`
}

/** « 5 devoirs (dont 1 à rendre) », « 1 devoir », « 0 devoir ». */
export function texteDevoirs(c: { devoirs: unknown[]; aRendre: number }): string {
  const n = c.devoirs.length
  return `${n} devoir${n > 1 ? 's' : ''}${c.aRendre > 0 ? ` (dont ${c.aRendre} à rendre)` : ''}`
}

/** « P2, remise le 11/12 », « P3 — date de remise pas encore fixée », « depuis la rentrée ». */
export function textePeriode(p: PeriodeCompteur): string {
  if (p.sansPeriode || p.numero === null) return 'depuis la rentrée'
  if (!p.remise) return `P${p.numero} — date de remise pas encore fixée`
  return `P${p.numero}, remise le ${jourMoisCourt(p.remise)}`
}

/** « du 24/08 au 6/11 » (bornes de la période, fin de l'année non citée pour une période ouverte). */
export function bornesPeriode(p: PeriodeCompteur, aujourdhui: string): string {
  if (p.remise) return `du ${jourMoisCourt(p.du)} au ${jourMoisCourt(p.remise)}`
  return p.du <= aujourdhui ? `depuis le ${jourMoisCourt(p.du)}` : `à partir du ${jourMoisCourt(p.du)}`
}

/** Repère de la remise : « remise aujourd'hui », « remise dans 8 jours de classe », « remise passée » ;
 * `null` sans date. Jours de classe : `agendaEvenements.ts::joursDeClasse` (congés FWB et journées sans cours de l'école
 * exclus, jour de la remise compris). */
export function repereRemise(p: PeriodeCompteur, aujourdhui: string, ecoleId: string, evenements: Evenement[]): string | null {
  if (!p.remise) return null
  if (p.remise === aujourdhui) return 'remise aujourd’hui'
  if (p.remise < aujourdhui) return 'remise passée'
  const n = joursDeClasse(aujourdhui, p.remise, ecoleId, evenements).jours
  return `remise dans ${n} jour${n > 1 ? 's' : ''} de classe`
}

/* ------------------------------------------------------------------------------- toutes les classes */

export interface LigneCompteurClasse<S extends SeanceComptee = Seance> {
  classe: Pick<Classe, 'id' | 'nom' | 'ecole_id'>
  compteur: CompteurPeriode<S>
  /** « remise dans 8 jours de classe », sinon `null`. */
  repere: string | null
}

/** Une ligne par classe, dans l'ordre donné (celui du carnet), période en cours de l'école de chaque classe. */
export function compteursClasses<S extends SeanceComptee>(o: {
  classes: Pick<Classe, 'id' | 'nom' | 'ecole_id'>[]
  seances: S[]
  evenements: Evenement[]
  periodes: PeriodeBulletin[]
  aujourdhui: string
}): LigneCompteurClasse<S>[] {
  return o.classes.map((classe) => {
    const periode = periodeEnCours(classe.ecole_id, o.periodes, o.aujourdhui)
    const compteur = compterPeriode({ classeId: classe.id, periode, evenements: o.evenements, seances: o.seances, aujourdhui: o.aujourdhui })
    return { classe, compteur, repere: repereRemise(periode, o.aujourdhui, classe.ecole_id, o.evenements) }
  })
}
