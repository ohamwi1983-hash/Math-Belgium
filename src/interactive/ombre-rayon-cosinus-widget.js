/* ================================================================
 * <ombre-rayon-cosinus-widget> — atelier « L'ombre du rayon et la
 * fonction cosinus » (5e (6h), fonctions trigonométriques, point « Les
 * fonctions sinus et cosinus » ; manuel : exploration 6, fig. 9). Le
 * rayon [OP] d'une roue de rayon 1 passe par P₀, P₁, …, P₁₂ (arcs égaux
 * de π⁄6) ; son ombre (projection orthogonale) sur le diamètre horizontal
 * pivote d'un quart de tour et se reporte point par point dans le
 * repère : on obtient la courbe du cosinus sur [0 ; 2π]. Boutons « Même
 * cosinus » / « Cosinus opposé » (exploration 6 b–c). Code commun avec la
 * roue de vélo : `roue-trigo-commun.js`. Web Component (Shadow DOM).
 * ================================================================ */
import { definirRoue } from './roue-trigo-commun.js'

definirRoue('ombre-rayon-cosinus-widget', 'cos')
