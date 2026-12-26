/**
 * Annotations de projection PAR CLASSE et gardées dans le compte du professeur (09/12/2026, migration 0020) —
 * logique PURE (aucun React, aucun appel réseau, aucun stockage : testable par esbuild + node).
 *
 * - Clé de conservation (navigateur ET compte) : `<niveau>/<slug>` pour « Sans classe » — EXACTEMENT la clé d'avant,
 *   les annotations déjà gardées y restent et sont relues à l'identique — et `<niveau>/<slug>@<id de la classe>` pour
 *   une classe du carnet.
 * - Empreinte du CONTENU (pages, pages blanches, vues, fond, exercices ; jamais `maj`) : c'est elle qui dit « changé
 *   depuis la dernière synchronisation », pas l'heure (chaque fenêtre réenregistre la même chose en deux écrans).
 * - Décision au lancement / après un envoi refusé (`decider`) : rien, prendre le compte, envoyer, ou CONFLIT (les deux
 *   ont changé depuis la dernière synchronisation : deux navigateurs utilisés sans connexion). En conflit, on garde
 *   le plus récent et l'autre est mis de côté (jamais perdu en silence) : le professeur choisit.
 * - Encodage : gzip + base64 (`CompressionStream`), repli JSON ; taille bornée (2 Mo, comme la table).
 * - Classe proposée au lancement : celle de l'heure en cours (horaire), sinon la dernière choisie pour ce chapitre,
 *   sinon « Sans classe ».
 */
import { lireChoixPages, type ChoixPagesPublie } from './choixPages'
import type { DonneesAnnotations } from './annotations'
import { chapitrePreparation, estClassePreparation } from './preparation'
import { compressionDisponible, decompressionDisponible, gunzipBase64, gzipBase64 } from '../questionsFigees'

export type ChapitreCle = { levelSlug: string; slug: string }

/** Clé de conservation : `<niveau>/<slug>` (« Sans classe », comme avant) ou `<niveau>/<slug>@<id classe>`. */
export function cleConservation(chapitre: ChapitreCle, classeId: string | null | undefined): string {
  // « Ma préparation » (26/12/2026) : sentinelle du mode préparation → `<niveau>/<slug>--preparation`.
  if (estClassePreparation(classeId)) return chapitrePreparation(chapitre)
  const base = `${chapitre.levelSlug}/${chapitre.slug}`
  return classeId ? `${base}@${classeId}` : base
}

/** Id de classe plausible (uuid) : sinon « Sans classe » (une adresse trafiquée ne fabrique pas de clé bizarre). */
export function classeIdValide(id: unknown): id is string {
  return typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
}

/** Comme `enregistrerAnnotations` : rien d'écrit (pages, pages blanches, exercices) = rien de gardé. */
export function estVide(d: Pick<DonneesAnnotations, 'pages' | 'blanches'> & Partial<Pick<DonneesAnnotations, 'exercices'>> | null | undefined): boolean {
  return !d || (d.pages.length === 0 && Object.keys(d.blanches).length === 0 && Object.keys(d.exercices ?? {}).length === 0)
}

export const EMPREINTE_VIDE = 'vide'

/** cyrb53 (non cryptographique, 53 bits) : assez pour reconnaître « même contenu ». */
function hachage(texte: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < texte.length; i++) {
    const c = texte.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

/** Empreinte du contenu (sans `maj`) ; `EMPREINTE_VIDE` quand rien n'est écrit. */
export function empreinte(d: DonneesAnnotations | null | undefined): string {
  if (!d || estVide(d)) return EMPREINTE_VIDE
  // Écrans du générateur figés (10/12/2026) : comptés seulement s'ils sont là — une séance sans eux garde son empreinte d'avant.
  return hachage(JSON.stringify([d.pages, d.blanches, d.vues, d.fond, d.exercices ?? null, ...(d.ecrans && Object.keys(d.ecrans).length ? [d.ecrans] : [])]))
}

/** Ce que le navigateur retient de la dernière synchronisation réussie d'une clé. */
export interface MetaSynchro {
  /** Version de la ligne du compte à ce moment-là (null : jamais envoyée). */
  version: number | null
  /** Empreinte du contenu alors commun au navigateur et au compte. */
  empreinte: string
}

export function lireMeta(brut: unknown): MetaSynchro | null {
  if (!brut || typeof brut !== 'object') return null
  const m = brut as Partial<MetaSynchro>
  if (typeof m.empreinte !== 'string') return null
  return { version: typeof m.version === 'number' && Number.isInteger(m.version) && m.version >= 1 ? m.version : null, empreinte: m.empreinte }
}

/** Version du compte, déjà décodée (`donnees` null : illisible sur ce navigateur). */
export interface VersionCompte {
  version: number
  /** Heure du serveur (ms). */
  maj: number
  donnees: DonneesAnnotations | null
}

export type Decision =
  | { action: 'rien' }
  /** Le compte est plus récent : il remplace le navigateur. */
  | { action: 'compte' }
  /** Le navigateur a changé (ou le compte n'a rien) : on envoie. */
  | { action: 'envoyer' }
  /** Les deux ont changé : `garder` = le plus récent (affiché), l'autre est mis de côté et proposé. */
  | { action: 'conflit'; garder: 'navigateur' | 'compte' }

/**
 * Décision de synchronisation d'une clé. `local` : ce que garde ce navigateur (`maj` = dernier enregistrement) ;
 * `meta` : la dernière synchronisation réussie (null : jamais) ; `compte` : la ligne du compte (null : aucune).
 */
export function decider(local: DonneesAnnotations | null, meta: MetaSynchro | null, compte: VersionCompte | null): Decision {
  const eL = empreinte(local)
  if (!compte) return eL === EMPREINTE_VIDE ? { action: 'rien' } : { action: 'envoyer' }
  // Version du compte illisible ici (navigateur sans décompression) : on ne touche à rien, jamais d'écrasement.
  if (!compte.donnees) return { action: 'rien' }
  const eC = empreinte(compte.donnees)
  if (eL === eC) return { action: 'rien' }
  const localChange = meta ? eL !== meta.empreinte : eL !== EMPREINTE_VIDE
  const compteChange = meta ? compte.version !== meta.version || eC !== meta.empreinte : true
  if (!localChange) return { action: 'compte' }
  if (!compteChange) return { action: 'envoyer' }
  const majLocale = local?.maj ?? 0
  return { action: 'conflit', garder: majLocale > compte.maj ? 'navigateur' : 'compte' }
}

// ---------- encodage ----------

/** Taille maximale d'une ligne (caractères après compression) : `projection_annotations.donnees` ≤ 2 Mo (0020). */
export const TAILLE_MAX_COMPTE = 2 * 1024 * 1024
/** `fetch(…, { keepalive: true })` : 64 Ko au plus pour TOUTES les requêtes en cours d'une page qui se ferme. */
export const TAILLE_MAX_SORTIE = 60_000

export type FormatCompte = 'gzip-base64' | 'json'
export interface Encodage {
  format: FormatCompte
  donnees: string
  taille: number
}

export async function encoderAnnotations(d: DonneesAnnotations, options: { compression?: boolean } = {}): Promise<Encodage> {
  const json = JSON.stringify(d)
  if ((options.compression ?? true) && compressionDisponible()) {
    try {
      const donnees = await gzipBase64(json)
      return { format: 'gzip-base64', donnees, taille: donnees.length }
    } catch {
      // repli JSON ci-dessous
    }
  }
  return { format: 'json', donnees: json, taille: json.length }
}

/** Encodage synchrone (JSON) : sortie de page (`pagehide`), quand l'encodage compressé n'est pas prêt. */
export function encoderJson(d: DonneesAnnotations): Encodage {
  const json = JSON.stringify(d)
  return { format: 'json', donnees: json, taille: json.length }
}

/** Valeur du compte → texte JSON ; `null` si illisible (ou navigateur sans décompression). Jamais d'exception. */
export async function decoderTexte(format: string, donnees: string): Promise<string | null> {
  if (format === 'json') return donnees
  if (format !== 'gzip-base64' || !decompressionDisponible()) return null
  try {
    return await gunzipBase64(donnees)
  } catch {
    return null
  }
}

/** « 1,4 Mo », « 85 Ko ». */
export function tailleLisible(octets: number): string {
  if (octets >= 1024 * 1024) return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
  return `${Math.max(1, Math.round(octets / 1024))} Ko`
}

// ---------- classe proposée ----------

export interface ClasseCarnet {
  id: string
  nom: string
  niveau: string | null
}

/** Classes proposées pour un chapitre : celles de son ANNÉE (`niveau` = levelSlug), par nom. */
export function classesDeLAnnee(classes: ClasseCarnet[], niveau: string): ClasseCarnet[] {
  return classes.filter((c) => c.niveau === niveau).sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true }))
}

/**
 * Classe proposée au lancement : la classe de l'heure en cours (`classeDeLHeure`, même logique que « Matière vue
 * proposée »), sinon la dernière choisie pour ce chapitre (si elle existe encore parmi les classes de l'année), sinon
 * « Sans classe » (null). `derniere` = 'aucune' : « Sans classe » choisi explicitement la dernière fois.
 */
export function classeProposee(p: { classes: ClasseCarnet[]; niveau: string; classeDeLHeure: string | null; derniere: string | null }): string | null {
  const annee = classesDeLAnnee(p.classes, p.niveau)
  if (p.classeDeLHeure && annee.some((c) => c.id === p.classeDeLHeure)) return p.classeDeLHeure
  if (p.derniere && p.derniere !== 'aucune' && annee.some((c) => c.id === p.derniere)) return p.derniere
  return null
}

// ---------- publications (« Cours projetés ») ----------

/** Taille maximale du PDF stocké (seau `projections`, 0020). */
export const TAILLE_MAX_PDF = 15 * 1024 * 1024
/** Durée de l'URL signée du PDF (renouvelée par la page des élèves du carnet). */
export const DUREE_URL_PDF_JOURS = 365
/** Renouveler l'URL signée quand il lui reste moins que ceci. */
export const RENOUVELER_URL_PDF_JOURS = 60

/** Chemin du PDF dans le seau : `<prof>/<classe>/<publication>.pdf` (imposé par la base). */
export const cheminPdf = (prof: string, classe: string, publication: string) => `${prof}/${classe}/${publication}.pdf`

/** Date du jour à Bruxelles (`AAAA-MM-JJ`), comme la colonne `jour` (défaut de la base). */
export function jourBruxelles(instant: number): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(instant))
  } catch {
    const d = new Date(instant)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
}

export interface CoursProjete {
  id: string
  /** `<niveau>/<slug>`. */
  chapitre: string
  titre: string
  /** `AAAA-MM-JJ`. */
  jour: string
  publieLe: string
  pdf: boolean
}

/** Lecture tolérante de la liste renvoyée par `lire_cours_projetes` (ou lue par le professeur). */
export function lireCoursProjetes(brut: unknown): CoursProjete[] {
  if (!Array.isArray(brut)) return []
  const res: CoursProjete[] = []
  for (const x of brut) {
    if (!x || typeof x !== 'object') continue
    const c = x as Record<string, unknown>
    if (!classeIdValide(c.id) || typeof c.chapitre !== 'string' || !/^[a-z0-9][a-z0-9-]{0,19}\/[a-z0-9][a-z0-9-]{0,79}$/.test(c.chapitre)) continue
    if (typeof c.jour !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(c.jour)) continue
    res.push({
      id: c.id,
      chapitre: c.chapitre,
      titre: typeof c.titre === 'string' ? c.titre.slice(0, 200) : '',
      jour: c.jour,
      publieLe: typeof c.publie_le === 'string' ? c.publie_le : '',
      pdf: c.pdf === true || (typeof c.pdf_url === 'string' && c.pdf_url.length > 0),
    })
  }
  return res.sort((a, b) => (a.jour === b.jour ? b.publieLe.localeCompare(a.publieLe) : b.jour.localeCompare(a.jour)))
}

/** Liste groupée par chapitre (chapitre du cours le plus récent d'abord), cours du plus récent au plus ancien. */
export function coursParChapitre(cours: CoursProjete[]): { chapitre: string; titre: string; cours: CoursProjete[] }[] {
  const groupes: { chapitre: string; titre: string; cours: CoursProjete[] }[] = []
  for (const c of lireTrie(cours)) {
    let g = groupes.find((x) => x.chapitre === c.chapitre)
    if (!g) {
      g = { chapitre: c.chapitre, titre: c.titre, cours: [] }
      groupes.push(g)
    }
    g.cours.push(c)
  }
  return groupes
}

const lireTrie = (cours: CoursProjete[]) => [...cours].sort((a, b) => (a.jour === b.jour ? b.publieLe.localeCompare(a.publieLe) : b.jour.localeCompare(a.jour)))

/** Points et contenus projetés gardés avec la publication (pour refaire les MÊMES diapos chez l'élève). */
export interface ChoixPublie {
  etapes: string[]
  inclure: string[]
  /** « Choisir les pages à partager » (13/12/2026, aucune migration : `choix` est un objet jsonb libre ≤ 8 000 octets) :
   * pages retirées (`sauf`) ou gardées (`seulement`), la liste la plus courte ; absente = tout (publication d'avant). */
  pages?: ChoixPagesPublie
}

export function lireChoixPublie(brut: unknown): ChoixPublie | null {
  if (!brut || typeof brut !== 'object') return null
  const c = brut as Partial<ChoixPublie>
  const ok = (l: unknown): l is string[] => Array.isArray(l) && l.length <= 80 && l.every((x) => typeof x === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(x))
  if (!ok(c.etapes) || !ok(c.inclure)) return null
  // Clé `pages` abîmée : ignorée (tout est affiché ; les annotations retirées ne sont de toute façon pas dans la copie).
  const pages = lireChoixPages((c as { pages?: unknown }).pages)
  return { etapes: c.etapes, inclure: c.inclure, ...(pages ? { pages } : {}) }
}
