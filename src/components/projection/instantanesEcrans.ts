import { useCallback, useEffect, useRef } from 'react'
import { clePageDe } from '../../lib/projection/exerciceTableau'
import type { EcranGenerateur } from '../../lib/projection/exerciceTableau'
import { copierDuGenerateur, iframeGenerateur } from './copieGenerateur'
import type { MagasinAnnotations } from './magasinAnnotations'
import { pageExerciceCourante } from './useProjection'
import type { EtatProjection, Projection } from './useProjection'

/**
 * Écran du générateur projeté FIGÉ sous les traits du professeur (10/12/2026 : « le générateur projeté et mes annotations
 * dessus n'apparaissent pas dans les diapos que je partage »). Pour chaque page d'annotation d'un écran du générateur
 * (`x:<id>`, `x:<id>:e<essai>-<écran>`), un instantané HTML de TOUTE la partie visible de l'iframe (même mécanisme que
 * « Copier » : `copierDuGenerateur` → `capturerZone`, nettoyé), posé dans le magasin des annotations (`poserEcran`) puis
 * conservé, envoyé au compte, publié et exporté avec les traits (`DonneesAnnotations.ecrans`).
 *
 * Quand : seulement pour un écran ANNOTÉ (rien n'est capturé pour un écran sans trait) —
 * - 700 ms après le dernier changement des annotations de la page affichée (trait, gomme, forme, annuler…), jamais pendant
 *   un geste (pointeur enfoncé dans cette fenêtre : on attend qu'il soit relevé) ;
 * - tout de suite, AVANT qu'un clic ou Entrée n'atteigne le générateur, si la page a changé depuis la dernière capture
 *   (trait en attente, ou réponse tapée dans un champ : `interaction`) — « Valider » change l'écran ;
 * - une dernière fois AVANT de quitter l'écran par la projection (Fermer, Un autre exercice, écran blanc, autre diapo) :
 *   `projection.surChangement` est appelé avant que le nouvel état soit posé, l'iframe montre encore l'ancien écran.
 *   Le passage à l'écran suivant DANS le générateur n'est pas concerné (l'iframe montre déjà le nouvel écran quand il est
 *   signalé) : c'est le clic qui l'a précédé qui a figé l'écran.
 *
 * Deux écrans : le générateur ne tourne que dans la fenêtre projetée ; ce crochet n'est monté que là (`VueDiapos`). Les
 * traits écrits depuis la vue du professeur arrivent dans ce magasin par le canal habituel et déclenchent la capture ici ;
 * l'écran figé repart vers la vue du professeur par un message à lui (`ecran`), qui le conserve, l'envoie au compte et le
 * publie. L'état de la projection (diffusé en entier à chaque changement) ne transporte jamais d'instantané.
 */

export const DELAI_CAPTURE = 700

/** Ce que l'iframe du générateur signale (`SceneGenerateur`) : clic ou touche Entrée (avant le générateur), frappe dans un champ. */
export type InteractionGenerateur = 'pointeur' | 'entree' | 'saisie'

/** Instantané de tout ce que montre le générateur affiché dans CETTE fenêtre (null : pas de générateur ici, rien de lisible). */
export function capturerEcranGenerateur(gen: string): EcranGenerateur | null {
  if (!iframeGenerateur()) return null
  const r = copierDuGenerateur({ x: 0, y: 0, w: 1280, h: 720 }, undefined, '', 0, gen)
  if ('erreur' in r || !r.copie.generateur) return null
  return { cadre: r.copie.cadre, inst: r.copie.generateur, t: Date.now() }
}

export function useInstantanesEcrans(projection: Projection, magasin: MagasinAnnotations): (genre: InteractionGenerateur) => void {
  const { diapos, surChangement } = projection
  const etat = useRef<EtatProjection>(projection.etat)
  etat.current = projection.etat
  const minuterie = useRef<number | undefined>(undefined)
  /** Page dont l'écran a changé depuis la dernière capture (trait, saisie) : à figer au prochain clic. */
  const attente = useRef<string | null>(null)
  const geste = useRef(false)

  const outils = useRef({
    affichee(): { gen: string; cle: string } | null {
      const p = pageExerciceCourante(etat.current, diapos)
      return p ? { gen: p.gen, cle: clePageDe(p) } : null
    },
    ecrite: (cle: string) => (magasin.pages.get(cle)?.length ?? 0) > 0,
    capturer(cle: string, gen: string) {
      window.clearTimeout(minuterie.current)
      minuterie.current = undefined
      if (attente.current === cle) attente.current = null
      if (!this.ecrite(cle)) return
      const e = capturerEcranGenerateur(gen)
      if (e) magasin.poserEcran(cle, e)
    },
    planifier(cle: string) {
      attente.current = cle
      window.clearTimeout(minuterie.current)
      const tic = () => {
        if (geste.current) {
          minuterie.current = window.setTimeout(tic, 250)
          return
        }
        minuterie.current = undefined
        const a = this.affichee()
        // Page quittée entre-temps : elle a été figée en partant (ou par le clic qui l'a fait quitter).
        if (a && a.cle === cle) this.capturer(cle, a.gen)
      }
      minuterie.current = window.setTimeout(tic, DELAI_CAPTURE)
    },
  })

  // Annotations de la page affichée changées (ici ou dans l'autre fenêtre) : capture planifiée.
  useEffect(
    () =>
      magasin.abonner((page, _structure, ecran) => {
        if (ecran || !page || !page.startsWith('x:')) return
        const o = outils.current
        const a = o.affichee()
        if (!a || a.cle !== page || !o.ecrite(page)) return
        o.planifier(page)
      }),
    [magasin],
  )

  // On quitte l'écran par la projection : dernière capture, l'iframe montre encore l'ancien écran.
  useEffect(
    () =>
      surChangement((avant, apres) => {
        const pa = pageExerciceCourante(avant, diapos)
        etat.current = apres
        if (!pa) return
        const pb = pageExerciceCourante(apres, diapos)
        // Même exercice (taille changée, ou écran suivant signalé par le générateur — déjà affiché) : rien ici.
        if (pb && pb.id === pa.id) return
        const cle = clePageDe(pa)
        if (outils.current.ecrite(cle)) outils.current.capturer(cle, pa.gen)
      }),
    [surChangement, diapos],
  )

  // Geste en cours dans cette fenêtre (trait au stylo) : la capture attend que le pointeur soit relevé.
  useEffect(() => {
    const bas = () => {
      geste.current = true
    }
    const haut = () => {
      geste.current = false
    }
    window.addEventListener('pointerdown', bas, true)
    window.addEventListener('pointerup', haut, true)
    window.addEventListener('pointercancel', haut, true)
    return () => {
      window.removeEventListener('pointerdown', bas, true)
      window.removeEventListener('pointerup', haut, true)
      window.removeEventListener('pointercancel', haut, true)
      window.clearTimeout(minuterie.current)
    }
  }, [])

  return useCallback((genre: InteractionGenerateur) => {
    const o = outils.current
    const a = o.affichee()
    if (!a || !o.ecrite(a.cle)) return
    if (genre === 'saisie') {
      attente.current = a.cle
      return
    }
    if (attente.current === a.cle || minuterie.current !== undefined) o.capturer(a.cle, a.gen)
  }, [])
}
