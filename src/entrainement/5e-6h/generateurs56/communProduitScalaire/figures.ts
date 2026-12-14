import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";

/**
 * Figures SVG des générateurs 56gen143–56gen151 (chantier GÉNÉRATEURS B, 13/12/2026). Une seule chaîne SVG sert à
 * l'écran, au papier et, pour les solides, à la figure touchable (`FigureSommets`). Fond blanc et couleurs fixes : la
 * figure se lit en thème sombre et à l'impression. Pointes de flèche dessinées en polygones (jamais de `<marker>` à
 * identifiant : plusieurs figures peuvent être sur la même page). Perspective cavalière à 30°, coefficient 0,5 (comme
 * « Orthogonalité dans l'espace » : à 45°, la diagonale d'un cube passerait par deux sommets du dessin).
 */

export const TRAIT = "#1b1c2b";
const BORDURE = "#e6e6f0";
const GRILLE = "#d5d9e6";
export const COUL = { u: "#e8590c", v: "#0c8599", w: "#6d28d9", ok: "#2b8a3e", gris: "#868e96" } as const;

const f1 = (x: number) => (Math.round(x * 10) / 10).toString();

interface P2 {
  x: number;
  y: number;
}

/** Cadre commun : largeur ⁄ hauteur du repère, fond blanc, bordure. */
function cadre(l: number, h: number, contenu: string, aria: string, maxLargeur = 380): string {
  return `<svg width="${l}" height="${h}" viewBox="0 0 ${l} ${h}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:10px auto 16px;max-width:${maxLargeur}px;width:100%;border:1px solid ${BORDURE};border-radius:8px;background:#ffffff;" role="img" aria-label="${aria}">
<rect x="0" y="0" width="${l}" height="${h}" fill="#ffffff"/>
${contenu}
</svg>`;
}

/** Flèche de a vers b (pointe pleine de 11 px). */
export function fleche(a: P2, b: P2, couleur: string, ep = 2.6, pointille = false): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const t = 11;
  const base = { x: b.x - ux * t, y: b.y - uy * t };
  const g = { x: base.x - uy * 4.6, y: base.y + ux * 4.6 };
  const d = { x: base.x + uy * 4.6, y: base.y - ux * 4.6 };
  return `<line x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(base.x)}" y2="${f1(base.y)}" stroke="${couleur}" stroke-width="${ep}"${pointille ? ' stroke-dasharray="6 4"' : ""} stroke-linecap="round"/><polygon points="${f1(b.x)},${f1(b.y)} ${f1(g.x)},${f1(g.y)} ${f1(d.x)},${f1(d.y)}" fill="${couleur}"/>`;
}

/** Texte lisible sur fond blanc (liseré blanc). `italique` pour les noms de vecteurs. */
export function texte(p: P2, t: string, couleur = TRAIT, taille = 15, italique = false, ancre = "middle"): string {
  return `<text x="${f1(p.x)}" y="${f1(p.y)}" font-size="${taille}" font-weight="700"${italique ? ' font-style="italic"' : ""} text-anchor="${ancre}" dominant-baseline="middle" fill="${couleur}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${t}</text>`;
}

/** Nom d'un vecteur surmonté d'une petite flèche (« u⃗ » dessiné). */
export function nomVecteur(p: P2, nom: string, couleur: string): string {
  const larg = nom.length * 9;
  return `${texte(p, nom, couleur, 16, nom.length === 1)}<line x1="${f1(p.x - larg / 2)}" y1="${f1(p.y - 12)}" x2="${f1(p.x + larg / 2)}" y2="${f1(p.y - 12)}" stroke="${couleur}" stroke-width="1.4"/><polygon points="${f1(p.x + larg / 2 + 3)},${f1(p.y - 12)} ${f1(p.x + larg / 2 - 2)},${f1(p.y - 14.5)} ${f1(p.x + larg / 2 - 2)},${f1(p.y - 9.5)}" fill="${couleur}"/>`;
}

/** Arc d'angle centré en o, du rayon r, entre les directions a1 et a2 (radians, sens trigonométrique du repère math). */
function arc(o: P2, r: number, a1: number, a2: number, couleur: string): string {
  const p = (a: number) => ({ x: o.x + r * Math.cos(a), y: o.y - r * Math.sin(a) });
  const d = a2 - a1;
  const grand = Math.abs(d) > Math.PI ? 1 : 0;
  const sens = d > 0 ? 0 : 1;
  const s = p(a1);
  const e = p(a2);
  return `<path d="M ${f1(s.x)} ${f1(s.y)} A ${r} ${r} 0 ${grand} ${sens} ${f1(e.x)} ${f1(e.y)}" fill="none" stroke="${couleur}" stroke-width="1.8"/>`;
}

/* ------------------------------------------------------------------------------------------------
 * Deux vecteurs de même origine et leur angle (56gen143, 56gen149 résultante, 56gen150)
 * ---------------------------------------------------------------------------------------------- */

export interface OptionsAngle {
  /** Angle entre les deux vecteurs (degrés, 0 à 180). */
  theta: number;
  nomU: string;
  nomV: string;
  /** Longueurs relatives (le plus long fait 230 px). */
  longU: number;
  longV: number;
  /** Texte de l'angle (« θ », « 40° »). */
  etiquetteAngle: string;
  /** Direction du premier vecteur (degrés). */
  directionU?: number;
  /** Trait horizontal en pointillé « sol » sous la figure (travail d'une force). */
  sol?: boolean;
}

export function figureAngle(o: OptionsAngle): string {
  const L = 360;
  const H = 240;
  const max = Math.max(o.longU, o.longV);
  const k = 200 / max;
  const lu = Math.max(100, o.longU * k);
  const lv = Math.max(100, o.longV * k);
  const du = ((o.directionU ?? 0) * Math.PI) / 180;
  const dv = du + (o.theta * Math.PI) / 180;
  // Coordonnées mathématiques (y vers le haut), origine en 0 : pointes, noms (du côté opposé à l'autre vecteur), arc.
  const pt = (l: number, a: number) => ({ x: l * Math.cos(a), y: l * Math.sin(a) });
  const decal = (p: { x: number; y: number }, a: number, d: number) => ({ x: p.x + d * Math.cos(a), y: p.y + d * Math.sin(a) });
  const tu = pt(lu, du);
  const tv = pt(lv, dv);
  const nu = decal(pt(lu * 0.62, du), du - Math.PI / 2, 20);
  const nv = decal(pt(lv * 0.62, dv), dv + Math.PI / 2, 20);
  const r = 34;
  const etiq = pt(r + 18, (du + dv) / 2);
  let tous = [{ x: 0, y: 0 }, tu, tv, nu, nv, etiq];
  let xs = tous.map((p) => p.x);
  let ys = tous.map((p) => p.y);
  // Trop grand pour le cadre (marges de 24 px) : on réduit les vecteurs, les noms restent à 20 px de leur flèche.
  const ech = Math.min(1, (L - 48) / (Math.max(...xs) - Math.min(...xs)), (H - 48) / (Math.max(...ys) - Math.min(...ys)));
  if (ech < 1) {
    for (const q of [tu, tv]) {
      q.x *= ech;
      q.y *= ech;
    }
    Object.assign(nu, decal(pt(lu * 0.62 * ech, du), du - Math.PI / 2, 20));
    Object.assign(nv, decal(pt(lv * 0.62 * ech, dv), dv + Math.PI / 2, 20));
    tous = [{ x: 0, y: 0 }, tu, tv, nu, nv, etiq];
    xs = tous.map((p) => p.x);
    ys = tous.map((p) => p.y);
  }
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const O = { x: L / 2 - cx, y: H / 2 + cy };
  const ecran = (p: { x: number; y: number }) => ({ x: O.x + p.x, y: O.y - p.y });
  const sol = o.sol ? `<line x1="12" y1="${f1(O.y + 6)}" x2="${L - 12}" y2="${f1(O.y + 6)}" stroke="${COUL.gris}" stroke-width="1.2" stroke-dasharray="4 4"/>` : "";
  const nomU = ecran(nu);
  const nomV = ecran(nv);
  const contenu = `${sol}${o.theta > 0.5 ? arc(O, r, du, dv, TRAIT) : ""}${fleche(O, ecran(tu), COUL.u)}${fleche(O, ecran(tv), COUL.v)}<circle cx="${f1(O.x)}" cy="${f1(O.y)}" r="3" fill="${TRAIT}"/>${nomVecteur({ x: nomU.x, y: nomU.y + 6 }, o.nomU, COUL.u)}${nomVecteur({ x: nomV.x, y: nomV.y + 6 }, o.nomV, COUL.v)}${o.theta > 0.5 ? texte(ecran(etiq), o.etiquetteAngle, TRAIT, 14) : ""}`;
  return cadre(L, H, contenu, `Deux vecteurs ${o.nomU} et ${o.nomV} de même origine, l'angle entre eux est marqué`);
}

/* ------------------------------------------------------------------------------------------------
 * Quadrillage (56gen144)
 * ---------------------------------------------------------------------------------------------- */

export interface OptionsQuadrillage {
  /** Points en unités du quadrillage (y vers le haut). */
  points: Record<string, P2>;
  vecteurs: { de: string; vers: string; couleur: string }[];
  /** Traits en pointillé (projections du corrigé), entre deux points nommés. */
  pointilles?: { de: string; vers: string }[];
  /** Bornes du quadrillage (unités). */
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

export function figureQuadrillage(o: OptionsQuadrillage): string {
  const nx = o.xmax - o.xmin;
  const ny = o.ymax - o.ymin;
  const pas = Math.min(32, Math.floor(316 / nx), Math.floor(290 / ny));
  const m = 22;
  const L = nx * pas + 2 * m;
  const H = ny * pas + 2 * m;
  const px = (p: P2) => ({ x: m + (p.x - o.xmin) * pas, y: m + (o.ymax - p.y) * pas });
  let g = "";
  for (let i = 0; i <= nx; i++) g += `<line x1="${m + i * pas}" y1="${m}" x2="${m + i * pas}" y2="${m + ny * pas}" stroke="${GRILLE}" stroke-width="1"/>`;
  for (let j = 0; j <= ny; j++) g += `<line x1="${m}" y1="${m + j * pas}" x2="${m + nx * pas}" y2="${m + j * pas}" stroke="${GRILLE}" stroke-width="1"/>`;
  const pt = (o.pointilles ?? []).map((t) => { const a = px(o.points[t.de]); const b = px(o.points[t.vers]); return `<line x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}" stroke="${TRAIT}" stroke-width="1.4" stroke-dasharray="5 4"/>`; }).join("");
  const fl = pt + o.vecteurs.map((v) => fleche(px(o.points[v.de]), px(o.points[v.vers]), v.couleur, 2.8)).join("");
  // Nom de chaque point : du côté opposé aux vecteurs qui partent ou arrivent.
  const noms = Object.entries(o.points)
    .map(([n, p]) => {
      const q = px(p);
      let dx = 0;
      let dy = 0;
      for (const v of o.vecteurs) {
        if (v.de === n || v.vers === n) {
          const autre = px(o.points[v.de === n ? v.vers : v.de]);
          const l = Math.hypot(autre.x - q.x, autre.y - q.y) || 1;
          dx += (autre.x - q.x) / l;
          dy += (autre.y - q.y) / l;
        }
      }
      const l = Math.hypot(dx, dy);
      const ox = l < 0.2 ? 10 : (-dx / l) * 13;
      const oy = l < 0.2 ? -10 : (-dy / l) * 13;
      return `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="3" fill="${TRAIT}"/>${texte({ x: Math.min(L - 8, Math.max(8, q.x + ox)), y: Math.min(H - 8, Math.max(8, q.y + oy)) }, n, TRAIT, 15)}`;
    })
    .join("");
  return cadre(L, H, `${g}${fl}${noms}`, `Quadrillage de mailles carrées d'une unité, avec les vecteurs ${o.vecteurs.map((v) => v.de + v.vers).join(" et ")}`, 360);
}

/* ------------------------------------------------------------------------------------------------
 * Solides et figures planes nommés (56gen145) : cube, tétraèdre régulier, triangle équilatéral
 * ---------------------------------------------------------------------------------------------- */

export interface P3 {
  x: number;
  y: number;
  z: number;
}

export interface OptionsSolide {
  /** Points nommés (coordonnées internes : x vers la droite, y en profondeur, z vers le haut). */
  points: Record<string, P3>;
  /** Arêtes du solide (noms), `cachee` en pointillé. */
  aretes: { a: string; b: string; cachee?: boolean }[];
  /** Points en plus (milieux, centres) : petits ronds, nommés. */
  extras: string[];
  /** Vecteurs mis en évidence (couleur). */
  vecteurs: { de: string; vers: string; couleur: string }[];
  /** Plan : pas de profondeur (triangle). */
  plan?: boolean;
  aria: string;
  /** Décalages imposés des noms (pixels), sinon vers l'extérieur depuis le centre. */
  decalages?: Record<string, P2>;
}

const ANGLE = (30 * Math.PI) / 180;
const K = 0.5;

export interface FigureSolide {
  svg: string;
  touchable: FigureSommets;
}

export function figureSolide(o: OptionsSolide): FigureSolide {
  const L = 400;
  const H = 320;
  const marge = 40;
  const proj = (p: P3) => ({ x: p.x + K * Math.cos(ANGLE) * p.y, y: p.z + K * Math.sin(ANGLE) * p.y });
  const brut = Object.fromEntries(Object.entries(o.points).map(([n, p]) => [n, proj(p)]));
  const xs = Object.values(brut).map((p) => p.x);
  const ys = Object.values(brut).map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const e = Math.min((L - 2 * marge) / (maxX - minX || 1), (H - 2 * marge) / (maxY - minY || 1));
  const dx = marge + (L - 2 * marge - (maxX - minX) * e) / 2;
  const dy = marge + (H - 2 * marge - (maxY - minY) * e) / 2;
  const px: Record<string, P2> = Object.fromEntries(Object.entries(brut).map(([n, p]) => [n, { x: dx + (p.x - minX) * e, y: H - dy - (p.y - minY) * e }]));
  const sommets = Object.keys(o.points).filter((n) => !o.extras.includes(n));
  const c = { x: sommets.reduce((a, n) => a + px[n].x, 0) / sommets.length, y: sommets.reduce((a, n) => a + px[n].y, 0) / sommets.length };

  const aretes = o.aretes
    .map((a) => {
      const p = px[a.a];
      const q = px[a.b];
      return `<line x1="${f1(p.x)}" y1="${f1(p.y)}" x2="${f1(q.x)}" y2="${f1(q.y)}" stroke="${TRAIT}" stroke-width="${a.cachee ? 1.4 : 1.8}"${a.cachee ? ' stroke-dasharray="5 4"' : ' stroke-linecap="round"'}/>`;
    })
    .join("");
  // Deux vecteurs portés par la même droite et qui se chevauchent : le second est décalé de 6 px (sinon il cache le premier).
  const decale = (i: number): P2 => {
    if (i === 0 || o.vecteurs.length < 2) return { x: 0, y: 0 };
    const a = o.vecteurs[0];
    const b = o.vecteurs[i];
    const p0 = px[a.de];
    const p1 = px[a.vers];
    const q0 = px[b.de];
    const q1 = px[b.vers];
    const d = { x: p1.x - p0.x, y: p1.y - p0.y };
    const L = Math.hypot(d.x, d.y) || 1;
    const dist = (q: P2) => Math.abs(d.x * (q.y - p0.y) - d.y * (q.x - p0.x)) / L;
    if (dist(q0) > 1 || dist(q1) > 1) return { x: 0, y: 0 };
    const t = (q: P2) => (d.x * (q.x - p0.x) + d.y * (q.y - p0.y)) / (L * L);
    const [t0, t1] = [t(q0), t(q1)].sort((x, y) => x - y);
    if (t1 < 1e-6 || t0 > 1 - 1e-6) return { x: 0, y: 0 };
    return { x: (-d.y / L) * 6, y: (d.x / L) * 6 };
  };
  const vecteurs = o.vecteurs
    .map((v, i) => {
      const dd = decale(i);
      return fleche({ x: px[v.de].x + dd.x, y: px[v.de].y + dd.y }, { x: px[v.vers].x + dd.x, y: px[v.vers].y + dd.y }, v.couleur, 3);
    })
    .join("");
  const noms = Object.keys(o.points)
    .map((n) => {
      const p = px[n];
      let off = o.decalages?.[n];
      if (!off) {
        const ddx = p.x - c.x;
        const ddy = p.y - c.y;
        const l = Math.hypot(ddx, ddy);
        off = l < 4 ? { x: 12, y: -12 } : { x: (ddx / l) * 16, y: (ddy / l) * 16 };
      }
      const r = o.extras.includes(n) ? 3.2 : 2.8;
      return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${r}" fill="${TRAIT}"/>${texte({ x: Math.min(L - 10, Math.max(10, p.x + off.x)), y: Math.min(H - 10, Math.max(10, p.y + off.y)) }, n, TRAIT, 14)}`;
    })
    .join("");
  const svg = cadre(L, H, `${aretes}${vecteurs}${noms}`, o.aria);
  const touchable: FigureSommets = {
    svg,
    largeur: L,
    hauteur: H,
    points: Object.keys(o.points).map((n) => ({ nom: n, x: px[n].x, y: px[n].y, genre: o.extras.includes(n) ? ("point" as const) : ("sommet" as const) })),
  };
  return { svg, touchable };
}

/* ------------------------------------------------------------------------------------------------
 * Plan incliné (56gen150) : pente d'angle α, objet, déplacement et poids
 * ---------------------------------------------------------------------------------------------- */

export function figurePente(alphaDeg: number, monte: boolean, nomForce = "P"): string {
  const L = 360;
  const H = 240;
  const a = (Math.max(8, Math.min(40, alphaDeg)) * Math.PI) / 180;
  const A = { x: 30, y: 200 };
  const long = 290;
  const B = { x: A.x + long * Math.cos(a), y: A.y - long * Math.sin(a) };
  const C = { x: B.x, y: A.y };
  const pente = `<polygon points="${f1(A.x)},${f1(A.y)} ${f1(B.x)},${f1(B.y)} ${f1(C.x)},${f1(C.y)}" fill="#f1f3f5" stroke="${TRAIT}" stroke-width="1.6"/>`;
  // Objet au milieu de la pente.
  const t = 0.62;
  const M = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
  const n = { x: -Math.sin(a), y: -Math.cos(a) }; // normale vers le haut (repère SVG)
  const tg = { x: Math.cos(a), y: -Math.sin(a) };
  const cote = 26;
  const c0 = M;
  const c1 = { x: M.x + tg.x * cote, y: M.y + tg.y * cote };
  const c2 = { x: c1.x + n.x * cote, y: c1.y + n.y * cote };
  const c3 = { x: M.x + n.x * cote, y: M.y + n.y * cote };
  const boite = `<polygon points="${[c0, c1, c2, c3].map((p) => `${f1(p.x)},${f1(p.y)}`).join(" ")}" fill="#e7f5ff" stroke="${TRAIT}" stroke-width="1.4"/>`;
  const G = { x: (c0.x + c2.x) / 2, y: (c0.y + c2.y) / 2 };
  const s = monte ? 1 : -1;
  const D = { x: G.x + s * tg.x * 92, y: G.y + s * tg.y * 92 };
  const Pp = { x: G.x, y: Math.min(G.y + 78, H - 26) };
  const arcAlpha = arc(A, 44, 0, a, TRAIT);
  const contenu = `${pente}${arcAlpha}${texte({ x: A.x + 60, y: A.y - 11 }, "α", TRAIT, 14)}${boite}${fleche(G, D, COUL.v, 2.8)}${fleche(G, Pp, COUL.u, 2.8)}${nomVecteur({ x: D.x + 6, y: D.y - 16 }, "d", COUL.v)}${nomVecteur({ x: Pp.x + 16, y: Pp.y - 10 }, nomForce, COUL.u)}`;
  return cadre(L, H, contenu, `Plan incliné d'angle alpha ; l'objet ${monte ? "monte" : "descend"} la pente ; le poids est vertical, vers le bas`);
}
