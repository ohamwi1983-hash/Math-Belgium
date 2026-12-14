/* ================================================================
 * Outils partagés des ateliers de « Géométrie vectorielle du plan et
 * de l'espace » (5e 6h) : repere-espace-widget, somme-vecteurs-espace-
 * widget, coplanaires-widget, angle-vecteurs-espace-widget (3D, moteur
 * window.EspaceCommun de la 4e, importé AVANT chaque atelier par son
 * register-*.js) et travail-force-widget, produit-scalaire-projection-
 * widget (figures planes).
 * Repère du manuel : axe Ox vers l'observateur (oblique), Oy vers la
 * droite, Oz vers le haut ; coordonnées (x ; y ; z) → scène du moteur
 * (y ; −x ; z). Flèches de vecteurs (pointe en pixels), axes gradués,
 * curseurs, nombres à la virgule, styles communs.
 * ================================================================ */
import { tex, styleKatex, texNombre } from './katex-shadow.js'
import { brancherRotation, carreAngleDroit, CSS_ORTHO } from './orthogonalite-commun.js'

var EC = window.EspaceCommun
var SVGNS = 'http://www.w3.org/2000/svg'

/** Point du repère (x ; y ; z) → point de la scène du moteur. */
export function R3(x, y, z) { return [y, -x, z] }

/** Axes du repère (segments et étiquettes) ajoutés à une scène ; b = demi-longueur de chaque axe. */
export function ajouterAxes(scene, b, graduations) {
  var axes = [[R3(-b, 0, 0), R3(b, 0, 0), 'x'], [R3(0, -b, 0), R3(0, b, 0), 'y'], [R3(0, 0, -b), R3(0, 0, b), 'z']]
  axes.forEach(function (a) {
    scene.segs.push({ a: a[0], b: a[1], cls: 'axe' })
    scene.points.push({ X: a[1], nom: a[2], cls: 'pt-cache', r: 0.1, etiq: 'etiq etiq-n', decalage: 12 })
  })
  if (graduations !== false) {
    var t = 0.08
    for (var k = -Math.floor(b); k <= Math.floor(b); k++) {
      if (k === 0) continue
      scene.segs.push({ a: R3(k, -t, 0), b: R3(k, t, 0), cls: 'grad' })
      scene.segs.push({ a: R3(-t, k, 0), b: R3(t, k, 0), cls: 'grad' })
      scene.segs.push({ a: R3(0, -t, k), b: R3(0, t, k), cls: 'grad' })
    }
  }
  scene.points.push({ X: [0, 0, 0], nom: 'O', cls: 'pt', r: 2.6, etiq: 'etiq etiq-n', decalage: 13 })
}

/**
 * Écrit `s` dans le <text> `e` (déjà muni de ses attributs) et l'ajoute à `svg`. Une lettre suivie de la flèche
 * combinante « ⃗ » (U+20D7) reçoit une petite flèche DESSINÉE au-dessus : les polices du site n'ont pas ce
 * caractère (il s'affichait en carré vide). La flèche prend la couleur de l'étiquette (classe `fl-etiq`).
 */
export function poserTexte(svg, e, s) {
  var marques = [], net = ''
  for (var i = 0; i < s.length; i++) {
    if (s[i] === '\u20d7') { if (net.length) marques.push(net.length - 1) } else net += s[i]
  }
  e.textContent = net
  svg.appendChild(e)
  marques.forEach(function (k) {
    var r
    try { r = e.getExtentOfChar(k) } catch { return }
    if (!r || !r.width) return
    var x1 = r.x + r.width * 0.2 + 1.5, x2 = r.x + r.width + 1.5, y = r.y + r.height * 0.18
    var f = document.createElementNS(SVGNS, 'path')
    f.setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y.toFixed(1) + 'H' + x2.toFixed(1) + 'M' + (x2 - 3).toFixed(1) + ' ' + (y - 2.4).toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y.toFixed(1) + 'L' + (x2 - 3).toFixed(1) + ' ' + (y + 2.4).toFixed(1))
    f.setAttribute('class', 'fl-etiq ' + (e.getAttribute('class') || ''))
    svg.appendChild(f)
  })
  return e
}

/** Flèches de vecteurs, dessinées APRÈS `EC.dessiner` (P2 = projection écran rendue par le moteur). */
export function dessinerFleches(svg, P2, fleches) {
  fleches.forEach(function (f) {
    var p = P2(f.a), q = P2(f.b)
    var dx = q.x - p.x, dy = q.y - p.y, l = Math.sqrt(dx * dx + dy * dy)
    if (l < 1) return
    var ux = dx / l, uy = dy / l, t = Math.min(11, l * 0.45), w = t * 0.45
    var bx = q.x - ux * t, by = q.y - uy * t
    ligne(svg, p.x, p.y, bx, by, f.cls)
    var pts = [q.x, q.y, bx - uy * w, by + ux * w, bx + uy * w, by - ux * w].map(function (n) { return n.toFixed(1) })
    var tri = document.createElementNS(SVGNS, 'polygon')
    tri.setAttribute('points', pts[0] + ',' + pts[1] + ' ' + pts[2] + ',' + pts[3] + ' ' + pts[4] + ',' + pts[5])
    tri.setAttribute('class', 'pointe ' + f.cls)
    svg.appendChild(tri)
    if (f.nom) {
      var e = document.createElementNS(SVGNS, 'text')
      var mx = p.x + dx * (f.position || 0.55), my = p.y + dy * (f.position || 0.55)
      var off = f.decalage || 13
      e.setAttribute('x', (mx - uy * off).toFixed(1))
      e.setAttribute('y', (my + ux * off + 5).toFixed(1))
      e.setAttribute('text-anchor', 'middle')
      e.setAttribute('class', 'etiq ' + (f.etiq || ''))
      poserTexte(svg, e, f.nom)
    }
  })
}

export function ligne(svg, x1, y1, x2, y2, cls) {
  var l = document.createElementNS(SVGNS, 'line')
  l.setAttribute('x1', x1.toFixed(1)); l.setAttribute('y1', y1.toFixed(1))
  l.setAttribute('x2', x2.toFixed(1)); l.setAttribute('y2', y2.toFixed(1))
  l.setAttribute('class', cls)
  svg.appendChild(l)
  return l
}

/** Arc d'angle entre deux directions (vecteurs de la scène) partant de S, rayon r (unités) : segments. */
export function arcAngle(S, u, v, r, cls) {
  var lu = Math.sqrt(EC.dot(u, u)), lv = Math.sqrt(EC.dot(v, v))
  if (lu < 1e-9 || lv < 1e-9) return []
  var a = EC.mul(1 / lu, u), b = EC.mul(1 / lv, v)
  var c = Math.max(-1, Math.min(1, EC.dot(a, b))), th = Math.acos(c)
  if (th < 1e-6 || Math.PI - th < 1e-6) return []
  // base orthonormée du plan (a, b) : a et e2 = (b − c·a) / ‖…‖
  var e2 = EC.sub(b, EC.mul(c, a)), l2 = Math.sqrt(EC.dot(e2, e2))
  e2 = EC.mul(1 / l2, e2)
  var segs = [], n = 24, prec = null
  for (var i = 0; i <= n; i++) {
    var t = (th * i) / n
    var X = EC.add(S, EC.mul(r, EC.add(EC.mul(Math.cos(t), a), EC.mul(Math.sin(t), e2))))
    if (prec) segs.push({ a: prec, b: X, cls: cls || 'arc' })
    prec = X
  }
  return segs
}

/** Curseur : ligne « libellé — range — valeur ». */
export function curseur(id, libelle, min, max, pas) {
  return '<div class="curseur"><label for="' + id + '">' + libelle + '</label>' +
    '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + pas + '">' +
    '<output id="' + id + '-v"></output></div>'
}

/** Nombre à la virgule, « − » typographique. */
export function nb(n, dec) {
  var d = dec === undefined ? 2 : dec
  if (Math.abs(n) < 0.5 * Math.pow(10, -d)) n = 0
  var s = n.toFixed(d)
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '')
  return s.replace('.', ',').replace('-', '−')
}

/** Racine simplifiée d'un entier n ≥ 0 en LaTeX : 12 → 2\sqrt{3}, 16 → 4. */
export function texRacine(n) {
  if (n === 0) return '0'
  var k = 1, m = n
  for (var f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f }
  if (m === 1) return String(k)
  return (k === 1 ? '' : String(k)) + '\\sqrt{' + m + '}'
}

/** Composantes en colonne (LaTeX). */
export function texColonne(v) {
  return '\\begin{pmatrix} ' + v.map(function (c) { return texNombre(c, 2) }).join(' \\\\ ') + ' \\end{pmatrix}'
}

/** Nombre entre parenthèses s'il est négatif (LaTeX). */
export function texFacteur(n) {
  var s = texNombre(n, 2)
  return n < 0 ? '(' + s + ')' : s
}

export { tex, styleKatex, texNombre, brancherRotation, carreAngleDroit, EC }

export var CSS_VECTORIELLE =
  CSS_ORTHO +
  '.axe{stroke:var(--ink-soft,#51626f);stroke-width:1.3;}' +
  '.grad{stroke:var(--ink-soft,#51626f);stroke-width:1.2;}' +
  '.pt-cache{fill:none;}' +
  '.pointe{stroke:none;}' +
  '.v1{stroke:var(--accent,#b65c1f);stroke-width:3;stroke-linecap:round;} .pointe.v1{fill:var(--accent,#b65c1f);}' +
  '.v2{stroke:var(--good,#2f7a4f);stroke-width:3;stroke-linecap:round;} .pointe.v2{fill:var(--good,#2f7a4f);}' +
  '.v3{stroke:var(--sky,#2f6fb0);stroke-width:3.2;stroke-linecap:round;} .pointe.v3{fill:var(--sky,#2f6fb0);}' +
  '.v4{stroke:var(--plan,#5b4ea3);stroke-width:3;stroke-linecap:round;} .pointe.v4{fill:var(--plan,#5b4ea3);}' +
  '.v5{stroke:var(--bad,#b23a3a);stroke-width:3;stroke-linecap:round;} .pointe.v5{fill:var(--bad,#b23a3a);}' +
  '.vx{stroke:var(--accent,#b65c1f);stroke-width:2;stroke-dasharray:6 5;stroke-linecap:round;} .pointe.vx{fill:var(--accent,#b65c1f);}' +
  '.arc{stroke:var(--plan,#5b4ea3);stroke-width:1.8;fill:none;}' +
  '.fl-etiq{fill:none !important;stroke:var(--ink,#1b2a3a);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round;}' +
  '.fl-etiq.etiq-v1{stroke:var(--accent-ink,#7a3212);}.fl-etiq.etiq-v2{stroke:var(--good,#2f7a4f);}.fl-etiq.etiq-v3{stroke:var(--sky-ink,#1f4e7d);}.fl-etiq.etiq-v4{stroke:var(--plan-ink,#443a80);}.fl-etiq.etiq-v5{stroke:var(--bad,#b23a3a);}' +
  '.etiq-v1{fill:var(--accent-ink,#7a3212);font-style:italic;}' +
  '.etiq-v2{fill:var(--good,#2f7a4f);font-style:italic;}' +
  '.etiq-v3{fill:var(--sky-ink,#1f4e7d);font-style:italic;}' +
  '.etiq-v4{fill:var(--plan-ink,#443a80);font-style:italic;}' +
  '.etiq-v5{fill:var(--bad,#b23a3a);font-style:italic;}' +
  '.calcul{overflow-x:auto;padding:2px 0;}' +
  '.grille{display:grid;grid-template-columns:1fr;gap:4px;margin:0 auto 12px;max-width:620px;}' +
  '.titre-curseurs{font-weight:700;text-align:center;margin:6px 0 2px;}' +
  '.titre-curseurs.c-v1{color:var(--accent-ink,#7a3212);} .titre-curseurs.c-v2{color:var(--good,#2f7a4f);} .titre-curseurs.c-v3{color:var(--sky-ink,#1f4e7d);}'
