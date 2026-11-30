import { createContext, useContext } from 'react'

/**
 * « Montre-moi ce que tu n'as pas compris » → « Touche le passage dans la page » (30/11/2026) : vrai pendant que l'élève
 * désigne un passage du point affiché. `ChapterPage` le fournit ; `ContenuEtape`, `ColonneDroite` et l'encadré
 * « L'essentiel » du point posent alors des REPÈRES (`data-pc-repere` = rang du bloc, avant chaque bloc du fil ;
 * `data-pc-bloc` sur les cartes et les tiroirs) que le panneau (`PanneauPasCompris.tsx`) transforme en cibles
 * touchables. Faux le reste du temps : le DOM est alors exactement celui d'avant (pré-rendu, impression, export).
 */
export const DesignationPassage = createContext(false)

export function useDesignation(): boolean {
  return useContext(DesignationPassage)
}
