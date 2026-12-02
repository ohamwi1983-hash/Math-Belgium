/**
 * Figures des générateurs 56gen48 (pression d'un son) et 56gen50 (oscillogramme, courant alternatif) :
 * repère quadrillé (un carreau = `pasX` en t, `pasY` en ordonnée), axes fléchés nommés (« t », « p », « U »,
 * « i »), graduations écrites aux seules abscisses / ordonnées demandées (sur des lignes du quadrillage),
 * courbes tracées dans un groupe décalé (AUCUN `<svg>` imbriqué, identifiant ni `clipPath` : elles restent dans la fenêtre), points
 * marqués, légende. Style « écran d'oscilloscope » (`oscilloscope`) : divisions plus marquées, aucune
 * graduation chiffrée (on lit des divisions × la sensibilité). Chaîne SVG autonome, la même à l'écran, sur
 * papier (`enteteHtml`) et dans le corrigé (`figureHtml`). Toute valeur à LIRE tombe sur une ligne du
 * quadrillage (les générateurs le garantissent).
 */

export interface CourbeOnde {
  f: (t: number) => number;
  couleur: string;
  pointilles?: boolean;
}

export interface SpecOnde {
  /** Fenêtre en unités réelles (bornes multiples des pas). */
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  pasX: number;
  pasY: number;
  /** Côté d'un carreau (px). */
  carreau: number;
  /** Une ligne marquée toutes les `sousDivisions` lignes (défaut 1 : toutes pareilles). */
  sousDivisions?: number;
  courbes: CourbeOnde[];
  nomX: string;
  nomY: string;
  /** Graduations écrites : valeur réelle et texte. */
  gradX?: { x: number; texte: string }[];
  gradY?: { y: number; texte: string }[];
  points?: { x: number; y: number; label: string; couleur?: string }[];
  verticales?: { x: number; couleur?: string }[];
  legende?: { texte: string; couleur: string; pointilles?: boolean }[];
  /** Écran d'oscilloscope : pas de graduation chiffrée, divisions marquées. */
  oscilloscope?: boolean;
}

export const BLEU = "#1971c2";
export const ORANGE = "#c2410c";
export const VERT = "#2f9e44";
const GRILLE = "#d8dee6";
const GRILLE_FORTE = "#aab4c0";
const AXE = "#495057";
const POLICE = 'font-family="Work Sans, Arial, Helvetica, sans-serif"';
const HALO = 'stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';
const f1 = (v: number) => v.toFixed(1);
const MARGE = 16;
const P = 12;

export function figureOnde(s: SpecOnde): string {
  const c = s.carreau;
  const nx = Math.round((s.xmax - s.xmin) / s.pasX);
  const ny = Math.round((s.ymax - s.ymin) / s.pasY);
  const W = nx * c;
  const Hh = ny * c;
  const hautLegende = s.legende?.length ? P + 10 : 0;
  const L = W + 2 * MARGE + 8;
  const H = Hh + 2 * MARGE + hautLegende + 4;
  const X = (x: number) => MARGE + ((x - s.xmin) / s.pasX) * c;
  const Y = (y: number) => MARGE + ((s.ymax - y) / s.pasY) * c;
  const o: string[] = [`<rect x="0" y="0" width="${L}" height="${H}" fill="#ffffff"/>`];
  const sd = s.sousDivisions ?? 1;
  for (let k = 0; k <= nx; k++) {
    const fort = s.oscilloscope || k % sd === 0;
    o.push(`<line x1="${f1(MARGE + k * c)}" y1="${MARGE}" x2="${f1(MARGE + k * c)}" y2="${MARGE + Hh}" stroke="${fort && s.oscilloscope ? GRILLE_FORTE : GRILLE}" stroke-width="1"/>`);
  }
  for (let k = 0; k <= ny; k++) {
    o.push(`<line x1="${MARGE}" y1="${f1(MARGE + k * c)}" x2="${MARGE + W}" y2="${f1(MARGE + k * c)}" stroke="${s.oscilloscope ? GRILLE_FORTE : GRILLE}" stroke-width="1"/>`);
  }
  const x0 = Math.min(Math.max(0, s.xmin), s.xmax);
  const y0 = Math.min(Math.max(0, s.ymin), s.ymax);
  o.push(`<line x1="${MARGE}" y1="${f1(Y(y0))}" x2="${MARGE + W + 6}" y2="${f1(Y(y0))}" stroke="${AXE}" stroke-width="1.4"/>`);
  o.push(`<line x1="${f1(X(x0))}" y1="${MARGE + Hh}" x2="${f1(X(x0))}" y2="${MARGE - 6}" stroke="${AXE}" stroke-width="1.4"/>`);
  o.push(`<path d="M ${MARGE + W + 10},${f1(Y(y0))} l -7,-4 l 0,8 z" fill="${AXE}"/>`);
  o.push(`<path d="M ${f1(X(x0))},${MARGE - 10} l -4,7 l 8,0 z" fill="${AXE}"/>`);
  if (s.oscilloscope) {
    // Petits traits de division sur les deux axes (comme sur l'écran), sans chiffres.
    for (let k = 0; k <= nx * 5; k++) {
      const xp = MARGE + (k * c) / 5;
      o.push(`<line x1="${f1(xp)}" y1="${f1(Y(y0) - 2.5)}" x2="${f1(xp)}" y2="${f1(Y(y0) + 2.5)}" stroke="${AXE}" stroke-width="0.8"/>`);
    }
    for (let k = 0; k <= ny * 5; k++) {
      const yp = MARGE + (k * c) / 5;
      o.push(`<line x1="${f1(X(x0) - 2.5)}" y1="${f1(yp)}" x2="${f1(X(x0) + 2.5)}" y2="${f1(yp)}" stroke="${AXE}" stroke-width="0.8"/>`);
    }
  }
  // Zone de tracé rognée : verticales, puis courbes.
  const tx = (x: number) => ((x - s.xmin) / s.pasX) * c;
  const ty = (y: number) => ((s.ymax - y) / s.pasY) * c;
  const z: string[] = [];
  for (const v of s.verticales ?? []) z.push(`<line x1="${f1(tx(v.x))}" y1="0" x2="${f1(tx(v.x))}" y2="${Hh}" stroke="${v.couleur ?? VERT}" stroke-width="1.6" stroke-dasharray="5 4"/>`);
  for (const cb of s.courbes) {
    const n = Math.max(80, nx * 24);
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const x = s.xmin + ((s.xmax - s.xmin) * i) / n;
      const y = cb.f(x);
      if (!Number.isFinite(y)) continue;
      pts.push(`${pts.length ? "L" : "M"} ${f1(tx(x))},${f1(ty(y))}`);
    }
    const tiret = cb.pointilles ? ' stroke-dasharray="7 5"' : "";
    z.push(`<path d="${pts.join(" ")}" fill="none" stroke="${cb.couleur}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"${tiret}/>`);
  }
  // Pas de `<svg>` imbriqué : une feuille de style de document (`svg { height: auto }`) le redimensionnerait. Les
  // courbes sont échantillonnées dans la fenêtre et ne la quittent jamais (amplitude < bord du quadrillage).
  o.push(`<g transform="translate(${MARGE},${MARGE})">${z.join("")}</g>`);
  // Noms des axes et graduations APRÈS les courbes : leur halo blanc les garde lisibles quand une courbe passe dessus.
  o.push(`<text x="${MARGE + W + 2}" y="${f1(Y(y0) - 6)}" font-size="${P + 1}" font-style="italic" text-anchor="end" fill="${AXE}" font-family="Times New Roman, serif" ${HALO}>${s.nomX}</text>`);
  o.push(`<text x="${f1(X(x0) + 7)}" y="${MARGE + P - 2}" font-size="${P + 1}" font-style="italic" fill="${AXE}" font-family="Times New Roman, serif" ${HALO}>${s.nomY}</text>`);
  for (const g of s.gradX ?? []) {
    o.push(`<text x="${f1(X(g.x))}" y="${f1(Y(y0) + P + 3)}" font-size="${P}" text-anchor="middle" fill="${AXE}" ${POLICE} ${HALO}>${g.texte}</text>`);
  }
  for (const g of s.gradY ?? []) {
    o.push(`<text x="${f1(X(x0) - 4)}" y="${f1(Y(g.y) + P / 2.8)}" font-size="${P}" text-anchor="end" fill="${AXE}" ${POLICE} ${HALO}>${g.texte}</text>`);
  }
  for (const pt of s.points ?? []) {
    const coul = pt.couleur ?? ORANGE;
    o.push(`<circle cx="${f1(X(pt.x))}" cy="${f1(Y(pt.y))}" r="3.6" fill="${coul}" stroke="#ffffff" stroke-width="1.2"/>`);
    // Près de l'axe vertical, l'étiquette s'écarte du nom de l'axe.
    const ecart = Math.abs(X(pt.x) - X(x0)) < 24 ? s.nomY.length * (P + 1) * 0.55 + 14 : 6;
    o.push(`<text x="${f1(X(pt.x) + ecart)}" y="${f1(Y(pt.y) - 7)}" font-size="${P + 1}" font-weight="bold" fill="${coul}" ${POLICE} ${HALO}>${pt.label}</text>`);
  }
  if (s.legende?.length) {
    let xl = MARGE;
    const yl = MARGE + Hh + 8 + P;
    for (const l of s.legende) {
      const tiret = l.pointilles ? ' stroke-dasharray="7 5"' : "";
      o.push(`<line x1="${xl}" y1="${yl - 4}" x2="${xl + 26}" y2="${yl - 4}" stroke="${l.couleur}" stroke-width="2.4"${tiret}/>`);
      o.push(`<text x="${xl + 32}" y="${yl}" font-size="${P}" fill="#212529" ${POLICE}>${l.texte}</text>`);
      xl += 40 + l.texte.length * P * 0.56 + 14;
    }
  }
  // Graduations de l'axe vertical à gauche de l'axe (collé au bord gauche) : place ajoutée à gauche, le dessin est
  // décalé d'autant (rien n'est rogné).
  const dx = s.gradY?.length ? Math.max(0, Math.ceil(Math.max(...s.gradY.map((g) => g.texte.length)) * P * 0.6 + 8 - (X(x0) - 0))) : 0;
  const LT = L + dx;
  const fond = `<rect x="0" y="0" width="${LT}" height="${H}" fill="#ffffff"/>`;
  const cadre = `<rect x="0.5" y="0.5" width="${LT - 1}" height="${H - 1}" fill="none" stroke="#adb5bd" stroke-width="1"/>`;
  return `<svg class="figure-onde" width="${LT}" height="${H}" viewBox="0 0 ${LT} ${H}" xmlns="http://www.w3.org/2000/svg" role="img">${fond}<g transform="translate(${dx},0)">${o.slice(1).join("")}</g>${cadre}</svg>`;
}

/** Nombre écrit sur la figure : virgule décimale, « − » typographique. */
export function nombreFigure(v: number): string {
  const r = Math.round(v * 100000) / 100000;
  const s = String(Math.abs(r)).replace(".", ",");
  return r < 0 ? `−${s}` : s;
}
