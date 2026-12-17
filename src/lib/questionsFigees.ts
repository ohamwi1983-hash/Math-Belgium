/**
 * « Copie figée des questions » (décision du professeur, 02/12/2026) — PUR et LÉGER (aucun générateur,
 * aucun pipeline d'export : testable par esbuild + node, lu par le coffre sans charger le panneau).
 *
 * À l'enregistrement d'un document dans le coffre, on garde, À CÔTÉ du plan (réglages + graines, qui
 * permet toujours « Ouvrir dans le panneau »), le TEXTE EXACT des documents produits par le pipeline
 * (`evaluationLocal.ts::genererDocumentsDepuisPlan` : copie de chaque série, corrigé, grille, aménagée ;
 * examen : les siens ; feuille d'exercices / remédiation : feuille + aménagée). Le coffre les montre et
 * les imprime tels quels : rien n'est recalculé à l'affichage, une mise à jour d'un générateur ne change
 * plus les questions déjà enregistrées.
 *
 * Stockage : table À PART `plans_questions_figees` (migration 0019, une ligne par enregistrement du
 * coffre, « le sien, compte actif » comme `plans`), lue seulement quand la fiche la montre — jamais dans
 * `plans.contenu` : la liste du coffre et du panneau (`listerPlans`) lit TOUS les contenus à chaque
 * ouverture, et le partage entre collègues (0009) copie `contenu` (les documents figés portent l'école
 * et le nom du professeur). Pour rester petit (mesuré : 14,2 Mo de HTML bruts pour une évaluation de
 * 2 séries avec aménagées → ≈ 170 Ko stockés) :
 * 1. le CSS KaTeX autonome (≈ 1,5 Mo par document : toutes les polices en `data:` URI, identique pour
 *    tous les documents du site) n'est PAS gardé — il est remplacé par une marque et remis à l'ouverture
 *    (`obtenirCssKatexAutonome`, mêmes règles que le site ; le HTML des formules, lui, est figé) ;
 * 2. les styles identiques d'un document à l'autre sont gardés UNE fois (`styles`) ;
 * 3. les grosses images `data:` répétées (logo de l'école) sont gardées une fois (`ressources`) ;
 * 4. le tout est compressé (`CompressionStream('gzip')` + base64 ; navigateur sans compression :
 *    texte JSON tel quel, s'il tient).
 * La lecture est TOLÉRANTE : un enregistrement d'avant (sans instantané), une ligne illisible ou la
 * migration absente laissent le plan tel quel (le coffre propose alors « Figer les questions »).
 */

import { nomFichierDocument, quoiDuDocument, type SeparateurNom } from './nomDocument'
/** Marques remplacées au stockage, remises à l'ouverture. */
export const MARQUE_KATEX = '/*__MB_CSS_KATEX__*/'
export const MARQUE_STYLE = '/*__MB_STYLE__*/'
const MARQUE_RESSOURCE = (i: number) => `__MB_RESSOURCE_${i}__`
const MOTIF_RESSOURCE = /__MB_RESSOURCE_(\d+)__/g
/** Image `data:` assez grosse pour valoir d'être gardée une seule fois (logo de l'école…). */
const MOTIF_DATA_URI = /data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{2048,}/g
/** Taille maximale des données stockées (caractères) : `plans_questions_figees.donnees` est limitée à
 * 3 000 000 caractères (0019) ; mesuré : évaluation 2 séries + aménagées ≈ 170 Ko, examen 4 chapitres
 * 2 séries ≈ 610 Ko. */
export const TAILLE_MAX_FIGEES = 2_900_000

export interface DocumentAFiger {
  type: string
  serieLettre?: string
  libelle: string
  suffixe: string
  html: string
}

export interface DocumentFige {
  type: string
  serie?: string
  libelle: string
  suffixe: string
  /** Indice dans `InstantaneQuestions.styles` (-1 : document sans bloc de style reconnu). */
  style: number
  html: string
}

export interface InstantaneQuestions {
  v: 1
  documents: DocumentFige[]
  styles: string[]
  ressources: string[]
}

export type FormatFigees = 'gzip-base64' | 'json'

/** Une ligne de `plans_questions_figees` (sans `plan_id` ni `proprietaire`). */
export interface QuestionsFigeesStockees {
  v: 1
  /** Date ISO de la copie (« Questions figées le … »). */
  figeLe: string
  format: FormatFigees
  /** Libellés des documents, lisibles sans décompresser (fiche, tiroir). */
  documents: { type: string; serie?: string; libelle: string }[]
  donnees: string
}

/* ------------------------------------------------------------------------------------------------
 * Instantané (forme dépliée)
 * ---------------------------------------------------------------------------------------------- */

/** Garde chaque document sans le CSS KaTeX, styles et grosses images en un seul exemplaire. */
export function figerDocuments(docs: DocumentAFiger[], cssKatex: string): InstantaneQuestions {
  const styles: string[] = []
  const ressources: string[] = []
  const documents = docs.map((d): DocumentFige => {
    let html = d.html
    let style = -1
    const debut = html.indexOf('<style>')
    const fin = debut >= 0 ? html.indexOf('</style>', debut) : -1
    if (debut >= 0 && fin > debut) {
      let contenu = html.slice(debut + 7, fin)
      if (cssKatex && contenu.includes(cssKatex)) contenu = remplacerPremier(contenu, cssKatex, MARQUE_KATEX)
      contenu = garderRessources(contenu, ressources)
      style = styles.indexOf(contenu)
      if (style < 0) {
        styles.push(contenu)
        style = styles.length - 1
      }
      html = `${html.slice(0, debut)}<style>${MARQUE_STYLE}${html.slice(fin)}`
    }
    html = garderRessources(html, ressources)
    return { type: d.type, ...(d.serieLettre ? { serie: d.serieLettre } : {}), libelle: d.libelle, suffixe: d.suffixe, style, html }
  })
  return { v: 1, documents, styles, ressources }
}

/** HTML autonome du document `i`, CSS KaTeX remis (celui du site au moment de l'ouverture). */
export function restaurerDocument(inst: InstantaneQuestions, i: number, cssKatex: string): string {
  const d = inst.documents[i]
  if (!d) return ''
  const remettre = (s: string) => s.replace(MOTIF_RESSOURCE, (m, n: string) => inst.ressources[Number(n)] ?? m)
  let html = remettre(d.html)
  if (d.style >= 0 && inst.styles[d.style] !== undefined) {
    const style = remettre(inst.styles[d.style]).split(MARQUE_KATEX).join(cssKatex)
    html = remplacerPremier(html, MARQUE_STYLE, style)
  }
  return html
}

function remplacerPremier(texte: string, cherche: string, par: string): string {
  const i = texte.indexOf(cherche)
  return i < 0 ? texte : texte.slice(0, i) + par + texte.slice(i + cherche.length)
}

function garderRessources(texte: string, ressources: string[]): string {
  return texte.replace(MOTIF_DATA_URI, (uri) => {
    let i = ressources.indexOf(uri)
    if (i < 0) {
      ressources.push(uri)
      i = ressources.length - 1
    }
    return MARQUE_RESSOURCE(i)
  })
}

/* ------------------------------------------------------------------------------------------------
 * Compression (gzip + base64, repli JSON)
 * ---------------------------------------------------------------------------------------------- */

export function compressionDisponible(): boolean {
  return typeof CompressionStream === 'function' && typeof Response === 'function' && typeof Blob === 'function'
}

export function decompressionDisponible(): boolean {
  return typeof DecompressionStream === 'function' && typeof Response === 'function' && typeof Blob === 'function'
}

function octetsVersBase64(octets: Uint8Array): string {
  let binaire = ''
  const pas = 0x8000
  for (let i = 0; i < octets.length; i += pas) binaire += String.fromCharCode(...octets.subarray(i, i + pas))
  return btoa(binaire)
}

function base64VersOctets(b64: string): Uint8Array {
  const binaire = atob(b64)
  const octets = new Uint8Array(binaire.length)
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i)
  return octets
}

export async function gzipBase64(texte: string): Promise<string> {
  const flux = new Blob([texte]).stream().pipeThrough(new CompressionStream('gzip'))
  return octetsVersBase64(new Uint8Array(await new Response(flux).arrayBuffer()))
}

export async function gunzipBase64(b64: string): Promise<string> {
  const octets = base64VersOctets(b64)
  const flux = new Blob([octets as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(flux).text()
}

export type ResultatEncodage = { ok: true; figees: QuestionsFigeesStockees; taille: number } | { ok: false; raison: 'trop-gros'; taille: number }

/** Instantané → valeur à stocker (gzip si possible, sinon JSON). Trop gros → `ok: false` (le plan
 * s'enregistre alors sans l'instantané, et le site le dit). */
export async function encoderQuestionsFigees(inst: InstantaneQuestions, figeLe: string, options: { compression?: boolean } = {}): Promise<ResultatEncodage> {
  const json = JSON.stringify(inst)
  const compresser = (options.compression ?? true) && compressionDisponible()
  let format: FormatFigees = 'json'
  let donnees = json
  if (compresser) {
    try {
      donnees = await gzipBase64(json)
      format = 'gzip-base64'
    } catch {
      donnees = json
      format = 'json'
    }
  }
  const documents = inst.documents.map((d) => ({ type: d.type, ...(d.serie ? { serie: d.serie } : {}), libelle: d.libelle }))
  const figees: QuestionsFigeesStockees = { v: 1, figeLe, format, documents, donnees }
  const taille = JSON.stringify(figees).length
  if (taille > TAILLE_MAX_FIGEES) return { ok: false, raison: 'trop-gros', taille }
  return { ok: true, figees, taille }
}

export type ResultatDecodage = { ok: true; instantane: InstantaneQuestions } | { ok: false; raison: 'navigateur' | 'illisible' }

/** Valeur stockée → instantané ; jamais d'exception. */
export async function decoderQuestionsFigees(f: QuestionsFigeesStockees): Promise<ResultatDecodage> {
  let json: string
  if (f.format === 'gzip-base64') {
    if (!decompressionDisponible()) return { ok: false, raison: 'navigateur' }
    try {
      json = await gunzipBase64(f.donnees)
    } catch {
      return { ok: false, raison: 'illisible' }
    }
  } else json = f.donnees
  try {
    const inst = lireInstantane(JSON.parse(json))
    return inst ? { ok: true, instantane: inst } : { ok: false, raison: 'illisible' }
  } catch {
    return { ok: false, raison: 'illisible' }
  }
}

function estObjet(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function lireInstantane(v: unknown): InstantaneQuestions | null {
  if (!estObjet(v) || v.v !== 1 || !Array.isArray(v.documents) || !Array.isArray(v.styles)) return null
  const styles = v.styles.filter((s): s is string => typeof s === 'string')
  if (styles.length !== v.styles.length) return null
  const ressources = Array.isArray(v.ressources) ? v.ressources.filter((s): s is string => typeof s === 'string') : []
  const documents: DocumentFige[] = []
  for (const d of v.documents) {
    if (!estObjet(d) || typeof d.html !== 'string' || typeof d.type !== 'string' || typeof d.libelle !== 'string') return null
    const style = typeof d.style === 'number' && Number.isInteger(d.style) && d.style < styles.length ? d.style : -1
    documents.push({
      type: d.type,
      ...(typeof d.serie === 'string' && d.serie ? { serie: d.serie } : {}),
      libelle: d.libelle,
      suffixe: typeof d.suffixe === 'string' ? d.suffixe : d.type,
      style,
      html: d.html,
    })
  }
  return documents.length > 0 ? { v: 1, documents, styles, ressources } : null
}

/** Lecture tolérante d'une ligne de `plans_questions_figees` (`null` si mal formée). */
export function lireQuestionsFigees(v: unknown): QuestionsFigeesStockees | null {
  if (!estObjet(v) || v.v !== 1 || typeof v.figeLe !== 'string' || typeof v.donnees !== 'string' || !v.donnees) return null
  if (v.format !== 'gzip-base64' && v.format !== 'json') return null
  if (Number.isNaN(Date.parse(v.figeLe))) return null
  const documents = Array.isArray(v.documents)
    ? v.documents.filter(estObjet).map((d) => ({ type: String(d.type ?? ''), ...(typeof d.serie === 'string' && d.serie ? { serie: d.serie } : {}), libelle: String(d.libelle ?? '') }))
    : []
  return { v: 1, figeLe: v.figeLe, format: v.format, documents, donnees: v.donnees }
}

/* ------------------------------------------------------------------------------------------------
 * Affichage (coffre)
 * ---------------------------------------------------------------------------------------------- */

const NOMS_TYPES: Record<string, string> = {
  enonce: 'Copie',
  corrige: 'Corrigé',
  grille: 'Grille',
  amenagee: 'Aménagée',
  feuille: 'Feuille',
  blanche: 'Évaluation blanche',
}
const ORDRE_TYPES = ['enonce', 'feuille', 'blanche', 'corrige', 'grille', 'amenagee']

/** Nom court d'un document (onglet). */
export function nomTypeDocument(type: string): string {
  return NOMS_TYPES[type] ?? type
}

/** Séries présentes (dans l'ordre), `''` pour un document sans série (feuille d'exercices). */
export function seriesFigees(docs: { serie?: string }[]): string[] {
  const s: string[] = []
  for (const d of docs) {
    const x = d.serie ?? ''
    if (!s.includes(x)) s.push(x)
  }
  return s
}

/** Indices des documents d'une série, copie d'abord, puis corrigé, grille, aménagée. */
export function documentsDeLaSerie(docs: { type: string; serie?: string }[], serie: string): number[] {
  return docs
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => (d.serie ?? '') === serie)
    .sort((a, b) => rangType(a.d.type) - rangType(b.d.type) || a.i - b.i)
    .map(({ i }) => i)
}

function rangType(t: string): number {
  const r = ORDRE_TYPES.indexOf(t)
  return r < 0 ? ORDRE_TYPES.length : r
}

/** Document montré d'office : la copie de la série A (ou le premier document). */
export function documentParDefaut(docs: { type: string; serie?: string }[]): number {
  const series = seriesFigees(docs)
  return series.length ? (documentsDeLaSerie(docs, series[0])[0] ?? 0) : 0
}

/** Nom du fichier d'une copie figée téléchargée depuis Mes documents (17/12/2026) : même règle que les fichiers du
 * panneau — le nom du document, puis ce qu'est le fichier (« 12 – 4e B – Interro – série B – version aménagée.html »),
 * accents gardés, caractères interdits remplacés (`nomDocument.ts::nomFichierDocument`). Avant : nom ASCII
 * (« interro-serie-b-amenagee.html ») — l'accent « perdu » venait du Chromium de test sans locale UTF-8, pas des
 * navigateurs des professeurs. */
export function nomFichierFige(titre: string, doc: { type: string; serie?: string; suffixe: string }, separateur: SeparateurNom = '–'): string {
  return nomFichierDocument(titre, quoiDuDocument({ type: doc.type, serieLettre: doc.serie, suffixe: doc.suffixe }, separateur), 'html', separateur)
}
