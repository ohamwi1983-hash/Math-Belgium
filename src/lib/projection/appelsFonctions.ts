/**
 * Traceur 2D, ajouts du professeur au lot 3 (11/12/2026), PUR :
 * - COURBE CACHÉE sans être supprimée (`Courbe.masquee`) : ni dessinée, ni ses outils (tangente, aire, asymptotes, sécante,
 *   dérivée, transformée, réciproque, résolution, tableau de valeurs…) ; elle reste dans la liste et reste utilisable par une fonction
 *   qui la cite (ci-dessous) ;
 * - FONCTION CONSTRUITE À PARTIR D'AUTRES : « h(x) = f(x)/g(x) », « f(x − 1) », « 2f(x) + g(x) », « f(g(x)) », « f′(x) ». Le nom d'une
 *   courbe-fonction de la page suivi de « ( » est un APPEL ; les noms appelés sont GARDÉS dans l'élément (`Courbe.appels`, posé quand on
 *   trace ou modifie la fonction) : une ancienne page (sans ce champ) se relit exactement comme avant — « a(x + 1) » avec un curseur a
 *   reste un produit. Dépendance vivante : h est recalculée à partir de f et g telles qu'elles sont (paramètres et animation compris).
 *   Boucle (« h utilise h », f ↔ g) et fonction citée retirée : message, h n'est pas tracée.
 * Le calcul se fait sur l'arbre de la calculatrice : les appels sont remplacés par l'expression de la fonction citée (x remplacé par
 * l'argument, ses curseurs par leur valeur du moment) — mêmes règles de calcul que toute courbe ; f′ (dérivée numérique) à part.
 */
import { analyser, enLatex, ErreurCalcul } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { compilerXY, echantillonner, NOMS_COURBES, sansPrefixe } from './traceur'
import type { Fonction, Polyligne, Repere } from './traceur'
import type { Courbe, ElementAnnotation } from './annotations'
import { substituer, valeursCourbe } from './traceurEnrichi'

const OPTIONS = { variable: true, parametres: true } as const
const estFonctionC = (e: unknown): e is Courbe => !!e && typeof e === 'object' && (e as Courbe).genre === 'courbe' && (!(e as Courbe).sorte || (e as Courbe).sorte === 'fonction')

// =====================================================================================================================
// Courbes cachées
// =====================================================================================================================

export const estMasquee = (c: { masquee?: unknown }) => c.masquee === true

/** Éléments à DESSINER (et à écrire au tableau) : sans les courbes cachées ni ce qui s'appuie sur elles (`courbe`, `courbe2`, `f`,
 * `g` d'un élément). Même liste (même objet) quand rien n'est caché : une ancienne page ne change pas. */
export function elementsAffiches<E extends ElementAnnotation>(elements: E[]): E[] {
  const caches = new Set(elements.filter((e) => e.genre === 'courbe' && estMasquee(e as Courbe)).map((e) => e.id))
  if (!caches.size) return elements
  const cite = (e: E) => ['courbe', 'courbe2', 'f', 'g'].some((k) => {
    const v = (e as unknown as Record<string, unknown>)[k]
    return typeof v === 'string' && caches.has(v)
  })
  return elements.filter((e) => !(e.genre === 'courbe' && caches.has(e.id)) && !cite(e))
}

// =====================================================================================================================
// Registre : les fonctions de la page de chaque courbe (posé par le magasin, le dessin, l'export)
// =====================================================================================================================

const registre = new Map<string, Courbe[]>()

/** Retient, pour chaque courbe-fonction de la page, la liste des fonctions de sa page (la cachée comprise). */
export function enregistrerFonctionsPage(elements: readonly ElementAnnotation[] | undefined | null) {
  if (!elements) return
  const fns = elements.filter(estFonctionC)
  for (const c of fns) registre.set(c.id, fns)
}

/** Noms appelés gardés dans l'élément (lecture tolérante : autre chose qu'une liste de noms = aucun appel). */
export function appelsDe(c: Pick<Courbe, 'appels'>): string[] {
  const a = (c as { appels?: unknown }).appels
  return Array.isArray(a) ? a.filter((n): n is string => typeof n === 'string' && /^[a-zA-Z]$/.test(n)) : []
}
export const aDesAppels = (c: Pick<Courbe, 'appels'>) => appelsDe(c).length > 0

// =====================================================================================================================
// Lecture : appels dans l'arbre de la calculatrice
// =====================================================================================================================

/** Nœud d'appel (jamais gardé : il ne sert qu'au calcul). */
type Appel = { t: 'appel'; nom: string; a: NoeudA; derivee: boolean }
type NoeudA = Noeud | Appel | { t: 'bin'; op: '+' | '-' | '*' | '/' | 'implicite'; a: NoeudA; b: NoeudA } | { t: 'pow'; a: NoeudA; b: NoeudA } | { t: 'neg' | 'par'; a: NoeudA } | { t: 'fn'; nom: Extract<Noeud, { t: 'fn' }>['nom']; a: NoeudA }

/** « f′( » / « f'( » : la lettre majuscule libre qui la remplace le temps de la lecture (la calculatrice ne lit pas « ′ »). */
export function preparer(saisie: string, noms: Set<string>): { texte: string; derivees: Record<string, string> } {
  const derivees: Record<string, string> = {}
  const libres = 'ABCDGHIJKLMNOPQRSTUVWYZ'.split('').filter((L) => !saisie.includes(L))
  const texte = saisie.replace(/([a-zA-Z])\s*[′'’]\s*(?=\()/g, (m, L: string) => {
    if (!noms.has(L)) return m
    const deja = Object.entries(derivees).find(([, v]) => v === L)?.[0]
    if (deja) return deja
    const S = libres.shift()
    if (!S) return m
    derivees[S] = L
    return S
  })
  return { texte, derivees }
}

/** Arbre où « nom ( … ) » (nom dans `noms`, juste suivi d'une parenthèse dans un produit implicite) devient un appel. */
function reecrire(n: NoeudA, noms: Set<string>, derivees: Record<string, string>, trouves: Set<string>, inconnus: Set<string>): NoeudA {
  const r = (m: NoeudA) => reecrire(m, noms, derivees, trouves, inconnus)
  switch (n.t) {
    case 'bin': {
      if (n.op === '+' || n.op === '-') return { t: 'bin', op: n.op, a: r(n.a), b: r(n.b) }
      // Un produit (×, ÷ et produit implicite, à gauche d'abord, comme la calculatrice) : « f » suivi d'une parenthèse = appel.
      const fs: { op: 'implicite' | '*' | '/' | null; n: NoeudA }[] = []
      const plat = (m: NoeudA, op: 'implicite' | '*' | '/' | null) => {
        if (m.t === 'bin' && m.op !== '+' && m.op !== '-') {
          plat(m.a, op)
          fs.push({ op: m.op, n: m.b })
        } else fs.push({ op, n: m })
      }
      plat(n, null)
      const out: { op: 'implicite' | '*' | '/' | null; n: NoeudA }[] = []
      for (let i = 0; i < fs.length; i++) {
        const { op, n: f } = fs[i]
        const suivant = fs[i + 1]
        // « −f(x) » : le signe moins porte sur l'appel.
        let negs = 0
        let p: NoeudA = f
        while (p.t === 'neg') {
          negs++
          p = p.a
        }
        if (p.t === 'param' && suivant && suivant.op === 'implicite') {
          const s2 = suivant.n
          const derivee = p.nom in derivees
          const nom = derivees[p.nom] ?? p.nom
          if (noms.has(nom) && (s2.t === 'par' || (s2.t === 'pow' && s2.a.t === 'par'))) {
            trouves.add(nom)
            const appel = (arg: NoeudA): Appel => ({ t: 'appel', nom, a: r(arg), derivee })
            let m: NoeudA = s2.t === 'par' ? appel(s2.a) : { t: 'pow', a: appel((s2.a as { a: NoeudA }).a), b: r((s2 as { b: NoeudA }).b) }
            for (let k = 0; k < negs; k++) m = { t: 'neg', a: m }
            out.push({ op, n: m })
            i++
            continue
          }
          if ((s2.t === 'par' || (s2.t === 'pow' && s2.a.t === 'par')) && NOMS_COURBES.includes(nom)) inconnus.add(nom)
        }
        out.push({ op, n: r(f) })
      }
      return out.slice(1).reduce<NoeudA>((a, x) => ({ t: 'bin', op: x.op ?? 'implicite', a, b: x.n }), out[0].n)
    }
    case 'par':
    case 'neg':
      return { t: n.t, a: r(n.a) }
    case 'pow':
      return { t: 'pow', a: r(n.a), b: r(n.b) }
    case 'fn':
      return { t: 'fn', nom: n.nom, a: r(n.a) }
    default:
      return n
  }
}

const contientAppel = (n: NoeudA): boolean => {
  switch (n.t) {
    case 'appel':
      return true
    case 'bin':
    case 'pow':
      return contientAppel(n.a) || contientAppel(n.b)
    case 'par':
    case 'neg':
    case 'fn':
      return contientAppel(n.a)
    default:
      return false
  }
}

export interface LectureAppels {
  /** Noms appelés (courbes de la page), dans l'ordre alphabétique. */
  appels: string[]
  /** Lettres de nom de fonction (f, g, h…) suivies de « ( » qui ne sont pas des courbes de la page : lues comme avant (curseur). */
  inconnus: string[]
  /** f′ utilisé. */
  derivees: string[]
}

/** Quels noms la saisie appelle-t-elle (parmi `noms`, les fonctions de la page) ? null si la saisie est illisible. */
export function lireAppels(saisie: string, noms: Iterable<string>): LectureAppels | null {
  const ensemble = new Set(noms)
  const p = preparer(saisie, ensemble)
  try {
    const arbre = analyser(sansPrefixe(p.texte), OPTIONS)
    const trouves = new Set<string>()
    const inconnus = new Set<string>()
    reecrire(arbre, ensemble, p.derivees, trouves, inconnus)
    return { appels: [...trouves].sort(), inconnus: [...inconnus].filter((n) => !ensemble.has(n)).sort(), derivees: Object.values(p.derivees) }
  } catch {
    return null
  }
}

/** Lettres-curseurs d'une fonction qui en appelle d'autres (les noms appelés et les f′ ne sont pas des curseurs). */
export function parametresAppels(saisie: string, appels: string[]): string[] {
  const p = preparer(saisie, new Set(appels))
  const noms: string[] = []
  const exclus = new Set([...appels, ...Object.keys(p.derivees)])
  const parcourir = (n: NoeudA) => {
    if (n.t === 'param' && !exclus.has(n.nom) && !noms.includes(n.nom)) noms.push(n.nom)
    if ('a' in n && typeof n.a === 'object') parcourir(n.a as NoeudA)
    if ('b' in n && typeof n.b === 'object') parcourir(n.b as NoeudA)
  }
  try {
    parcourir(reecrire(analyser(sansPrefixe(p.texte), OPTIONS), new Set(appels), p.derivees, new Set(), new Set()))
  } catch {
    return []
  }
  return noms
}

/** Boucle de dépendances ? `graphe` : nom → noms appelés (fonctions de la page, la nouvelle comprise). Message ou null. */
export function boucleAppels(nom: string, graphe: Record<string, string[]>): string | null {
  const chemin: string[] = []
  const visiter = (n: string): string[] | null => {
    if (chemin.includes(n)) return [...chemin.slice(chemin.indexOf(n)), n]
    chemin.push(n)
    for (const m of graphe[n] ?? []) {
      const b = visiter(m)
      if (b) return b
    }
    chemin.pop()
    return null
  }
  const b = visiter(nom)
  if (!b) return null
  if (b.length === 2) return `${b[0]} utilise ${b[0]} : impossible.`
  return `${b[0]} utilise ${b.slice(1, -1).join(', qui utilise ')}, qui utilise ${b[b.length - 1]} : impossible.`
}

// =====================================================================================================================
// Calcul
// =====================================================================================================================

export type ResultatAppels = { ok: true; f: Fonction; cle: string; arbre: Noeud | null } | { ok: false; erreur: string }

const X: Noeud = { t: 'var' }
const Y: Noeud = { t: 'param', nom: 'y' }

function remplacerX(n: Noeud, par: Noeud): Noeud {
  const s = (m: Noeud) => remplacerX(m, par)
  switch (n.t) {
    case 'var':
      return par
    case 'par':
    case 'neg':
      return { t: n.t, a: s(n.a) }
    case 'pow':
      return { t: 'pow', a: s(n.a), b: s(n.b) }
    case 'fn':
      return { t: 'fn', nom: n.nom, a: s(n.a) }
    case 'bin':
      return { t: 'bin', op: n.op, a: s(n.a), b: s(n.b) }
    default:
      return n
  }
}

/** Dérivée numérique (différences centrées + Richardson, comme la tangente) ; NaN là où il n'y a pas de tangente. */
function deriveeNum(f: Fonction, x: number): number {
  const h = 1e-4 * Math.max(1, Math.abs(x))
  const [a, b, c, d] = [f(x - 2 * h), f(x - h), f(x + h), f(x + 2 * h)]
  if (![a, b, c, d, f(x)].every(Number.isFinite)) return NaN
  const m = (4 * ((c - b) / (2 * h)) - (d - a) / (4 * h)) / 3
  // Point anguleux : pentes à gauche et à droite différentes.
  if (Math.abs((f(x) - b) / h - (c - f(x)) / h) > 1e-2 * (1 + Math.abs(m))) return NaN
  return m
}

interface Dep {
  f: Fonction
  /** Arbre développé (sans appel de dérivée) : x de la fonction citée, curseurs à leur valeur. */
  arbre: Noeud | null
  cle: string
}

function compilerA(n: NoeudA, mode: ModeAngle, valeurs: Record<string, number>, deps: Record<string, Dep>): Fonction {
  if (!contientAppel(n)) {
    const g = compilerXY(n as Noeud, mode, valeurs)
    return (x) => g(x, 0)
  }
  switch (n.t) {
    case 'appel': {
      const F = deps[n.nom].f
      const A = compilerA(n.a, mode, valeurs, deps)
      return n.derivee ? (x) => deriveeNum(F, A(x)) : (x) => F(A(x))
    }
    case 'par':
      return compilerA(n.a, mode, valeurs, deps)
    case 'neg': {
      const A = compilerA(n.a, mode, valeurs, deps)
      return (x) => -A(x)
    }
    case 'fn': {
      const g = compilerXY({ t: 'fn', nom: n.nom, a: X }, mode)
      const A = compilerA(n.a, mode, valeurs, deps)
      return (x) => g(A(x), 0)
    }
    case 'bin':
    case 'pow': {
      const op = compilerXY(n.t === 'bin' ? { t: 'bin', op: n.op, a: X, b: Y } : { t: 'pow', a: X, b: Y }, mode, {}, 'y')
      const [A, B] = [compilerA(n.a, mode, valeurs, deps), compilerA(n.b, mode, valeurs, deps)]
      return (x) => {
        const [u, v] = [A(x), B(x)]
        return Number.isNaN(u) || Number.isNaN(v) ? NaN : op(u, v)
      }
    }
    default:
      return () => NaN
  }
}

/** Arbre développé : chaque appel remplacé par l'expression de la fonction citée ; null si une dérivée f′ y est. */
function developper(n: NoeudA, deps: Record<string, Dep>): Noeud | null {
  switch (n.t) {
    case 'appel': {
      const d = deps[n.nom]
      const a = developper(n.a, deps)
      if (n.derivee || !d.arbre || !a) return null
      return { t: 'par', a: remplacerX(d.arbre, { t: 'par', a }) }
    }
    case 'bin':
    case 'pow': {
      const [a, b] = [developper(n.a, deps), developper(n.b, deps)]
      return a && b ? (n.t === 'bin' ? { t: 'bin', op: n.op, a, b } : { t: 'pow', a, b }) : null
    }
    case 'par':
    case 'neg': {
      const a = developper(n.a, deps)
      return a ? { t: n.t, a } : null
    }
    case 'fn': {
      const a = developper(n.a, deps)
      return a ? { t: 'fn', nom: n.nom, a } : null
    }
    default:
      return n
  }
}

const memo = new Map<string, ResultatAppels>()
const memoDeps = new Map<string, Dep>()

/**
 * Fonction d'une courbe qui en appelle d'autres, à l'instant donné. `pile` : courbes déjà en cours de calcul (boucle). Les fonctions
 * de la page viennent du registre (`enregistrerFonctionsPage`), ou de `page` quand on la donne.
 */
export function resoudreAppels(c: Courbe, mode: ModeAngle, maintenant = Date.now(), page?: readonly ElementAnnotation[], pile: string[] = []): ResultatAppels {
  const fns = page ? page.filter(estFonctionC) : (registre.get(c.id) ?? [c])
  const noms = appelsDe(c)
  if (pile.includes(c.nom)) return { ok: false, erreur: boucleAppels(pile[0], { ...Object.fromEntries(fns.map((k) => [k.nom, appelsDe(k)])) }) ?? `${c.nom} utilise ${c.nom} : impossible.` }
  const deps: Record<string, Dep> = {}
  const cles: string[] = []
  for (const nom of noms) {
    const d = fns.find((k) => k.nom === nom && k.id !== c.id) ?? (nom === c.nom ? c : undefined)
    if (!d) return { ok: false, erreur: `${nom} n’existe plus sur cette page : ${c.nom} n’est pas tracée.` }
    if (d.id === c.id) return { ok: false, erreur: `${c.nom} utilise ${c.nom} : impossible.` }
    const valeurs = valeursCourbe(d, maintenant) ?? {}
    if (aDesAppels(d)) {
      const r = resoudreAppels(d, mode, maintenant, page ?? fns, [...pile, c.nom])
      if (!r.ok) return r
      deps[nom] = { f: r.f, arbre: r.arbre, cle: r.cle }
      cles.push(`${nom}{${r.cle}}`)
    } else {
      const cleDep = `${mode}:${d.saisie}:${JSON.stringify(valeurs)}`
      let dep = memoDeps.get(cleDep)
      if (!dep) {
        try {
          const arbre = substituer(analyser(sansPrefixe(d.saisie), OPTIONS), valeurs)
          const g = compilerXY(arbre, mode)
          dep = { f: (x) => g(x, 0), arbre, cle: '' }
        } catch (e) {
          return { ok: false, erreur: `${nom} est illisible : ${e instanceof ErreurCalcul ? e.message : 'expression illisible'}` }
        }
        if (memoDeps.size > 80) memoDeps.delete(memoDeps.keys().next().value as string)
        memoDeps.set(cleDep, dep)
      }
      deps[nom] = dep
      cles.push(`${nom}:${cleDep}`)
    }
  }
  const valeursC = valeursCourbe(c, maintenant) ?? {}
  const cle = `${mode}|${c.saisie}|${noms.join(',')}|${JSON.stringify(valeursC)}|${cles.join('|')}`
  const deja = memo.get(cle)
  if (deja) return deja
  let res: ResultatAppels
  try {
    const p = preparer(c.saisie, new Set(noms))
    const arbre = reecrire(analyser(sansPrefixe(p.texte), OPTIONS), new Set(noms), p.derivees, new Set(), new Set())
    const dev = developper(arbre, deps)
    if (dev) {
      // Développé (pas de f′) : calculé comme n'importe quelle courbe, curseurs de c compris.
      const g = compilerXY(dev, mode, valeursC)
      res = { ok: true, f: (x) => g(x, 0), cle, arbre: substituer(dev, valeursC) }
    } else res = { ok: true, f: compilerA(arbre, mode, valeursC, deps), cle, arbre: null }
  } catch (e) {
    res = { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Expression illisible' }
  }
  if (memo.size > 80) memo.delete(memo.keys().next().value as string)
  memo.set(cle, res)
  return res
}

const memoTraces = new Map<string, Polyligne[]>()
/** Fonction et polylignes (px) d'une courbe qui en appelle d'autres (rien si elle n'est pas calculable). */
export function traceAppels(c: Courbe, mode: ModeAngle, r: Repere, maintenant = Date.now()): { f: Fonction | null; polylignes: Polyligne[] } {
  const res = resoudreAppels(c, mode, maintenant)
  if (!res.ok) return { f: null, polylignes: [] }
  const cle = `${res.cle}|${r.ex}|${r.ey}|${r.cx ?? 0}|${r.cy ?? 0}`
  let pl = memoTraces.get(cle)
  if (!pl) {
    pl = echantillonner(res.f, r)
    if (memoTraces.size > 40) memoTraces.delete(memoTraces.keys().next().value as string)
    memoTraces.set(cle, pl)
  }
  return { f: res.f, polylignes: pl }
}

/** LaTeX de la saisie telle qu'elle a été tapée : « \dfrac{f(x)}{g(x)} », « f'(x) » (pas d'espace entre le nom et la parenthèse). */
export function latexAppels(saisie: string, appels: string[], mode: ModeAngle): string | null {
  const p = preparer(saisie, new Set(appels))
  try {
    const noms = new Set(appels)
    const inverse = Object.fromEntries(Object.entries(p.derivees).map(([S, L]) => [L, S]))
    // L'appel s'écrit « nom(argument) » d'un seul tenant (une fraction le garde entier au dénominateur).
    const versLatex = (n: NoeudA): Noeud => {
      switch (n.t) {
        case 'appel':
          return { t: 'bin', op: 'implicite', a: { t: 'param', nom: n.derivee ? (inverse[n.nom] ?? n.nom) : n.nom }, b: { t: 'par', a: versLatex(n.a) } }
        case 'bin':
          return { t: 'bin', op: n.op, a: versLatex(n.a), b: versLatex(n.b) }
        case 'pow':
          return { t: 'pow', a: versLatex(n.a), b: versLatex(n.b) }
        case 'par':
        case 'neg':
          return { t: n.t, a: versLatex(n.a) }
        case 'fn':
          return { t: 'fn', nom: n.nom, a: versLatex(n.a) }
        default:
          return n
      }
    }
    let tex = enLatex(versLatex(reecrire(analyser(sansPrefixe(p.texte), OPTIONS), noms, p.derivees, new Set(), new Set())), mode, { fractions: true })
    for (const [S, L] of Object.entries(p.derivees)) tex = tex.replace(new RegExp(`(^|[^a-zA-Z\\\\])${S}(?![a-zA-Z])`, 'g'), `$1${L}'`)
    for (const n of appels) tex = tex.replace(new RegExp(`(^|[^a-zA-Z\\\\])${n}('?)\\\\,\\\\left\\(`, 'g'), `$1${n}$2\\left(`).replace(new RegExp(`(^|[^a-zA-Z\\\\])${n}('?)\\\\left\\(`, 'g'), `$1${n}$2\\left(`)
    return tex
  } catch {
    return null
  }
}
