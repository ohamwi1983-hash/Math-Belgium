import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChapterContent } from '../../content/types'
import type { Diapo, Role } from '../../lib/projection/diapos'
import type { EtatInstruments } from './instruments'
import { cleDiapo, clePageBlanche, nouvellePageBlanche } from '../../lib/projection/annotations'
import type { ElementAnnotation, FondBlanc, PageBlanche, Trait, VueRepere } from '../../lib/projection/annotations'
import type { VueEspace } from '../../lib/projection/vueEspace'
import type { VueRevolution } from '../../lib/projection/vueRevolution'
import { vueDe } from '../../lib/projection/vue'
import { clePageDe } from '../../lib/projection/exerciceTableau'
import type { PageExercice } from '../../lib/projection/exerciceTableau'
import { estPrep, marquer, type Couche, type Couches } from '../../lib/projection/preparation'

/** État PARTAGÉ entre la fenêtre des diapos et celle du professeur (mode deux écrans). */
export interface EtatProjection {
  index: number
  pas: number
  blanc: boolean
  /** Arrivée sur la diapo (horodatage) : minuteur des cartes « Teste-toi ». */
  debut: number
  /** Minuteur de la barre d'outils : fin prévue (horodatage), null = arrêté. */
  minuteur: { fin: number | null; duree: number }
  /** Fond proposé pour une NOUVELLE page de l'écran blanc (le dernier choisi) ; chaque page a le sien. */
  fond: FondBlanc
  /** Pages de l'écran blanc, rattachées à la clé de la diapo d'où on les a ouvertes, dans l'ordre. */
  blanches: Record<string, PageBlanche[]>
  /** Dernière page blanche vue, par clé de diapo (on y revient en rouvrant l'écran blanc). */
  vues: Record<string, string>
  /** Diapo d'atelier en plein écran (l'atelier seul occupe tout l'écran) ; retombe à faux en changeant de diapo. */
  atelierPlein: boolean
  /** « Projeter un exercice » : exercices du générateur projetés depuis une diapo « S'entraîner », par clé de diapo, dans l'ordre. */
  exercices: Record<string, PageExercice[]>
  /** Générateur ouvert par-dessus la diapo courante (id de l'exercice), null = la diapo. Retombe à null en changeant de
   * diapo ; l'écran blanc le cache sans le fermer (le générateur garde sa saisie, on le retrouve en rallumant). */
  exercice: string | null
  /** Classe de la projection (09/12/2026 : annotations PAR CLASSE ; id d'une classe du carnet, null = « Sans classe »).
   * Partagée : en deux écrans, la fenêtre de la classe suit la classe choisie dans la vue du professeur. */
  classe: string | null
  /** « Ma préparation » en classe (26/12/2026) : préparation affichée ou cachée, couche où l'on écrit. PARTAGÉ (cacher la
   * préparation la cache aussi sur l'écran de la classe). `null` : pas de couches (mode préparation). */
  couches: Couches | null
}

export type { Arc, Courbe, ElementAnnotation, Epingle, FondBlanc, PageBlanche, Trait } from '../../lib/projection/annotations'

export type MessageProjection =
  | { type: 'etat'; de: string; etat: EtatProjection }
  | { type: 'demande'; de: string }
  // `page` : clé STABLE de la page (`d:<clé de diapo>` ou `b:<id de page blanche>`, voir `lib/projection/annotations.ts`).
  | { type: 'trait'; de: string; page: string; trait: Trait }
  | { type: 'point'; de: string; page: string; id: string; x: number; y: number }
  /** `couche` (26/12/2026, « Ma préparation ») : seulement les éléments de cette couche ; absente = toute la page. */
  | { type: 'effacer'; de: string; page: string; couche?: 'jour' | 'prep' }
  /** Ajout OU remplacement (même id) d'un élément : trait aimanté, arc en cours, étiquette déplacée. */
  | { type: 'element'; de: string; page: string; element: ElementAnnotation }
  | { type: 'retirer'; de: string; page: string; id: string }
  /** Toutes les annotations (réponse à une fenêtre qui s'ouvre ou se recharge ; « Nouvelle séance » : liste vide). */
  | { type: 'annotations'; de: string; toutes: [string, ElementAnnotation[]][]; ecrans?: unknown }
  /** Écran du générateur figé sous les traits d'une page `x:…` (10/12/2026), capturé dans la fenêtre où il tourne. */
  | { type: 'ecran'; de: string; page: string; ecran: unknown }
  | { type: 'instruments'; de: string; instruments: EtatInstruments }
  /** « Copier » sur le générateur depuis la vue du professeur (02/12/2026) : la fenêtre projetée, où il tourne, répond. */
  | { type: 'copie-demande'; de: string; demande: string; cadre: { x: number; y: number; w: number; h: number }; lasso?: [number, number][]; apercu?: boolean }
  | { type: 'copie-reponse'; de: string; demande: string; copie?: unknown; erreur?: string }

type Ecouteur = (m: MessageProjection) => void

/** Page blanche affichée (null hors écran blanc). */
export function pageBlancheCourante(e: EtatProjection, diapos: Diapo[]): PageBlanche | null {
  if (!e.blanc) return null
  const cle = diapos[e.index]?.cle
  if (!cle) return null
  const liste = e.blanches[cle] ?? []
  return liste.find((p) => p.id === e.vues[cle]) ?? liste[liste.length - 1] ?? null
}

/**
 * Couche où l'on écrit vraiment (« Ma préparation », 26/12/2026) : `null` sans couches ; la couche du jour quand la
 * préparation est cachée ou sur une page ajoutée / un exercice de la classe (une page de la classe n'existe pas pour les
 * autres classes : la préparation n'y écrit pas) ; sinon le choix « J'écris dans ».
 */
export function coucheEcriture(e: EtatProjection, diapos: Diapo[]): Couche | null {
  if (!e.couches) return null
  if (!e.couches.afficher) return 'jour'
  const x = pageExerciceCourante(e, diapos)
  if (x) return estPrep(x) ? e.couches.ecriture : 'jour'
  const p = pageBlancheCourante(e, diapos)
  if (p && !estPrep(p)) return 'jour'
  return e.couches.ecriture
}

/** Page affichée de la classe (page ajoutée ou exercice du jour) : « Ma préparation » ne peut pas y écrire. */
export function pageDuJour(e: EtatProjection, diapos: Diapo[]): boolean {
  if (!e.couches) return false
  const x = pageExerciceCourante(e, diapos)
  if (x) return !estPrep(x)
  const p = pageBlancheCourante(e, diapos)
  return !!p && !estPrep(p)
}

/** Exercice du générateur ouvert sur la diapo courante, même caché par l'écran blanc (null : aucun). */
export function pageExerciceOuverte(e: EtatProjection, diapos: Diapo[]): PageExercice | null {
  if (!e.exercice) return null
  const cle = diapos[e.index]?.cle
  return (cle && e.exercices[cle]?.find((p) => p.id === e.exercice)) || null
}

/** Exercice du générateur affiché par-dessus la diapo (null : la diapo ou l'écran blanc). */
export function pageExerciceCourante(e: EtatProjection, diapos: Diapo[]): PageExercice | null {
  return e.blanc ? null : pageExerciceOuverte(e, diapos)
}

/** Clé de la page d'annotations affichée : la page blanche ouverte, sinon la diapo. */
export function clePageCourante(e: EtatProjection, diapos: Diapo[]): string {
  const x = pageExerciceCourante(e, diapos)
  if (x) return clePageDe(x)
  const p = pageBlancheCourante(e, diapos)
  if (p) return clePageBlanche(p.id)
  return cleDiapo(diapos[e.index]?.cle ?? String(e.index))
}

/**
 * Navigation (diapo, étape de révélation), écran blanc, minuteur ; synchronisés entre fenêtres du même
 * navigateur par `BroadcastChannel` (canal propre au chapitre). Chaque changement local est diffusé ;
 * un état reçu est appliqué sans être rediffusé. Une fenêtre qui s'ouvre (ou se recharge) demande
 * l'état ; seule une fenêtre « active » (le professeur, ou une fenêtre qui a déjà agi / reçu un état)
 * répond. Rien n'est envoyé hors du navigateur.
 */
export function useProjection(chapter: ChapterContent, diapos: Diapo[], role: Role, initial?: Pick<EtatProjection, 'fond' | 'blanches' | 'vues'> & { exercices?: Record<string, PageExercice[]> }, classe: string | null = null, couches: Couches | null = null) {
  const [etat, setEtat] = useState<EtatProjection>(() => ({
    index: 0,
    pas: 0,
    blanc: false,
    debut: Date.now(),
    minuteur: { fin: null, duree: 300 },
    fond: initial?.fond ?? 'uni',
    blanches: initial?.blanches ?? {},
    vues: initial?.vues ?? {},
    atelierPlein: false,
    exercices: initial?.exercices ?? {},
    exercice: null,
    classe,
    couches,
  }))
  const etatRef = useRef(etat)
  etatRef.current = etat
  /** Page ou exercice NOUVEAU : marqué « préparation » quand on écrit dans la préparation (26/12/2026). */
  const dansCouche = <T extends object>(e: EtatProjection, p: T): T => (coucheEcriture(e, diapos) === 'prep' ? marquer(p) : p)
  const peutSupprimerPage = (e: EtatProjection): boolean => {
    const p = pageBlancheCourante(e, diapos)
    return !e.couches || !p || !estPrep(p) || coucheEcriture(e, diapos) === 'prep'
  }
  const id = useMemo(() => Math.random().toString(36).slice(2), [])
  const actif = useRef(role === 'prof')
  const ecouteurs = useRef(new Set<Ecouteur>())
  /** Appelés AVANT qu'un nouvel état (local ou reçu) soit posé : l'écran montre encore l'ancien (générateur figé avant
   * qu'on le quitte, `instantanesEcrans.ts`). */
  const avantChangement = useRef(new Set<(avant: EtatProjection, apres: EtatProjection) => void>())
  const prevenir = (avant: EtatProjection, apres: EtatProjection) => {
    for (const f of avantChangement.current) {
      try {
        f(avant, apres)
      } catch {
        // un écouteur en échec n'empêche jamais le changement
      }
    }
  }
  const prevenirRef = useRef(prevenir)
  prevenirRef.current = prevenir
  // Canal créé ET fermé dans le même effet (jamais dans un `useMemo` : un démontage / remontage —
  // StrictMode, rechargement à chaud — fermerait le canal mémorisé et la synchronisation se tairait).
  const canal = useRef<BroadcastChannel | null>(null)
  const [synchro, setSynchro] = useState(() => typeof BroadcastChannel !== 'undefined')
  const nomCanal = `math-belgium-projection:${chapter.levelSlug}/${chapter.slug}`

  const envoyer = useCallback((m: MessageProjection) => {
    try {
      canal.current?.postMessage(m)
    } catch {
      // Fenêtre fermée / canal indisponible : chaque fenêtre continue seule.
    }
  }, [])

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    let c: BroadcastChannel
    try {
      c = new BroadcastChannel(nomCanal)
    } catch {
      setSynchro(false)
      return
    }
    canal.current = c
    c.onmessage = (e: MessageEvent<MessageProjection>) => {
      const m = e.data
      if (!m || m.de === id) return
      if (m.type === 'etat') {
        actif.current = true
        const n = Math.max(0, Math.min(diapos.length - 1, m.etat.index))
        const etatRecu = { ...m.etat, index: n, fond: m.etat.fond ?? 'uni', blanches: m.etat.blanches ?? {}, vues: m.etat.vues ?? {}, atelierPlein: !!m.etat.atelierPlein, exercices: m.etat.exercices ?? {}, exercice: m.etat.exercice ?? null, classe: m.etat.classe ?? null, couches: m.etat.couches ?? null }
        prevenirRef.current(etatRef.current, etatRecu)
        etatRef.current = etatRecu
        setEtat(etatRecu)
      } else if (m.type === 'demande') {
        if (actif.current) envoyer({ type: 'etat', de: id, etat: etatRef.current })
        // Annotations et instruments répondent aussi (chacun ce qu'il garde).
        for (const f of ecouteurs.current) f(m)
      } else for (const f of ecouteurs.current) f(m)
    }
    envoyer({ type: 'demande', de: id })
    return () => {
      c.onmessage = null
      c.close()
      if (canal.current === c) canal.current = null
    }
  }, [nomCanal, id, envoyer, diapos.length])

  // Vue du repère (pincer, molette, glisser) : appliquée ici tout de suite, diffusée au plus une fois par image.
  const envoiDiffere = useRef<number | null>(null)
  useEffect(() => () => {
    if (envoiDiffere.current !== null) cancelAnimationFrame(envoiDiffere.current)
  }, [])
  const appliquer = useCallback(
    (f: (e: EtatProjection) => EtatProjection, differe = false) => {
      const avant = etatRef.current
      let apres = f(avant)
      if (apres === avant) return
      // Plein écran d'un atelier : propre à sa diapo. Écran blanc : ses pages sont rattachées à la diapo, il se
      // referme quand on la quitte (→ ← gardent leur rôle : diapo suivante / précédente).
      if (apres.index !== avant.index && apres.atelierPlein) apres = { ...apres, atelierPlein: false }
      if (apres.index !== avant.index && apres.blanc && avant.blanc) apres = { ...apres, blanc: false }
      // Générateur projeté : rattaché à sa diapo, refermé en la quittant (l'écran blanc le cache seulement).
      if (apres.exercice && apres.index !== avant.index) apres = { ...apres, exercice: null }
      prevenirRef.current(avant, apres)
      actif.current = true
      etatRef.current = apres
      setEtat(apres)
      if (!differe) {
        envoyer({ type: 'etat', de: id, etat: apres })
        return
      }
      if (envoiDiffere.current !== null) return
      envoiDiffere.current = requestAnimationFrame(() => {
        envoiDiffere.current = null
        envoyer({ type: 'etat', de: id, etat: etatRef.current })
      })
    },
    [envoyer, id],
  )

  const suivant = useCallback(() => {
    appliquer((e) => {
      const d = diapos[e.index]
      if (d && e.pas < d.pas) return { ...e, pas: e.pas + 1 }
      if (e.index < diapos.length - 1) return { ...e, index: e.index + 1, pas: 0, debut: Date.now() }
      return e
    })
  }, [appliquer, diapos])

  const precedent = useCallback(() => {
    appliquer((e) => {
      if (e.pas > 0) return { ...e, pas: e.pas - 1 }
      if (e.index > 0) return { ...e, index: e.index - 1, pas: diapos[e.index - 1].pas, debut: Date.now() }
      return e
    })
  }, [appliquer, diapos])

  const aller = useCallback(
    (i: number) => appliquer((e) => (i === e.index || i < 0 || i >= diapos.length ? e : { ...e, index: i, pas: 0, debut: Date.now() })),
    [appliquer, diapos.length],
  )
  /** Écran blanc : à l'ouverture, la dernière page vue de cette diapo (ou une première page, au fond choisi en dernier). */
  const basculerBlanc = useCallback(
    () =>
      appliquer((e) => {
        if (e.blanc) return { ...e, blanc: false }
        const cle = diapos[e.index]?.cle
        if (!cle) return { ...e, blanc: true }
        const liste = e.blanches[cle] ?? []
        if (liste.length && liste.some((p) => p.id === e.vues[cle])) return { ...e, blanc: true }
        if (liste.length) return { ...e, blanc: true, vues: { ...e.vues, [cle]: liste[liste.length - 1].id } }
        const p = dansCouche(e, nouvellePageBlanche({ fond: e.fond }))
        return { ...e, blanc: true, blanches: { ...e.blanches, [cle]: [p] }, vues: { ...e.vues, [cle]: p.id } }
      }),
    [appliquer, diapos],
  )
  const pageBlanche = (e: EtatProjection) => pageBlancheCourante(e, diapos)
  /** Modifie la page blanche affichée (fond, échelle, angles, points marqués). */
  const majPage = useCallback(
    (p: Partial<Omit<PageBlanche, 'id'>>) =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        const courante = pageBlanche(e)
        if (!cle || !courante) return e
        const nouvelle = { ...courante, ...p, marques: { ...courante.marques, ...p.marques } }
        return { ...e, fond: p.fond ?? e.fond, blanches: { ...e.blanches, [cle]: (e.blanches[cle] ?? []).map((x) => (x.id === courante.id ? nouvelle : x)) } }
      }),
    [appliquer, diapos],
  )
  const choisirFond = useCallback((fond: FondBlanc) => majPage({ fond }), [majPage])
  /** Vue du repère de la page affichée (zoom, déplacement ; `undefined` = vue de départ), partagée avec l'autre écran. */
  const majVue = useCallback(
    (vue: VueRepere | undefined) =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        const courante = pageBlanche(e)
        if (!cle || !courante) return e
        return { ...e, blanches: { ...e.blanches, [cle]: (e.blanches[cle] ?? []).map((x) => (x.id === courante.id ? { ...courante, vue } : x)) } }
      }, true),
    [appliquer, diapos],
  )
  /** Vue 3D de la page « Espace » affichée (rotation au doigt, vues, zoom), partagée avec l'autre écran au plus une fois par
   * image (comme la vue du repère). */
  const majEspace = useCallback(
    (espace: VueEspace) =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        const courante = pageBlanche(e)
        if (!cle || !courante) return e
        return { ...e, blanches: { ...e.blanches, [cle]: (e.blanches[cle] ?? []).map((x) => (x.id === courante.id ? { ...courante, espace } : x)) } }
      }, true),
    [appliquer, diapos],
  )
  /** Vue du solide de révolution de la page affichée (03/12/2026 : aire regardée, ouverte, orientation, angle, animation,
   * tranche ; `undefined` = aucune), partagée avec l'autre écran — au plus une fois par image pendant un geste (`differe`). */
  const majRevolution = useCallback(
    (revolution: VueRevolution | undefined, differe = false) =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        const courante = pageBlanche(e)
        if (!cle || !courante) return e
        const { revolution: _ancienne, ...sans } = courante
        void _ancienne
        const nouvelle = revolution ? { ...sans, revolution } : sans
        return { ...e, blanches: { ...e.blanches, [cle]: (e.blanches[cle] ?? []).map((x) => (x.id === courante.id ? nouvelle : x)) } }
      }, differe),
    [appliquer, diapos],
  )
  /** Page blanche affichée, lue dans l'état le plus récent (gestes rapides : sans attendre le rendu). */
  const pageBlancheActuelle = useCallback(() => pageBlancheCourante(etatRef.current, diapos), [diapos])
  /** « + Nouvelle page » : la page remplie est gardée, une page vierge (même fond, même échelle) vient juste après. */
  const nouvellePage = useCallback(
    () =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        const courante = pageBlanche(e)
        if (!cle || !courante) return e
        // Même échelle que la page affichée (celle de sa vue), origine au centre.
        const v = vueDe(courante)
        const p = dansCouche(e, nouvellePageBlanche({ fond: courante.fond, ex: v.ex, ey: v.ey, angle: courante.angle, marques: courante.marques }))
        const liste = [...(e.blanches[cle] ?? [])]
        liste.splice(liste.findIndex((x) => x.id === courante.id) + 1, 0, p)
        return { ...e, blanches: { ...e.blanches, [cle]: liste }, vues: { ...e.vues, [cle]: p.id } }
      }),
    [appliquer, diapos],
  )
  /** « Coller sur une page blanche » (P4) : une NOUVELLE page de la diapo affichée (au fond choisi en dernier), ouverte
   * aussitôt ; renvoie son id (null sans diapo). */
  const ouvrirNouvellePage = useCallback((): string | null => {
    const e = etatRef.current
    const cle = diapos[e.index]?.cle
    if (!cle) return null
    const p = dansCouche(e, nouvellePageBlanche({ fond: e.fond }))
    appliquer((x) => ({ ...x, blanc: true, blanches: { ...x.blanches, [cle]: [...(x.blanches[cle] ?? []), p] }, vues: { ...x.vues, [cle]: p.id } }))
    return p.id
  }, [appliquer, diapos])
  /** Page blanche précédente / suivante de cette diapo ; faux s'il n'y en a pas (rien ne change). */
  const allerPage = useCallback(
    (delta: number): boolean => {
      const e = etatRef.current
      const cle = diapos[e.index]?.cle
      const courante = pageBlanche(e)
      if (!cle || !courante) return false
      const liste = e.blanches[cle] ?? []
      const i = liste.findIndex((x) => x.id === courante.id) + delta
      if (i < 0 || i >= liste.length) return false
      appliquer((x) => ({ ...x, vues: { ...x.vues, [cle]: liste[i].id } }))
      return true
    },
    [appliquer, diapos],
  )
  /** Supprime la page blanche affichée (ses annotations sont retirées par l'appelant) ; la dernière est remplacée par une page vierge. */
  const supprimerPage = useCallback(
    (): string | null => {
      const e = etatRef.current
      const cle = diapos[e.index]?.cle
      const courante = pageBlanche(e)
      if (!cle || !courante) return null
      // « Ma préparation » (26/12/2026) : une page de la préparation ne se supprime qu'en écrivant dans la préparation.
      if (!peutSupprimerPage(e)) return null
      appliquer((x) => {
        const liste = (x.blanches[cle] ?? []).filter((p) => p.id !== courante.id)
        const i = Math.max(0, (x.blanches[cle] ?? []).findIndex((p) => p.id === courante.id) - 1)
        if (liste.length === 0) {
          const p = estPrep(courante) ? marquer(nouvellePageBlanche({ fond: courante.fond, ex: courante.ex, ey: courante.ey, angle: courante.angle })) : nouvellePageBlanche({ fond: courante.fond, ex: courante.ex, ey: courante.ey, angle: courante.angle })
          return { ...x, blanches: { ...x.blanches, [cle]: [p] }, vues: { ...x.vues, [cle]: p.id } }
        }
        return { ...x, blanches: { ...x.blanches, [cle]: liste }, vues: { ...x.vues, [cle]: liste[Math.min(i, liste.length - 1)].id } }
      })
      return courante.id
    },
    [appliquer, diapos],
  )
  /** « Nouvelle séance » : plus aucune page blanche (les annotations sont effacées par l'appelant). */
  const oublierPagesBlanches = useCallback(() => appliquer((e) => ({ ...e, blanc: false, blanches: {}, vues: {} })), [appliquer])
  const lancerMinuteur = useCallback((duree: number) => appliquer((e) => ({ ...e, minuteur: { duree, fin: Date.now() + duree * 1000 } })), [appliquer])
  const basculerAtelierPlein = useCallback((plein?: boolean) => appliquer((e) => ((plein ?? !e.atelierPlein) === e.atelierPlein ? e : { ...e, atelierPlein: plein ?? !e.atelierPlein })), [appliquer])
  const arreterMinuteur = useCallback(() => appliquer((e) => ({ ...e, minuteur: { ...e.minuteur, fin: null } })), [appliquer])
  /** Projette un nouvel exercice du générateur (ajouté à la fin de la liste de la diapo courante). */
  const ouvrirExercice = useCallback(
    (p: PageExercice) =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        if (!cle) return e
        return { ...e, blanc: false, exercices: { ...e.exercices, [cle]: [...(e.exercices[cle] ?? []), dansCouche(e, p)] }, exercice: p.id }
      }),
    [appliquer, diapos],
  )
  /** Rouvre un exercice de cette diapo (id), ou referme le générateur (null). */
  const afficherExercice = useCallback((id: string | null) => appliquer((e) => (e.exercice === id ? e : { ...e, exercice: id, blanc: id ? false : e.blanc })), [appliquer])
  /** Modifie l'exercice ouvert (écran affiché du générateur, exercice en cours, taille au tableau). */
  const majExercice = useCallback(
    (f: (p: PageExercice) => PageExercice) =>
      appliquer((e) => {
        const cle = diapos[e.index]?.cle
        const courante = pageExerciceOuverte(e, diapos)
        if (!cle || !courante) return e
        const nouvelle = f(courante)
        if (nouvelle === courante) return e
        return { ...e, exercices: { ...e.exercices, [cle]: (e.exercices[cle] ?? []).map((x) => (x.id === courante.id ? nouvelle : x)) } }
      }),
    [appliquer, diapos],
  )
  /** « Nouvelle séance » : plus aucune page d'exercice. */
  const oublierExercices = useCallback(() => appliquer((e) => (Object.keys(e.exercices).length || e.exercice ? { ...e, exercices: {}, exercice: null } : e)), [appliquer])
  /** Autres annotations posées sur place (autre classe, version du compte, « Reprendre l'autre ») : pages blanches, vues,
   * fond, exercices projetés et classe ; écran blanc et générateur refermés (leurs pages ne sont plus les mêmes). */
  const remplacerDonnees = useCallback(
    (d: { classe: string | null; blanches: Record<string, PageBlanche[]>; vues: Record<string, string>; fond: FondBlanc; exercices?: Record<string, PageExercice[]> }) =>
      appliquer((e) => ({ ...e, classe: d.classe, blanches: d.blanches, vues: d.vues, fond: d.fond, exercices: d.exercices ?? {}, blanc: false, exercice: null })),
    [appliquer],
  )

  /** « Ma préparation » (26/12/2026) : autres données affichées (préparation montrée / cachée, reçue du compte, couches
   * changées) SANS refermer l'écran blanc ni le générateur si leur page existe encore. */
  const poserFusion = useCallback(
    (d: { blanches: Record<string, PageBlanche[]>; vues: Record<string, string>; exercices?: Record<string, PageExercice[]> }, couchesNouvelles?: Couches | null) =>
      appliquer((e) => {
        const n: EtatProjection = { ...e, blanches: d.blanches, vues: { ...d.vues }, exercices: d.exercices ?? {}, ...(couchesNouvelles !== undefined ? { couches: couchesNouvelles } : {}) }
        const cle = diapos[e.index]?.cle
        if (e.blanc && cle) {
          const avant = pageBlancheCourante(e, diapos)
          const garde = avant && (n.blanches[cle] ?? []).some((p) => p.id === avant.id)
          if (garde) n.vues[cle] = avant!.id
          else n.blanc = false
        }
        if (e.exercice && cle && !(n.exercices[cle] ?? []).some((p) => p.id === e.exercice)) n.exercice = null
        return n
      }),
    [appliquer, diapos],
  )
  /** « J'écris dans » : couche du jour ou « Ma préparation » (partagé avec l'autre fenêtre). */
  const choisirEcriture = useCallback((c: Couche) => appliquer((e) => (!e.couches || e.couches.ecriture === c ? e : { ...e, couches: { ...e.couches, ecriture: c } })), [appliquer])

  const ecouter = useCallback((f: Ecouteur) => {
    ecouteurs.current.add(f)
    return () => {
      ecouteurs.current.delete(f)
    }
  }, [])
  const surChangement = useCallback((f: (avant: EtatProjection, apres: EtatProjection) => void) => {
    avantChangement.current.add(f)
    return () => {
      avantChangement.current.delete(f)
    }
  }, [])

  return {
    etat,
    suivant,
    precedent,
    aller,
    basculerBlanc,
    choisirFond,
    majPage,
    majVue,
    majEspace,
    majRevolution,
    pageBlancheActuelle,
    nouvellePage,
    ouvrirNouvellePage,
    /** Diapos et chapitre (morceaux collés : redessinés depuis leur diapo d'origine). */
    diapos,
    chapter,
    allerPage,
    supprimerPage,
    oublierPagesBlanches,
    pageBlanche: () => pageBlanche(etat),
    /** Pages blanches de la diapo affichée, dans l'ordre. */
    pagesBlanches: () => etat.blanches[diapos[etat.index]?.cle ?? ''] ?? [],
    lancerMinuteur,
    arreterMinuteur,
    basculerAtelierPlein,
    ouvrirExercice,
    afficherExercice,
    majExercice,
    oublierExercices,
    remplacerDonnees,
    poserFusion,
    choisirEcriture,
    /** Couche où l'on écrit vraiment (page affichée comprise). */
    coucheEcriture: () => coucheEcriture(etat, diapos),
    /** La page blanche affichée peut-elle être supprimée (couche) ? */
    peutSupprimerPage: () => peutSupprimerPage(etat),
    pageExercice: () => pageExerciceCourante(etat, diapos),
    /** Exercice ouvert, même caché par l'écran blanc (le générateur reste monté). */
    pageExerciceOuverte: () => pageExerciceOuverte(etat, diapos),
    /** Pages d'exercice de la diapo affichée, dans l'ordre. */
    pagesExercice: () => etat.exercices[diapos[etat.index]?.cle ?? ''] ?? [],
    envoyer,
    ecouter,
    /** Avant chaque nouvel état (local ou reçu de l'autre fenêtre) : l'écran montre encore l'ancien. */
    surChangement,
    id,
    synchro,
  }
}

export type Projection = ReturnType<typeof useProjection>
