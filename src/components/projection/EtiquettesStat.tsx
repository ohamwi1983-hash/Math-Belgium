import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { versPxX, versPxY } from '../../lib/projection/traceur'
import { repereVue } from '../../lib/projection/vue'
import {
  calculerLoi,
  calculerNuage,
  COULEUR_ESTIMATION,
  COULEUR_G,
  COULEUR_LOI,
  COULEUR_MAYER,
  COULEUR_MC,
  COULEUR_POINTS,
  COULEUR_REPERES,
  COULEUR_SUPERPOSEE,
  densiteNormale,
  egalLatex,
  equationDroite,
  latexEstimation,
  latexLoi,
  latexPoint,
  loiLisible,
  momentsLoi,
  nombreR,
  nombreStat,
  nuageLisible,
  valeursLoi,
} from '../../lib/projection/statistique'
import type { PoseEtiquettes } from './EtiquettesAnalyse'

const HAUT_BOITE = 56

/**
 * Étiquettes du lot 2 du traceur 2D (11/12/2026, `statistique.ts`), appelées par `EtiquettesTraceur` (même calque à l'écran, au
 * tableau, à l'export, dans « Revoir le cours ») :
 * - nuage : équations des droites, r et son intensité, valeur estimée — empilées à droite, en haut ou en bas selon le côté que le
 *   nuage laisse libre ; G(x̄ ; ȳ), G₁, G₂ près de leur croix ;
 * - lois : X ∼ 𝒩(μ ; σ) ou 𝓑(n ; p) et la probabilité coloriée en haut à droite ; noms des repères μ ± kσ au-dessus de l'axe.
 */
export function etiquettesStat(elements: ElementAnnotation[], page: PageBlanche, maintenant: number, { boite, libre, largeur }: PoseEtiquettes) {
  const r = repereVue(page)
  let rangHaut = 0
  const enHaut = (cle: string, tex: string, couleur: string, taille = 24) => {
    boite(cle, 1262 - largeur(tex, taille), 14 + rangHaut++ * HAUT_BOITE, tex, couleur, taille)
  }
  for (const e of elements) {
    if (loiLisible(e)) {
      const v = valeursLoi(e, maintenant)
      enHaut(`ln${e.id}`, `X \\sim ${latexLoi(v, e)}`, COULEUR_LOI)
      const res = calculerLoi(e, maintenant)
      if (res?.ok) enHaut(`lp${e.id}`, `${res.latexEvenement} ${res.latexP}`, '#9a5413')
      if (v.loi === 'binomiale' && e.normale) {
        const { e: m, s } = momentsLoi(v)
        const nom = `\\mathcal{N}(${nombreStat(m).latex}\\,;${s > 0 ? `${nombreStat(s).exact ? '' : '\\approx '}${nombreStat(s).latex}` : '0'})`
        enHaut(`la${e.id}`, res?.ok && res.approximation ? `${nom} :\\ ${res.latexEvenement} ${res.approximation.latex}` : nom, COULEUR_SUPERPOSEE, 22)
      }
      if (v.loi === 'normale' && e.reperes) {
        const axe = Math.max(30, Math.min(700, versPxY(0, r)))
        const vus: number[] = []
        for (let k = -3; k <= 3; k++) {
          const X = v.mu + k * v.sigma
          const p = versPxX(X, r)
          const tex = k === 0 ? '\\mu' : `\\mu ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}\\sigma`
          const l = largeur(tex, 18)
          if (p < 10 || p > 1270 || vus.some((w) => Math.abs(w - p) < l + 6)) continue
          vus.push(p)
          // μ au-dessus du sommet de la cloche.
          if (k === 0) libre(`lr${e.id}${k}`, p - l / 2, Math.max(4, versPxY(densiteNormale(X, v.mu, v.sigma), r) - 40), tex, COULEUR_REPERES, 18)
          // Sous les nombres de l'axe : au-dessus, la cloche passe tout près de l'axe à μ ± 2σ et μ ± 3σ.
          else libre(`lr${e.id}${k}`, p - l / 2, axe + 42, tex, COULEUR_REPERES, 18)
        }
      }
    } else if (nuageLisible(e)) {
      const res = calculerNuage(e)
      if (!res.points.length) continue
      const lignes: [string, string, string][] = []
      if (res.mc?.ok) lignes.push([`mc`, equationDroite(res.mc.a, res.mc.b).latex, COULEUR_MC])
      if (res.mayer?.ok) lignes.push([`my`, `${equationDroite(res.mayer.a, res.mayer.b).latex}\\ \\ {\\small\\text{(Mayer)}}`, COULEUR_MAYER])
      if (res.r?.ok) lignes.push([`r`, `r ${egalLatex(nombreR(res.r.r))}`, COULEUR_POINTS])
      if (res.estimation) {
        if (res.estimation.mc !== null) lignes.push(['em', latexEstimation(res.estimation.x, res.estimation.mc), COULEUR_ESTIMATION])
        if (res.estimation.mayer !== null) lignes.push(['ey', `${latexEstimation(res.estimation.x, res.estimation.mayer)}\\ \\ {\\small\\text{(Mayer)}}`, COULEUR_ESTIMATION])
      }
      // En bas à droite pour un nuage qui monte (covariance ≥ 0 : le coin haut droit est pris par les points et les droites), en haut
      // à droite pour un nuage qui descend.
      const enBas = (res.stats?.cov ?? 0) >= 0
      lignes.forEach(([k, tex, couleur], i) => {
        // En bas : la dernière au-dessus de 600 px (la barre d'outils du bas de la projection ne la cache pas).
        const y = enBas ? 600 - (lignes.length - 1 - i) * HAUT_BOITE : 14 + (rangHaut + i) * HAUT_BOITE
        boite(`n${k}${e.id}`, 1262 - largeur(tex, 24), y, tex, couleur, 24)
      })
      if (!enBas) rangHaut += lignes.length
      // Points moyens : nom (et coordonnées pour G) près de la croix.
      if (e.pointMoyen && res.stats) {
        const tex = latexPoint('G', [res.stats.xb, res.stats.yb])
        const [p, q] = [versPxX(res.stats.xb, r), versPxY(res.stats.yb, r)]
        if (p > -20 && p < 1300 && q > -20 && q < 740) libre(`ng${e.id}`, p + 16, q + 12, tex, COULEUR_G, 22)
      }
      if (res.mayer?.ok)
        for (const [i, g] of [res.mayer.g1, res.mayer.g2].entries()) {
          const [p, q] = [versPxX(g[0], r), versPxY(g[1], r)]
          if (p > -20 && p < 1300 && q > -20 && q < 740) libre(`ny${e.id}${i}`, p - 46, q - 44, `G_${i + 1}`, COULEUR_MAYER, 24, 'traceur-libre traceur-nom-point')
        }
    }
  }
}
