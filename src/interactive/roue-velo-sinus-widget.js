/* ================================================================
 * <roue-velo-sinus-widget> — atelier « La roue de vélo et la fonction
 * sinus » (5e (6h), fonctions trigonométriques, point « Les fonctions
 * sinus et cosinus » ; manuel : exploration 5, fig. 8). La pipette d'une
 * roue de rayon 1 passe par P₀, P₁, …, P₁₂ (arcs égaux de π⁄6) ; sa
 * hauteur au-dessus du diamètre horizontal est reportée point par point
 * dans le repère : on obtient la courbe du sinus sur [0 ; 2π]. Boutons
 * « Même sinus » / « Sinus opposé » (exploration 5 d). Code commun avec
 * l'ombre du rayon : `roue-trigo-commun.js`. Web Component (Shadow DOM).
 * ================================================================ */
import { definirRoue } from './roue-trigo-commun.js'

definirRoue('roue-velo-sinus-widget', 'sin')
