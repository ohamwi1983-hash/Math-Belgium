import type { Block, ChapterSection, MotDuCours } from '../content/types'
import { compilerLexique, occurrences, textesDuBloc, texteSimple } from './motsDuCours'
import { LIEN_CHAPITRE_RE, resoudreReference, texteSansLiens } from './lienChapitre'
import { estIdPassage, type IdPassage } from './pasCompris'
import { phrasesRappel, resoudreUtilise } from './prerequisChapitre'

export { estIdPassage, type IdPassage }

/**
 * « Je n'ai pas compris ce point » → « Montre-moi ce que tu n'as pas compris » (décision du professeur du 29–30/11/2026) :
 * les PASSAGES d'un point que l'élève peut désigner, avec un libellé court. PUR, sans DOM.
 *
 * Identifiant STABLE d'un passage (`IdPassage`) = rang du bloc dans `section.blocks` (le même que les annotations de
 * projection, `diapos.ts` : `<section>:<rang>`) + son type (`Block['kind']`) ; « L'essentiel » du point (champ
 * `essentiel`, pas un bloc) = rang −1, type `essentiel`. Le type sert de garde : si le contenu change et qu'un autre
 * bloc prend ce rang, le passage n'est plus reconnu (`passageDe` → `null`) plutôt que d'être mal nommé.
 *
 * Libellés : recalculés À PARTIR DU CONTENU, partout (panneau de l'élève, Ma progression, carte du professeur) — jamais
 * de texte libre stocké ou envoyé. RichText (KaTeX permis), une ligne visée :
 * - paragraphe : son début entre guillemets (« Ces paramètres décrivent une série par… ») ;
 * - exemple résolu : « Exemple résolu 2 — lire la médiane sur le polygone » (numéroté parmi les exemples du point, les
 *   démonstrations à part) ; démonstration : son libellé (« Démonstration — … ») ;
 * - encadrés : « Méthode — La règle du seuil », « Définition — Formule », « Attention — … » (début du texte si l'encadré
 *   n'a que son libellé par défaut) ; figure, tableau, atelier, vidéo, « Dans la vraie vie », « Le sais-tu ? » ;
 * - « L'essentiel du point ».
 * Ordre de la liste = ordre de l'écran sur téléphone (`ContenuEtape`) : « L'essentiel », puis par partie (jusqu'au
 * prochain sous-titre) le texte, les ateliers, les tiroirs (exemples, vraie vie, « Le sais-tu ? »), enfin les vidéos.
 * Sous-titres et cartes « À toi » ne sont pas des passages.
 */

export type GenrePassage = 'exemple' | 'demo' | 'essentiel' | 'bloc'

export interface PassagePoint extends IdPassage {
  genre: GenrePassage
  /** Libellé de la liste (RichText) : « Exemple résolu 2 — … », « « Ces paramètres décrivent… » ». */
  libelle: string
  /** Avec un article, pour une phrase (RichText) : « l’exemple résolu 2 », « le paragraphe « … » ». */
  nom: string
  /** Sous-titre de la partie du point (RichText), s'il y en a un. */
  partie?: string
}

/** Kinds qui ne sont jamais des passages. */
const PAS_PASSAGE = new Set<Block['kind']>(['subheading', 'entrainement'])
/** Kinds rendus hors du fil à l'écran (comme `ContenuEtape`). */
const HORS_FIL = new Set<Block['kind']>(['exemple', 'exempleLibre', 'application', 'historique', 'video', 'atelier', 'entrainement'])

const NOM_ENCADRE: Partial<Record<Block['kind'], { titre: string; defaut: string[]; article: string }>> = {
  rappel: { titre: 'Rappel', defaut: ['Rappel'], article: 'le rappel' },
  methode: { titre: 'Méthode', defaut: ['Méthode'], article: 'la méthode' },
  attention: { titre: 'Attention', defaut: ['Attention'], article: 'la mise en garde' },
  astuce: { titre: 'Astuce', defaut: ['Astuce'], article: 'l’astuce' },
  piege: { titre: 'Piège classique', defaut: ['Piège classique'], article: 'le piège' },
  intuition: { titre: 'Pour comprendre', defaut: ['Intuition'], article: 'l’encadré' },
  definition: { titre: 'Définition', defaut: ['Définitions', 'Définition'], article: 'la définition' },
}

export function estDemonstration(b: Block): boolean {
  return b.kind === 'exempleLibre' && /^\s*démonstration/i.test(b.label ?? '')
}

/** Morceaux RichText : formule `$…$`, gras `**…**`, lien `[[…]]`, texte. */
const MORCEAU_RE = /\$[^$]+\$|\*\*[^*]+\*\*|\[\[[^\]]+\]\]/g

/**
 * Début d'un texte RichText en une ligne : liens remplacés par leur texte, gras sans ses astérisques, formules gardées
 * ENTIÈRES (jamais coupées au milieu) ; coupé au mot près après `max` signes visibles (une formule compte pour la moitié
 * de son LaTeX, au moins 3), « … » ajouté si coupé.
 */
export function debutTexte(texte: string, max = 60): string {
  const t = texteSansLiens(texte).replace(/\s+/g, ' ').trim()
  const morceaux: { m: string; formule: boolean }[] = []
  let dernier = 0
  MORCEAU_RE.lastIndex = 0
  for (let r = MORCEAU_RE.exec(t); r; r = MORCEAU_RE.exec(t)) {
    if (r.index > dernier) morceaux.push({ m: t.slice(dernier, r.index), formule: false })
    const m = r[0]
    if (m.startsWith('$')) morceaux.push({ m, formule: true })
    else if (m.startsWith('**')) morceaux.push({ m: m.slice(2, -2), formule: false })
    else morceaux.push({ m, formule: false })
    dernier = r.index + m.length
  }
  if (dernier < t.length) morceaux.push({ m: t.slice(dernier), formule: false })
  let sortie = ''
  let longueur = 0
  for (const { m, formule } of morceaux) {
    if (formule) {
      const l = Math.max(3, Math.round((m.length - 2) / 2))
      if (longueur + l > max && longueur > 0) return `${sortie.replace(/[\s,;:—–-]+$/, '')}…`
      sortie += m
      longueur += l
      continue
    }
    for (const mot of m.split(/(\s+)/)) {
      if (!mot) continue
      if (/^\s+$/.test(mot)) {
        sortie += ' '
        continue
      }
      if (longueur + mot.length > max && longueur > 0) return `${sortie.replace(/[\s,;:—–-]+$/, '')}…`
      sortie += mot
      longueur += mot.length
    }
  }
  return sortie.trim()
}

const sansPointFinal = (s: string) => s.replace(/[.\s]+$/, '')
const guillemets = (s: string) => `« ${s} »`

function legendeFigure(spec: unknown): string | undefined {
  if (!spec || typeof spec !== 'object') return undefined
  const o = spec as { caption?: unknown; title?: unknown; titre?: unknown }
  const t = [o.caption, o.title, o.titre].find((x): x is string => typeof x === 'string' && x.trim() !== '')
  return t ? debutTexte(t, 50) : undefined
}

function titreAtelierBrut(label: string): string {
  const t = label.replace(/^Manipule toi-même\s*[:—–-]\s*/, '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Le reste d'un libellé d'exemple après « Exemple résolu — » (ou tout le libellé). */
function suiteLibelleExemple(label: string | undefined): string {
  if (!label) return ''
  return label.replace(/^\s*exemple(?:\s+résolu)?\s*(?:[:—–-]\s*)?/i, '').trim()
}

function decrire(b: Block, rangs: { exemple: Map<Block, number>; demo: Map<Block, number>; figure: Map<Block, number> }, nombres: { exemple: number; demo: number; figure: number }): Omit<PassagePoint, 'i' | 'k' | 'partie'> {
  const encadre = NOM_ENCADRE[b.kind]
  if (encadre) {
    // « Méthode — point à une droite » : le mot du type n'est pas répété (« Méthode — Méthode — … »).
    const brut = 'label' in b && typeof b.label === 'string' ? b.label.trim() : ''
    const repete = new RegExp(`^(?:${[encadre.titre, ...encadre.defaut].join('|')})\\s*[:—–-]\\s*`, 'i')
    const label = repete.test(brut) ? brut.replace(repete, '').trim() : brut
    const o = b as { text?: unknown; items?: unknown }
    const premier = Array.isArray(o.items) ? o.items[0] : undefined
    const texte = typeof o.text === 'string' && o.text ? o.text : typeof premier === 'string' ? premier : ''
    const precis = label && !encadre.defaut.includes(label) ? sansPointFinal(label) : texte ? debutTexte(texte, 50) : ''
    return {
      genre: 'bloc',
      libelle: precis ? `${encadre.titre} — ${label && !encadre.defaut.includes(label) ? precis : guillemets(precis)}` : encadre.titre,
      nom: precis ? `${encadre.article} ${guillemets(precis)}` : encadre.article,
    }
  }
  switch (b.kind) {
    case 'para':
      return { genre: 'bloc', libelle: guillemets(debutTexte(b.text)), nom: `le paragraphe ${guillemets(debutTexte(b.text, 45))}` }
    case 'list':
      return { genre: 'bloc', libelle: `Liste — ${guillemets(debutTexte(b.items[0] ?? '', 50))}`, nom: `la liste ${guillemets(debutTexte(b.items[0] ?? '', 40))}` }
    case 'exemple':
    case 'exempleLibre': {
      if (estDemonstration(b)) {
        const n = rangs.demo.get(b) ?? 1
        const label = b.kind === 'exempleLibre' ? (b.label ?? 'Démonstration') : 'Démonstration'
        const suite = label.replace(/^\s*démonstration\s*(?:[:—–-]\s*)?/i, '').trim()
        const titre = nombres.demo > 1 ? `Démonstration ${n}` : 'Démonstration'
        return { genre: 'demo', libelle: suite ? `${titre} — ${suite}` : titre, nom: nombres.demo > 1 ? `la démonstration ${n}` : suite ? `la démonstration ${guillemets(suite)}` : 'la démonstration' }
      }
      const n = rangs.exemple.get(b) ?? 1
      const suite = b.kind === 'exemple' ? (b.badge ?? '').trim() : suiteLibelleExemple(b.label)
      const titre = nombres.exemple > 1 ? `Exemple résolu ${n}` : 'Exemple résolu'
      return { genre: 'exemple', libelle: suite ? `${titre} — ${suite}` : titre, nom: nombres.exemple > 1 ? `l’exemple résolu ${n}` : 'l’exemple résolu' }
    }
    case 'wrongRight':
      return { genre: 'bloc', libelle: `Faux ou juste — ${guillemets(debutTexte(b.wrong, 40))}`, nom: 'la comparaison « faux / juste »' }
    case 'illustration':
    case 'illustrationGroup': {
      const n = rangs.figure.get(b) ?? 1
      const titre = nombres.figure > 1 ? `Figure ${n}` : 'La figure'
      const legende = b.kind === 'illustration' ? legendeFigure(b.illustration) : legendeFigure(b.items[0])
      return { genre: 'bloc', libelle: legende ? `${titre} — ${legende}` : titre, nom: nombres.figure > 1 ? `la figure ${n}` : 'la figure' }
    }
    case 'signTable':
      return { genre: 'bloc', libelle: b.caption ? `Tableau de signes — ${debutTexte(b.caption, 45)}` : 'Tableau de signes', nom: 'le tableau de signes' }
    case 'featureTable': {
      const legende = b.caption ? debutTexte(b.caption, 45) : debutTexte(b.headers.join(' · '), 45)
      return { genre: 'bloc', libelle: legende ? `Tableau — ${legende}` : 'Tableau', nom: legende ? `le tableau ${guillemets(legende)}` : 'le tableau' }
    }
    case 'tablePhi':
      return { genre: 'bloc', libelle: 'Table de la loi normale', nom: 'la table de la loi normale' }
    case 'operationChain':
      return { genre: 'bloc', libelle: 'Chaîne de calculs', nom: 'la chaîne de calculs' }
    case 'atelier': {
      const t = titreAtelierBrut(b.label)
      return { genre: 'bloc', libelle: `Atelier — ${t}`, nom: `l’atelier ${guillemets(t)}` }
    }
    case 'video':
      return { genre: 'bloc', libelle: `Vidéo — ${b.title}`, nom: `la vidéo ${guillemets(b.title)}` }
    case 'application':
      return { genre: 'bloc', libelle: `Dans la vraie vie — ${debutTexte(b.titre, 50)}`, nom: `« Dans la vraie vie » (${debutTexte(b.titre, 40)})` }
    case 'historique':
      return { genre: 'bloc', libelle: `Le sais-tu ? — ${debutTexte(b.titre, 50)}`, nom: `« Le sais-tu ? » (${debutTexte(b.titre, 40)})` }
    default:
      return { genre: 'bloc', libelle: 'Un passage', nom: 'un passage' }
  }
}

const cachePassages = new WeakMap<ChapterSection, PassagePoint[]>()

/** Les passages d'un point, dans l'ordre de l'écran (voir l'en-tête). */
export function passagesDuPoint(section: ChapterSection): PassagePoint[] {
  const deja = cachePassages.get(section)
  if (deja) return deja
  const blocs = section.blocks
  const rangs = { exemple: new Map<Block, number>(), demo: new Map<Block, number>(), figure: new Map<Block, number>() }
  for (const b of blocs) {
    if (b.kind === 'exemple' || b.kind === 'exempleLibre') {
      const m = estDemonstration(b) ? rangs.demo : rangs.exemple
      m.set(b, m.size + 1)
    } else if (b.kind === 'illustration' || b.kind === 'illustrationGroup') rangs.figure.set(b, rangs.figure.size + 1)
  }
  const nombres = { exemple: rangs.exemple.size, demo: rangs.demo.size, figure: rangs.figure.size }
  const res: PassagePoint[] = []
  if (section.essentiel && section.essentiel.length > 0) res.push({ i: -1, k: 'essentiel', genre: 'essentiel', libelle: 'L’essentiel du point', nom: 'l’encadré « L’essentiel »' })
  const ajouter = (b: Block, partie: string | undefined) => {
    const i = blocs.indexOf(b)
    res.push({ i, k: b.kind, ...decrire(b, rangs, nombres), ...(partie ? { partie } : {}) })
  }
  // Parties : un nouveau segment à chaque sous-titre (comme `ContenuEtape`).
  const segments: Block[][] = [[]]
  for (const b of blocs) {
    if (b.kind === 'subheading' && segments[segments.length - 1].length > 0) segments.push([])
    segments[segments.length - 1].push(b)
  }
  for (const seg of segments) {
    const sousTitre = seg[0]?.kind === 'subheading' ? seg[0].text : undefined
    for (const b of seg) if (!HORS_FIL.has(b.kind) && !PAS_PASSAGE.has(b.kind)) ajouter(b, sousTitre)
    for (const b of seg) if (b.kind === 'atelier') ajouter(b, sousTitre)
    const rang = (b: Block) => (b.kind === 'application' ? 1 : b.kind === 'historique' ? 2 : 0)
    seg
      .filter((b) => b.kind === 'exemple' || b.kind === 'exempleLibre' || b.kind === 'application' || b.kind === 'historique')
      .sort((a, b) => rang(a) - rang(b))
      .forEach((b) => ajouter(b, sousTitre))
  }
  for (const b of blocs) if (b.kind === 'video') ajouter(b, undefined)
  cachePassages.set(section, res)
  return res
}

/** Le passage désigné par un identifiant, s'il existe encore avec le même type ; sinon `null`. */
export function passageDe(section: ChapterSection, id: IdPassage | null | undefined): PassagePoint | null {
  if (!id) return null
  return passagesDuPoint(section).find((p) => p.i === id.i && p.k === id.k) ?? null
}

/** Les passages désignés qui existent encore, dans l'ORDRE DE LA PAGE (celui de la liste) ; les disparus sont ignorés. */
export function passagesDe(section: ChapterSection, ids: readonly IdPassage[] | null | undefined): PassagePoint[] {
  if (!ids || ids.length === 0) return []
  const voulus = new Set(ids.map((p) => `${p.i}:${p.k}`))
  return passagesDuPoint(section).filter((p) => voulus.has(`${p.i}:${p.k}`))
}

/** Le bloc d'un passage (`null` pour « L'essentiel » ou un passage qui n'existe plus). */
export function blocDuPassage(section: ChapterSection, id: IdPassage): Block | null {
  if (id.i < 0) return null
  const b = section.blocks[id.i]
  return b && b.kind === id.k ? b : null
}

/** Toutes les chaînes d'une valeur (liens nommés compris), dans l'ordre. */
export function chainesDe(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) for (const x of v) chainesDe(x, out)
  else if (v && typeof v === 'object') for (const x of Object.values(v)) chainesDe(x, out)
  return out
}

/** Ce qu'un passage suppose connu : une carte par point cité. */
export interface PrerequisPassage {
  href: string
  /** « Ce chapitre · point 2 » ou « « Titre du chapitre » · point 3 ». */
  ou: string
  /** Titre court du point cité (texte brut). */
  nom: string
  /** « point 3 » (numéro affiché) ou « point « titre » » (masqué). */
  point: string
  /** Phrases de rappel (RichText) : `rappel` de l'entrée `utilise`, sinon « L'essentiel » du point cité. */
  rappel: string[]
}

/**
 * PUR : ce que suppose un passage — les entrées `utilise` du point (toutes : « indispensable » d'abord), puis les liens
 * nommés `[[niveau/slug#section]]` présents DANS le passage (même chapitre ou autre), sans doublon ni le point lui-même.
 */
export function prerequisDuPassage(chapitre: { levelSlug: string; slug: string }, section: ChapterSection, id: IdPassage): PrerequisPassage[] {
  const res: PrerequisPassage[] = []
  const vus = new Set<string>([`/${chapitre.levelSlug}/${chapitre.slug}#${section.id}`])
  const ou = (c: { chapitre: { levelSlug: string; slug: string; title: string } }, point: string) =>
    c.chapitre.levelSlug === chapitre.levelSlug && c.chapitre.slug === chapitre.slug ? `Ce chapitre · ${point}` : `« ${c.chapitre.title} » · ${point}`
  const utilise = resoudreUtilise(section.utilise).sort((a, b) => (a.entree.poids === b.entree.poids ? 0 : a.entree.poids === 'indispensable' ? -1 : 1))
  for (const p of utilise) {
    if (vus.has(p.cible.href)) continue
    vus.add(p.cible.href)
    res.push({ href: p.cible.href, ou: ou(p.cible, p.cible.point), nom: p.cible.titreEtape ?? p.cible.section.title, point: p.cible.point, rappel: phrasesRappel(p) })
  }
  const source = id.i < 0 ? (section.essentiel ?? []) : section.blocks[id.i]
  for (const texte of chainesDe(source)) {
    if (!texte.includes('[[')) continue
    LIEN_CHAPITRE_RE.lastIndex = 0
    for (let m = LIEN_CHAPITRE_RE.exec(texte); m; m = LIEN_CHAPITRE_RE.exec(texte)) {
      if (!m[2]) continue
      const c = resoudreReference(`${m[1]}#${m[2]}`)
      if (!c?.section || !c.point || vus.has(c.href)) continue
      vus.add(c.href)
      res.push({ href: c.href, ou: ou(c, c.point), nom: c.titreEtape ?? c.section.title, point: c.point, rappel: c.section.essentiel ?? [] })
    }
  }
  LIEN_CHAPITRE_RE.lastIndex = 0
  return res
}

/** Valeur où chercher les mots du cours d'un passage (à passer à `motsDuCours.ts::textesDuBloc`). */
export function valeurDuPassage(section: ChapterSection, id: IdPassage): unknown {
  return id.i < 0 ? { items: section.essentiel ?? [] } : (section.blocks[id.i] ?? null)
}

/** PUR : mots du cours (`chapter.lexique`) repérés dans un passage, dans l'ordre où ils y apparaissent (même repérage
 * que les soulignés du cours : mots entiers, jamais dans une formule, un gras ou un lien). */
export function motsDuPassage(lexique: MotDuCours[] | undefined, section: ChapterSection, id: IdPassage): MotDuCours[] {
  if (!lexique || lexique.length === 0) return []
  const lc = compilerLexique(lexique)
  const vus = new Set<number>()
  for (const t of textesDuBloc(valeurDuPassage(section, id))) for (const o of occurrences(lc, texteSimple(t))) vus.add(o.mot)
  return [...vus].map((i) => lexique[i])
}
