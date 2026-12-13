import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import {
  calculerEchelleProjection,
  calculerGeometrieSolide3D,
  calculerSegmentsDroite,
  HAUTEUR_SVG,
  LARGEUR_SVG,
  positionLabelExterieur,
  projeter3DVersPixel,
} from "../../../4e/ui/solide3DSketch";
import type { Droite, Plan, Scene, V3 } from "./index";
import { P, SOMMETS, add, alignes, cross, dot, mul, normale, ordonnerPolygone, solideDe, sub, v3 } from "./index";

/**
 * Figure des générateurs 56gen126–56gen129 : le solide en perspective cavalière (mêmes fonctions que les croquis de
 * la 4e, `4e/ui/solide3DSketch.ts` : arêtes cachées en pointillé), les droites mises en évidence (prolongées, partie
 * cachée en pointillé), les plans teintés (section du solide), les points en plus (centres, milieux) nommés. Une seule
 * chaîne SVG sert à l'écran, à la figure touchable (`FigureSommets`) et au papier. Fond blanc, couleurs fixes : la
 * figure se lit aussi en thème sombre et à l'impression.
 */

const TRAIT = "#1b1c2b";
const BORDURE = "#e6e6f0";
export const COULEURS = { d1: "#e8590c", d2: "#0c8599", alpha: "#6d28d9", beta: "#2b8a3e", reponse: "#2b8a3e" } as const;

export interface DroiteMiseEnEvidence {
  d: Droite;
  couleur: string;
  /** Nom écrit au bout de la droite (« d »), facultatif. */
  nom?: string;
  epaisseur?: number;
}
export interface PlanMisEnEvidence {
  pl: Plan;
  couleur: string;
  /** « α », « β » : écrit dans le plan. */
  nom?: string;
}
export interface SegmentMisEnEvidence {
  a: string;
  b: string;
  couleur: string;
}

export interface OptionsFigure {
  droites?: DroiteMiseEnEvidence[];
  plans?: PlanMisEnEvidence[];
  segments?: SegmentMisEnEvidence[];
  /** Points en plus à dessiner (défaut : tous ceux de la scène). */
  extras?: string[];
}

const f1 = (x: number) => x.toFixed(1);

/** Section du solide par le plan passant par trois points nommés (polygone 3D, ordonné) ; `null` si alignés. */
export function sectionPlan(s: Scene, noms: string[]): V3[] | null {
  if (noms.length < 3) return null;
  const pts = noms.map((n) => P(s, n));
  if (alignes(pts[0], pts[1], pts[2])) return null;
  const n = normale(s, noms.slice(0, 3));
  const o = pts[0];
  const f = (q: V3) => dot(n, sub(q, o));
  const aretes: [string, string][] = [
    ["A", "B"],
    ["B", "C"],
    ["C", "D"],
    ["D", "A"],
    ["E", "F"],
    ["F", "G"],
    ["G", "H"],
    ["H", "E"],
    ["A", "E"],
    ["B", "F"],
    ["C", "G"],
    ["D", "H"],
  ];
  const res: V3[] = [];
  const ajouter = (q: V3) => {
    if (!res.some((r) => Math.abs(r.x - q.x) + Math.abs(r.y - q.y) + Math.abs(r.z - q.z) < 1e-7)) res.push(q);
  };
  for (const [a, b] of aretes) {
    const pa = P(s, a);
    const pb = P(s, b);
    const fa = f(pa);
    const fb = f(pb);
    const eps = 1e-9 * Math.max(1, Math.abs(fa) + Math.abs(fb));
    if (Math.abs(fa) <= eps) ajouter(pa);
    if (Math.abs(fb) <= eps) ajouter(pb);
    if ((fa < -eps && fb > eps) || (fa > eps && fb < -eps)) ajouter(add(pa, mul(sub(pb, pa), fa / (fa - fb))));
  }
  if (res.length < 3) return null;
  const c = mul(res.reduce((acc, p) => add(acc, p), v3(0, 0, 0)), 1 / res.length);
  const e1 = sub(res[0], c);
  const e2 = cross(n, e1);
  return res.map((p) => ({ p, a: Math.atan2(dot(sub(p, c), e2), dot(sub(p, c), e1)) })).sort((x, y) => x.a - y.a).map((x) => x.p);
}

export interface FigureConstruite {
  svg: string;
  /** Pour la désignation par la figure (`saisie: { type: "sommets" }`). */
  touchable: FigureSommets;
}

export function construireFigure(s: Scene, o: OptionsFigure = {}): FigureConstruite {
  const solide = solideDe(s);
  const geo = calculerGeometrieSolide3D(solide);
  const echelle = calculerEchelleProjection(solide);
  const px = (q: V3) => projeter3DVersPixel(q, echelle);
  const extras = o.extras ?? s.extras;

  const ligne = (a: { x: number; y: number }, b: { x: number; y: number }, couleur: string, ep: number, pointille: boolean) =>
    `<line x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}" stroke="${couleur}" stroke-width="${ep}"${pointille ? ' stroke-dasharray="5 4"' : ' stroke-linecap="round"'}/>`;

  const cachees = geo.aretes.filter((a) => !a.visible).map((a) => ligne(geo.sommetsPixel[a.sommets[0]], geo.sommetsPixel[a.sommets[1]], TRAIT, 1.4, true)).join("");
  const visibles = geo.aretes.filter((a) => a.visible).map((a) => ligne(geo.sommetsPixel[a.sommets[0]], geo.sommetsPixel[a.sommets[1]], TRAIT, 1.75, false)).join("");

  const texteNom = (x: number, y: number, t: string, couleur: string, taille = 15) =>
    `<text x="${f1(x)}" y="${f1(y)}" font-size="${taille}" font-weight="700" font-style="italic" text-anchor="middle" dominant-baseline="middle" fill="${couleur}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${t}</text>`;

  const plans = (o.plans ?? [])
    .map((p) => {
      const sec = sectionPlan(s, p.pl);
      if (!sec) return "";
      const pts = sec.map(px);
      const poly = `<polygon points="${pts.map((q) => `${f1(q.x)},${f1(q.y)}`).join(" ")}" fill="${p.couleur}" fill-opacity="0.2" stroke="${p.couleur}" stroke-width="1.6" stroke-linejoin="round"/>`;
      if (!p.nom) return poly;
      // Nom du plan : près d'un coin du polygone, vers l'intérieur.
      const c = { x: pts.reduce((a, q) => a + q.x, 0) / pts.length, y: pts.reduce((a, q) => a + q.y, 0) / pts.length };
      const coin = pts.reduce((m, q) => (q.y > m.y ? q : m), pts[0]);
      return poly + texteNom(coin.x + (c.x - coin.x) * 0.28, coin.y + (c.y - coin.y) * 0.28, p.nom, p.couleur, 17);
    })
    .join("");

  const droites = (o.droites ?? [])
    .map((d) => {
      const segs = calculerSegmentsDroite(solide, P(s, d.d[0]), P(s, d.d[1]));
      const ep = d.epaisseur ?? 3;
      const traits = segs.map((g) => ligne({ x: g.x1, y: g.y1 }, { x: g.x2, y: g.y2 }, d.couleur, g.cache ? ep * 0.75 : ep, g.cache)).join("");
      if (!d.nom || segs.length === 0) return traits;
      const fin = segs[segs.length - 1];
      const dx = fin.x2 - fin.x1;
      const dy = fin.y2 - fin.y1;
      const l = Math.hypot(dx, dy) || 1;
      return traits + texteNom(fin.x2 - (dx / l) * 4 + (-dy / l) * 12, fin.y2 - (dy / l) * 4 + (dx / l) * 12, d.nom, d.couleur, 17);
    })
    .join("");

  const segments = (o.segments ?? []).map((g) => ligne(px(P(s, g.a)), px(P(s, g.b)), g.couleur, 3.5, false)).join("");

  const nomPoint = (x: number, y: number, t: string) =>
    `<text x="${f1(x)}" y="${f1(y)}" font-size="14" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="${TRAIT}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${t}</text>`;
  const sommets = SOMMETS.map((n) => {
    const p = geo.sommetsPixel[n];
    const l = geo.labelsSommetsPixel[n];
    return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="2.8" fill="${TRAIT}"/>${nomPoint(l.x, l.y, n)}`;
  }).join("");
  const pointsPlus = extras
    .map((n) => {
      const q = P(s, n);
      const p = px(q);
      let l = positionLabelExterieur(solide, q, 14);
      if (Math.hypot(l.x - p.x, l.y - p.y) < 5) l = { x: p.x + 11, y: p.y - 11 };
      return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="3.2" fill="${TRAIT}"/>${nomPoint(l.x, l.y, n)}`;
    })
    .join("");

  const svg = `<svg width="${LARGEUR_SVG}" height="${HAUTEUR_SVG}" viewBox="0 0 ${LARGEUR_SVG} ${HAUTEUR_SVG}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:10px auto 16px;max-width:380px;width:100%;border:1px solid ${BORDURE};border-radius:8px;background:#ffffff;" role="img" aria-label="${s.cube ? "Cube" : "Parallélépipède rectangle"} ABCDEFGH en perspective cavalière">
<rect x="0" y="0" width="${LARGEUR_SVG}" height="${HAUTEUR_SVG}" fill="#ffffff"/>
${plans}${cachees}${visibles}${droites}${segments}${sommets}${pointsPlus}
</svg>`;

  const pointsTouchables = [
    ...SOMMETS.map((n) => ({ nom: n as string, ...geo.sommetsPixel[n], genre: "sommet" as const })),
    ...extras.map((n) => ({ nom: n, ...px(P(s, n)), genre: "point" as const })),
  ];
  const touchable: FigureSommets = {
    svg,
    largeur: LARGEUR_SVG,
    hauteur: HAUTEUR_SVG,
    points: pointsTouchables,
    droite: (a, b) => {
      const pa = s.points[a];
      const pb = s.points[b];
      if (!pa || !pb || a === b) return null;
      const segs = calculerSegmentsDroite(solide, pa, pb);
      if (segs.length === 0) return null;
      return { x1: segs[0].x1, y1: segs[0].y1, x2: segs[segs.length - 1].x2, y2: segs[segs.length - 1].y2 };
    },
    plan: (noms) => {
      if (noms.some((n) => !s.points[n])) return null;
      const sec = sectionPlan(s, noms.slice(0, 3));
      return sec ? sec.map(px) : null;
    },
  };
  return { svg, touchable };
}

/** Nom d'un plan pour la figure (sommets dans l'ordre du polygone) — réexport pratique. */
export const ordonner = ordonnerPolygone;
