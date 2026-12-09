/**
 * Panneau de conception : le DOCUMENT en cours (décisions du professeur, 09/12/2026 — « sauvegarde trop basique et
 * peu intuitive ») — nom, classe et date en haut du panneau, « Reprendre » / récents, rattachement à une évaluation
 * annoncée du carnet, versions. Module PUR et LÉGER (aucun React, aucun Supabase, aucun générateur) : importé par le
 * panneau, le coffre ET la fiche du carnet sans rien tirer d'autre. Testé seul (`scripts/verif-panneau-eval/purs.test.ts`).
 *
 * Rattachement (`PlanDocument.rattachement`, clé FACULTATIVE de `plans.contenu` — aucune migration : quelques dizaines
 * d'octets) : la classe du carnet (id + nom au moment de l'enregistrement, pour l'affichage même si la classe a été
 * renommée ou supprimée), l'évaluation annoncée (`evenements.id`, 0006) et, pour une version de rattrapage, le document
 * d'origine. JAMAIS partagé : `partages.ts::planSansCartouche` la retire, et 0021 la retire aussi côté base. Un plan
 * enregistré avant (sans la clé) se relit à l'identique.
 */

export interface RattachementDocument {
  /** Classe du carnet (0002). */
  classeId?: string
  classeNom?: string
  /** Évaluation annoncée du carnet (`evenements.id`, 0006). */
  evenementId?: string
  /** `rattrapage` : copie au nouveau tirage d'un autre document (`rattrapageDe`). */
  role?: 'principal' | 'rattrapage'
  rattrapageDe?: string
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Lecture tolérante (plan du coffre, paramètres d'adresse) : morceau mal formé ignoré ; `null` s'il ne reste rien. */
export function lireRattachement(brut: unknown): RattachementDocument | null {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null
  const b = brut as Record<string, unknown>
  const r: RattachementDocument = {}
  if (typeof b.classeId === 'string' && UUID.test(b.classeId)) r.classeId = b.classeId
  if (typeof b.classeNom === 'string' && b.classeNom.trim()) r.classeNom = b.classeNom.trim().slice(0, 40)
  if (typeof b.evenementId === 'string' && UUID.test(b.evenementId)) r.evenementId = b.evenementId
  if (b.role === 'rattrapage' || b.role === 'principal') r.role = b.role
  if (typeof b.rattrapageDe === 'string' && UUID.test(b.rattrapageDe)) r.rattrapageDe = b.rattrapageDe
  return Object.keys(r).length > 0 ? r : null
}

export const uuidValide = (x: string | null | undefined): x is string => !!x && UUID.test(x)

export type GenreDocument = 'exercice' | 'evaluation' | 'examen'

/**
 * Nom proposé d'office (le professeur peut le changer) : « Évaluation 4Gb — Fonction du second degré ». Sans classe,
 * EXACTEMENT le titre d'avant (« Évaluation — <chapitre> », « Feuille d'exercices — 2 chapitres », « Examen — Session de
 * juin 2027 ») : un document sans classe imprime le même titre qu'avant. `nom` : nom de l'évaluation annoncée dans le
 * carnet (« Interro », « Contrôle », « Bilan », nom libre) quand le panneau est ouvert depuis sa fiche.
 */
export function titreParDefaut(o: { genre: GenreDocument; nom?: string | null; classe?: string | null; chapitres: string[]; session?: string }): string {
  const classe = o.classe?.trim() ? ` ${o.classe.trim()}` : ''
  if (o.genre === 'examen') return `Examen${classe} — ${o.session?.trim() || 'session'}`
  const base = o.nom?.trim() || (o.genre === 'exercice' ? "Feuille d'exercices" : 'Évaluation')
  const suite = o.chapitres.length === 1 ? o.chapitres[0] : o.chapitres.length > 1 ? `${o.chapitres.length} chapitres` : ''
  return suite ? `${base}${classe} — ${suite}` : `${base}${classe}`
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

function jourLocal(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
}

/** « aujourd'hui », « hier », « il y a 3 jours » (jusqu'à 6), sinon « le 2 décembre » (année si ce n'est pas la même). */
export function dateRelative(iso: string, maintenant: Date = new Date()): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const ecart = jourLocal(maintenant) - jourLocal(d)
  if (ecart <= 0) return 'aujourd’hui'
  if (ecart === 1) return 'hier'
  if (ecart < 7) return `il y a ${ecart} jours`
  return `le ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}${d.getFullYear() !== maintenant.getFullYear() ? ` ${d.getFullYear()}` : ''}`
}

/** « modifiée hier » / « modifiée le 2 décembre » (accord au féminin : « évaluation », « feuille » ; « examen » au masculin). */
export function texteModifie(iso: string, genre: GenreDocument | 'remediation', maintenant: Date = new Date()): string {
  const r = dateRelative(iso, maintenant)
  return r ? `${genre === 'examen' ? 'modifié' : 'modifiée'} ${r}` : ''
}

/** Types de documents du coffre proposés par un panneau (« Reprendre », récents) : feuille d'exercices sur `/exercice`,
 * évaluations ET examens sur `/evaluation` (même panneau). */
export function typesDuPanneau(mode: 'exercice' | 'evaluation'): string[] {
  return mode === 'exercice' ? ['exercice'] : ['evaluation', 'examen']
}

/** Les `n` documents les plus récemment modifiés parmi ces types (le plus récent d'abord). */
export function documentsRecents<T extends { type: string; modifie: string }>(liste: T[], types: string[], n = 5): T[] {
  return liste
    .filter((d) => types.includes(d.type))
    .slice()
    .sort((a, b) => (a.modifie < b.modifie ? 1 : a.modifie > b.modifie ? -1 : 0))
    .slice(0, n)
}

/* ------------------------------------------------------------------------------------------------
 * « Préparer le document » depuis la fiche d'une évaluation annoncée (carnet) : paramètres d'adresse ajoutés au lien
 * `?matiere=` (chapitres + points + générateurs, `carnetMatiere.ts`) — `evenement` (id), `date` (AAAA-MM-JJ),
 * `comp` (compétences cochées « 1,3 »), `nom` (Interro, Contrôle…). `classe` et `cid` existent déjà.
 * ---------------------------------------------------------------------------------------------- */

export interface PreparationCarnet {
  evenementId: string | null
  date: string | null
  competences: (1 | 2 | 3)[] | null
  nom: string | null
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

export function parametresPreparation(p: { evenementId: string; date: string; competences: number[]; nom: string }): Record<string, string> {
  const r: Record<string, string> = { evenement: p.evenementId }
  if (DATE.test(p.date)) r.date = p.date
  const comps = [...new Set(p.competences.filter((c) => c === 1 || c === 2 || c === 3))].sort()
  if (comps.length > 0 && comps.length < 3) r.comp = comps.join(',')
  if (p.nom.trim()) r.nom = p.nom.trim().slice(0, 60)
  return r
}

/** Lecture tolérante (tout morceau mal formé est ignoré). */
export function lirePreparation(get: (cle: string) => string | null): PreparationCarnet {
  const ev = get('evenement')
  const date = get('date')
  const comps = (get('comp') ?? '')
    .split(',')
    .map((x) => Number(x.trim()))
    .filter((c): c is 1 | 2 | 3 => c === 1 || c === 2 || c === 3)
  const nom = (get('nom') ?? '').trim().slice(0, 60)
  return {
    evenementId: uuidValide(ev) ? ev : null,
    date: date && DATE.test(date) ? date : null,
    competences: comps.length > 0 ? [...new Set(comps)].sort() : null,
    nom: nom || null,
  }
}

/** Nom d'une version (liste « Versions » de la fiche du coffre). */
export function libelleMotif(motif: string): string {
  if (motif === 'retour') return 'retour à une version précédente'
  if (motif === 'rattrapage') return 'version de rattrapage créée'
  if (motif === 'creation') return 'premier enregistrement'
  return 'enregistrement'
}

/** Titre d'une version de rattrapage : « … — rattrapage » (jamais deux fois). */
export function titreRattrapage(titre: string): string {
  const t = titre.trim()
  return /— rattrapage$/.test(t) ? t : `${t} — rattrapage`.slice(0, 200)
}

/** Nombre de versions gardées par document (0021 : déclencheur `plans_versions_borner`). */
export const VERSIONS_MAX = 10
