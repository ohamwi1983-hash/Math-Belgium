import type { V3 } from "./index";
import { v3 } from "./index";

/**
 * Figure « repère orthonormé de l'espace » des générateurs 56gen153–164 : axes Ox (vers l'avant, en bas à gauche), Oy (vers
 * la droite), Oz (vers le haut) en perspective cavalière à 30° (coefficient 0,5, comme les figures des chapitres
 * « Orthogonalité » et « Géométrie vectorielle » et le manuel, fig. 5 à 12 et 21–22), graduations ; plans dessinés par un
 * polygone teinté (leurs traces ou un morceau), droites par un segment épais, points nommés. Une chaîne SVG pour l'écran,
 * le papier et le corrigé ; fond blanc, couleurs fixes (lisible en thème sombre et à l'impression).
 */

const TRAIT = "#1b1c2b";
const AXE = "#3b5bdb";
const K = 0.5;
const C30 = Math.cos(Math.PI / 6);
const S30 = Math.sin(Math.PI / 6);
const f1 = (x: number) => x.toFixed(1);
const proj = (p: V3) => ({ x: p.y - K * C30 * p.x, y: -p.z + K * S30 * p.x });

export const COULEURS_PLANS = ["#2f9e44", "#e8590c", "#7048e8"];

export interface OptionsFigureA {
  /** Longueur des demi-axes positifs (x, y, z) et négatifs. */
  axes: [number, number, number];
  negatifs?: [number, number, number];
  plans?: { pts: V3[]; couleur: string; nom?: string }[];
  droites?: { a: V3; b: V3; couleur: string; nom?: string; pointille?: boolean }[];
  points?: { nom: string; p: V3; couleur?: string; dx?: number; dy?: number }[];
  /** Graduations écrites (« 1 », « 2 »…) : toutes, ou seulement « 1 » (défaut). */
  toutesGraduations?: boolean;
  aria: string;
  largeur?: number;
}

export function figureRepereA(o: OptionsFigureA): string {
  const neg = o.negatifs ?? [0.6, 0.6, 0.6];
  const pts: V3[] = [v3(o.axes[0] + 0.9, 0, 0), v3(0, o.axes[1] + 0.9, 0), v3(0, 0, o.axes[2] + 0.9), v3(-neg[0], 0, 0), v3(0, -neg[1], 0), v3(0, 0, -neg[2])];
  for (const p of o.plans ?? []) pts.push(...p.pts);
  for (const d of o.droites ?? []) pts.push(d.a, d.b);
  for (const q of o.points ?? []) pts.push(q.p);
  const pr = pts.map(proj);
  const minX = Math.min(...pr.map((p) => p.x));
  const maxX = Math.max(...pr.map((p) => p.x));
  const minY = Math.min(...pr.map((p) => p.y));
  const maxY = Math.max(...pr.map((p) => p.y));
  const L = o.largeur ?? 380;
  const marge = 30;
  const ech = Math.min((L - 2 * marge) / Math.max(maxX - minX, 1e-9), (320 - 2 * marge) / Math.max(maxY - minY, 1e-9), 44);
  const H = Math.round(Math.max(200, (maxY - minY) * ech + 2 * marge));
  const dx = (L - (maxX - minX) * ech) / 2 - minX * ech;
  const dy = (H - (maxY - minY) * ech) / 2 - minY * ech;
  const px = (p: V3) => {
    const q = proj(p);
    return { x: q.x * ech + dx, y: q.y * ech + dy };
  };
  const texte = (x: number, y: number, t: string, couleur = TRAIT, taille = 14, italique = false) =>
    `<text x="${f1(x)}" y="${f1(y)}" font-size="${taille}" font-weight="700"${italique ? ' font-style="italic"' : ""} text-anchor="middle" dominant-baseline="middle" fill="${couleur}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${t}</text>`;
  const fleche = (a: V3, b: V3, nom: string) => {
    const pa = px(a);
    const pb = px(b);
    const Lg = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
    const ux = (pb.x - pa.x) / Lg;
    const uy = (pb.y - pa.y) / Lg;
    const bx = pb.x - ux * 9;
    const by = pb.y - uy * 9;
    return `<line x1="${f1(pa.x)}" y1="${f1(pa.y)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${AXE}" stroke-width="1.4"/><polygon points="${f1(pb.x)},${f1(pb.y)} ${f1(bx - uy * 4)},${f1(by + ux * 4)} ${f1(bx + uy * 4)},${f1(by - ux * 4)}" fill="${AXE}"/>${texte(pb.x + ux * 11 - uy * 8, pb.y + uy * 11 + ux * 8, nom, AXE, 14, true)}`;
  };
  let axes = fleche(v3(-neg[0], 0, 0), v3(o.axes[0] + 0.9, 0, 0), "x") + fleche(v3(0, -neg[1], 0), v3(0, o.axes[1] + 0.9, 0), "y") + fleche(v3(0, 0, -neg[2]), v3(0, 0, o.axes[2] + 0.9), "z");
  const tics: string[] = [];
  const graduer = (axe: number) => {
    const bas = -Math.floor(neg[axe] - 0.2);
    for (let i = bas; i <= Math.floor(o.axes[axe] + 0.2); i++) {
      if (i === 0) continue;
      const q = [0, 0, 0];
      q[axe] = i;
      const p = px(v3(q[0], q[1], q[2]));
      if (axe === 1) tics.push(`<line x1="${f1(p.x)}" y1="${f1(p.y - 4)}" x2="${f1(p.x)}" y2="${f1(p.y + 4)}" stroke="${AXE}" stroke-width="1.3"/>`);
      else tics.push(`<line x1="${f1(p.x - 4)}" y1="${f1(p.y)}" x2="${f1(p.x + 4)}" y2="${f1(p.y)}" stroke="${AXE}" stroke-width="1.3"/>`);
      if (i === 1 || o.toutesGraduations) {
        const lab = `${i}`.replace("-", "−");
        if (axe === 0) tics.push(texte(p.x - 13, p.y - 4, lab, AXE, 12));
        else if (axe === 1) tics.push(texte(p.x, p.y + 13, lab, AXE, 12));
        else tics.push(texte(p.x - 13, p.y, lab, AXE, 12));
      }
    }
  };
  [0, 1, 2].forEach(graduer);
  axes += tics.join("") + texte(px(v3(0, 0, 0)).x - 10, px(v3(0, 0, 0)).y + 10, "0", AXE, 12);
  const plans = (o.plans ?? [])
    .map((p) => {
      const q = p.pts.map(px);
      const cx = q.reduce((s, r) => s + r.x, 0) / q.length;
      const cy = q.reduce((s, r) => s + r.y, 0) / q.length;
      return `<polygon points="${q.map((r) => `${f1(r.x)},${f1(r.y)}`).join(" ")}" fill="${p.couleur}" fill-opacity="0.28" stroke="${p.couleur}" stroke-width="1.6" stroke-linejoin="round"/>${p.nom ? texte(cx, cy, p.nom, p.couleur, 15, true) : ""}`;
    })
    .join("");
  const droites = (o.droites ?? [])
    .map((d) => {
      const a = px(d.a);
      const b = px(d.b);
      return `<line x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}" stroke="${d.couleur}" ${d.pointille ? 'stroke-width="1.3" stroke-dasharray="5 4"' : 'stroke-width="2.6" stroke-linecap="round"'}/>${d.nom ? texte(b.x + 10, b.y - 10, d.nom, d.couleur, 15, true) : ""}`;
    })
    .join("");
  const points = (o.points ?? [])
    .map((q) => {
      const p = px(q.p);
      const c = q.couleur ?? "#c2255c";
      return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="3.2" fill="${c}"/>${texte(p.x + (q.dx ?? 12), p.y + (q.dy ?? -12), q.nom, c)}`;
    })
    .join("");
  return `<svg width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:10px auto 16px;max-width:${L}px;width:100%;border:1px solid #e6e6f0;border-radius:8px;background:#ffffff;" role="img" aria-label="${o.aria}">
<rect x="0" y="0" width="${L}" height="${H}" fill="#ffffff"/>
${plans}${axes}${droites}${points}
</svg>`;
}
