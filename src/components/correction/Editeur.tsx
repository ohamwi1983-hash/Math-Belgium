/**
 * Éditeur « comme dans Word » du mode correction (administrateur, 0018), SUR PLACE : même largeur et même police
 * que le texte de l'élève. Tout est écrit en `<span>` / `<button>` / `<textarea>` (contenu « phrasé ») : l'éditeur
 * peut remplacer le texte d'un `<p>`, d'un `<li>` ou d'une étape d'exemple sans HTML invalide.
 *
 * - Zone `contenteditable` dont le DOM est tenu par ce module (jamais par React) : texte, gras (`<strong>`), formules
 *   et liens en JETONS non modifiables (KaTeX), effacés d'un coup de retour arrière. Le modèle (`modeleTexte.ts`) est
 *   relu du DOM à chaque frappe ; `serialiser` donne la mini-syntaxe RichText exacte.
 * - Barre : Gras (Ctrl+B), Formule (Ctrl+M, boîte avec aperçu), Lien vers un chapitre, ↶ ↷ (pile propre à l'éditeur :
 *   Ctrl+Z / Ctrl+Y), interrupteur « Code » (la mini-syntaxe en clair dans un `<textarea>`).
 * - Compteur de lisibilité (`lib/lisibiliteDirecte.ts`) : conseille, ne bloque jamais ; soulignés ondulés par
 *   l'API CSS Custom Highlight (aucun nœud ajouté au texte) quand le navigateur la connaît.
 * - Aperçu élève en direct (`RichText` réel), brouillon sur l'appareil, Ctrl+Entrée = enregistrer, Échap = fermer
 *   sans enregistrer (le brouillon reste), « Annuler les changements » = fermer en oubliant le brouillon.
 * - Téléphone (< 760 px) : plein écran, Annuler / Enregistrer en haut, onglets Modifier / Aperçu, barre au-dessus du
 *   clavier (`visualViewport`).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ClipboardEvent, KeyboardEvent, MouseEvent } from 'react'
import { RichText } from '../Math'
import type { MotDuCours } from '../../content/types'
import { resoudreLien } from '../../lib/lienChapitre'
import { lireFormule } from '../../lib/lectureFormules'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { analyserPlat, FORMULE, platDepuisRichText } from '../../lib/lisibiliteDirecte'
import type { Lisibilite, MotManuelTrouve } from '../../lib/lisibiliteDirecte'
import { analyser, atomeFormule, atomeLien, atomesColles, basculerGras, dollarOrphelin, motAutour, remplacer, serialiser, textePlat } from './modeleTexte'
import type { Atome } from './modeleTexte'
import { BoiteFormule, BoiteLien, erreurFormule, htmlFormule } from './Boites'
import type { ChoixLien } from './Boites'
import { ecrireBrouillon, lireBrouillon, messageErreur } from './donnees'

// ---------------------------------------------------------------------------------------------------------------
// DOM de la zone ↔ atomes
// ---------------------------------------------------------------------------------------------------------------

/** Espace sans chasse : garde une place pour le curseur avant / après un jeton (jamais enregistrée). */
const ZW = '\u200B'
const sansZw = (s: string) => s.replace(/\u200B/g, '')

function estJeton(n: Node): boolean {
  return n.nodeType === 1 && ((n as HTMLElement).dataset.tex !== undefined || (n as HTMLElement).dataset.lien !== undefined)
}

function creerJeton(a: Atome): HTMLElement {
  const s = document.createElement('span')
  s.contentEditable = 'false'
  if (a.t === 'f') {
    s.className = 'mc-jeton'
    s.dataset.tex = a.tex
    s.setAttribute('role', 'img')
    const lu = lireFormule(a.tex)
    s.setAttribute('aria-label', `Formule${lu ? ` : ${lu}` : ''}`)
    s.title = 'Modifier la formule'
    s.innerHTML = htmlFormule(a.tex)
  } else if (a.t === 'l') {
    s.className = 'mc-jeton mc-jeton-lien'
    s.dataset.lien = a.brut
    s.title = 'Modifier le lien'
    s.textContent = resoudreLien(a.reference, a.section, a.texte).texte
  }
  return s
}

function rendreDom(root: HTMLElement, atomes: Atome[]): void {
  root.replaceChildren()
  let i = 0
  let apresJeton = true
  while (i < atomes.length) {
    const a = atomes[i]
    if (a.t === 'c') {
      let run = ''
      const b = a.b
      while (i < atomes.length) {
        const x = atomes[i]
        if (x.t !== 'c' || x.b !== b) break
        run += x.ch
        i++
      }
      const t = document.createTextNode(run)
      if (b) {
        const s = document.createElement('strong')
        s.appendChild(t)
        root.appendChild(s)
      } else root.appendChild(t)
      apresJeton = false
    } else {
      if (apresJeton) root.appendChild(document.createTextNode(ZW))
      root.appendChild(creerJeton(a))
      apresJeton = true
      i++
    }
  }
  if (apresJeton && atomes.length > 0) root.appendChild(document.createTextNode(ZW))
}

function graisse(el: HTMLElement, avant: boolean): boolean {
  if (el.tagName === 'STRONG' || el.tagName === 'B') return true
  const fw = el.style?.fontWeight
  if (fw === 'bold' || Number(fw) >= 600) return true
  if (fw === 'normal' || (fw && Number(fw) < 600)) return false
  return avant
}

function lireDom(root: HTMLElement): Atome[] {
  const out: Atome[] = []
  const marcher = (n: Node, b: boolean) => {
    n.childNodes.forEach((c) => {
      if (c.nodeType === 3) {
        const d = (c as Text).data
        for (let i = 0; i < d.length; i++) {
          const ch = d[i]
          if (ch === ZW) continue
          out.push({ t: 'c', ch: ch === '\n' ? ' ' : ch, b })
        }
      } else if (c.nodeType === 1) {
        const el = c as HTMLElement
        // Formule TELLE QU'ÉCRITE (espaces compris : « $x^2 = $ un nombre… » existe dans le contenu).
        if (el.dataset.tex !== undefined) out.push({ t: 'f', tex: el.dataset.tex })
        else if (el.dataset.lien !== undefined) {
          const l = analyser(el.dataset.lien)[0]
          if (l && l.t === 'l') out.push(l)
        } else if (el.tagName !== 'BR') marcher(el, graisse(el, b))
      }
    })
  }
  marcher(root, false)
  return out
}

/** Le DOM a-t-il la forme que `rendreDom` produit (sinon on le refait : balises ajoutées par le navigateur…) ? */
function domNormal(root: HTMLElement): boolean {
  const enfants = Array.from(root.childNodes)
  for (let i = 0; i < enfants.length; i++) {
    const c = enfants[i]
    if (c.nodeType === 3) {
      if ((c as Text).data.includes('\n')) return false
      continue
    }
    if (c.nodeType !== 1) return false
    const el = c as HTMLElement
    if (estJeton(el)) {
      const avant = enfants[i - 1]
      const apres = enfants[i + 1]
      if (!avant || avant.nodeType !== 3 || !apres || apres.nodeType !== 3) return false
      continue
    }
    if (el.tagName !== 'STRONG' || el.attributes.length > 0) return false
    if (!Array.from(el.childNodes).every((x) => x.nodeType === 3)) return false
  }
  return true
}

function compter(n: Node): number {
  let k = 0
  n.childNodes.forEach((c) => {
    if (c.nodeType === 3) k += sansZw((c as Text).data).length
    else if (c.nodeType === 1) k += estJeton(c) ? 1 : compter(c)
  })
  return k
}

/** Position (en atomes) d'un point du DOM dans la zone, ou `null` s'il est ailleurs. */
function positionDe(root: HTMLElement, node: Node, offset: number): number | null {
  if (!root.contains(node)) return null
  const r = document.createRange()
  r.setStart(root, 0)
  try {
    r.setEnd(node, offset)
  } catch {
    return null
  }
  return compter(r.cloneContents())
}

function decalageReel(d: string, k: number): number {
  let n = 0
  for (let i = 0; i < d.length; i++) {
    if (d[i] === ZW) continue
    if (n === k) return i
    n++
  }
  return d.length
}

/** Point du DOM d'une position (en atomes). */
function pointDe(root: HTMLElement, index: number): { node: Node; offset: number } {
  let reste = index
  let res: { node: Node; offset: number } | null = null
  const marcher = (n: Node): boolean => {
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType === 3) {
        const d = (c as Text).data
        const long = sansZw(d).length
        if (reste <= long) {
          res = { node: c, offset: decalageReel(d, reste) }
          return true
        }
        reste -= long
      } else if (c.nodeType === 1) {
        if (estJeton(c)) {
          if (reste === 0) {
            res = { node: c.parentNode!, offset: Array.prototype.indexOf.call(c.parentNode!.childNodes, c) }
            return true
          }
          reste -= 1
        } else if (marcher(c)) return true
      }
    }
    return false
  }
  if (!marcher(root)) res = { node: root, offset: root.childNodes.length }
  return res!
}

function placer(root: HTMLElement, a: number, b = a): void {
  const sel = window.getSelection()
  if (!sel) return
  const p = pointDe(root, a)
  const q = pointDe(root, b)
  const r = document.createRange()
  r.setStart(p.node, p.offset)
  r.setEnd(q.node, q.offset)
  sel.removeAllRanges()
  sel.addRange(r)
}

function selectionDans(root: HTMLElement): [number, number] | null {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  const r = sel.getRangeAt(0)
  const a = positionDe(root, r.startContainer, r.startOffset)
  const b = positionDe(root, r.endContainer, r.endOffset)
  if (a === null || b === null) return null
  return [Math.min(a, b), Math.max(a, b)]
}

/** Soulignés ondulés (API CSS Custom Highlight) ; sans elle, le compteur seul. */
function surligner(root: HTMLElement | null, lis: Lisibilite | null): void {
  const reg = (globalThis.CSS as unknown as { highlights?: Map<string, unknown> })?.highlights
  const H = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight
  if (!reg || !H) return
  if (!root || !lis) {
    reg.delete('mc-longue')
    reg.delete('mc-manuel')
    return
  }
  const plage = (a: number, b: number) => {
    const p = pointDe(root, a)
    const q = pointDe(root, b)
    const r = document.createRange()
    r.setStart(p.node, p.offset)
    r.setEnd(q.node, q.offset)
    return r
  }
  try {
    reg.set('mc-longue', new H(...lis.longues.map((p) => plage(p.debut, p.fin))))
    reg.set('mc-manuel', new H(...lis.manuel.map((m) => plage(m.debut, m.fin))))
  } catch {
    /* plage impossible pendant une frappe : le prochain passage la refait */
  }
}

/** Formules d'un texte RichText. */
function formulesDe(t: string): string[] {
  return [...t.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])
}

// ---------------------------------------------------------------------------------------------------------------
// Composant
// ---------------------------------------------------------------------------------------------------------------

export interface PropsEditeur {
  /** Texte en vigueur (celui qu'on voit). */
  texte: string
  /** Clé du brouillon sur l'appareil. */
  brouillon: { niveau: string; slug: string; cible: string }
  titre: string
  contexte?: string
  lexique?: MotDuCours[]
  libelleEnregistrer?: string
  /** Paragraphe ajouté : part vide, ne peut pas être enregistré vide. */
  nouveau?: boolean
  enregistrer: (valeur: string) => Promise<void>
  fermer: () => void
  historique?: () => void
}

interface Entree {
  texte: string
  a: number
  b: number
  frappe: boolean
  t: number
}

type Boite = { type: 'formule'; tex: string; index: number | null; a: number; b: number } | { type: 'lien'; depart?: ChoixLien; index: number | null; a: number; b: number }

/** Accès de test (développement) : aller-retour DOM sans perte d'un texte. */
function allerRetourDom(texte: string): string {
  const el = document.createElement('span')
  rendreDom(el, analyser(texte))
  return serialiser(lireDom(el))
}
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __mcAllerRetour?: (t: string) => string }).__mcAllerRetour = allerRetourDom

export function Editeur(p: PropsEditeur) {
  const { niveau, slug, cible } = p.brouillon
  const depart = useMemo(() => {
    const b = lireBrouillon(niveau, slug, cible)
    return b !== null && b !== p.texte ? b : null
    // Lu une fois, à l'ouverture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [brouillonRetrouve, setBrouillonRetrouve] = useState(depart !== null)
  const zone = useRef<HTMLSpanElement>(null)
  const zoneCode = useRef<HTMLTextAreaElement>(null)
  const racine = useRef<HTMLSpanElement>(null)
  const atomes = useRef<Atome[]>(analyser(depart ?? p.texte))
  const [valeur, setValeur] = useState(() => depart ?? p.texte)
  const [code, setCode] = useState(false)
  const pile = useRef<Entree[]>([])
  const posRef = useRef(0)
  const [, rafraichir] = useState(0)
  const [boite, setBoite] = useState<Boite | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState(false)
  const [confirmer, setConfirmer] = useState<string | null>(null)
  const [abandon, setAbandon] = useState(false)
  const tel = useMediaQuery('(max-width: 759px)')
  const [onglet, setOnglet] = useState<'modifier' | 'apercu'>('modifier')
  const [conseils, setConseils] = useState(false)
  const selection = useRef<[number, number]>([0, 0])
  const monte = useRef(true)
  const compose = useRef(false)

  useEffect(() => {
    monte.current = true
    return () => {
      monte.current = false
    }
  }, [])

  const fin = () => atomes.current.length

  /** Sélection courante de la zone (gardée : un toucher sur un bouton la fait perdre au navigateur). */
  const sel = useCallback((): [number, number] => {
    const z = zone.current
    if (z) {
      const s = selectionDans(z)
      if (s) selection.current = s
    }
    const [a, b] = selection.current
    return [Math.min(a, fin()), Math.min(b, fin())]
  }, [])

  // Suivre la sélection pendant qu'elle est dans la zone.
  useEffect(() => {
    const suivre = () => {
      const z = zone.current
      if (!z) return
      const s = selectionDans(z)
      if (s) selection.current = s
    }
    document.addEventListener('selectionchange', suivre)
    return () => document.removeEventListener('selectionchange', suivre)
  }, [])

  const pousser = useCallback((frappe: boolean) => {
    const texte = serialiser(atomes.current)
    const [a, b] = selection.current
    const maintenant = Date.now()
    // Après « Annuler », une nouvelle saisie oublie ce qui suivait.
    const liste = pile.current.slice(0, posRef.current + 1)
    const dessus = liste[liste.length - 1]
    if (dessus && dessus.texte === texte) return
    if (frappe && dessus?.frappe && maintenant - dessus.t < 800 && liste.length > 1) liste[liste.length - 1] = { texte, a, b, frappe, t: maintenant }
    else liste.push({ texte, a, b, frappe, t: maintenant })
    pile.current = liste
    posRef.current = liste.length - 1
    rafraichir((n) => n + 1)
  }, [])

  /** Remplace le modèle, refait le DOM (sauf frappe déjà dans le DOM), place la sélection, garde l'historique. */
  const appliquer = useCallback(
    (nouveaux: Atome[], a: number, b: number, opts: { refaire?: boolean; frappe?: boolean } = {}) => {
      atomes.current = nouveaux
      const texte = serialiser(nouveaux)
      selection.current = [a, b]
      if (opts.refaire !== false && zone.current) {
        rendreDom(zone.current, nouveaux)
        zone.current.focus({ preventScroll: true })
        placer(zone.current, a, b)
      }
      setValeur(texte)
      pousser(!!opts.frappe)
    },
    [pousser],
  )

  // Premier affichage (et retour du mode « Code ») : DOM de la zone, focus, curseur à la fin.
  useLayoutEffect(() => {
    if (code) return
    const z = zone.current
    if (!z) return
    rendreDom(z, atomes.current)
    if (pile.current.length === 0) pile.current = [{ texte: serialiser(atomes.current), a: fin(), b: fin(), frappe: false, t: 0 }]
    z.focus({ preventScroll: true })
    placer(z, selection.current[0] || fin(), selection.current[1] || fin())
    // `code` seulement : la zone est refaite quand elle réapparaît.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  // Ouverture : la zone est amenée à l'écran.
  useEffect(() => {
    racine.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  // Frappe native : interdire les retours à la ligne, nos annuler / rétablir, la mise en forme du navigateur.
  useEffect(() => {
    const z = zone.current
    if (!z || code) return
    const avant = (e: InputEvent) => {
      const t = e.inputType
      if (t === 'insertParagraph' || t === 'insertLineBreak' || t.startsWith('format')) e.preventDefault()
      else if (t === 'historyUndo') {
        e.preventDefault()
        annulerRef.current()
      } else if (t === 'historyRedo') {
        e.preventDefault()
        retablirRef.current()
      }
    }
    z.addEventListener('beforeinput', avant)
    return () => z.removeEventListener('beforeinput', avant)
  }, [code])

  // Brouillon : gardé sur l'appareil tant que rien n'est enregistré.
  useEffect(() => {
    ecrireBrouillon(niveau, slug, cible, valeur !== p.texte && !(p.nouveau && !valeur.trim()) ? valeur : null)
  }, [valeur, niveau, slug, cible, p.texte, p.nouveau])

  // Lisibilité + soulignés.
  const lis = useMemo(
    () => analyserPlat(code ? platDepuisRichText(valeur) : textePlat(atomes.current, FORMULE), p.lexique ?? []),
    // `valeur` suit le modèle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [valeur, code, p.lexique],
  )
  useEffect(() => {
    surligner(code ? null : zone.current, code ? null : lis)
  }, [lis, code])
  useEffect(() => () => surligner(null, null), [])

  // Téléphone : plein écran, page bloquée dessous, hauteur suivie au-dessus du clavier.
  useEffect(() => {
    if (!tel) return
    const html = document.documentElement
    html.classList.add('mc-plein-ouvert')
    const vv = window.visualViewport
    const suivre = () => {
      const el = racine.current
      if (!el) return
      el.style.setProperty('--mc-hauteur', `${vv ? vv.height : window.innerHeight}px`)
      el.style.setProperty('--mc-haut', `${vv ? vv.offsetTop : 0}px`)
    }
    suivre()
    vv?.addEventListener('resize', suivre)
    vv?.addEventListener('scroll', suivre)
    return () => {
      html.classList.remove('mc-plein-ouvert')
      vv?.removeEventListener('resize', suivre)
      vv?.removeEventListener('scroll', suivre)
    }
  }, [tel])

  // ---------- actions ----------

  const restaurer = (e: Entree) => {
    atomes.current = analyser(e.texte)
    setValeur(e.texte)
    if (!code && zone.current) {
      rendreDom(zone.current, atomes.current)
      zone.current.focus({ preventScroll: true })
      placer(zone.current, Math.min(e.a, fin()), Math.min(e.b, fin()))
    }
  }
  const annuler = () => {
    if (posRef.current <= 0) return
    posRef.current--
    restaurer(pile.current[posRef.current])
    rafraichir((n) => n + 1)
  }
  const retablir = () => {
    if (posRef.current >= pile.current.length - 1) return
    posRef.current++
    restaurer(pile.current[posRef.current])
    rafraichir((n) => n + 1)
  }
  const annulerRef = useRef(annuler)
  const retablirRef = useRef(retablir)
  annulerRef.current = annuler
  retablirRef.current = retablir

  /** Mode « Code » : remplace la sélection du champ par `avant + sélection + apres`. */
  const entourerCode = (avant: string, apres: string, remplacement?: string) => {
    const t = zoneCode.current
    const v = valeur
    const a = t?.selectionStart ?? v.length
    const b = t?.selectionEnd ?? v.length
    const milieu = remplacement ?? v.slice(a, b)
    const nouveau = v.slice(0, a) + avant + milieu + apres + v.slice(b)
    changerCode(nouveau, false)
    requestAnimationFrame(() => {
      t?.focus()
      const k = a + avant.length + milieu.length + apres.length
      t?.setSelectionRange(k, k)
    })
  }

  const changerCode = (nouveau: string, frappe: boolean) => {
    atomes.current = analyser(nouveau)
    setValeur(nouveau)
    pousser(frappe)
  }

  const gras = () => {
    if (code) {
      const t = zoneCode.current
      if ((t?.selectionStart ?? 0) !== (t?.selectionEnd ?? 0)) entourerCode('**', '**')
      return
    }
    let [a, b] = sel()
    if (a === b) [a, b] = motAutour(atomes.current, a)
    if (a === b) return
    appliquer(basculerGras(atomes.current, a, b), a, b)
  }

  const ouvrirFormule = () => {
    if (code) {
      const t = zoneCode.current
      const a = t?.selectionStart ?? valeur.length
      const b = t?.selectionEnd ?? valeur.length
      setBoite({ type: 'formule', tex: valeur.slice(a, b).replace(/\$/g, ''), index: null, a, b })
      return
    }
    const [a, b] = sel()
    const x = atomes.current[a]
    if (b - a === 1 && x?.t === 'f') return setBoite({ type: 'formule', tex: x.tex, index: a, a, b })
    // Texte sélectionné (« x^2 » tapé à la main) : repris comme point de départ de la formule.
    const choisi = atomes.current.slice(a, b)
    const tex = choisi.every((c) => c.t === 'c') ? choisi.map((c) => (c as { ch: string }).ch).join('') : ''
    setBoite({ type: 'formule', tex, index: null, a, b })
  }

  const ouvrirLien = () => {
    if (code) {
      const t = zoneCode.current
      setBoite({ type: 'lien', index: null, a: t?.selectionStart ?? valeur.length, b: t?.selectionEnd ?? valeur.length })
      return
    }
    const [a, b] = sel()
    const x = atomes.current[a]
    if (b - a === 1 && x?.t === 'l') return setBoite({ type: 'lien', index: a, a, b, depart: { reference: x.reference, section: x.section, texte: x.texte } })
    setBoite({ type: 'lien', index: null, a, b })
  }

  const fermerBoite = () => {
    setBoite(null)
    requestAnimationFrame(() => {
      if (code) zoneCode.current?.focus()
      else if (zone.current) {
        zone.current.focus({ preventScroll: true })
        placer(zone.current, selection.current[0], selection.current[1])
      }
    })
  }

  const insererAtome = (x: Atome | null, bx: Boite) => {
    setBoite(null)
    if (code) {
      const t = zoneCode.current
      const v = valeur
      const morceau = x ? serialiser([x]) : ''
      const nouveau = v.slice(0, bx.a) + morceau + v.slice(bx.b)
      changerCode(nouveau, false)
      requestAnimationFrame(() => {
        t?.focus()
        t?.setSelectionRange(bx.a + morceau.length, bx.a + morceau.length)
      })
      return
    }
    const [a, b] = bx.index !== null ? [bx.index, bx.index + 1] : [bx.a, bx.b]
    const par = x ? [x] : []
    requestAnimationFrame(() => appliquer(remplacer(atomes.current, a, b, par), a + par.length, a + par.length))
  }

  const retirerLien = (bx: Boite) => {
    if (bx.index === null) return fermerBoite()
    const l = atomes.current[bx.index]
    if (!l || l.t !== 'l') return fermerBoite()
    const texte = resoudreLien(l.reference, l.section, l.texte).texte
    const chars: Atome[] = [...texte].map((ch) => ({ t: 'c', ch, b: false }))
    setBoite(null)
    requestAnimationFrame(() => appliquer(remplacer(atomes.current, bx.index!, bx.index! + 1, chars), bx.index! + chars.length, bx.index! + chars.length))
  }

  const basculerCode = () => {
    if (!code) {
      selection.current = sel()
      setCode(true)
      requestAnimationFrame(() => {
        const t = zoneCode.current
        if (!t) return
        t.focus()
        t.setSelectionRange(t.value.length, t.value.length)
      })
    } else {
      atomes.current = analyser(valeur)
      selection.current = [fin(), fin()]
      setCode(false)
    }
  }

  const remplacerMot = (m: MotManuelTrouve, par: string) => {
    const majuscule = /^\p{Lu}/u.test(m.ecrit)
    const mot = majuscule ? par.charAt(0).toUpperCase() + par.slice(1) : par
    if (code) {
      const k = valeur.indexOf(m.ecrit)
      if (k >= 0) changerCode(valeur.slice(0, k) + mot + valeur.slice(k + m.ecrit.length), false)
      return
    }
    const x = atomes.current[m.debut]
    const b = x?.t === 'c' ? x.b : false
    const chars: Atome[] = [...mot].map((ch) => ({ t: 'c', ch, b }))
    appliquer(remplacer(atomes.current, m.debut, m.fin, chars), m.debut + chars.length, m.debut + chars.length)
  }

  const montrer = (a: number, b: number) => {
    setOnglet('modifier')
    if (code || !zone.current) return
    requestAnimationFrame(() => {
      if (!zone.current) return
      zone.current.focus({ preventScroll: true })
      placer(zone.current, a, b)
      selection.current = [a, b]
    })
  }

  const fermerSansEnregistrer = (oublier: boolean) => {
    if (oublier) ecrireBrouillon(niveau, slug, cible, null)
    p.fermer()
  }

  const enregistrer = async (force = false) => {
    const v = valeur
    setErreur(null)
    if (!v.trim()) {
      setErreur(p.nouveau ? 'Écrivez d’abord le paragraphe.' : 'Le texte est vide. Pour retirer ce bloc aux élèves, utilisez « Masquer ce bloc ».')
      return
    }
    // Rien de changé : on ferme sans rien écrire (pas de version en plus, pas de question sur une formule du code).
    if (v === p.texte && !p.nouveau) {
      fermerSansEnregistrer(true)
      return
    }
    if (!force) {
      const fautes = formulesDe(v)
        .map((t) => erreurFormule(t))
        .filter((x): x is string => !!x)
      if (dollarOrphelin(v)) fautes.unshift('un signe « $ » seul : une formule n’est pas fermée')
      if (fautes.length) {
        setConfirmer(fautes.join(' ; '))
        return
      }
    }
    setConfirmer(null)
    setEnCours(true)
    try {
      await p.enregistrer(v)
      ecrireBrouillon(niveau, slug, cible, null)
      if (monte.current) p.fermer()
    } catch (e) {
      if (monte.current) setErreur(messageErreur(e))
    } finally {
      if (monte.current) setEnCours(false)
    }
  }

  // ---------- événements de la zone ----------

  const surSaisie = () => {
    const z = zone.current
    if (!z || compose.current) return
    const lu = lireDom(z)
    const s = selectionDans(z) ?? [lu.length, lu.length]
    if (!domNormal(z)) {
      atomes.current = lu
      rendreDom(z, lu)
      placer(z, s[0], s[1])
    }
    atomes.current = lu
    selection.current = s
    setValeur(serialiser(lu))
    pousser(true)
  }

  const surColler = (e: ClipboardEvent) => {
    e.preventDefault()
    const texte = e.clipboardData.getData('text/plain')
    if (!texte) return
    const [a, b] = sel()
    const par = atomesColles(texte)
    appliquer(remplacer(atomes.current, a, b, par), a + par.length, a + par.length)
  }

  const surCopier = (e: ClipboardEvent, couper: boolean) => {
    const [a, b] = sel()
    if (a === b) return
    e.preventDefault()
    e.clipboardData.setData('text/plain', serialiser(atomes.current.slice(a, b)))
    if (couper) appliquer(remplacer(atomes.current, a, b, []), a, a)
  }

  const surAppuiZone = (e: MouseEvent) => {
    const z = zone.current
    const j = (e.target as HTMLElement).closest?.('[data-tex], [data-lien]') as HTMLElement | null
    if (!z || !j || !z.contains(j)) return
    e.preventDefault()
    const index = positionDe(z, j.parentNode!, Array.prototype.indexOf.call(j.parentNode!.childNodes, j))
    if (index === null) return
    selection.current = [index, index + 1]
    const x = atomes.current[index]
    if (x?.t === 'f') setBoite({ type: 'formule', tex: x.tex, index, a: index, b: index + 1 })
    else if (x?.t === 'l') setBoite({ type: 'lien', index, a: index, b: index + 1, depart: { reference: x.reference, section: x.section, texte: x.texte } })
  }

  const touches = (e: KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey
    const k = e.key.toLowerCase()
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      fermerSansEnregistrer(false)
    } else if (mod && e.key === 'Enter') {
      e.preventDefault()
      void enregistrer()
    } else if (e.key === 'Enter' && (e.target as HTMLElement).closest('.mc-zone, .mc-zone-code')) {
      // Pas de paragraphe dans un texte : un retour à la ligne n'existerait pas pour l'élève.
      e.preventDefault()
    } else if (mod && k === 'b') {
      e.preventDefault()
      gras()
    } else if (mod && k === 'm') {
      e.preventDefault()
      ouvrirFormule()
    } else if (mod && k === 'k') {
      e.preventDefault()
      ouvrirLien()
    } else if (mod && k === 'z') {
      e.preventDefault()
      if (e.shiftKey) retablir()
      else annuler()
    } else if (mod && k === 'y') {
      e.preventDefault()
      retablir()
    }
  }

  // ---------- rendu ----------

  const change = valeur !== p.texte
  const nConseils = lis.longues.length + lis.manuel.length
  const libelle = p.libelleEnregistrer ?? 'Enregistrer'

  const barre = (
    <span className="mc-barre" role="toolbar" aria-label="Mise en forme">
      <button type="button" className="mc-outil" title="Gras (Ctrl + B)" aria-keyshortcuts="Control+B" onMouseDown={(e) => e.preventDefault()} onClick={gras}>
        <b aria-hidden="true">G</b>
        <span className="mc-outil-nom">Gras</span>
      </button>
      <button type="button" className="mc-outil" title="Formule (Ctrl + M)" aria-keyshortcuts="Control+M" onMouseDown={(e) => e.preventDefault()} onClick={ouvrirFormule}>
        <span aria-hidden="true" className="mc-outil-icone" dangerouslySetInnerHTML={{ __html: htmlFormule('\\sqrt{x}') }} />
        <span className="mc-outil-nom">Formule</span>
      </button>
      <button type="button" className="mc-outil" title="Lien vers un chapitre (Ctrl + K)" onMouseDown={(e) => e.preventDefault()} onClick={ouvrirLien}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
        <span className="mc-outil-nom">{tel ? 'Lien' : 'Lien vers un chapitre'}</span>
      </button>
      <span className="mc-separateur" aria-hidden="true" />
      <button type="button" className="mc-outil mc-outil-carre" aria-label="Annuler la frappe (Ctrl + Z)" title="Annuler la frappe (Ctrl + Z)" disabled={posRef.current <= 0} onMouseDown={(e) => e.preventDefault()} onClick={annuler}>
        <span aria-hidden="true">↶</span>
      </button>
      <button type="button" className="mc-outil mc-outil-carre" aria-label="Rétablir (Ctrl + Y)" title="Rétablir (Ctrl + Y)" disabled={posRef.current >= pile.current.length - 1} onMouseDown={(e) => e.preventDefault()} onClick={retablir}>
        <span aria-hidden="true">↷</span>
      </button>
      <label className="mc-bascule">
        <input type="checkbox" role="switch" checked={code} onChange={basculerCode} />
        <span>Code</span>
      </label>
    </span>
  )

  const compteur = (
    <span className="mc-lisibilite" aria-live="polite">
      <span className="mc-lis-tete">
        <span className="mc-lis-titre">Lisibilité — des conseils, rien n’est bloqué</span>
        <span className="mc-lis-compte">
          {lis.phrases.length} phrase{lis.phrases.length > 1 ? 's' : ''} · {lis.totalMots} mot{lis.totalMots > 1 ? 's' : ''}
        </span>
      </span>
      {lis.phrases.map((ph, i) =>
        ph.mots > 25 ? (
          <span key={`p${i}`} className="mc-lis-ligne mc-lis-longue">
            <span className="mc-lis-signe" aria-hidden="true">▲</span>
            <span className="mc-lis-texte">
              <b>
                Phrase {i + 1} : {ph.mots} mots
              </b>{' '}
              (conseil : 25 au plus). Coupez-la en deux phrases.
            </span>
            {!code && (
              <button type="button" className="mc-lis-action" onClick={() => montrer(ph.debut, ph.fin)}>
                Montrer
              </button>
            )}
          </span>
        ) : null,
      )}
      {lis.manuel.map((m, i) => (
        <span key={`m${i}`} className="mc-lis-ligne mc-lis-manuel">
          <span className="mc-lis-signe" aria-hidden="true">▲</span>
          <span className="mc-lis-texte">
            <b>Mot de manuel : « {m.ecrit} ».</b> Plus simple : {m.remplacer}.
          </span>
          {m.propositions.map((x) => (
            <button key={x} type="button" className="mc-lis-action" onClick={() => remplacerMot(m, x)}>
              Remplacer par « {x} »
            </button>
          ))}
        </span>
      ))}
      {nConseils === 0 && (
        <span className="mc-lis-ligne mc-lis-ok">
          <span className="mc-lis-signe" aria-hidden="true">✓</span>
          <span className="mc-lis-texte">Aucune phrase trop longue, aucun mot de manuel.</span>
        </span>
      )}
      {lis.motsCours.length > 0 && (
        <span className="mc-lis-ligne mc-lis-ok">
          <span className="mc-lis-signe" aria-hidden="true">✓</span>
          <span className="mc-lis-texte">
            Mots du cours repérés :{' '}
            {lis.motsCours.map((m, i) => (
              <span key={m}>
                {i > 0 && ', '}
                <b>{m}</b>
              </span>
            ))}
            . Ils seront soulignés pour les élèves.
          </span>
        </span>
      )}
    </span>
  )

  const zoneEdition = (
    <span className="mc-zone-cadre" hidden={tel && onglet === 'apercu'}>
      {code ? (
        <textarea
          ref={zoneCode}
          className="mc-zone-code"
          value={valeur}
          spellCheck={false}
          aria-label="Texte en mini-syntaxe (code)"
          rows={Math.max(3, Math.ceil(valeur.length / 60))}
          onChange={(e) => changerCode(e.target.value.replace(/\r?\n/g, ' '), true)}
        />
      ) : (
        <span
          ref={zone}
          className="mc-zone"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="false"
          aria-label={`Texte à corriger : ${p.titre}`}
          spellCheck
          lang="fr"
          onInput={surSaisie}
          onCompositionStart={() => (compose.current = true)}
          onCompositionEnd={() => {
            compose.current = false
            surSaisie()
          }}
          onPaste={surColler}
          onCopy={(e) => surCopier(e, false)}
          onCut={(e) => surCopier(e, true)}
          onDrop={(e) => e.preventDefault()}
          onMouseDown={surAppuiZone}
        />
      )}
    </span>
  )

  const apercu = (
    <span className="mc-apercu">
      <span className="mc-apercu-titre">Aperçu — ce que verront les élèves</span>
      <span className="mc-apercu-texte">
        <RichText text={valeur} />
      </span>
    </span>
  )

  const messages = (
    <>
      {brouillonRetrouve && (
        <span className="mc-info" role="status">
          Brouillon retrouvé sur cet appareil (pas encore enregistré).{' '}
          <button
            type="button"
            className="mc-lien"
            onClick={() => {
              setBrouillonRetrouve(false)
              appliquer(analyser(p.texte), p.texte.length, p.texte.length)
            }}
          >
            Repartir du texte en ligne
          </button>
        </span>
      )}
      {code && (
        <span className="mc-aide-code">
          <code>**…**</code> = gras · <code>$…$</code> = formule · <code>[[4e/statistique-descriptive#mediane-quartiles]]</code> = lien vers un point. Un seul
          paragraphe, sans retour à la ligne.
        </span>
      )}
      {confirmer && (
        <span className="mc-confirmer" role="alert">
          <span>Formule à vérifier : {confirmer}. Enregistrer quand même ?</span>
          <span className="mc-confirmer-actions">
            <button type="button" className="mc-bouton" onClick={() => setConfirmer(null)}>
              Corriger
            </button>
            <button type="button" className="mc-bouton mc-plein" onClick={() => void enregistrer(true)}>
              Enregistrer quand même
            </button>
          </span>
        </span>
      )}
      {erreur && (
        <span className="mc-erreur" role="alert">
          {erreur}
        </span>
      )}
    </>
  )

  return (
    <>
      <span ref={racine} className={`mc-editeur${tel ? ' mc-plein' : ''}`} role="group" aria-label={`Correction : ${p.titre}`} onKeyDown={touches}>
        {tel ? (
          <>
            <span className="mc-plein-tete">
              <button type="button" className="mc-bouton mc-sans-bord" onClick={() => (change ? setAbandon(true) : fermerSansEnregistrer(true))}>
                Annuler
              </button>
              <span className="mc-plein-titre">
                <span>{p.titre}</span>
                {p.contexte && <small>{p.contexte}</small>}
              </span>
              <button type="button" className="mc-bouton mc-plein" disabled={enCours} onClick={() => void enregistrer()}>
                {enCours ? '…' : libelle}
              </button>
            </span>
            {abandon && (
              <span className="mc-confirmer" role="alert">
                <span>Abandonner vos changements ? Rien ne sera enregistré.</span>
                <span className="mc-confirmer-actions">
                  <button type="button" className="mc-bouton" onClick={() => setAbandon(false)}>
                    Continuer
                  </button>
                  <button type="button" className="mc-bouton mc-rouge" onClick={() => fermerSansEnregistrer(true)}>
                    Abandonner
                  </button>
                </span>
              </span>
            )}
            <span className="mc-onglets">
              <span className="mc-onglets-paire" role="group" aria-label="Affichage">
                <button type="button" aria-pressed={onglet === 'modifier'} onClick={() => setOnglet('modifier')}>
                  Modifier
                </button>
                <button type="button" aria-pressed={onglet === 'apercu'} onClick={() => setOnglet('apercu')}>
                  Aperçu
                </button>
              </span>
              <button type="button" className={`mc-conseils${nConseils ? ' a-conseils' : ''}`} aria-expanded={conseils} onClick={() => setConseils((c) => !c)}>
                {nConseils ? `▲ ${nConseils} conseil${nConseils > 1 ? 's' : ''}` : '✓ Lisibilité'}
              </button>
            </span>
            <span className="mc-plein-corps">
              {messages}
              {zoneEdition}
              {conseils && onglet === 'modifier' && compteur}
              {onglet === 'apercu' && apercu}
              {p.historique && (
                <button type="button" className="mc-lien mc-lien-historique" onClick={p.historique}>
                  Historique de ce texte
                </button>
              )}
            </span>
            {barre}
          </>
        ) : (
          <>
            <span className="mc-cadre-edition">
              {barre}
              {messages}
              {zoneEdition}
              <span className="mc-pied">
                <span className="mc-pied-note">
                  {change ? 'Brouillon gardé sur cet appareil · rien n’est encore visible par les élèves' : 'Ctrl + Entrée : enregistrer · Échap : fermer'}
                  {p.historique && (
                    <button type="button" className="mc-lien mc-lien-historique-pied" onClick={p.historique}>
                      Historique de ce texte
                    </button>
                  )}
                </span>
                <button type="button" className="mc-bouton" onClick={() => fermerSansEnregistrer(true)}>
                  Annuler les changements
                </button>
                <button type="button" className="mc-bouton mc-plein" disabled={enCours} onClick={() => void enregistrer()}>
                  {enCours ? 'Enregistrement…' : libelle}
                </button>
              </span>
            </span>
            {compteur}
            {apercu}
          </>
        )}
      </span>
      {boite?.type === 'formule' && (
        <BoiteFormule
          tex={boite.tex}
          modifier={boite.index !== null}
          fermer={fermerBoite}
          retirer={() => insererAtome(null, boite)}
          valider={(tex) => insererAtome(atomeFormule(tex), boite)}
        />
      )}
      {boite?.type === 'lien' && (
        <BoiteLien
          depart={boite.depart}
          fermer={fermerBoite}
          retirer={boite.index !== null ? () => retirerLien(boite) : undefined}
          valider={(c) => insererAtome(atomeLien(c.reference, c.section, c.texte), boite)}
        />
      )}
    </>
  )
}
