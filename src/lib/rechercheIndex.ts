import { reglagePointsDe, siteVersProf, type OrdrePointsDuSite } from './ordrePoints'
import { LEVELS } from '../content/chaptersIndex'
import { numeroDuSite, rangDuSite, type OrdreChapitres } from './ordreChapitres'
import { texteSansLiens } from './lienChapitre'
import { estGenerateurMigre, generatorLink } from './generatorLink'
import type { Block, ChapterContent } from '../content/types'

/**
 * Recherche du site (champ de l'en-tête, `components/RechercheSite.tsx`) : index LÉGER des titres
 * seulement — chapitres, étapes (`title`, `titreCourt`, `kicker`) et sous-titres (`subheading`) —,
 * jamais le texte des blocs. Depuis le 12/12/2026 (audit du parcours élève) : aussi les **mots du cours**
 * (`lexique` : le mot et ses formes → « Revoir le point n », définition en détail) et les **exercices** (code et
 * titre des cartes « S'entraîner » : « 6gen13 », « gen33 » → la page du générateur), toujours chargé à la demande. Module chargé à la demande (`import()` au premier focus du champ) :
 * il n'entre pas dans le paquet de la page, et l'index n'est construit qu'une fois, à ce moment-là.
 *
 * Recherche insensible aux accents et à la casse (« derivee » trouve « Dérivées »), mots dans
 * n'importe quel ordre (chaque mot doit se trouver dans un des champs de l'entrée), résultats
 * groupés par chapitre, l'année choisie sur l'accueil d'abord.
 */

export interface EntreeRecherche {
  /** `chapitre` : le chapitre lui-même ; `etape` : une étape (section) du chapitre ; `mot` : un mot du cours (lexique) ;
   * `exercice` : un générateur d'exercices (code + titre). */
  type: 'chapitre' | 'etape' | 'mot' | 'exercice'
  levelSlug: string
  niveau: string
  ordreNiveau: number
  chapitreSlug: string
  /** Numéro du SITE ; l'affichage passe par `numeroDuSite` (ordre du professeur ou de la classe, 11/12/2026). */
  chapitreNumero: number
  chapitreTitre: string
  numero: number
  /** Titre principal (titre du chapitre ou de l'étape). */
  titre: string
  /** Autres champs cherchés : titre court, accroche, sous-titres de l'étape. */
  autres: string[]
  href: string
  /** Formes normalisées, dans l'ordre `[titre, ...autres]`. */
  normes: string[]
  /** Mot du cours : sa définition (mini-syntaxe RichText, la chaîne du contenu, non copiée), montrée sous le mot. */
  resume?: string
  /** Exercice : son code (« gen33 »), normalisé, pour le bonus « code exact ». */
  code?: string
  /** Lien vers un générateur pas encore rapatrié (plateforme-maths) : ouvert dans un nouvel onglet. */
  externe?: boolean
  /** Point visé (étape, ou mot du cours expliqué dans un point) : « Mon ordre des points » (0023) le range ou le retire. */
  sectionId?: string
}

export interface Segment {
  texte: string
  surligne: boolean
}

export interface ResultatRecherche {
  entree: EntreeRecherche
  /** Contexte : « Calcul vectoriel · étape 6 · 4e » ou « Chapitre 6 · 4e ». */
  contexte: string
  titre: Segment[]
  /** Champ secondaire qui contient les mots absents du titre (accroche, sous-titre). */
  detail: Segment[] | null
}

/** Mini-syntaxe RichText → texte lisible (« $1^{\infty}$ » → « 1^∞ »), sans gras. */
function texteBrut(t: string): string {
  return texteSansLiens(t)
    .replace(/\$([^$]+)\$/g, (_, f: string) =>
      f
        .replace(/\\infty/g, '∞')
        .replace(/\\(?:leq|le)\b/g, '≤')
        .replace(/\\(?:geq|ge)\b/g, '≥')
        .replace(/\\times/g, '×')
        .replace(/\\pi/g, 'π')
        .replace(/\\sqrt/g, '√')
        .replace(/\\(?:left|right|,|;|!|quad)/g, '')
        .replace(/\\[a-zA-Z]+/g, '')
        .replace(/[{}]/g, ''),
    )
    .replace(/\*\*/g, '')
    .trim()
}

const SPECIAUX: Record<string, string> = { œ: 'oe', æ: 'ae', '’': "'", 'ʼ': "'", '‘': "'" }

/** Forme normalisée d'un caractère (sans accent, minuscule, ligatures dépliées). */
function normaliserCar(c: string): string {
  const bas = c.toLowerCase()
  return SPECIAUX[bas] ?? bas.normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Texte normalisé et, pour chaque caractère normalisé, l'indice du caractère d'origine. */
function normaliserAvecCarte(t: string): { norme: string; carte: number[] } {
  let norme = ''
  const carte: number[] = []
  for (let i = 0; i < t.length; i++) {
    const n = normaliserCar(t[i])
    norme += n
    for (let k = 0; k < n.length; k++) carte.push(i)
  }
  return { norme, carte }
}

export const normaliser = (t: string) => normaliserAvecCarte(t).norme

/** Mots de la requête (2 caractères au moins pour la requête entière, mots vides gardés : « de »
 * n'empêche rien puisqu'il se trouve presque partout). */
export function motsRequete(requete: string): string[] {
  return normaliser(requete)
    .split(/[^a-z0-9∞²³]+/)
    .filter(Boolean)
}

let index: EntreeRecherche[] | null = null

export function construireIndex(): EntreeRecherche[] {
  if (index) return index
  const res: EntreeRecherche[] = []
  LEVELS.forEach((level, ordreNiveau) => {
    for (const c of level.chapters) {
      const base = { levelSlug: level.slug, niveau: level.label, ordreNiveau, chapitreSlug: c.slug, chapitreNumero: c.chapterNumber, chapitreTitre: c.title }
      const titreChapitre = texteBrut(c.title)
      res.push({ ...base, type: 'chapitre', numero: 0, titre: titreChapitre, autres: [], href: `/${level.slug}/${c.slug}`, normes: [normaliser(titreChapitre)] })
      for (const s of c.sections) {
        const titre = texteBrut(s.title)
        const autres = [s.titreCourt, s.kicker, ...s.blocks.map((b) => (b.kind === 'subheading' ? b.text : undefined))]
          .filter((x): x is string => !!x)
          .map(texteBrut)
          .filter((x, i, tous) => x && x !== titre && tous.indexOf(x) === i)
        res.push({
          ...base,
          type: 'etape',
          numero: s.number,
          titre,
          autres,
          sectionId: s.id,
          href: `/${level.slug}/${c.slug}#${encodeURIComponent(s.id)}`,
          normes: [titre, ...autres].map(normaliser),
        })
      }
      // Mots du cours : le mot et ses formes (« individu », « individus ») → le point où il est expliqué, sinon le lexique
      // de l'onglet Réviser.
      for (const m of c.lexique ?? []) {
        const section = m.etape ? c.sections.find((s) => s.id === m.etape) : undefined
        const titre = texteBrut(m.mot)
        const autres = (m.formes ?? []).map(texteBrut).filter((x, i, tous) => x && x !== titre && tous.indexOf(x) === i)
        res.push({
          ...base,
          type: 'mot',
          numero: section?.number ?? 0,
          ...(section ? { sectionId: section.id } : {}),
          titre,
          autres,
          href: section ? `/${level.slug}/${c.slug}#${encodeURIComponent(section.id)}` : `/${level.slug}/${c.slug}#reviser`,
          normes: [titre, ...autres].map(normaliser),
          resume: m.definition,
        })
      }
    }
  })
  // Exercices (générateurs des cartes « S'entraîner » et quiz de fin de chapitre), une entrée par code et par année.
  const vus = new Set<string>()
  LEVELS.forEach((level, ordreNiveau) => {
    for (const c of level.chapters) {
      const blocs: { b: Extract<Block, { kind: 'entrainement' }>; numero: number }[] = [
        ...c.sections.flatMap((s) => s.blocks.flatMap((b) => (b.kind === 'entrainement' ? [{ b, numero: s.number }] : []))),
        ...(c.recap.entrainement ? [{ b: c.recap.entrainement, numero: 0 }] : []),
      ]
      for (const { b, numero } of blocs) {
        const cle = `${level.slug}:${b.generatorId}`
        if (vus.has(cle)) continue
        vus.add(cle)
        res.push(entreeExercice(level.slug, level.label, ordreNiveau, c, b, numero))
      }
    }
  })
  index = res
  return res
}

function entreeExercice(levelSlug: string, niveau: string, ordreNiveau: number, c: ChapterContent, b: Extract<Block, { kind: 'entrainement' }>, numero: number): EntreeRecherche {
  // Même forme que le plan de révision : « Tableau de fréquences (gen33) ».
  const titre = `${texteBrut(b.title)} (${b.generatorId})`
  return {
    levelSlug,
    niveau,
    ordreNiveau,
    chapitreSlug: c.slug,
    chapitreNumero: c.chapterNumber,
    chapitreTitre: c.title,
    type: 'exercice',
    numero,
    titre,
    autres: [],
    href: generatorLink(b.chantier, b.generatorId),
    normes: [normaliser(titre)],
    code: normaliser(b.generatorId),
    ...(estGenerateurMigre(b.chantier, b.generatorId) ? {} : { externe: true }),
  }
}

/** Découpe `texte` en segments, les occurrences des mots surlignées. */
export function surligner(texte: string, mots: string[]): Segment[] {
  const { norme, carte } = normaliserAvecCarte(texte)
  const marque: boolean[] = Array.from({ length: texte.length }, () => false)
  for (const m of mots) {
    let i = norme.indexOf(m)
    while (i >= 0) {
      for (let k = i; k < i + m.length; k++) marque[carte[k]] = true
      i = norme.indexOf(m, i + m.length)
    }
  }
  const segments: Segment[] = []
  for (let i = 0; i < texte.length; i++) {
    const dernier = segments[segments.length - 1]
    if (dernier && dernier.surligne === marque[i]) dernier.texte += texte[i]
    else segments.push({ texte: texte[i], surligne: marque[i] })
  }
  return segments
}

/** Le mot commence-t-il un mot du texte (« vect » dans « … de vecteurs ») ? */
function debutDeMot(norme: string, mot: string): boolean {
  let i = norme.indexOf(mot)
  while (i >= 0) {
    if (i === 0 || !/[a-z0-9]/.test(norme[i - 1])) return true
    i = norme.indexOf(mot, i + 1)
  }
  return false
}

function score(e: EntreeRecherche, mots: string[], anneePreferee: string | null): number | null {
  let total = 0
  for (const m of mots) {
    const champ = e.normes.findIndex((n) => n.includes(m))
    if (champ < 0) return null
    // Titre > titre court / accroche > sous-titres ; début de mot > milieu de mot.
    total += (champ === 0 ? 10 : champ <= 2 ? 6 : 4) + (debutDeMot(e.normes[champ], m) ? 3 : 0)
  }
  if (e.type === 'chapitre') total += 4
  // Code d'exercice tapé en entier (« gen33 ») : cet exercice d'abord (« 6gen33 » contient aussi « gen33 »).
  if (e.code && mots.includes(e.code)) total += 25
  // Mot du cours tapé tel quel (« individu », « individus ») : sa définition d'abord.
  if (e.type === 'mot' && e.normes.includes(mots.join(' '))) total += 12
  if (anneePreferee && e.levelSlug === anneePreferee) total += 5
  return total
}

export const LIMITE_RESULTATS = 8

/** Définition coupée à ~110 caractères (au mot près). */
function court(t: string): string {
  if (t.length <= 110) return t
  const coupe = t.slice(0, 110)
  return `${coupe.slice(0, Math.max(coupe.lastIndexOf(' '), 80)).trimEnd()}…`
}

/** Résultats groupés par chapitre (le meilleur chapitre d'abord ; dans un chapitre : le chapitre
 * lui-même, puis ses étapes par pertinence et numéro), au plus `LIMITE_RESULTATS`. */
export function chercher(requete: string, anneePreferee: string | null, ordre: OrdreChapitres | null = null, points: OrdrePointsDuSite | null = null): { resultats: ResultatRecherche[]; total: number } {
  const mots = motsRequete(requete)
  if (!mots.length || normaliser(requete).trim().length < 2) return { resultats: [], total: 0 }
  // « Mon ordre des points » (0023, 12/12/2026) : l'élève qui a le code ne trouve pas un point masqué ; à égalité, les points
  // d'un chapitre viennent dans l'ordre du professeur ; numéro affiché = le sien (`siteVersProf`).
  const reglage = (e: EntreeRecherche) => reglagePointsDe(points?.ordre, { levelSlug: e.levelSlug, slug: e.chapitreSlug })
  const masque = (e: EntreeRecherche) => points?.source === 'classe' && !!e.sectionId && !!reglage(e)?.masques.includes(e.sectionId)
  const rangPoint = (e: EntreeRecherche) => {
    const r = reglage(e)
    const i = r && e.sectionId ? r.ordre.indexOf(e.sectionId) : -1
    return i >= 0 ? i : (r?.ordre.length ?? 0) + e.numero
  }
  const trouves: { e: EntreeRecherche; s: number }[] = []
  for (const e of construireIndex()) {
    if (masque(e)) continue
    const s = score(e, mots, anneePreferee)
    if (s !== null) trouves.push({ e, s })
  }
  // « Mon ordre des chapitres » (11/12/2026) : à égalité, rang et numéro du professeur connecté ou de la classe de l'élève.
  const rang = (e: EntreeRecherche) => rangDuSite(e.levelSlug, e.chapitreSlug, ordre)
  const numero = (e: EntreeRecherche) => numeroDuSite({ slug: e.chapitreSlug, levelSlug: e.levelSlug, title: e.chapitreTitre, chapterNumber: e.chapitreNumero }, ordre)
  const groupes = new Map<string, { meilleur: number; items: { e: EntreeRecherche; s: number }[] }>()
  for (const t of trouves) {
    const cle = t.e.href.split('#')[0]
    const g = groupes.get(cle) ?? { meilleur: 0, items: [] }
    g.meilleur = Math.max(g.meilleur, t.s)
    g.items.push(t)
    groupes.set(cle, g)
  }
  const ordonnes = [...groupes.values()]
    .sort((a, b) => b.meilleur - a.meilleur || a.items[0].e.ordreNiveau - b.items[0].e.ordreNiveau || rang(a.items[0].e) - rang(b.items[0].e))
    .flatMap((g) => g.items.sort((a, b) => (a.e.type === 'chapitre' ? -1 : b.e.type === 'chapitre' ? 1 : b.s - a.s || rangPoint(a.e) - rangPoint(b.e))))
  const resultats = ordonnes.slice(0, LIMITE_RESULTATS).map(({ e }) => {
    const absentsDuTitre = mots.filter((m) => !e.normes[0].includes(m))
    const champDetail = absentsDuTitre.length ? e.autres.find((_, i) => absentsDuTitre.some((m) => e.normes[i + 1].includes(m))) : undefined
    // Numéro AFFICHÉ (« Mon ordre des points » : celui du professeur ; point masqué : sans numéro).
    const r = reglage(e)
    const chap = r ? LEVELS.find((l) => l.slug === e.levelSlug)?.chapters.find((c) => c.slug === e.chapitreSlug) : undefined
    const n = chap && e.numero > 0 ? (siteVersProf(chap, r).get(e.numero) ?? 0) : e.numero
    const ou = n > 0 ? `${e.chapitreTitre} · point ${n} · ${e.niveau}` : `${e.chapitreTitre} · ${e.niveau}`
    const contexte =
      e.type === 'chapitre'
        ? numero(e) === null
          ? `Chapitre · ${e.niveau}`
          : `Chapitre ${numero(e)} · ${e.niveau}`
        : e.type === 'mot'
          ? `Mot du cours · ${ou}`
          : e.type === 'exercice'
            ? `Exercice · ${ou}`
            : ou
    // Mot du cours : la forme cherchée (si ce n'est pas le mot), puis la définition (courte).
    const detail = e.resume ? surligner(`${champDetail ? `${champDetail} — ` : ''}${court(texteBrut(e.resume))}`, mots) : champDetail ? surligner(champDetail, mots) : null
    return {
      entree: e,
      contexte,
      titre: surligner(e.titre, mots),
      detail,
    }
  })
  return { resultats, total: ordonnes.length }
}
