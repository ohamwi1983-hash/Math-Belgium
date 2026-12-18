/**
 * Nom des documents enregistrés (17/12/2026, demande du professeur : « le titre ne correspond pas spécialement au nom du
 * fichier sauvegardé » ; nom « numéro – classe – titre » ; numéro AUTOMATIQUE). Module PUR et LÉGER (aucun React, aucun
 * Supabase) : importé par le panneau de conception, Mes documents, la carte « Nom des documents enregistrés » de « Mon
 * profil » et les téléchargements.
 *
 * - Le TITRE est imprimé sur le document ; le NOM est celui de l'enregistrement (Mes documents, `plans.titre`) et des
 *   fichiers téléchargés. Le nom est proposé d'office (`composerNom`) d'après le FORMAT du professeur (`FormatNom`,
 *   réglable dans « Mon profil », `carnet_reglages.nom_documents` — migration 0025 facultative) ; il reste modifiable.
 * - Numéro du document : `PlanDocument.numeroDocument` (clé FACULTATIVE de `plans.contenu`, aucune migration). Numéro
 *   automatique = plus grand numéro déjà pris + 1 (`prochainNumero`). Un ancien document (sans la clé) n'a pas de numéro
 *   et n'en reçoit pas tout seul ; son nom reste.
 */

export type ElementNom = 'numero' | 'classe' | 'titre' | 'date' | 'type' | 'chapitre'
export type SeparateurNom = '–' | '-' | '_'

export interface FormatNom {
  /** Éléments dans leur ordre ; le titre y est toujours (sinon deux documents porteraient le même nom). */
  elements: ElementNom[]
  separateur: SeparateurNom
}

export const ELEMENTS_NOM: { id: ElementNom; libelle: string; exemple: string; aide: string }[] = [
  { id: 'numero', libelle: 'Numéro', exemple: '07', aide: 'numéro automatique, dans l’ordre de création de vos documents' },
  { id: 'classe', libelle: 'Classe', exemple: '4e B', aide: 'classe de Mes classes choisie en haut du panneau' },
  { id: 'titre', libelle: 'Titre', exemple: 'Interro trigonométrie', aide: 'titre imprimé sur le document (toujours présent)' },
  { id: 'date', libelle: 'Date du document', exemple: '2026-12-17', aide: 'date choisie en haut du panneau, écrite année-mois-jour (se range dans l’ordre)' },
  { id: 'type', libelle: 'Type de document', exemple: 'Évaluation', aide: 'évaluation, examen, feuille d’exercices, remédiation' },
  { id: 'chapitre', libelle: 'Chapitre', exemple: 'Trigonométrie', aide: 'titre court du chapitre (ou « 3 chapitres »)' },
]

export const SEPARATEURS_NOM: { id: SeparateurNom; libelle: string }[] = [
  { id: '–', libelle: 'tiret « – » entouré d’espaces' },
  { id: '-', libelle: 'trait d’union « - » entouré d’espaces' },
  { id: '_', libelle: 'tiret bas « _ » sans espace' },
]

export const FORMAT_NOM_DEFAUT: FormatNom = { elements: ['numero', 'classe', 'titre'], separateur: '–' }

const IDS = new Set<string>(ELEMENTS_NOM.map((e) => e.id))
const SEPARATEURS = new Set<string>(['–', '-', '_'])

/** Même règle que la contrainte SQL `carnet_reglages_nom_documents_valide` (0025) : objet à exactement deux clés,
 * `elements` = 1 à 6 éléments connus, distincts, dont `titre` ; `separateur` = « – », « - » ou « _ ». */
export function formatNomValide(brut: unknown): brut is FormatNom {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return false
  const b = brut as Record<string, unknown>
  if (Object.keys(b).length !== 2 || !Array.isArray(b.elements) || typeof b.separateur !== 'string') return false
  const el = b.elements as unknown[]
  return el.length >= 1 && el.length <= 6 && el.every((x) => typeof x === 'string' && IDS.has(x)) && new Set(el).size === el.length && el.includes('titre') && SEPARATEURS.has(b.separateur)
}

/** Lecture tolérante (réglage du compte, du navigateur) : illisible → format par défaut. */
export function lireFormatNom(brut: unknown): FormatNom {
  return formatNomValide(brut) ? { elements: [...brut.elements], separateur: brut.separateur } : { ...FORMAT_NOM_DEFAUT, elements: [...FORMAT_NOM_DEFAUT.elements] }
}

export function estFormatNomDefaut(f: FormatNom): boolean {
  return f.separateur === FORMAT_NOM_DEFAUT.separateur && f.elements.join(',') === FORMAT_NOM_DEFAUT.elements.join(',')
}

/** Ce qui sépare deux éléments du nom : « 12 – 4e B », « 12 - 4e B », « 12_4e B ». */
export function jointure(s: SeparateurNom): string {
  return s === '_' ? '_' : ` ${s} `
}

export interface PartiesNom {
  numero?: number | null
  classe?: string | null
  titre: string
  /** AAAA-MM-JJ. */
  date?: string | null
  type?: string | null
  chapitre?: string | null
}

const propre = (t: string | null | undefined) => (t ?? '').replace(/\s+/g, ' ').trim()

/** Nom proposé d'office : les éléments du format dans leur ordre, les éléments vides sautés (pas de classe →
 * « 12 – Interro trigonométrie »). 200 caractères au plus (limite de `plans.titre`). */
export function composerNom(format: FormatNom, p: PartiesNom): string {
  const classe = format.elements.includes('classe') ? propre(p.classe) : ''
  const valeur = (e: ElementNom): string => {
    if (e === 'numero') return p.numero && numeroValide(p.numero) ? numeroTexte(p.numero) : ''
    if (e === 'date') return /^\d{4}-\d{2}-\d{2}$/.test(p.date ?? '') ? (p.date as string) : ''
    if (e === 'titre') return classe ? titreSansClasse(propre(p.titre), classe) : propre(p.titre)
    return propre(p[e])
  }
  const morceaux = format.elements.map(valeur).filter(Boolean)
  return (morceaux.length ? morceaux.join(jointure(format.separateur)) : propre(p.titre) || 'Document').slice(0, 200)
}

/** La classe a sa place dans le nom : retirée du titre quand il la contient comme un mot entier (« Remédiation —
 * Évaluation 4e B — Suites » → « Remédiation — Évaluation — Suites »), jamais si le titre n'est que la classe. */
export function titreSansClasse(titre: string, classe: string): string {
  const echappee = classe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const sans = titre
    .replace(new RegExp(`(^|\\s)${echappee}(?=\\s|$|[,;:])`, 'giu'), '$1')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,;:])/g, '$1')
    .replace(/^\s*[—–-]\s*|\s*[—–-]\s*$/g, '')
    .trim()
  return sans || titre
}

/* ------------------------------------------------------------------------------------------ numéros */

export const NUMERO_MAX = 9999

/** Le numéro tel qu'il s'écrit dans un nom : deux chiffres au moins (« 07 », « 12 », « 123 »), pour que les noms se
 * rangent dans l'ordre (décision du professeur, 18/12/2026). « 7 » et « 07 » se lisent pareil (`numeroDansNom`). */
export function numeroTexte(n: number): string {
  return String(n).padStart(2, '0')
}

export function numeroValide(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= NUMERO_MAX
}

/** Saisie du champ « N° » : « 12 », « n° 12 », « 012 » → 12 ; vide ou illisible → `null` (jamais filtré à la frappe). */
export function lireNumero(saisie: string): number | null {
  const m = /^\s*(?:n\s*°|no\.?|#)?\s*(\d{1,4})\s*$/i.exec(saisie)
  if (!m) return null
  const n = Number(m[1])
  return numeroValide(n) ? n : null
}

const JOINTURES = [' – ', ' — ', ' - ', '_']

/** Premier morceau du nom (coupé à l'un des séparateurs) qui est un nombre entier : « 12 – 4e B – Interro » → 12,
 * « 4e B_12_Interro » → 12. Un trait d'union sans espace ne coupe pas (« 2026-2027 » n'est pas un numéro). */
export function numeroDansNom(nom: string): number | null {
  for (const j of JOINTURES) {
    const morceaux = nom.split(j)
    if (morceaux.length < 2) continue
    for (const m of morceaux) {
      const t = m.trim()
      if (/^\d{1,4}$/.test(t)) return numeroValide(Number(t)) ? Number(t) : null
    }
  }
  return null
}

/** Remplace le numéro `ancien` par `nouveau` dans un nom (le morceau qui vaut exactement `ancien`) ; `null` si le nom
 * ne le contient pas (nom tapé à la main sans numéro). */
export function remplacerNumero(nom: string, ancien: number | null, nouveau: number): string | null {
  if (!ancien) return null
  for (const j of JOINTURES) {
    const morceaux = nom.split(j)
    if (morceaux.length < 2) continue
    // « 7 » (nom d'avant le 18/12/2026) ou « 07 » : même numéro.
    const i = morceaux.findIndex((m) => /^\d{1,4}$/.test(m.trim()) && Number(m.trim()) === ancien)
    if (i >= 0) {
      morceaux[i] = morceaux[i].replace(/\d{1,4}/, numeroTexte(nouveau))
      return morceaux.join(j)
    }
  }
  return null
}

/** Numéro d'un document enregistré : seulement s'il a été créé avec un numéro (`contenu.numeroDocument`) ; le nom
 * l'emporte s'il en porte un (renommé dans Mes documents « 15 – … »). Ancien document : `null`. */
export function numeroDuDocument(titre: string, contenu: { numeroDocument?: unknown } | null | undefined): number | null {
  if (!contenu || !numeroValide(contenu.numeroDocument)) return null
  return numeroDansNom(titre) ?? contenu.numeroDocument
}

/** Numéro automatique d'un nouveau document : plus grand numéro déjà pris + 1 (1 pour le premier). */
export function prochainNumero(documents: { titre: string; contenu: { numeroDocument?: unknown } | null | undefined }[]): number {
  let max = 0
  for (const d of documents) {
    const n = numeroDuDocument(d.titre, d.contenu)
    if (n !== null && n > max) max = n
  }
  return Math.min(max + 1, NUMERO_MAX)
}

/** Nom d'une copie (« Dupliquer », version de rattrapage, « Enregistrer comme nouveau ») qui reçoit un numéro neuf : le
 * numéro du nom est remplacé ; un nom sans numéro (ancien document) le reçoit EN TÊTE quand le format du professeur
 * commence par le numéro, sinon reste tel quel. */
export function nomAvecNumero(nom: string, ancien: number | null, nouveau: number, format?: FormatNom): string {
  const remplace = remplacerNumero(nom, ancien, nouveau)
  if (remplace !== null) return remplace
  if (format && format.elements[0] === 'numero') return `${numeroTexte(nouveau)}${jointure(format.separateur)}${nom}`.slice(0, 200)
  return nom
}

/* ---------------------------------------------------------------------------------- noms de fichiers */

/**
 * Nom de fichier LISIBLE (accents, espaces et tirets gardés : Windows, macOS, Android, iOS et Smartschool les acceptent) :
 * caractères interdits sous Windows (\ / : * ? " < > |) et caractères de contrôle remplacés, espaces regroupés, ni point
 * ni espace en fin (Windows les retire), noms réservés de Windows évités (CON, NUL, COM1…), 150 caractères au plus.
 * NB : dans un Chromium lancé SANS locale UTF-8 (conteneur de test, `LANG` vide), tout nom non ASCII d'un `download`
 * devient « download » — artefact de l'environnement, pas des navigateurs des professeurs ; les tests Playwright se
 * lancent avec `LANG=C.UTF-8`.
 */
export function nomFichierLisible(texte: string): string {
  let t = texte
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
  if (t.length > 150) t = t.slice(0, 150).trim()
  t = t.replace(/[. ]+$/, '')
  if (!t) t = 'document'
  if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(t)) t = `${t}_`
  return t
}

/** « 12 – 4e B – Interro trigonométrie – corrigé » : le nom, puis ce qu'est le fichier (même séparateur que le nom
 * quand on le connaît ; « – » sinon), SANS extension — aussi le `<title>` du document ouvert ou téléchargé, que le
 * navigateur propose comme nom du PDF (« Imprimer / PDF » → « Enregistrer au format PDF »). */
export function titreFichierDocument(nom: string, quoi: string | null, separateur: SeparateurNom = '–'): string {
  const base = nomFichierLisible(nom)
  const suite = quoi ? nomFichierLisible(quoi) : ''
  return `${base}${suite ? `${jointure(separateur)}${suite}` : ''}`
}

/** « 12 – 4e B – Interro trigonométrie – corrigé.pdf ». */
export function nomFichierDocument(nom: string, quoi: string | null, extension: string, separateur: SeparateurNom = '–'): string {
  return `${titreFichierDocument(nom, quoi, separateur)}.${extension.replace(/^\./, '')}`
}

/** Le `<title>` d'un document HTML remplacé (le premier seulement ; un document sans `<title>` reste tel quel). Le corps
 * — donc le titre IMPRIMÉ — ne change pas. */
export function avecTitreHtml(html: string, titre: string): string {
  const echappe = titre.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${echappe}</title>`)
}

/** Ce qu'est un document du panneau ou une copie figée, en clair : « série A – énoncé », « feuille »… — d'après son
 * `type` et sa série (`evaluationLocal.ts::DocumentGenere`). */
export function quoiDuDocument(d: { type: string; serieLettre?: string; suffixe?: string }, separateur: SeparateurNom = '–'): string {
  const libelle: Record<string, string> = {
    enonce: 'énoncé',
    corrige: 'corrigé',
    grille: 'grille de correction',
    amenagee: 'version aménagée',
    feuille: 'feuille',
    blanche: 'interro blanche',
  }
  const quoi = libelle[d.type] ?? (d.suffixe ? d.suffixe.replace(/-/g, ' ') : 'document')
  return d.serieLettre ? `série ${d.serieLettre}${jointure(separateur)}${quoi}` : quoi
}

/* ------------------------------------------------------------------------------------------- tri */

const COLLATION = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' })

/** Tri NATUREL des noms (« 2 » avant « 10 »), sans accents ni casse (« évaluation » = « Evaluation »). */
export function comparerNoms(a: string, b: string): number {
  return COLLATION.compare(a.trim(), b.trim())
}
