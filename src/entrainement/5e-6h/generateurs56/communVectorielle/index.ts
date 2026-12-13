import type { ChampEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { lireNombre56 } from "../../commun56/lecture56";
import type { V3 } from "../communOrthogonalite";
import { add, mul, sub, v3 } from "../communOrthogonalite";

export type { V3 } from "../communOrthogonalite";
export { add, cross, dot, estNul, melanger, mul, norme2, parmi, selonPoids, sub, v3 } from "../communOrthogonalite";

/**
 * Module commun des générateurs 56gen131–56gen142 (5e (6h), « Géométrie vectorielle du plan et de l'espace », chantier
 * GÉNÉRATEURS A du 13/12/2026 : calcul vectoriel dans l'espace, copies 3D des générateurs de 4e « Calcul vectoriel »).
 *
 * - Nombres EXACTS : coordonnées et composantes entières, demi-entières ou en tiers (milieu, centre de gravité) ;
 *   écriture KaTeX `nbL` (« −3 », « 2{,}5 », « \dfrac{7}{3} ») et texte `nbT`.
 * - Saisie à la façon du professeur (`.claude/rules/saisie-reponses.md`, A-7) : UN champ par coordonnée ⁄ composante,
 *   « x_M = », « y_M = », « z_M = » côte à côte (`enLigne`, comme `DeuxChampsVecteurs` du 4e), placeholder « ex : 13/7 »
 *   (dénominateur 7 : jamais une réponse — les tirages n'ont que des demis et des tiers).
 * - Lecture `lireNombreV` : virgule ou point, fraction, « − – — », √ ⁄ sqrt ⁄ rac, préfixe « x = » ; toute autre lettre
 *   = illisible (sinon « 3x » se lisait 0), deux nombres séparés par un espace = illisible.
 */

/* ------------------------------------------------------------------------------------------------
 * Tirage
 * ---------------------------------------------------------------------------------------------- */

export const ent = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export function entNonNul(a: number, b: number): number {
  for (;;) {
    const n = ent(a, b);
    if (n !== 0) return n;
  }
}
export const pointAleatoire = (m = 5): V3 => v3(ent(-m, m), ent(-m, m), ent(-m, m));
/** Vecteur entier, jamais nul, avec au plus `zerosMax` composantes nulles. */
export function vecteurAleatoire(m = 5, zerosMax = 1): V3 {
  for (;;) {
    const u = v3(ent(-m, m), ent(-m, m), ent(-m, m));
    const zeros = [u.x, u.y, u.z].filter((c) => c === 0).length;
    if (zeros <= zerosMax) return u;
  }
}
export const egauxV = (a: V3, b: V3) => proche(a.x, b.x) && proche(a.y, b.y) && proche(a.z, b.z);
export const comps = (u: V3) => [u.x, u.y, u.z];
export const depuisComps = (t: number[]) => v3(t[0], t[1], t[2]);
export const milieu = (a: V3, b: V3) => mul(add(a, b), 0.5);
export const normeV = (u: V3) => Math.hypot(u.x, u.y, u.z);
export const proche = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

/** Fraction n ⁄ d (d > 0, irréductible) d'un nombre à dénominateur ≤ 60 ; `null` sinon. */
export function fraction(x: number): [number, number] | null {
  for (let d = 1; d <= 60; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) return [n, d];
  }
  return null;
}

/** Nombre en KaTeX : entier « -3 », demi ⁄ quart en décimal « 2{,}5 » (le manuel écrit 1,5), autre fraction « \dfrac{7}{3} ». */
export function nbL(x: number): string {
  const f = fraction(x);
  if (!f) return x.toFixed(2).replace(".", "{,}");
  const [n, d] = f;
  if (d === 1) return `${n}`;
  if (d === 2 || d === 4 || d === 5 || d === 10) return `${n / d}`.replace(".", "{,}");
  return `${n < 0 ? "-" : ""}\\dfrac{${Math.abs(n)}}{${d}}`;
}
/** Même chose, petite fraction en ligne (dans un exposant, un indice, un tableau). */
export const nbLt = (x: number) => nbL(x).replace(/\\dfrac/g, "\\tfrac");
/** Nombre en texte : « −3 », « 2,5 », « 7/3 ». */
export function nbT(x: number): string {
  const f = fraction(x);
  if (!f) return x.toFixed(2).replace(".", ",").replace("-", "−");
  const [n, d] = f;
  if (d === 1) return `${n}`.replace("-", "−");
  if (d === 2 || d === 4 || d === 5 || d === 10) return `${n / d}`.replace(".", ",").replace("-", "−");
  return `${n < 0 ? "−" : ""}${Math.abs(n)}/${d}`;
}
/** Entre parenthèses s'il est négatif (« (-3) ») — pour un produit ou une soustraction écrite. */
export const qp = (x: number) => (x < 0 ? `\\left(${nbL(x)}\\right)` : nbL(x));
export const colL = (u: V3) => `\\begin{pmatrix}${nbLt(u.x)}\\\\${nbLt(u.y)}\\\\${nbLt(u.z)}\\end{pmatrix}`;
export const tripletL = (u: V3) => `(${nbL(u.x)}\\,;${nbL(u.y)}\\,;${nbL(u.z)})`;
export const pointL = (nom: string, p: V3) => `${nom}${tripletL(p)}`;
export const vecL = (n: string) => (n.length === 1 ? `\\vec{${n}}` : `\\overrightarrow{${n}}`);
/** « \overrightarrow{AB}\begin{pmatrix}…\end{pmatrix} » */
export const vecColL = (n: string, u: V3) => `${vecL(n)}${colL(u)}`;
/** Coefficient devant un vecteur : « 2 », « - », « », « \dfrac{1}{2} ». */
export function coefL(k: number, premier = true): string {
  const s = k < 0 ? "-" : premier ? "" : "+";
  const a = Math.abs(k);
  if (Math.abs(a - 1) < 1e-12) return s;
  return `${s}${nbL(a)}`;
}
/** Combinaison « 2\vec{u}-3\vec{v} ». */
export function combinaisonL(termes: [number, string][]): string {
  const res = termes
    .filter(([k]) => Math.abs(k) > 1e-12)
    .map(([k, n], i) => `${coefL(k, i === 0)}${vecL(n)}`)
    .join("");
  return res === "" ? "\\vec{0}" : res;
}

/* ------------------------------------------------------------------------------------------------
 * Saisie
 * ---------------------------------------------------------------------------------------------- */

export const FIN = " Cette saisie ne compte pas comme une tentative.";
/** Exemple des champs de coordonnées ⁄ composantes : un septième n'est jamais une réponse (demis et tiers seulement). */
export const EX_NOMBRE = "ex : 13/7";
/** Exemple d'une longueur exacte : 3√7 = √63 et 63 = 8·7 + 7 n'est jamais une somme de trois carrés (ni 4·63) — aucune
 * distance entre points à coordonnées entières ou demi-entières ne la donne. */
export const EX_EXACT = "ex : 3√7 ou 3sqrt(7)";
export const ILLISIBLE = {
  coordonnee: `Nombre non reconnu : écris chaque coordonnée dans sa case, par exemple −3, 2,5 ou 13/7 (virgule ou point).${FIN}`,
  composante: `Nombre non reconnu : écris chaque composante dans sa case, par exemple −4, 1,5 ou 13/7 (virgule ou point).${FIN}`,
  coefficient: `Nombre non reconnu : écris chaque coefficient dans sa case, par exemple −2, 0, 1/2 ou 1,5.${FIN}`,
  nombre: `Nombre non reconnu : écris un nombre, par exemple −3, 13/7 ou 2,5.${FIN}`,
  exact: `Nombre non reconnu : écris une valeur exacte, par exemple 3√7 (ou 3sqrt(7)) ou 13/7.${FIN}`,
  carre: `Nombre non reconnu : écris le carré de la longueur, un entier comme 38.${FIN}`,
} as const;

/** Nombre tapé (`null` = illisible). `unites` : unités finales tolérées (« km », « m »). */
export function lireNombreV(texte: string, unites: string[] = []): number | null {
  let t = (texte ?? "").trim();
  const i = Math.max(t.lastIndexOf("="), t.lastIndexOf("≈"));
  if (i >= 0) t = t.slice(i + 1);
  t = t.replace(/[−–—]/g, "-").trim();
  for (const u of unites) t = t.replace(new RegExp(`\\s*${u}\\s*$`, "i"), "");
  t = t.replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, "$1");
  if (t === "" || /\d[\s  ]+\d/.test(t)) return null;
  const sans = t.replace(/sqrt|racine|rac|pi|π|√/gi, "");
  if (/[A-Za-zÀ-ÿα-ω]/.test(sans)) return null;
  return lireNombre56(t);
}
export const lisible = (v: string, unites: string[] = []) => lireNombreV(v, unites) !== null;
/** Décimal tapé (chiffres et virgule) proche d'une valeur non décimale : « valeur approchée », refusé sans tentative. */
export function estApproche(texte: string, cible: number): boolean {
  const t = (texte ?? "").trim().replace(/[−–—]/g, "-");
  if (!/^[-+]?\d+[.,]\d+$/.test(t)) return false;
  const v = Number(t.replace(",", "."));
  return !proche(v, cible) && Math.abs(v - cible) < 0.05 * Math.max(1, Math.abs(cible));
}

export type Axe = "x" | "y" | "z";
export const AXES: Axe[] = ["x", "y", "z"];

/** Trois champs côte à côte : « x_{M}= », « y_{M}= », « z_{M}= » (point) ou « x_{\overrightarrow{AB}}= » (vecteur).
 * `nom` : nom en texte (« M », « vecteur AB ») pour l'aria-label. */
export function champsTriplet(indice: string, nom: string, nature: "point" | "vecteur", placeholder = EX_NOMBRE): ModeEcran {
  const champs: ChampEcran[] = AXES.map((a) => ({
    label: `${nature === "point" ? (a === "x" ? "Abscisse" : a === "y" ? "Ordonnée" : "Cote") : `Composante ${a}`} de ${nom}`,
    labelLatex: `${a}_{${indice}}=`,
    placeholder,
  }));
  return { type: "champs", champs, enLigne: true };
}
export const indicePoint = (nom: string) => nom;
export const indiceVecteur = (nom: string) => vecL(nom);

/** Statut champ par champ d'un triplet attendu. */
export function statutsTriplet(valeurs: string[], attendu: V3, unites: string[] = []): StatutVerification[] {
  return comps(attendu).map((c, i) => {
    const v = lireNombreV(valeurs[i] ?? "", unites);
    if (v === null) return "parse_error";
    return proche(v, c) ? "correct" : "not_equivalent";
  });
}
export function lireTriplet(valeurs: string[], unites: string[] = []): V3 | null {
  const t = [0, 1, 2].map((i) => lireNombreV(valeurs[i] ?? "", unites));
  return t.some((x) => x === null) ? null : depuisComps(t as number[]);
}
/** Saisie approchée d'un triplet en tiers : message (sans tentative) ou `null`. */
export function approcheeTriplet(valeurs: string[], attendu: V3): string | null {
  for (let i = 0; i < 3; i++) if (estApproche(valeurs[i] ?? "", comps(attendu)[i])) return `C'est une valeur approchée : on demande la valeur exacte de chaque nombre (une fraction comme 7/3 si besoin).${FIN}`;
  return null;
}

export interface Candidat {
  valeur: V3;
  message: string;
}
/** Message ciblé d'un triplet faux : erreur typique reconnue (toutes les composantes), troisième composante seule fausse,
 * valeurs échangées. Jamais sur une réponse juste. */
export function piegeTriplet(valeurs: string[], attendu: V3, candidats: Candidat[], unites: string[] = []): Frag[] | null {
  const r = lireTriplet(valeurs, unites);
  if (!r || egauxV(r, attendu)) return null;
  for (const c of candidats) if (!egauxV(c.valeur, attendu) && egauxV(r, c.valeur)) return [tx(c.message)];
  if (proche(r.x, attendu.x) && proche(r.y, attendu.y) && !proche(r.z, attendu.z)) return [tx("Les deux premières valeurs sont justes : refais le calcul de la troisième (la cote z), de la même façon.")];
  const a = comps(attendu);
  const s = comps(r);
  for (let i = 0; i < 3; i++)
    for (let j = i + 1; j < 3; j++)
      if (!proche(a[i], a[j]) && proche(s[i], a[j]) && proche(s[j], a[i]) && proche(s[3 - i - j], a[3 - i - j])) return [tx("Deux valeurs sont échangées : l'ordre est toujours x, puis y, puis z.")];
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Fragments
 * ---------------------------------------------------------------------------------------------- */

export const t = tx;
export const l = lx;
export function joindre(...parts: (Frag | Frag[])[]): Frag[] {
  return parts.flatMap((p) => (Array.isArray(p) ? p : [p]));
}

/** Calcul « composante par composante » d'un vecteur AB = B − A, en KaTeX (une ligne par axe). */
export function lignesDifference(nomA: string, a: V3, nomB: string, b: V3): string[] {
  return AXES.map((ax, i) => `${ax}_{${nomB}}-${ax}_{${nomA}}=${nbL(comps(b)[i])}-${qp(comps(a)[i])}=${nbL(comps(sub(b, a))[i])}`);
}

/** Écriture d'une somme algébrique « 3-(-2)+… » sans « + - ». */
export function sommeL(termes: number[]): string {
  return termes.map((x, i) => (i === 0 ? nbL(x) : x < 0 ? `+\\left(${nbL(x)}\\right)` : `+${nbL(x)}`)).join("");
}

/** √q en valeur exacte (q rationnel à dénominateur carré ≤ 36) : « 7 », « \\sqrt{38} », « 2\\sqrt{5} », « \\dfrac{\\sqrt{29}}{2} ». */
export function racineL(q: number): string {
  let d = 1;
  while (d < 6 && Math.abs(q * d * d - Math.round(q * d * d)) > 1e-9) d++;
  const N = Math.round(q * d * d);
  let s = 1;
  let m = N;
  for (let k = 2; k * k <= m; k++) while (m % (k * k) === 0) {
    m /= k * k;
    s *= k;
  }
  const g = pgcdN(s, d);
  s /= g;
  d /= g;
  const haut = m === 1 ? `${s}` : `${s === 1 ? "" : s}\\sqrt{${m}}`;
  return d === 1 ? haut : `\\dfrac{${haut}}{${d}}`;
}
export const pgcdN = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcdN(b, a % b));
