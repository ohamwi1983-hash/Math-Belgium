/**
 * Aperçu fidèle du document imprimé (panneau « Imprimer le chapitre ») et mesures, dans des cadres (`iframe`) de même
 * origine :
 * - CSS = TOUTES les règles du site, réécrites pour l'écran comme le navigateur les lit à l'impression : blocs
 *   `@media print` appliqués, `@media screen` ignorés, conditions de largeur évaluées pour une page A4 (794 px : mesuré
 *   sous Chromium, les requêtes de largeur d'une impression A4 voient la largeur de la FEUILLE, marges comprises),
 *   thème sombre ignoré ; sauts de page → sauts de colonne ;
 * - pagination par la fragmentation du navigateur lui-même : le document coule dans des colonnes de la taille de la
 *   zone imprimable A4 (marges `@page` d'`index.css` : 12 / 14 / 14 / 16 mm), qui se rangent en grille de trois
 *   (`column-wrap`, sinon une rangée). Mêmes règles d'insécabilité (`break-inside: avoid`, titres solidaires,
 *   veuves / orphelines) qu'à l'impression : le nombre obtenu est très proche de celui de la vraie impression, mais
 *   pas garanti (le panneau écrit « ≈ » ; écart mesuré sur de vrais PDF, voir `export-pipeline.md`).
 */

const MM = 96 / 25.4
/** Zone imprimable A4 de l'impression du chapitre (`@page` d'`index.css` : 12 mm haut, 14 mm droite, 14 mm bas, 16 mm gauche). */
export const LARGEUR_UTILE = (210 - 30) * MM
export const HAUTEUR_UTILE = (297 - 26) * MM
const MARGE_HAUT = 12 * MM
const MARGE_GAUCHE = 16 * MM
const FEUILLE_L = 210 * MM
const FEUILLE_H = 297 * MM
const ECART = 7 * MM
/** Largeur et hauteur vues par les requêtes `@media` d'une impression A4. */
const MEDIA_L = 794
const MEDIA_H = 1123
export const PAR_RANGEE = 3

function enPixels(v: string): number | null {
  const m = /^(-?[\d.]+)(px|em|rem)?$/.exec(v.trim())
  if (!m) return null
  const n = parseFloat(m[1])
  return m[2] === 'em' || m[2] === 'rem' ? n * 16 : n
}

function comparer(a: number, op: string, b: number): boolean {
  switch (op) {
    case '<': return a < b
    case '<=': return a <= b
    case '>': return a > b
    case '>=': return a >= b
    default: return Math.abs(a - b) < 0.5
  }
}

/** Une condition entre parenthèses, évaluée pour une impression A4 (claire, en portrait). */
function evaluerTrait(t: string): boolean {
  const trait = t.trim().toLowerCase()
  const deux = /^([a-z-]+)\s*:\s*(.+)$/.exec(trait)
  if (deux) {
    const [, nom, val] = deux
    const px = enPixels(val)
    if (nom === 'min-width' && px !== null) return MEDIA_L >= px
    if (nom === 'max-width' && px !== null) return MEDIA_L <= px
    if (nom === 'width' && px !== null) return Math.abs(MEDIA_L - px) < 0.5
    if (nom === 'min-height' && px !== null) return MEDIA_H >= px
    if (nom === 'max-height' && px !== null) return MEDIA_H <= px
    if (nom === 'orientation') return val.trim() === 'portrait'
    if (nom === 'prefers-color-scheme') return val.trim() === 'light'
    if (nom === 'forced-colors') return val.trim() === 'none'
  }
  // Syntaxe d'intervalle : (width >= 760px), (400px <= width < 900px).
  const plage = /^(?:([\d.]+(?:px|em|rem)?)\s*(<=|>=|<|>|=)\s*)?(width|height)(?:\s*(<=|>=|<|>|=)\s*([\d.]+(?:px|em|rem)?))?$/.exec(trait)
  if (plage && (plage[1] || plage[5])) {
    const valeur = plage[3] === 'width' ? MEDIA_L : MEDIA_H
    let ok = true
    if (plage[1]) {
      const a = enPixels(plage[1])
      if (a !== null) ok = ok && comparer(a, plage[2], valeur)
    }
    if (plage[5]) {
      const b = enPixels(plage[5])
      if (b !== null) ok = ok && comparer(valeur, plage[4], b)
    }
    return ok
  }
  // Survol, pointeur, animations… : comme l'appareil (l'impression les lit aussi sur l'appareil).
  try {
    return window.matchMedia(`(${t})`).matches
  } catch {
    return false
  }
}

function evaluerRequete(requete: string): boolean {
  let q = requete.trim().toLowerCase()
  let non = false
  if (q.startsWith('not ')) {
    non = true
    q = q.slice(4)
  }
  if (q.startsWith('only ')) q = q.slice(5)
  let ok = true
  for (const partie of q.split(/\s+and\s+/)) {
    const p = partie.trim()
    if (p === '' || p === 'print' || p === 'all') continue
    if (/^[a-z]+$/.test(p)) {
      ok = false // screen, speech…
      continue
    }
    const m = /^\((.*)\)$/.exec(p)
    ok = ok && (m ? evaluerTrait(m[1]) : false)
  }
  return non ? !ok : ok
}

/** `@media …` vrai pour une impression A4 ? (liste séparée par des virgules : une seule vraie suffit). */
export function mediaImpression(texte: string): boolean {
  const morceaux: string[] = []
  let prof = 0
  let cur = ''
  for (const ch of texte) {
    if (ch === '(') prof++
    if (ch === ')') prof--
    if (ch === ',' && prof === 0) {
      morceaux.push(cur)
      cur = ''
    } else cur += ch
  }
  morceaux.push(cur)
  return morceaux.some(evaluerRequete)
}

function reecrire(regles: CSSRuleList, sortie: string[]) {
  for (const regle of Array.from(regles)) {
    if (regle instanceof CSSMediaRule) {
      if (mediaImpression(regle.media.mediaText)) reecrire(regle.cssRules, sortie)
    } else if (regle instanceof CSSSupportsRule) {
      const dedans: string[] = []
      reecrire(regle.cssRules, dedans)
      sortie.push(`@supports ${regle.conditionText} {${dedans.join('\n')}}`)
    } else if (typeof CSSLayerBlockRule !== 'undefined' && regle instanceof CSSLayerBlockRule) {
      const dedans: string[] = []
      reecrire(regle.cssRules, dedans)
      sortie.push(`@layer ${regle.name} {${dedans.join('\n')}}`)
    } else if (regle instanceof CSSPageRule || regle instanceof CSSImportRule) {
      continue
    } else sortie.push(regle.cssText)
  }
}

let cache: { cle: string; css: string } | null = null

/** CSS du site tel que l'impression le lit, pour l'écran (mis en cache tant que les feuilles ne changent pas). */
export function cssImpressionPourEcran(): string {
  const feuilles = Array.from(document.styleSheets)
  let total = 0
  for (const f of feuilles) {
    try {
      total += f.cssRules.length
    } catch {
      // feuille d'une autre origine : sans objet
    }
  }
  const cle = `${feuilles.length}:${total}`
  if (cache?.cle === cle) return cache.css
  const sortie: string[] = []
  for (const f of feuilles) {
    let regles: CSSRuleList
    try {
      regles = f.cssRules
    } catch {
      continue
    }
    if (f.media && f.media.length > 0 && !mediaImpression(f.media.mediaText)) continue
    reecrire(regles, sortie)
  }
  const css = sortie
    .join('\n')
    .replace(/page-break-before:\s*always/g, 'break-before: column')
    .replace(/page-break-after:\s*always/g, 'break-after: column')
    .replace(/break-before:\s*page/g, 'break-before: column')
    .replace(/break-after:\s*page/g, 'break-after: column')
  cache = { cle, css }
  return css
}

export const colonnesEnGrille = () => typeof CSS !== 'undefined' && CSS.supports('column-wrap', 'wrap') && CSS.supports('column-height', '10px')

/** Styles propres aux cadres (après ceux du site). */
function cssCadre(grille: boolean): string {
  const cw = LARGEUR_UTILE
  const ch = HAUTEUR_UTILE
  const ecartCol = FEUILLE_L - cw + ECART
  const ecartRangee = FEUILLE_H - ch + ECART
  return `
html, html body { background: transparent !important; margin: 0 !important; padding: 0 !important; min-height: 0 !important; }
html { scrollbar-width: none; }
#root { min-height: 0 !important; }
.imp-cadre-mesure { width: ${cw}px; }
.imp-feuilles { position: relative; padding: ${MARGE_HAUT}px 0 0 ${MARGE_GAUCHE}px; box-sizing: content-box; }
.imp-fonds { position: absolute; inset: 0; z-index: 0; }
.imp-fond { position: absolute; width: ${FEUILLE_L}px; height: ${FEUILLE_H}px; background: #fff; box-shadow: 0 0 0 1px rgba(24,36,48,.18), 0 6px 18px rgba(24,36,48,.16); }
.imp-fond-num { position: absolute; bottom: 5mm; left: 0; right: 0; text-align: center; font: 600 22px/1 "Work Sans", system-ui, sans-serif; color: #8a97a1; }
.imp-flux { position: relative; z-index: 1; column-width: ${cw}px; column-gap: ${ecartCol}px; column-fill: auto; ${
    grille ? `column-height: ${ch}px; column-wrap: wrap; row-gap: ${ecartRangee}px; width: ${PAR_RANGEE * cw + (PAR_RANGEE - 1) * ecartCol}px;` : `height: ${ch}px; width: ${cw}px;`
  } }
.imp-fin { height: 0; margin: 0; padding: 0; break-before: avoid; }
`
}

/** Prépare un cadre (une fois) : feuille de style du site + la sienne. */
export function preparerCadre(cadre: HTMLIFrameElement, grille: boolean): Promise<Document> {
  return new Promise((resolve) => {
    const pret = () => {
      const doc = cadre.contentDocument
      if (!doc) return
      resolve(doc)
    }
    cadre.addEventListener('load', pret, { once: true })
    cadre.srcdoc = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><base href="${location.origin}/"><style id="imp-site"></style><style id="imp-cadre">${cssCadre(grille)}</style></head><body></body></html>`
  })
}

/** Polices du document imprimé (Andika, Atkinson, toutes les KaTeX) chargées DANS le cadre avant toute mesure. */
async function chargerPolices(doc: Document) {
  try {
    await doc.fonts.ready
    const katex: Promise<unknown>[] = []
    doc.fonts.forEach((f) => {
      if (f.family.replace(/["']/g, '').startsWith('KaTeX') && f.status === 'unloaded') katex.push(f.load().catch(() => undefined))
    })
    await Promise.all([
      ...['400 16px "Andika"', '700 16px "Andika"', 'italic 400 16px "Andika"', '400 16px "Atkinson Hyperlegible"', '700 16px "Atkinson Hyperlegible"'].map((p) => doc.fonts.load(p, 'Aa1').catch(() => undefined)),
      ...katex,
    ])
    await doc.fonts.ready
  } catch {
    // Police indisponible : la mesure se fait avec la police de secours.
  }
}

const image = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

function poserCss(doc: Document) {
  const site = doc.getElementById('imp-site')
  const css = cssImpressionPourEcran()
  if (site && site.textContent?.length !== css.length) site.textContent = css
}

/** Met un document dans le cadre de mesure (une colonne de la largeur utile, sans pagination). */
export async function remplirMesure(doc: Document, racine: Element, classesCorps: string[]): Promise<Element> {
  poserCss(doc)
  doc.body.className = classesCorps.join(' ')
  const boite = doc.createElement('div')
  boite.className = 'imp-cadre-mesure'
  boite.appendChild(doc.importNode(racine, true))
  doc.body.replaceChildren(boite)
  await chargerPolices(doc)
  await image()
  return boite
}

export interface Pagination {
  pages: number
  /** Taille du cadre d'aperçu (px CSS), pour la mise à l'échelle des miniatures. */
  largeur: number
  hauteur: number
}

/**
 * À l'impression, Chromium découpe entre deux pages une boîte `overflow: hidden / auto` (un exemple résolu long, un
 * tableau qui défile) ; dans des colonnes, la même boîte est « monolithique » et part entière dans la colonne suivante
 * (mesuré : 139 pages annoncées au lieu de 127). Ces boîtes passent donc en `overflow: clip` (qui ne crée pas de
 * conteneur de défilement), avec `display: flow-root` pour garder le contexte de formatage (marges inchangées).
 */
function rendreFragmentables(racine: Element) {
  const vue = racine.ownerDocument.defaultView
  if (!vue) return
  for (const el of Array.from(racine.querySelectorAll<HTMLElement>('*:not(.katex *):not(svg *):not(.katex):not(svg)'))) {
    const cs = vue.getComputedStyle(el)
    if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue
    if (cs.overflowX === 'clip' && cs.overflowY === 'clip') continue
    if (cs.display === 'block' || cs.display === 'list-item') {
      el.style.setProperty('overflow', 'clip', 'important')
      el.style.setProperty('display', cs.display === 'block' ? 'flow-root' : 'list-item', 'important')
    } else if (cs.display === 'flex' || cs.display === 'grid' || cs.display === 'table') el.style.setProperty('overflow', 'clip', 'important')
  }
}

/** Met le document dans le cadre d'aperçu, le pagine et dessine les feuilles. */
export async function remplirApercu(doc: Document, racine: Element, classesCorps: string[], grille: boolean): Promise<Pagination> {
  poserCss(doc)
  doc.body.className = classesCorps.join(' ')
  const feuilles = doc.createElement('div')
  feuilles.className = 'imp-feuilles'
  const fonds = doc.createElement('div')
  fonds.className = 'imp-fonds'
  const flux = doc.createElement('div')
  flux.className = 'imp-flux'
  flux.appendChild(doc.importNode(racine, true))
  const fin = doc.createElement('div')
  fin.className = 'imp-fin'
  flux.appendChild(fin)
  feuilles.append(fonds, flux)
  doc.body.replaceChildren(feuilles)
  await chargerPolices(doc)
  rendreFragmentables(flux)
  await image()
  const f = flux.getBoundingClientRect()
  const m = fin.getBoundingClientRect()
  const pasCol = FEUILLE_L + ECART
  const pasRangee = FEUILLE_H + ECART
  const col = Math.max(0, Math.round((m.left - f.left) / pasCol))
  // Rangée : la fin est dans la rangée r si son haut est entre r·pasRangee et r·pasRangee + hauteur utile.
  const r = grille ? Math.max(0, Math.floor((m.top - f.top + 1) / pasRangee)) : 0
  const pages = Math.max(1, r * PAR_RANGEE + col + 1)
  const rangees = grille ? Math.ceil(pages / PAR_RANGEE) : 1
  const parRangee = grille ? PAR_RANGEE : pages
  for (let i = 0; i < pages; i++) {
    const c = i % parRangee
    const rr = Math.floor(i / parRangee)
    const fond = doc.createElement('div')
    fond.className = 'imp-fond'
    fond.style.left = `${c * (FEUILLE_L + ECART)}px`
    fond.style.top = `${rr * (FEUILLE_H + ECART)}px`
    const num = doc.createElement('span')
    num.className = 'imp-fond-num'
    num.textContent = `${i + 1} / ${pages}`
    fond.appendChild(num)
    fonds.appendChild(fond)
  }
  const largeur = parRangee * FEUILLE_L + (parRangee - 1) * ECART
  const hauteur = rangees * FEUILLE_H + (rangees - 1) * ECART
  feuilles.style.width = `${largeur - MARGE_GAUCHE}px`
  feuilles.style.height = `${hauteur - MARGE_HAUT}px`
  feuilles.style.overflow = 'hidden'
  return { pages, largeur, hauteur }
}

/** Haut d'une feuille dans le cadre d'aperçu (pour amener la miniature d'une page à l'écran). */
export const hautFeuille = (i: number) => Math.floor(i / PAR_RANGEE) * (FEUILLE_H + ECART)
