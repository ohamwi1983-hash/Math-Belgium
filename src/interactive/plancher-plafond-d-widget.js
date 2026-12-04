/* ================================================================
 * <plancher-plafond-d-widget> — variante 5e (6h) de <plancher-plafond-widget>
 * (« Limites et asymptotes », point 15) : même atelier, décalage noté d
 * (b + a/(x + d)), car le p y désigne l'ordonnée à l'origine de
 * l'asymptote oblique y = mx + p. La 5e (4h) garde <plancher-plafond-widget>
 * (lettre p), inchangé.
 * ================================================================ */
import { PlancherPlafondWidget } from './plancher-plafond-widget.js'

class PlancherPlafondDWidget extends PlancherPlafondWidget {}
PlancherPlafondDWidget.lettreDecalage = 'd'

if (!customElements.get('plancher-plafond-d-widget')) customElements.define('plancher-plafond-d-widget', PlancherPlafondDWidget)
