import type { Block, ChapterContent } from '../content/types'
import { blocActuel, carteActuelle, pointActuel } from './correspondancePoints'

/**
 * Corrections du texte des chapitres par l'administrateur (« mode correction », migration 0018) — LOGIQUE PURE.
 *
 * Une correction vise UN texte du chapitre par une **cible** (chemin dans les données, en coordonnées du CODE :
 * les corrections ne déplacent jamais rien) et porte l'**empreinte** du texte d'origine. Elle est appliquée UNE
 * fois aux données du chapitre avant l'affichage (`appliquerCorrections`) : cours, Réviser, voix, projection et
 * exports suivent d'office. Si le code a changé (empreinte différente), la correction est cherchée ailleurs dans le
 * même conteneur (même texte d'origine déplacé) puis, à défaut, **mise de côté** — jamais elle n'écrase un texte
 * nouveau. Si le code contient déjà le texte corrigé, elle est **intégrée** (plus rien à faire).
 *
 * Grammaire des cibles (segments séparés par « / ») :
 * - conteneur : `lede`, `intro`, `s:<id de section>`, `recap`, `formulaire`, `lexique:<mot>` ;
 * - texte : `s:<id>/blocks/3/text`, `s:<id>/blocks/3/items/1`, `s:<id>/blocks/2/steps/0/text`,
 *   `s:<id>/blocks/2/result/text`, `s:<id>/blocks/5/blocks/1/text` (exemple libre), `s:<id>/essentiel/0`,
 *   `s:<id>/enTroisPhrases/1`, `s:<id>/cartes/0/reponse`, `s:<id>/utilise/0/rappel`, `intro/blocks/0/text`,
 *   `recap/items/2`, `recap/checklist/items/1`, `recap/forward`, `formulaire/groups/0/formulas/1/condition`,
 *   `lexique:<mot>/definition`, `lexique:<mot>/exemple`, `lede` ;
 * - paragraphe ajouté (nature `ajout`) : `<blocs>/apres/<i>/<n>` — après le bloc d'indice `i` (−1 = au début)
 *   d'une liste de blocs de premier niveau (`s:<id>/blocks` ou `intro/blocks`), `n` = rang (1, 2…) ;
 * - bloc masqué (nature `masquer`) : `<blocs>/<i>/masque`.
 *
 * Textes seulement (décision du 01/12/2026) : titres de points, libellés, badges (clés des énoncés), figures,
 * tableaux, cartes d'entraînement, ateliers et générateurs restent dans le code.
 */

export type NatureCorrection = 'texte' | 'ajout' | 'masquer'

/** Version en vigueur, telle que la lit tout le monde (`corrections_chapitre`). */
export interface CorrectionPublique {
  id: string
  cible: string
  nature: NatureCorrection
  empreinte: string
  /** Texte corrigé / paragraphe ajouté (RichText) ; pour `masquer` : 'oui' ou 'non'. */
  valeur: string
  cree_le: string
}

/** Une version complète (historique, administrateur seulement). `valeur` NULL = retour à l'origine. */
export interface VersionCorrection {
  id: string
  niveau: string
  chapitre: string
  cible: string
  nature: NatureCorrection
  empreinte: string
  origine: string | null
  valeur: string | null
  etat: 'active' | 'integree'
  auteur: string | null
  cree_le: string
}

/** Correction qui n'a pas pu être appliquée : le texte d'origine n'est plus dans le code. */
export interface CorrectionMiseDeCote {
  correction: CorrectionPublique
  /** Texte actuel du code à la cible (s'il existe encore), pour comparer. */
  texteActuel: string | null
}

/** Ce que l'administrateur doit savoir d'un bloc affiché (mode correction). */
export interface MetaBloc {
  /** Chemin du bloc en coordonnées du code (`s:<id>/blocks/3`) ; pour un paragraphe ajouté : sa cible d'ajout. */
  chemin: string
  /** Paragraphe ajouté par une correction (pas dans le code). */
  ajout?: boolean
  /** Bloc masqué aux élèves (montré grisé à l'administrateur). */
  masque?: boolean
}

export interface ResultatCorrections {
  chapitre: ChapterContent
  /** Corrections appliquées (cible d'origine → cible réelle, différente si le texte a été retrouvé ailleurs). */
  appliquees: { correction: CorrectionPublique; cibleReelle: string }[]
  misesDeCote: CorrectionMiseDeCote[]
  /** Corrections dont le texte est déjà dans le code (« Intègre mes corrections » fait). */
  integrees: CorrectionPublique[]
}

// ---------------------------------------------------------------------------------------------------------------
// Empreinte
// ---------------------------------------------------------------------------------------------------------------

/** Empreinte d'un texte d'origine : FNV-1a 32 bits (UTF-16), préfixée par la version de l'algorithme. */
export function empreinteTexte(texte: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return 'f1:' + h.toString(16).padStart(8, '0')
}

/** Empreinte d'un bloc entier (ancre d'un ajout, bloc masqué) : son JSON (les fonctions des figures sont ignorées). */
export function empreinteBloc(bloc: unknown): string {
  return empreinteTexte(JSON.stringify(bloc) ?? '')
}

// ---------------------------------------------------------------------------------------------------------------
// Chemins
// ---------------------------------------------------------------------------------------------------------------

type Objet = Record<string, unknown>

function estObjet(v: unknown): v is Objet {
  return typeof v === 'object' && v !== null
}

/** Découpe une cible en conteneur + segments. */
export function decouperCible(cible: string): { conteneur: string; segments: string[] } {
  const [conteneur, ...segments] = cible.split('/')
  return { conteneur, segments }
}

/** Objet racine d'un conteneur dans le chapitre (`s:<id>` → la section…), ou `undefined`. */
function racineConteneur(chapitre: ChapterContent, conteneur: string): unknown {
  if (conteneur === 'lede') return chapitre
  if (conteneur === 'intro') return chapitre.intro
  if (conteneur === 'recap') return chapitre.recap
  if (conteneur === 'formulaire') return chapitre.formulaire
  if (conteneur.startsWith('s:')) return chapitre.sections.find((s) => s.id === conteneur.slice(2))
  if (conteneur.startsWith('lexique:')) return chapitre.lexique?.find((m) => m.mot === conteneur.slice(8))
  return undefined
}

function segmentsReels(conteneur: string, segments: string[]): string[] {
  return conteneur === 'lede' ? ['lede', ...segments] : segments
}

/** Valeur à une cible (texte, bloc, liste…), ou `undefined`. */
export function lireCible(chapitre: ChapterContent, cible: string): unknown {
  const { conteneur, segments } = decouperCible(cible)
  let v: unknown = racineConteneur(chapitre, conteneur)
  for (const s of segmentsReels(conteneur, segments)) {
    if (!estObjet(v)) return undefined
    v = Array.isArray(v) ? v[Number(s)] : v[s]
  }
  return v
}

/** Texte à une cible (chaîne seulement). */
export function lireTexte(chapitre: ChapterContent, cible: string): string | null {
  const v = lireCible(chapitre, cible)
  return typeof v === 'string' ? v : null
}

function copier<T>(v: T): T {
  return (Array.isArray(v) ? [...v] : { ...(v as object) }) as T
}

/** Copie sur écriture : renvoie un NOUVEAU chapitre où la chaîne à `cible` vaut `valeur` (le reste est partagé). */
function avecTexte(chapitre: ChapterContent, cible: string, valeur: string): ChapterContent {
  const { conteneur, segments } = decouperCible(cible)
  const poser = (racine: unknown, segs: string[]): unknown => {
    if (segs.length === 0) return valeur
    if (!estObjet(racine)) return racine
    const copie = copier(racine) as Objet & unknown[]
    const cle = Array.isArray(racine) ? Number(segs[0]) : segs[0]
    ;(copie as Objet)[cle as string] = poser((racine as Objet)[cle as string], segs.slice(1))
    return copie
  }
  const ch = { ...chapitre }
  if (conteneur === 'lede') return { ...ch, lede: valeur }
  if (conteneur === 'intro' && ch.intro) ch.intro = poser(ch.intro, segments) as ChapterContent['intro']
  else if (conteneur === 'recap') ch.recap = poser(ch.recap, segments) as ChapterContent['recap']
  else if (conteneur === 'formulaire' && ch.formulaire) ch.formulaire = poser(ch.formulaire, segments) as ChapterContent['formulaire']
  else if (conteneur.startsWith('s:')) {
    const id = conteneur.slice(2)
    ch.sections = ch.sections.map((s) => (s.id === id ? (poser(s, segments) as typeof s) : s))
  } else if (conteneur.startsWith('lexique:') && ch.lexique) {
    const mot = conteneur.slice(8)
    ch.lexique = ch.lexique.map((m) => (m.mot === mot ? (poser(m, segments) as typeof m) : m))
  }
  return ch
}

// ---------------------------------------------------------------------------------------------------------------
// Textes modifiables
// ---------------------------------------------------------------------------------------------------------------

/** Champs texte (RichText) modifiables d'un bloc, par nature de bloc. */
const CHAMPS_TEXTE: Partial<Record<Block['kind'], { textes?: string[]; listes?: string[] }>> = {
  para: { textes: ['text'] },
  list: { listes: ['items'] },
  rappel: { listes: ['items'] },
  methode: { listes: ['items'] },
  definition: { listes: ['items'] },
  attention: { textes: ['text'], listes: ['items'] },
  astuce: { textes: ['text'], listes: ['items'] },
  piege: { textes: ['text'] },
  intuition: { textes: ['text'] },
  historique: { textes: ['text'] },
  application: { textes: ['text'] },
  wrongRight: { textes: ['wrong', 'right'] },
}

/** Cibles des textes modifiables d'un bloc (chemin du bloc donné), sans descendre dans un exemple libre. */
export function ciblesDuBloc(bloc: Block, chemin: string): string[] {
  const r: string[] = []
  const o = bloc as unknown as Objet
  const champs = CHAMPS_TEXTE[bloc.kind]
  for (const t of champs?.textes ?? []) if (typeof o[t] === 'string') r.push(`${chemin}/${t}`)
  for (const l of champs?.listes ?? []) {
    const liste = o[l]
    if (Array.isArray(liste)) liste.forEach((v, i) => typeof v === 'string' && r.push(`${chemin}/${l}/${i}`))
  }
  if (bloc.kind === 'exemple') {
    bloc.steps.forEach((_, i) => r.push(`${chemin}/steps/${i}/text`))
    if (bloc.result.text) r.push(`${chemin}/result/text`)
  }
  return r
}

function ciblesDesBlocs(blocs: Block[] | undefined, chemin: string, r: string[]): void {
  blocs?.forEach((b, i) => {
    const c = `${chemin}/${i}`
    r.push(...ciblesDuBloc(b, c))
    if (b.kind === 'exempleLibre') ciblesDesBlocs(b.blocks, `${c}/blocks`, r)
  })
}

/** Toutes les cibles de textes modifiables du chapitre (dans l'ordre de lecture). */
export function ciblesModifiables(chapitre: ChapterContent): string[] {
  const r: string[] = ['lede']
  ciblesDesBlocs(chapitre.intro?.blocks, 'intro/blocks', r)
  for (const s of chapitre.sections) {
    const p = `s:${s.id}`
    s.essentiel?.forEach((_, i) => r.push(`${p}/essentiel/${i}`))
    s.enTroisPhrases?.forEach((_, i) => r.push(`${p}/enTroisPhrases/${i}`))
    s.utilise?.forEach((u, i) => u.rappel && r.push(`${p}/utilise/${i}/rappel`))
    ciblesDesBlocs(s.blocks, `${p}/blocks`, r)
    s.cartes?.forEach((_, i) => r.push(`${p}/cartes/${i}/question`, `${p}/cartes/${i}/reponse`))
  }
  chapitre.recap.items?.forEach((_, i) => r.push(`recap/items/${i}`))
  chapitre.recap.checklist?.items.forEach((_, i) => r.push(`recap/checklist/items/${i}`))
  if (chapitre.recap.forward) r.push('recap/forward')
  chapitre.formulaire?.groups.forEach((g, gi) =>
    g.formulas.forEach((f, fi) => {
      r.push(`formulaire/groups/${gi}/formulas/${fi}/text`)
      if (f.condition) r.push(`formulaire/groups/${gi}/formulas/${fi}/condition`)
    }),
  )
  for (const m of chapitre.lexique ?? []) {
    r.push(`lexique:${m.mot}/definition`)
    if (m.exemple) r.push(`lexique:${m.mot}/exemple`)
  }
  return r
}

/** Vrai si la cible désigne un texte modifiable du chapitre (refuse tout le reste : titres, figures…). */
export function cibleModifiable(chapitre: ChapterContent, cible: string): boolean {
  return ciblesModifiables(chapitre).includes(cible)
}

// ---------------------------------------------------------------------------------------------------------------
// Ajouts et blocs masqués
// ---------------------------------------------------------------------------------------------------------------

const RE_AJOUT = /^(.*\/blocks)\/apres\/(-1|\d+)\/(\d+)$/
const RE_MASQUE = /^(.*\/blocks)\/(\d+)\/masque$/

/** `{ blocs, apres, rang }` d'une cible d'ajout, ou `null`. Seulement les listes de blocs de premier niveau. */
export function lireCibleAjout(cible: string): { blocs: string; apres: number; rang: number } | null {
  const m = RE_AJOUT.exec(cible)
  if (!m || !/^(intro|s:[^/]+)\/blocks$/.test(m[1])) return null
  return { blocs: m[1], apres: Number(m[2]), rang: Number(m[3]) }
}

export function cibleAjout(blocs: string, apres: number, rang: number): string {
  return `${blocs}/apres/${apres}/${rang}`
}

/** `{ blocs, indice }` d'une cible de bloc masqué, ou `null`. */
export function lireCibleMasque(cible: string): { blocs: string; indice: number } | null {
  const m = RE_MASQUE.exec(cible)
  if (!m || !/^(intro|s:[^/]+)\/blocks$/.test(m[1])) return null
  return { blocs: m[1], indice: Number(m[2]) }
}

export function cibleMasque(blocs: string, indice: number): string {
  return `${blocs}/${indice}/masque`
}

/** Empreinte attendue pour un ajout (bloc d'ancrage ; '' au début de la liste) ou un masquage (le bloc). */
export function empreinteAncre(chapitre: ChapterContent, blocs: string, indice: number): string | null {
  if (indice < 0) return ''
  const liste = lireCible(chapitre, blocs)
  if (!Array.isArray(liste) || indice >= liste.length) return null
  return empreinteBloc(liste[indice])
}

/** Prochain rang libre pour un ajout après le bloc `apres` (d'après les corrections connues). */
export function prochainRangAjout(corrections: { cible: string }[], blocs: string, apres: number): number {
  let max = 0
  for (const c of corrections) {
    const a = lireCibleAjout(c.cible)
    if (a && a.blocs === blocs && a.apres === apres) max = Math.max(max, a.rang)
  }
  return max + 1
}

// ---------------------------------------------------------------------------------------------------------------
// Application
// ---------------------------------------------------------------------------------------------------------------

/** Méta des blocs affichés (mode correction) : clé = l'objet bloc du chapitre corrigé. */
const METAS = new WeakMap<object, MetaBloc>()

/** Chemin et état d'un bloc affiché, s'il vient d'un chapitre corrigé en mode correction. */
export function metaBloc(bloc: object): MetaBloc | undefined {
  return METAS.get(bloc)
}

/** Chemin (en coordonnées du code) d'un objet du chapitre corrigé : bloc, ou section (`s:<id>`). */
export function cheminDe(objet: object): string | undefined {
  return METAS.get(objet)?.chemin
}

function enregistrerBlocs(blocs: Block[], chemin: string): void {
  blocs.forEach((b, i) => {
    const c = `${chemin}/${i}`
    if (!METAS.has(b)) METAS.set(b, { chemin: c })
    if (b.kind === 'exempleLibre') enregistrerBlocs(b.blocks, `${c}/blocks`)
  })
}

/** Plus récente d'abord : une seule version par cible (sécurité si la liste en contient plusieurs). */
function dernieresParCible(corrections: CorrectionPublique[]): CorrectionPublique[] {
  const parCible = new Map<string, CorrectionPublique>()
  for (const c of corrections) {
    const avant = parCible.get(c.cible)
    if (!avant || c.cree_le > avant.cree_le) parCible.set(c.cible, c)
  }
  return [...parCible.values()]
}

/**
 * Applique les corrections au chapitre. `admin` : les blocs masqués restent (marqués), chaque bloc reçoit son chemin
 * (`metaBloc` / `cheminDe`) pour l'éditeur. Sans correction ni mode admin : le chapitre d'origine est rendu tel quel.
 */
/**
 * Cible écrite pour un ANCIEN point d'un chapitre redécoupé (`ChapterSection.anciensIds`, `correspondancePoints.ts`),
 * relue en coordonnées actuelles : `s:<ancien>/blocks/<r>/…` → le point et le rang actuels du bloc ; ajout « après le
 * bloc i » et masquage du bloc i de même ; carte « Teste-toi » → sa carte actuelle ; autre champ du point (essentiel,
 * 3 phrases…) → l'héritier principal (le texte d'origine y est cherché ; introuvable → « mise de côté », jamais écrasé).
 * Cible d'un point qui existe encore ou sans correspondance : rendue telle quelle.
 * Introduction redécoupée en points (le chapitre n'a plus d'`intro`, ses blocs portent `origineBlocs` « intro:n ») : une
 * cible `intro/…` est relue comme celle d'un ancien point nommé `intro` (4e « Fonctions de référence », 17/12/2026).
 */
export function traduireCibleCorrection(chapitre: ChapterContent, cible: string): string {
  const { conteneur, segments } = decouperCible(cible)
  const introRedecoupee = conteneur === 'intro' && !chapitre.intro
  if (!conteneur.startsWith('s:') && !introRedecoupee) return cible
  const ancien = introRedecoupee ? 'intro' : conteneur.slice(2)
  const principal = pointActuel(chapitre, ancien)
  if (!principal || principal === ancien) return cible
  const [champ, a, b, c] = segments
  if (champ === 'blocks' && a === 'apres') {
    const i = Number(b)
    if (i === -1) return `s:${principal}/blocks/apres/-1/${c}`
    const p = blocActuel(chapitre, ancien, i)
    return p ? `s:${p.section}/blocks/apres/${p.rang}/${c}` : cible
  }
  if (champ === 'blocks' && /^\d+$/.test(a ?? '')) {
    const p = blocActuel(chapitre, ancien, Number(a))
    return p ? ['s:' + p.section, 'blocks', String(p.rang), ...segments.slice(2)].join('/') : cible
  }
  if (champ === 'cartes' && /^\d+$/.test(a ?? '')) {
    const cle = carteActuelle(chapitre, `${ancien}:${a}`)
    const i = cle ? cle.lastIndexOf(':') : -1
    return cle && i > 0 ? ['s:' + cle.slice(0, i), 'cartes', cle.slice(i + 1), ...segments.slice(2)].join('/') : cible
  }
  return ['s:' + principal, ...segments].join('/')
}

export function appliquerCorrections(
  origine: ChapterContent,
  corrections: CorrectionPublique[],
  options: { admin?: boolean } = {},
): ResultatCorrections {
  const admin = options.admin === true
  const res: ResultatCorrections = { chapitre: origine, appliquees: [], misesDeCote: [], integrees: [] }
  // Cibles écrites pour un ancien point d'un chapitre redécoupé : relues en coordonnées actuelles.
  const liste = dernieresParCible(corrections.map((c) => { const cible = traduireCibleCorrection(origine, c.cible); return cible === c.cible ? c : { ...c, cible } }))
  if (liste.length === 0 && !admin) return res

  const toutes = ciblesModifiables(origine)
  const ensemble = new Set(toutes)
  const textes = liste.filter((c) => c.nature === 'texte')
  const ajouts = liste.filter((c) => c.nature === 'ajout')
  const masques = liste.filter((c) => c.nature === 'masquer')

  // 1. Textes : d'abord les cibles exactes, puis la recherche du texte d'origine déplacé (même conteneur).
  let ch = origine
  const visees = new Set<string>()
  const aRelocaliser: CorrectionPublique[] = []
  for (const c of textes) {
    const actuel = ensemble.has(c.cible) ? lireTexte(origine, c.cible) : null
    if (actuel !== null && empreinteTexte(actuel) === c.empreinte) {
      if (actuel === c.valeur) res.integrees.push(c)
      else {
        ch = avecTexte(ch, c.cible, c.valeur)
        res.appliquees.push({ correction: c, cibleReelle: c.cible })
      }
      visees.add(c.cible)
    } else aRelocaliser.push(c)
  }
  for (const c of aRelocaliser) {
    const conteneur = decouperCible(c.cible).conteneur
    const actuel = ensemble.has(c.cible) ? lireTexte(origine, c.cible) : null
    const trouvee = toutes.find(
      (t) => !visees.has(t) && decouperCible(t).conteneur === conteneur && empreinteTexte(lireTexte(origine, t) ?? '') === c.empreinte,
    )
    if (trouvee) {
      ch = avecTexte(ch, trouvee, c.valeur)
      visees.add(trouvee)
      res.appliquees.push({ correction: c, cibleReelle: trouvee })
    } else if (actuel !== null && actuel === c.valeur) res.integrees.push(c)
    else if (toutes.some((t) => decouperCible(t).conteneur === conteneur && lireTexte(origine, t) === c.valeur)) res.integrees.push(c)
    else res.misesDeCote.push({ correction: c, texteActuel: actuel })
  }

  // 2. Listes de blocs de premier niveau : masquages et ajouts (ancrés sur l'empreinte du bloc d'origine).
  const parListe = new Map<string, { ajouts: { apres: number; rang: number; c: CorrectionPublique }[]; masques: Map<number, CorrectionPublique> }>()
  const prendre = (blocs: string) => {
    let e = parListe.get(blocs)
    if (!e) parListe.set(blocs, (e = { ajouts: [], masques: new Map() }))
    return e
  }
  for (const c of masques) {
    const m = lireCibleMasque(c.cible)
    const attendu = m ? empreinteAncre(origine, m.blocs, m.indice) : null
    if (!m || attendu === null || attendu !== c.empreinte) {
      res.misesDeCote.push({ correction: c, texteActuel: null })
      continue
    }
    if (c.valeur === 'oui') prendre(m.blocs).masques.set(m.indice, c)
  }
  for (const c of ajouts) {
    const a = lireCibleAjout(c.cible)
    // « Intègre mes corrections » fait : le paragraphe est déjà dans le code (même liste de blocs). Sans ce test,
    // l'ajout s'appliquait une seconde fois (bloc d'ancrage inchangé) et le paragraphe s'affichait en double.
    const listeCode = a ? lireCible(origine, a.blocs) : undefined
    if (Array.isArray(listeCode) && listeCode.some((b: Block) => b.kind === 'para' && b.text === c.valeur)) {
      res.integrees.push(c)
      continue
    }
    const attendu = a ? empreinteAncre(origine, a.blocs, a.apres) : null
    if (!a || attendu === null || attendu !== c.empreinte) {
      res.misesDeCote.push({ correction: c, texteActuel: null })
      continue
    }
    prendre(a.blocs).ajouts.push({ apres: a.apres, rang: a.rang, c })
  }

  const recomposer = (blocs: Block[], chemin: string): Block[] => {
    const e = parListe.get(chemin)
    if (admin) enregistrerBlocs(blocs, chemin)
    if (!e) return blocs
    const ajoutsApres = (i: number) =>
      e.ajouts
        .filter((a) => a.apres === i)
        .sort((x, y) => x.rang - y.rang)
        .map((a) => {
          const bloc: Block = { kind: 'para', text: a.c.valeur }
          if (admin) METAS.set(bloc, { chemin: a.c.cible, ajout: true })
          return bloc
        })
    const r: Block[] = [...ajoutsApres(-1)]
    blocs.forEach((b, i) => {
      if (e.masques.has(i)) {
        if (admin) {
          const copie = { ...b } as Block
          METAS.set(copie, { chemin: `${chemin}/${i}`, masque: true })
          if (copie.kind === 'exempleLibre') enregistrerBlocs(copie.blocks, `${chemin}/${i}/blocks`)
          r.push(copie)
        }
      } else r.push(b)
      r.push(...ajoutsApres(i))
    })
    return r
  }

  if (ch === origine && admin) ch = { ...origine }
  if (ch.intro) ch = { ...ch, intro: { ...ch.intro, blocks: recomposer(ch.intro.blocks, 'intro/blocks') } }
  ch = {
    ...ch,
    sections: ch.sections.map((s) => {
      const blocks = recomposer(s.blocks, `s:${s.id}/blocks`)
      const sec = blocks === s.blocks && !admin ? s : { ...s, blocks }
      if (admin) METAS.set(sec, { chemin: `s:${s.id}` })
      return sec
    }),
  }
  res.chapitre = ch
  return res
}

/** Cible « texte » d'un champ d'un objet affiché (bloc ou section du chapitre corrigé), ou `null` hors mode correction. */
export function cibleDuChamp(objet: object, champ: string): string | null {
  const meta = METAS.get(objet)
  if (!meta || meta.ajout) return null
  return `${meta.chemin}/${champ}`
}

// ---------------------------------------------------------------------------------------------------------------
// Liste pour l'assistant (« Copier la liste pour l'assistant »)
// ---------------------------------------------------------------------------------------------------------------

export interface LigneListe {
  niveau: string
  chapitre: string
  cible: string
  nature: NatureCorrection
  origine: string | null
  valeur: string | null
  cree_le: string
}

/** Texte à coller dans la conversation pour « Intègre mes corrections » (versions en vigueur, non intégrées). */
export function texteListePourAssistant(lignes: LigneListe[]): string {
  const blocs = lignes.map((l, i) => {
    const tete = `${i + 1}. ${l.niveau}/${l.chapitre} — ${l.cible} (${l.nature}, ${l.cree_le.slice(0, 10)})`
    if (l.nature === 'masquer') return `${tete}\n   Masquer ce bloc : ${l.valeur === 'oui' ? 'oui' : 'non (de nouveau visible)'}`
    if (l.nature === 'ajout') return `${tete}\n   Paragraphe ajouté :\n   ${l.valeur ?? '(supprimé)'}`
    return `${tete}\n   Avant : ${l.origine ?? '(inconnu)'}\n   Après : ${l.valeur ?? '(retour au texte d’origine)'}`
  })
  return `Intègre mes corrections (${lignes.length}) :\n\n${blocs.join('\n\n')}\n`
}
