import { MathInline } from '../Math'
import type { Aire } from '../../lib/projection/traceurEnrichi'
import { latexCalculPanneau } from '../../lib/projection/aireCourbes'

/**
 * « Montrer le calcul » de l'onglet Aire (décision du professeur du 11/12/2026, `lib/projection/primitive.ts`) : case DÉCOCHÉE
 * d'office, réglage de l'aire (`Aire.calcul`, donnée de la page : écran de la classe, rechargement, export). Sans primitive
 * simple, la case est grisée et une petite note le dit ; rien d'autre ne change.
 */
export function CaseCalcul({ aire, dispo, maj }: { aire: Aire; dispo: boolean; maj: (a: Aire) => void }) {
  return (
    <>
      <label className={dispo ? 'traceur-case aire-case-calcul' : 'traceur-case aire-case-calcul grise'}>
        <input
          type="checkbox"
          checked={dispo && aire.calcul === true}
          disabled={!dispo}
          onChange={(e) => {
            const { calcul: _ancien, ...reste } = aire
            void _ancien
            maj(e.target.checked ? { ...reste, calcul: true } : reste)
          }}
        />
        Montrer le calcul
      </label>
      {!dispo && <p className="traceur-aide aire-sans-primitive">Pas de primitive simple : valeur approchée.</p>}
    </>
  )
}

/** Lignes du calcul (∫ₐᵇ f(x) dx = [F(x)]ₐᵇ, puis « = F(b) − F(a) », « = … » en retrait dessous), défilant si elles sont longues.
 * `data-tex` : la ligne entière (vérifications, lecture). */
export function LignesCalcul({ lignes }: { lignes: string[] }) {
  return (
    <div className="aire-calcul" role="group" aria-label="Calcul avec une primitive">
      {lignes.map((l, i) => (
        <div key={i} className="aire-morceau-calcul" data-tex={l}>
          <MathInline tex={latexCalculPanneau([l])} />
        </div>
      ))}
    </div>
  )
}
