import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { enregistrerFonctionsPage } from '../../lib/projection/appelsFonctions'
import type { ChapterContent } from '../../content/types'
import { enregistrerAnnotations } from '../../lib/projection/annotations'
import type { Courbe, DonneesAnnotations, ElementAnnotation, Epingle, Trait } from '../../lib/projection/annotations'
import { ecranDepuis, ecransAGarder, validerEcrans } from '../../lib/projection/exerciceTableau'
import type { EcranGenerateur } from '../../lib/projection/exerciceTableau'
import type { EtatProjection, MessageProjection, Projection } from './useProjection'
import { demarquer, estPrep, marquer as marquerPrep, type Couche } from '../../lib/projection/preparation'

/** `ecran` : seul l'écran figé du générateur de cette page a changé (aucun élément). */
type Abonne = (page: string | null, structure: boolean, ecran?: boolean) => void

const copier = (el: ElementAnnotation): ElementAnnotation => (el.genre === undefined || el.genre === 'trait' ? { ...el, points: [...el.points] } : { ...el })
/** Élément rendu en React (étiquette, gabarit, morceau, point…) : son remplacement demande un re-rendu, pas seulement le canvas. */
const enStructure = (el: ElementAnnotation) => el.genre !== undefined && el.genre !== 'trait' && el.genre !== 'arc'

/** Un pas défait par « Annuler », gardé pour « Rétablir » (12/12/2026) : ce qu'il faut refaire pour revenir au même état.
 * `ajouter` : l'annulation a retiré le dernier élément (on le remet en fin de liste) ; `retirer` : elle a remis un élément
 * retiré au × (on le retire de nouveau, annulable comme avant) ; `modifs` : elle a remis l'état d'avant d'éléments modifiés
 * (on remet leur état d'après, et l'état d'avant redevient annulable). */
type PasRefaire = { sorte: 'ajouter'; el: ElementAnnotation } | { sorte: 'retirer'; el: ElementAnnotation } | { sorte: 'modifs'; apres: ElementAnnotation[]; avants: ElementAnnotation[] }

/**
 * Annotations de TOUTES les pages (diapos et pages de l'écran blanc), par clé stable de page, pour la page
 * de projection : le tableau (`Annotations`) les dessine, le traceur liste les courbes, l'export et la
 * conservation dans le navigateur les lisent. Chaque action locale est appliquée puis envoyée à l'autre
 * fenêtre (deux écrans) ; ce qui arrive de l'autre fenêtre est appliqué sans être renvoyé.
 *
 * Deux sortes d'avis aux abonnés : `structure` (élément ajouté / retiré : épingles et liste des courbes à
 * redessiner en React) ou simple dessin (un point de plus dans un trait : seul le canvas est repeint).
 */
export class MagasinAnnotations {
  pages = new Map<string, ElementAnnotation[]>()
  /** Résultats épinglés retirés au × (par page) : « Annuler » les remet, dans l'ordre inverse. `longueur` =
   * nombre d'éléments de la page juste après le retrait (si on a ajouté autre chose depuis, « Annuler »
   * retire d'abord ces ajouts). */
  retraits = new Map<string, { el: ElementAnnotation; longueur: number; n?: number }[]>()
  /** Modifications annulables d'un élément posé (gabarit rempli / déplacé / agrandi, morceau collé…) : « Annuler » remet
   * l'état d'avant (`noterModif`), dans l'ordre inverse, mêlées aux retraits (`n` : ordre des actions). */
  modifs = new Map<string, { avant: ElementAnnotation; longueur: number; n: number }[]>()
  /** Pile « Rétablir » par page (Ctrl+Y, Ctrl+Maj+Z, bouton « Rétablir ») : remplie par `annuler`, vidée par toute nouvelle
   * action sur la page (ici ou reçue de l'autre fenêtre) — comme dans un traitement de texte. Locale à la fenêtre. */
  refaits = new Map<string, PasRefaire[]>()
  /** Vrai pendant qu'« Annuler » / « Rétablir » rejouent des actions : elles ne vident pas la pile « Rétablir ». */
  private rejeu = false
  /**
   * « Ma préparation » (26/12/2026) — couche où l'on écrit en classe (posée à chaque rendu par la page de projection) :
   * `null` = pas de couches (mode préparation, comportement d'avant) ; `'jour'` / `'prep'` = « J'écris dans ». Un élément
   * ajouté prend la marque de la couche (`prep: true` pour la préparation) ; ceux de la préparation passent AVANT ceux du
   * jour dans la page (dessinés dessous). Gomme, « Annuler », « Rétablir », « Tout effacer » et le × n'agissent que sur la
   * couche choisie ; modifier (déplacer, régler) un élément le garde dans SA couche.
   */
  couche: Couche | null = null
  /** Refus d'agir sur un élément de l'autre couche (× ou gomme) : message à afficher. */
  surRefus: ((message: string) => void) | null = null
  private compteur = 0
  private abonnes = new Set<Abonne>()
  private version = 0
  private envoyer: ((m: MessageProjection) => void) | null = null
  private id = ''

  /** Écran du générateur figé sous les traits, par clé de page `x:…` (10/12/2026). Diffusé à l'autre fenêtre par son
   * propre message (`ecran`), jamais avec l'état de la projection ni à chaque point d'un trait. */
  ecrans = new Map<string, EcranGenerateur>()

  constructor(initiales?: [string, ElementAnnotation[]][], ecrans?: Record<string, EcranGenerateur>) {
    if (initiales) this.pages = new Map(initiales.map(([k, l]) => [k, l.map(copier)]))
    for (const l of this.pages.values()) enregistrerFonctionsPage(l)
    if (ecrans) this.ecrans = new Map(Object.entries(ecrans))
  }

  relier(envoyer: (m: MessageProjection) => void, id: string) {
    this.envoyer = envoyer
    this.id = id
  }

  abonner = (f: Abonne) => {
    this.abonnes.add(f)
    return () => {
      this.abonnes.delete(f)
    }
  }
  lireVersion = () => this.version

  private avis(page: string | null, structure: boolean, ecran = false) {
    // Ajouts au lot 3 (11/12/2026) : une fonction peut en appeler d'autres de sa page (`appelsFonctions.ts`).
    if (page !== null) enregistrerFonctionsPage(this.pages.get(page))
    else for (const l of this.pages.values()) enregistrerFonctionsPage(l)
    if (structure) this.version++
    for (const f of this.abonnes) f(page, structure, ecran)
  }

  liste(page: string): ElementAnnotation[] {
    let l = this.pages.get(page)
    if (!l) {
      l = []
      this.pages.set(page, l)
    }
    return l
  }

  /** Élément de la couche où l'on écrit (toujours vrai sans couches). */
  deLaCouche(el: ElementAnnotation): boolean {
    return this.couche === null || estPrep(el) === (this.couche === 'prep')
  }
  /** Marque de la couche où l'on écrit, posée sur un élément NOUVEAU (sans couches : rien ne change). */
  private marquer(el: ElementAnnotation): ElementAnnotation {
    if (this.couche === 'prep' && !estPrep(el)) (el as { prep?: boolean }).prep = true
    else if (this.couche === 'jour' && 'prep' in el) delete (el as { prep?: boolean }).prep
    return el
  }
  /** Ajout en fin de SA couche : un élément de la préparation passe avant ceux du jour (dessiné dessous). */
  private inserer(l: ElementAnnotation[], el: ElementAnnotation) {
    if (!estPrep(el)) return void l.push(el)
    let i = l.length
    while (i > 0 && !estPrep(l[i - 1])) i--
    l.splice(i, 0, el)
  }
  /** Éléments de la couche où l'on écrit, dans l'ordre. */
  private elementsCouche(page: string): ElementAnnotation[] {
    const l = this.liste(page)
    return this.couche === null ? l : l.filter((x) => this.deLaCouche(x))
  }
  /** Piles d'annulation propres à chaque couche (même page). */
  private pile(page: string): string {
    return this.couche === 'prep' ? `${page}\u0001prep` : page
  }
  private oublierRefaits(page: string) {
    this.refaits.delete(page)
    this.refaits.delete(`${page}\u0001prep`)
  }
  private oublierPiles(page: string) {
    for (const k of [page, `${page}\u0001prep`]) {
      this.refaits.delete(k)
      this.retraits.delete(k)
      this.modifs.delete(k)
    }
  }
  private refusDernier = 0
  private refuser() {
    const t = Date.now()
    if (t - this.refusDernier < 3000) return
    this.refusDernier = t
    this.surRefus?.(this.couche === 'prep' ? 'Cet élément a été écrit pour cette classe aujourd’hui : choisissez « J’écris dans : aujourd’hui » pour le retirer.' : 'Cet élément fait partie de « Ma préparation » : choisissez « J’écris dans : Ma préparation » pour le retirer.')
  }

  /** Nouvelle action sur la page (pas un rejeu d'« Annuler » / « Rétablir ») : plus rien à rétablir. */
  private nouvelleAction(page: string) {
    if (!this.rejeu) this.refaits.delete(this.pile(page))
  }
  /** Quelque chose à rétablir sur cette page ? */
  peutRetablir(page: string): boolean {
    return (this.refaits.get(this.pile(page))?.length ?? 0) > 0
  }

  courbes(page: string): Courbe[] {
    return (this.pages.get(page) ?? []).filter((e): e is Courbe => e.genre === 'courbe')
  }

  /** Pages non vides (export, conservation, réponse à une fenêtre qui s'ouvre). */
  instantane(): [string, ElementAnnotation[]][] {
    return [...this.pages].filter(([, l]) => l.length > 0).map(([k, l]) => [k, l.map(copier)])
  }

  /** Écrans figés à garder (pages écrites seulement, dans le budget) : conservation, compte, publication, export. */
  ecransGardes(): Record<string, EcranGenerateur> {
    return ecransAGarder(this.ecrans, this.pages)
  }

  /** Écran du générateur figé pour une page `x:…` (fenêtre où tourne le générateur), diffusé à l'autre fenêtre. */
  poserEcran(page: string, ecran: EcranGenerateur) {
    this.ecrans.set(page, ecran)
    this.envoyer?.({ type: 'ecran', de: this.id, page, ecran })
    this.avis(page, false, true)
  }

  // ---------- actions locales (appliquées puis diffusées) ----------

  ajouter(page: string, el: ElementAnnotation) {
    this.nouvelleAction(page)
    this.marquer(el)
    this.inserer(this.liste(page), el)
    this.envoyer?.({ type: 'element', de: this.id, page, element: el })
    this.avis(page, true)
  }
  remplacer(page: string, el: ElementAnnotation) {
    const l = this.liste(page)
    const i = l.findIndex((x) => x.id === el.id)
    // Couches (26/12/2026) : un élément existant garde SA couche (même reconstruit sans la marque) ; un nouveau prend celle où l'on écrit.
    if (this.couche !== null) {
      if (i >= 0) {
        if (estPrep(l[i]) !== estPrep(el)) el = estPrep(l[i]) ? marquerPrep(el) : demarquer(el)
      } else this.marquer(el)
    }
    // Remplacement à l'identique (rendu qui réécrit la même chose) : ce n'est pas une nouvelle action, « Rétablir » reste.
    const pile = this.pile(page)
    if (!this.rejeu && this.refaits.has(pile) && (i < 0 || JSON.stringify(l[i]) !== JSON.stringify(el))) this.refaits.delete(pile)
    if (i >= 0) l[i] = el
    else this.inserer(l, el)
    this.envoyer?.({ type: 'element', de: this.id, page, element: el })
    this.avis(page, enStructure(el) || i < 0)
  }
  /** Retire un élément de la couche où l'on écrit ; faux (et message) s'il est de l'autre couche. */
  retirer(page: string, id: string): boolean {
    const l = this.liste(page)
    const i = l.findIndex((x) => x.id === id)
    if (i < 0) return false
    if (!this.deLaCouche(l[i])) {
      this.refuser()
      return false
    }
    this.nouvelleAction(page)
    l.splice(i, 1)
    this.envoyer?.({ type: 'retirer', de: this.id, page, id })
    this.avis(page, true)
    return true
  }
  /** Trait libre commencé (les points suivent un à un). */
  commencerTrait(page: string, trait: Trait) {
    this.nouvelleAction(page)
    this.marquer(trait)
    this.inserer(this.liste(page), trait)
    this.envoyer?.({ type: 'trait', de: this.id, page, trait })
    this.avis(page, false)
  }
  point(page: string, trait: Trait, p: [number, number]) {
    trait.points.push(p)
    this.envoyer?.({ type: 'point', de: this.id, page, id: trait.id, x: p[0], y: p[1] })
    this.avis(page, false)
  }
  effacer(page: string) {
    // Couches (26/12/2026) : « Tout effacer sur cette page » n'efface que la couche où l'on écrit.
    if (this.couche !== null) {
      const couche = this.couche
      const pile = this.pile(page)
      this.refaits.delete(pile)
      this.retraits.delete(pile)
      this.modifs.delete(pile)
      const l = this.liste(page)
      const reste = l.filter((x) => !this.deLaCouche(x))
      l.length = 0
      l.push(...reste)
      if (!reste.length) this.ecrans.delete(page)
      this.envoyer?.({ type: 'effacer', de: this.id, page, couche })
      this.avis(page, true)
      return
    }
    this.oublierPiles(page)
    this.ecrans.delete(page)
    this.liste(page).length = 0
    this.envoyer?.({ type: 'effacer', de: this.id, page })
    this.avis(page, true)
  }
  /** Page blanche supprimée : ses annotations partent avec elle (toutes couches : la page n'existe plus). */
  oublierPage(page: string) {
    const couche = this.couche
    this.couche = null
    try {
      this.effacer(page)
    } finally {
      this.couche = couche
    }
    this.pages.delete(page)
  }
  /** × d'une étiquette épinglée : retrait annulable (Ctrl/Cmd+Z, bouton « Annuler »). */
  retirerEpingle(page: string, el: Epingle | ElementAnnotation) {
    if (!this.retirer(page, el.id)) return
    const cle = this.pile(page)
    const pile = this.retraits.get(cle) ?? []
    pile.push({ el, longueur: this.elementsCouche(page).length, n: ++this.compteur })
    this.retraits.set(cle, pile)
  }
  /** Un élément posé vient d'être modifié (remplacé) : « Annuler » le remettra comme `avant`. */
  noterModif(page: string, avant: ElementAnnotation) {
    this.nouvelleAction(page)
    const cle = this.pile(page)
    const pile = this.modifs.get(cle) ?? []
    pile.push({ avant: copier(avant), longueur: this.elementsCouche(page).length, n: ++this.compteur })
    this.modifs.set(cle, pile)
  }
  /** Plusieurs éléments modifiés d'un seul geste (« Terme suivant » de toutes les suites) : UN « Annuler » les remet tous. */
  noterModifs(page: string, avants: ElementAnnotation[]) {
    if (!avants.length) return
    this.nouvelleAction(page)
    const cle = this.pile(page)
    const pile = this.modifs.get(cle) ?? []
    const n = ++this.compteur
    const longueur = this.elementsCouche(page).length
    for (const avant of avants) pile.push({ avant: copier(avant), longueur, n })
    this.modifs.set(cle, pile)
  }
  annuler(page: string) {
    const pas = this.defaire(page)
    if (!pas) return
    const cle = this.pile(page)
    const pile = this.refaits.get(cle) ?? []
    pile.push(pas)
    this.refaits.set(cle, pile)
  }
  /** Défait le dernier pas de la page (règles d'avant, inchangées) et dit comment le refaire. */
  private defaire(page: string): PasRefaire | null {
    this.rejeu = true
    try {
      const l = this.liste(page)
      // Couches (26/12/2026) : seulement les éléments et les piles de la couche où l'on écrit.
      const lc = this.elementsCouche(page)
      const cle = this.pile(page)
      const pile = this.retraits.get(cle)
      const dernier = pile?.[pile.length - 1]
      // Modification d'un élément posé plus récente que le dernier retrait, rien d'ajouté depuis : on la défait.
      const modifs = this.modifs.get(cle)
      const modif = modifs?.[modifs.length - 1]
      if (modif && lc.length <= modif.longueur && (!dernier || (dernier.n ?? 0) < modif.n)) {
        modifs!.pop()
        // Geste groupé (`noterModifs`) : toutes ses modifications sont défaites ensemble.
        const groupe = [modif]
        while (modifs!.length && modifs![modifs!.length - 1].n === modif.n) groupe.push(modifs!.pop()!)
        const presentes = groupe.filter((m) => l.some((x) => x.id === m.avant.id))
        if (presentes.length) {
          const apres = presentes.map((m) => copier(l.find((x) => x.id === m.avant.id)!))
          for (const m of presentes) this.remplacer(page, m.avant)
          return { sorte: 'modifs', apres, avants: presentes.map((m) => copier(m.avant)) }
        }
      }
      if (dernier && lc.length <= dernier.longueur) {
        pile!.pop()
        this.ajouter(page, dernier.el)
        return { sorte: 'retirer', el: dernier.el }
      }
      if (lc.length) {
        const el = lc[lc.length - 1]
        this.retirer(page, el.id)
        return { sorte: 'ajouter', el }
      }
      return null
    } finally {
      this.rejeu = false
    }
  }
  /** « Rétablir » (Ctrl+Y, Ctrl+Maj+Z, bouton) : refait le dernier pas défait par « Annuler » sur cette page, s'il est encore
   * possible (sinon la pile est oubliée) ; le pas refait redevient annulable. Diffusé comme toute action (deux écrans). */
  retablir(page: string) {
    const cle = this.pile(page)
    const pile = this.refaits.get(cle)
    const pas = pile?.pop()
    if (!pas) return
    if (!pile!.length) this.refaits.delete(cle)
    const l = this.liste(page)
    const present = (id: string) => l.some((x) => x.id === id)
    this.rejeu = true
    try {
      if (pas.sorte === 'ajouter') {
        if (present(pas.el.id)) return void this.refaits.delete(cle)
        this.ajouter(page, pas.el)
      } else if (pas.sorte === 'retirer') {
        if (!present(pas.el.id)) return void this.refaits.delete(cle)
        this.retirerEpingle(page, pas.el)
      } else {
        const ok = pas.apres.filter((a) => present(a.id))
        if (!ok.length) return void this.refaits.delete(cle)
        this.noterModifs(page, pas.avants.filter((a) => ok.some((o) => o.id === a.id)))
        for (const a of ok) this.remplacer(page, a)
      }
    } finally {
      this.rejeu = false
    }
  }
  /** « Nouvelle séance » : tout part, ici et dans l'autre fenêtre. */
  toutEffacer() {
    this.remplacerTout([], {})
  }
  /** Autres annotations posées sur place (autre classe choisie, version du compte, « Reprendre l'autre ») : ici et dans
   * l'autre fenêtre (deux écrans), annulations oubliées. */
  remplacerTout(pages: [string, ElementAnnotation[]][], ecrans?: Record<string, EcranGenerateur>) {
    this.pages = new Map(pages.map(([k, l]) => [k, l.map(copier)]))
    this.ecrans = new Map(Object.entries(ecrans ?? {}))
    this.retraits = new Map()
    this.modifs = new Map()
    this.refaits = new Map()
    this.envoyer?.({ type: 'annotations', de: this.id, toutes: this.instantane(), ecrans: this.ecransGardes() })
    this.avis(null, true)
  }

  // ---------- messages de l'autre fenêtre ----------

  recevoir(m: MessageProjection) {
    switch (m.type) {
      case 'demande':
        // Toujours répondre (même vide) : la fenêtre qui s'ouvre a pu lire une conservation plus ancienne.
        this.envoyer?.({ type: 'annotations', de: this.id, toutes: this.instantane(), ecrans: this.ecransGardes() })
        return
      case 'annotations':
        this.pages = new Map(m.toutes.map(([k, l]) => [k, l.map(copier)]))
        // Lecture tolérante (message d'une autre fenêtre) ; écrans gardés tels quels si l'autre fenêtre n'en dit rien.
        if (m.ecrans !== undefined) this.ecrans = new Map(Object.entries(validerEcrans(m.ecrans)))
        this.retraits = new Map()
        this.modifs = new Map()
        this.refaits = new Map()
        this.avis(null, true)
        return
      case 'trait':
        this.oublierRefaits(m.page)
        this.inserer(this.liste(m.page), copier(m.trait))
        this.avis(m.page, false)
        return
      case 'point': {
        const t = this.liste(m.page).find((x) => x.id === m.id)
        if (t && (t.genre === undefined || t.genre === 'trait')) t.points.push([m.x, m.y])
        this.avis(m.page, false)
        return
      }
      case 'ecran': {
        const e = ecranDepuis(m.ecran)
        if (e) this.ecrans.set(m.page, e)
        this.avis(m.page, false, true)
        return
      }
      case 'effacer': {
        // Une seule couche effacée dans l'autre fenêtre (26/12/2026) : seulement ses éléments.
        if (m.couche) {
          const l = this.liste(m.page)
          const reste = l.filter((x) => estPrep(x) !== (m.couche === 'prep'))
          l.length = 0
          l.push(...reste)
          this.refaits.delete(m.couche === 'prep' ? `${m.page}\u0001prep` : m.page)
          if (!reste.length) this.ecrans.delete(m.page)
          this.avis(m.page, true)
          return
        }
        this.oublierPiles(m.page)
        this.liste(m.page).length = 0
        this.ecrans.delete(m.page)
        this.avis(m.page, true)
        return
      }
      case 'element': {
        const l = this.liste(m.page)
        const i = l.findIndex((x) => x.id === m.element.id)
        // Action de l'autre fenêtre : ce que CETTE fenêtre avait à rétablir sur la page ne vaut plus.
        if (this.refaits.has(m.page) && (i < 0 || JSON.stringify(l[i]) !== JSON.stringify(m.element))) this.oublierRefaits(m.page)
        if (i >= 0) l[i] = m.element
        else this.inserer(l, m.element)
        this.avis(m.page, enStructure(m.element) || i < 0)
        return
      }
      case 'retirer': {
        const l = this.liste(m.page)
        const i = l.findIndex((x) => x.id === m.id)
        if (i >= 0) {
          l.splice(i, 1)
          this.oublierRefaits(m.page)
        }
        this.avis(m.page, true)
        return
      }
    }
  }
}

/** Un magasin par page de projection, branché sur le canal de `useProjection`. */
export function useMagasinAnnotations(projection: Projection, initiales?: [string, ElementAnnotation[]][], ecrans?: Record<string, EcranGenerateur>): MagasinAnnotations {
  const [magasin] = useState(() => new MagasinAnnotations(initiales, ecrans))
  const { envoyer, ecouter, id } = projection
  magasin.relier(envoyer, id)
  useEffect(() => ecouter((m) => magasin.recevoir(m)), [ecouter, magasin])
  return magasin
}

/** Re-rendu quand un élément est ajouté ou retiré (pas à chaque point d'un trait). */
export function useVersionAnnotations(magasin: MagasinAnnotations): number {
  return useSyncExternalStore(magasin.abonner, magasin.lireVersion)
}

/** Ce qui est conservé / exporté : annotations + pages de l'écran blanc. */
export function donneesAnnotations(magasin: MagasinAnnotations, etat: Pick<EtatProjection, 'blanches' | 'vues' | 'fond'> & Partial<Pick<EtatProjection, 'exercices'>>): DonneesAnnotations {
  const exercices = etat.exercices && Object.keys(etat.exercices).length ? { exercices: etat.exercices } : {}
  // Écrans du générateur figés (10/12/2026) : seulement s'il y en a — une séance sans générateur donne les mêmes données qu'avant.
  const gardes = magasin.ecransGardes()
  const ecrans = Object.keys(gardes).length ? { ecrans: gardes } : {}
  return { v: 1, pages: magasin.instantane(), blanches: etat.blanches, vues: etat.vues, fond: etat.fond, ...exercices, ...ecrans, maj: Date.now() }
}

/** Couches de « Ma préparation » pour la conservation (26/12/2026). */
export interface CouchesConservation {
  /** Fenêtre qui pilote (un écran, vue du professeur) : seule à garder quand il y a des couches. */
  pilote: boolean
  separer: (d: DonneesAnnotations) => { jour: DonneesAnnotations; prep: DonneesAnnotations }
  /** Préparation séparée : gardée si elle a changé (navigateur, puis compte). */
  surSauvePrep: (prep: DonneesAnnotations) => void
}

/**
 * Conservation dans le navigateur du professeur (IndexedDB), sous la clé de la classe de la projection
 * (`etat.classe`) : enregistrée 600 ms après le dernier changement (annotation, page blanche, fond), et tout de suite
 * quand la page se cache ou se ferme. `surSauve` (fenêtre qui pilote, professeur connecté) reçoit chaque version
 * enregistrée pour l'envoyer au compte (0020). Renvoie `sauver` (immédiat), pour « Nouvelle séance ».
 */
export function useConservation(
  chapter: ChapterContent,
  magasin: MagasinAnnotations,
  etat: EtatProjection,
  surSauve?: (d: DonneesAnnotations, classeId: string | null) => void,
  couches?: CouchesConservation,
): () => void {
  const etatRef = useRef(etat)
  etatRef.current = etat
  const surSauveRef = useRef(surSauve)
  surSauveRef.current = surSauve
  const couchesRef = useRef(couches)
  couchesRef.current = couches
  const minuterie = useRef<number | undefined>(undefined)
  const sauverRef = useRef(() => {})
  sauverRef.current = () => {
    window.clearTimeout(minuterie.current)
    minuterie.current = undefined
    // Clé de la classe de la projection (09/12/2026) : « Sans classe » = la clé d'avant.
    const classe = etatRef.current.classe
    const d = donneesAnnotations(magasin, etatRef.current)
    const c = couchesRef.current
    if (etatRef.current.couches && c) {
      // « Ma préparation » en classe (26/12/2026) : seule la fenêtre qui pilote garde (elle seule connaît les jumeaux) ;
      // la couche du jour sous la clé de la classe, la préparation sous la sienne (seulement si elle est affichée).
      if (!c.pilote) return
      const { jour, prep } = c.separer(d)
      surSauveRef.current?.(jour, classe)
      void enregistrerAnnotations(chapter, jour, classe)
      if (etatRef.current.couches.afficher) c.surSauvePrep(prep)
      return
    }
    surSauveRef.current?.(d, classe)
    void enregistrerAnnotations(chapter, d, classe)
  }
  const planifier = () => {
    window.clearTimeout(minuterie.current)
    minuterie.current = window.setTimeout(() => sauverRef.current(), 600)
  }
  const premier = useRef(true)
  useEffect(() => {
    if (premier.current) {
      premier.current = false
      return
    }
    planifier()
  }, [etat.blanches, etat.vues, etat.fond, etat.exercices])
  // Autre classe : ce qui attendait pour l'ancienne n'est pas écrit sous la nouvelle clé (la fenêtre qui pilote l'a
  // déjà enregistré avant de changer) ; la nouvelle est enregistrée une fois ses annotations arrivées.
  const classeAvant = useRef(etat.classe)
  useEffect(() => {
    if (classeAvant.current === etat.classe) return
    classeAvant.current = etat.classe
    planifier()
  }, [etat.classe])
  useEffect(() => magasin.abonner(() => planifier()), [magasin])
  useEffect(() => {
    const vite = () => {
      if (minuterie.current !== undefined) sauverRef.current()
    }
    const surVisibilite = () => document.visibilityState === 'hidden' && vite()
    window.addEventListener('pagehide', vite)
    document.addEventListener('visibilitychange', surVisibilite)
    return () => {
      window.removeEventListener('pagehide', vite)
      document.removeEventListener('visibilitychange', surVisibilite)
      vite()
    }
  }, [])
  return () => sauverRef.current()
}
