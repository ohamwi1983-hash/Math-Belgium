import { useEffect, useRef } from 'react'
import { STYLE_COMMUN } from '../../entrainement/export/assemblerEvaluationHtml'

/**
 * Énoncé PAPIER rendu dans le site (« Voir des exemples », 20/12/2026) : le HTML que la feuille / la copie
 * imprime (`enonceSeulHtml`), dans un shadow DOM — isolé du CSS du site, avec le style commun des documents
 * (`STYLE_COMMUN`) et les règles KaTeX du site. Une SEULE feuille de style partagée par tous les énoncés
 * (`adoptedStyleSheets`) : jamais les ≈ 1,5 Mo de polices KaTeX en base64 des documents — les polices
 * KaTeX déclarées par la page (CSS de KaTeX chargé avec `Math.tsx`) servent aussi dans le shadow DOM.
 * L'énoncé REFLUE à la largeur de sa carte (la page A4 fait 21 cm) : figures réduites à la largeur
 * (`max-width: 100%`, hauteur proportionnelle), tableau trop large défilant dans son cadre.
 */

/** Polices des documents (Source Serif 4, Archivo) : le même lien que les documents, posé une fois. */
const POLICES = 'https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Archivo:wght@500;600;700&display=swap'

const CSS_APERCU = `
:host { display: block; }
.papier { font-family: 'Source Serif 4', Georgia, 'Times New Roman', serif; font-size: 15.5px; line-height: 1.5; color: var(--encre); background: #fff; overflow-wrap: anywhere; min-width: 0; }
.papier > :first-child { margin-top: 0; }
.papier > :last-child { margin-bottom: 0; }
.papier svg, .papier img { max-width: 100%; }
.papier svg[viewBox] { height: auto; }
/* Les SVG de KaTeX (signe √, flèches, accolades) gardent leur hauteur et leur largeur (sinon le √ disparaît). */
.papier .katex svg { height: inherit; max-width: none; }
.papier table:not(.tableau-regroupe) { display: block; max-width: 100%; overflow-x: auto; }
.papier .katex { font-size: 1.12em; }
`

function reglesKatex(): string {
  const regles: string[] = []
  for (const feuille of Array.from(document.styleSheets)) {
    let liste: CSSRuleList
    try {
      liste = feuille.cssRules
    } catch {
      continue
    }
    for (const regle of Array.from(liste)) {
      const texte = regle.cssText
      // Les @font-face restent dans le document (déjà déclarées : elles valent aussi dans le shadow DOM).
      if (texte.startsWith('@font-face')) continue
      if (texte.includes('.katex')) regles.push(texte)
    }
  }
  return regles.join('\n')
}

let feuilleCommune: CSSStyleSheet | null = null
let texteCommun: string | null = null

function cssPapier(): string {
  texteCommun ??= `${reglesKatex()}\n${STYLE_COMMUN.replace(':root', ':host')}\n${CSS_APERCU}`
  return texteCommun
}

function poserPolices(): void {
  if (document.querySelector(`link[data-polices-papier]`)) return
  const lien = document.createElement('link')
  lien.rel = 'stylesheet'
  lien.href = POLICES
  lien.dataset.policesPapier = ''
  document.head.appendChild(lien)
}

function habiller(racine: ShadowRoot): void {
  if ('adoptedStyleSheets' in racine && typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype) {
    if (!feuilleCommune) {
      feuilleCommune = new CSSStyleSheet()
      feuilleCommune.replaceSync(cssPapier())
    }
    racine.adoptedStyleSheets = [feuilleCommune]
    return
  }
  const style = document.createElement('style')
  style.textContent = cssPapier()
  racine.appendChild(style)
}

export function EnoncePapier({ html, etiquette }: { html: string; etiquette: string }) {
  const hote = useRef<HTMLDivElement>(null)
  const contenu = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const el = hote.current
    if (!el) return
    if (!contenu.current) {
      poserPolices()
      const racine = el.shadowRoot ?? el.attachShadow({ mode: 'open' })
      habiller(racine)
      const div = document.createElement('div')
      div.className = 'papier'
      racine.appendChild(div)
      contenu.current = div
    }
    contenu.current.innerHTML = html
  }, [html])
  return <div ref={hote} className="exv-papier" role="group" aria-label={etiquette} />
}
