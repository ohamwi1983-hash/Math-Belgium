import { nbL } from "./outilsTrigo56";

/**
 * Cercle trigonométrique des générateurs 56gen44 et 56gen45 (écran ET papier : une seule chaîne SVG,
 * fond blanc, aucun identifiant, lisible en clair comme en sombre). Axes fléchés, A(1 ; 0), centre O,
 * graduations −1 / 1 ; options : droite horizontale y = c, verticale x = c, droite (OT) avec la
 * tangente au cercle en A et T(1 ; c) ; points nommés sur le cercle (rayon tracé ou non).
 */

const S = 100;
const AXE = "#334155";
const CERCLE = "#111827";
const GRILLE = "#d5dbe4";
const ACCENT = "#1d4ed8";
const POINT = "#b91c1c";
const POLICE = 'font-family="Helvetica, Arial, sans-serif"';
const HALO = 'stroke="#ffffff" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round"';
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

export interface LigneCercle {
  type: "h" | "v" | "ot";
  c: number;
}
export interface PointCercle {
  /** Angle en radians. */
  a: number;
  label: string;
  rayon?: boolean;
  /** Point mis en avant (couleur d'accent) ; sinon gris foncé. */
  accent?: boolean;
  /** Nom écrit à l'intérieur du cercle (point voisin d'un axe, d'une graduation ou d'une étiquette). */
  dedans?: boolean;
}
export interface OptionsCercle56 {
  lignes?: LigneCercle[];
  points?: PointCercle[];
  /** Traits des 16 angles remarquables (56gen45 « cercle » : non). */
  reperes?: boolean;
  /** Valeur de c écrite près de la droite (« y = 0,7 »). */
  valeurLigne?: boolean;
  ariaLabel?: string;
}

export function figureCercle56(o: OptionsCercle56 = {}): string {
  const lignes = o.lignes ?? [];
  const ot = lignes.find((l) => l.type === "ot");
  const yExt = ot ? Math.max(1.32, Math.abs(ot.c) + 0.28) : 1.32;
  const cadre = { xMin: -1.42, xMax: ot ? 1.62 : 1.42, yMin: ot && ot.c < 0 ? -yExt : -1.32, yMax: ot && ot.c > 0 ? yExt : 1.32 };
  const W = (cadre.xMax - cadre.xMin) * S;
  const H = (cadre.yMax - cadre.yMin) * S;
  const X = (x: number) => (x - cadre.xMin) * S;
  const Y = (y: number) => (cadre.yMax - y) * S;
  const p: string[] = [`<rect x="0" y="0" width="${f1(W)}" height="${f1(H)}" fill="#ffffff"/>`];
  // Quadrillage léger au dixième dans le carré [−1 ; 1]².
  for (let k = -10; k <= 10; k++) {
    if (k === 0) continue;
    const v = k / 10;
    p.push(`<line x1="${f1(X(v))}" y1="${f1(Y(-1))}" x2="${f1(X(v))}" y2="${f1(Y(1))}" stroke="${GRILLE}" stroke-width="${k % 5 === 0 ? 0.9 : 0.5}"/>`);
    p.push(`<line x1="${f1(X(-1))}" y1="${f1(Y(v))}" x2="${f1(X(1))}" y2="${f1(Y(v))}" stroke="${GRILLE}" stroke-width="${k % 5 === 0 ? 0.9 : 0.5}"/>`);
  }
  // Axes fléchés.
  p.push(`<line x1="${f1(X(cadre.xMin + 0.06))}" y1="${f1(Y(0))}" x2="${f1(X(cadre.xMax - 0.06))}" y2="${f1(Y(0))}" stroke="${AXE}" stroke-width="1.2"/>`);
  p.push(`<path d="M ${f1(X(cadre.xMax - 0.06))} ${f1(Y(0))} l -7 -3.5 l 0 7 z" fill="${AXE}"/>`);
  p.push(`<line x1="${f1(X(0))}" y1="${f1(Y(cadre.yMin + 0.06))}" x2="${f1(X(0))}" y2="${f1(Y(cadre.yMax - 0.06))}" stroke="${AXE}" stroke-width="1.2"/>`);
  p.push(`<path d="M ${f1(X(0))} ${f1(Y(cadre.yMax - 0.06))} l -3.5 7 l 7 0 z" fill="${AXE}"/>`);
  p.push(`<circle cx="${f1(X(0))}" cy="${f1(Y(0))}" r="${S}" fill="none" stroke="${CERCLE}" stroke-width="1.6"/>`);
  if (o.reperes) {
    for (let k = 0; k < 24; k++) {
      if (k % 2 === 1 && k % 3 !== 0) continue;
      const a = (k * Math.PI) / 12;
      p.push(`<line x1="${f1(X(0.95 * Math.cos(a)))}" y1="${f1(Y(0.95 * Math.sin(a)))}" x2="${f1(X(1.05 * Math.cos(a)))}" y2="${f1(Y(1.05 * Math.sin(a)))}" stroke="${CERCLE}" stroke-width="1.1"/>`);
    }
  }
  // Graduations −1 et 1 sur les deux axes, 0,5 marqués.
  for (const v of [-1, -0.5, 0.5, 1]) {
    p.push(`<line x1="${f1(X(v))}" y1="${f1(Y(0) - 3)}" x2="${f1(X(v))}" y2="${f1(Y(0) + 3)}" stroke="${AXE}" stroke-width="1.1"/>`);
    p.push(`<line x1="${f1(X(0) - 3)}" y1="${f1(Y(v))}" x2="${f1(X(0) + 3)}" y2="${f1(Y(v))}" stroke="${AXE}" stroke-width="1.1"/>`);
  }
  p.push(`<text x="${f1(X(-1) - 4)}" y="${f1(Y(0) + 15)}" font-size="11" text-anchor="end" ${POLICE} ${HALO} fill="${AXE}">−1</text>`);
  p.push(`<text x="${f1(X(1) + 4)}" y="${f1(Y(0) + 15)}" font-size="11" ${POLICE} ${HALO} fill="${AXE}">1</text>`);
  p.push(`<text x="${f1(X(0) - 6)}" y="${f1(Y(1) - 5)}" font-size="11" text-anchor="end" ${POLICE} ${HALO} fill="${AXE}">1</text>`);
  p.push(`<text x="${f1(X(0) - 6)}" y="${f1(Y(-1) + 14)}" font-size="11" text-anchor="end" ${POLICE} ${HALO} fill="${AXE}">−1</text>`);
  p.push(`<text x="${f1(X(0) - 5)}" y="${f1(Y(0) + 13)}" font-size="11" text-anchor="end" ${POLICE} ${HALO} fill="${AXE}">O</text>`);
  p.push(`<circle cx="${f1(X(1))}" cy="${f1(Y(0))}" r="2.6" fill="${CERCLE}"/>`);
  p.push(`<text x="${f1(X(1) + 5)}" y="${f1(Y(0) - 6)}" font-size="12" ${POLICE} ${HALO} fill="${CERCLE}">A</text>`);

  for (const l of lignes) {
    const val = nbL(l.c, 2).replace("{,}", ",").replace("-", "−");
    if (l.type === "h") {
      p.push(`<line x1="${f1(X(-1.3))}" y1="${f1(Y(l.c))}" x2="${f1(X(1.3))}" y2="${f1(Y(l.c))}" stroke="${ACCENT}" stroke-width="1.6"/>`);
      // Étiquette loin des deux points : près de l'axe vertical quand ils sont près du bord (|c| petit),
      // au bout de la droite sinon.
      if (o.valeurLigne) {
        const bout = Math.abs(l.c) > 0.6;
        p.push(`<text x="${f1(bout ? X(1.3) : X(0) + 5)}" y="${f1(Y(l.c) + (l.c > 0.85 ? 15 : -6))}" font-size="12" text-anchor="${bout ? "end" : "start"}" ${POLICE} ${HALO} fill="${ACCENT}">y = ${val}</text>`);
      }
    } else if (l.type === "v") {
      p.push(`<line x1="${f1(X(l.c))}" y1="${f1(Y(-1.26))}" x2="${f1(X(l.c))}" y2="${f1(Y(1.26))}" stroke="${ACCENT}" stroke-width="1.6"/>`);
      // Points près du haut et du bas quand |c| est petit : étiquette à mi-hauteur.
      if (o.valeurLigne) {
        const haut = Math.abs(l.c) > 0.6;
        p.push(`<text x="${f1(X(l.c) + (l.c < 0 ? -5 : 5))}" y="${f1(haut ? Y(1.2) : Y(0.45))}" font-size="12" text-anchor="${l.c < 0 ? "end" : "start"}" ${POLICE} ${HALO} fill="${ACCENT}">x = ${val}</text>`);
      }
    } else {
      // Tangente au cercle en A, puis droite (OT) d'un bord à l'autre du cadre.
      p.push(`<line x1="${f1(X(1))}" y1="${f1(Y(cadre.yMin + 0.04))}" x2="${f1(X(1))}" y2="${f1(Y(cadre.yMax - 0.04))}" stroke="${AXE}" stroke-width="1" stroke-dasharray="5 3"/>`);
      const yMax = cadre.yMax - 0.04;
      const yMin = cadre.yMin + 0.04;
      const borne = (x: number) => (l.c * x > yMax ? yMax / l.c : l.c * x < yMin ? yMin / l.c : x);
      const x1 = borne(cadre.xMin + 0.04);
      const x2 = borne(cadre.xMax - 0.04);
      p.push(`<line x1="${f1(X(x1))}" y1="${f1(Y(l.c * x1))}" x2="${f1(X(x2))}" y2="${f1(Y(l.c * x2))}" stroke="${ACCENT}" stroke-width="1.6"/>`);
      p.push(`<circle cx="${f1(X(1))}" cy="${f1(Y(l.c))}" r="3.4" fill="${ACCENT}"/>`);
      if (o.valeurLigne) p.push(`<text x="${f1(X(1) + 7)}" y="${f1(Y(l.c) + (l.c > 0 ? 4 : 12))}" font-size="12" ${POLICE} ${HALO} fill="${ACCENT}">T(1 ; ${val})</text>`);
    }
  }

  for (const pt of o.points ?? []) {
    const x = Math.cos(pt.a);
    const y = Math.sin(pt.a);
    const couleur = pt.accent ? POINT : CERCLE;
    if (pt.rayon) p.push(`<line x1="${f1(X(0))}" y1="${f1(Y(0))}" x2="${f1(X(x))}" y2="${f1(Y(y))}" stroke="${couleur}" stroke-width="1.3"/>`);
    p.push(`<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="4" fill="${couleur}"/>`);
    const rl = pt.dedans ? 0.8 : 1.16;
    const lx = X(rl * x);
    const ly = Y(rl * y) + 5;
    p.push(`<text x="${f1(lx)}" y="${f1(ly)}" font-size="14" font-weight="bold" text-anchor="middle" ${POLICE} ${HALO} fill="${couleur}">${pt.label}</text>`);
  }
  const aria = o.ariaLabel ?? "Cercle trigonométrique de centre O et de rayon 1";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W)}" height="${Math.round(H)}" viewBox="0 0 ${f1(W)} ${f1(H)}" role="img" aria-label="${aria}">${p.join("")}</svg>`;
}
