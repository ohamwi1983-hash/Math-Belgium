import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { depuisPxX, versPxX, versPxY } from '../../lib/projection/traceur'
import { calculerTangente, COULEUR_TANGENTE, fonctionCourbe, latexNombre } from '../../lib/projection/traceurEnrichi'
import type { Aire } from '../../lib/projection/traceurEnrichi'
import { repereVue } from '../../lib/projection/vue'
import {
  asymptotesCourbe,
  calculerRectangles,
  calculerSecante,
  COULEUR_DERIVEE,
  COULEUR_DERIVEE2,
  COULEUR_SECANTE,
  derivee2En,
  deriveeEn,
  deriveeLisible,
  hSecante,
  latexCoteAsymptote,
  latexQuotient,
  latexSolution,
  METHODES_RIEMANN,
  rectanglesDe,
  resolutionLisible,
  resoudreElement,
  secanteLisible,
  traceDerivee,
  TRAIT_RECTANGLES,
  xDerivee,
} from '../../lib/projection/analyse'
import type { Derivee, Resolution, Secante } from '../../lib/projection/analyse'
import { axePx } from '../../lib/projection/analysePeinture'

/** Aides de `EtiquettesTraceur` (même style, même calque : à l'écran, sur l'écran de la classe, à l'export). */
export interface PoseEtiquettes {
  boite: (cle: string, x: number, y: number, tex: string, couleur: string, taille?: number) => void
  libre: (cle: string, x: number, y: number, tex: string, couleur: string, taille?: number, classe?: string) => void
  largeur: (tex: string, taille: number) => number
}

const genre = (e: ElementAnnotation) => (e as { genre?: string }).genre
const dansCadre = (px: number, py: number, marge = 20) => px >= -marge && px <= 1280 + marge && py >= -marge && py <= 720 + marge

/**
 * Étiquettes du lot 1 du traceur 2D (11/12/2026) : équations des asymptotes (couleur de la courbe), taux de la sécante et noms
 * A, B, h, puis équation de la tangente à la limite ; point (x ; f′(x)) de la dérivée et noms f′ / f″ au bout des traces ; ensemble
 * des solutions (en haut à droite) et bornes sous l'axe ; somme des rectangles sous l'étiquette de l'aire.
 */
export function etiquettesAnalyse(elements: ElementAnnotation[], page: PageBlanche, maintenant: number, { boite, libre, largeur }: PoseEtiquettes) {
  const r = repereVue(page)
  const courbes = elements.filter((e): e is Courbe => e.genre === 'courbe')
  const fonction = (id: string) => {
    const c = courbes.find((k) => k.id === id)
    return c ? fonctionCourbe(c, page, maintenant) : null
  }
  const nomDe = (id: string) => courbes.find((k) => k.id === id)?.nom ?? 'f'
  // Asymptotes : AV en haut de la droite, AH / AO près du bord où elles sont asymptotes.
  let rangAV = 0
  for (const c of courbes) {
    if (c.asymptotes !== true) continue
    for (const [i, a] of asymptotesCourbe(c, page, maintenant).entries()) {
      const tex = `${a.latex}${latexCoteAsymptote(a).replace('x_0', a.sorte === 'AV' ? latexNombre(a.x).replace('\\approx ', '') : 'x_0')}`
      const l = largeur(tex, 22)
      if (a.sorte === 'AV') {
        const px = versPxX(a.x, r)
        if (px < -10 || px > 1290) continue
        libre(`av${c.id}${i}`, px + 8 + l > 1276 ? px - 8 - l : px + 8, 70 + (rangAV++ % 4) * 34, tex, c.couleur, 22)
      } else {
        const gauche = a.cote === 'gauche'
        const X = gauche ? 30 : 1250 - l
        const xr = depuisPxX(gauche ? X : X + l, r)
        const y = a.p + a.m * xr
        const pyy = Math.max(14, Math.min(670, versPxY(y, r) - 44))
        libre(`ah${c.id}${i}`, X, pyy, tex, c.couleur, 22)
      }
    }
  }
  for (const e of elements) {
    const g = genre(e)
    if (g === 'secante' && secanteLisible(e as unknown as Secante)) {
      const s = e as unknown as Secante
      const f = fonction(s.courbe)
      if (!f) continue
      const h = hSecante(s, maintenant)
      const res = calculerSecante(f, s.a, h)
      if (!res.ok) continue
      const [ax, ay] = [versPxX(s.a, r), versPxY(res.ya, r)]
      const [bx, by] = [versPxX(s.a + h, r), versPxY(res.yb, r)]
      if (!dansCadre(ax, ay, 200)) continue
      const nom = nomDe(s.courbe)
      if (res.limite) {
        const t = calculerTangente(f, s.a)
        boite(`sl${s.id}`, ax + 34, ay - 150, `h = ${latexNombre(h)} :\\ ${latexQuotient(nom, s.a, h)} ${res.latexTaux}`, COULEUR_SECANTE, 22)
        if (t.ok) boite(`st${s.id}`, ax + 34, ay - 92, `${t.latexEquation}\\quad{\\small \\text{pente}\\ ${nom}'(${latexNombre(s.a)}) = ${t.latexPente}}`, COULEUR_TANGENTE, 24)
      } else {
        boite(`sq${s.id}`, Math.min(ax, bx) + 30, Math.min(ay, by) - 120, `${latexQuotient(nom, s.a, h)} ${res.latexTaux}`, COULEUR_SECANTE, 24)
        libre(`sa${s.id}`, ax - 34, ay - 46, 'A', COULEUR_SECANTE, 28, 'traceur-libre traceur-nom-point')
        libre(`sb${s.id}`, bx + 10, by - 46, 'B', COULEUR_SECANTE, 28, 'traceur-libre traceur-nom-point')
        if (Math.abs(bx - ax) >= 30) libre(`sh${s.id}`, (ax + bx) / 2 - 30, ay + (by < ay ? 6 : -36), `h = ${latexNombre(h)}`, COULEUR_SECANTE, 20)
        if (Math.abs(by - ay) > 34) libre(`sd${s.id}`, bx + 10, (ay + by) / 2 - 14, `${res.yb - res.ya >= 0 ? '+' : ''}${latexNombre(res.yb - res.ya)}`, COULEUR_SECANTE, 20)
      }
    } else if (g === 'derivee' && deriveeLisible(e as unknown as Derivee)) {
      const d = e as unknown as Derivee
      const f = fonction(d.courbe)
      if (!f) continue
      const xc = xDerivee(d, maintenant)
      const m = deriveeEn(f, xc)
      const nom = nomDe(d.courbe)
      if (!Number.isFinite(m)) continue
      const [px, ppy] = [versPxX(xc, r), versPxY(m, r)]
      // Valeur au point : à droite du point, à gauche près du bord droit.
      const aCote = (tex: string) => (px + 14 + largeur(tex, 22) > 1272 ? px - 14 - largeur(tex, 22) : px + 14)
      if (dansCadre(px, ppy, 0)) {
        const tex = `${nom}'(${latexNombre(xc)}) ${latexNombre(m).startsWith('\\approx') ? '' : '= '}${latexNombre(m)}`
        libre(`dp${d.id}`, aCote(tex), ppy + (ppy < 80 ? 12 : -42), tex, COULEUR_DERIVEE, 22)
      }
      if (d.seconde) {
        const m2 = derivee2En(f, xc)
        const qy = versPxY(m2, r)
        if (Number.isFinite(m2) && dansCadre(px, qy, 0)) {
          const tex = `${nom}''(${latexNombre(xc)}) ${latexNombre(m2).startsWith('\\approx') ? '' : '= '}${latexNombre(m2)}`
          libre(`dq${d.id}`, aCote(tex), qy + 8, tex, COULEUR_DERIVEE2, 22)
        }
      }
      // Noms des traces : au premier point VISIBLE de chaque trace (on sait d'emblée quelle courbe se dessine).
      const u = Math.min(d.de, d.a)
      for (const [ordre, couleur, tex] of [
        [1, COULEUR_DERIVEE, `${nom}'`],
        ...(d.seconde ? [[2, COULEUR_DERIVEE2, `${nom}''`]] : []),
      ] as [1 | 2, string, string][]) {
        let place: [number, number] | null = null
        for (const l of traceDerivee(f, u, xc, r, ordre)) {
          for (const [lx, ly] of l) {
            const [qx, qy] = [versPxX(lx, r), versPxY(ly, r)]
            if (qx >= 60 && qx <= 1200 && qy >= 60 && qy <= 660) {
              place = [qx, qy]
              break
            }
          }
          if (place) break
        }
        if (place) libre(`dn${d.id}${ordre}`, place[0] + 8, place[1] + (place[1] < 110 ? 10 : -46), tex, couleur, 28, 'traceur-libre traceur-nom-point')
      }
    } else if (g === 'resolution' && resolutionLisible(e as unknown as Resolution)) {
      const rs = e as unknown as Resolution
      const res = resoudreElement(rs, elements, page, maintenant)
      if (!res.ok) continue
      const tex = `${res.latexEnonce} :\\quad ${latexSolution(res)}`
      boite(`rs${rs.id}`, 1262 - largeur(tex, 24), 14, tex, '#00684c', 24)
      // Bornes écrites sous l'axe (en gras, comme la droite graduée).
      const axe = axePx(page)
      const valeurs = [...res.intervalles.flatMap((i) => (i.a === i.b ? [i.a] : [i.a, i.b])), ...res.points].filter((v) => Number.isFinite(v) && !(res.fenetre && (v === res.fenetre[0] || v === res.fenetre[1])))
      const vues: number[] = []
      for (const v of valeurs) {
        const px = versPxX(v, r)
        if (px < 0 || px > 1280 || vues.some((w) => Math.abs(w - px) < 30)) continue
        vues.push(px)
        const t = latexNombre(v)
        libre(`rb${rs.id}${vues.length}`, px - largeur(t, 22) / 2 + 10, axe + 32, t, '#7a3c11', 22)
      }
    } else if (g === 'aire') {
      const a = e as Aire
      const rect = !a.mode ? rectanglesDe(a) : null
      if (!rect) continue
      const f = fonction(a.courbe)
      if (!f) continue
      const res = calculerRectangles(f, a, rect, maintenant)
      if (!res.ok) continue
      // Sous l'étiquette « Aire = … » de l'aire (même place que dans `EtiquettesTraceur`).
      const [u, w] = a.a <= a.b ? [a.a, a.b] : [a.b, a.a]
      let haut = versPxY(0, r)
      for (let i = 0; i <= 20; i++) {
        const y = f(u + ((w - u) * i) / 20)
        if (!Number.isNaN(y)) haut = Math.min(haut, versPxY(y, r))
      }
      const nomM = METHODES_RIEMANN.find(([m]) => m === rect.methode)?.[1] ?? ''
      const tex = `${res.nomSomme}_{${res.n}} ${res.latexSomme}\\ \\ {\\small\\text{(${rect.methode === 'trapezes' ? `${res.n} trapèzes` : `${res.n} rectangle${res.n > 1 ? 's' : ''} ${nomM}`})}}`
      boite(`rr${a.id}`, (versPxX(u, r) + versPxX(w, r)) / 2 + 40, Math.max(70, haut - 110) + 54, tex, TRAIT_RECTANGLES, 22)
    }
  }
}
