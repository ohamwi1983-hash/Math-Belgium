import { createContext } from 'react'

/** Vrai pour une illustration rendue DANS un `illustrationGroup` (`BlockRenderer`, grille `.diag-multi`). Sert à
 * `CurvePlot` : sur téléphone, un graphe d'un groupe passe au format compact et le groupe en une colonne, pour que ses
 * étiquettes restent lisibles (≥ 10 px à 390 px). Hors groupe : rien ne change. */
export const DansGroupeIllustrations = createContext(false)
