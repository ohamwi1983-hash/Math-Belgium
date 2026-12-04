/* ================================================================
 * <recoupement-k-widget> — variante 5e (6h) de <recoupement-widget>
 * (« Limites et asymptotes », point 16) : même atelier, forme
 * (x² + kx + q)/(x² + 1), car le p y désigne l'ordonnée à l'origine de
 * l'asymptote oblique y = mx + p. La 5e (4h) garde <recoupement-widget>
 * (lettre p), inchangé.
 * ================================================================ */
import { RecoupementWidget } from './recoupement-widget.js'

class RecoupementKWidget extends RecoupementWidget {}
RecoupementKWidget.lettreCoefficient = 'k'

if (!customElements.get('recoupement-k-widget')) customElements.define('recoupement-k-widget', RecoupementKWidget)
