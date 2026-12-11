import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { echantillonner, placeEtiquette, versPxX, versPxY, xMax, xMin, depuisPxY } from '../../lib/projection/traceur'
import type { Polyligne } from '../../lib/projection/traceur'
import { repereVue } from '../../lib/projection/vue'
import {
  angleCercle,
  calculerReciproque,
  calculerTransformee,
  cercleSinusLisible,
  COULEUR_ANGLE,
  COULEUR_DIAGONALE,
  COULEUR_FLECHE,
  COULEUR_SINUS,
  graduationsRadians,
  latexFleche,
  latexPointNomme,
  latexTransformee,
  latexValeur,
  lectureMemorisee,
  parMorceauxLisible,
  polylignesMorceaux,
  polylignesReciproque,
  raccordsMorceaux,
  reciproqueLisible,
  transformeeLisible,
  valeurTrigo,
} from '../../lib/projection/fonctionsOutils'
import type { PoseEtiquettes } from './EtiquettesAnalyse'
import { aDesAppels, resoudreAppels } from '../../lib/projection/appelsFonctions'

const dansCadre = (px: number, py: number, marge = 0) => px >= -marge && px <= 1280 + marge && py >= -marge && py <= 720 + marge

/**
 * Étiquettes du lot 3 du traceur 2D (11/12/2026, `fonctionsOutils.ts`), appelées par `EtiquettesTraceur` (même calque à l'écran, au
 * tableau, à l'export, dans « Revoir le cours ») : expression de la transformée, P et P′, vecteur / axe de la flèche ; f⁻¹, M et M′,
 * « y = x » ; nom de la fonction par morceaux et continuité aux raccords ; graduations en radians, « x = π/2 : sin x = 1 ».
 */
export function etiquettesFonctions(elements: ElementAnnotation[], page: PageBlanche, maintenant: number, { boite, libre, largeur }: PoseEtiquettes) {
  const r = repereVue(page)
  const prises: [number, number][] = []
  const nomPres = (cle: string, pl: Polyligne[], tex: string, couleur: string) => {
    const p = placeEtiquette(pl, prises)
    if (!p) return
    prises.push(p)
    libre(cle, Math.min(p[0] + 10, 1230), p[1] < 60 ? p[1] + 8 : p[1] - 46, tex, couleur, 30, 'traceur-libre traceur-nom-point')
  }
  // Boîtes empilées en haut à droite (expressions, verdicts), sous la boîte d'une résolution graphique éventuelle.
  let rangHaut = elements.some((e) => e.genre === 'resolution') ? 1 : 0
  const enHaut = (cle: string, tex: string, couleur: string, taille = 24) => {
    const [x, y] = [1262 - largeur(tex, taille), 14 + rangHaut * 58]
    boite(cle, x, y, tex, couleur, taille)
    // Les noms des courbes ne se posent pas sur la boîte.
    for (let k = x; k <= 1262; k += 40) prises.push([k, y + 24])
    rangHaut++
  }
  // Fonction qui en appelle d'autres et ne se calcule plus (fonction citée retirée, boucle) : dit au tableau (ajouts au lot 3).
  for (const c of elements) {
    if (c.genre !== 'courbe' || !aDesAppels(c)) continue
    const res = resoudreAppels(c, page.angle, maintenant)
    if (!res.ok) enHaut(`ap${c.id}`, `\\text{${res.erreur.replace(/[{}\\$&#^_%~]/g, '')}}`, '#b23a3a', 20)
  }
  for (const e of elements) {
    if (transformeeLisible(e)) {
      const res = calculerTransformee(e, elements, page, maintenant)
      if (!res.ok) continue
      const l = latexTransformee(e, res.originale, page.angle, maintenant)
      enHaut(`tf${e.id}`, l.explicite ? `${l.notation} = ${l.explicite}` : l.notation, e.couleur)
      nomPres(`tn${e.id}`, echantillonner(res.g, r), e.nom, e.couleur)
      const [px, py] = [versPxX(res.P[0], r), versPxY(res.P[1], r)]
      const [qx, qy] = [versPxX(res.Q[0], r), versPxY(res.Q[1], r)]
      const tp = latexPointNomme('P', res.P)
      const tq = latexPointNomme("P'", res.Q)
      const memePoint = Math.hypot(qx - px, qy - py) < 3
      // P sous son point, P′ au-dessus du sien (centrés) ; l'écriture de la flèche à côté de son milieu, du côté droit de la flèche.
      if (dansCadre(px, py, 10)) libre(`tp${e.id}`, px - largeur(tp, 20) / 2, py > 650 ? py - 46 : py + 16, tp, '#4b5866', 20)
      if (!memePoint && dansCadre(qx, qy, 10)) libre(`tq${e.id}`, qx - largeur(tq, 20) / 2, qy < 70 ? qy + 16 : qy - 46, tq, e.couleur, 20)
      if (!memePoint && dansCadre((px + qx) / 2, (py + qy) / 2, 0)) {
        const tf = latexFleche(e, res.valeurs)
        const d = Math.hypot(qx - px, qy - py)
        const [nx, ny] = [-(qy - py) / d, (qx - px) / d]
        const [mx, my] = [(px + qx) / 2 + nx * 22, (py + qy) / 2 + ny * 22]
        const w = largeur(tf, 20)
        libre(`tv${e.id}`, nx >= -0.2 ? mx : mx - w, my - 14 + ny * 10, tf, COULEUR_FLECHE, 20)
      }
    } else if (reciproqueLisible(e)) {
      const res = calculerReciproque(e, elements, page, maintenant)
      if (!res.ok) continue
      nomPres(`rn${e.id}`, polylignesReciproque(res.f, res.bij.morceaux, r), `${res.originale.nom}^{-1}`, e.couleur)
      const [mx, my] = [versPxX(res.M[0], r), versPxY(res.M[1], r)]
      const [nx, ny] = [versPxX(res.Mp[0], r), versPxY(res.Mp[1], r)]
      const tm = latexPointNomme('M', res.M)
      const tn = latexPointNomme("M'", res.Mp)
      // M est du côté de la diagonale où se trouve la courbe : étiquettes écartées de la diagonale.
      const auDessus = res.M[1] > res.M[0]
      if (dansCadre(mx, my, 10)) libre(`rm${e.id}`, auDessus ? mx - 16 - largeur(tm, 20) : mx + 16, my + (auDessus ? -40 : 10), tm, res.originale.couleur, 20)
      if (dansCadre(nx, ny, 10)) libre(`rp${e.id}`, auDessus ? nx + 16 : nx - 16 - largeur(tn, 20), ny + (auDessus ? 10 : -40), tn, e.couleur, 20)
      // « y = x » au bout haut de la diagonale.
      const b = Math.min(xMax(r), depuisPxY(0, r))
      const a = Math.max(xMin(r), depuisPxY(720, r))
      if (b > a) {
        const t = a + (b - a) * 0.9
        libre(`rd${e.id}`, versPxX(t, r) + 12, versPxY(t, r) + 4, 'y = x', COULEUR_DIAGONALE, 22)
      }
    } else if (parMorceauxLisible(e)) {
      const l = lectureMemorisee(e, page.angle)
      if (!l.ok) continue
      nomPres(`mn${e.id}`, polylignesMorceaux(e, page), e.nom, e.couleur)
      if (!e.continuite) continue
      // Verdict en haut à droite (avec les autres boîtes), les limites juste dessous.
      for (const [i, rc] of raccordsMorceaux(l.morceaux, e.nom).entries()) {
        const px = versPxX(rc.x, r)
        if (px < -10 || px > 1290) continue
        const couleur = rc.continue ? '#00684c' : '#b23a3a'
        enHaut(`mv${e.id}${i}`, rc.latex, couleur, 22)
        libre(`mr${e.id}${i}`, Math.max(8, 1262 - largeur(rc.latexRaison, 20)), 14 + rangHaut * 58 - 6, rc.latexRaison, couleur, 20)
        rangHaut++
      }
    } else if (cercleSinusLisible(e)) {
      const t = angleCercle(e, maintenant)
      const y0 = versPxY(0, r)
      for (const g of graduationsRadians(e.fin)) {
        const gx = versPxX(g.x, r)
        if (gx < 10 || gx > 1270) continue
        // Au-dessus de l'axe quand la courbe est en dessous (sin entre π et 2π), sinon en dessous.
        const dessous = valeurTrigo(e.fonction, g.x) > 0.3 || (e.fonction === 'sin' && g.x <= Math.PI + 1e-9)
        libre(`cg${e.id}${g.x}`, gx - largeur(g.latex, 22) / 2 + 10, dessous ? y0 + 14 : y0 - 50, g.latex, COULEUR_ANGLE, 22)
      }
      const v = valeurTrigo(e.fonction, t)
      const egal = (tex: string) => (tex.startsWith('\\approx') ? ` ${tex}` : ` = ${tex}`)
      const tex = `x${egal(latexValeur(t, 1e-6))}\\ \\text{rad} :\\quad \\${e.fonction} x${egal(latexValeur(v, 1e-6))}`
      enHaut(`cv${e.id}`, tex, COULEUR_SINUS)
      // Nom de la courbe près du point qui la dessine.
      const [qx, qy] = [versPxX(t, r), versPxY(v, r)]
      const nomC = `y = \\${e.fonction}\\,x`
      if (t > 0.2 && dansCadre(qx, qy, 0)) libre(`cy${e.id}`, Math.min(qx + 16, 1262 - largeur(nomC, 24)), v > 0 ? qy - 50 : qy + 14, nomC, COULEUR_SINUS, 24)
      const [cx, cy] = [versPxX(e.centre, r), y0]
      const ry = Math.abs(versPxY(1, r) - cy)
      libre(`cc${e.id}`, cx - largeur('\\text{cercle trigonométrique}', 18) / 2 + 10, cy + ry + 18, '\\text{cercle trigonométrique}', '#33434f', 18)
    }
  }
}
