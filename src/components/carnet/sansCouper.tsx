/** « évaluations (+ 1 à venir) » : la parenthèse ne se coupe jamais en deux (« (+ » / « 1 à venir) ») — compteur
 * d'évaluations et de devoirs (tableau de bord et page d'une classe, classe CSS `pc-sans-couper`). */
export function sansCouper(t: string) {
  const i = t.indexOf(' (')
  if (i < 0) return t
  return (
    <>
      {t.slice(0, i)} <span className="pc-sans-couper">{t.slice(i + 1)}</span>
    </>
  )
}
