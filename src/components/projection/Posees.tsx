import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { MathInline, ModeLiensChapitre, RichText } from '../Math'
import type { Role } from '../../lib/projection/diapos'
import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import {
  ancreDansZone,
  borneTaille,
  boiteForme,
  COULEURS_TEXTE,
  deplacerForme,
  estManuscrit,
  nomTaille,
  plusGrandeZoneLibre,
  pointeFleche,
  poigneesForme,
  renduTexte,
  retaillerForme,
  TAILLES_TEXTE,
  tailleSuivante,
} from '../../lib/projection/posees'
import type { Boite, Forme, Poignee, PoliceTexte, TexteTape } from '../../lib/projection/posees'
import { chargerPoliceManuscrite } from '../../lib/projection/policeManuscrite'
import { transfoPage, versEcran, versPage } from '../../lib/projection/vue'
import type { Transfo } from '../../lib/projection/vue'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { Pictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'
import { PageSymboles, useFamilleSymboles } from './PageSymboles'
import { insererSymbole } from '../../lib/projection/symboles'
import { HAUTEUR, LARGEUR } from './Scene'
import './ecran-blanc.css'
import { panneauChoixPagesOuvert } from './ChoixPages'
import './posees.css'
import { COULEURS_STYLO } from './BarreOutils'
import { ChoixCouleurs, ChoixStyleTrait, CurseurIntensite } from './ChoixStyles'
import { formeFermee, opaciteDe } from '../../lib/projection/stylesTrait'
import type { StyleTrait } from '../../lib/projection/stylesTrait'

/**
 * Outils des diapos (planche 5 de « projection 2 », sans le cache ni la loupe refusés) : texte tapé et formes POSÉS sur
 * une diapo ou une page blanche. Les formes sont peintes avec les traits (`peinture.ts`) ; ce calque-ci affiche les
 * textes (KaTeX) et, sans outil en main, permet de choisir un texte ou une forme (pointillé bleu), de le déplacer, de le
 * retailler par ses poignées, de le retirer (× ou Suppr), de rouvrir un texte (toucher deux fois, « Modifier »).
 * Sélection et éditeur LOCAUX à la fenêtre (deux écrans : la classe ne voit que ce qui est posé). Tout passe par le
 * magasin d'annotations : annuler (`noterModif`, `retirerEpingle`), conservation, deux écrans, export.
 */

type P = [number, number]
type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void

const estForme = (e: ElementAnnotation): e is Forme => e.genre === 'forme'
const estTexte = (e: ElementAnnotation): e is TexteTape => e.genre === 'texte'
const nouvelId = (id: string) => `${id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const copie = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T
const borne = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

/** Réglages du dernier texte posé (couleur, taille, formule) : repris au suivant, le temps de la séance. */
const derniers: { couleur: string; taille: number; formule: boolean; police: PoliceTexte } = { couleur: COULEURS_TEXTE[0].valeur, taille: TAILLES_TEXTE[1], formule: true, police: 'site' }
/** « Trait et remplissage » d'une forme choisie (15/12/2026) : ouvert ⁄ fermé, gardé le temps de la séance (rouvert d'office
 * à la forme suivante une fois ouvert). */
let reglagesFormeOuverts = false
/** Hauteurs (px à l'échelle 1) des réglages d'une forme : trait seul ; figure sans remplissage ; figure remplie (curseur). */
const HAUTEURS_REGLAGES = { ligne: 96, figure: 178, remplie: 250 }
const LARGEUR_REGLAGES = 356

/** Classe d'un texte posé : `manuscrite` = Caveat pour le texte simple (les formules restent en KaTeX). */
const classePolice = (t: Pick<TexteTape, 'police'>) => (estManuscrit(t) ? ' manuscrite' : '')

/** Rendu d'un texte tapé (écran, aperçu, export) : formule KaTeX ou phrase (mini-syntaxe du site, liens en texte seul). */
export function ContenuTexte({ t }: { t: Pick<TexteTape, 'saisie' | 'formule'> }) {
  const r = renduTexte(t)
  if (r.sorte === 'formule') return <MathInline tex={r.latex || '\\phantom{x}'} />
  // Une seule boîte en ligne : dans un parent `display: flex` (aperçu de l'éditeur, case d'un cadre), les morceaux de la
  // phrase deviendraient des éléments flex et les espaces entre eux disparaîtraient (« Soitf(x) »).
  return (
    <span className="contenu-phrase">
      <ModeLiensChapitre.Provider value="texte">
        <RichText text={r.texte || ' '} />
      </ModeLiensChapitre.Provider>
    </span>
  )
}

/** Textes posés d'une page pour l'export (calque d'étiquettes) : `garder` filtre (PowerPoint : les phrases sans formule
 * deviennent de vraies zones de texte, elles ne sont pas dans l'image). */
export function TextesExport({ elements, page, garder = () => true }: { elements: ElementAnnotation[]; page: PageBlanche | null; garder?: (t: TexteTape) => boolean }) {
  const t = transfoPage(page)
  return (
    <>
      {elements
        .filter(estTexte)
        .filter(garder)
        .map((x) => {
          const [left, top] = versEcran(t, [x.x, x.y])
          return (
            <div key={x.id} className={`posee-texte${classePolice(x)}`} style={{ left, top, color: x.couleur, fontSize: x.taille }}>
              <ContenuTexte t={x} />
            </div>
          )
        })}
    </>
  )
}

type Geste =
  | { g: 'deplacer'; id: string; depart: P; avant: ElementAnnotation; bouge: boolean }
  | { g: 'poignee'; id: string; poignee: Poignee | 'taille'; depart: P; avant: ElementAnnotation; bouge: boolean }

export function CalquePosees({
  annotations,
  page,
  blanche,
  outils,
  setOutils,
  echelle,
  versDiapo,
  role,
  idFenetre,
}: {
  annotations: MagasinAnnotations
  page: string
  blanche: PageBlanche | null
  outils: OutilsLocaux
  setOutils?: SetOutils
  echelle: number
  versDiapo: (cx: number, cy: number) => P
  role: Role
  idFenetre: string
}) {
  const [choisi, setChoisi] = useState<string | null>(null)
  const [edition, setEdition] = useState<string | null>(null)
  const [reglages, setReglagesEtat] = useState(reglagesFormeOuverts)
  const setReglages = (v: boolean) => {
    reglagesFormeOuverts = v
    setReglagesEtat(v)
  }
  const geste = useRef<Geste | null>(null)
  const dernierToucher = useRef<{ id: string; t: number } | null>(null)
  const refs = useRef(new Map<string, HTMLDivElement>())
  const calque = useRef<HTMLDivElement>(null)
  const [, setMesure] = useState(0)
  const t = transfoPage(blanche)
  const tRef = useRef<Transfo>(t)
  tRef.current = t
  const pageRef = useRef(page)
  pageRef.current = page
  const elements = annotations.pages.get(page) ?? []
  const formes = elements.filter(estForme)
  const textes = elements.filter(estTexte)
  const cible = Math.max(44, echelle > 0 ? 44 / echelle : 44)
  // Un outil en main (stylo, fluo, gomme, compas, forme), « Copier » ou l'éditeur : plus de sélection.
  const libre = !outils.stylo && !outils.copier && !outils.texte
  const choix = elements.find((e) => e.id === choisi && (estForme(e) || estTexte(e))) as Forme | TexteTape | undefined

  // Changement de page, outil pris, élément retiré (ici ou dans l'autre fenêtre) : la sélection part.
  useEffect(() => setChoisi(null), [page])
  useEffect(() => {
    if (!libre) setChoisi(null)
  }, [libre])
  useEffect(() => {
    if (choisi && !choix) setChoisi(null)
  }, [choisi, choix])
  // Éditeur fermé (bouton, T, Échap) : on n'édite plus rien.
  useEffect(() => {
    if (!outils.texte) setEdition(null)
  }, [outils.texte])
  // Taille mesurée d'un texte choisi (cadre, poignée) : relue après chaque rendu où elle a pu changer.
  useLayoutEffect(() => {
    if (choix && estTexte(choix)) setMesure((m) => m + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choix && estTexte(choix) ? `${choix.saisie}|${choix.taille}|${choix.formule}` : ''])

  // Texte manuscrit posé (ici, reçu de l'autre fenêtre, rechargé) : Caveat chargée à la demande, puis le cadre est remesuré.
  const avecManuscrit = textes.some(estManuscrit)
  useEffect(() => {
    if (!avecManuscrit) return
    let vivant = true
    void chargerPoliceManuscrite().then(() => vivant && setMesure((m) => m + 1))
    return () => {
      vivant = false
    }
  }, [avecManuscrit])

  // Clavier (sélection) : Échap = ne plus rien choisir, Suppr / Retour arrière = retirer (annulable). Capture : avant les
  // raccourcis de la projection (Retour arrière = diapo précédente, Échap = vue d'ensemble).
  useEffect(() => {
    if (!choisi) return
    const surTouche = (e: KeyboardEvent) => {
      if (panneauChoixPagesOuvert()) return
      const chemin = e.composedPath() as HTMLElement[]
      if (chemin.some((n) => n instanceof HTMLElement && n.matches?.('input, textarea, select, [contenteditable="true"]'))) return
      if (e.key === 'Escape') {
        e.stopPropagation()
        e.preventDefault()
        setChoisi(null)
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.stopPropagation()
        e.preventDefault()
        const el = annotations.liste(pageRef.current).find((x) => x.id === choisi)
        if (el) annotations.retirerEpingle(pageRef.current, el)
        setChoisi(null)
      }
    }
    window.addEventListener('keydown', surTouche, true)
    return () => window.removeEventListener('keydown', surTouche, true)
  }, [choisi, annotations])

  // Toucher ailleurs = ne plus rien choisir ; ce toucher-là ne fait pas « diapo suivante » (sauf sur un bouton).
  useEffect(() => {
    if (!choisi) return
    const surDown = (e: PointerEvent) => {
      const c = e.target as Element | null
      if (c?.closest?.('[data-posee]')) return
      setChoisi(null)
      if (c?.closest?.('button, a, input, select, textarea, .projection-barre, .diapo-atelier')) return
      const avaler = (ev: MouseEvent) => ev.stopPropagation()
      window.addEventListener('click', avaler, { capture: true, once: true })
      window.setTimeout(() => window.removeEventListener('click', avaler, true), 400)
    }
    window.addEventListener('pointerdown', surDown, true)
    return () => window.removeEventListener('pointerdown', surDown, true)
  }, [choisi])

  const ouvrirEdition = (id: string) => {
    setChoisi(null)
    setEdition(id)
    setOutils?.((o) => ({ ...o, texte: true, stylo: false, palette: false, nuancier: false, copier: false }))
  }

  const commencer = (e: React.PointerEvent, g: Geste) => {
    e.preventDefault()
    e.stopPropagation()
    geste.current = g
    const pid = e.pointerId
    const bouger = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return
      ev.preventDefault()
      continuer(versDiapo(ev.clientX, ev.clientY), ev.shiftKey || !!outils.reguliere)
    }
    const fin = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return
      window.removeEventListener('pointermove', bouger)
      window.removeEventListener('pointerup', fin)
      window.removeEventListener('pointercancel', fin)
      const g0 = geste.current
      geste.current = null
      // Simple toucher d'un texte (sans glisser) : deux fois de suite = le rouvrir.
      if (g0 && g0.g === 'deplacer' && !g0.bouge && estTexte(g0.avant)) {
        const avant = dernierToucher.current
        const maintenant = Date.now()
        if (avant && avant.id === g0.id && maintenant - avant.t < 450) {
          dernierToucher.current = null
          ouvrirEdition(g0.id)
        } else dernierToucher.current = { id: g0.id, t: maintenant }
      }
      const avaler = (c: MouseEvent) => c.stopPropagation()
      window.addEventListener('click', avaler, { capture: true, once: true })
      window.setTimeout(() => window.removeEventListener('click', avaler, true), 0)
    }
    window.addEventListener('pointermove', bouger, { passive: false })
    window.addEventListener('pointerup', fin)
    window.addEventListener('pointercancel', fin)
  }

  const continuer = (p: P, reguliere: boolean) => {
    const g = geste.current
    if (!g) return
    const [dx, dy] = [p[0] - g.depart[0], p[1] - g.depart[1]]
    if (!g.bouge && Math.hypot(dx, dy) * Math.max(echelle, 0.01) < 3) return
    if (!g.bouge) {
      g.bouge = true
      annotations.noterModif(pageRef.current, g.avant)
    }
    const tr = tRef.current
    const av = g.avant
    let nouveau: ElementAnnotation | null = null
    if (g.g === 'deplacer') {
      if (av.genre === 'forme') {
        const [a, b] = [versEcran(tr, [av.x0, av.y0]), versEcran(tr, [av.x1, av.y1])]
        const [p0, p1] = [versPage(tr, [a[0] + dx, a[1] + dy]), versPage(tr, [b[0] + dx, b[1] + dy])]
        nouveau = { ...av, ...deplacerForme({ x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] }, 0, 0) }
      } else if (av.genre === 'texte') {
        const [sx, sy] = versEcran(tr, [av.x, av.y])
        const [x, y] = versPage(tr, [borne(sx + dx, -20, LARGEUR - 40), borne(sy + dy, -10, HAUTEUR - 30)])
        nouveau = { ...av, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
      }
    } else if (av.genre === 'forme' && g.poignee !== 'taille') {
      // Retailler à l'écran (carré / cercle à l'écran), puis ramener dans la page.
      const ecran = { ...av, ...ptsEcran(av, tr) }
      const r = retaillerForme(ecran, g.poignee, p, reguliere)
      const [p0, p1] = [versPage(tr, [r.x0, r.y0]), versPage(tr, [r.x1, r.y1])]
      nouveau = { ...av, x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] }
    } else if (av.genre === 'texte') {
      // Poignée du texte : le coin haut gauche reste, la taille suit la distance au pointeur.
      const o = versEcran(tr, [av.x, av.y])
      const d0 = Math.max(10, Math.hypot(g.depart[0] - o[0], g.depart[1] - o[1]))
      const d1 = Math.hypot(p[0] - o[0], p[1] - o[1])
      nouveau = { ...av, taille: borneTaille(av.taille * (d1 / d0)) }
    }
    if (nouveau) annotations.remplacer(pageRef.current, nouveau)
  }

  const surObjet = (e: React.PointerEvent, el: Forme | TexteTape) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    setChoisi(el.id)
    commencer(e, { g: 'deplacer', id: el.id, depart: versDiapo(e.clientX, e.clientY), avant: copie(el), bouge: false })
  }
  const surPoignee = (e: React.PointerEvent, el: Forme | TexteTape, poignee: Poignee | 'taille') => {
    commencer(e, { g: 'poignee', id: el.id, poignee, depart: versDiapo(e.clientX, e.clientY), avant: copie(el), bouge: false })
  }
  const retirer = (el: Forme | TexteTape) => {
    annotations.retirerEpingle(pageRef.current, el)
    setChoisi(null)
  }
  /** Style du trait, remplissage, intensité d'une forme (15/12/2026) : une étape d'« Annuler » par choix (le curseur : par geste),
   * deux écrans, conservation, export ; trait continu ⁄ aucun remplissage = champs retirés (la forme d'avant). */
  const majForme = (f: Forme, p: { trait?: StyleTrait; remplissage?: string | null; opacite?: number }, noter = true) => {
    if (noter) annotations.noterModif(pageRef.current, f)
    const n: Forme = { ...f }
    if (p.trait !== undefined) {
      if (p.trait === 'continu') delete n.trait
      else n.trait = p.trait
    }
    if (p.remplissage === null) {
      delete n.remplissage
      delete n.opacite
    } else if (p.remplissage !== undefined) n.remplissage = p.remplissage
    if (p.opacite !== undefined) n.opacite = Math.round(p.opacite * 100) / 100
    annotations.remplacer(pageRef.current, n)
  }

  // ---------- cadre, poignées et petite barre de l'élément choisi ----------
  let selection: React.ReactNode = null
  if (choix && libre) {
    const marge = 8
    let boite: { x: number; y: number; w: number; h: number }
    let poignees: { p: Poignee | 'taille'; x: number; y: number }[]
    if (choix.genre === 'forme') {
      const ec = ptsEcran(choix, t)
      const b = boiteForme(ec)
      const e2 = (choix.epaisseur * t.s) / 2
      boite = { x: b.x - e2, y: b.y - e2, w: b.w + 2 * e2, h: b.h + 2 * e2 }
      poignees = poigneesForme({ ...choix, ...ec })
    } else {
      const [sx, sy] = versEcran(t, [choix.x, choix.y])
      const n = refs.current.get(choix.id)
      boite = { x: sx, y: sy, w: n?.offsetWidth ?? choix.taille * 4, h: n?.offsetHeight ?? choix.taille * 1.4 }
      poignees = [{ p: 'taille', x: sx + boite.w, y: sy + boite.h }]
    }
    const haut = boite.y - marge - cible - 10 >= 4
    const barreY = haut ? boite.y - marge - cible - 10 : Math.min(HAUTEUR - cible - 12, boite.y + boite.h + marge + 10)
    const nom = choix.genre === 'texte' ? 'Texte posé' : 'Forme posée'
    // Largeur estimée de la petite barre (bord droit de la scène) : une forme a aussi « Trait, fond » (15/12/2026).
    const largeurBarre = choix.genre === 'forme' ? 4.6 * cible + 24 : 3 * cible + 24
    selection = (
      <>
        <div className="objet-cadre posee-cadre" style={{ left: boite.x - marge, top: boite.y - marge, width: boite.w + 2 * marge, height: boite.h + 2 * marge }} />
        {poignees.map((q) => (
          <span
            key={q.p}
            className="objet-poignee posee-poignee projection-interactif"
            data-posee=""
            data-poignee={q.p}
            role="slider"
            aria-label={q.p === 'taille' ? 'Agrandir ou réduire le texte' : q.p === 'a' || q.p === 'b' ? 'Déplacer cette extrémité' : 'Retailler la forme'}
            aria-valuenow={q.p === 'taille' && choix.genre === 'texte' ? Math.round(choix.taille) : undefined}
            title={q.p === 'taille' ? 'Agrandir ou réduire' : 'Retailler (Maj : carré, cercle, 45°)'}
            style={{ left: q.x, top: q.y, cursor: q.p === 'a' || q.p === 'b' ? 'move' : q.p === 'no' || q.p === 'se' || q.p === 'taille' ? 'nwse-resize' : 'nesw-resize' }}
            onPointerDown={(e) => surPoignee(e, choix, q.p)}
            onClick={(e) => e.stopPropagation()}
          />
        ))}
        <div
          className="objet-barre posee-barre projection-interactif"
          data-posee=""
          role="toolbar"
          aria-label={nom}
          style={{ left: borne(boite.x - marge, 4, LARGEUR - largeurBarre), top: barreY }}
          onClick={(e) => e.stopPropagation()}
        >
          {choix.genre === 'forme' && (
            <button
              type="button"
              className={`objet-bouton posee-style${reglages ? ' actif' : ''}`}
              aria-expanded={reglages}
              aria-controls={`${idFenetre}-reglages-forme`}
              aria-label={formeFermee(choix.forme) ? 'Trait et remplissage de la forme' : 'Style du trait de la forme'}
              title={formeFermee(choix.forme) ? 'Trait (continu, discontinu…) et remplissage' : 'Trait : continu, discontinu, pointillé…'}
              onClick={() => setReglages(!reglages)}
            >
              <svg width={Math.round(cible * 0.5)} height={Math.round(cible * 0.5)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M3 12h5M11 12h5M19 12h2" />
                <path d="M3 18h.01M7.5 18h.01M12 18h.01M16.5 18h.01M21 18h.01" strokeWidth="3" />
              </svg>
              {formeFermee(choix.forme) ? 'Trait, fond' : 'Trait'}
            </button>
          )}
          {choix.genre === 'texte' && (
            <button type="button" className="objet-bouton" title="Modifier le texte (ou toucher deux fois le texte)" onClick={() => ouvrirEdition(choix.id)}>
              <PictoBlanc nom="texte" taille={Math.round(cible * 0.42)} /> Modifier
            </button>
          )}
          <button type="button" className="objet-bouton objet-retirer" aria-label={choix.genre === 'texte' ? 'Retirer ce texte' : 'Retirer cette forme'} title="Retirer (Suppr ; Ctrl+Z pour le remettre)" onClick={() => retirer(choix)}>
            <Pictogramme nom="fermer" taille={Math.round(cible * 0.42)} />
          </button>
        </div>
        {choix.genre === 'forme' && reglages && (() => {
          const f = choix
          const k = cible / 44
          const fermee = formeFermee(f.forme)
          const H = (fermee ? (f.remplissage ? HAUTEURS_REGLAGES.remplie : HAUTEURS_REGLAGES.figure) : HAUTEURS_REGLAGES.ligne) * k
          const W = LARGEUR_REGLAGES * k
          const hBarre = cible + 10
          // Place des réglages : au-dessus ⁄ au-dessous de la petite barre, sous ⁄ sur la forme, à droite ⁄ à gauche — jamais sur la
          // forme ni sur la barre si une place libre existe (la forme reste visible pendant le choix).
          const x0 = borne(boite.x - marge, 4, LARGEUR - W - 4)
          const yCote = borne(boite.y - marge, 4, HAUTEUR - H - 4)
          const barre = { x: borne(boite.x - marge, 4, LARGEUR - largeurBarre), y: barreY, w: largeurBarre, h: hBarre }
          const forme = { x: boite.x - marge, y: boite.y - marge, w: boite.w + 2 * marge, h: boite.h + 2 * marge }
          const candidats: P[] = [
            [x0, barreY - 6 - H],
            [x0, barreY + hBarre + 6],
            [x0, boite.y + boite.h + marge + 10],
            [x0, boite.y - marge - 10 - H],
            [boite.x + boite.w + marge + 10, yCote],
            [boite.x - marge - 10 - W, yCote],
          ]
          const touche = (a: Boite, [x, y]: P) => x < a.x + a.w && a.x < x + W && y < a.y + a.h && a.y < y + H
          const dedans = ([x, y]: P) => x >= 4 && x + W <= LARGEUR - 4 && y >= 4 && y + H <= HAUTEUR - 4
          const [rx, ry] = candidats.find((c) => dedans(c) && !touche(forme, c) && !touche(barre, c)) ?? candidats.find((c) => dedans(c) && !touche(barre, c)) ?? [x0, borne(candidats[1][1], 4, HAUTEUR - H - 4)]
          // Couleurs du fond : celles du stylo, et celle du trait de la forme si elle vient du nuancier.
          const fonds = COULEURS_STYLO.some((c) => c.valeur.toLowerCase() === f.couleur.toLowerCase()) ? COULEURS_STYLO : [...COULEURS_STYLO, { valeur: f.couleur, nom: 'Couleur du trait' }]
          return (
            <div
              id={`${idFenetre}-reglages-forme`}
              className="posee-reglages choix-styles projection-interactif"
              data-posee=""
              role="group"
              aria-label={fermee ? 'Trait et remplissage de la forme' : 'Style du trait de la forme'}
              style={{ left: rx, top: ry, ['--k' as string]: k }}
              onClick={(e) => e.stopPropagation()}
            >
              <ChoixStyleTrait valeur={f.trait} couleur={f.couleur} choisir={(st) => st !== (f.trait ?? 'continu') && majForme(f, { trait: st })} />
              {fermee && (
                <ChoixCouleurs
                  couleurs={fonds}
                  valeur={f.remplissage}
                  aucune="Aucun"
                  etiquette="Remplissage"
                  choisir={(c) => {
                    if ((c ?? null) === (f.remplissage ?? null)) return
                    majForme(f, { remplissage: c ?? null })
                  }}
                />
              )}
              {fermee && f.remplissage && (
                <CurseurIntensite
                  opacite={f.opacite}
                  debut={() => annotations.noterModif(pageRef.current, f)}
                  fin={() => {}}
                  changer={(o) => {
                    const actuelle = annotations.liste(pageRef.current).find((x) => x.id === f.id)
                    if (actuelle && actuelle.genre === 'forme' && Math.abs(opaciteDe(actuelle.opacite) - o) > 1e-9) majForme(actuelle, { opacite: o }, false)
                  }}
                />
              )}
            </div>
          )
        })()}
      </>
    )
  }

  const enEdition = outils.texte ? (edition ? textes.find((x) => x.id === edition) ?? null : null) : null
  const sw = Math.max(30 / Math.max(echelle, 0.01), 18)

  return (
    <div ref={calque} className="calque-posees" data-libre={libre ? '' : undefined} style={{ ['--cible' as string]: `${cible}px` }}>
      {/* Formes : zones de toucher transparentes le long du trait (la forme elle-même est peinte avec les traits). */}
      {libre && formes.length > 0 && (
        <svg className="posee-touchers" width={LARGEUR} height={HAUTEUR} viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} aria-hidden="true">
          {formes.map((f) => (
            <ToucherForme key={f.id} f={f} t={t} largeur={Math.max(sw, f.epaisseur * t.s + 16)} choisie={f.id === choisi} surDown={(e) => surObjet(e, f)} />
          ))}
        </svg>
      )}
      {textes.map((x) => {
        if (enEdition?.id === x.id) return null
        const [left, top] = versEcran(t, [x.x, x.y])
        return (
          <div
            key={x.id}
            ref={(n) => {
              if (n) refs.current.set(x.id, n)
              else refs.current.delete(x.id)
            }}
            className={`posee-texte projection-interactif${classePolice(x)}${x.id === choisi ? ' choisi' : ''}`}
            data-posee=""
            data-texte-id={x.id}
            data-tex={texDe(x)}
            style={{ left, top, color: x.couleur, fontSize: x.taille }}
            title={libre ? 'Glisser pour déplacer · toucher deux fois pour modifier' : undefined}
            onPointerDown={(e) => libre && surObjet(e, x)}
            onDoubleClick={() => libre && ouvrirEdition(x.id)}
            onClick={(e) => e.stopPropagation()}
          >
            <ContenuTexte t={x} />
          </div>
        )
      })}
      {selection}
      {outils.texte && (
        <EditeurTexte
          key={edition ?? 'nouveau'}
          existant={enEdition}
          t={t}
          echelle={echelle}
          cible={cible}
          versDiapo={versDiapo}
          ancreDepart={(taille, largeur, hauteur) => ancreLibre(calque.current, elements, t, versDiapo, taille, largeur, hauteur) ?? ancreSecours(textes, t)}
          poser={(v, ancre) => {
            const cle = pageRef.current
            if (enEdition) {
              if (!v.saisie.trim()) {
                annotations.retirerEpingle(cle, enEdition)
              } else {
                annotations.noterModif(cle, enEdition)
                const [x, y] = versPage(tRef.current, ancre)
                annotations.remplacer(cle, { ...enEdition, ...v, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })
                setChoisi(enEdition.id)
              }
            } else if (v.saisie.trim()) {
              const [x, y] = versPage(tRef.current, ancre)
              const id = nouvelId(idFenetre)
              annotations.ajouter(cle, { genre: 'texte', id, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, ...v })
              setChoisi(id)
            }
            Object.assign(derniers, { couleur: v.couleur, taille: v.taille, formule: v.formule, police: v.police ?? 'site' })
            setOutils?.((o) => ({ ...o, texte: false }))
          }}
          fermer={() => setOutils?.((o) => ({ ...o, texte: false }))}
          role={role}
        />
      )}
    </div>
  )
}

/** LaTeX rendu (formule) ou texte de la phrase : attribut `data-tex` (vérifications). */
const texDe = (x: TexteTape) => {
  const r = renduTexte(x)
  return r.sorte === 'formule' ? r.latex : r.texte
}

/** Extrémités d'une forme à l'écran. */
function ptsEcran(f: Pick<Forme, 'x0' | 'y0' | 'x1' | 'y1'>, t: Transfo) {
  const [a, b] = [versEcran(t, [f.x0, f.y0]), versEcran(t, [f.x1, f.y1])]
  return { x0: a[0], y0: a[1], x1: b[0], y1: b[1] }
}

/**
 * Place d'un nouveau texte (correctif P5) : dans la plus grande zone LIBRE de la scène — mesurée sur les boîtes des
 * textes, formules et figures de la diapo, des annotations déjà là (textes posés, épingles, formes, traits) et des
 * boutons qui couvrent la scène (pastille, barres), au-dessus de la barre du bas. null : rien à mesurer.
 */
function ancreLibre(calque: HTMLElement | null, elements: ElementAnnotation[], t: Transfo, versDiapo: (cx: number, cy: number) => P, taille: number, largeur = 0, hauteur = 0): P | null {
  const scene = calque?.closest('.projection-scene-diapo')
  if (!scene) return null
  const obstacles: Boite[] = []
  const ajouterRect = (r: DOMRect) => {
    if (r.width < 1 || r.height < 1) return
    const [x0, y0] = versDiapo(r.left, r.top)
    const [x1, y1] = versDiapo(r.right, r.bottom)
    const [w, h] = [Math.abs(x1 - x0), Math.abs(y1 - y0)]
    // Fond (quadrillage, repère, scène 3D, canvas des traits) : couvre toute la scène, ce n'est pas un obstacle.
    if (w > LARGEUR * 0.8 && h > HAUTEUR * 0.8) return
    obstacles.push({ x: Math.min(x0, x1), y: Math.min(y0, y1), w, h })
  }
  const ajouterPage = (x0: number, y0: number, x1: number, y1: number, marge: number) => {
    const [a, b] = [versEcran(t, [x0, y0]), versEcran(t, [x1, y1])]
    obstacles.push({ x: Math.min(a[0], b[0]) - marge, y: Math.min(a[1], b[1]) - marge, w: Math.abs(b[0] - a[0]) + 2 * marge, h: Math.abs(b[1] - a[1]) + 2 * marge })
  }
  // Contenu de la diapo (ou de la page d'exercice, des objets d'une page blanche, des épingles) : chaque ligne de texte
  // (Range), formules, images, figures, ateliers — hors calque des textes posés (ajoutés ci-dessous).
  const horsCalques = (n: Node) => !(n instanceof Element ? n : n.parentElement)?.closest('.calque-posees')
  const parcours = document.createTreeWalker(scene, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent?.trim() && horsCalques(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) })
  const plage = document.createRange()
  for (let n = parcours.nextNode(); n; n = parcours.nextNode()) {
    plage.selectNodeContents(n)
    for (const r of Array.from(plage.getClientRects())) ajouterRect(r)
  }
  scene.querySelectorAll('img, svg, canvas, video, iframe, .katex, .diapo-atelier').forEach((e) => horsCalques(e) && ajouterRect(e.getBoundingClientRect()))
  // Annotations déjà là.
  scene.querySelectorAll('.posee-texte:not(.apercu)').forEach((e) => ajouterRect(e.getBoundingClientRect()))
  for (const e of elements) {
    if (e.genre === 'forme') ajouterPage(e.x0, e.y0, e.x1, e.y1, e.epaisseur)
    else if ((e.genre === undefined || e.genre === 'trait') && !e.gomme && e.points.length) {
      const xs = e.points.map((q) => q[0])
      const ys = e.points.map((q) => q[1])
      ajouterPage(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (e.epaisseur ?? 5) / 2)
    } else if (e.genre === 'arc') ajouterPage(e.cx - e.r, e.cy - (e.ry ?? e.r), e.cx + e.r, e.cy + (e.ry ?? e.r), 4)
  }
  // Boutons posés sur la scène (pastille du stylo, petite barre de l'écran blanc, barre du bas).
  document.querySelectorAll('.projection-pastille, .projection-colonne, .projection-blanc-barre, .projection-barre, .traceur-bande').forEach((e) => ajouterRect(e.getBoundingClientRect()))
  const zone = plusGrandeZoneLibre(obstacles, { x: 16, y: 12, w: LARGEUR - 32, h: HAUTEUR - 12 - 72 }, { minL: Math.max(320, largeur + 24), minH: Math.max(taille * 1.3, hauteur) + 24 })
  if (!zone) return null
  // Aucune zone assez large (diapo pleine) : le texte reste au moins entier sur la scène.
  const [x, y] = ancreDansZone(zone)
  return [Math.max(8, Math.min(x, LARGEUR - 8 - largeur)), Math.max(8, Math.min(y, HAUTEUR - 72 - Math.max(taille * 1.3, hauteur)))]
}

/** Place de secours (rien de mesurable) : en bas à gauche, empilé vers le haut, jamais sur un autre texte. */
function ancreSecours(textes: TexteTape[], t: Transfo): P {
  const pris = textes.map((x) => versEcran(t, [x.x, x.y])).filter(([x]) => Math.abs(x - 120) < 60)
  let y = 560
  while (y > 80 && pris.some(([, py]) => Math.abs(py - y) < 56)) y -= 64
  return [120, y]
}

function ToucherForme({ f, t, largeur, choisie, surDown }: { f: Forme; t: Transfo; largeur: number; choisie: boolean; surDown: (e: React.PointerEvent) => void }) {
  const e = ptsEcran(f, t)
  const b = boiteForme(e)
  // Figure remplie (15/12/2026) : on la choisit aussi en touchant son intérieur ; sans remplissage, seulement par son trait.
  const remplie = !!f.remplissage && (f.forme === 'rectangle' || f.forme === 'ellipse')
  const props = {
    className: `posee-toucher projection-interactif${choisie ? ' choisie' : ''}${remplie ? ' remplie' : ''}`,
    'data-posee': '',
    'data-forme-id': f.id,
    fill: remplie ? 'transparent' : 'none',
    stroke: 'transparent',
    strokeWidth: largeur,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    onPointerDown: surDown,
    onClick: (ev: React.MouseEvent) => ev.stopPropagation(),
  }
  if (f.forme === 'rectangle') return <rect x={b.x} y={b.y} width={b.w} height={b.h} {...props} />
  if (f.forme === 'ellipse') return <ellipse cx={b.x + b.w / 2} cy={b.y + b.h / 2} rx={Math.max(0.5, b.w / 2)} ry={Math.max(0.5, b.h / 2)} {...props} />
  const pts = [`M${e.x0} ${e.y0}L${e.x1} ${e.y1}`]
  if (f.forme === 'fleche') {
    const [g, d] = pointeFleche(e, f.epaisseur * t.s)
    pts.push(`M${g[0]} ${g[1]}L${e.x1} ${e.y1}L${d[0]} ${d[1]}`)
  }
  return <path d={pts.join('')} {...props} />
}

/**
 * Éditeur du texte tapé (maquette 3 de la planche 5) : une case (saisie JAMAIS filtrée, `type="text"`, pas d'`inputMode`)
 * et « Poser » ; aperçu KaTeX ; trois couleurs ; « A+ » (taille suivante) ; bascule « Formule ». Le texte apparaît en
 * direct, en pointillé, là où il sera posé ; toucher la diapo l'y déplace. Entrée = poser, Échap = fermer.
 */
function EditeurTexte({
  existant,
  t,
  echelle,
  cible,
  versDiapo,
  ancreDepart,
  poser,
  fermer,
  role,
}: {
  existant: TexteTape | null
  t: Transfo
  echelle: number
  cible: number
  versDiapo: (cx: number, cy: number) => P
  ancreDepart: (taille: number, largeur: number, hauteur: number) => P
  poser: (v: Pick<TexteTape, 'saisie' | 'formule' | 'couleur' | 'taille' | 'police'>, ancre: P) => void
  fermer: () => void
  role: Role
}) {
  const [saisie, setSaisie] = useState(existant?.saisie ?? '')
  const [formule, setFormule] = useState(existant?.formule ?? derniers.formule)
  const [couleur, setCouleur] = useState(existant?.couleur ?? derniers.couleur)
  const [taille, setTaille] = useState(existant?.taille ?? derniers.taille)
  const [police, setPolice] = useState<PoliceTexte>(existant ? (existant.police ?? 'site') : derniers.police)
  const [ancre, setAncre] = useState<P>(() => (existant ? versEcran(t, [existant.x, existant.y]) : ancreDepart(taille, 0, 0)))
  // Place choisie d'office (nouveau texte, diapo pas encore touchée) : revue quand l'aperçu grandit (saisie, A+, police),
  // pour qu'il tienne dans une zone libre assez large.
  const auto = useRef(!existant)
  const champ = useRef<HTMLInputElement>(null)
  const idPolice = useId()
  const apercu = useRef<HTMLDivElement>(null)
  const panneau = useRef<HTMLDivElement>(null)
  // Page « Symboles » (13/12/2026, la même que les petits claviers et l'éditeur du cadre) : locale à la fenêtre.
  const [symboles, setSymboles] = useState(false)
  const [famille, setFamille] = useFamilleSymboles()
  const [hApercu, setHApercu] = useState(taille * 1.4)
  const [taillePanneau, setTaillePanneau] = useState<[number, number]>([600, 150])
  useEffect(() => {
    // Focus tout de suite (souris, clavier) : on tape sans cliquer dans la case. Au doigt, le clavier virtuel s'ouvre aussi.
    if (document.hasFocus()) champ.current?.focus({ preventScroll: true })
  }, [])
  useLayoutEffect(() => {
    if (apercu.current) setHApercu(apercu.current.offsetHeight)
    if (auto.current && apercu.current && saisie.trim()) {
      const [nx, ny] = ancreDepart(taille, apercu.current.offsetWidth, apercu.current.offsetHeight)
      setAncre((a) => (a[0] === nx && a[1] === ny ? a : [nx, ny]))
    }
    if (panneau.current) setTaillePanneau([panneau.current.offsetWidth, panneau.current.offsetHeight])
  }, [saisie, taille, formule, police, symboles])
  // « Manuscrite » : Caveat chargée seulement à ce moment-là (puis l'aperçu est remesuré).
  const [, setPolicePrete] = useState(0)
  useEffect(() => {
    if (police !== 'manuscrite') return
    let vivant = true
    void chargerPoliceManuscrite().then(() => vivant && setPolicePrete((k) => k + 1))
    return () => {
      vivant = false
    }
  }, [police])
  const valeur: Pick<TexteTape, 'saisie' | 'formule' | 'couleur' | 'taille' | 'police'> = { saisie, formule, couleur, taille, police }
  // Panneau à l'échelle : jamais plus petit qu'à 80 % de la taille réelle dans la vue réduite du professeur.
  const z = borne(0.8 / Math.max(echelle, 0.01), 1, 2.2)
  const [w, h] = [taillePanneau[0] * z, taillePanneau[1] * z]
  const bas = 76 / Math.max(echelle, 0.01)
  const dessous = ancre[1] + hApercu + 14
  const top = dessous + h <= HAUTEUR - bas ? dessous : Math.max(6, ancre[1] - 14 - h)
  const left = borne(ancre[0], 6, LARGEUR - w - 6)
  const nomCouleur = COULEURS_TEXTE.find((c) => c.valeur === couleur)?.nom.toLowerCase() ?? 'choisie'
  return (
    <>
      {/* Toucher la diapo : le texte sera posé là. */}
      <div
        className="posee-ancrage projection-interactif"
        data-posee=""
        aria-hidden="true"
        onPointerDown={(e) => {
          e.preventDefault()
          e.stopPropagation()
          const p = versDiapo(e.clientX, e.clientY)
          auto.current = false
          setAncre([Math.round(p[0]), Math.round(p[1] - hApercu / 2)])
          if (e.pointerType !== 'touch') window.setTimeout(() => champ.current?.focus({ preventScroll: true }), 0)
        }}
        onClick={(e) => e.stopPropagation()}
      />
      <div ref={apercu} className={`posee-texte apercu${classePolice(valeur)}`} data-posee="" style={{ left: ancre[0], top: ancre[1], color: couleur, fontSize: taille }} aria-hidden="true">
        {saisie.trim() ? <ContenuTexte t={valeur} /> : <span className="posee-vide">Texte ou formule</span>}
      </div>
      <div
        ref={panneau}
        className="posee-editeur projection-interactif"
        data-posee=""
        role="dialog"
        aria-label={existant ? 'Modifier le texte posé' : 'Poser un texte ou une formule'}
        style={{ left, top, transform: z !== 1 ? `scale(${z})` : undefined, ['--cible' as string]: `${Math.max(44, cible / z)}px` }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="posee-editeur-ligne">
          <input
            ref={champ}
            type="text"
            className="posee-champ"
            value={saisie}
            aria-label={formule ? 'Formule à poser' : 'Texte à poser'}
            placeholder={formule ? 'ex. : f(x) = (x-1)^2 - 4' : 'ex. : forme canonique : $a(x-p)^2+q$'}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => setSaisie(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.stopPropagation()
                poser(valeur, ancre)
              } else if (e.key === 'Escape') {
                e.preventDefault()
                e.stopPropagation()
                fermer()
              }
            }}
          />
          <button type="button" className="posee-poser" onClick={() => poser(valeur, ancre)}>
            {existant ? 'Valider' : 'Poser'}
          </button>
        </div>
        <div className="posee-editeur-ligne">
          <div className={`posee-apercu-case${classePolice(valeur)}`} aria-live="polite" style={{ color: couleur }}>
            {saisie.trim() ? <ContenuTexte t={valeur} /> : <span className="posee-vide">aperçu</span>}
          </div>
          <div className="posee-couleurs" role="radiogroup" aria-label="Couleur du texte">
            {COULEURS_TEXTE.map((c) => (
              <button
                key={c.valeur}
                type="button"
                role="radio"
                aria-checked={couleur === c.valeur}
                className={`posee-couleur${couleur === c.valeur ? ' actif' : ''}`}
                style={{ ['--c' as string]: c.valeur }}
                aria-label={c.nom}
                title={c.nom}
                onClick={() => setCouleur(c.valeur)}
              />
            ))}
          </div>
          <button type="button" className="posee-bouton" aria-label={`Taille suivante (taille ${nomTaille(taille)})`} title={`Taille : ${nomTaille(taille)} — toucher pour la suivante`} onClick={() => setTaille((x) => tailleSuivante(x))}>
            A+
          </button>
          <button
            type="button"
            className={`posee-bouton posee-formule${formule ? ' actif' : ''}`}
            aria-pressed={formule}
            title={formule ? 'Formule : tout est rendu en maths (^ exposant, * fois, 2,5). Retoucher pour une phrase.' : 'Phrase : $…$ pour une formule, **…** pour du gras. Toucher pour tout rendre en maths.'}
            onClick={() => setFormule((f) => !f)}
          >
            Formule
          </button>
          <button
            type="button"
            className={`posee-bouton posee-symboles${symboles ? ' actif' : ''}`}
            aria-pressed={symboles}
            aria-label="αβ… : page Symboles"
            title="Symboles : fonctions, relations, ensembles, logique, lettres grecques, divers"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => setSymboles((v) => !v)}
          >
            αβ…
          </button>
          <button type="button" className="posee-bouton" aria-label="Fermer sans poser" title="Fermer sans poser (Échap)" onClick={fermer}>
            <Pictogramme nom="fermer" taille={18} />
          </button>
        </div>
        {symboles && (
          <PageSymboles
            famille={famille}
            choisirFamille={setFamille}
            rangees={3}
            inserer={(sy) => {
              const el = champ.current
              const actif = !!el && document.activeElement === el
              const a = actif ? (el.selectionStart ?? saisie.length) : saisie.length
              const b = actif ? (el.selectionEnd ?? saisie.length) : saisie.length
              // Formule : LaTeX tel quel ; phrase : entre $…$ (rejoint la formule qui finit juste avant le curseur).
              const r = insererSymbole(saisie, a, b, sy, renduTexte({ saisie, formule }).sorte === 'formule' ? 'formule' : 'phrase')
              setSaisie(r.valeur)
              window.requestAnimationFrame(() => {
                const c = champ.current
                if (!c) return
                if (document.activeElement !== c) c.focus({ preventScroll: true })
                c.setSelectionRange(r.curseur, r.curseur)
              })
            }}
          />
        )}
        <div className="posee-editeur-ligne">
          <span className="posee-police-nom" id={`${idPolice}-nom`}>
            Police :
          </span>
          <div className="posee-polices" role="radiogroup" aria-labelledby={`${idPolice}-nom`}>
            {(['site', 'manuscrite'] as const).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={police === p}
                className={`posee-bouton posee-police${p === 'manuscrite' ? ' manuscrite' : ''}${police === p ? ' actif' : ''}`}
                title={p === 'site' ? 'Police du site pour le texte (les formules restent en maths)' : 'Écriture manuscrite pour le texte (les formules restent en maths)'}
                onClick={() => setPolice(p)}
              >
                {p === 'site' ? 'site' : 'manuscrite'}
              </button>
            ))}
          </div>
        </div>
        <p className="posee-aide">
          {formule ? (
            <>
              <b>Formule</b> : ^ exposant, * fois, virgule décimale ; LaTeX accepté (\frac, \sqrt).
            </>
          ) : (
            <>
              <b>Phrase</b> : $…$ pour une formule, **…** pour du <b>gras</b>.
            </>
          )}
          {role === 'prof' ? ' La classe ne voit que le texte posé.' : ''}
          <span className="sr-only"> Couleur {nomCouleur}.</span>
        </p>
      </div>
    </>
  )
}
