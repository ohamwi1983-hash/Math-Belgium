import { useEffect, useId, useRef, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { analyser, evaluer, ErreurCalcul } from '../../lib/projection/calculatrice'
import type { Courbe, PageBlanche } from '../../lib/projection/annotations'
import { ecranVersRepere, vueDe } from '../../lib/projection/vue'

/*
 * Petits champs partagés des onglets du traceur (Tangente, Aire, et les outils du lot 1 du 11/12/2026 : sécante, dérivée,
 * rectangles, résolution) : choix de la courbe, valeur tapée (saisie libre jamais bloquée), abscisse de départ.
 */

/** Valeur tapée (« 1/2 », « π/4 », « −1,5 ») ; message clair sinon. */
export function lireValeur(s: string): { ok: true; v: number } | { ok: false; erreur: string } {
  try {
    const v = evaluer(analyser(s.trim()), 'rad', 0)
    return Number.isFinite(v) ? { ok: true, v } : { ok: false, erreur: 'Nombre trop grand.' }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Nombre illisible.' }
  }
}
export const texteNb = (v: number) => {
  const r = Math.round(v * 1e6) / 1e6
  return String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−')
}

// ---------- choix de la courbe (onglets Tangente / Aire) ----------

export function ChoixCourbe({ courbes, choix, setChoix }: { courbes: Courbe[]; choix: string; setChoix: (id: string) => void }) {
  if (courbes.length < 2) return null
  return (
    <div className="traceur-groupe choix-courbe" role="radiogroup" aria-label="Courbe">
      {courbes.map((c) => (
        <button key={c.id} type="button" role="radio" aria-checked={choix === c.id} className="projection-duree traceur-choix" style={{ borderColor: c.couleur }} onClick={() => setChoix(c.id)}>
          <MathInline tex={c.nom} />
        </button>
      ))}
    </div>
  )
}

/** Champ numérique libre (jamais bloqué), validé à Entrée ou en quittant le champ. */
export function ChampValeur({ etiquette, valeur, appliquer }: { etiquette: React.ReactNode; valeur: number; appliquer: (v: number) => void }) {
  const [t, setT] = useState(texteNb(valeur))
  const [erreur, setErreur] = useState<string | null>(null)
  const edition = useRef(false)
  const id = useId()
  useEffect(() => {
    if (!edition.current) setT(texteNb(valeur))
  }, [valeur])
  const valider = () => {
    edition.current = false
    const l = lireValeur(t)
    if (!l.ok) return setErreur(l.erreur)
    setErreur(null)
    appliquer(l.v)
  }
  return (
    <div className="traceur-champ">
      <label htmlFor={id}>{etiquette}</label>
      <input
        id={id}
        className="traceur-saisie"
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={t}
        aria-invalid={erreur ? true : undefined}
        onChange={(e) => {
          edition.current = true
          setT(normaliserSigneMoins(e.target.value))
          setErreur(null)
        }}
        onBlur={valider}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            valider()
          }
        }}
      />
      {erreur && (
        <p className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

export function useChoixCourbe(courbes: Courbe[]): [string, (id: string) => void] {
  const [choix, setChoix] = useState(courbes[0]?.id ?? '')
  const ok = courbes.some((c) => c.id === choix)
  return [ok ? choix : (courbes[0]?.id ?? ''), setChoix]
}

/** Abscisse de départ : 1 si on la voit, sinon le centre de la vue (arrondi). */
export function xDepart(page: PageBlanche, prefere = 1): number {
  const v = vueDe(page)
  const [x0] = ecranVersRepere(v, [100, 360])
  const [x1] = ecranVersRepere(v, [1180, 360])
  return prefere > x0 && prefere < x1 ? prefere : Math.round(v.cx)
}

