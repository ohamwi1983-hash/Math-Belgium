/**
 * « Passer à la nouvelle année scolaire » (13/12/2026, migration 0024) — logique PURE, sans dépendance lourde :
 * année d'une classe, classes à archiver proposées, filtre des classes actives (UN seul utilitaire, lu partout où le
 * quotidien liste les classes), classes archivées par année (« Années précédentes »), carte saisonnière du tableau de
 * bord, ancienne classe proposée pour reprendre les annotations de projection (même NIVEAU, celle qui en a le plus),
 * validation des nouvelles classes.
 *
 * Décision du professeur : un professeur garde rarement les mêmes classes, encore moins le même horaire — toutes les
 * classes de l'année finie sont cochées d'office pour l'archivage, la liste des nouvelles classes part VIDE, l'horaire
 * de la semaine repart vide (la grille de l'école est gardée).
 */
import { estChapitrePreparation } from './projection/preparation'
import { anneeScolaireDe } from './calendrierFwb'

/** Ce qu'il faut d'une classe (`carnet.ts::Classe` + colonnes de 0024, facultatives : absentes sans 0024). */
export interface ClasseAnnee {
  id: string
  nom: string
  niveau: string | null
  ecole_id: string
  cree_le: string
  archivee_le?: string | null
  annee_scolaire?: string | null
}

interface SeanceAnnee {
  classe_id: string
  date_seance: string
}

/** Clé du navigateur : année (« 2027-2028 ») pour laquelle la carte du tableau de bord a été remise « Plus tard ». */
export const CLE_CARTE_PLUS_TARD = 'espace:nouvelle-annee-plus-tard'

export const estArchivee = (c: Pick<ClasseAnnee, 'archivee_le'>): boolean => !!c.archivee_le

/** Classes du quotidien (non archivées). Sans 0024, toutes. */
export function classesActives<T extends Pick<ClasseAnnee, 'archivee_le'>>(classes: T[]): T[] {
  return classes.filter((c) => !estArchivee(c))
}

export function classesArchivees<T extends Pick<ClasseAnnee, 'archivee_le'>>(classes: T[]): T[] {
  return classes.filter(estArchivee)
}

/** Première année d'une année scolaire « 2026-2027 » (0 si illisible). */
export function debutAnnee(annee: string): number {
  const r = /^(\d{4})-(\d{4})$/.exec(annee)
  return r ? Number(r[1]) : 0
}

/** Année scolaire suivante (« 2026-2027 » → « 2027-2028 »). */
export const anneeSuivante = (annee: string): string => `${debutAnnee(annee) + 1}-${debutAnnee(annee) + 2}`

/**
 * L'année scolaire « de la rentrée qui vient ou qui vient d'avoir lieu » : dès le 1er juillet, la suivante (juillet 2027
 * → « 2027-2028 ») ; avant, celle en cours (décembre 2026 → « 2026-2027 »). C'est l'année des NOUVELLES classes.
 */
export function anneeNouvelle(aujourdhui: string): string {
  const a = Number(aujourdhui.slice(0, 4))
  const m = Number(aujourdhui.slice(5, 7))
  return m >= 7 ? `${a}-${a + 1}` : `${a - 1}-${a}`
}

/** Date `AAAA-MM-JJ` d'un horodatage (heure de Bruxelles approchée par la date écrite). */
const jourDe = (horodatage: string): string => horodatage.slice(0, 10)

/** Dernière séance de la classe (`AAAA-MM-JJ`) ou `null`. */
export function derniereSeance(classeId: string, seances: SeanceAnnee[]): string | null {
  let d: string | null = null
  for (const s of seances) if (s.classe_id === classeId && (d === null || s.date_seance > d)) d = s.date_seance
  return d
}

/**
 * Année scolaire d'une classe : celle posée à l'archivage, sinon celle de sa DERNIÈRE séance, sinon celle de sa
 * création (classe jamais utilisée).
 */
export function anneeDeLaClasse(c: ClasseAnnee, seances: SeanceAnnee[]): string {
  if (c.annee_scolaire && debutAnnee(c.annee_scolaire) > 0) return c.annee_scolaire
  const d = derniereSeance(c.id, seances)
  return anneeScolaireDe(d ?? jourDe(c.cree_le))
}

/** Résumé d'une classe pour l'étape 1 : nombre de séances, dernier cours. */
export function resumeClasseAnnee(classeId: string, seances: SeanceAnnee[]): { seances: number; dernier: string | null } {
  return { seances: seances.filter((s) => s.classe_id === classeId).length, dernier: derniereSeance(classeId, seances) }
}

/**
 * Classes proposées à l'archivage (cochées d'office) : les classes ACTIVES créées ou utilisées pendant une année
 * scolaire PRÉCÉDENTE (année de la classe antérieure à `anneeNouvelle(aujourdhui)`). Ordre : par nom.
 */
export function classesAArchiver<T extends ClasseAnnee>(classes: T[], seances: SeanceAnnee[], aujourdhui: string): T[] {
  const nouvelle = debutAnnee(anneeNouvelle(aujourdhui))
  return classesActives(classes)
    .filter((c) => debutAnnee(anneeDeLaClasse(c, seances)) < nouvelle)
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true }))
}

/** Période de la carte saisonnière : du 1er juillet au 30 septembre inclus. */
export function enPeriodeDeRentree(aujourdhui: string): boolean {
  const md = aujourdhui.slice(5, 10)
  return md >= '07-01' && md <= '09-30'
}

/**
 * Carte « Nouvelle année scolaire : préparer vos classes » du tableau de bord : du 1er juillet au 30 septembre, s'il reste
 * des classes non archivées créées / utilisées pendant une année précédente, et si elle n'a pas été remise « Plus tard »
 * pour CETTE nouvelle année (`masqueePour` = valeur de `CLE_CARTE_PLUS_TARD`).
 */
export function carteRentreeVisible(p: { aujourdhui: string; classes: ClasseAnnee[]; seances: SeanceAnnee[]; masqueePour: string | null }): boolean {
  if (!enPeriodeDeRentree(p.aujourdhui)) return false
  if (p.masqueePour === anneeNouvelle(p.aujourdhui)) return false
  return classesAArchiver(p.classes, p.seances, p.aujourdhui).length > 0
}

/** « Années précédentes » : classes archivées groupées par année (la plus récente d'abord), par nom dans l'année. */
export function anneesPrecedentes<T extends ClasseAnnee>(classes: T[], seances: SeanceAnnee[]): { annee: string; classes: T[] }[] {
  const groupes = new Map<string, T[]>()
  for (const c of classesArchivees(classes)) {
    const a = anneeDeLaClasse(c, seances)
    groupes.set(a, [...(groupes.get(a) ?? []), c])
  }
  return [...groupes.entries()]
    .sort((x, y) => debutAnnee(y[0]) - debutAnnee(x[0]))
    .map(([annee, l]) => ({ annee, classes: [...l].sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true })) }))
}

/* ----------------------------------------------------------------------- annotations de projection */

/**
 * Anciennes classes à proposer dans « Reprendre les annotations de projection de : » pour une nouvelle classe d'un
 * niveau : d'abord celles du MÊME niveau (celle qui a le plus d'annotations en tête), puis les autres (par nom). Les
 * classes sans annotation restent proposées (rien à reprendre, mais le professeur reconnaît la liste).
 */
export function anciennesPourAnnotations<T extends Pick<ClasseAnnee, 'id' | 'nom' | 'niveau'>>(niveau: string | null, anciennes: T[], annotations: ReadonlyMap<string, number>): { memeNiveau: T[]; autres: T[] } {
  const n = (c: T) => annotations.get(c.id) ?? 0
  const parNom = (a: T, b: T) => a.nom.localeCompare(b.nom, 'fr', { numeric: true })
  const memeNiveau = niveau ? anciennes.filter((c) => c.niveau === niveau).sort((a, b) => n(b) - n(a) || parNom(a, b)) : []
  const autres = anciennes.filter((c) => !memeNiveau.includes(c)).sort(parNom)
  return { memeNiveau, autres }
}

/** Ancienne classe proposée d'office : celle du MÊME niveau qui a le plus d'annotations (au moins une), sinon aucune. */
export function annotationsProposees(niveau: string | null, anciennes: Pick<ClasseAnnee, 'id' | 'nom' | 'niveau'>[], annotations: ReadonlyMap<string, number>): string | null {
  const premiere = anciennesPourAnnotations(niveau, anciennes, annotations).memeNiveau[0]
  return premiere && (annotations.get(premiere.id) ?? 0) > 0 ? premiere.id : null
}

/** Nombre de chapitres annotés par classe, d'après les lignes du compte (`classe_cle`, chapitre) et les clés de ce
 * navigateur (`niveau/slug@<id>`) ; un même chapitre n'est compté qu'une fois. */
export function compterAnnotations(lignes: { classe_cle: string; chapitre: string }[], clesLocales: string[]): Map<string, number> {
  const parClasse = new Map<string, Set<string>>()
  const ajouter = (classe: string, chapitre: string) => {
    if (!classe) return
    const s = parClasse.get(classe) ?? new Set<string>()
    s.add(chapitre)
    parClasse.set(classe, s)
  }
  // « Ma préparation » (26/12/2026, `…--preparation`, classe NULL) : jamais un chapitre ni une classe.
  for (const l of lignes) if (!estChapitrePreparation(l.chapitre)) ajouter(l.classe_cle, l.chapitre)
  for (const k of clesLocales) {
    const r = /^([a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*)@([0-9a-f-]{36})$/i.exec(k)
    if (r && !estChapitrePreparation(r[1])) ajouter(r[2], r[1])
  }
  return new Map([...parClasse.entries()].map(([k, v]) => [k, v.size]))
}

/* ----------------------------------------------------------------------- nouvelles classes */

export interface LigneNouvelleClasse {
  /** Identifiant de la ligne dans le formulaire. */
  cle: string
  nom: string
  niveau: string | null
  ecole_id: string
  /** Ancienne classe dont on reprend les annotations ; `null` = aucune. */
  annotationsDe: string | null
  /** Faux tant que le professeur n'a pas choisi lui-même (la proposition suit alors le niveau). */
  annotationsChoisies: boolean
}

export const NOM_CLASSE_MAX = 40
export const nomNormalise = (nom: string): string => nom.trim().replace(/\s+/g, ' ').toLowerCase()

/**
 * Erreurs des lignes de nouvelles classes : nom manquant / trop long, école manquante, même nom qu'une classe qui RESTE
 * active dans la même école (une classe archivée ne compte pas : index partiel de 0024), deux lignes au même nom dans la
 * même école. Lignes entièrement vides : ignorées (pas d'erreur, pas de classe).
 */
export function erreursNouvellesClasses(lignes: LigneNouvelleClasse[], restantes: Pick<ClasseAnnee, 'nom' | 'ecole_id'>[]): Map<string, string> {
  const erreurs = new Map<string, string>()
  const vues = new Map<string, string>()
  for (const l of lignes) {
    const t = l.nom.trim()
    if (t === '') {
      if (l.niveau) erreurs.set(l.cle, 'Nom de la classe manquant (exemple : « 4Gb »).')
      continue
    }
    if (t.length > NOM_CLASSE_MAX) erreurs.set(l.cle, `Nom trop long : ${NOM_CLASSE_MAX} caractères au plus.`)
    else if (!l.ecole_id) erreurs.set(l.cle, 'Choisissez une école.')
    else if (restantes.some((c) => c.ecole_id === l.ecole_id && nomNormalise(c.nom) === nomNormalise(t))) erreurs.set(l.cle, `Une classe « ${t} » reste dans vos classes : archivez-la à l’étape 1 ou choisissez un autre nom.`)
    else {
      const cle = `${l.ecole_id}|${nomNormalise(t)}`
      if (vues.has(cle)) erreurs.set(l.cle, `Deux nouvelles classes s’appellent « ${t} » dans la même école.`)
      else vues.set(cle, l.cle)
    }
  }
  return erreurs
}

/** Lignes à créer (non vides). */
export const lignesACreer = (lignes: LigneNouvelleClasse[]): LigneNouvelleClasse[] => lignes.filter((l) => l.nom.trim() !== '')
