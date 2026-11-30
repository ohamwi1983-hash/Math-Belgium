import caveat500 from '@fontsource/caveat/files/caveat-latin-500-normal.woff2?url'
import caveat700 from '@fontsource/caveat/files/caveat-latin-700-normal.woff2?url'
import { FAMILLE_MANUSCRITE } from './posees'

/**
 * Police « manuscrite » du texte tapé (correctif P5 de « projection 2 », 30/11/2026) : Caveat (© The Caveat Project
 * Authors, SIL OFL 1.1 — `@fontsource/caveat`, sous-ensemble latin, 500 et 700). Même méthode qu'OpenDyslexic
 * (`reglagesLecture.ts`) : AUCUN `@font-face` dans les feuilles de style, enregistrée par `FontFace` (JS) SEULEMENT
 * quand un texte manuscrit est posé ou choisi — jamais dans le paquet principal ni le précache (motifs js, css, html).
 */
const FICHIERS = [
  ['500', caveat500],
  ['700', caveat700],
] as const

let chargement: Promise<void> | null = null

/** Enregistre et charge Caveat (une seule fois) ; résolue quand la police est prête (ou indisponible). */
export function chargerPoliceManuscrite(): Promise<void> {
  if (chargement) return chargement
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return Promise.resolve()
  chargement = Promise.all(
    FICHIERS.map(async ([poids, url]) => {
      try {
        const f = new FontFace(FAMILLE_MANUSCRITE, `url(${url}) format("woff2")`, { weight: poids, style: 'normal', display: 'swap' })
        document.fonts.add(f)
        await f.load()
      } catch {
        // police indisponible : la police du site prend le relais (`font-family` de secours)
      }
    }),
  ).then(() => undefined)
  return chargement
}

/** `@font-face` autonomes (data: URI) pour les images de l'export (SVG `<foreignObject>` : pas d'accès aux
 * `FontFace` de la page). Chaîne vide si la police n'a pas pu être lue. Mémoïsé. */
let cssExport: Promise<string> | null = null
export function cssPoliceManuscrite(): Promise<string> {
  cssExport ??= Promise.all(
    FICHIERS.map(async ([poids, url]) => {
      try {
        const blob = await (await fetch(url)).blob()
        const data = await new Promise<string>((ok, ko) => {
          const r = new FileReader()
          r.onload = () => ok(String(r.result))
          r.onerror = () => ko(r.error)
          r.readAsDataURL(blob)
        })
        return `@font-face{font-family:"${FAMILLE_MANUSCRITE}";font-style:normal;font-weight:${poids};src:url(${data}) format("woff2");}`
      } catch {
        return ''
      }
    }),
  ).then((l) => l.join('\n'))
  return cssExport
}
