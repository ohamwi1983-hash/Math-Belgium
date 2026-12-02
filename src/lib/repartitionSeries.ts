import type { LigneSelection } from './evaluationPayload'

/**
 * « Différent pour chaque série » (décision du professeur, 02/12/2026 — mesure anti-triche) : sur une
 * ligne de sélection, une case (`LigneSelection.differentParSerie`, visible à partir de 2 séries)
 * RÉPARTIT entre les séries ce que la ligne propose, au lieu de tout donner à chaque série :
 * - exercice : les variantes cochées (clés de `parVariante`, copies « id~n » comprises, variantes
 *   exclues par la calculatrice retirées) — série A la 1re, B la 2e, C la 3e… ; moins de variantes
 *   que de séries : on recommence au début (la série C reprend la variante de A) ; plus de variantes
 *   que de séries : plusieurs par série (`parSerie` = ⌈variantes / séries⌉) ;
 * - « Formule » / « Formule + démonstration » avec un choix : les questions cochées, `nombre` par
 *   série (le compteur de la ligne devient « par série ») ;
 * - tirage au hasard (formule, démonstration, compréhension sans choix) : aucune question commune
 *   entre séries quand la banque le permet (`evaluationPayload.ts::construireItemsPayload`).
 * Même nombre de questions et mêmes points dans chaque série : la série A (1re place de chaque
 * série) fixe le nombre d'exercices et les points de chaque place ; les autres séries les reprennent.
 * Module pur (testé seul, esbuild + node).
 */

/** La case vaut-elle pour cette ligne avec ce nombre de séries ? (vrai/faux : déjà différent par série). */
export function differentParSerieActif(ligne: LigneSelection, nombreSeries: number): boolean {
  return !!ligne.differentParSerie && nombreSeries >= 2 && ligne.type !== 'vraiFaux'
}

/**
 * Répartit `total` éléments (indices 0…total−1) en `nombreSeries` séries de `parSerie` éléments :
 * à chaque place, chaque série prend, dans l'ordre et en tournant, l'élément le MOINS utilisé qu'elle
 * n'a pas encore. Résultats : assez d'éléments (total ≥ séries × parSerie) → aucun élément commun
 * (série A : 1er, B : 2e…, puis place suivante) ; sinon usages équilibrés, jamais deux fois le même
 * élément dans une série (tant que parSerie ≤ total), jamais deux séries identiques quand c'est
 * possible (4 éléments, 3 séries × 2 : A {0, 3}, B {1, 0}, C {2, 1}).
 */
export function repartirEntreSeries(total: number, parSerie: number, nombreSeries: number): number[][] {
  const series: number[][] = Array.from({ length: Math.max(0, nombreSeries) }, () => [])
  if (total <= 0 || parSerie <= 0) return series
  const usages = new Array<number>(total).fill(0)
  let pointeur = 0
  for (let j = 0; j < parSerie; j++) {
    for (const serie of series) {
      const dans = new Set(serie)
      const libres = usages.map((u, i) => ({ u, i })).filter(({ i }) => !dans.has(i))
      let choisi = pointeur % total
      if (libres.length > 0) {
        const min = Math.min(...libres.map((x) => x.u))
        for (let k = 0; k < total; k++) {
          const i = (pointeur + k) % total
          if (!dans.has(i) && usages[i] === min) {
            choisi = i
            break
          }
        }
      }
      serie.push(choisi)
      usages[choisi]++
      pointeur = (choisi + 1) % total
    }
  }
  return series
}

export interface RepartitionSeries {
  /** Éléments répartis, dans l'ordre de la ligne (clés de variante ou ids de questions). */
  elements: string[]
  /** Nombre de places par série. */
  parSerie: number
  /** Éléments de chaque série, place par place (série A d'abord). */
  series: string[][]
}

/** Exercice : variantes cochées réparties entre les séries ; `null` si la case ne s'applique pas
 * (décochée, une seule série, moins de deux variantes actives — rien à répartir). */
export function repartitionExercice(ligne: LigneSelection, nombreSeries: number, exclue: (cle: string) => boolean = () => false): RepartitionSeries | null {
  if (ligne.type !== 'exercice' || !differentParSerieActif(ligne, nombreSeries)) return null
  const elements = Object.entries(ligne.parVariante ?? {})
    .filter(([cle, n]) => n > 0 && !exclue(cle))
    .map(([cle]) => cle)
  if (elements.length < 2) return null
  const parSerie = Math.ceil(elements.length / nombreSeries)
  return { elements, parSerie, series: repartirEntreSeries(elements.length, parSerie, nombreSeries).map((s) => s.map((i) => elements[i])) }
}

/** « Formule » / « Formule + démonstration » avec un choix : questions cochées réparties, `nombre`
 * par série (borné au nombre de questions cochées) ; `null` si la case ne s'applique pas. */
export function repartitionChoix(ligne: LigneSelection, nombreSeries: number, idValide: (id: string) => boolean = () => true): RepartitionSeries | null {
  if ((ligne.type !== 'formule' && ligne.type !== 'demonstration') || !differentParSerieActif(ligne, nombreSeries)) return null
  const elements = (ligne.choix ?? []).filter(idValide)
  if (elements.length === 0) return null
  const parSerie = Math.max(1, Math.min(ligne.nombre, elements.length))
  return { elements, parSerie, series: repartirEntreSeries(elements.length, parSerie, nombreSeries).map((s) => s.map((i) => elements[i])) }
}

/**
 * La ligne VUE PAR UNE SÉRIE : ce que la série `s` imprime pour cette ligne. Sans répartition, la
 * ligne elle-même (une case cochée mais inactive — une seule série — rend au compteur d'un choix sa
 * valeur habituelle, le nombre de questions cochées). Avec répartition : seulement les variantes /
 * questions de la série, avec le nombre et les points de la place correspondante de la SÉRIE A.
 * Sert au panneau (série A : totaux, durée, ordre d'impression) et à `construireItemsPayload`.
 */
export function ligneDeLaSerie(ligne: LigneSelection, nombreSeries: number, s: number, exclue?: (cle: string) => boolean, idValide?: (id: string) => boolean): LigneSelection {
  const rex = repartitionExercice(ligne, nombreSeries, exclue)
  if (rex) {
    const reference = rex.series[0]
    const cles = rex.series[s] ?? reference
    const parVariante = Object.fromEntries(cles.map((c, j) => [c, ligne.parVariante?.[reference[j]] ?? 0]))
    const pointsParVariante = { ...ligne.pointsParVariante, ...Object.fromEntries(cles.map((c, j) => [c, ligne.pointsParVariante?.[reference[j]] ?? ligne.points])) }
    return { ...ligne, parVariante, pointsParVariante, nombre: Object.values(parVariante).reduce((t, n) => t + n, 0) }
  }
  const rch = repartitionChoix(ligne, nombreSeries, idValide)
  if (rch) {
    const reference = rch.series[0]
    const ids = rch.series[s] ?? reference
    const pointsParChoix = { ...ligne.pointsParChoix, ...Object.fromEntries(ids.map((id, j) => [id, ligne.pointsParChoix?.[reference[j]] ?? ligne.points])) }
    return { ...ligne, choix: ids, nombre: ids.length, pointsParChoix }
  }
  if (ligne.differentParSerie && !differentParSerieActif(ligne, nombreSeries) && (ligne.type === 'formule' || ligne.type === 'demonstration') && ligne.choix?.length) {
    return { ...ligne, nombre: ligne.choix.length }
  }
  return ligne
}

/** Reprises d'une répartition (pour le message du panneau) : pour chaque série (lettre), les
 * éléments déjà donnés à une série précédente, avec la lettre de la PREMIÈRE série qui les a eus. */
export function reprisesRepartition(r: RepartitionSeries): { serie: number; elements: { element: string; depuis: number }[] }[] {
  const premiere = new Map<string, number>()
  const res: { serie: number; elements: { element: string; depuis: number }[] }[] = []
  r.series.forEach((elements, s) => {
    const repris = elements.filter((e) => premiere.has(e)).map((e) => ({ element: e, depuis: premiere.get(e)! }))
    if (repris.length > 0) res.push({ serie: s, elements: repris })
    for (const e of elements) if (!premiere.has(e)) premiere.set(e, s)
  })
  return res
}

export const LETTRE_SERIE = (s: number): string => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[s] ?? String(s + 1)
