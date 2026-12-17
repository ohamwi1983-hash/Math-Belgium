import type { Block, ChapterContent } from '../content/types'
import { LEVELS, findChapter } from '../content/chaptersIndex'
import {
  appliquerCorrections,
  decouperCible,
  empreinteAncre,
  empreinteTexte,
  lireCible,
  lireCibleAjout,
  lireCibleMasque,
  lireTexte,
  traduireCibleCorrection,
  type CorrectionPublique,
  type LigneListe,
  type NatureCorrection,
  type VersionCorrection,
} from './correctionsCours'

/**
 * Onglet « Corrections du cours » de l'administration (maquettes 5 et 6) — LOGIQUE PURE.
 *
 * Chaque texte corrigé (niveau, chapitre, cible) donne UNE ligne : sa version en vigueur (la plus récente), son
 * historique, et son ÉTAT, calculé en appliquant les corrections au chapitre d'ORIGINE (celui du code) :
 * - `en-ligne` : appliquée (les élèves la voient ; peut-être retrouvée ailleurs dans le point : `deplacee`) — « à intégrer » ;
 * - `mise-de-cote` : le texte d'origine n'est plus dans le code (empreinte), rien n'est écrasé ;
 * - `a-archiver` : le code contient déjà la correction (« Intègre mes corrections » fait) ;
 * - `retiree` : retour au texte d'origine (`valeur` NULL, ou bloc de nouveau visible), montrée 30 jours ;
 * - `archivee` : marquée « intégrée » (`etat = 'integree'`) — repliée en bas de la liste.
 * Aussi : lieu lisible d'une cible (« Point 4 · paragraphe 2 »), comparaison mot à mot (formules, gras et liens
 * jamais coupés), proposition de fusion pour une mise de côté, rappel « Intègre mes corrections ».
 */

export type EtatCorrection = 'en-ligne' | 'mise-de-cote' | 'a-archiver' | 'retiree' | 'archivee'

export interface LieuCorrection {
  /** « Point 4 · paragraphe 2 », « Mots du cours · « médiane » »… */
  titre: string
  /** Précision (« « Méthode » · ligne 2 », « après l'encadré « Méthode » ») ou titre du point. */
  sousTitre: string
  /** Fragment de l'adresse du chapitre : `#<section>`, `#reviser` ou '' (carte du chapitre). */
  ancre: string
  /** Rang de la section (−1 avant les points, 1000 après) : tri. */
  rang: number
}

export interface LigneCorrection {
  /** `niveau/chapitre|cible` */
  cle: string
  niveau: string
  chapitre: string
  /** Version en vigueur. */
  version: VersionCorrection
  /** Toutes les versions de ce texte, plus récentes d'abord. */
  versions: VersionCorrection[]
  etat: EtatCorrection
  /** Où la correction s'applique vraiment (texte retrouvé ailleurs dans le point) ; = `version.cible` sinon. */
  cibleReelle: string
  deplacee: boolean
  /** Texte actuel du CODE à la cible (texte) ; pour un ajout / masquage : début du bloc actuel à l'ancre. */
  texteActuel: string | null
  /** Faux si le chapitre n'existe plus dans le code. */
  chapitreConnu: boolean
  lieu: LieuCorrection
}

export const JOURS_RETIREES = 30

// ---------------------------------------------------------------------------------------------------------------
// Lieu lisible d'une cible
// ---------------------------------------------------------------------------------------------------------------

const ETIQUETTE_DEFAUT: Partial<Record<Block['kind'], string>> = {
  rappel: 'Rappel',
  methode: 'Méthode',
  attention: 'Attention',
  astuce: 'Astuce',
  piege: 'Piège classique',
  intuition: 'Intuition',
  definition: 'Définitions',
}

const NOM_KIND: Partial<Record<Block['kind'], string>> = {
  subheading: 'sous-titre',
  illustration: 'figure',
  illustrationGroup: 'figures',
  signTable: 'tableau de signes',
  featureTable: 'tableau',
  operationChain: 'chaîne de calcul',
  tablePhi: 'table',
  video: 'vidéo',
  entrainement: 'carte « S’entraîner »',
  atelier: 'atelier',
  wrongRight: 'vrai / faux',
  historique: '« Le sais-tu ? »',
  application: '« Dans la vraie vie »',
}

/** Début d'un texte RichText, en clair (sans `**`, liens réduits à leur texte), formule gardée entière. */
export function debutTexte(texte: string, max = 60): string {
  const propre = texte
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[\[([^\]|#]+?)(?:#([^\]|]+?))?(?:\|([^\]]+?))?\]\]/g, (_m, ch: string, _s, t?: string) => t ?? ch)
    .replace(/\s+/g, ' ')
    .trim()
  if (propre.length <= max) return propre
  let fin = propre.lastIndexOf(' ', max)
  if (fin < max / 2) fin = max
  // Ne jamais couper une formule : si un `$` reste ouvert, aller jusqu'à sa fermeture.
  const morceau = propre.slice(0, fin)
  if ((morceau.match(/\$/g)?.length ?? 0) % 2 === 1) {
    const ferme = propre.indexOf('$', fin)
    if (ferme >= 0) return `${propre.slice(0, ferme + 1)}…`
  }
  return `${morceau}…`
}

/** Texte représentatif d'un bloc (début), pour le désigner. */
export function texteDuBloc(bloc: Block | undefined): string {
  if (!bloc) return ''
  const o = bloc as unknown as Record<string, unknown>
  if (typeof o.text === 'string' && o.text) return o.text
  if (Array.isArray(o.items) && typeof o.items[0] === 'string') return o.items[0]
  if (bloc.kind === 'exemple') return bloc.badge ?? bloc.formula ?? ''
  if (bloc.kind === 'exempleLibre') return bloc.label ?? texteDuBloc(bloc.blocks[0])
  if (bloc.kind === 'wrongRight') return bloc.wrong
  if (typeof o.titre === 'string') return o.titre
  if (typeof o.title === 'string') return o.title
  if (typeof o.label === 'string') return o.label
  if (typeof o.caption === 'string') return o.caption
  return ''
}

function rangMemeKind(blocs: Block[], i: number): number {
  let n = 0
  for (let k = 0; k <= i; k++) if (blocs[k]?.kind === blocs[i]?.kind) n++
  return n
}

/** Nom court d'un bloc (« paragraphe 2 », « encadré », « exemple résolu ») et sa précision (« « Méthode » »). */
function nomBloc(blocs: Block[], i: number): { court: string; precision: string | null } {
  const b = blocs[i]
  if (!b) return { court: `bloc ${i + 1}`, precision: null }
  if (b.kind === 'para') return { court: `paragraphe ${rangMemeKind(blocs, i)}`, precision: null }
  if (b.kind === 'list') return { court: `liste ${rangMemeKind(blocs, i)}`, precision: null }
  if (b.kind === 'exemple') return { court: 'exemple résolu', precision: b.badge ? `« ${b.badge} »` : null }
  if (b.kind === 'exempleLibre') {
    const l = (b.label ?? '').replace(/^Exemple résolu\s*[—–-]\s*/i, '').trim()
    return { court: 'exemple résolu', precision: l ? `« ${l} »` : null }
  }
  const defaut = ETIQUETTE_DEFAUT[b.kind]
  if (defaut) {
    const label = (b as { label?: string }).label
    return { court: 'encadré', precision: `« ${label || defaut} »` }
  }
  const t = texteDuBloc(b)
  return { court: NOM_KIND[b.kind] ?? b.kind, precision: t ? `« ${debutTexte(t, 40)} »` : null }
}

/** Désignation longue d'un bloc (« l'encadré « Méthode » », « le paragraphe 2 »). */
function blocEnClair(blocs: Block[], i: number): string {
  const { court, precision } = nomBloc(blocs, i)
  const nom = court.startsWith('«') ? `encadré ${court}` : court
  const art = nom.startsWith('figures')
    ? 'les '
    : /^(liste|vidéo|table\b|figure|chaîne|carte)/.test(nom)
      ? 'la '
      : /^[aeéèêiouy]/i.test(nom)
        ? 'l’'
        : 'le '
  return `${art}${nom}${precision ? ` ${precision}` : ''}`
}

/** Précision d'un champ dans un bloc (`text`, `items/2`, `steps/1/text`, `blocks/0/text`…). */
function precisionChamp(bloc: Block | undefined, segs: string[]): string | null {
  if (!bloc || segs.length === 0) return null
  const [a, b] = segs
  if (a === 'items') return `ligne ${Number(b) + 1}`
  if (a === 'steps') return `étape ${Number(b) + 1}`
  if (a === 'result') return 'résultat'
  if (a === 'wrong') return 'le faux'
  if (a === 'right') return 'le juste'
  if (a === 'blocks') return `morceau ${Number(b) + 1}`
  return null
}

function titrePointDe(s: ChapterContent['sections'][number]): string {
  return s.titreCourt ?? s.title
}

/** Lieu lisible d'une cible dans le chapitre d'origine. */
export function decrireCible(ch: ChapterContent | undefined, cibleEcrite: string, nature: NatureCorrection): LieuCorrection {
  if (!ch) return { titre: cibleEcrite, sousTitre: 'chapitre introuvable dans le code', ancre: '', rang: 0 }
  // Cible écrite pour un ancien point (ou une ancienne introduction) d'un chapitre redécoupé : décrite à sa place actuelle.
  const cible = traduireCibleCorrection(ch, cibleEcrite)
  const { conteneur, segments } = decouperCible(cible)

  const decrireDansBlocs = (blocs: Block[], prefixe: string, titreZone: string, ancre: string, rang: number): LieuCorrection => {
    const aj = lireCibleAjout(cible)
    if (nature === 'ajout' && aj) {
      return { titre: `${prefixe} · ajout`, sousTitre: aj.apres < 0 ? `au début · ${titreZone}` : `après ${blocEnClair(blocs, aj.apres)}`, ancre, rang }
    }
    const ma = lireCibleMasque(cible)
    if (nature === 'masquer' && ma) {
      const { court, precision } = nomBloc(blocs, ma.indice)
      const t = texteDuBloc(blocs[ma.indice])
      const accord = court.startsWith('figures') ? 'es' : /^(liste|vidéo|table\b|figure|chaîne|carte)/.test(court) ? 'e' : ''
      return { titre: `${prefixe} · ${court} masqué${accord}`, sousTitre: precision ?? (t ? `« ${debutTexte(t, 50)} »` : titreZone), ancre, rang }
    }
    // segments : blocks / i / champ…
    const i = Number(segments[1])
    const { court, precision } = nomBloc(blocs, i)
    const champ = precisionChamp(blocs[i], segments.slice(2))
    const sous = [precision, champ].filter(Boolean).join(' · ')
    return { titre: `${prefixe} · ${court}`, sousTitre: sous || titreZone, ancre, rang }
  }

  if (conteneur === 'lede') return { titre: 'Présentation du chapitre', sousTitre: 'texte d’accueil (chapeau)', ancre: '', rang: -2 }
  if (conteneur === 'intro' && ch.intro) {
    return decrireDansBlocs(ch.intro.blocks, 'Avant de commencer', ch.intro.title, '', -1)
  }
  if (conteneur.startsWith('s:')) {
    const id = conteneur.slice(2)
    const idx = ch.sections.findIndex((s) => s.id === id)
    const s = ch.sections[idx]
    if (!s) return { titre: `Point « ${id} »`, sousTitre: 'point introuvable dans le code', ancre: `#${id}`, rang: 999 }
    const prefixe = `Point ${s.number}`
    const titreZone = titrePointDe(s)
    const ancre = `#${s.id}`
    const [champ, a, b] = segments
    if (champ === 'blocks') return decrireDansBlocs(s.blocks, prefixe, titreZone, ancre, idx)
    if (champ === 'essentiel') return { titre: `${prefixe} · L’essentiel`, sousTitre: `phrase ${Number(a) + 1} · ${titreZone}`, ancre, rang: idx }
    if (champ === 'enTroisPhrases') return { titre: `${prefixe} · « Je n’ai pas compris » en 3 phrases`, sousTitre: `phrase ${Number(a) + 1} · ${titreZone}`, ancre, rang: idx }
    if (champ === 'cartes') return { titre: `${prefixe} · carte « Teste-toi » ${Number(a) + 1}`, sousTitre: `${b === 'reponse' ? 'réponse' : 'question'} · ${titreZone}`, ancre, rang: idx }
    if (champ === 'utilise') return { titre: `${prefixe} · rappel « Ce point utilise »`, sousTitre: s.utilise?.[Number(a)]?.cible ?? titreZone, ancre, rang: idx }
    return { titre: prefixe, sousTitre: titreZone, ancre, rang: idx }
  }
  if (conteneur === 'recap') {
    const [champ, a, b] = segments
    if (champ === 'items') return { titre: `Ce qu’il faut retenir · phrase ${Number(a) + 1}`, sousTitre: 'synthèse du chapitre', ancre: '#reviser', rang: 1000 }
    if (champ === 'checklist') return { titre: 'Ce qu’il faut retenir · liste de vérification', sousTitre: `ligne ${Number(b) + 1}`, ancre: '#reviser', rang: 1000 }
    return { titre: 'Ce qu’il faut retenir · la suite', sousTitre: 'synthèse du chapitre', ancre: '#reviser', rang: 1000 }
  }
  if (conteneur === 'formulaire' && ch.formulaire) {
    const g = ch.formulaire.groups[Number(segments[1])]
    const f = Number(segments[3])
    return { titre: `Formulaire · formule ${f + 1}${segments[4] === 'condition' ? ' (condition)' : ''}`, sousTitre: g ? `« ${g.title} »` : 'formulaire', ancre: '#reviser', rang: 1001 }
  }
  if (conteneur.startsWith('lexique:')) {
    const mot = conteneur.slice(8)
    const m = ch.lexique?.find((x) => x.mot === mot)
    return { titre: `Mots du cours · « ${mot} »`, sousTitre: segments[0] === 'exemple' ? 'exemple' : 'définition', ancre: m?.etape ? `#${m.etape}` : '#reviser', rang: 1002 }
  }
  return { titre: cible, sousTitre: '', ancre: '', rang: 0 }
}

// ---------------------------------------------------------------------------------------------------------------
// États
// ---------------------------------------------------------------------------------------------------------------

function estRetour(v: VersionCorrection): boolean {
  return v.valeur === null || (v.nature === 'masquer' && v.valeur !== 'oui')
}

function versPublique(v: VersionCorrection): CorrectionPublique {
  return { id: v.id, cible: v.cible, nature: v.nature, empreinte: v.empreinte, valeur: v.valeur ?? '', cree_le: v.cree_le }
}

/** Texte actuel à l'ancre d'un ajout / masquage (début du bloc), ou null. */
function texteAncre(ch: ChapterContent, v: VersionCorrection): string | null {
  const a = lireCibleAjout(v.cible)
  const m = lireCibleMasque(v.cible)
  const blocs = a?.blocs ?? m?.blocs
  const i = a ? a.apres : m ? m.indice : -1
  if (!blocs || i < 0) return null
  const liste = lireCible(ch, blocs)
  if (!Array.isArray(liste) || i >= liste.length) return null
  return texteDuBloc(liste[i] as Block)
}

/**
 * Une ligne par texte corrigé, avec son état. `toutes` : l'historique complet (`listerToutesVersions`).
 * `trouver` : le chapitre d'origine (par défaut `findChapter`). Les retours à l'origine de plus de 30 jours sont omis.
 */
export function lignesCorrections(
  toutes: VersionCorrection[],
  options: { maintenant?: number; trouver?: (niveau: string, chapitre: string) => ChapterContent | undefined } = {},
): LigneCorrection[] {
  const maintenant = options.maintenant ?? Date.now()
  const trouver = options.trouver ?? findChapter
  const parCle = new Map<string, VersionCorrection[]>()
  for (const v of toutes) {
    const cle = `${v.niveau}/${v.chapitre}|${v.cible}`
    const l = parCle.get(cle)
    if (l) l.push(v)
    else parCle.set(cle, [v])
  }
  const parChapitre = new Map<string, { niveau: string; chapitre: string; cles: string[] }>()
  for (const [cle, versions] of parCle) {
    versions.sort((a, b) => (a.cree_le < b.cree_le ? 1 : a.cree_le > b.cree_le ? -1 : 0))
    const v = versions[0]
    const c = `${v.niveau}/${v.chapitre}`
    const e = parChapitre.get(c)
    if (e) e.cles.push(cle)
    else parChapitre.set(c, { niveau: v.niveau, chapitre: v.chapitre, cles: [cle] })
  }

  const lignes: LigneCorrection[] = []
  for (const { niveau, chapitre, cles } of parChapitre.values()) {
    const ch = trouver(niveau, chapitre)
    const enVigueur = cles.map((k) => parCle.get(k)![0])
    const actives = enVigueur.filter((v) => v.etat === 'active' && !estRetour(v))
    const res = ch ? appliquerCorrections(ch, actives.map(versPublique)) : null
    const appliquees = new Map(res?.appliquees.map((a) => [a.correction.id, a.cibleReelle]) ?? [])
    const misesDeCote = new Map(res?.misesDeCote.map((m) => [m.correction.id, m.texteActuel]) ?? [])
    const integrees = new Set(res?.integrees.map((c) => c.id) ?? [])

    for (const k of cles) {
      const versions = parCle.get(k)!
      const v = versions[0]
      let etat: EtatCorrection
      let cibleReelle = v.cible
      let texteActuel: string | null = null
      if (v.etat === 'integree') etat = 'archivee'
      else if (estRetour(v)) {
        if (maintenant - Date.parse(v.cree_le) > JOURS_RETIREES * 86400000) continue
        etat = 'retiree'
      } else if (!ch) etat = 'mise-de-cote'
      else if (integrees.has(v.id)) etat = 'a-archiver'
      else if (misesDeCote.has(v.id)) {
        etat = 'mise-de-cote'
        texteActuel = v.nature === 'texte' ? misesDeCote.get(v.id) ?? null : null
      } else {
        etat = 'en-ligne'
        cibleReelle = appliquees.get(v.id) ?? v.cible
      }
      if (ch && texteActuel === null) texteActuel = v.nature === 'texte' ? lireTexte(ch, cibleReelle) : texteAncre(ch, v)
      lignes.push({
        cle: k,
        niveau,
        chapitre,
        version: v,
        versions,
        etat,
        cibleReelle,
        deplacee: cibleReelle !== v.cible,
        texteActuel,
        chapitreConnu: !!ch,
        lieu: decrireCible(ch, cibleReelle, v.nature),
      })
    }
  }
  return lignes
}

export interface ComptesCorrections {
  /** Toutes les lignes visibles (hors archivées). */
  toutes: number
  enLigne: number
  misesDeCote: number
  aArchiver: number
  retirees: number
  archivees: number
}

export function compterLignes(lignes: LigneCorrection[]): ComptesCorrections {
  const n = (e: EtatCorrection) => lignes.filter((l) => l.etat === e).length
  const archivees = n('archivee')
  return { toutes: lignes.length - archivees, enLigne: n('en-ligne'), misesDeCote: n('mise-de-cote'), aArchiver: n('a-archiver'), retirees: n('retiree'), archivees }
}

// ---------------------------------------------------------------------------------------------------------------
// Ordre, groupes, liste pour l'assistant, rappel
// ---------------------------------------------------------------------------------------------------------------

function rangChapitre(niveau: string, chapitre: string): [number, number] {
  const ni = LEVELS.findIndex((l) => l.slug === niveau)
  const ci = ni >= 0 ? LEVELS[ni].chapters.findIndex((c) => c.slug === chapitre) : -1
  return [ni < 0 ? 999 : ni, ci < 0 ? 999 : ci]
}

const ORDRE_ETAT: Record<EtatCorrection, number> = { 'mise-de-cote': 0, 'en-ligne': 1, 'a-archiver': 2, retiree: 3, archivee: 4 }

/** Ordre d'affichage : année (`LEVELS`), chapitre, mises de côté d'abord, puis point, puis date. */
export function trierLignes(lignes: LigneCorrection[]): LigneCorrection[] {
  return [...lignes].sort((a, b) => {
    const [na, ca] = rangChapitre(a.niveau, a.chapitre)
    const [nb, cb] = rangChapitre(b.niveau, b.chapitre)
    return na - nb || ca - cb || a.chapitre.localeCompare(b.chapitre) || ORDRE_ETAT[a.etat] - ORDRE_ETAT[b.etat] || a.lieu.rang - b.lieu.rang || a.version.cree_le.localeCompare(b.version.cree_le)
  })
}

export interface GroupeChapitre {
  niveau: string
  chapitre: string
  /** « 4e · Statistique descriptive à une variable » */
  titre: string
  lignes: LigneCorrection[]
}

export function libelleChapitre(niveau: string, chapitre: string): string {
  const lv = LEVELS.find((l) => l.slug === niveau)
  const ch = lv?.chapters.find((c) => c.slug === chapitre)
  return `${lv?.label ?? niveau} · ${ch?.title ?? chapitre}`
}

/** Groupes par chapitre, dans l'ordre de `trierLignes`. */
export function grouperParChapitre(lignes: LigneCorrection[]): GroupeChapitre[] {
  const r: GroupeChapitre[] = []
  for (const l of trierLignes(lignes)) {
    const dernier = r[r.length - 1]
    if (dernier && dernier.niveau === l.niveau && dernier.chapitre === l.chapitre) dernier.lignes.push(l)
    else r.push({ niveau: l.niveau, chapitre: l.chapitre, titre: libelleChapitre(l.niveau, l.chapitre), lignes: [l] })
  }
  return r
}

/** Lignes de « Copier la liste pour l'assistant » : versions en vigueur actives en ligne (pas encore dans le code). */
export function lignesPourAssistant(lignes: LigneCorrection[]): LigneListe[] {
  return trierLignes(lignes.filter((l) => l.etat === 'en-ligne')).map((l) => ({
    niveau: l.niveau,
    chapitre: l.chapitre,
    cible: l.cibleReelle,
    nature: l.version.nature,
    origine: l.version.origine ?? (l.version.nature === 'texte' ? l.texteActuel : null),
    valeur: l.version.valeur,
    cree_le: l.version.cree_le,
  }))
}

export interface RappelIntegration {
  /** Corrections en ligne, pas encore dans le code. */
  aIntegrer: number
  /** Date (ISO) de la plus ancienne. */
  plusAncienne: string | null
  /** Plus de 10 corrections attendent. */
  tropNombreuses: boolean
  /** La plus ancienne attend depuis plus d'un mois. */
  tropAncienne: boolean
  afficher: boolean
}

export const SEUIL_RAPPEL = 10

/** Rappel « Intègre mes corrections » : plus de 10 corrections attendent, ou la plus ancienne depuis plus d'un mois. */
export function rappelIntegration(lignes: LigneCorrection[], maintenant = Date.now()): RappelIntegration {
  const attente = lignes.filter((l) => l.etat === 'en-ligne')
  const plusAncienne = attente.reduce<string | null>((m, l) => (m === null || l.version.cree_le < m ? l.version.cree_le : m), null)
  let tropAncienne = false
  if (plusAncienne) {
    const d = new Date(plusAncienne)
    d.setMonth(d.getMonth() + 1)
    tropAncienne = d.getTime() < maintenant
  }
  const tropNombreuses = attente.length > SEUIL_RAPPEL
  return { aIntegrer: attente.length, plusAncienne, tropNombreuses, tropAncienne, afficher: tropNombreuses || tropAncienne }
}

// ---------------------------------------------------------------------------------------------------------------
// Comparaison mot à mot et fusion
// ---------------------------------------------------------------------------------------------------------------

/** Jetons d'un texte RichText : formule `$…$`, gras `**…**`, lien `[[…]]` (jamais coupés), espaces, mots. */
export function jetons(texte: string): string[] {
  return texte.match(/\$[^$]+\$|\*\*[^*]+\*\*|\[\[[^\]]+\]\]|\s+|[^\s$*[]+|[\s\S]/g) ?? []
}

const estEspace = (t: string) => /^\s+$/.test(t)
const nbMots = (ts: string[]) => ts.filter((t) => !estEspace(t)).length

interface Morceau {
  /** Début / fin dans les jetons d'origine. */
  debut: number
  fin: number
  /** Jetons qui remplacent `a[debut..fin)`. */
  ins: string[]
}

const MAX_CELLULES = 250_000

/** Changements de `a` vers `b` (jetons), regroupés : deux changements séparés par moins de 3 mots n'en font qu'un. */
function morceaux(a: string[], b: string[]): Morceau[] {
  let p = 0
  while (p < a.length && p < b.length && a[p] === b[p]) p++
  let s = 0
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++
  const A = a.slice(p, a.length - s)
  const B = b.slice(p, b.length - s)
  const n = A.length
  const m = B.length
  if (n === 0 && m === 0) return []
  // Opérations '=' / '-' / '+' (plus longue sous-suite commune ; trop grand : tout remplacé).
  const ops: { t: '=' | '-' | '+'; ia: number; jeton: string }[] = []
  if (n * m > MAX_CELLULES) {
    A.forEach((x, k) => ops.push({ t: '-', ia: p + k, jeton: x }))
    B.forEach((x) => ops.push({ t: '+', ia: p + n, jeton: x }))
  } else {
    const L = new Int32Array((n + 1) * (m + 1))
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--) L[i * (m + 1) + j] = A[i] === B[j] ? L[(i + 1) * (m + 1) + j + 1] + 1 : Math.max(L[(i + 1) * (m + 1) + j], L[i * (m + 1) + j + 1])
    let i = 0
    let j = 0
    while (i < n || j < m) {
      if (i < n && j < m && A[i] === B[j]) {
        ops.push({ t: '=', ia: p + i, jeton: A[i] })
        i++
        j++
      } else if (j < m && (i === n || L[i * (m + 1) + j + 1] >= L[(i + 1) * (m + 1) + j])) {
        ops.push({ t: '+', ia: p + i, jeton: B[j] })
        j++
      } else {
        ops.push({ t: '-', ia: p + i, jeton: A[i] })
        i++
      }
    }
  }
  // Morceaux bruts, puis regroupés à travers les petits intervalles inchangés.
  const bruts: Morceau[] = []
  let cour: Morceau | null = null
  for (const o of ops) {
    if (o.t === '=') {
      if (cour) bruts.push(cour)
      cour = null
      continue
    }
    if (!cour) cour = { debut: o.ia, fin: o.ia, ins: [] }
    if (o.t === '-') cour.fin = o.ia + 1
    else cour.ins.push(o.jeton)
  }
  if (cour) bruts.push(cour)
  const r: Morceau[] = []
  for (const mo of bruts) {
    const prec = r[r.length - 1]
    if (prec && nbMots(a.slice(prec.fin, mo.debut)) < 3) {
      const entre = a.slice(prec.fin, mo.debut)
      prec.ins = [...prec.ins, ...entre, ...mo.ins]
      prec.fin = mo.fin
    } else r.push({ ...mo, ins: [...mo.ins] })
  }
  return r
}

export interface SegmentDiff {
  t: '=' | '-' | '+'
  s: string
}

/** Comparaison mot à mot de `avant` vers `apres` (formules, gras et liens entiers). */
export function diffMots(avant: string, apres: string): SegmentDiff[] {
  const a = jetons(avant)
  const segs: SegmentDiff[] = []
  let pos = 0
  for (const mo of morceaux(a, jetons(apres))) {
    if (mo.debut > pos) segs.push({ t: '=', s: a.slice(pos, mo.debut).join('') })
    if (mo.fin > mo.debut) segs.push({ t: '-', s: a.slice(mo.debut, mo.fin).join('') })
    if (mo.ins.length) segs.push({ t: '+', s: mo.ins.join('') })
    pos = mo.fin
  }
  if (pos < a.length) segs.push({ t: '=', s: a.slice(pos).join('') })
  return segs
}

/** Raccourcit les longs passages inchangés (« … »), en gardant `contexte` mots autour des changements. */
export function resumeDiff(segs: SegmentDiff[], contexte = 6): SegmentDiff[] {
  if (!segs.some((s) => s.t !== '=')) return segs
  return segs.map((seg, k) => {
    if (seg.t !== '=') return seg
    const ts = jetons(seg.s)
    const mots = nbMots(ts)
    const premier = k === 0
    const dernier = k === segs.length - 1
    const garder = (debut: boolean, n: number) => {
      // n mots au début (debut = true) ou à la fin du passage
      const r: string[] = []
      let compte = 0
      const liste = debut ? ts : [...ts].reverse()
      for (const t of liste) {
        if (!estEspace(t)) {
          if (compte === n) break
          compte++
        }
        r.push(t)
      }
      return (debut ? r : r.reverse()).join('')
    }
    if (premier && !dernier && mots > contexte) return { t: '=', s: `… ${garder(false, contexte).trimStart()}` }
    if (dernier && !premier && mots > contexte) return { t: '=', s: `${garder(true, contexte).trimEnd()} …` }
    if (!premier && !dernier && mots > 2 * contexte + 2) return { t: '=', s: `${garder(true, contexte).trimEnd()} … ${garder(false, contexte).trimStart()}` }
    return seg
  })
}

export interface Fusion {
  texte: string
  /** Changements du nouveau texte du code gardés. */
  gardes: number
  /** Changements du nouveau texte du code écartés (ils touchaient le passage de la correction). */
  ecartes: number
}

/**
 * Proposition pour une correction mise de côté : le NOUVEAU texte du code, avec les changements de la correction
 * (d'`origine` vers `valeur`) remis à leur place. Là où le code a changé le même passage, la correction gagne
 * (« votre phrase reprend sa place ») ; ailleurs, les changements du code sont gardés.
 */
export function fusionnerTextes(origine: string, valeur: string, actuel: string): Fusion {
  const o = jetons(origine)
  const mA = morceaux(o, jetons(valeur))
  const mB = morceaux(o, jetons(actuel))
  const conflit = (x: Morceau, y: Morceau) =>
    (x.debut < y.fin && y.debut < x.fin) || x.debut === y.debut || (x.debut === x.fin && y.debut < x.debut && x.debut < y.fin) || (y.debut === y.fin && x.debut < y.debut && y.debut < x.fin)
  const gardes = mB.filter((b) => !mA.some((a) => conflit(a, b)))
  const tous = [...mA, ...gardes].sort((x, y) => x.debut - y.debut || x.fin - y.fin)
  let pos = 0
  let r = ''
  for (const mo of tous) {
    r += o.slice(pos, mo.debut).join('') + mo.ins.join('')
    pos = mo.fin
  }
  r += o.slice(pos).join('')
  return { texte: r, gardes: gardes.length, ecartes: mB.length - gardes.length }
}

// ---------------------------------------------------------------------------------------------------------------
// Nouvelles versions (« Réappliquer sur le nouveau texte », « Garder le nouveau texte du code »)
// ---------------------------------------------------------------------------------------------------------------

export interface VersionAEnregistrer {
  niveau: string
  chapitre: string
  cible: string
  nature: NatureCorrection
  empreinte: string
  origine: string | null
  valeur: string | null
}

/**
 * Nouvelle version qui vise le texte ACTUEL du code (nouvelle empreinte, nouvelle origine) — texte : `valeur` donnée ;
 * ajout : même paragraphe, ancré sur le bloc actuel ; masquage : bloc actuel masqué. `null` si impossible (le texte
 * ou le bloc n'existe plus).
 */
export function versionReappliquee(ligne: LigneCorrection, ch: ChapterContent | undefined, valeur?: string): VersionAEnregistrer | null {
  if (!ch) return null
  const v = ligne.version
  const base = { niveau: v.niveau, chapitre: v.chapitre, cible: v.cible, nature: v.nature }
  if (v.nature === 'texte') {
    const actuel = lireTexte(ch, v.cible)
    if (actuel === null) return null
    return { ...base, empreinte: empreinteTexte(actuel), origine: actuel, valeur: valeur ?? v.valeur }
  }
  const a = lireCibleAjout(v.cible)
  const m = lireCibleMasque(v.cible)
  const blocs = a?.blocs ?? m?.blocs
  const i = a ? a.apres : m ? m.indice : null
  if (!blocs || i === null) return null
  const empreinte = empreinteAncre(ch, blocs, i)
  if (empreinte === null) return null
  return { ...base, empreinte, origine: v.origine, valeur: v.nature === 'masquer' ? 'oui' : (valeur ?? v.valeur) }
}

/** Version « retour au texte d'origine » (garder le texte du code, abandonner l'ajout ou le masquage). */
export function versionRetour(ligne: LigneCorrection): VersionAEnregistrer {
  const v = ligne.version
  return { niveau: v.niveau, chapitre: v.chapitre, cible: v.cible, nature: v.nature, empreinte: v.empreinte, origine: v.origine, valeur: null }
}

// ---------------------------------------------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------------------------------------------

const FORMAT_DATE = new Intl.DateTimeFormat('fr-BE', { timeZone: 'Europe/Brussels', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

function parties(iso: string): Record<string, string> {
  const r: Record<string, string> = {}
  for (const p of FORMAT_DATE.formatToParts(new Date(iso))) r[p.type] = p.value
  return r
}

/** « 01/12 · 14 h 32 » (heure de Bruxelles). */
export function dateHeureCourte(iso: string): string {
  const p = parties(iso)
  return `${p.day}/${p.month} · ${Number(p.hour)} h ${p.minute}`
}

/** « 01/12/2026 » */
export function dateLongue(iso: string): string {
  const p = parties(iso)
  return `${p.day}/${p.month}/${p.year}`
}

/** « 01/12 » */
export function dateJour(iso: string): string {
  const p = parties(iso)
  return `${p.day}/${p.month}`
}
