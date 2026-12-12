import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import type { ChapterContent } from '../../content/types'
import { titreCourt } from '../../lib/parcoursChapitre'
import { estOrdreDuSitePoints } from '../../lib/ordrePoints'
import { RichText } from '../Math'

/**
 * « Mon ordre des points » (12/12/2026, migration 0023) : liste des points d'UN chapitre, dépliée sous sa ligne dans la
 * carte « Mon ordre des chapitres ». Même comportement que la liste des chapitres : « Monter » / « Descendre » de 44 px (le
 * focus suit le point, passe à l'autre bouton au bord), glisser-déposer à la souris en plus, annonce `aria-live` ; en plus,
 * « Masquer » par point (jamais tous). Chaque point GARDE son numéro du site (« Point 5 — … »). Brouillon seulement :
 * « Enregistrer » / « Annuler » sont ceux de la carte.
 */

/** Brouillon d'un chapitre : ordre complet (ids) et masques, ou `null` = ordre du site, tous les points. */
export type BrouillonPoints = { ordre: string[]; masques: string[] } | null

export function OrdrePointsChapitre({
  id,
  chapitre,
  brouillon,
  changer,
  desactive,
  fermer,
}: {
  id: string
  chapitre: ChapterContent
  brouillon: BrouillonPoints
  changer: (b: BrouillonPoints) => void
  desactive: boolean
  fermer: () => void
}) {
  const ordre = useMemo(() => brouillon?.ordre ?? chapitre.sections.map((s) => s.id), [brouillon, chapitre])
  const masques = useMemo(() => new Set(brouillon?.masques ?? []), [brouillon])
  const sections = useMemo(() => ordre.map((x) => chapitre.sections.find((s) => s.id === x)).filter((s): s is ChapterContent['sections'][number] => !!s), [ordre, chapitre])
  const [annonce, setAnnonce] = useState('')
  const [glisse, setGlisse] = useState<string | null>(null)
  const focusApres = useRef<{ id: string; quoi: string } | null>(null)
  const liste = useRef<HTMLOListElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const visibles = sections.length - [...masques].filter((m) => ordre.includes(m)).length
  const regle = brouillon !== null
  const nomChapitre = chapitre.title.replace(/\$[^$]*\$/g, '…')

  useEffect(() => {
    titre.current?.focus({ preventScroll: true })
    titre.current?.closest('li')?.scrollIntoView({ block: 'nearest' })
  }, [])

  // Le focus suit le point déplacé ou masqué (l'autre bouton s'il arrive au bord).
  useEffect(() => {
    const f = focusApres.current
    if (!f || !liste.current) return
    focusApres.current = null
    const ligne = liste.current.querySelector<HTMLElement>(`[data-point="${CSS.escape(f.id)}"]`)
    const autre = f.quoi === 'monter' ? 'descendre' : f.quoi === 'descendre' ? 'monter' : 'monter'
    const bouton =
      ligne?.querySelector<HTMLButtonElement>(`[data-quoi="${f.quoi}"]:not(:disabled)`) ??
      ligne?.querySelector<HTMLButtonElement>(`[data-quoi="${autre}"]:not(:disabled)`) ??
      ligne?.querySelector<HTMLButtonElement>('button:not(:disabled)')
    bouton?.focus()
  }, [brouillon])

  function deplacer(sid: string, vers: number, quoi?: 'monter' | 'descendre') {
    const de = ordre.indexOf(sid)
    if (de < 0 || vers < 0 || vers >= ordre.length || vers === de) return
    const nouvelle = ordre.slice()
    nouvelle.splice(de, 1)
    nouvelle.splice(vers, 0, sid)
    if (quoi) focusApres.current = { id: sid, quoi }
    changer({ ordre: nouvelle, masques: [...masques] })
    const s = chapitre.sections.find((x) => x.id === sid)
    setAnnonce(`Point ${s?.number ?? ''} « ${s ? titreCourt(s) : sid} » : ${vers + 1}e sur ${ordre.length}.`)
  }

  function basculerMasque(sid: string) {
    const m = new Set(masques)
    const masquer = !m.has(sid)
    if (masquer && visibles <= 1) return
    if (masquer) m.add(sid)
    else m.delete(sid)
    focusApres.current = { id: sid, quoi: 'masquer' }
    changer({ ordre, masques: [...m] })
    const s = chapitre.sections.find((x) => x.id === sid)
    setAnnonce(`Point ${s?.number ?? ''} « ${s ? titreCourt(s) : sid} » : ${masquer ? 'masqué pour vos élèves' : 'de nouveau visible pour vos élèves'}.`)
  }

  function deposer(e: DragEvent<HTMLLIElement>, cible: string) {
    e.preventDefault()
    e.stopPropagation()
    if (glisse && glisse !== cible) deplacer(glisse, ordre.indexOf(cible))
    setGlisse(null)
  }

  const nbMasques = sections.filter((s) => masques.has(s.id)).length
  return (
    <div className="ordre-points" role="group" aria-labelledby={`${id}-titre`}>
      <div className="ordre-points-tete">
        <h3 id={`${id}-titre`} ref={titre} tabIndex={-1} className="ordre-points-titre">
          Points de « <RichText text={chapitre.title} /> »
        </h3>
        <button type="button" className="carnet-bouton ordre-points-fermer" onClick={fermer} aria-label={`Fermer l'ordre des points de « ${nomChapitre} »`}>
          Fermer
        </button>
      </div>
      <p className="ordre-etat">
        {regle && !estOrdreDuSitePoints(chapitre, ordre) ? 'Votre ordre des points' : 'Ordre du site : déplacez un point pour régler le vôtre'}
        {nbMasques > 0 ? ` · ${nbMasques} masqué${nbMasques > 1 ? 's' : ''} pour vos élèves` : ''}. Chaque point garde son numéro (les renvois « point 5 » du cours restent justes).
      </p>
      <ol className="ordre-liste ordre-points-liste" ref={liste} aria-label={`Points de ${nomChapitre}, dans ${regle ? 'votre ordre' : "l'ordre du site"}`}>
        {sections.map((s, i) => {
          const masque = masques.has(s.id)
          const seulVisible = !masque && visibles <= 1
          return (
            <li
              key={s.id}
              data-point={s.id}
              className={`ordre-ligne ordre-point${masque ? ' masque' : ''}${glisse === s.id ? ' glisse' : ''}`}
              draggable={!desactive}
              onDragStart={(e) => {
                e.stopPropagation()
                setGlisse(s.id)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', s.id)
              }}
              onDragOver={(e) => {
                if (glisse) {
                  e.preventDefault()
                  e.stopPropagation()
                }
              }}
              onDrop={(e) => deposer(e, s.id)}
              onDragEnd={() => setGlisse(null)}
            >
              <span className="ordre-titre">
                <span className="ordre-point-num">Point {s.number}</span>
                <span aria-hidden="true"> — </span>
                <span className="sr-only">, {i + 1}e sur {sections.length} : </span>
                <RichText text={titreCourt(s)} />
                {masque && <span className="ordre-point-masque">masqué pour vos élèves</span>}
              </span>
              <span className="ordre-boutons">
                <button
                  type="button"
                  className={`carnet-bouton ordre-masquer${masque ? ' actif' : ''}`}
                  data-quoi="masquer"
                  aria-pressed={masque}
                  disabled={desactive || seulVisible}
                  title={seulVisible ? 'Au moins un point doit rester visible pour vos élèves.' : masque ? 'Afficher ce point pour vos élèves' : 'Masquer ce point pour vos élèves'}
                  aria-label={`Masquer le point ${s.number} pour vos élèves`}
                  onClick={() => basculerMasque(s.id)}
                >
                  <span className="ordre-masquer-texte" aria-hidden="true">
                    {masque ? 'Masqué' : 'Masquer'}
                  </span>
                </button>
                <button type="button" className="carnet-bouton ordre-fleche" data-quoi="monter" disabled={desactive || i === 0} aria-label={`Monter le point ${s.number}`} title="Monter" onClick={() => deplacer(s.id, i - 1, 'monter')}>
                  <span aria-hidden="true">↑</span>
                  <span className="ordre-fleche-texte">Monter</span>
                </button>
                <button type="button" className="carnet-bouton ordre-fleche" data-quoi="descendre" disabled={desactive || i === sections.length - 1} aria-label={`Descendre le point ${s.number}`} title="Descendre" onClick={() => deplacer(s.id, i + 1, 'descendre')}>
                  <span aria-hidden="true">↓</span>
                  <span className="ordre-fleche-texte">Descendre</span>
                </button>
              </span>
            </li>
          )
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        {annonce}
      </p>
      <div className="profil-actions">
        <button
          type="button"
          className="carnet-bouton"
          disabled={desactive || !regle}
          onClick={() => {
            changer(null)
            setAnnonce(`Points de « ${nomChapitre} » : ordre du site rétabli, tous visibles (pas encore enregistré).`)
          }}
        >
          Revenir à l'ordre du site
        </button>
      </div>
    </div>
  )
}
