/**
 * Document imprimé du panneau « Imprimer le chapitre » : construit par CLONAGE du chapitre rendu (le même DOM que la
 * page du chapitre, rendu caché dans le panneau), jamais par une seconde chaîne de rendu — avec les réglages par
 * défaut, le clone est le chapitre tel que le menu « Imprimer » l'imprime (même DOM, même CSS, mêmes pages).
 *
 * Étapes : clone → marques des vides (chapitre à compléter, ordre stable du chapitre ENTIER) → choix du contenu
 * (points, encadrés, figures, exemples) → vides dimensionnés (mesures prises dans un cadre d'aperçu) → morceaux
 * ajoutés (cartouche, ligne « Nom », page de garde, mots du cours).
 */
import type { ChapterContent } from '../../content/types'
import { lacunaireActif, optionsPointApplicables, sautPointsEffectif, type ReglagesImpression } from './reglages'

/** Version imprimée : élève (vides blancs), professeur (vides remplis en violet), mesure (texte naturel, marques seules). */
export type VersionDocument = 'eleve' | 'prof' | 'mesure'

/** Taille mesurée d'un vide (px CSS, à la taille du texte imprimé). */
export interface TailleVide {
  w: number
  h: number
  /** Taille de police et interligne de l'endroit (px). */
  em: number
  ligne: number
}
export type Mesures = Record<string, TailleVide>

/** Morceaux rendus par React (cachés) que le document recopie. */
export interface Morceaux {
  /** En-tête du site (`SiteHeader`) tel que l'impression actuelle l'imprime en haut de la première page. */
  entete: Element | null
  /** `.page.chapter-main` du chapitre rendu. */
  page: Element
  /** Cartouche de l'école, ligne « Nom, classe, date », page de garde, « L'essentiel », mots du cours. */
  cartouche: Element | null
  ligneNom: Element | null
  garde: Element | null
  essentiel: Element | null
  lexique: Element | null
}

/** Ce qui n'est pas le texte du cours : jamais de mot remplacé par un trait. */
const HORS_MOTS = '.callout-label, h1, h2, h3, h4, .section-head, .section-kicker, .exemple, .callout-exemple, figcaption, table, .tag, .badge, .no-export, .ecran-seul, .imp-option, .formula'

/** Pose les marques `data-imp-trou` des vides possibles, dans l'ordre du chapitre entier (identifiants stables). */
export function marquerVides(page: Element): void {
  let n = 0
  page.querySelectorAll('.chapter-section strong').forEach((s) => {
    if (s.closest(HORS_MOTS) || !s.textContent?.trim()) return
    s.setAttribute('data-imp-trou', `m${n++}`)
  })
  n = 0
  page.querySelectorAll('.chapter-section :is(.callout-definition, .callout-rappel) .math-inline').forEach((f) => {
    if (f.closest('.callout-label, .no-export')) return
    f.setAttribute('data-imp-trou', `f${n++}`)
  })
  n = 0
  page.querySelectorAll('.chapter-section .exemple').forEach((ex) => {
    if (ex.closest('.no-export')) return
    const doc = ex.ownerDocument
    ex.querySelectorAll(':scope > .exemple-body > .step, :scope > .exemple-body > .exemple-result').forEach((pas) => {
      const tag = pas.querySelector(':scope > .tag')
      const reste = Array.from(pas.childNodes).filter((c) => c !== tag)
      if (!reste.some((c) => c.textContent?.trim())) return
      const enveloppe = doc.createElement('span')
      enveloppe.className = pas.classList.contains('step') ? 'imp-etape-texte' : 'imp-resultat-texte'
      enveloppe.setAttribute('data-imp-trou', `${pas.classList.contains('step') ? 'e' : 'r'}${n++}`)
      reste.forEach((c) => enveloppe.appendChild(c))
      pas.appendChild(enveloppe)
    })
  })
}

const estDemonstration = (el: Element) => /^\s*Démonstration/i.test(el.querySelector(':scope > .callout-label')?.textContent ?? '')

function retirer(racine: Element, selecteur: string, garder?: (el: Element) => boolean) {
  racine.querySelectorAll(selecteur).forEach((el) => {
    if (!garder || !garder(el)) el.remove()
  })
}

/** Options « Dans chaque point » (texte du cours). Définitions et propriétés restent toujours. */
function appliquerOptionsPoint(page: Element, r: ReglagesImpression) {
  if (r.exemples === 'sans') {
    retirer(page, '.exemple')
    // Une démonstration (`exempleLibre` « Démonstration — … ») n'est pas un exemple : elle reste.
    retirer(page, '.callout-exemple', estDemonstration)
  }
  if (!r.methodes) retirer(page, '.callout-methode')
  if (!r.attention) retirer(page, '.callout-attention, .callout-piege')
  if (!r.intuition) retirer(page, '.callout-intuition')
  if (!r.historique) retirer(page, '.imp-option-historique')
  if (!r.application) retirer(page, '.imp-option-application')
  if (!r.figures) {
    retirer(page, '.diag-multi')
    page.querySelectorAll('figure').forEach((f) => {
      if (f.querySelector('.diagram-frame')) f.remove()
    })
  }
}

/** « Des points choisis » : retire ce qui n'est pas coché (l'en-tête du chapitre reste). */
function garderPoints(page: Element, r: ReglagesImpression) {
  const coches = new Set(r.points)
  page.querySelectorAll(':scope > .chapter-section').forEach((s) => {
    if (s.classList.contains('intro-section')) {
      if (!r.plusIntro) s.remove()
    } else if (!coches.has(s.id)) s.remove()
  })
  if (!r.plusSynthese) retirer(page, ':scope > .synthese')
  if (!r.plusFormulaire) retirer(page, ':scope > .formulaire')
}

/** Ne garde, dans `.page`, que l'en-tête du chapitre puis les nœuds donnés. */
function remplacerContenu(page: Element, garder: Element[]) {
  const tete = page.querySelector(':scope > .chapter-head')
  page.replaceChildren(...(tete ? [tete] : []), ...garder)
}

const enPx = (n: number) => `${Math.round(n * 10) / 10}px`

/** Vides dimensionnés : même boîte dans la version élève (vide) et professeur (remplie) — même mise en page. */
function appliquerVides(page: Element, r: ReglagesImpression, mesures: Mesures, version: VersionDocument) {
  const grand = r.place === 'grande'
  page.querySelectorAll('[data-imp-trou]').forEach((el) => {
    const id = el.getAttribute('data-imp-trou') ?? ''
    const genre = id[0]
    const m = mesures[id]
    const html = el as HTMLElement
    if (genre === 'm') {
      if (!r.trouMots) return
      const texte = el.textContent ?? ''
      const em = m?.em ?? 15
      // Trait de longueur proportionnelle au mot (un peu plus long : la place d'écrire à la main).
      const w = m ? (grand ? m.w * 1.45 + 1.4 * em : m.w + 0.9 * em) : (texte.length * (grand ? 0.8 : 0.58) + 1) * em
      html.classList.add('imp-trou')
      html.style.width = enPx(w)
      if (version === 'eleve') {
        html.textContent = ''
        html.setAttribute('aria-label', 'mot à compléter')
      } else html.classList.add('imp-rempli')
    } else if (genre === 'f') {
      if (!r.trouFormules) return
      const em = m?.em ?? 15
      const w = Math.max(m ? m.w + 18 : 5 * em, 4.5 * em) * (grand ? 1.35 : 1)
      const h = Math.max(m ? m.h + 10 : 2 * em, 2.1 * em) + (grand ? 0.9 * em : 0)
      const doc = el.ownerDocument
      const caseVide = doc.createElement('span')
      caseVide.className = 'imp-case'
      caseVide.setAttribute('data-imp-case', id)
      caseVide.style.width = enPx(w)
      caseVide.style.height = enPx(h)
      el.replaceWith(caseVide)
      if (version === 'eleve') caseVide.setAttribute('aria-label', 'formule à compléter')
      else {
        caseVide.classList.add('imp-rempli')
        caseVide.appendChild(el)
      }
    } else if (genre === 'e' || genre === 'r') {
      if (!r.trouSolutions) return
      const ligne = m?.ligne ?? 24
      const naturel = m?.h ?? ligne * 2
      const lignes = Math.max(grand ? 3 : 2, Math.ceil(((grand ? 1.6 : 1.15) * naturel) / ligne - 0.05))
      html.classList.add('imp-lignes')
      html.style.height = enPx(lignes * ligne)
      html.style.setProperty('--imp-ligne', enPx(ligne))
      if (version === 'eleve') {
        html.textContent = ''
        html.setAttribute('aria-label', 'à compléter')
      } else html.classList.add('imp-rempli')
    }
  })
}

/** Classes du document (sur `.page` : elles suivent aussi le fichier HTML, qui ne garde que `.page`). */
export function classesPage(r: ReglagesImpression, version: VersionDocument): string[] {
  const c: string[] = ['imp-page']
  const saut = sautPointsEffectif(r)
  if (saut && !r.amenage) c.push('imp-saut-points')
  if (!saut && r.amenage) c.push('imp-sans-saut')
  if (r.noirEtBlanc) c.push('imp-nb')
  if (lacunaireActif(r) && version !== 'mesure') {
    c.push('imp-lacunaire')
    if (version === 'prof') c.push('imp-prof')
    if (r.place === 'grande') c.push('imp-place-grande')
  }
  if (r.quoi === 'formulaire') c.push('imp-formulaire-seul')
  return c
}

/** Classes de `body` (taille du texte, version aménagée) : posées le temps de l'impression, et dans le fichier. */
export function classesCorps(r: ReglagesImpression): string[] {
  const c: string[] = []
  if (r.amenage) c.push('print-amenage')
  if (r.taille !== 'normale') c.push(`imp-taille-${r.taille}`)
  return c
}

export interface DocumentImprime {
  /** Racine à imprimer : en-tête éventuel + `.chapter-layout` > `.page`. */
  racine: HTMLElement
  /** `.page` seule (fichier HTML, qui n'a jamais eu l'en-tête du site). */
  page: HTMLElement
  classesCorps: string[]
}

/**
 * Construit le document. `version = 'mesure'` : chapitre entier (avec les options « Dans chaque point »), vides
 * marqués mais NON remplacés — pour mesurer la taille naturelle des mots, formules et étapes, et les pages de chaque
 * point.
 */
export function construireDocument(m: Morceaux, chapter: ChapterContent, r: ReglagesImpression, mesures: Mesures, version: VersionDocument, doc: Document = document): DocumentImprime {
  const page = doc.importNode(m.page, true) as HTMLElement
  const lacunaire = lacunaireActif(r)
  if (lacunaire || version === 'mesure') marquerVides(page)

  if (version !== 'mesure') {
    if (r.quoi === 'points') garderPoints(page, r)
    // Le formulaire seul : exactement « Formulaire seul » du menu (ni en-tête du chapitre ni en-tête du site).
    else if (r.quoi === 'formulaire') page.replaceChildren(...Array.from(page.querySelectorAll(':scope > .formulaire')))
    else if (r.quoi === 'essentiel') {
      const ess = m.essentiel ? Array.from(doc.importNode(m.essentiel, true).childNodes).filter((n): n is Element => n.nodeType === 1) : []
      remplacerContenu(page, [...ess, ...Array.from(page.querySelectorAll(':scope > .formulaire'))])
    } else if (r.quoi === 'lexique') {
      const lex = m.lexique ? [doc.importNode(m.lexique, true) as Element] : []
      remplacerContenu(page, lex)
    }
  }
  if (optionsPointApplicables(r) || version === 'mesure') appliquerOptionsPoint(page, r)
  if (version === 'mesure') {
    // Chapitre entier (options « Dans chaque point » appliquées) + mots du cours : pages estimées de chaque morceau.
    if (m.lexique) page.appendChild(doc.importNode(m.lexique, true))
  } else {
    if (lacunaire) appliquerVides(page, r, mesures, version)
    // « Des points choisis » + « Mots du cours » : le lexique à la fin du document.
    if (r.quoi === 'points' && r.plusLexique && m.lexique) page.appendChild(doc.importNode(m.lexique, true))
    // Haut de la première page : cartouche, ligne « Nom », puis page de garde.
    const devant: Node[] = []
    if (r.cartouche && m.cartouche) devant.push(doc.importNode(m.cartouche, true))
    if (r.ligneNom && m.ligneNom) devant.push(doc.importNode(m.ligneNom, true))
    if (r.pageDeGarde && m.garde) devant.push(doc.importNode(m.garde, true))
    page.prepend(...devant)
  }
  page.classList.add(...classesPage(r, version))

  const racine = doc.createElement('div')
  racine.className = 'imp-doc'
  // En-tête du site : imprimé comme aujourd'hui, sauf quand un cartouche, la ligne « Nom » ou une page de garde le remplace, et pour le
  // formulaire seul (l'impression « Formulaire seul » le masquait déjà).
  const avecEntete = version === 'mesure' || (!(r.cartouche || r.pageDeGarde || r.ligneNom) && r.quoi !== 'formulaire')
  if (avecEntete && m.entete) racine.appendChild(doc.importNode(m.entete, true))
  const cadre = doc.createElement('div')
  cadre.className = `chapter-layout parcours chapter-${chapter.slug}`
  cadre.setAttribute('data-vue', 'carte')
  cadre.appendChild(page)
  racine.appendChild(cadre)
  return { racine, page, classesCorps: classesCorps(r) }
}

/** Mesures des vides et des pages de chaque morceau, prises dans le document de mesure déjà mis en page. */
export function mesurerDocument(racine: Element, hauteurPage: number): { vides: Mesures; pages: Record<string, number> } {
  const vides: Mesures = {}
  const vue = racine.ownerDocument.defaultView
  racine.querySelectorAll('[data-imp-trou]').forEach((el) => {
    const id = el.getAttribute('data-imp-trou') ?? ''
    const style = vue?.getComputedStyle(el)
    const em = parseFloat(style?.fontSize ?? '15') || 15
    const lh = parseFloat(style?.lineHeight ?? '') || em * 1.65
    let w = 0
    let h = 0
    if (id[0] === 'm') {
      for (const rect of Array.from(el.getClientRects())) w += rect.width
      h = lh
    } else if (id[0] === 'f') {
      const k = el.querySelector('.katex') ?? el
      const b = k.getBoundingClientRect()
      w = b.width
      h = b.height
    } else {
      const b = el.getBoundingClientRect()
      w = b.width
      h = b.height
    }
    vides[id] = { w, h, em, ligne: lh }
  })
  const pages: Record<string, number> = {}
  const page = racine.querySelector('.page')
  if (page) {
    for (const enfant of Array.from(page.children)) {
      const h = (enfant as HTMLElement).getBoundingClientRect().height
      if (enfant.classList.contains('intro-section')) pages['@intro'] = h / hauteurPage
      else if (enfant.classList.contains('chapter-section') && enfant.id) pages[enfant.id] = h / hauteurPage
      else if (enfant.classList.contains('synthese')) pages['@synthese'] = h / hauteurPage
      else if (enfant.classList.contains('formulaire')) pages['@formulaire'] = h / hauteurPage
      else if (enfant.classList.contains('imp-lexique')) pages['@lexique'] = h / hauteurPage
    }
  }
  return { vides, pages }
}
