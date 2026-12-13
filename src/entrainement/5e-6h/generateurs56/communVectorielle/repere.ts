import type { V3 } from "./index";
import { v3 } from "./index";

/**
 * Figure « repère orthonormé de l'espace » de 56gen131 (manuel : explorations 1–2, synthèse 1, fig. 2 et 12) : axes Ox
 * (vers l'avant, en bas à gauche), Oy (vers la droite), Oz (vers le haut) en perspective cavalière à 30° (coefficient
 * 0,5, comme les figures du chapitre), graduations, un parallélépipède rectangle aux arêtes parallèles aux axes, ses
 * sommets nommés. Arêtes cachées en pointillé (celles du sommet le plus « au fond » : x, y et z les plus petits). Variante
 * sans axes : un petit trièdre dans un coin donne l'orientation des axes. Une chaîne SVG pour l'écran ET le papier ; fond
 * blanc, couleurs fixes (lisible en thème sombre et à l'impression).
 */

const TRAIT = "#1b1c2b";
const AXE = "#3b5bdb";
const K = 0.5;
const C30 = Math.cos(Math.PI / 6);
const S30 = Math.sin(Math.PI / 6);
const f1 = (x: number) => x.toFixed(1);

/** Projection cavalière (repère « écran » sans échelle, y vers le bas). */
const proj = (p: V3) => ({ x: p.y - K * C30 * p.x, y: -p.z + K * S30 * p.x });

export interface PaveRepere {
  /** Sommet aux plus petites coordonnées, et dimensions selon x, y, z. */
  coin: V3;
  dims: [number, number, number];
  /** Nom de chaque sommet, clé « ijk » (0 ⁄ 1 : petit ⁄ grand x, y, z). */
  noms: Record<string, string>;
}

export interface OptionsRepere {
  axes: boolean;
  pave: PaveRepere;
  /** Points en plus (milieux…) : nom et position. */
  points?: { nom: string; p: V3 }[];
  /** Segments mis en évidence (couleur). */
  segments?: { a: V3; b: V3; couleur: string }[];
}

export const sommetPave = (pv: PaveRepere, cle: string): V3 =>
  v3(pv.coin.x + (cle[0] === "1" ? pv.dims[0] : 0), pv.coin.y + (cle[1] === "1" ? pv.dims[1] : 0), pv.coin.z + (cle[2] === "1" ? pv.dims[2] : 0));
export const CLES_PAVE = ["000", "100", "110", "010", "001", "101", "111", "011"];

export function figureRepere(o: OptionsRepere): string {
  const pv = o.pave;
  const sommets = CLES_PAVE.map((c) => ({ cle: c, nom: pv.noms[c], p: sommetPave(pv, c) }));
  const maxs = [pv.coin.x + pv.dims[0], pv.coin.y + pv.dims[1], pv.coin.z + pv.dims[2]];
  // Points à faire tenir dans le cadre.
  const pts: V3[] = sommets.map((s) => s.p);
  const finAxes = o.axes ? [Math.max(maxs[0], 1) + 1.6, Math.max(maxs[1], 1) + 1.2, Math.max(maxs[2], 1) + 1.2] : [0, 0, 0];
  if (o.axes) pts.push(v3(0, 0, 0), v3(finAxes[0], 0, 0), v3(0, finAxes[1], 0), v3(0, 0, finAxes[2]), v3(-0.6, 0, 0), v3(0, -0.6, 0));
  for (const q of o.points ?? []) pts.push(q.p);
  const pr = pts.map(proj);
  const minX = Math.min(...pr.map((p) => p.x));
  const maxX = Math.max(...pr.map((p) => p.x));
  const minY = Math.min(...pr.map((p) => p.y));
  const maxY = Math.max(...pr.map((p) => p.y));
  const L = 400;
  const marge = 34;
  const H0 = 300;
  const ech = Math.min((L - 2 * marge - (o.axes ? 0 : 70)) / Math.max(maxX - minX, 1e-9), (H0 - 2 * marge) / Math.max(maxY - minY, 1e-9), 46);
  const H = Math.round(Math.max(200, (maxY - minY) * ech + 2 * marge));
  const larg = (maxX - minX) * ech;
  const dx = (L - (o.axes ? 0 : 70) - larg) / 2 - minX * ech;
  const dy = (H - (maxY - minY) * ech) / 2 - minY * ech;
  const px = (p: V3) => {
    const q = proj(p);
    return { x: q.x * ech + dx, y: q.y * ech + dy };
  };
  const ligne = (a: V3, b: V3, couleur: string, ep: number, pointille: boolean) => {
    const pa = px(a);
    const pb = px(b);
    return `<line x1="${f1(pa.x)}" y1="${f1(pa.y)}" x2="${f1(pb.x)}" y2="${f1(pb.y)}" stroke="${couleur}" stroke-width="${ep}"${pointille ? ' stroke-dasharray="5 4"' : ' stroke-linecap="round"'}/>`;
  };
  const texte = (x: number, y: number, t: string, couleur = TRAIT, taille = 14, italique = false) =>
    `<text x="${f1(x)}" y="${f1(y)}" font-size="${taille}" font-weight="700"${italique ? ' font-style="italic"' : ""} text-anchor="middle" dominant-baseline="middle" fill="${couleur}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${t}</text>`;
  const fleche = (a: V3, b: V3, couleur: string, nom: string) => {
    const pa = px(a);
    const pb = px(b);
    const Lg = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
    const ux = (pb.x - pa.x) / Lg;
    const uy = (pb.y - pa.y) / Lg;
    const bx = pb.x - ux * 9;
    const by = pb.y - uy * 9;
    const tete = `${f1(pb.x)},${f1(pb.y)} ${f1(bx - uy * 4)},${f1(by + ux * 4)} ${f1(bx + uy * 4)},${f1(by - ux * 4)}`;
    return `<line x1="${f1(pa.x)}" y1="${f1(pa.y)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${couleur}" stroke-width="1.4"/><polygon points="${tete}" fill="${couleur}"/>${texte(pb.x + ux * 12 - uy * 8, pb.y + uy * 12 + ux * 8, nom, couleur, 14, true)}`;
  };

  let axes = "";
  if (o.axes) {
    const O = v3(0, 0, 0);
    axes += fleche(v3(-0.6, 0, 0), v3(finAxes[0], 0, 0), AXE, "x");
    axes += fleche(v3(0, -0.6, 0), v3(0, finAxes[1], 0), AXE, "y");
    axes += fleche(v3(0, 0, -0.4), v3(0, 0, finAxes[2]), AXE, "z");
    // Graduations : un trait par unité, « 1 » écrit sur chaque axe.
    const tics: string[] = [];
    const n = [Math.floor(finAxes[0] - 0.8), Math.floor(finAxes[1] - 0.6), Math.floor(finAxes[2] - 0.6)];
    for (let i = 1; i <= n[0]; i++) {
      const p = px(v3(i, 0, 0));
      tics.push(`<line x1="${f1(p.x - 4)}" y1="${f1(p.y)}" x2="${f1(p.x + 4)}" y2="${f1(p.y)}" stroke="${AXE}" stroke-width="1.3"/>`);
      if (i === 1) tics.push(texte(p.x - 12, p.y - 4, "1", AXE, 12));
    }
    for (let i = 1; i <= n[1]; i++) {
      const p = px(v3(0, i, 0));
      tics.push(`<line x1="${f1(p.x)}" y1="${f1(p.y - 4)}" x2="${f1(p.x)}" y2="${f1(p.y + 4)}" stroke="${AXE}" stroke-width="1.3"/>`);
      if (i === 1) tics.push(texte(p.x, p.y + 13, "1", AXE, 12));
    }
    for (let i = 1; i <= n[2]; i++) {
      const p = px(v3(0, 0, i));
      tics.push(`<line x1="${f1(p.x - 4)}" y1="${f1(p.y)}" x2="${f1(p.x + 4)}" y2="${f1(p.y)}" stroke="${AXE}" stroke-width="1.3"/>`);
      if (i === 1) tics.push(texte(p.x - 12, p.y, "1", AXE, 12));
    }
    axes += tics.join("");
    void O;
  } else {
    // Trièdre d'orientation dans le coin en bas à droite.
    const o0 = { x: L - 44, y: H - 40 };
    const bras = (q: V3, nom: string) => {
      const d = proj(q);
      const Lg = Math.hypot(d.x, d.y);
      const ux = d.x / Lg;
      const uy = d.y / Lg;
      const b = { x: o0.x + ux * 26, y: o0.y + uy * 26 };
      const bx = b.x - ux * 7;
      const by = b.y - uy * 7;
      return `<line x1="${f1(o0.x)}" y1="${f1(o0.y)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${AXE}" stroke-width="1.4"/><polygon points="${f1(b.x)},${f1(b.y)} ${f1(bx - uy * 3.5)},${f1(by + ux * 3.5)} ${f1(bx + uy * 3.5)},${f1(by - ux * 3.5)}" fill="${AXE}"/>${texte(b.x + ux * 9, b.y + uy * 9, nom, AXE, 13, true)}`;
    };
    axes = bras(v3(1, 0, 0), "x") + bras(v3(0, 1, 0), "y") + bras(v3(0, 0, 1), "z");
  }

  // Arêtes : douze, cachées celles du sommet « 000 ».
  const aretes: [string, string][] = [
    ["000", "100"],
    ["100", "110"],
    ["110", "010"],
    ["010", "000"],
    ["001", "101"],
    ["101", "111"],
    ["111", "011"],
    ["011", "001"],
    ["000", "001"],
    ["100", "101"],
    ["110", "111"],
    ["010", "011"],
  ];
  // Solide à l'origine : ses trois arêtes cachées sont sur les axes, déjà tracés (pas de pointillé par-dessus).
  const surAxe = o.axes && pv.coin.x === 0 && pv.coin.y === 0 && pv.coin.z === 0;
  const corps = aretes
    .filter(([a, b]) => !(surAxe && (a === "000" || b === "000")))
    .map(([a, b]) => ligne(sommetPave(pv, a), sommetPave(pv, b), TRAIT, a === "000" || b === "000" ? 1.3 : 1.8, a === "000" || b === "000"))
    .join("");
  const segs = (o.segments ?? []).map((s) => ligne(s.a, s.b, s.couleur, 2.6, false)).join("");

  // Noms des sommets : vers l'extérieur, depuis le centre du pavé (dessin).
  const centre = px(v3(pv.coin.x + pv.dims[0] / 2, pv.coin.y + pv.dims[1] / 2, pv.coin.z + pv.dims[2] / 2));
  const noms = sommets
    .map((s) => {
      const p = px(s.p);
      let ux = p.x - centre.x;
      let uy = p.y - centre.y;
      const Lg = Math.hypot(ux, uy) || 1;
      ux /= Lg;
      uy /= Lg;
      // Sommet à l'origine : nom en haut à gauche (entre Oz et le prolongement de Oy), jamais sur les axes.
      if (o.axes && s.p.x === 0 && s.p.y === 0 && s.p.z === 0) return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="2.6" fill="${TRAIT}"/>${texte(p.x - 12, p.y - 12, s.nom)}`;
      return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="2.6" fill="${TRAIT}"/>${texte(p.x + ux * 14, p.y + uy * 13, s.nom)}`;
    })
    .join("");
  const plus = (o.points ?? [])
    .map((q) => {
      const p = px(q.p);
      return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="3" fill="#e8590c"/>${texte(p.x + 11, p.y - 11, q.nom, "#e8590c")}`;
    })
    .join("");
  return `<svg width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:10px auto 16px;max-width:400px;width:100%;border:1px solid #e6e6f0;border-radius:8px;background:#ffffff;" role="img" aria-label="Parallélépipède rectangle dans un repère de l'espace, en perspective cavalière">
<rect x="0" y="0" width="${L}" height="${H}" fill="#ffffff"/>
${axes}${corps}${segs}${noms}${plus}
</svg>`;
}
