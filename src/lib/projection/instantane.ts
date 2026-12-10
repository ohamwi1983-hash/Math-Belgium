/**
 * « Copier » une zone du GÉNÉRATEUR projeté (retours du professeur du 02/12/2026, point 1).
 *
 * Un morceau de diapo est redessiné depuis sa diapo (source vivante, `morceaux.ts`). Un générateur, lui, change
 * d'énoncé à chaque exercice et vit dans une `iframe` : la seule source fidèle est ce qu'il affiche AU MOMENT de la
 * copie. On en garde donc un INSTANTANÉ figé, en HTML / SVG (jamais une photo : texte et formules KaTeX restent nets à
 * tout agrandissement, comme les autres morceaux) :
 *
 * - les éléments de l'iframe (même origine) qui touchent la zone choisie sont recopiés : chaque « bloc » est posé à sa
 *   place (position absolue), son contenu garde sa mise en page ; les fonds des cadres coupés par la zone sont repris ;
 * - le style de chaque élément est figé EN LIGNE : on le compare, propriété par propriété (liste `PROPRIETES`), avec ce
 *   que donnerait la copie seule dans un conteneur remis à zéro (`.instantane`, styles du navigateur seulement), et on
 *   n'écrit que les différences — petit à garder, et indépendant des feuilles de style du générateur (qui ne sont pas
 *   chargées dans la projection) comme de celles d'une future version du site ;
 * - KaTeX garde ses classes (sa feuille est chargée partout sur le site), sans la partie MathML cachée ;
 * - NETTOYÉ deux fois (à la copie et à chaque affichage, `preparerHtml`) : balises et attributs autorisés seulement,
 *   jamais de `<script>`, d'attribut `on*`, de lien vers l'extérieur ni d'`url()` hors `#id` / image `data:` — une donnée
 *   relue (conservation, presse-papier, autre fenêtre) n'est jamais réinjectée telle quelle.
 *
 * Les fonctions PURES (nettoyage d'un style, lecture tolérante) sont testées dans `scripts/verif-projection/`.
 */

/** Instantané d'une zone du générateur (élément `generateur` d'un `Morceau`). */
export interface InstantaneGenerateur {
  /** HTML nettoyé, styles en ligne SANS `!important` (ajouté à l'affichage), en px CSS du générateur. */
  html: string
  /** Taille de la zone copiée, en px CSS du générateur (le morceau l'agrandit à la taille de son cadre). */
  w: number
  h: number
  /** Fond de la page du générateur (couleur CSS). */
  fond?: string
  /** Identifiant du générateur (« gen7 »). */
  gen: string
  /** Texte lisible de la zone (formules transcrites) : lecteur d'écran, notes du PowerPoint. */
  texte: string
}

/** Au-delà, la zone est jugée trop chargée (conservation et presse-papier du navigateur, diffusion à l'autre écran). */
export const TAILLE_MAX_INSTANTANE = 600_000

/** Lecture tolérante d'un instantané gardé (conservation, presse-papier, message de l'autre fenêtre). */
export function instantaneDepuis(x: unknown): InstantaneGenerateur | null {
  if (!x || typeof x !== 'object') return null
  const i = x as Partial<InstantaneGenerateur>
  const nb = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 20000
  if (typeof i.html !== 'string' || !i.html || i.html.length > TAILLE_MAX_INSTANTANE || !nb(i.w) || !nb(i.h)) return null
  return {
    html: i.html,
    w: i.w as number,
    h: i.h as number,
    ...(typeof i.fond === 'string' && /^(#[0-9a-f]{3,8}|rgba?\([\d.,\s%/]+\)|[a-z]+)$/i.test(i.fond) ? { fond: i.fond } : {}),
    gen: typeof i.gen === 'string' ? i.gen.slice(0, 40) : '',
    texte: typeof i.texte === 'string' ? i.texte.slice(0, 2000) : '',
  }
}

// ---------- nettoyage (PUR) ----------

const URL_PERMISE = /^url\(\s*(["']?)(#[\w-]+|data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+)\1\s*\)$/i

/** Découpe une liste de déclarations CSS sur les « ; » hors parenthèses et guillemets. */
function declarations(style: string): [string, string][] {
  const res: [string, string][] = []
  let prof = 0
  let guillemet = ''
  let debut = 0
  const pousser = (fin: number) => {
    const d = style.slice(debut, fin)
    const i = d.indexOf(':')
    if (i > 0) res.push([d.slice(0, i).trim().toLowerCase(), d.slice(i + 1).trim()])
  }
  for (let i = 0; i < style.length; i++) {
    const c = style[i]
    if (guillemet) {
      if (c === guillemet) guillemet = ''
    } else if (c === '"' || c === "'") guillemet = c
    else if (c === '(') prof++
    else if (c === ')') prof = Math.max(0, prof - 1)
    else if (c === ';' && prof === 0) {
      pousser(i)
      debut = i + 1
    }
  }
  pousser(style.length)
  return res
}

/**
 * Style en ligne nettoyé : propriétés au nom simple, valeurs sans échappement, sans `expression(`, `javascript:`,
 * `@import`, balise ou `!important` ; `url()` permise seulement vers un `#id` de l'instantané ou une image `data:` ;
 * `position: fixed` ramenée à `absolute` (rien ne sort du morceau). Renvoie « prop: valeur; … » (sans `!important`).
 */
export function nettoyerStyle(style: string): string {
  const res: string[] = []
  for (const [p, v0] of declarations(style)) {
    const v = v0.replace(/\s*!\s*important\s*$/i, '').trim()
    if (!/^-?[a-z][a-z-]*$/.test(p) || !v || v.length > 2000) continue
    if (/[\\<>{}]|expression\s*\(|javascript:|vbscript:|@import|behavior|-moz-binding|!/i.test(v)) continue
    const urls = v.match(/url\([^)]*\)/gi) ?? []
    if (urls.some((u) => !URL_PERMISE.test(u))) continue
    if (/url\(/i.test(v.replace(/url\([^)]*\)/gi, ''))) continue
    res.push(`${p}: ${p === 'position' && v === 'fixed' ? 'absolute' : v}`)
  }
  return res.join('; ')
}

/** Style prêt à l'affichage : nettoyé, chaque déclaration en `!important` (elle passe devant la remise à zéro `.instantane`). */
export const styleAffiche = (style: string) =>
  nettoyerStyle(style)
    .split('; ')
    .filter(Boolean)
    .map((d) => `${d} !important`)
    .join('; ')

const BALISES_HTML = new Set('div span p br b strong i em u s sub sup small mark h1 h2 h3 h4 h5 h6 ul ol li dl dt dd table thead tbody tfoot tr td th caption colgroup col section article header footer main aside nav figure figcaption blockquote pre code hr label input button img abbr var kbd samp fieldset legend output wbr time q cite del ins'.split(' '))
const BALISES_SVG = new Set('svg g path line polyline polygon rect circle ellipse text tspan textPath defs marker use clipPath mask linearGradient radialGradient stop pattern symbol foreignObject'.split(' ').map((t) => t.toLowerCase()))
const ATTRIBUTS = new Set(
  (
    'class style colspan rowspan span scope start reversed dir lang width height viewbox preserveaspectratio d x y x1 y1 x2 y2 cx cy r rx ry fx fy points transform ' +
    'fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit opacity ' +
    'font-family font-size font-weight font-style text-anchor dominant-baseline alignment-baseline baseline-shift letter-spacing word-spacing text-decoration ' +
    'marker-start marker-mid marker-end markerwidth markerheight markerunits refx refy orient offset stop-color stop-opacity gradientunits gradienttransform ' +
    'spreadmethod patternunits patterncontentunits patterntransform clip-path clippathunits clip-rule mask maskunits maskcontentunits dx dy rotate textlength lengthadjust ' +
    'vector-effect shape-rendering paint-order visibility display id href xlink:href value placeholder type readonly disabled checked src alt aria-hidden xmlns xmlns:xlink'
  ).split(' '),
)

/** Attribut gardé ? (nom en minuscules ; valeur déjà connue). Les liens ne vont qu'à un `#id` de l'instantané. */
export function attributPermis(balise: string, nom: string, valeur: string): boolean {
  if (!ATTRIBUTS.has(nom) || nom.startsWith('on')) return false
  if (/javascript:|vbscript:|data:text|expression\s*\(/i.test(valeur)) return false
  if (nom === 'href' || nom === 'xlink:href') return /^#[\w-]+$/.test(valeur)
  if (nom === 'src') return balise === 'img' && /^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(valeur)
  if (nom === 'id') return /^[\w-]+$/.test(valeur)
  if (nom === 'type') return balise === 'input' && /^(text|checkbox|radio)$/i.test(valeur)
  if (/url\(/i.test(valeur)) return /^url\(\s*(["']?)#[\w-]+\1\s*\)$/.test(valeur.trim())
  return true
}

export const balisePermise = (balise: string, svg: boolean) => (svg ? BALISES_SVG.has(balise.toLowerCase()) : BALISES_HTML.has(balise))

// ---------- nettoyage du HTML (navigateur : DOMParser, document inerte) ----------

const SVG = 'http://www.w3.org/2000/svg'
const cacheAffiche = new Map<string, string>()

/** Nettoie un sous-arbre en place (document inerte) : balises, attributs et styles autorisés seulement. */
function nettoyerArbre(racine: Element, affiche: boolean) {
  for (const el of Array.from(racine.children)) {
    const svg = el.namespaceURI === SVG
    const balise = svg ? el.localName : el.localName.toLowerCase()
    if (!balisePermise(balise, svg)) {
      el.remove()
      continue
    }
    for (const a of Array.from(el.attributes)) {
      const nom = a.name.toLowerCase()
      if (nom === 'style') {
        const s = affiche ? styleAffiche(a.value) : nettoyerStyle(a.value)
        if (s) el.setAttribute('style', s)
        else el.removeAttribute('style')
      } else if (!attributPermis(balise, nom, a.value)) el.removeAttribute(a.name)
    }
    if (balise === 'img' && !el.getAttribute('src')) {
      el.remove()
      continue
    }
    if (balise === 'input') {
      el.setAttribute('readonly', '')
      el.setAttribute('tabindex', '-1')
    }
    if (balise === 'button') el.setAttribute('tabindex', '-1')
    nettoyerArbre(el, affiche)
  }
}

/** HTML nettoyé (à la copie : styles sans `!important` ; à l'affichage : avec). Jamais d'exécution : `DOMParser` rend un document inerte. */
export function nettoyerHtml(html: string, affiche = false): string {
  if (affiche) {
    const c = cacheAffiche.get(html)
    if (c !== undefined) return c
  }
  let res = ''
  try {
    const doc = new DOMParser().parseFromString(`<!doctype html><html><body>${html}</body></html>`, 'text/html')
    nettoyerArbre(doc.body, affiche)
    res = doc.body.innerHTML
  } catch {
    res = ''
  }
  if (affiche) {
    if (cacheAffiche.size > 40) cacheAffiche.delete(cacheAffiche.keys().next().value as string)
    cacheAffiche.set(html, res)
  }
  return res
}

/** HTML d'un instantané prêt à poser dans `.instantane` (nettoyé, styles en `!important`). */
export const preparerHtml = (html: string) => nettoyerHtml(html, true)

// ---------- capture (navigateur, iframe de même origine) ----------

/**
 * Propriétés figées en ligne quand la copie diffère de l'original. Les géométries SVG (`d`, `cx`…) restent des
 * attributs ; les sous-arbres SVG et KaTeX échappent à la remise à zéro `.instantane`.
 */
const PROPRIETES = (
  'display position top right bottom left float clear z-index box-sizing width height min-width min-height max-width max-height ' +
  'margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left ' +
  'border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style ' +
  'border-top-color border-right-color border-bottom-color border-left-color ' +
  'border-top-left-radius border-top-right-radius border-bottom-right-radius border-bottom-left-radius ' +
  'background-color background-image background-size background-position background-repeat background-clip box-shadow opacity transform transform-origin ' +
  'overflow-x overflow-y vertical-align text-decoration-line text-decoration-color text-decoration-style text-decoration-thickness text-underline-offset ' +
  'flex-direction flex-wrap flex-grow flex-shrink flex-basis order justify-content justify-items align-items align-self align-content row-gap column-gap ' +
  'grid-template-columns grid-template-rows grid-column-start grid-column-end grid-row-start grid-row-end grid-auto-flow grid-auto-columns grid-auto-rows ' +
  'table-layout border-collapse border-spacing caption-side empty-cells object-fit clip-path filter mix-blend-mode isolation appearance ' +
  'color font-family font-size font-weight font-style font-stretch font-variant-caps font-variant-numeric font-variant-ligatures font-feature-settings font-variation-settings font-kerning ' +
  'line-height letter-spacing word-spacing text-align text-align-last text-indent text-transform text-shadow text-overflow white-space word-break overflow-wrap hyphens tab-size ' +
  'visibility list-style-type list-style-position direction unicode-bidi ' +
  'fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit ' +
  'text-anchor dominant-baseline alignment-baseline baseline-shift paint-order vector-effect shape-rendering marker-start marker-mid marker-end stop-color stop-opacity'
).split(' ')

/** Dans un SVG (qui échappe à la remise à zéro), toujours figées : une règle de la page d'affichage pourrait sinon les changer. */
const SVG_TOUJOURS = new Set(['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-size', 'font-family', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'display', 'visibility'])
const POSITION = new Set(['position', 'top', 'right', 'bottom', 'left', 'float', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'width', 'height', 'box-sizing'])
const IGNORER = new Set(['script', 'style', 'link', 'meta', 'noscript', 'template', 'iframe', 'object', 'embed', 'video', 'audio', 'source', 'track', 'dialog', 'select', 'textarea', 'math', 'title', 'desc', 'head'])
const POSITION_EN_LIGNE = new Set([...POSITION, 'display'])
const ATOMES = new Set(['svg', 'img', 'canvas', 'input', 'button', 'table', 'label', 'li', 'pre'])

type Zone = { x: number; y: number; w: number; h: number }
type Paire = { src: Element; pseudo?: '::before' | '::after'; tgt: HTMLElement | SVGElement; prof: number; fixes?: Set<string>; decl: Map<string, string>; dansSvg?: boolean }

const coupe = (a: Zone, r: DOMRect) => r.right > a.x + 0.5 && r.left < a.x + a.w - 0.5 && r.bottom > a.y + 0.5 && r.top < a.y + a.h - 0.5
const dedans = (a: Zone, r: DOMRect) => r.left >= a.x - 1 && r.top >= a.y - 1 && r.right <= a.x + a.w + 1 && r.bottom <= a.y + a.h + 1
const inter = (a: Zone, b: Zone): Zone => {
  const x = Math.max(a.x, b.x)
  const y = Math.max(a.y, b.y)
  return { x, y, w: Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x), h: Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y) }
}
const zoneDe = (r: DOMRect): Zone => ({ x: r.left, y: r.top, w: r.width, h: r.height })
const transparent = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c)

/** Une boîte qui se voit (fond, bord, ombre) : reprise quand la zone la coupe sans la contenir. */
function aUneBoite(cs: CSSStyleDeclaration): boolean {
  if (!transparent(cs.backgroundColor) || /gradient/.test(cs.backgroundImage) || (cs.boxShadow && cs.boxShadow !== 'none')) return true
  return ['Top', 'Right', 'Bottom', 'Left'].some((c) => parseFloat(cs.getPropertyValue(`border-${c.toLowerCase()}-width`)) > 0 && cs.getPropertyValue(`border-${c.toLowerCase()}-style`) !== 'none')
}

/** Contenu « en ligne » (texte direct, ou seulement des enfants en ligne) : l'élément est gardé entier, la zone le découpe. */
function contenuEnLigne(el: Element, vue: Window): boolean {
  for (const n of Array.from(el.childNodes)) if (n.nodeType === 3 && (n.textContent ?? '').trim()) return true
  const enfants = Array.from(el.children).filter((c) => !IGNORER.has(c.localName))
  return enfants.length > 0 && enfants.every((c) => /^inline/.test(vue.getComputedStyle(c).display) || c.classList.contains('katex'))
}

/** Valeur calculée réécrite pour l'instantané : `url("…#id")` → `url(#préfixe-id)`, autres `url()` retirées. */
function valeurInstantane(v: string, prefixe: string): string | null {
  if (!/url\(/i.test(v)) return v
  let ok = true
  const r = v.replace(/url\(\s*(["']?)([^"')]*)\1\s*\)/gi, (_, _q: string, u: string) => {
    if (/^data:image\/(png|jpeg|gif|webp);base64,/i.test(u)) return `url("${u}")`
    const i = u.indexOf('#')
    if (i >= 0 && /^[\w-]+$/.test(u.slice(i + 1))) return `url(#${prefixe}${u.slice(i + 1)})`
    ok = false
    return 'none'
  })
  return ok ? r : null
}

/** Texte d'un pseudo-élément (`content: "→ "`) ; '' pour un décor sans texte, null s'il n'y en a pas. */
function textePseudo(content: string): string | null {
  if (!content || content === 'none' || content === 'normal') return null
  const m = /^"((?:[^"\\]|\\.)*)"$/.exec(content)
  return m ? m[1].replace(/\\(.)/g, '$1') : ''
}

export interface OptionsCapture {
  gen: string
  /** Transcription d'une formule (TeX → texte) pour le texte lisible ; TeX brut à défaut. */
  enTexte?: (tex: string) => string
  /** Document où l'instantané sera affiché (mesure de la copie remise à zéro) et parent de la mesure. */
  cible: Document
  parent?: Element | null
}

/**
 * Instantané de la zone `zone` (px CSS de la fenêtre de l'iframe) du document `src` (même origine). Renvoie un message
 * (à montrer tel quel) si rien n'est copiable ou si la zone est trop chargée.
 */
export function capturerZone(src: Document, zone: Zone, options: OptionsCapture): InstantaneGenerateur | { erreur: string } {
  const vue = src.defaultView
  if (!vue || !src.body) return { erreur: 'Le générateur n’est pas encore chargé.' }
  const cible = options.cible
  const prefixe = `i${Math.random().toString(36).slice(2, 7)}-`
  const blocs: { el: Element; rect: DOMRect; clip: Zone | null; boite?: boolean }[] = []

  const parcourir = (el: Element, clip0: Zone | null) => {
    if (IGNORER.has(el.localName) || el.classList.contains('katex-mathml')) return
    const cs = vue.getComputedStyle(el)
    if (cs.display === 'none') return
    // Élément fixe (barre [Aide][Valider] du générateur) : placé par rapport à la fenêtre, jamais rogné par un ancêtre qui défile.
    const clip = cs.position === 'fixed' ? null : clip0
    const r = el.getBoundingClientRect()
    const visible = r.width > 0 && r.height > 0
    if (visible && dedans(zone, r)) return void blocs.push({ el, rect: r, clip })
    const touche = visible && coupe(zone, r)
    if (touche && (ATOMES.has(el.localName) || el.namespaceURI === SVG || el.classList.contains('katex') || el.classList.contains('katex-display') || contenuEnLigne(el, vue))) return void blocs.push({ el, rect: r, clip })
    if (el.namespaceURI === SVG) return
    if (touche && aUneBoite(cs)) blocs.push({ el, rect: r, clip, boite: true })
    const rogne = /(hidden|clip|auto|scroll)/.test(cs.overflowX + cs.overflowY)
    if (rogne && !touche) return
    const clip2 = rogne && visible ? (clip ? inter(clip, zoneDe(r)) : zoneDe(r)) : clip
    if (clip2 && (clip2.w <= 0 || clip2.h <= 0)) return
    for (const c of Array.from(el.children)) parcourir(c, clip2)
  }
  parcourir(src.body, null)
  if (!blocs.some((b) => !b.boite)) return { erreur: 'Rien à copier dans cette zone : entourez l’énoncé.' }

  const paires: Paire[] = []
  const textes: string[] = []

  const copierAttributs = (de: Element, vers: Element, svg: boolean, katex: boolean) => {
    for (const a of Array.from(de.attributes)) {
      const nom = a.name.toLowerCase()
      if (nom === 'style' || nom.startsWith('on') || nom.startsWith('data-') || nom.startsWith('aria-') || nom === 'role' || nom === 'name' || nom === 'tabindex' || nom === 'title') continue
      if (nom === 'class') {
        if (katex) vers.setAttribute('class', a.value)
        continue
      }
      let v = a.value
      if (nom === 'id') v = prefixe + v
      else if (nom === 'href' || nom === 'xlink:href') {
        if (!v.startsWith('#')) continue
        v = `#${prefixe}${v.slice(1)}`
      } else if (/url\(\s*["']?#/.test(v)) v = v.replace(/url\(\s*(["']?)#/g, `url($1#${prefixe}`)
      if (!attributPermis(de.localName, nom, v) && nom !== 'aria-hidden') continue
      try {
        if (svg && nom === 'xlink:href') vers.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', v)
        else vers.setAttribute(a.name, v)
      } catch {
        // nom d'attribut refusé par le DOM : ignoré
      }
    }
  }

  const cloner = (n: Node, prof: number, katex: boolean): Node | null => {
    if (n.nodeType === 3) {
      const t = n.textContent ?? ''
      if (!katex && t.trim()) textes.push(t)
      return cible.createTextNode(t)
    }
    if (n.nodeType !== 1) return null
    const el = n as Element
    const nom = el.localName
    if (IGNORER.has(nom) || el.classList.contains('katex-mathml')) {
      if (el.classList.contains('katex-mathml')) {
        const tex = el.querySelector('annotation')?.textContent
        if (tex) textes.push(` ${options.enTexte ? options.enTexte(tex) : tex} `)
      }
      return null
    }
    const cs = vue.getComputedStyle(el)
    if (cs.display === 'none') return null
    const svg = el.namespaceURI === SVG
    // Descendant FIXE d'un bloc (barre [Aide][Valider] du générateur, placée par rapport à la fenêtre) : copié à part, à sa
    // place dans la zone (posé après, donc par-dessus), jamais par rapport à son ancêtre copié (il sortirait du cadre).
    if (prof > 0 && !svg && cs.position === 'fixed') {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && coupe(zone, r)) blocs.push({ el, rect: r, clip: null })
      return null
    }
    const dansKatex = katex || el.classList.contains('katex')
    let tgt: HTMLElement | SVGElement
    if (nom === 'canvas' || nom === 'img') {
      // Une image du générateur (rare) : seule exception, gardée en image `data:` (même origine : lisible).
      const img = cible.createElement('img')
      try {
        const c = cible.createElement('canvas')
        const r = el.getBoundingClientRect()
        const d = 2
        c.width = Math.max(1, Math.round(r.width * d))
        c.height = Math.max(1, Math.round(r.height * d))
        c.getContext('2d')?.drawImage(el as HTMLCanvasElement | HTMLImageElement, 0, 0, c.width, c.height)
        img.setAttribute('src', c.toDataURL('image/png'))
      } catch {
        return null
      }
      tgt = img
    } else if (svg) {
      if (!balisePermise(nom, true)) return null
      tgt = cible.createElementNS(SVG, el.tagName) as SVGElement
      copierAttributs(el, tgt, true, true)
    } else {
      if (!balisePermise(nom, false)) {
        // Balise inconnue (élément personnalisé…) : son contenu, dans un <span> / <div> selon son affichage.
        tgt = cible.createElement(/^inline/.test(cs.display) ? 'span' : 'div')
      } else tgt = cible.createElement(nom)
      copierAttributs(el, tgt, false, dansKatex)
      if (nom === 'input') {
        const i = el as HTMLInputElement
        tgt.setAttribute('value', i.value)
        // Réponse tapée : aussi dans le texte lisible (lecteur d'écran, notes du PowerPoint, texte du PDF).
        if (i.value && i.type !== 'checkbox' && i.type !== 'radio') textes.push(` ${i.value} `)
        if (i.checked) tgt.setAttribute('checked', '')
        tgt.setAttribute('readonly', '')
      }
    }
    const paire: Paire = { src: el, tgt, prof, decl: new Map(), dansSvg: svg && nom !== 'svg' && !dansKatex }
    paires.push(paire)
    // KaTeX : ses styles en ligne (hauteurs, décalages en em) sont gardés tels quels, exacts et courts.
    const propre = dansKatex && !svg ? el.getAttribute('style') : null
    if (propre)
      for (const d of nettoyerStyle(propre).split('; ').filter(Boolean)) {
        const i = d.indexOf(':')
        const k = d.slice(0, i).trim()
        const v = d.slice(i + 1).trim()
        tgt.style.setProperty(k, v, 'important')
        paire.decl.set(k, v)
      }
    if (nom !== 'canvas' && nom !== 'img' && nom !== 'input') {
      const avant = !svg ? textePseudo(vue.getComputedStyle(el, '::before').content) : null
      if (avant !== null) {
        const s = cible.createElement('span')
        if (avant) s.textContent = avant
        tgt.appendChild(s)
        paires.push({ src: el, pseudo: '::before', tgt: s, prof: prof + 1, decl: new Map() })
      }
      for (const c of Array.from(el.childNodes)) {
        const k = cloner(c, prof + 1, dansKatex)
        if (k) tgt.appendChild(k)
      }
      const apres = !svg ? textePseudo(vue.getComputedStyle(el, '::after').content) : null
      if (apres !== null) {
        const s = cible.createElement('span')
        if (apres) s.textContent = apres
        tgt.appendChild(s)
        paires.push({ src: el, pseudo: '::after', tgt: s, prof: prof + 1, decl: new Map() })
      }
    }
    return tgt
  }

  // Conteneur de mesure : la copie seule, remise à zéro, dans le document d'affichage.
  const mesure = cible.createElement('div')
  mesure.className = 'instantane-mesure'
  mesure.setAttribute('aria-hidden', 'true')
  mesure.style.cssText = 'position:absolute;left:-40000px;top:0;opacity:0;pointer-events:none;'
  const racine = cible.createElement('div')
  racine.className = 'instantane'
  racine.style.width = `${zone.w}px`
  racine.style.height = `${zone.h}px`
  mesure.appendChild(racine)
  ;(options.parent ?? cible.body).appendChild(mesure)

  try {
    for (const b of blocs) {
      const r = b.rect
      let hote: HTMLElement = racine
      let ox = zone.x
      let oy = zone.y
      // Ancêtre qui rogne (défilement, overflow) : la copie est rognée pareil.
      if (b.clip && !(r.left >= b.clip.x - 1 && r.top >= b.clip.y - 1 && r.right <= b.clip.x + b.clip.w + 1 && r.bottom <= b.clip.y + b.clip.h + 1)) {
        const c = cible.createElement('div')
        c.style.setProperty('position', 'absolute', 'important')
        c.style.setProperty('overflow', 'hidden', 'important')
        c.style.setProperty('left', `${b.clip.x - zone.x}px`, 'important')
        c.style.setProperty('top', `${b.clip.y - zone.y}px`, 'important')
        c.style.setProperty('width', `${b.clip.w}px`, 'important')
        c.style.setProperty('height', `${b.clip.h}px`, 'important')
        c.dataset.decl = `position: absolute; overflow: hidden; left: ${b.clip.x - zone.x}px; top: ${b.clip.y - zone.y}px; width: ${b.clip.w}px; height: ${b.clip.h}px`
        racine.appendChild(c)
        hote = c
        ox = b.clip.x
        oy = b.clip.y
      }
      const place: [string, string][] = [
        ['position', 'absolute'],
        ['left', `${r.left - ox}px`],
        ['top', `${r.top - oy}px`],
        ['margin', '0px'],
      ]
      if (b.boite) {
        // Fond / bord d'un cadre coupé par la zone : une boîte vide à sa place.
        const cs = vue.getComputedStyle(b.el)
        const d = cible.createElement('div')
        const props: [string, string][] = [...place, ['box-sizing', 'border-box'], ['width', `${r.width}px`], ['height', `${r.height}px`]]
        for (const p of ['background-color', 'background-image', 'box-shadow', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius']) props.push([p, cs.getPropertyValue(p)])
        for (const c of ['top', 'right', 'bottom', 'left']) if (cs.getPropertyValue(`border-${c}-style`) !== 'none') props.push([`border-${c}`, `${cs.getPropertyValue(`border-${c}-width`)} ${cs.getPropertyValue(`border-${c}-style`)} ${cs.getPropertyValue(`border-${c}-color`)}`])
        const propres = props.map(([p, v]) => [p, valeurInstantane(v, prefixe)] as const).filter((x): x is [string, string] => x[1] !== null && x[1] !== 'none' && !(x[0] === 'background-color' && transparent(x[1])))
        for (const [p, v] of propres) d.style.setProperty(p, v, 'important')
        d.dataset.decl = propres.map(([p, v]) => `${p}: ${v}`).join('; ')
        hote.appendChild(d)
        continue
      }
      const avant = paires.length
      const t = cloner(b.el, 0, false) as HTMLElement | SVGElement | null
      if (!t) continue
      textes.push(' ')
      hote.appendChild(t)
      const p0 = paires[avant]
      const enLigne = /^inline(?!-)/.test(vue.getComputedStyle(b.el).display) && b.el.namespaceURI !== SVG
      p0.fixes = enLigne ? POSITION_EN_LIGNE : POSITION
      for (const [p, v] of [...place, ['box-sizing', 'border-box'], ['width', `${r.width + (enLigne ? 1 : 0)}px`], ['height', `${r.height}px`], ...(enLigne ? [['display', 'inline-block'] as [string, string]] : [])] as [string, string][]) {
        t.style.setProperty(p, v, 'important')
        p0.decl.set(p, v)
      }
    }

    // Comparaison, profondeur par profondeur (les valeurs héritées d'un enfant dépendent de son parent, déjà figé).
    const maxProf = paires.reduce((m, p) => Math.max(m, p.prof), 0)
    for (let prof = 0; prof <= maxProf; prof++) {
      const lot = paires.filter((p) => p.prof === prof)
      const ecrits: [Paire, string, string][] = []
      for (const p of lot) {
        const a = vue.getComputedStyle(p.src, p.pseudo ?? null)
        const b = cible.defaultView!.getComputedStyle(p.tgt)
        const sansTransfo = a.transform === 'none'
        for (const prop of PROPRIETES) {
          if (p.fixes?.has(prop)) continue
          if (sansTransfo && prop === 'transform-origin') continue
          if (/^border-.*-color$/.test(prop) && a.getPropertyValue(prop.replace('color', 'style')) === 'none') continue
          if (prop === 'text-decoration-color' && a.textDecorationLine === 'none') continue
          const va = a.getPropertyValue(prop)
          if (va === b.getPropertyValue(prop) && !(p.dansSvg && SVG_TOUJOURS.has(prop))) continue
          const v = valeurInstantane(va, prefixe)
          if (v !== null) ecrits.push([p, prop, v])
        }
      }
      for (const [p, prop, v] of ecrits) {
        p.tgt.style.setProperty(prop, prop === 'position' && v === 'fixed' ? 'absolute' : v, 'important')
        p.decl.set(prop, v)
      }
    }
    // Styles gardés : seulement les déclarations écrites (sans `!important`, ajouté à l'affichage).
    for (const p of paires) {
      if (p.decl.size) p.tgt.setAttribute('style', [...p.decl].map(([k, v]) => `${k}: ${v}`).join('; '))
      else p.tgt.removeAttribute('style')
    }
    for (const d of Array.from(racine.querySelectorAll<HTMLElement>('[data-decl]'))) {
      d.setAttribute('style', d.dataset.decl ?? '')
      d.removeAttribute('data-decl')
    }
    const html = nettoyerHtml(racine.innerHTML)
    if (html.length > TAILLE_MAX_INSTANTANE) return { erreur: 'Zone trop chargée pour être copiée : choisissez une zone plus petite.' }
    const fondBody = vue.getComputedStyle(src.body).backgroundColor
    const fond = transparent(fondBody) ? vue.getComputedStyle(src.documentElement).backgroundColor : fondBody
    return {
      html,
      w: Math.round(zone.w * 100) / 100,
      h: Math.round(zone.h * 100) / 100,
      ...(transparent(fond) ? {} : { fond }),
      gen: options.gen,
      texte: textes.join('').replace(/\s+/g, ' ').trim().slice(0, 2000),
    }
  } finally {
    mesure.remove()
  }
}
