import { useState } from 'react'
import type { ReactNode } from 'react'
import { MathInline } from '../Math'
import { familleSymboles, FAMILLES_SYMBOLES } from '../../lib/projection/symboles'
import type { FamilleSymboles, SymboleClavier } from '../../lib/projection/symboles'
import './ecran-blanc.css'

/**
 * Page « Symboles » (13/12/2026) — UN SEUL composant pour les trois usages : petits claviers des gabarits (`ClavierCase`),
 * éditeur du cadre du cours (`EditeurCadre`) et outil « Texte » (`EditeurTexte`). Grille de dix colonnes (classes du petit
 * clavier) : première rangée = les six familles (onglets, `aria-pressed`) puis les touches `fin` (⌫, case précédente /
 * suivante, OK du petit clavier) ; rangées suivantes = les symboles de la famille. `rangees` = rangées de la grille (3 ou
 * 4 : la page garde la taille du clavier qu'elle remplace). Les touches ne prennent jamais le focus (`pointerdown`
 * empêché) : le curseur reste dans le champ, où `inserer` écrit le symbole.
 */

/** Famille ouverte en dernier : reprise à la page suivante, le temps de la séance (rien n'est gardé ailleurs). */
let derniere: FamilleSymboles = 'fonctions'
export function useFamilleSymboles(): [FamilleSymboles, (f: FamilleSymboles) => void] {
  const [f, setF] = useState<FamilleSymboles>(derniere)
  return [
    f,
    (n) => {
      derniere = n
      setF(n)
    },
  ]
}

const OPERATEURS = /\\(arcsin|arccos|arctan|sin|cos|tan|cot|ln|log|exp|lim)\b/
/** Largeur du dessin d'une touche, en caractères (« arcsin » : 6) — la police rapetisse pour tenir dans 44 px. */
function largeurVisible(tex: string): number {
  const op = OPERATEURS.exec(tex)
  if (op) return op[1].length
  const texte = /\\text\{([^}]*)\}/.exec(tex)
  if (texte) return texte[1].trim().length
  return 1
}

export function PageSymboles({
  famille,
  choisirFamille,
  inserer,
  rangees = 3,
  fin = [],
}: {
  famille: FamilleSymboles
  choisirFamille: (f: FamilleSymboles) => void
  inserer: (s: SymboleClavier) => void
  rangees?: number
  /** Touches posées au bout de la rangée des familles (quatre au plus). */
  fin?: ReactNode[]
}) {
  const f = familleSymboles(famille)
  const places = Math.max(1, rangees - 1) * 10
  const vides = (n: number, cle: string) => Array.from({ length: Math.max(0, n) }, (_, i) => <span key={`${cle}${i}`} className="symboles-vide" aria-hidden="true" />)
  return (
    <div className="clavier-touches page-symboles" role="group" aria-label={`Page Symboles : ${f.nom}`} data-famille={f.id}>
      {FAMILLES_SYMBOLES.map((x) => (
        <button
          key={x.id}
          type="button"
          className={`clavier-touche symboles-onglet${x.id === famille ? ' actif' : ''}`}
          aria-pressed={x.id === famille}
          aria-label={`${x.court} : ${x.nom}`}
          title={x.nom}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => choisirFamille(x.id)}
        >
          {x.court}
        </button>
      ))}
      {vides(10 - FAMILLES_SYMBOLES.length - fin.length, 'v')}
      {fin}
      {f.symboles.slice(0, places).map((s, i) => {
        const l = largeurVisible(s.affiche ?? s.tex)
        return (
          <button
            key={`${f.id}-${i}`}
            type="button"
            className={`clavier-touche symbole${l >= 5 ? ' tres-etroit' : l >= 3 ? ' etroit' : ''}`}
            aria-label={s.nom}
            title={s.nom}
            data-symbole-tex={s.tex}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => inserer(s)}
          >
            <MathInline tex={s.affiche ?? s.tex} />
          </button>
        )
      })}
      {vides(places - f.symboles.length, 's')}
    </div>
  )
}
