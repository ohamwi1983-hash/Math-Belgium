import { intersection, intervalle, priveDe, R } from "../../moteur5e/ensemblesReels";
import type { Ensemble } from "../../moteur5e/ensemblesReels";
import { entre, melanger, nonNul, parmi } from "../../../5e-6h/generateurs56/communRbarre56";

/**
 * `5gen83` — « Somme, produit et quotient : domaine et zéros » (5e (4h), « Fonctions : rappels et
 * compléments », point 9 `operations-fonctions`). COPIE ADAPTÉE de `56gen66` (5e (6h), « Limites et
 * asymptotes », point 1) : mêmes variantes et mêmes tirages (le même `?code=` rejoue le même exercice dans
 * les deux années) ; seuls changent les textes (renvois au cours de 5e (4h), notation `\operatorname{dom}`).
 * Rien n'y vient des limites : domaines, conditions d'existence, intersection et g(x) ≠ 0 sont au cours de
 * 5e (4h) (points 2 et 9). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 * - `domaines` (ex. 1) : dom f, dom g et leurs zéros donnés, SANS les expressions ; domaine et zéros de
 *   f + g, f · g ou f ⁄ g (pour f + g : seuls les zéros communs sont sûrs, le reste « on ne peut pas savoir »).
 * - `expressions` (ex. 15) : f(x) = x + α, g(x) = k ⁄ x, h(x) = √x, i(x) = x³ − m³ ; expression, domaine et
 *   zéros d'une combinaison (f + g, f · g, f ⁄ h, f · h, g · h, i ⁄ f).
 * - `graphes` (fig. 27–29) : deux courbes lues sur un quadrillage ; (f + g)(a), (f · g)(b), (f ⁄ g)(c) — une
 *   fois sur trois g(c) = 0 et (f ⁄ g)(c) n'existe pas (tiré AVANT les courbes).
 */

export type VarianteOF = "domaines" | "expressions" | "graphes";
export type IdVarianteOF = VarianteOF;
export type Operation = "somme" | "produit" | "quotient";
export type Combinaison = "fPlusG" | "fFoisG" | "fSurH" | "fFoisH" | "gFoisH" | "iSurF";

export interface ExerciceDomaines {
  variante: "domaines";
  op: Operation;
  /** dom f = [a ; b], dom g = [c ; d]. */
  a: number;
  b: number;
  c: number;
  d: number;
  zerosF: number[];
  zerosG: number[];
  domaine: Ensemble;
  /** Zéros sûrs (produit : tous ; quotient : tous ; somme : les zéros communs). */
  zeros: number[];
  cleCollecteur: string;
}

export interface ExerciceExpressions {
  variante: "expressions";
  combinaison: Combinaison;
  alpha: number;
  k: number;
  m: number;
  domaine: Ensemble;
  zeros: number[];
  cleCollecteur: string;
}

export interface ExerciceGraphes {
  variante: "graphes";
  /** Valeurs de f et g aux abscisses −4, −2, 0, 2, 4 (paires : valeurs entières partout). */
  noeudsF: number[];
  noeudsG: number[];
  xSomme: number;
  xProduit: number;
  xQuotient: number;
  quotientExiste: boolean;
  cleCollecteur: string;
}

export type ExerciceOF = ExerciceDomaines | ExerciceExpressions | ExerciceGraphes;

/* --- domaines ----------------------------------------------------------------------------------- */

const ferme = (g: number, d: number): Ensemble => [intervalle(g, true, d, true)];

/** Domaine et zéros sûrs d'une opération, à partir des domaines et des zéros de f et de g. */
export function resultatDomaines(op: Operation, a: number, b: number, c: number, d: number, zf: number[], zg: number[]): { domaine: Ensemble; zeros: number[] } {
  const inter = intersection(ferme(a, b), ferme(c, d));
  const dans = (x: number) => x >= Math.max(a, c) && x <= Math.min(b, d);
  if (op === "quotient") {
    const dom = priveDe(inter, zg.filter(dans));
    return { domaine: dom, zeros: zf.filter((x) => dans(x) && !zg.includes(x)) };
  }
  if (op === "produit") return { domaine: inter, zeros: [...new Set([...zf, ...zg])].filter(dans).sort((x, y) => x - y) };
  return { domaine: inter, zeros: zf.filter((x) => zg.includes(x) && dans(x)) };
}

/** Deux entiers distincts de [g ; d], hors de `exclus` ; `null` s'il n'y en a pas assez. */
function deuxDans(g: number, d: number, exclus: number[] = []): number[] | null {
  const possibles: number[] = [];
  for (let x = g; x <= d; x++) if (!exclus.includes(x)) possibles.push(x);
  if (possibles.length < 2) return null;
  return melanger(possibles).slice(0, 2).sort((u, v) => u - v);
}

function construireDomaines(): ExerciceDomaines {
  const op = parmi<Operation>(["somme", "produit", "quotient"]);
  const commun = Math.random() < 0.5; // un zéro commun ou non (tiré AVANT les nombres)
  for (;;) {
    const a = entre(-6, 2);
    const b = a + entre(3, 6);
    const inclus = Math.random() < 0.3;
    const c = inclus ? a + entre(1, 2) : entre(a + 1, b - 2);
    const d = inclus ? Math.min(b - 1, c + entre(2, 3)) : b + entre(1, 4);
    if (d - c < 2 || Math.min(b, d) - Math.max(a, c) < 2) continue;
    const lo = Math.max(a, c);
    const hi = Math.min(b, d);
    let zerosF: number[];
    let zerosG: number[];
    if (commun) {
      const z = entre(lo, hi);
      const autreF = entre(a, b);
      const autreG = entre(c, d);
      if (autreF === z || autreG === z || autreF === autreG) continue;
      zerosF = [z, autreF].sort((u, v) => u - v);
      zerosG = [z, autreG].sort((u, v) => u - v);
    } else {
      const zf = deuxDans(a, b);
      const zg = zf ? deuxDans(c, d, zf) : null;
      if (!zf || !zg) continue;
      zerosF = zf;
      zerosG = zg;
    }
    // Au moins un zéro (de f ou de g) dans la partie commune : sinon l'exercice perd son intérêt.
    if (![...zerosF, ...zerosG].some((x) => x >= lo && x <= hi)) continue;
    const r = resultatDomaines(op, a, b, c, d, zerosF, zerosG);
    if (r.domaine.length === 0) continue;
    return { variante: "domaines", op, a, b, c, d, zerosF, zerosG, domaine: r.domaine, zeros: r.zeros, cleCollecteur: `domaines/${op}/${commun ? "commun" : "sansCommun"}${inclus ? "/inclus" : ""}` };
  }
}

/* --- expressions -------------------------------------------------------------------------------- */

export const PLUS_INF = (borneFermee: boolean): Ensemble => [intervalle(0, borneFermee, Infinity, false)];

function construireExpressions(): ExerciceExpressions {
  const combinaison = parmi<Combinaison>(["fPlusG", "fFoisG", "fSurH", "fFoisH", "gFoisH", "iSurF"]);
  for (;;) {
    let alpha = nonNul(5);
    let k = nonNul(6);
    const m = parmi([1, 2, 3]) * (Math.random() < 0.5 ? -1 : 1);
    let domaine: Ensemble;
    let zeros: number[];
    switch (combinaison) {
      case "fPlusG": {
        // x + α + k ⁄ x = (x² + αx + k) ⁄ x : racines entières r ≠ s, non nulles
        const [r, s] = melanger([nonNul(4), nonNul(4)]);
        if (r === s) continue;
        alpha = -(r + s);
        k = r * s;
        if (alpha === 0) continue;
        domaine = priveDe(R, [0]);
        zeros = [r, s].sort((u, v) => u - v);
        break;
      }
      case "fFoisG":
        domaine = priveDe(R, [0]);
        zeros = [-alpha];
        break;
      case "fSurH":
        domaine = PLUS_INF(false);
        zeros = -alpha > 0 ? [-alpha] : [];
        break;
      case "fFoisH":
        domaine = PLUS_INF(true);
        zeros = -alpha > 0 ? [0, -alpha] : [0];
        break;
      case "gFoisH":
        domaine = PLUS_INF(false);
        zeros = [];
        break;
      case "iSurF":
        if (m === -alpha) continue;
        domaine = priveDe(R, [-alpha]);
        zeros = [m];
        break;
    }
    return { variante: "expressions", combinaison, alpha, k, m, domaine, zeros, cleCollecteur: `expressions/${combinaison}${zeros.length === 0 ? "/sansZero" : ""}` };
  }
}

/** Valeur de la combinaison en x (`NaN` hors du domaine). */
export function evaluerCombinaison(e: ExerciceExpressions, x: number): number {
  const f = x + e.alpha;
  const g = x === 0 ? Number.NaN : e.k / x;
  const h = x < 0 ? Number.NaN : Math.sqrt(x);
  const i = x ** 3 - e.m ** 3;
  switch (e.combinaison) {
    case "fPlusG":
      return f + g;
    case "fFoisG":
      return f * g;
    case "fSurH":
      return h === 0 ? Number.NaN : f / h;
    case "fFoisH":
      return f * h;
    case "gFoisH":
      return g * h;
    case "iSurF":
      return f === 0 ? Number.NaN : i / f;
  }
}

/* --- graphes ------------------------------------------------------------------------------------ */

export const NOEUDS_X = [-4, -2, 0, 2, 4];

/** Valeur d'une fonction affine par morceaux (nœuds aux abscisses paires). */
export function valeurNoeuds(noeuds: number[], x: number): number {
  if (x <= -4) return noeuds[0];
  if (x >= 4) return noeuds[4];
  const i = Math.min(3, Math.floor((x + 4) / 2));
  const t = (x - NOEUDS_X[i]) / 2;
  return noeuds[i] + t * (noeuds[i + 1] - noeuds[i]);
}

function noeudsAleatoires(): number[] {
  for (;;) {
    const n = [entre(-3, 5)];
    for (let i = 1; i < 5; i++) n.push(n[i - 1] + parmi([-4, -2, 0, 2, 4]));
    if (n.every((v) => v >= -3 && v <= 5) && new Set(n).size >= 3) return n;
  }
}

function construireGraphes(): ExerciceGraphes {
  const quotientExiste = Math.random() < 2 / 3; // tiré AVANT les courbes
  for (;;) {
    const noeudsF = noeudsAleatoires();
    const noeudsG = noeudsAleatoires();
    // Les deux courbes ne doivent pas se confondre (au plus deux nœuds communs).
    if (noeudsF.filter((v, i) => v === noeudsG[i]).length > 2) continue;
    const xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    const zerosG = xs.filter((x) => valeurNoeuds(noeudsG, x) === 0);
    const nonZerosG = xs.filter((x) => valeurNoeuds(noeudsG, x) !== 0);
    if (!quotientExiste && zerosG.length === 0) continue;
    const xQuotient = quotientExiste ? parmi(nonZerosG) : parmi(zerosG);
    // Valeurs lisibles ET pas toutes nulles.
    const restants = xs.filter((x) => x !== xQuotient);
    const xSomme = parmi(restants);
    const xProduit = parmi(restants.filter((x) => x !== xSomme));
    if (valeurNoeuds(noeudsF, xProduit) === 0 || valeurNoeuds(noeudsG, xProduit) === 0) continue;
    if (quotientExiste && valeurNoeuds(noeudsF, xQuotient) === 0) continue;
    return { variante: "graphes", noeudsF, noeudsG, xSomme, xProduit, xQuotient, quotientExiste, cleCollecteur: `graphes/${quotientExiste ? "quotient" : "gNul"}` };
  }
}

export const CATALOGUE_VARIANTES: { id: IdVarianteOF; label: string }[] = [
  { id: "domaines", label: "Domaines et zéros donnés, sans les expressions" },
  { id: "expressions", label: "Expression, domaine et zéros d'une combinaison" },
  { id: "graphes", label: "Somme, produit et quotient lus sur deux courbes" },
];

export function construireAvecVarianteId(id: IdVarianteOF): ExerciceOF {
  return id === "domaines" ? construireDomaines() : id === "expressions" ? construireExpressions() : construireGraphes();
}

export function genererExerciceOF(): ExerciceOF {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}
