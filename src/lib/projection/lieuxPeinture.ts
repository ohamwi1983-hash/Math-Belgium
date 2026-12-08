/**
 * Dessin (canvas des courbes, sous le surligneur et le stylo) des éléments de la planche 3 de « projection 2 » : lieu avec
 * trace, suite (termes en points, toile d'araignée, limite), points du tableau de valeurs. Commun au tableau en direct et
 * à l'export annoté (`peindreCourbes`).
 */
import type { Courbe, ElementAnnotation, PageBlanche } from './annotations'
import { lireCourbe } from './equations'
import { tracerImplicite } from './equations'
import type { LectureCourbe } from './equations'
import { balayeA, colleALaTrace, coordonneesP, equationLieu, lireObjet, pointsLieu, positionM, preparer, supportDe } from './lieux'
import type { EquationLieu, Lieu, Preparation, Pt, Support } from './lieux'
import { abscissesTable, decalagesPoints, formeSuite, jugerImage, lireSuite, limiteSuite, nomSuite, termes, toile } from './suites'
import type { FormeSuite, LectureSuite, Suite, TableValeurs } from './suites'
import { depuisPxY, echantillonner, versPxX, versPxY, xMax, xMin } from './traceur'
import type { Polyligne, Repere } from './traceur'
import { fonctionCourbe } from './traceurEnrichi'
import { repereVue } from './vue'

type Ctx = CanvasRenderingContext2D
export const COULEUR_TRACE = '#c8641e'
export const COULEUR_M = '#1d52a8'
export const COULEUR_EQUATION = '#2f7a4f'
export const COULEUR_FAUX = '#c0392b'
export const COULEUR_CHOISI = '#d9822b'

const estGenre = <G extends ElementAnnotation['genre']>(g: G) => (e: ElementAnnotation): e is Extract<ElementAnnotation, { genre: G }> => e.genre === g

// ---------- mémo (calculs repris à chaque image d'une animation) ----------

const memo = new Map<string, unknown>()
function memoriser<T>(cle: string, f: () => T): T {
  if (memo.has(cle)) return memo.get(cle) as T
  const v = f()
  if (memo.size > 200) memo.clear()
  memo.set(cle, v)
  return v
}
const cleVue = (r: Repere) => `${r.ex}|${r.ey}|${r.cx ?? 0}|${r.cy ?? 0}`

// ---------- lieu : tout ce qu'il faut pour le dessiner et l'écrire ----------

export interface EtatLieu {
  lieu: Lieu
  support: Support | null
  prep: Preparation
  u: number
  M: Pt | null
  P: Pt | null
  balaye: [number, number]
  /** Équation reconnue (calculée seulement si demandée). */
  equation: () => EquationLieu
  coordonnees: () => string | null
  tapee: LectureCourbe | null
  colle: () => boolean | null
}

export function etatLieu(l: Lieu, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): EtatLieu {
  const courbe = elements.filter(estGenre('courbe')).find((c) => c.id === l.support)
  const points = elements.filter(estGenre('point'))
  const support = courbe ? supportDe(courbe, page) : null
  const prep = preparer(l, points)
  const u = support ? positionM(l, support, maintenant) : l.u
  const M = support?.point(u) ?? null
  const P = M && prep.ok ? prep.f(M).P : null
  const balaye = support ? balayeA(l, support, maintenant) : l.balaye
  const cleBase = `${courbe?.saisie}|${courbe?.saisieY}|${courbe?.tDe}|${courbe?.tA}|${JSON.stringify(courbe?.params ?? null)}|${l.construction}|${l.a}|${l.b}|${l.variante}|${points.map((p) => `${p.nom}${p.x},${p.y}`).join(';')}|${page.angle}`
  const echantillon = () => memoriser(`ech|${cleBase}|${support && !support.ferme ? `${support.min},${support.max}` : ''}`, () => (support && prep.ok ? pointsLieu(support, prep.f, support.min, support.max, support.ferme ? 240 : 300) : []))
  const tapee = l.equationTapee?.trim() ? lireCourbe(l.equationTapee, page.angle) : null
  return {
    lieu: l,
    support,
    prep,
    u,
    M,
    P,
    balaye,
    equation: () => memoriser(`eq|${cleBase}|${support && !support.ferme ? `${support.min},${support.max}` : ''}`, () => (support && prep.ok ? equationLieu(echantillon(), page.angle) : { ok: false, raison: 'Choisissez d’abord la courbe de M et la construction de P.' })),
    coordonnees: () => coordonneesP(prep, support),
    tapee,
    colle: () => (tapee ? colleALaTrace(tapee, echantillon()) : null),
  }
}

/** Polylignes (px) d'une équation ou d'une fonction lue. */
function polylignesLecture(l: LectureCourbe, r: Repere, cle: string): Polyligne[] {
  return memoriser(`pl|${cle}|${cleVue(r)}`, () => (l.ok && l.sorte === 'fonction' ? echantillonner(l.f, r) : l.ok && l.sorte === 'equation' ? tracerImplicite(l.F, r) : []))
}

function tracer(x: Ctx, l: Pt[]) {
  if (l.length < 2) return
  x.beginPath()
  l.forEach(([px, py], i) => (i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)))
  x.stroke()
}
const borneY = (y: number) => Math.max(-4000, Math.min(4720, y))
const px = (p: Pt, r: Repere): Pt => [versPxX(p[0], r), borneY(versPxY(p[1], r))]

/** Droite (a, b) prolongée bien au-delà du cadre. */
function droite(x: Ctx, a: Pt, b: Pt, r: Repere) {
  const [ax, ay] = px(a, r)
  const [bx, by] = px(b, r)
  const L = Math.hypot(bx - ax, by - ay) || 1
  const [ux, uy] = [(bx - ax) / L, (by - ay) / L]
  tracer(x, [
    [ax - ux * 4000, ay - uy * 4000],
    [ax + ux * 4000, ay + uy * 4000],
  ])
}

function rond(x: Ctx, p: Pt, rayon: number, fond: string, bord: string, epaisseur: number) {
  x.beginPath()
  x.arc(p[0], p[1], rayon, 0, 2 * Math.PI)
  x.fillStyle = fond
  x.fill()
  x.strokeStyle = bord
  x.lineWidth = epaisseur
  x.stroke()
}

/** Points P(u) de la trace (polylignes coupées aux trous et aux sauts). */
function traceLieu(e: EtatLieu, r: Repere): Pt[][] {
  if (!e.support || !e.prep.ok) return []
  const [a, b] = e.balaye
  if (b - a < 1e-9) return []
  const largeur = e.support.ferme ? Math.min(b - a, 360) : b - a
  const debut = e.support.ferme && b - a >= 360 ? b - 360 : a
  const n = Math.max(2, Math.min(1440, Math.ceil(e.support.ferme ? largeur / 0.5 : 400)))
  const res: Pt[][] = []
  let cour: Pt[] = []
  for (const P of pointsLieu(e.support, e.prep.f, debut, debut + largeur, n)) {
    if (!P) {
      if (cour.length > 1) res.push(cour)
      cour = []
      continue
    }
    const q = px(P, r)
    const der = cour[cour.length - 1]
    if (der && Math.hypot(q[0] - der[0], q[1] - der[1]) > 80) {
      if (cour.length > 1) res.push(cour)
      cour = []
    }
    cour.push(q)
  }
  if (cour.length > 1) res.push(cour)
  return res
}

// ---------- dessin ----------

/** Sous les courbes : positions passées du segment de construction (gris très clair). */
export function peindreAvantLieux(x: Ctx, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  for (const l of elements.filter(estGenre('lieu'))) {
    if (!l.trace) continue
    const e = etatLieu(l, elements, page, maintenant)
    if (!e.support || !e.prep.ok) continue
    const [a, b] = e.balaye
    if (b - a < 1e-9) continue
    const pas = e.support.ferme ? 10 : (e.support.max - e.support.min) / 30
    x.save()
    x.strokeStyle = '#c3ced6'
    x.globalAlpha = 0.75
    x.lineWidth = 2
    for (let u = Math.max(a, e.support.ferme && b - a >= 360 ? b - 360 : a); u <= b + 1e-9; u += pas) {
      const M = e.support.point(u)
      const pr = M ? e.prep.f(M).principal : null
      if (pr) tracer(x, [px(pr[0], r), px(pr[1], r)])
    }
    x.restore()
  }
}

/** Au-dessus des courbes : trace, construction, équations, M et P ; suites ; points du tableau de valeurs. */
export function peindreApresLieux(x: Ctx, elements: ElementAnnotation[], courbes: Courbe[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  for (const l of elements.filter(estGenre('lieu'))) peindreLieu(x, etatLieu(l, elements, page, maintenant), r)
  const es = etatSuites(elements, page)
  // Une suite seule : exactement comme avant ; plusieurs : points de toutes (formes distinctes) ou la toile de l'une.
  if (!es.plusieurs) for (const s of elements.filter(estGenre('suite'))) peindreSuite(x, s, page, r)
  else peindreSuites(x, es, page, r)
  for (const t of elements.filter(estGenre('valeurs'))) peindreValeurs(x, t, courbes, page, r)
}

function peindreLieu(x: Ctx, e: EtatLieu, r: Repere) {
  const l = e.lieu
  x.save()
  x.lineCap = 'round'
  x.lineJoin = 'round'
  if (l.trace) {
    x.strokeStyle = COULEUR_TRACE
    x.lineWidth = 6
    for (const t of traceLieu(e, r)) tracer(x, t)
  }
  // Équations (reconnue par le site, tapée par le professeur) : pointillé vert par-dessus la trace.
  x.setLineDash([12, 9])
  x.strokeStyle = COULEUR_EQUATION
  x.lineWidth = 4
  if (l.equation) {
    const eq = e.equation()
    if (eq.ok) for (const p of polylignesLecture(eq.lecture, r, `site|${eq.saisie}`)) tracer(x, p)
  }
  if (e.tapee?.ok) for (const p of polylignesLecture(e.tapee, r, `tape|${l.equationTapee}`)) tracer(x, p)
  x.setLineDash([])
  // Construction du moment.
  if (e.M && e.prep.ok) {
    for (const t of e.prep.f(e.M).traits) {
      x.strokeStyle = t.style === 'clair' ? '#8f7cc4' : '#33434f'
      x.globalAlpha = t.style === 'clair' ? 0.7 : 1
      x.lineWidth = t.style === 'clair' ? 2.5 : 3
      x.setLineDash(t.style === 'tirets' ? [8, 6] : [])
      if (t.sorte === 'droite') droite(x, t.a, t.b, r)
      else tracer(x, [px(t.a, r), px(t.b, r)])
    }
    x.setLineDash([])
    x.globalAlpha = 1
  }
  // Point fixe tapé en coordonnées (les points nommés sont dessinés par l'onglet Points).
  for (const t of [l.a, l.b]) {
    if (!t.includes(';')) continue
    const o = lireObjet(t, [])
    if (o.ok && o.objet.genre === 'point') rond(x, px(o.objet.p, r), 7, '#182430', '#fff', 2)
  }
  if (e.P) rond(x, px(e.P, r), 10, COULEUR_TRACE, '#fff', 2.5)
  if (e.M) rond(x, px(e.M, r), 11, '#fff', COULEUR_M, 4)
  x.restore()
}

// ---------- suites ----------

export function lectureSuite(s: Suite, page: PageBlanche): LectureSuite {
  return memoriser(`suite|${nomSuite(s)}|${s.saisie}|${s.u0}|${page.angle}`, () => lireSuite(s.saisie, s.u0, page.angle, nomSuite(s)))
}
/** Termes à montrer : u₀ … u_n révélés, puis 5 fantômes (gris clair). */
export function termesSuite(s: Suite, l: Extract<LectureSuite, { ok: true }>): number[] {
  return memoriser(`termes|${nomSuite(s)}|${s.saisie}|${s.u0}|${s.n}`, () => termes(l, Math.max(10, s.n + 5)))
}
export const toileImpossible = (l: Extract<LectureSuite, { ok: true }>) => !l.recurrence || l.dependN
export function limiteDe(s: Suite, l: Extract<LectureSuite, { ok: true }>) {
  return memoriser(`lim|${nomSuite(s)}|${s.saisie}|${s.u0}`, () => limiteSuite(l))
}

/** Suite montrée et lisible, avec ce qu'il faut pour la dessiner. */
export interface SuiteLue {
  s: Suite
  l: Extract<LectureSuite, { ok: true }>
  t: number[]
  /** Limite montrée (case « Limite » cochée et limite finie). */
  lim: { valeur: number; latex: string } | null
}
export interface EtatSuites {
  /** Au moins deux suites sur la page (même cachées) : une suite seule garde l'affichage d'avant (`vue`). */
  plusieurs: boolean
  /** Suites montrées (œil ouvert) et lisibles, dans l'ordre de la page. */
  lues: SuiteLue[]
  /** Plusieurs suites : celle dont la toile est tracée (une seule à la fois) ; null = toutes en points. */
  toile: SuiteLue | null
}

/** Ce que la page montre de ses suites (canvas, étiquettes, panneau, cadrage). */
export function etatSuites(elements: ElementAnnotation[], page: PageBlanche): EtatSuites {
  const toutes = elements.filter(estGenre('suite'))
  const plusieurs = toutes.length >= 2
  const lues: SuiteLue[] = []
  for (const s of toutes) {
    if (plusieurs && s.cachee) continue
    const l = lectureSuite(s, page)
    if (!l.ok) continue
    lues.push({ s, l, t: termesSuite(s, l), lim: s.limite ? limiteDe(s, l) : null })
  }
  const toile = plusieurs ? (lues.find((x) => x.s.toile && !toileImpossible(x.l)) ?? null) : null
  return { plusieurs, lues, toile }
}

/** Point d'une suite à sa forme (rond, carré, triangle, losange), centré sur `p`, d'aire voisine pour un même `rayon`. */
export function formePoint(x: Ctx, forme: FormeSuite, p: Pt, rayon: number, fond: string, bord: string, epaisseur: number) {
  if (forme === 'rond') return rond(x, p, rayon, fond, bord, epaisseur)
  const [cx, cy] = p
  x.beginPath()
  if (forme === 'carre') {
    const d = rayon * 0.9
    x.rect(cx - d, cy - d, 2 * d, 2 * d)
  } else if (forme === 'triangle') {
    const R = rayon * 1.3
    x.moveTo(cx, cy - R)
    x.lineTo(cx + R * 0.866, cy + R * 0.5)
    x.lineTo(cx - R * 0.866, cy + R * 0.5)
    x.closePath()
  } else {
    const R = rayon * 1.25
    x.moveTo(cx, cy - R)
    x.lineTo(cx + R, cy)
    x.lineTo(cx, cy + R)
    x.lineTo(cx - R, cy)
    x.closePath()
  }
  x.fillStyle = fond
  x.fill()
  x.strokeStyle = bord
  x.lineWidth = epaisseur
  x.lineJoin = 'round'
  x.stroke()
}

/**
 * Plusieurs suites (08/12/2026) : la toile de l'une (case « Toile », vue « les deux » : leurs points vont dans le petit repère) ou
 * leurs termes en points sur le repère (n ; uₙ), chaque suite à sa couleur et à sa forme ; deux points d'un même rang qui se
 * toucheraient sont légèrement écartés (`decalagesPoints`) ; limites en pointillé de la couleur de la suite.
 */
function peindreSuites(x: Ctx, es: EtatSuites, page: PageBlanche, r: Repere) {
  if (es.toile) return peindreSuite(x, { ...es.toile.s, vue: 'deux' }, page, r)
  x.save()
  x.lineCap = 'round'
  for (const { s, lim } of es.lues) {
    if (!lim) continue
    x.strokeStyle = s.couleur
    x.lineWidth = 3
    x.setLineDash([12, 9])
    tracer(x, [
      [-10, versPxY(lim.valeur, r)],
      [1290, versPxY(lim.valeur, r)],
    ])
    x.setLineDash([])
  }
  const kMax = Math.max(0, ...es.lues.map((e) => e.t.length))
  for (let k = 0; k < kMax; k++) {
    const ys = es.lues.map((e) => (Number.isFinite(e.t[k]) ? borneY(versPxY(e.t[k], r)) : null))
    const dx = decalagesPoints(ys, 18, 16)
    // Les fantômes d'abord : un terme montré passe toujours devant.
    for (const montre of [false, true])
      es.lues.forEach((e, i) => {
        const y = ys[i]
        if (y === null || (k <= e.s.n) !== montre) return
        const p: Pt = [versPxX(k, r) + dx[i], y]
        if (montre) formePoint(x, formeSuite(e.s), p, 10, e.s.couleur, '#fff', 2)
        else formePoint(x, formeSuite(e.s), p, 8, '#fff', '#9fb0bd', 3)
      })
  }
  x.restore()
}

function peindreSuite(x: Ctx, s: Suite, page: PageBlanche, r: Repere) {
  const l = lectureSuite(s, page)
  if (!l.ok) return
  const t = termesSuite(s, l)
  const lim = s.limite ? limiteDe(s, l) : null
  const avecToile = s.vue !== 'points' && !toileImpossible(l)
  x.save()
  x.lineCap = 'round'
  x.lineJoin = 'round'
  if (!avecToile) {
    if (lim) {
      x.strokeStyle = COULEUR_EQUATION
      x.lineWidth = 3
      x.setLineDash([12, 9])
      tracer(x, [
        [-10, versPxY(lim.valeur, r)],
        [1290, versPxY(lim.valeur, r)],
      ])
      x.setLineDash([])
    }
    t.forEach((v, k) => {
      if (!Number.isFinite(v)) return
      const p = px([k, v], r)
      if (k <= s.n) rond(x, p, 10, s.couleur, '#fff', 2)
      else rond(x, p, 8, '#fff', '#9fb0bd', 3)
    })
    x.restore()
    return
  }
  // Toile : y = f(x), y = x, marches de la toile jusqu'au pas n, pointillés vers l'axe.
  x.strokeStyle = '#5b6b77'
  x.lineWidth = 2.5
  // y = x sur la partie visible seulement (des ordonnées bornées déformeraient la droite).
  const t0 = Math.max(xMin(r), depuisPxY(820, r))
  const t1 = Math.min(xMax(r), depuisPxY(-100, r))
  if (t1 > t0) tracer(x, [px([t0, t0], r), px([t1, t1], r)])
  x.strokeStyle = s.couleur
  x.lineWidth = 5
  const f = (v: number) => l.f(v, 0)
  for (const p of memoriser(`suite-f|${nomSuite(s)}|${s.saisie}|${cleVue(r)}`, () => echantillonner(f, r))) tracer(x, p)
  if (lim) {
    x.strokeStyle = COULEUR_EQUATION
    x.lineWidth = 3
    x.setLineDash([12, 9])
    const L = px([lim.valeur, lim.valeur], r)
    tracer(x, [[versPxX(0, r), L[1]], L, [L[0], versPxY(0, r)]])
    x.setLineDash([])
  }
  const axe = versPxY(0, r)
  x.strokeStyle = COULEUR_TRACE
  x.lineWidth = 2
  x.setLineDash([5, 5])
  for (let k = 1; k <= Math.min(s.n, t.length - 1); k++) if (Number.isFinite(t[k])) tracer(x, [px([t[k], t[k]], r), [versPxX(t[k], r), axe]])
  x.setLineDash([])
  x.lineWidth = 4
  tracer(
    x,
    toile(t, s.n).map((p) => px(p, r)),
  )
  if (lim) rond(x, px([lim.valeur, lim.valeur], r), 10, '#fff', COULEUR_EQUATION, 4)
  x.restore()
}

// ---------- tableau de valeurs ----------

export function peindreValeurs(x: Ctx, t: TableValeurs, courbes: Courbe[], page: PageBlanche, r: Repere) {
  const c = courbes.find((k) => k.id === t.courbe)
  const f = c && fonctionCourbe(c, page)
  const xs = abscissesTable(t.de, t.a, t.pas)
  if (!c || !f || !xs.ok) return
  x.save()
  xs.xs.forEach((xi, i) => {
    const fx = f(xi)
    if (t.choisi === i && Number.isFinite(fx)) {
      const p = px([xi, fx], r)
      x.strokeStyle = COULEUR_CHOISI
      x.lineWidth = 2.5
      x.setLineDash([7, 6])
      tracer(x, [[versPxX(0, r), p[1]], p, [p[0], versPxY(0, r)]])
      x.setLineDash([])
    }
    if (!t.placer) return
    if (t.office) {
      if (Number.isFinite(fx)) rond(x, px([xi, fx], r), 9, c.couleur, '#fff', 2)
      return
    }
    const j = jugerImage(t.images[String(i)], fx)
    if (j.etat === 'juste') rond(x, px([xi, j.valeur], r), 9, c.couleur, '#fff', 2)
    else if (j.etat === 'fausse') {
      const p = px([xi, j.valeur], r)
      rond(x, p, 13, '#fff', COULEUR_FAUX, 3.5)
      x.strokeStyle = COULEUR_FAUX
      x.lineWidth = 3.5
      tracer(x, [
        [p[0] - 6, p[1] - 6],
        [p[0] + 6, p[1] + 6],
      ])
      tracer(x, [
        [p[0] + 6, p[1] - 6],
        [p[0] - 6, p[1] + 6],
      ])
    }
  })
  if (t.choisi != null && xs.xs[t.choisi] !== undefined && Number.isFinite(f(xs.xs[t.choisi]))) rond(x, px([xs.xs[t.choisi], f(xs.xs[t.choisi])], r), 11, COULEUR_CHOISI, '#fff', 2.5)
  x.restore()
}

/** La page a-t-elle des éléments de la planche 3 ? */
export const aDesElementsP3 = (elements: ElementAnnotation[]) => elements.some((e) => e.genre === 'lieu' || e.genre === 'suite' || e.genre === 'valeurs')
