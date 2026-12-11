/**
 * Traceur : courbes d'équation, coniques commentées, régions, courbes paramétrées (planche 2 de « projection 2 », validée
 * le 29/11/2026 avec toutes ses propositions). PUR (aucun React, aucun DOM).
 *
 * - UNE seule case : `lireCourbe` reconnaît seule le genre — « y = f(x) » (fonction, comme avant), une équation F(x ; y) = 0
 *   quelconque (« x² + y² = 9 », « xy = k »), une inéquation (« x² + y² <= 9 », « y > x² » : région), une courbe paramétrée
 *   (« (3cos t ; 2sin t) », « x = 3cos t ; y = 2sin t »). Parseur MAISON de la calculatrice : y et t y sont des
 *   « paramètres » que la compilation traite en variables (`compilerXY`) ; toute autre lettre reste un curseur.
 * - Tracé d'une équation (`tracerImplicite`) : marching squares sur une grille de 4 px logiques (donc adaptée au zoom),
 *   point de passage affiné par bissection sur chaque arête, cases-selles tranchées par la valeur au centre, segments
 *   RACCORDÉS en polylignes ; une arête où |F| ne diminue pas en affinant est une asymptote (1/x, tan) : pas de faux trait.
 * - Coniques (`reconnaitreConique`) : développement EXACT en polynôme (`developper`), formes réduites et translatées
 *   (cercle, ellipse, hyperbole, parabole) et hyperbole équilatère (x − h)(y − k) = m ; éléments calculés
 *   (`elementsConique` : sommets, foyers, directrices, asymptotes, excentricité, rayons focaux) écrits en LaTeX exact
 *   (`reconnaitre` : √7/4…) avec la valeur approchée.
 * - Régions (`polygonesRegion`) : « gardé » / « exclu » en polygones par case (bord lisse, aucune couture), système
 *   « les deux (et) » = max des inéquations, « l'une ou l'autre (ou) » = min.
 * - Paramétrées : échantillonnage adaptatif, équation cartésienne SEULEMENT quand elle est reconnue (ellipse / cercle
 *   en cos–sin, droite, parabole) : sinon rien n'est inventé.
 */
import { aDesAppels, traceAppels } from './appelsFonctions'
import { analyser, enLatex, ErreurCalcul, evaluer } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { compilerXY, depuisPxX, depuisPxY, HAUTEUR_REPERE, LARGEUR_REPERE, lireFonction, traceMemorise, versPxX, versPxY } from './traceur'
import type { Fonction, Fonction2, Polyligne, Repere } from './traceur'
import { courbeModifiee, parametresDe, reconnaitre, substituer } from './traceurEnrichi'
import type { Courbe } from './annotations'

export type SorteCourbe = 'fonction' | 'equation' | 'region' | 'parametree'
export type Relation = '<' | '<=' | '>' | '>='

export const sorteDe = (c: Pick<Courbe, 'sorte'>): SorteCourbe => c.sorte ?? 'fonction'
export const estFonction = (c: Pick<Courbe, 'sorte'>) => sorteDe(c) === 'fonction'

/** Ce que la case a reconnu, dit en clair (badge sous la saisie). */
export const NOMS_SORTES: Record<SorteCourbe, string> = {
  fonction: 'fonction de x',
  equation: 'équation en x et y',
  region: 'inéquation : région',
  parametree: 'courbe paramétrée',
}

export type LectureCourbe =
  | { ok: true; sorte: 'fonction'; latex: string; saisie: string; params: string[]; f: Fonction }
  | { ok: true; sorte: 'equation'; latex: string; saisie: string; params: string[]; F: Fonction2; gauche: Noeud; droite: Noeud }
  | { ok: true; sorte: 'region'; latex: string; saisie: string; params: string[]; G: Fonction2; relation: Relation; strict: boolean; gauche: Noeud; droite: Noeud }
  | { ok: true; sorte: 'parametree'; latex: string; saisie: string; saisieY: string; params: string[]; X: (t: number) => number; Y: (t: number) => number; arbreX: Noeud; arbreY: Noeud }
  | { ok: false; erreur: string; sorte?: SorteCourbe }

const OPTIONS = { variable: true, parametres: true } as const
const LATEX_REL: Record<Relation, string> = { '<': '<', '<=': '\\leqslant', '>': '>', '>=': '\\geqslant' }

/** Parcourt un arbre : vrai si un nœud vérifie `p`. */
function contient(n: Noeud, p: (m: Noeud) => boolean): boolean {
  if (p(n)) return true
  switch (n.t) {
    case 'par':
    case 'neg':
    case 'fn':
      return contient(n.a, p)
    case 'bin':
    case 'pow':
      return contient(n.a, p) || contient(n.b, p)
    default:
      return false
  }
}

function lettres(n: Noeud, acc: string[] = []): string[] {
  if (n.t === 'param') {
    if (!acc.includes(n.nom)) acc.push(n.nom)
  } else if (n.t === 'par' || n.t === 'neg' || n.t === 'fn') lettres(n.a, acc)
  else if (n.t === 'bin' || n.t === 'pow') {
    lettres(n.a, acc)
    lettres(n.b, acc)
  }
  return acc
}

const aX = (n: Noeud) => contient(n, (m) => m.t === 'var')
const aLettre = (n: Noeud, nom: string) => contient(n, (m) => m.t === 'param' && m.nom === nom)

/** « x*y » s'écrit xy, « 2*a*x » 2ax : le signe × n'est gardé qu'entre deux nombres (ou devant un nombre). */
function adoucir(n: Noeud): Noeud {
  switch (n.t) {
    case 'par':
      return { t: 'par', a: adoucir(n.a) }
    case 'neg':
      return { t: 'neg', a: adoucir(n.a) }
    case 'fn':
      return { t: 'fn', nom: n.nom, a: adoucir(n.a) }
    case 'pow':
      return { t: 'pow', a: adoucir(n.a), b: adoucir(n.b) }
    case 'bin': {
      const a = adoucir(n.a)
      const b = adoucir(n.b)
      if (n.op === '*' && b.t !== 'nb' && b.t !== 'neg') return { t: 'bin', op: 'implicite', a, b }
      return { t: 'bin', op: n.op, a, b }
    }
    default:
      return n
  }
}

/** « 3 cos t » comme au cours : pas de parenthèses autour d'une lettre seule, pas d'espace entre 3 et cos. */
const allege = (t: string) => t.replace(/(\\(?:sin|cos|tan|ln|log))\\left\(([a-zA-Z])\\right\)/g, '$1 $2').replace(/(\d)\\,(\\(?:sin|cos|tan|ln|log)\b)/g, '$1$2')
const latexDe = (n: Noeud, mode: ModeAngle) => allege(enLatex(adoucir(n), mode, { fractions: true }))

/** « xy = 2 » pour « x*y = k » avec k = 2 : curseurs remplacés par leurs valeurs (y et t gardés), écrit proprement. */
export function latexAvecValeurs(c: Pick<Courbe, 'sorte' | 'saisie' | 'saisieY'>, mode: ModeAngle, valeurs: Record<string, number>): string | null {
  const un = (t: string) => latexDe(substituer(analyser(t, OPTIONS), valeurs), mode)
  try {
    if (c.sorte === 'parametree') return `M(t) = \\left(${un(c.saisie)}\\,;\\,${un(c.saisieY ?? '')}\\right)`
    const rel = /<=|>=|<|>|=/.exec(c.saisie)?.[0]
    if (!rel) return un(c.saisie)
    const [g, d] = c.saisie.split(rel)
    const r = rel === '=' ? '=' : LATEX_REL[rel as Relation]
    return `${un(g)} ${r} ${un(d)}`
  } catch {
    return null
  }
}

function lireCote(s: string, quoi: string): Noeud {
  if (!s.trim()) throw new ErreurCalcul(`Il manque ${quoi}.`, 'syntaxe')
  if (/\bans\b/i.test(s)) throw new ErreurCalcul('« Ans » n’a pas de sens dans une équation', 'syntaxe')
  return analyser(s, OPTIONS)
}


/** Signes tapés : « ≤ », « ⩽ », « =< » → « <= » ; « − » → « - ». */
function normaliser(s: string): string {
  return s
    .replace(/[−–—]/g, '-')
    .replace(/≤|⩽|=</g, '<=')
    .replace(/≥|⩾|=>/g, '>=')
}

/** Lit les deux expressions d'une courbe paramétrée (en t ; les autres lettres sont des curseurs). */
export function lireParametree(sx: string, sy: string, mode: ModeAngle, valeurs: Record<string, number> = {}): LectureCourbe {
  try {
    const ax = lireCote(sx, 'x(t)')
    const ay = lireCote(sy, 'y(t)')
    if (aX(ax) || aX(ay)) return { ok: false, sorte: 'parametree', erreur: 'Une courbe paramétrée s’écrit avec t : x(t) et y(t) ne contiennent pas x.' }
    if (!aLettre(ax, 't') && !aLettre(ay, 't')) return { ok: false, sorte: 'parametree', erreur: 'La lettre t n’apparaît pas : écrivez par exemple (3cos t ; 2sin t).' }
    const fx = compilerXY(ax, mode, valeurs, null, 't')
    const fy = compilerXY(ay, mode, valeurs, null, 't')
    const params = [...lettres(ax), ...lettres(ay)].filter((n, i, l) => n !== 't' && l.indexOf(n) === i)
    return {
      ok: true,
      sorte: 'parametree',
      latex: `M(t) = \\left(${latexDe(ax, mode)}\\,;\\,${latexDe(ay, mode)}\\right)`,
      saisie: sx.trim(),
      saisieY: sy.trim(),
      params,
      X: (t) => fx(t, 0),
      Y: (t) => fy(t, 0),
      arbreX: ax,
      arbreY: ay,
    }
  } catch (e) {
    return { ok: false, sorte: 'parametree', erreur: e instanceof ErreurCalcul ? e.message : 'Expression illisible' }
  }
}

/**
 * Lit la case unique du traceur. Saisie libre, jamais modifiée : un message clair quand elle est illisible.
 * `valeurs` : valeurs des curseurs (1 d'office).
 */
export function lireCourbe(saisie: string, mode: ModeAngle, valeurs: Record<string, number> = {}): LectureCourbe {
  const s = normaliser(saisie).trim()
  if (!s) return { ok: false, erreur: 'Écrivez une fonction (x² − 2x), une équation (x² + y² = 9) ou une inéquation (y > x²).' }
  // ---- courbe paramétrée : un « ; » ----
  if (s.includes(';')) {
    const sansM = s.replace(/^M\s*\(\s*t\s*\)\s*=\s*/i, '')
    const couple = /^\(\s*([^;]*?)\s*;\s*([^;]*?)\s*\)?\s*$/.exec(sansM)
    const parts = sansM.split(';')
    const nomme = parts.length === 2 ? parts.map((p) => /^\s*([xy])\s*(?:\(\s*t\s*\))?\s*=\s*(.*)$/i.exec(p)) : null
    if (nomme && nomme[0] && nomme[1] && nomme[0][1].toLowerCase() !== nomme[1][1].toLowerCase()) {
      const [mx, my] = nomme[0][1].toLowerCase() === 'x' ? [nomme[0], nomme[1]] : [nomme[1], nomme[0]]
      return lireParametree(mx[2], my[2], mode, valeurs)
    }
    if (couple) {
      // « (3cos(t) ; 2sin(t)) » : la parenthèse fermante finale appartient au couple quand elle est en trop.
      let y = couple[2]
      const solde = (t: string) => (t.match(/\(/g)?.length ?? 0) - (t.match(/\)/g)?.length ?? 0)
      if (solde(y) < 0 && y.endsWith(')')) y = y.slice(0, -1)
      return lireParametree(couple[1], y, mode, valeurs)
    }
    return { ok: false, sorte: 'parametree', erreur: 'Courbe paramétrée : écrivez (3cos t ; 2sin t) ou x = 3cos t ; y = 2sin t.' }
  }
  try {
    // ---- inéquation : une région ----
    const rels = s.match(/<=|>=|<|>/g) ?? []
    if (rels.length > 0) {
      if (rels.length > 1) return { ok: false, sorte: 'region', erreur: 'Une seule inégalité par case : écrivez les deux l’une après l’autre (puis « les deux (et) »).' }
      const relation = rels[0] as Relation
      const [g, d] = s.split(relation)
      if (g.includes('=') || d.includes('=')) return { ok: false, sorte: 'region', erreur: 'Un seul signe : « <= » ou « = », pas les deux.' }
      const gauche = lireCote(g, 'le membre de gauche')
      const droite = lireCote(d, 'le membre de droite')
      if (![gauche, droite].some((n) => aX(n) || aLettre(n, 'y'))) return { ok: false, sorte: 'region', erreur: 'L’inéquation doit contenir x ou y.' }
      const fg = compilerXY(gauche, mode, valeurs, 'y')
      const fd = compilerXY(droite, mode, valeurs, 'y')
      // Gardé ⇔ G ≤ 0 (ou < 0) : « L > R » devient R − L < 0.
      const G: Fonction2 = relation === '<' || relation === '<=' ? (x, y) => fg(x, y) - fd(x, y) : (x, y) => fd(x, y) - fg(x, y)
      return {
        ok: true,
        sorte: 'region',
        latex: `${latexDe(gauche, mode)} ${LATEX_REL[relation]} ${latexDe(droite, mode)}`,
        saisie: s,
        params: [...lettres(gauche), ...lettres(droite)].filter((n, i, l) => n !== 'y' && l.indexOf(n) === i),
        G,
        relation,
        strict: relation === '<' || relation === '>',
        gauche,
        droite,
      }
    }
    // ---- équation ----
    const egal = s.split('=').length - 1
    if (egal > 1) return { ok: false, sorte: 'equation', erreur: 'Un seul signe « = » par équation.' }
    if (egal === 1) {
      const [g, d] = s.split('=')
      const droite = lireCote(d, 'le membre de droite')
      // « y = … » ou « f(x) = … » sans y à droite : une fonction, comme avant.
      if (/^\s*(?:y|[a-zA-Z]\s*\(\s*x\s*\))\s*$/.test(g) && !aLettre(droite, 'y')) return lireFonctionCourbe(s, mode, valeurs)
      const gauche = lireCote(g, 'le membre de gauche')
      if (![gauche, droite].some((n) => aX(n) || aLettre(n, 'y'))) return { ok: false, sorte: 'equation', erreur: 'L’équation doit contenir x ou y.' }
      const fg = compilerXY(gauche, mode, valeurs, 'y')
      const fd = compilerXY(droite, mode, valeurs, 'y')
      return {
        ok: true,
        sorte: 'equation',
        latex: `${latexDe(gauche, mode)} = ${latexDe(droite, mode)}`,
        saisie: s,
        params: [...lettres(gauche), ...lettres(droite)].filter((n, i, l) => n !== 'y' && l.indexOf(n) === i),
        F: (x, y) => fg(x, y) - fd(x, y),
        gauche,
        droite,
      }
    }
    // ---- sans « = » : une fonction de x (y seul n'a pas de sens) ----
    const arbre = analyser(s, OPTIONS)
    if (aLettre(arbre, 'y')) return { ok: false, sorte: 'equation', erreur: 'Il manque « = » : écrivez par exemple x² + y² = 9.' }
    return lireFonctionCourbe(s, mode, valeurs)
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Expression illisible' }
  }
}

function lireFonctionCourbe(s: string, mode: ModeAngle, valeurs: Record<string, number>): LectureCourbe {
  const l = lireFonction(s, mode, valeurs)
  if (!l.ok) return { ok: false, sorte: 'fonction', erreur: l.erreur }
  let params: string[] = []
  try {
    params = lettres(analyser(l.saisie, OPTIONS))
  } catch {
    params = []
  }
  return { ok: true, sorte: 'fonction', latex: l.latex, saisie: l.saisie, params, f: l.f }
}

/** Texte qui pré-remplit la case quand on modifie une courbe déjà tracée (ce qui avait été tapé). */
export function texteCourbe(c: Courbe): string {
  return c.sorte === 'parametree' ? `(${c.saisie} ; ${c.saisieY ?? ''})` : c.saisie
}

/** Famille d'une courbe pour la modification : une fonction reste une fonction (nom f, g…, tangente, aire), une paramétrée
 * reste paramétrée (bornes de t), une équation peut devenir une inéquation et l'inverse (nom C1, C2…). */
const familleDe = (s: SorteCourbe) => (s === 'fonction' ? 'fonction' : s === 'parametree' ? 'parametree' : 'implicite')

/**
 * Nouvelle expression d'une courbe déjà tracée (retours du professeur du 02/12/2026) : lue comme à la création ; illisible ou
 * d'une autre famille → message en clair (rien n'est changé) ; sinon la MÊME courbe modifiée (`courbeModifiee`).
 */
export function lireModification(c: Courbe, texte: string, mode: ModeAngle, maintenant = Date.now()): { ok: true; courbe: Courbe; inchangee: boolean } | { ok: false; erreur: string } {
  const lu = lireCourbe(texte, mode)
  if (!lu.ok) return { ok: false, erreur: lu.erreur }
  const avant = familleDe(sorteDe(c))
  if (familleDe(lu.sorte) !== avant) {
    const quoi = avant === 'fonction' ? `${c.nom} est une fonction : écrivez une expression en x, par exemple x² − 2x.` : avant === 'parametree' ? `${c.nom} est une courbe paramétrée : écrivez (3cos t ; 2sin t).` : `${c.nom} est une équation ou une inéquation en x et y : écrivez par exemple x² + y² = 9.`
    return { ok: false, erreur: `${quoi} Pour une courbe d’un autre genre, tracez-en une nouvelle.` }
  }
  let saisie = lu.saisie
  let params = lu.params
  if (lu.sorte === 'fonction') {
    const l = lireFonction(lu.saisie, mode)
    if (!l.ok) return { ok: false, erreur: l.erreur }
    saisie = l.saisie
    params = parametresDe(l.saisie)
  }
  const saisieY = lu.sorte === 'parametree' ? lu.saisieY : undefined
  const inchangee = saisie === c.saisie && lu.sorte === sorteDe(c) && (saisieY ?? '') === (lu.sorte === 'parametree' ? (c.saisieY ?? '') : '')
  return { ok: true, inchangee, courbe: inchangee ? c : courbeModifiee(c, { sorte: lu.sorte, saisie, saisieY, params }, maintenant) }
}

/** Lecture d'une courbe DÉJÀ tracée (son genre est gardé dans l'élément). */
export function lireCourbeElement(c: Courbe, mode: ModeAngle, valeurs?: Record<string, number>): LectureCourbe {
  if (c.sorte === 'parametree') return lireParametree(c.saisie, c.saisieY ?? '', mode, valeurs)
  if (c.sorte === 'equation' || c.sorte === 'region') return lireCourbe(c.saisie, mode, valeurs)
  return lireFonctionCourbe(c.saisie, mode, valeurs ?? {})
}

// ---------- développement en polynôme (coniques, équation cartésienne) ----------

interface Terme {
  m: Record<string, number>
  c: number
}
export type Poly = Map<string, Terme>

const cleMonome = (m: Record<string, number>) =>
  Object.keys(m)
    .sort()
    .map((k) => (m[k] === 1 ? k : `${k}^${m[k]}`))
    .join('*')

const constante = (v: number): Poly => new Map([['', { m: {}, c: v }]])
const variable = (nom: string): Poly => new Map([[nom, { m: { [nom]: 1 }, c: 1 }]])

export function ajouterA(p: Poly, q: Poly, k = 1): Poly {
  const r: Poly = new Map([...p].map(([cle, t]) => [cle, { m: t.m, c: t.c }]))
  for (const [cle, t] of q) {
    const e = r.get(cle)
    if (e) e.c += k * t.c
    else r.set(cle, { m: t.m, c: k * t.c })
  }
  return r
}

function multiplier(p: Poly, q: Poly): Poly | null {
  const r: Poly = new Map()
  for (const a of p.values())
    for (const b of q.values()) {
      const m = { ...a.m }
      for (const [k, e] of Object.entries(b.m)) m[k] = (m[k] ?? 0) + e
      const cle = cleMonome(m)
      const e = r.get(cle)
      if (e) e.c += a.c * b.c
      else r.set(cle, { m, c: a.c * b.c })
    }
  return r.size > 300 ? null : r
}

function valeurConstante(p: Poly): number | null {
  let v = 0
  for (const [cle, t] of p) {
    if (cle !== '' && t.c !== 0) return null
    if (cle === '') v = t.c
  }
  return v
}

const cleePoly = (p: Poly) =>
  [...p]
    .filter(([, t]) => Math.abs(t.c) > 1e-12)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, t]) => `${Math.round(t.c * 1e9) / 1e9}·${k}`)
    .join('+')

export interface OptionsDeveloppement {
  mode: ModeAngle
  valeurs?: Record<string, number>
  /** Paramètre lu comme la variable y (équations) / t (paramétrées). */
  lettreY?: string
  lettreT?: string
  /** sin(…) / cos(…) d'une expression variable deviennent des « atomes » (courbes paramétrées). */
  atomes?: boolean
}

/** Développement exact (aux flottants près) d'une expression en polynôme ; null si ce n'en est pas un. */
export function developper(n: Noeud, o: OptionsDeveloppement): Poly | null {
  const d = (m: Noeud) => developper(m, o)
  switch (n.t) {
    case 'nb':
      return constante(n.v)
    case 'cst':
      return n.nom === 'pi' ? constante(Math.PI) : n.nom === 'e' ? constante(Math.E) : null
    case 'var':
      return variable('x')
    case 'param':
      if (n.nom === o.lettreY) return variable('y')
      if (n.nom === o.lettreT) return variable('t')
      return constante(o.valeurs?.[n.nom] ?? 1)
    case 'par':
      return d(n.a)
    case 'neg': {
      const a = d(n.a)
      return a && ajouterA(new Map(), a, -1)
    }
    case 'bin': {
      const a = d(n.a)
      const b = d(n.b)
      if (!a || !b) return null
      if (n.op === '+') return ajouterA(a, b)
      if (n.op === '-') return ajouterA(a, b, -1)
      if (n.op === '/') {
        const v = valeurConstante(b)
        if (v === null || v === 0) return null
        return ajouterA(new Map(), a, 1 / v)
      }
      return multiplier(a, b)
    }
    case 'pow': {
      const a = d(n.a)
      const b = d(n.b)
      if (!a || !b) return null
      const e = valeurConstante(b)
      if (e === null) return null
      const base = valeurConstante(a)
      if (base !== null) {
        const v = Math.pow(base, e)
        return Number.isFinite(v) ? constante(v) : null
      }
      if (!Number.isInteger(e) || e < 0 || e > 6) return null
      let r: Poly | null = constante(1)
      for (let i = 0; i < e && r; i++) r = multiplier(r, a)
      return r
    }
    case 'fn': {
      const a = d(n.a)
      if (!a) return null
      const v = valeurConstante(a)
      if (v !== null) {
        const w = compilerXY(n, o.mode, o.valeurs ?? {})(0, 0)
        return Number.isFinite(w) ? constante(w) : null
      }
      if (o.atomes && (n.nom === 'sin' || n.nom === 'cos')) return variable(`${n.nom}[${cleePoly(a)}]`)
      return null
    }
  }
}

// ---------- coniques ----------

export interface CoefficientsConique {
  A: number
  B: number
  C: number
  D: number
  E: number
  F: number
}

/** A x² + B xy + C y² + D x + E y + F (polynôme en x, y de degré ≤ 2) ; null sinon. */
export function coefficientsConique(p: Poly): CoefficientsConique | null {
  const k: CoefficientsConique = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }
  const places: Record<string, keyof CoefficientsConique> = { 'x^2': 'A', 'x*y': 'B', 'y^2': 'C', x: 'D', y: 'E', '': 'F' }
  let max = 0
  for (const [cle, t] of p) {
    if (Math.abs(t.c) < 1e-14) continue
    const place = places[cle]
    if (!place) return null
    k[place] += t.c
  }
  for (const v of Object.values(k)) max = Math.max(max, Math.abs(v))
  if (max === 0) return null
  // Mise à l'échelle (le plus grand coefficient vaut ±1… sans changer le signe) et zéros numériques effacés.
  for (const c of Object.keys(k) as (keyof CoefficientsConique)[]) {
    const v = k[c] / max
    k[c] = Math.abs(v) < 1e-11 ? 0 : v
  }
  return k
}

export type Conique =
  | { genre: 'cercle'; h: number; k: number; r: number }
  | { genre: 'ellipse'; h: number; k: number; a: number; b: number; c: number; axe: 'x' | 'y' }
  | { genre: 'hyperbole'; h: number; k: number; a: number; b: number; c: number; axe: 'x' | 'y' }
  /** (x − h)(y − k) = m, m ≠ 0 : hyperbole équilatère d'asymptotes x = h et y = k (axes à 45°). */
  | { genre: 'equilatere'; h: number; k: number; m: number }
  /** axe 'x' : (y − k)² = 2p(x − h) ; axe 'y' : (x − h)² = 2p(y − k). */
  | { genre: 'parabole'; h: number; k: number; p: number; axe: 'x' | 'y' }
  | { genre: 'autre'; raison: string }

const nul = (v: number) => Math.abs(v) < 1e-10

/** Reconnaît la conique de A x² + B xy + C y² + D x + E y + F = 0 (formes réduites, translatées, équilatère). */
export function reconnaitreConique(q: CoefficientsConique): Conique {
  const { A, B, C, D, E, F } = q
  if (!nul(B)) {
    if (nul(A) && nul(C)) {
      const [d, e, f] = [D / B, E / B, F / B]
      const m = d * e - f
      if (nul(m)) return { genre: 'autre', raison: 'Deux droites (conique dégénérée).' }
      return { genre: 'equilatere', h: -e, k: -d, m }
    }
    const disc = B * B - 4 * A * C
    const nom = nul(disc) ? 'Parabole' : disc < 0 ? 'Ellipse' : 'Hyperbole'
    return { genre: 'autre', raison: `${nom} aux axes inclinés : commentaires pas proposés.` }
  }
  if (nul(A) && nul(C)) return { genre: 'autre', raison: nul(D) && nul(E) ? 'Aucune courbe.' : 'C’est une droite, pas une conique.' }
  if (!nul(A) && !nul(C)) {
    const h = -D / (2 * A)
    const k = -E / (2 * C)
    const K = (D * D) / (4 * A) + (E * E) / (4 * C) - F
    if (nul(K)) return { genre: 'autre', raison: A * C > 0 ? 'Un seul point (conique dégénérée).' : 'Deux droites (conique dégénérée).' }
    const P = K / A
    const Q = K / C
    if (P < 0 && Q < 0) return { genre: 'autre', raison: 'Aucun point ne vérifie cette équation.' }
    if (P > 0 && Q > 0) {
      if (Math.abs(P - Q) < 1e-9 * Math.max(P, Q)) return { genre: 'cercle', h, k, r: Math.sqrt(P) }
      const [a2, b2, axe] = P > Q ? [P, Q, 'x' as const] : [Q, P, 'y' as const]
      return { genre: 'ellipse', h, k, a: Math.sqrt(a2), b: Math.sqrt(b2), c: Math.sqrt(a2 - b2), axe }
    }
    const [a2, b2, axe] = P > 0 ? [P, -Q, 'x' as const] : [Q, -P, 'y' as const]
    return { genre: 'hyperbole', h, k, a: Math.sqrt(a2), b: Math.sqrt(b2), c: Math.sqrt(a2 + b2), axe }
  }
  if (nul(A)) {
    // C y² + D x + E y + F = 0
    if (nul(D)) return { genre: 'autre', raison: 'Deux droites parallèles ou rien (conique dégénérée).' }
    const k = -E / (2 * C)
    const h = ((E * E) / (4 * C) - F) / D
    return { genre: 'parabole', h, k, p: -D / (2 * C), axe: 'x' }
  }
  if (nul(E)) return { genre: 'autre', raison: 'Deux droites parallèles ou rien (conique dégénérée).' }
  const h = -D / (2 * A)
  const k = ((D * D) / (4 * A) - F) / E
  return { genre: 'parabole', h, k, p: -E / (2 * A), axe: 'y' }
}

/** Conique d'une équation lue (paramètres à leur valeur du moment) ; null si ce n'est pas un polynôme de degré 2. */
export function coniqueDe(l: LectureCourbe, mode: ModeAngle, valeurs: Record<string, number> = {}): Conique | null {
  if (!l.ok || l.sorte !== 'equation') return null
  const o: OptionsDeveloppement = { mode, valeurs, lettreY: 'y' }
  const g = developper(l.gauche, o)
  const d = developper(l.droite, o)
  if (!g || !d) return null
  const q = coefficientsConique(ajouterA(g, d, -1))
  return q ? reconnaitreConique(q) : null
}

// ---- nombres exacts en LaTeX ----

const approx = (v: number) => {
  const w = Math.round(v * 100) / 100
  return String(w === 0 ? 0 : w).replace('.', '{,}')
}

/** « 4 », « \sqrt{7} \approx 2{,}65 », « \approx 2{,}65 » (valeur exacte quand elle est simple, toujours l'approchée). */
export function exactApproche(v: number): string {
  const r = reconnaitre(v, 1e-9)
  if (r !== null && !r.includes('\\')) return r
  if (r !== null) return `${r} \\approx ${approx(v)}`
  return `\\approx ${approx(v)}`
}
/** « = 4 », « = \sqrt{7} \approx 2{,}65 », « \approx 2{,}65 ». */
export const egal = (v: number) => {
  const t = exactApproche(v)
  return t.startsWith('\\approx') ? t : `= ${t}`
}
/** Nombre exact seul (sans valeur approchée), sinon arrondi à 0,01 précédé de ≈ (rare). */
const nb = (v: number) => reconnaitre(v, 1e-9) ?? `\\approx ${approx(v)}`
/** « x - 1 », « x + 2 », « x » */
const decale = (lettre: string, h: number) => (nul(h) ? lettre : h > 0 ? `${lettre} - ${nb(h)}` : `${lettre} + ${nb(-h)}`)
const coordonnees = (x: number, y: number) => `\\left(${nb(x)}\\,;\\,${nb(y)}\\right)`

export type Commentaire = 'sommets' | 'foyers' | 'directrices' | 'excentricite' | 'asymptotes'
export const COMMENTAIRES: Commentaire[] = ['sommets', 'foyers', 'directrices', 'excentricite', 'asymptotes']

export interface PointNomme {
  nom: string
  x: number
  y: number
  latex: string
}
/** Droite a x + b y = c, avec son équation en LaTeX (« d \equiv x = … »). */
export interface Ligne {
  a: number
  b: number
  c: number
  latex: string
}

export interface ElementsConique {
  titre: string
  /** Lignes du résumé (« a = 4, b = 3 », « c = √7 ≈ 2,65 »). */
  resume: string[]
  /** Étiquette de chaque case à cocher et, quand elle ne s'applique pas, la raison (case grisée). */
  cases: Record<Commentaire, { nom: string; raison: string | null }>
  centre: PointNomme | null
  rayon: number | null
  sommets: PointNomme[]
  foyers: PointNomme[]
  directrices: Ligne[]
  asymptotes: Ligne[]
  e: number
  latexE: string
  /** Rayons focaux : « somme » (ellipse), « difference » (hyperbole), « directrice » (parabole : MF = MH). */
  rayons: 'somme' | 'difference' | 'directrice' | null
  /** 2a (ellipse, hyperbole). */
  deuxA: number
}

const NON = (genre: string) => `pas pour ${genre}`

function lignePente(m: number, q: number, nom: string): Ligne {
  // y = m x + q  ⇔  −m x + y = q
  const mm = nul(m) ? 0 : m
  const terme = nul(mm) ? '' : nul(mm - 1) ? 'x' : nul(mm + 1) ? '-x' : `${nb(mm)}x`
  const cst = nul(q) ? '' : `${terme ? (q > 0 ? ' + ' : ' - ') : q < 0 ? '-' : ''}${nb(Math.abs(q))}`
  return { a: -mm, b: 1, c: q, latex: `${nom} \\equiv y = ${terme}${cst || (terme ? '' : '0')}` }
}

/** Éléments d'une conique reconnue, calculés exactement (LaTeX) ; les noms suivent le cours (A, A′, B, B′, F, F′, d, d′). */
export function elementsConique(k: Conique): ElementsConique | null {
  if (k.genre === 'autre') return null
  const cases = (o: Partial<Record<Commentaire, string | null>>, noms: Partial<Record<Commentaire, string>> = {}) =>
    Object.fromEntries(
      COMMENTAIRES.map((c) => [
        c,
        {
          nom: noms[c] ?? { sommets: 'Sommets', foyers: 'Foyers et rayons focaux', directrices: 'Directrices', excentricite: 'Excentricité', asymptotes: 'Asymptotes' }[c],
          raison: o[c] ?? null,
        },
      ]),
    ) as ElementsConique['cases']
  const pt = (nom: string, x: number, y: number): PointNomme => ({ nom, x, y, latex: `${nom}${coordonnees(x, y)}` })
  if (k.genre === 'cercle') {
    return {
      titre: 'Cercle',
      resume: [`\\text{centre } ${coordonnees(k.h, k.k)},\\ r ${egal(k.r)}`],
      cases: cases({ foyers: NON('un cercle'), directrices: NON('un cercle'), asymptotes: NON('un cercle') }, { sommets: 'Centre et rayon' }),
      centre: pt('\\Omega', k.h, k.k),
      rayon: k.r,
      sommets: [],
      foyers: [],
      directrices: [],
      asymptotes: [],
      e: 0,
      latexE: 'e = 0',
      rayons: null,
      deuxA: 0,
    }
  }
  if (k.genre === 'ellipse' || k.genre === 'hyperbole') {
    const { h, k: kk, a, b, c, axe } = k
    const ell = k.genre === 'ellipse'
    const sur = (u: number, v: number) => (axe === 'x' ? ([h + u, kk + v] as const) : ([h + v, kk + u] as const))
    const sommets = [pt('A', ...sur(a, 0)), pt("A'", ...sur(-a, 0))]
    if (ell) sommets.push(pt('B', ...sur(0, b)), pt("B'", ...sur(0, -b)))
    const foyers = [pt('F', ...sur(c, 0)), pt("F'", ...sur(-c, 0))]
    const dd = (a * a) / c
    const lettre = axe === 'x' ? 'x' : 'y'
    const centreAxe = axe === 'x' ? h : kk
    const directrices: Ligne[] = [
      { a: axe === 'x' ? 1 : 0, b: axe === 'x' ? 0 : 1, c: centreAxe + dd, latex: `d \\equiv ${lettre} = ${nb(centreAxe + dd)}` },
      { a: axe === 'x' ? 1 : 0, b: axe === 'x' ? 0 : 1, c: centreAxe - dd, latex: `d' \\equiv ${lettre} = ${nb(centreAxe - dd)}` },
    ]
    const asymptotes: Ligne[] = []
    if (!ell) {
      const m = axe === 'x' ? b / a : a / b
      asymptotes.push(lignePente(m, kk - m * h, 'a_1'), lignePente(-m, kk + m * h, 'a_2'))
    }
    const centre = nul(h) && nul(kk) ? '' : `,\\ \\text{centre } ${coordonnees(h, kk)}`
    return {
      titre: ell ? 'Ellipse' : 'Hyperbole',
      resume: [`a ${egal(a)},\\ b ${egal(b)}${centre}`, `c ${egal(c)}`],
      cases: cases(ell ? { asymptotes: NON('une ellipse') } : {}),
      centre: nul(h) && nul(kk) ? null : pt('\\Omega', h, kk),
      rayon: null,
      sommets,
      foyers,
      directrices,
      asymptotes,
      e: c / a,
      latexE: `e = \\frac{c}{a} ${egal(c / a)}`,
      rayons: ell ? 'somme' : 'difference',
      deuxA: 2 * a,
    }
  }
  if (k.genre === 'equilatere') {
    const { h, k: kk, m } = k
    const s = Math.sqrt(Math.abs(m))
    const sg = m > 0 ? 1 : -1
    const r2 = Math.SQRT2 * s
    const sommets = [pt('A', h + s, kk + sg * s), pt("A'", h - s, kk - sg * s)]
    const foyers = [pt('F', h + r2, kk + sg * r2), pt("F'", h - r2, kk - sg * r2)]
    // Directrices perpendiculaires à l'axe focal, à a²/c = √|m| du centre (a = √(2|m|), c = 2√|m|).
    const lettres = m > 0 ? 'x + y' : 'x - y'
    const base = m > 0 ? h + kk : h - kk
    const directrices: Ligne[] = [
      { a: 1, b: sg, c: base + r2, latex: `d \\equiv ${lettres} = ${nb(base + r2)}` },
      { a: 1, b: sg, c: base - r2, latex: `d' \\equiv ${lettres} = ${nb(base - r2)}` },
    ]
    const asymptotes: Ligne[] = [
      { a: 1, b: 0, c: h, latex: `a_1 \\equiv x = ${nb(h)}` },
      { a: 0, b: 1, c: kk, latex: `a_2 \\equiv y = ${nb(kk)}` },
    ]
    return {
      titre: 'Hyperbole équilatère',
      resume: [`${nul(h) ? 'x' : `(${decale('x', h)})`}${nul(kk) ? 'y' : `(${decale('y', kk)})`} = ${nb(m)}`, `a ${egal(Math.SQRT2 * s)},\\ c ${egal(2 * s)}`],
      cases: cases({}),
      centre: nul(h) && nul(kk) ? null : pt('\\Omega', h, kk),
      rayon: null,
      sommets,
      foyers,
      directrices,
      asymptotes,
      e: Math.SQRT2,
      latexE: `e = \\frac{c}{a} = \\sqrt{2} \\approx 1{,}41`,
      rayons: 'difference',
      deuxA: 2 * Math.SQRT2 * s,
    }
  }
  // parabole
  const { h, k: kk, p, axe } = k
  const sommet = pt('S', h, kk)
  const foyer = axe === 'x' ? pt('F', h + p / 2, kk) : pt('F', h, kk + p / 2)
  const dir: Ligne = axe === 'x' ? { a: 1, b: 0, c: h - p / 2, latex: `d \\equiv x = ${nb(h - p / 2)}` } : { a: 0, b: 1, c: kk - p / 2, latex: `d \\equiv y = ${nb(kk - p / 2)}` }
  return {
    titre: 'Parabole',
    resume: [`\\text{sommet } ${coordonnees(h, kk)},\\ p ${egal(p)}`],
    cases: cases({ asymptotes: NON('une parabole') }, { sommets: 'Sommet', foyers: 'Foyer et rayon focal', directrices: 'Directrice' }),
    centre: null,
    rayon: null,
    sommets: [sommet],
    foyers: [foyer],
    directrices: [dir],
    asymptotes: [],
    e: 1,
    latexE: 'e = 1',
    rayons: 'directrice',
    deuxA: 0,
  }
}

/** Représentation paramétrée d'une conique (pour le point M qui glisse) ; `n` échantillons. */
export function pointsConique(k: Conique, n = 1440): [number, number][] {
  const res: [number, number][] = []
  if (k.genre === 'ellipse' || k.genre === 'cercle') {
    const [px, py] = k.genre === 'cercle' ? [k.r, k.r] : k.axe === 'x' ? [k.a, k.b] : [k.b, k.a]
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n
      res.push([k.h + px * Math.cos(t), k.k + py * Math.sin(t)])
    }
  } else if (k.genre === 'hyperbole') {
    for (const s of [1, -1])
      for (let i = 0; i <= n / 2; i++) {
        const u = -5 + (10 * i) / (n / 2)
        const [p, q] = [s * k.a * Math.cosh(u), k.b * Math.sinh(u)]
        res.push(k.axe === 'x' ? [k.h + p, k.k + q] : [k.h + q, k.k + p])
      }
  } else if (k.genre === 'equilatere') {
    for (const s of [1, -1])
      for (let i = 0; i <= n / 2; i++) {
        const u = s * Math.exp(-6 + (12 * i) / (n / 2)) * Math.sqrt(Math.abs(k.m))
        res.push([k.h + u, k.k + k.m / u])
      }
  } else if (k.genre === 'parabole') {
    const L = 60 * Math.max(1, Math.abs(k.p))
    for (let i = 0; i <= n; i++) {
      const s = -L + (2 * L * i) / n
      const u = (s * s) / (2 * k.p)
      res.push(k.axe === 'x' ? [k.h + u, k.k + s] : [k.h + s, k.k + u])
    }
  }
  return res
}

/** Point de la conique le plus proche de `indice` (ou un point de départ « joli » : en haut à droite). */
export function pointSurConique(k: Conique, indice?: [number, number] | null): [number, number] | null {
  if (k.genre === 'autre') return null
  if (!indice) {
    if (k.genre === 'ellipse' || k.genre === 'cercle') {
      const [px, py] = k.genre === 'cercle' ? [k.r, k.r] : k.axe === 'x' ? [k.a, k.b] : [k.b, k.a]
      return [k.h + px * Math.cos(1.05), k.k + py * Math.sin(1.05)]
    }
    if (k.genre === 'hyperbole') {
      const [p, q] = [k.a * Math.cosh(0.8), k.b * Math.sinh(0.8)]
      return k.axe === 'x' ? [k.h + p, k.k + q] : [k.h + q, k.k + p]
    }
    if (k.genre === 'equilatere') {
      const u = 1.6 * Math.sqrt(Math.abs(k.m))
      return [k.h + u, k.k + k.m / u]
    }
    const s = 2 * Math.abs(k.p)
    const u = (s * s) / (2 * k.p)
    return k.axe === 'x' ? [k.h + u, k.k + s] : [k.h + s, k.k + u]
  }
  let best: [number, number] | null = null
  let d = Infinity
  for (const q of pointsConique(k, 2880)) {
    const e = Math.hypot(q[0] - indice[0], q[1] - indice[1])
    if (e < d) {
      d = e
      best = q
    }
  }
  return best
}

/** Rayons focaux en un point M : valeurs et phrase (« MF + MF′ = 8 = 2a »). */
export function rayonsFocaux(el: ElementsConique, M: [number, number]): { latex: string; H?: [number, number] } | null {
  if (!el.rayons || el.foyers.length === 0) return null
  const [F, F2] = el.foyers
  const MF = Math.hypot(M[0] - F.x, M[1] - F.y)
  if (el.rayons === 'directrice') {
    const d = el.directrices[0]
    // Pied H de la perpendiculaire de M sur la directrice.
    const t = (d.a * M[0] + d.b * M[1] - d.c) / (d.a * d.a + d.b * d.b)
    const H: [number, number] = [M[0] - t * d.a, M[1] - t * d.b]
    return { latex: `MF = MH ${egal(MF).replace(/^= /, '= ')}`, H }
  }
  const MF2 = Math.hypot(M[0] - F2.x, M[1] - F2.y)
  const valeurs = `MF \\approx ${approx(MF)},\\ MF' \\approx ${approx(MF2)}`
  const relation = el.rayons === 'somme' ? `MF + MF' = ${nb(el.deuxA)} = 2a` : `\\left|MF - MF'\\right| = ${nb(el.deuxA)} = 2a`
  return { latex: `${valeurs}\\qquad ${relation}` }
}

// ---------- tracé d'une équation (marching squares) ----------

export const PAS_IMPLICITE = 4

/**
 * Polylignes (px logiques) de F(x ; y) = 0 sur tout le cadre : grille de `pas` px (adaptée au zoom puisqu'en pixels), point de
 * passage affiné par bissection sur chaque arête où F change de signe, selles tranchées par la valeur au centre, segments
 * raccordés. Arête où |F| ne diminue pas en affinant (asymptote, pôle) : rejetée, aucun faux trait.
 */
export function tracerImplicite(F: Fonction2, r: Repere, pas = PAS_IMPLICITE): Polyligne[] {
  const g = grille(F, r, pas)
  const { nx, ny } = g
  const segs: [number, number][] = []
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      for (const [a, b] of segmentsCase(g, i, j)) segs.push([a, b])
    }
  return raccorder(g, segs)
}

interface Grille {
  F: Fonction2
  r: Repere
  pas: number
  nx: number
  ny: number
  v: Float64Array
  /** Points de passage par arête (2 par arête), NaN = pas encore calculé, Infinity = rejeté. */
  croisements: Map<number, [number, number] | null>
}

const pxNoeud = (g: Grille, i: number) => (i - 1) * g.pas
function grille(F: Fonction2, r: Repere, pas: number): Grille {
  const nx = Math.ceil(LARGEUR_REPERE / pas) + 3
  const ny = Math.ceil(HAUTEUR_REPERE / pas) + 3
  const v = new Float64Array(nx * ny)
  const xs = new Float64Array(nx)
  for (let i = 0; i < nx; i++) xs[i] = depuisPxX((i - 1) * pas, r)
  for (let j = 0; j < ny; j++) {
    const y = depuisPxY((j - 1) * pas, r)
    for (let i = 0; i < nx; i++) v[j * nx + i] = F(xs[i], y)
  }
  return { F, r, pas, nx, ny, v, croisements: new Map() }
}

/** Point de passage sur l'arête (i, j)→(i + 1, j) (horizontale) ou (i, j)→(i, j + 1) ; null si c'est un pôle. */
function croisement(g: Grille, i: number, j: number, verticale: boolean): [number, number] | null {
  const id = (j * g.nx + i) * 2 + (verticale ? 1 : 0)
  const deja = g.croisements.get(id)
  if (deja !== undefined) return deja
  const [i2, j2] = verticale ? [i, j + 1] : [i + 1, j]
  const v0 = g.v[j * g.nx + i]
  const v1 = g.v[j2 * g.nx + i2]
  let [ax, ay] = [pxNoeud(g, i), pxNoeud(g, j)]
  let [bx, by] = [pxNoeud(g, i2), pxNoeud(g, j2)]
  let [fa, fb] = [v0, v1]
  const sa = fa > 0
  let res: [number, number] | null = null
  let ok = true
  for (let k = 0; k < 12; k++) {
    const mx = (ax + bx) / 2
    const my = (ay + by) / 2
    const fm = g.F(depuisPxX(mx, g.r), depuisPxY(my, g.r))
    if (Number.isNaN(fm)) {
      ok = false
      break
    }
    if (fm > 0 === sa) {
      ax = mx
      ay = my
      fa = fm
    } else {
      bx = mx
      by = my
      fb = fm
    }
  }
  if (ok) {
    const t = fa === fb ? 0.5 : fa / (fa - fb)
    const px = ax + (bx - ax) * Math.max(0, Math.min(1, t))
    const py = ay + (by - ay) * Math.max(0, Math.min(1, t))
    const fp = g.F(depuisPxX(px, g.r), depuisPxY(py, g.r))
    // Vrai zéro : |F| s'effondre en affinant. Pôle (1/x, tan) : |F| grandit — rejeté.
    if (Number.isFinite(fp) && Math.abs(fp) <= 0.5 * Math.max(Math.abs(v0), Math.abs(v1))) res = [px, py]
  }
  g.croisements.set(id, res)
  return res
}

/** Arêtes d'une case : 0 haut, 1 droite, 2 bas, 3 gauche. */
function areteCase(g: Grille, i: number, j: number, e: number): [number, number] | null {
  if (e === 0) return croisement(g, i, j, false)
  if (e === 1) return croisement(g, i + 1, j, true)
  if (e === 2) return croisement(g, i, j + 1, false)
  return croisement(g, i, j, true)
}
const idArete = (g: Grille, i: number, j: number, e: number) =>
  e === 0 ? (j * g.nx + i) * 2 : e === 1 ? (j * g.nx + i + 1) * 2 + 1 : e === 2 ? ((j + 1) * g.nx + i) * 2 : (j * g.nx + i) * 2 + 1

function signesCase(g: Grille, i: number, j: number): boolean[] | null {
  const n = g.nx
  const c = [g.v[j * n + i], g.v[j * n + i + 1], g.v[(j + 1) * n + i + 1], g.v[(j + 1) * n + i]]
  if (c.some(Number.isNaN)) return null
  return c.map((v) => v > 0)
}

/** Paires d'arêtes reliées dans la case (i, j) (identifiants d'arêtes). */
function segmentsCase(g: Grille, i: number, j: number): [number, number][] {
  const s = signesCase(g, i, j)
  if (!s) return []
  const coupees = [0, 1, 2, 3].filter((e) => s[e] !== s[(e + 1) % 4])
  let paires: [number, number][] = []
  if (coupees.length === 2) paires = [[coupees[0], coupees[1]]]
  else if (coupees.length === 4) {
    const vc = g.F(depuisPxX(pxNoeud(g, i) + g.pas / 2, g.r), depuisPxY(pxNoeud(g, j) + g.pas / 2, g.r))
    if (Number.isNaN(vc)) return []
    paires =
      vc > 0 === s[0]
        ? [
            [0, 1],
            [2, 3],
          ]
        : [
            [3, 0],
            [1, 2],
          ]
  }
  const res: [number, number][] = []
  for (const [a, b] of paires) if (areteCase(g, i, j, a) && areteCase(g, i, j, b)) res.push([idArete(g, i, j, a), idArete(g, i, j, b)])
  return res
}

function raccorder(g: Grille, segs: [number, number][]): Polyligne[] {
  const voisins = new Map<number, number[]>()
  for (const [a, b] of segs) {
    if (a === b) continue
    ;(voisins.get(a) ?? voisins.set(a, []).get(a)!).push(b)
    ;(voisins.get(b) ?? voisins.set(b, []).get(b)!).push(a)
  }
  const vus = new Set<string>()
  const cleSeg = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)
  const res: Polyligne[] = []
  const suivre = (depart: number) => {
    const l: number[] = [depart]
    let cur = depart
    for (;;) {
      const suiv = (voisins.get(cur) ?? []).find((n) => !vus.has(cleSeg(cur, n)))
      if (suiv === undefined) break
      vus.add(cleSeg(cur, suiv))
      l.push(suiv)
      cur = suiv
    }
    if (l.length > 1) res.push(l.map((id) => g.croisements.get(id)!))
  }
  // Morceaux ouverts d'abord (un bout n'a qu'un voisin), puis les boucles.
  for (const [id, v] of voisins) if (v.length === 1 && v.some((n) => !vus.has(cleSeg(id, n)))) suivre(id)
  for (const [id, v] of voisins) if (v.some((n) => !vus.has(cleSeg(id, n)))) suivre(id)
  return res
}

// ---------- régions ----------

export interface Inequation {
  G: Fonction2
}

/** Fonction « gardé ⇔ H ≤ 0 » d'un système : « et » = max, « ou » = min (le signe suffit). */
export function combiner(G: Fonction2[], ou: boolean): Fonction2 {
  if (G.length === 1) return G[0]
  return (x, y) => {
    let r = ou ? Infinity : -Infinity
    for (const g of G) {
      const v = g(x, y)
      if (Number.isNaN(v)) return NaN
      r = ou ? Math.min(r, v) : Math.max(r, v)
    }
    return r
  }
}

/**
 * Polygones (px logiques, sens des aiguilles d'une montre) de la partie gardée (H ≤ 0) et de la partie exclue (H > 0) :
 * cases pleines regroupées par rangée, cases du bord découpées le long de la courbe (marching squares) — un seul chemin
 * rempli d'un coup : aucune couture visible.
 */
export function polygonesRegion(H: Fonction2, r: Repere, pas = PAS_IMPLICITE): { garde: number[][]; exclu: number[][] } {
  const g = grille(H, r, pas)
  const garde: number[][] = []
  const exclu: number[][] = []
  for (let j = 0; j < g.ny - 1; j++) {
    let debut: [number, boolean] | null = null
    const fermer = (i: number) => {
      if (!debut) return
      const [i0, s] = debut
      const [x0, x1, y0, y1] = [pxNoeud(g, i0), pxNoeud(g, i), pxNoeud(g, j), pxNoeud(g, j + 1)]
      ;(s ? exclu : garde).push([x0, y0, x1, y0, x1, y1, x0, y1])
      debut = null
    }
    for (let i = 0; i < g.nx - 1; i++) {
      const s = signesCase(g, i, j)
      if (!s) {
        fermer(i)
        continue
      }
      const pleine = s.every((v) => v === s[0])
      if (pleine) {
        if (debut && debut[1] !== s[0]) fermer(i)
        if (!debut) debut = [i, s[0]]
        continue
      }
      fermer(i)
      for (const exclus of [false, true]) for (const p of polygoneCase(g, i, j, s, exclus)) (exclus ? exclu : garde).push(p)
    }
    fermer(g.nx - 1)
  }
  return { garde, exclu }
}

function polygoneCase(g: Grille, i: number, j: number, s: boolean[], exclus: boolean): number[][] {
  const coins: [number, number][] = [
    [pxNoeud(g, i), pxNoeud(g, j)],
    [pxNoeud(g, i + 1), pxNoeud(g, j)],
    [pxNoeud(g, i + 1), pxNoeud(g, j + 1)],
    [pxNoeud(g, i), pxNoeud(g, j + 1)],
  ]
  const dedans = s.map((v) => v === exclus)
  const passage = (e: number): [number, number] => {
    const p = areteCase(g, i, j, e)
    if (p) return p
    const [a, b] = [coins[e], coins[(e + 1) % 4]]
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  }
  const coupees = [0, 1, 2, 3].filter((e) => s[e] !== s[(e + 1) % 4])
  if (coupees.length === 4) {
    const vc = g.F(depuisPxX(coins[0][0] + g.pas / 2, g.r), depuisPxY(coins[0][1] + g.pas / 2, g.r))
    const centreDedans = vc > 0 === exclus
    if (!centreDedans) {
      // Deux triangles, un autour de chaque coin « dedans ».
      const res: number[][] = []
      for (let c = 0; c < 4; c++) if (dedans[c]) res.push([...passage((c + 3) % 4), ...coins[c], ...passage(c)])
      return res
    }
  }
  const p: number[] = []
  for (let c = 0; c < 4; c++) {
    if (dedans[c]) p.push(...coins[c])
    if (s[c] !== s[(c + 1) % 4]) p.push(...passage(c))
  }
  return p.length >= 6 ? [p] : []
}

/** Point « profond » de la partie gardée et de la partie exclue (pour écrire les mots), loin du bord et du cadre. */
export function pointsProfonds(H: Fonction2, r: Repere, pas = 16): { garde: [number, number] | null; exclu: [number, number] | null } {
  const nx = Math.floor(LARGEUR_REPERE / pas)
  const ny = Math.floor(HAUTEUR_REPERE / pas)
  const etat = new Int8Array(nx * ny)
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const v = H(depuisPxX((i + 0.5) * pas, r), depuisPxY((j + 0.5) * pas, r))
      etat[j * nx + i] = Number.isNaN(v) ? -1 : v > 0 ? 1 : 0
    }
  const dist = new Int32Array(nx * ny).fill(1 << 20)
  const file: number[] = []
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const id = j * nx + i
      // Bords du cadre et abords des axes (nombres des graduations) : jamais le mot dessus.
      const [cx, cy] = [(i + 0.5) * pas, (j + 0.5) * pas]
      const pres = Math.abs(cy - versPxY(0, r)) < 28 || Math.abs(cx - versPxX(0, r)) < 28
      const bord = i === 0 || j === 0 || i === nx - 1 || j === ny - 1 || pres
      const diff = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([di, dj]) => {
        const a = i + di
        const b = j + dj
        return a >= 0 && b >= 0 && a < nx && b < ny && etat[b * nx + a] !== etat[id]
      })
      if (bord || diff || etat[id] < 0) {
        dist[id] = 0
        file.push(id)
      }
    }
  for (let q = 0; q < file.length; q++) {
    const id = file[q]
    const i = id % nx
    const j = (id - i) / nx
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const a = i + di
      const b = j + dj
      if (a < 0 || b < 0 || a >= nx || b >= ny) continue
      const n = b * nx + a
      if (dist[n] > dist[id] + 1) {
        dist[n] = dist[id] + 1
        file.push(n)
      }
    }
  }
  const meilleur = (e: number): [number, number] | null => {
    let best = -1
    let p: [number, number] | null = null
    for (let id = 0; id < nx * ny; id++)
      if (etat[id] === e && dist[id] > best) {
        best = dist[id]
        p = [((id % nx) + 0.5) * pas, (Math.floor(id / nx) + 0.5) * pas]
      }
    return best >= 1 ? p : null
  }
  return { garde: meilleur(0), exclu: meilleur(1) }
}

// ---------- courbes paramétrées ----------

export const T_DE_DEFAUT = '0'
export const T_A_DEFAUT = '2π'

/** Bornes de t tapées (« 0 », « 2π », « -pi ») ; null si illisibles ou dans le mauvais ordre. */
export function lireBornesT(de: string | undefined, a: string | undefined): { de: number; a: number } | null {
  try {
    const u = evaluer(analyser(normaliser(de ?? T_DE_DEFAUT).trim() || '0'), 'rad', 0)
    const v = evaluer(analyser(normaliser(a ?? T_A_DEFAUT).trim() || '0'), 'rad', 0)
    if (!Number.isFinite(u) || !Number.isFinite(v) || v <= u) return null
    return { de: u, a: v }
  } catch {
    return null
  }
}

/** Polylignes (px) de t ↦ (X(t) ; Y(t)) pour t de t0 à t1 : 600 pas, affinés là où le point saute (> 6 px), coupés aux trous. */
export function echantillonnerParametree(X: (t: number) => number, Y: (t: number) => number, t0: number, t1: number, r: Repere): Polyligne[] {
  const res: Polyligne[] = []
  let cur: Polyligne = []
  const couper = () => {
    if (cur.length > 1) res.push(cur)
    cur = []
  }
  const px = (t: number): [number, number] | null => {
    const x = X(t)
    const y = Y(t)
    if (Number.isNaN(x) || Number.isNaN(y)) return null
    return [versPxX(x, r), Math.max(-4000, Math.min(4720, versPxY(y, r)))]
  }
  const affiner = (ta: number, pa: [number, number], tb: number, pb: [number, number], prof: number) => {
    const d = Math.hypot(pb[0] - pa[0], pb[1] - pa[1])
    if (d <= 6 || prof >= 10) {
      if (d > 80 && prof >= 10) couper()
      cur.push(pb)
      return
    }
    const tm = (ta + tb) / 2
    const pm = px(tm)
    if (!pm) {
      couper()
      cur.push(pb)
      return
    }
    affiner(ta, pa, tm, pm, prof + 1)
    affiner(tm, pm, tb, pb, prof + 1)
  }
  if (!(t1 > t0)) {
    const p = px(t0)
    return p ? [[p, [p[0] + 0.01, p[1]]]] : []
  }
  const n = 600
  let tp = t0
  let pp = px(t0)
  if (pp) cur.push(pp)
  for (let i = 1; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n
    const p = px(t)
    if (!p) {
      couper()
    } else if (!pp) cur.push(p)
    else affiner(tp, pp, t, p, 0)
    tp = t
    pp = p
  }
  couper()
  return res
}

/** Équation cartésienne reconnue d'une courbe paramétrée : LaTeX et fonction F (F = 0) ; null quand elle n'est pas connue. */
export function equationCartesienne(arbreX: Noeud, arbreY: Noeud, mode: ModeAngle, valeurs: Record<string, number> = {}): { latex: string; F: Fonction2 } | null {
  const o: OptionsDeveloppement = { mode, valeurs, lettreT: 't', atomes: true }
  const px = developper(arbreX, o)
  const py = developper(arbreY, o)
  if (!px || !py) return null
  const exact = (v: number) => reconnaitre(v, 1e-9)
  // --- cos / sin du même argument : ellipse ou cercle ---
  const trig = (p: Poly) => {
    let h = 0
    let f: { nom: 'cos' | 'sin'; arg: string; c: number } | null = null
    for (const [cle, t] of p) {
      if (Math.abs(t.c) < 1e-12) continue
      if (cle === '') h += t.c
      else {
        const m = /^(cos|sin)\[(.*)\]$/.exec(cle)
        if (!m || f) return null
        f = { nom: m[1] as 'cos' | 'sin', arg: m[2], c: t.c }
      }
    }
    return f ? { h, ...f } : null
  }
  const tx = trig(px)
  const ty = trig(py)
  if (tx && ty && tx.arg === ty.arg && tx.nom !== ty.nom) {
    const [h, k, a, b] = [tx.h, ty.h, Math.abs(tx.c), Math.abs(ty.c)]
    const vals = [h, k, a * a, b * b].map(exact)
    if (vals.some((v) => v === null)) return null
    const carre = (l: string, c: number) => (nul(c) ? `${l}^2` : `\\left(${decale(l, c)}\\right)^2`)
    const F: Fonction2 = (x, y) => ((x - h) / a) ** 2 + ((y - k) / b) ** 2 - 1
    if (Math.abs(a - b) < 1e-9 * Math.max(a, b)) return { latex: `${carre('x', h)} + ${carre('y', k)} = ${vals[2]}`, F }
    return { latex: `\\frac{${carre('x', h)}}{${vals[2]}} + \\frac{${carre('y', k)}}{${vals[3]}} = 1`, F }
  }
  // --- polynômes en t : droite ou parabole ---
  const coeffs = (p: Poly): number[] | null => {
    const c = [0, 0, 0]
    for (const [cle, t] of p) {
      if (Math.abs(t.c) < 1e-12) continue
      const i = cle === '' ? 0 : cle === 't' ? 1 : cle === 't^2' ? 2 : -1
      if (i < 0) return null
      c[i] += t.c
    }
    return c
  }
  const cx = coeffs(px)
  const cy = coeffs(py)
  if (!cx || !cy) return null
  const deg = (c: number[]) => (!nul(c[2]) ? 2 : !nul(c[1]) ? 1 : 0)
  const poly = (lettre: string, [c0, c1, c2]: number[]) => {
    const t: string[] = []
    for (const [c, m] of [
      [c2, `${lettre}^2`],
      [c1, lettre],
      [c0, ''],
    ] as [number, string][]) {
      if (nul(c)) continue
      const e = exact(Math.abs(c))
      if (e === null) return null
      const coef = m && nul(Math.abs(c) - 1) ? '' : e
      t.push(`${c < 0 ? (t.length ? ' - ' : '-') : t.length ? ' + ' : ''}${coef}${m}`)
    }
    return t.length ? t.join('') : '0'
  }
  const substituer = (lin: number[], autre: number[]) => {
    // t = (u − β)/α ; autre(t) = c2 t² + c1 t + c0  →  A2 u² + A1 u + A0
    const [b, a] = lin
    const [c0, c1, c2] = autre
    return [c2 * (b * b) / (a * a) - (c1 * b) / a + c0, (-2 * c2 * b) / (a * a) + c1 / a, c2 / (a * a)]
  }
  const dx = deg(cx)
  const dy = deg(cy)
  if (dx === 1 && dy <= 2) {
    const k = substituer(cx, cy)
    const t = poly('x', k)
    return t === null ? null : { latex: `y = ${t}`, F: (x, y) => y - (k[2] * x * x + k[1] * x + k[0]) }
  }
  if (dy === 1 && dx === 2) {
    const k = substituer(cy, cx)
    const t = poly('y', k)
    return t === null ? null : { latex: `x = ${t}`, F: (x, y) => x - (k[2] * y * y + k[1] * y + k[0]) }
  }
  if (dx === 0 && dy >= 1) {
    const e = exact(cx[0])
    return e === null ? null : { latex: `x = ${e}`, F: (x) => x - cx[0] }
  }
  if (dy === 0 && dx >= 1) {
    const e = exact(cy[0])
    return e === null ? null : { latex: `y = ${e}`, F: (_x, y) => y - cy[0] }
  }
  return null
}

// ---------- tracé d'une courbe de la page, quel que soit son genre ----------

const memoire = new Map<string, Polyligne[]>()

function memo(cle: string, calcul: () => Polyligne[]): Polyligne[] {
  let m = memoire.get(cle)
  if (!m) {
    m = calcul()
    if (memoire.size > 80) memoire.delete(memoire.keys().next().value as string)
    memoire.set(cle, m)
  }
  return m
}

/** Valeur de t affichée (paramètre « t » d'une courbe paramétrée), bornée à son intervalle. */
export function valeurT(c: Courbe, valeurs: Record<string, number> | undefined): number | null {
  const b = lireBornesT(c.tDe, c.tA)
  if (!b) return null
  const t = valeurs?.t ?? c.params?.t?.v ?? b.a
  return Math.max(b.de, Math.min(b.a, t))
}

/**
 * Polylignes d'une courbe de la page (px logiques de la vue) : fonction (comme avant), équation ou bord d'une région
 * (marching squares), paramétrée (de la borne de départ jusqu'à t quand le point laisse sa trace, sinon tout l'intervalle).
 */
export function polylignesCourbe(c: Courbe, mode: ModeAngle, r: Repere, valeurs?: Record<string, number>): Polyligne[] {
  const s = sorteDe(c)
  // Fonction construite à partir d'autres (ajouts au lot 3 du 11/12/2026, `appelsFonctions.ts`).
  if (s === 'fonction' && aDesAppels(c)) return traceAppels(c, mode, r).polylignes
  if (s === 'fonction') return traceMemorise(c.saisie, mode, r, valeurs).polylignes
  const params = valeurs ? Object.entries(valeurs).map(([k, v]) => `${k}=${v}`).join(',') : ''
  const cle = `${s}|${mode}|${r.ex}|${r.ey}|${r.cx ?? 0}|${r.cy ?? 0}|${params}|${c.saisie}|${c.saisieY ?? ''}|${c.tDe ?? ''}|${c.tA ?? ''}|${c.pointTrace === false ? 0 : 1}`
  return memo(cle, () => {
    const l = lireCourbeElement(c, mode, valeurs)
    if (!l.ok) return []
    if (l.sorte === 'equation') return tracerImplicite(l.F, r)
    if (l.sorte === 'region') return tracerImplicite(l.G, r)
    if (l.sorte === 'parametree') {
      const b = lireBornesT(c.tDe, c.tA)
      if (!b) return []
      const fin = c.pointTrace === false ? b.a : (valeurT(c, valeurs) ?? b.a)
      return echantillonnerParametree(l.X, l.Y, b.de, fin, r)
    }
    return []
  })
}
