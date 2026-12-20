/**
 * Figure SVG statique d'une boîte à moustaches (1 ou 2 séries) — sortie de `exportEvaluation.ts`
 * (qui importe `docx`) pour que le corrigé détaillé (`corrigeDetaille.ts`), importé aussi par les
 * générateurs interactifs gen36 et gen35, n'embarque jamais `docx`. Axe refait le 20/12/2026 (voir
 * `construireSvgBoiteMoustaches`).
 */
import type { CinqNombres, PlageAxe } from "../../core/boiteMoustaches.types";
import { formatNombreGraphique } from "../../../export/svgGraph";
import {
  DEMI_HAUTEUR_BOITE,
  DEMI_HAUTEUR_MOUSTACHE,
  MANTISSES_GRILLE_BOITE,
  calculerViewBoxBoiteMoustaches,
  cibleNombreLignesXAdaptative,
  ratioGraphe,
  yLigne,
} from "../../ui/boiteMoustachesGraph";
import { calculerPasGrille, etendreLargeurXPourEtiquettes } from "../../ui/mafsTransformation";

const LARGEUR_SVG = 360;
const MARGE_SVG = 10;
const COULEUR_GRILLE = "#d8dee6";
const COULEUR_AXE = "#495057";
const COULEUR_Q1 = "#2f9e44";
const COULEUR_MEDIANE = "#7048e8";
const COULEUR_Q3 = "#1971c2";
const COULEUR_NEUTRE = "#212529";
const EPAISSEUR_STANDARD = 1.4;
const EPAISSEUR_ACCENTUEE = 2.4;

const CLES_ORDRE: (keyof CinqNombres)[] = ["min", "q1", "mediane", "q3", "max"];
const COULEUR_PAR_CLE: Record<keyof CinqNombres, string> = {
  min: COULEUR_NEUTRE,
  q1: COULEUR_Q1,
  mediane: COULEUR_MEDIANE,
  q3: COULEUR_Q3,
  max: COULEUR_NEUTRE,
};

function formatNombre(valeur: number): string {
  return (Number.isInteger(valeur) ? String(valeur) : valeur.toFixed(2).replace(/\.?0+$/, "")).replace(".", ",").replace("-", "−");
}

function echapperTexteSvg(valeur: string): string {
  return valeur.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function ligneSvg(x1: number, y1: number, x2: number, y2: number, couleur: string, epaisseur: number): string {
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${couleur}" stroke-width="${epaisseur}"/>`;
}

function texteSvg(x: number, y: number, couleur: string, contenu: string, ancre: "middle" | "end", taille = 9, gras = false): string {
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${taille}"${gras ? ' font-weight="bold"' : ""} text-anchor="${ancre}" fill="${couleur}">${echapperTexteSvg(contenu)}</text>`;
}

export interface LigneBoiteEvaluation {
  valeurs: CinqNombres;
  /** "A"/"B" — variante `comparaison` uniquement, affiché à GAUCHE de la boîte (voir commentaire de
   * tête de fichier : jamais au-dessus, pour ne jamais chevaucher l'étiquette numérique de la
   * médiane en mode `avecEtiquettes`). */
  label?: string;
}

/** Une boîte tracée pour une `ligne` donnée (`index`/`nombreLignes` — voir `yLigne`,
 * `ui/boiteMoustachesGraph.ts`) : 2 moustaches + leurs chapeaux + le contour (haut/bas neutres,
 * bord gauche Q1 vert, bord droit Q3 bleu, médiane violette) — même disposition que
 * `components/BoiteMoustachesGraph.tsx`. `avecEtiquettes` ajoute les 5 valeurs numériques en
 * couleur assortie, alternées haut/bas par index (même principe que l'écran : 2 marqueurs ADJACENTS
 * peuvent être aussi rapprochés qu'1 unité de donnée).
 */
function construireUneBoiteSvg(
  ligne: LigneBoiteEvaluation,
  index: number,
  nombreLignes: 1 | 2,
  sx: (x: number) => number,
  sy: (y: number) => number,
  avecEtiquettes: boolean,
): string {
  const y = yLigne(index, nombreLignes);
  const { min, q1, mediane, q3, max } = ligne.valeurs;
  const py = sy(y);
  const yHaut = sy(y + DEMI_HAUTEUR_BOITE);
  const yBas = sy(y - DEMI_HAUTEUR_BOITE);
  const morceaux: string[] = [];

  // Moustaches + chapeaux — toujours neutres.
  morceaux.push(ligneSvg(sx(min), py, sx(q1), py, COULEUR_NEUTRE, EPAISSEUR_STANDARD));
  morceaux.push(ligneSvg(sx(q3), py, sx(max), py, COULEUR_NEUTRE, EPAISSEUR_STANDARD));
  morceaux.push(ligneSvg(sx(min), sy(y - DEMI_HAUTEUR_MOUSTACHE), sx(min), sy(y + DEMI_HAUTEUR_MOUSTACHE), COULEUR_NEUTRE, EPAISSEUR_STANDARD));
  morceaux.push(ligneSvg(sx(max), sy(y - DEMI_HAUTEUR_MOUSTACHE), sx(max), sy(y + DEMI_HAUTEUR_MOUSTACHE), COULEUR_NEUTRE, EPAISSEUR_STANDARD));

  // Contour de la boîte — haut/bas neutres, bord gauche (Q1) vert, bord droit (Q3) bleu.
  morceaux.push(ligneSvg(sx(q1), yHaut, sx(q3), yHaut, COULEUR_NEUTRE, EPAISSEUR_STANDARD));
  morceaux.push(ligneSvg(sx(q1), yBas, sx(q3), yBas, COULEUR_NEUTRE, EPAISSEUR_STANDARD));
  morceaux.push(ligneSvg(sx(q1), yBas, sx(q1), yHaut, COULEUR_Q1, EPAISSEUR_ACCENTUEE));
  morceaux.push(ligneSvg(sx(q3), yBas, sx(q3), yHaut, COULEUR_Q3, EPAISSEUR_ACCENTUEE));

  // Médiane — trait violet, plus épais que le reste du contour.
  morceaux.push(ligneSvg(sx(mediane), yBas, sx(mediane), yHaut, COULEUR_MEDIANE, EPAISSEUR_ACCENTUEE));

  if (ligne.label) {
    morceaux.push(texteSvg(sx(min) - 8, py + 4, COULEUR_NEUTRE, ligne.label, "end", 12, true));
  }

  if (avecEtiquettes) {
    const xParCle: Record<keyof CinqNombres, number> = { min, q1, mediane, q3, max };
    CLES_ORDRE.forEach((cle, i) => {
      const enHaut = i % 2 === 0;
      const yEtiquette = enHaut ? yHaut - 6 : yBas + 14;
      morceaux.push(texteSvg(sx(xParCle[cle]), yEtiquette, COULEUR_PAR_CLE[cle], formatNombre(xParCle[cle]), "middle"));
    });
  }

  return morceaux.join("");
}

/** Taille (px du SVG, rendu 1:1 sur la feuille) des nombres de l'axe — 20/12/2026 : 8 px coupés par le bas
 * du cadre (ils étaient écrits SOUS la dernière ligne du dessin), désormais 10 px dans une bande réservée. */
const TAILLE_NOMBRES_AXE = 10;
/** Bande réservée sous la grille pour les nombres de l'axe (px). */
const BANDE_NOMBRES_AXE = 16;
/** Écart minimal (px) entre deux nombres voisins de l'axe. */
const ECART_NOMBRES_AXE = 6;
/** Au-delà de ce nombre de lignes, la grille « une ligne par valeur » serait trop serrée : ancien pas. */
const LIGNES_MAX = 30;

/** Nombre de l'axe : virgule décimale, « − » typographique, espace fine des milliers dès 10 000. */
function nombreAxe(v: number): string {
  const brut = formatNombreGraphique(v);
  const [entier, decimales] = brut.replace("-", "").split(",");
  const groupe = entier.length > 4 ? entier.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") : entier;
  return `${v < 0 && Math.abs(v) > 1e-9 ? "−" : ""}${groupe}${decimales ? `,${decimales}` : ""}`;
}

/** Largeur approchée (px) d'un nombre de l'axe (chiffres Archivo ≈ 0,58 em, espace fine 0,2 em). */
function largeurNombre(texte: string): number {
  let l = 0;
  for (const c of texte) l += c === "\u202f" ? 0.22 : c === "," ? 0.3 : 0.6;
  return l * TAILLE_NOMBRES_AXE;
}

/** Pas de la grille qui passe par TOUTES les valeurs à lire (règle « Tout graphique papier à LIRE »,
 * feuilles-evaluations.md) : plus grand diviseur commun des écarts entre les valeurs (à 10⁻⁶ près) ;
 * `null` si aucune valeur, ou si ce pas donnerait une grille trop serrée. */
function pasPassantParLesValeurs(valeurs: number[], largeurPlage: number): number | null {
  if (valeurs.length < 2) return null;
  const echelle = 1e6;
  const entiers = valeurs.map((v) => Math.round(v * echelle));
  const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
  let g = 0;
  for (const v of entiers) g = pgcd(g, v - entiers[0]);
  if (g === 0) return null;
  const pas = g / echelle;
  return largeurPlage / pas > LIGNES_MAX ? null : pas;
}

/**
 * `<svg>` autonome d'une boîte à moustaches (1 ou 2 lignes selon `lignes.length`) — `lignes: []`
 * (variante `construction`, énoncé) rend un axe gradué VIERGE avec une simple ligne de base à `y=0`
 * comme repère horizontal, sans aucune boîte tracée (voir commentaire de tête de fichier).
 *
 * Axe (20/12/2026) : la grille passe par les cinq nombres de CHAQUE série (pas = PGCD des écarts : les
 * valeurs à lire tombent toujours sur une ligne) ; les nombres sont écrits dans une bande réservée sous la
 * grille (plus jamais coupés par le cadre), en 10 px, « − » et virgule décimale, un sur deux (ou un sur
 * cinq…) quand ils se toucheraient — les lignes numérotées sont un peu plus épaisses. Sans valeur
 * (axe vierge) ou grille trop serrée : l'ancien pas adaptatif.
 */
export function construireSvgBoiteMoustaches(bornePlage: PlageAxe, lignes: LigneBoiteEvaluation[], avecEtiquettes = false): string {
  const nombreLignes: 1 | 2 = lignes.length === 2 ? 2 : 1;
  const ratio = ratioGraphe(nombreLignes);
  const largeur = LARGEUR_SVG;
  const hauteurGrille = Math.round(largeur / ratio);
  const hauteur = hauteurGrille + BANDE_NOMBRES_AXE;

  const viewBox = calculerViewBoxBoiteMoustaches(bornePlage, nombreLignes);
  const valeurs = lignes.flatMap((l) => CLES_ORDRE.map((c) => l.valeurs[c]));
  const pasValeurs = pasPassantParLesValeurs(valeurs, bornePlage.max - bornePlage.min);
  let xMin: number;
  let xMax: number;
  let pasX: number;
  /** Indice de grille d'une valeur (entier : la valeur est sur une ligne). */
  let indice: (v: number) => number;
  if (pasValeurs !== null) {
    pasX = pasValeurs;
    const origine = valeurs[0];
    indice = (v) => Math.round((v - origine) / pasX);
    const premier = Math.floor((Math.min(bornePlage.min, ...valeurs) - origine) / pasX + 1e-9);
    const dernier = Math.ceil((Math.max(bornePlage.max, ...valeurs) - origine) / pasX - 1e-9);
    // Une demi-maille de chaque côté : aucune ligne collée au cadre.
    xMin = origine + (premier - 0.5) * pasX;
    xMax = origine + (dernier + 0.5) * pasX;
  } else {
    const cibleNombreLignesX = cibleNombreLignesXAdaptative(bornePlage);
    const viewBoxEtendu = etendreLargeurXPourEtiquettes(viewBox, cibleNombreLignesX, ratio, MANTISSES_GRILLE_BOITE);
    [xMin, xMax] = viewBoxEtendu.x;
    pasX = calculerPasGrille(xMax - xMin, cibleNombreLignesX, MANTISSES_GRILLE_BOITE);
    indice = (v) => Math.round(v / pasX);
  }
  const [yMin, yMax] = viewBox.y;

  const zoneX = largeur - 2 * MARGE_SVG;
  const zoneY = hauteurGrille - 2 * MARGE_SVG;
  const sx = (x: number) => MARGE_SVG + ((x - xMin) / (xMax - xMin)) * zoneX;
  const sy = (y: number) => MARGE_SVG + ((yMax - y) / (yMax - yMin)) * zoneY;

  // Lignes de la grille (toutes les valeurs du pas dans la fenêtre), puis un nombre sur 1, 2, 5, 10…
  // lignes : le plus petit saut où deux nombres voisins ne se touchent pas.
  const lignesGrille: number[] = [];
  for (let k = Math.ceil(indice(xMin) - 1); ; k++) {
    const v = pasValeurs !== null ? valeurs[0] + k * pasX : k * pasX;
    const vPropre = Number(v.toFixed(6));
    if (vPropre < xMin - 1e-9) continue;
    if (vPropre > xMax + 1e-9) break;
    lignesGrille.push(vPropre);
  }
  const ecartPx = zoneX * (pasX / (xMax - xMin));
  const largeurMax = Math.max(0, ...lignesGrille.map((v) => largeurNombre(nombreAxe(v))));
  const saut = [1, 2, 5, 10, 20, 50].find((s) => s * ecartPx >= largeurMax + ECART_NOMBRES_AXE) ?? 100;
  const numerotee = (v: number) => ((indice(v) % saut) + saut) % saut === 0;
  const yBasGrille = hauteurGrille - MARGE_SVG;
  const grille: string[] = [];
  for (const v of lignesGrille) {
    const px = sx(v);
    const avecNombre = numerotee(v);
    grille.push(`<line x1="${px.toFixed(1)}" y1="${MARGE_SVG}" x2="${px.toFixed(1)}" y2="${yBasGrille}" stroke="${COULEUR_GRILLE}" stroke-width="${avecNombre && saut > 1 ? 1.4 : 1}"/>`);
    if (!avecNombre) continue;
    const texte = nombreAxe(v);
    // Jamais hors du cadre : un nombre au bord est retenu à l'intérieur.
    const demi = largeurNombre(texte) / 2;
    const xTexte = Math.min(largeur - 3 - demi, Math.max(3 + demi, px));
    grille.push(`<text x="${xTexte.toFixed(1)}" y="${(yBasGrille + 12).toFixed(1)}" font-size="${TAILLE_NOMBRES_AXE}" font-family="Archivo, Arial, Helvetica, sans-serif" text-anchor="middle" fill="${COULEUR_AXE}">${echapperTexteSvg(texte)}</text>`);
  }

  const cadre = `<rect x="0.5" y="0.5" width="${largeur - 1}" height="${hauteur - 1}" fill="none" stroke="#adb5bd" stroke-width="1"/>`;

  let contenu: string;
  if (lignes.length === 0) {
    // Axe vierge (variante "construction", énoncé) — simple ligne de base à y=0, aucune boîte.
    const py0 = sy(yLigne(0, 1));
    contenu = ligneSvg(sx(xMin), py0, sx(xMax), py0, COULEUR_AXE, EPAISSEUR_STANDARD);
  } else {
    contenu = lignes.map((ligne, index) => construireUneBoiteSvg(ligne, index, nombreLignes, sx, sy, avecEtiquettes)).join("");
  }

  return `<svg class="graphe-cyclo" width="${largeur}" height="${hauteur}" viewBox="0 0 ${largeur} ${hauteur}" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="0" width="${largeur}" height="${hauteur}" fill="#ffffff"/>
${grille.join("")}
${contenu}
${cadre}
</svg>`;
}
