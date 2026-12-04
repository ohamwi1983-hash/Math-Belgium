import type { Angle, Fr56, Valeur } from "../communLimitesCalcul/outils";
import { angleL, entre, fr56, infini, melanger, parmi, pileOuFace, valEnt, valFr } from "../communLimitesCalcul/outils";

/**
 * `56gen73` — « sin x ⁄ x et limites trigonométriques » (5e (6h), « Limites et asymptotes », point 11
 * `limites-trigonometriques` ; manuel : synthèse 23, exploration 19, exercice 21). Couche A : types et générateur
 * (`Math.random()` seul, pour `?code=`). Angles en radians.
 *
 * Variantes :
 * - `quotient` : en 0, k sin(ax)/(bx) → ka/b, tan(ax)/(bx) → a/b, sin(ax)/sin(bx) → a/b (limite remarquable) ;
 * - `unMoinsCos` : en 0, (1 − cos(ax))/(bx) → 0, (1 − cos(ax))/(bx²) → a²/(2b), (1 − cos(ax))/sin(bx) → 0 ;
 * - `cotes` : k/sin x en jπ, k/cos x et tan x en π/2 + jπ, kx/(tan x + 1) en −π/4 + jπ — limites à gauche et à droite ;
 * - `infini` : k sin(ax)/(bx) → 0 (sandwich, piège « 1 comme en 0 »), cos(a/x) → 1 ou sin(a/x) → 0 (composée),
 *   x + k sin x → ±∞ (comparaison), (ax + cos x)/(bx) → a/b (sandwich).
 */

export type VarianteTrigo = "quotient" | "unMoinsCos" | "cotes" | "infini";

export interface ExerciceQuotient {
  variante: "quotient";
  forme: "sinSurX" | "tanSurX" | "sinSurSin";
  k: number;
  a: number;
  b: number;
  limite: Fr56;
  /** Ordre des options de réécriture (ids). */
  ordre: string[];
}

export interface ExerciceUnMoinsCos {
  variante: "unMoinsCos";
  forme: "surX" | "surX2" | "surSin";
  a: number;
  b: number;
  limite: Fr56;
  ordre: string[];
}

export interface ExerciceCotes {
  variante: "cotes";
  forme: "inverseSin" | "inverseCos" | "tangente" | "tanPlusUn";
  k: number;
  /** Point α = (n/d)·π. */
  alpha: Angle;
  /** Limite du numérateur en α (valeur et KaTeX). */
  limNum: Valeur;
  /** Signe du dénominateur à gauche et à droite de α. */
  signeGauche: 1 | -1;
  signeDroite: 1 | -1;
  limGauche: Valeur;
  limDroite: Valeur;
}

export interface ExerciceInfini {
  variante: "infini";
  forme: "sinSurX" | "cosInverse" | "sinInverse" | "xPlusSin" | "affinePlusCos";
  sens: 1 | -1;
  k: number;
  a: number;
  b: number;
  limite: Valeur;
  ordre: string[];
}

export type ExerciceTrigoLim = ExerciceQuotient | ExerciceUnMoinsCos | ExerciceCotes | ExerciceInfini;

export const CATALOGUE_VARIANTES: { id: VarianteTrigo; label: string }[] = [
  { id: "quotient", label: "En 0 : sin(ax)/(bx), tan(ax)/(bx), sin(ax)/sin(bx)" },
  { id: "unMoinsCos", label: "En 0 : (1 − cos(ax)) au numérateur (expression conjuguée)" },
  { id: "cotes", label: "1/sin x, 1/cos x, tan x : limites à gauche et à droite" },
  { id: "infini", label: "En +∞ ou −∞ : sandwich, composée ou comparaison" },
];

const pas1 = () => entre(2, 6);

function construireQuotient(): ExerciceQuotient {
  const forme = parmi<ExerciceQuotient["forme"]>(["sinSurX", "sinSurX", "tanSurX", "sinSurSin"]);
  for (;;) {
    const a = forme === "sinSurX" && pileOuFace() ? 1 : pas1();
    const b = entre(1, 6);
    const k = forme === "sinSurX" && pileOuFace() ? entre(2, 5) : 1;
    if (a === b || k * a === b) continue;
    if (forme === "sinSurSin" && b === 1) continue;
    return { variante: "quotient", forme, k, a, b, limite: fr56(k * a, b), ordre: melanger(["bonne", "inverse", "faux"]) };
  }
}

function construireUnMoinsCos(): ExerciceUnMoinsCos {
  const forme = parmi<ExerciceUnMoinsCos["forme"]>(["surX", "surX2", "surX2", "surSin"]);
  const a = forme === "surSin" ? entre(1, 4) : entre(1, 5);
  const b = entre(1, 5);
  const limite = forme === "surX2" ? fr56(a * a, 2 * b) : fr56(0);
  return { variante: "unMoinsCos", forme, a, b, limite, ordre: melanger(["sin2", "cos2", "carre", "un"]) };
}

function construireCotes(): ExerciceCotes {
  const forme = parmi<ExerciceCotes["forme"]>(["inverseSin", "inverseCos", "tangente", "tanPlusUn"]);
  let k = parmi([1, 2, 3, -1, -2, -3]);
  let alpha: Angle;
  let limNum: Valeur;
  let sDroite: 1 | -1;
  if (forme === "inverseSin") {
    const j = parmi([-1, 0, 1, 2]);
    alpha = { n: j, d: 1 };
    limNum = valEnt(k);
    sDroite = j % 2 === 0 ? 1 : -1; // sin croît en jπ (j pair), décroît (j impair)
  } else if (forme === "inverseCos" || forme === "tangente") {
    const n = parmi([1, -1, 3]); // π/2, −π/2, 3π/2
    alpha = { n, d: 2 };
    // cos décroît en π/2 (+ 2jπ), croît en −π/2 et 3π/2.
    sDroite = n === 1 ? -1 : 1;
    if (forme === "tangente") {
      k = parmi([1, 2, 3, -1, -2]);
      limNum = valEnt(n === 1 ? k : -k); // k sin(α) : sin(π/2) = 1, sin(−π/2) = sin(3π/2) = −1
    } else limNum = valEnt(k);
  } else {
    const n = parmi([-1, 3]); // −π/4 ou 3π/4 : tan x = −1
    alpha = { n, d: 4 };
    k = parmi([1, 2, 3, 4, -1, -2]);
    const fa = fr56(k * n, 4);
    limNum = { v: ((k * n) / 4) * Math.PI, l: angleL({ n: fa.n, d: fa.d }) };
    sDroite = 1; // tan croît
  }
  const signeDroite: 1 | -1 = sDroite;
  const signeGauche: 1 | -1 = sDroite === 1 ? -1 : 1;
  const sNum = Math.sign(limNum.v);
  return { variante: "cotes", forme, k, alpha, limNum, signeGauche, signeDroite, limGauche: infini(sNum * signeGauche), limDroite: infini(sNum * signeDroite) };
}

function construireInfini(): ExerciceInfini {
  const forme = parmi<ExerciceInfini["forme"]>(["sinSurX", "sinSurX", "cosInverse", "sinInverse", "xPlusSin", "affinePlusCos"]);
  const sens: 1 | -1 = pileOuFace() ? 1 : -1;
  const a = entre(1, 5);
  let b = entre(1, 5);
  const k = forme === "xPlusSin" ? parmi([1, 2, 3]) : forme === "sinSurX" ? entre(1, 4) : 1;
  let limite: Valeur;
  if (forme === "sinSurX" || forme === "sinInverse") limite = valEnt(0);
  else if (forme === "cosInverse") limite = valEnt(1);
  else if (forme === "xPlusSin") limite = infini(sens);
  else {
    if (a === b) b = a + 1;
    limite = valFr(fr56(a, b));
  }
  return { variante: "infini", forme, sens, k, a, b, limite, ordre: ["sandwich", "composee", "comparaison", "remarquable"] };
}

function construire(v: VarianteTrigo): ExerciceTrigoLim {
  switch (v) {
    case "quotient":
      return construireQuotient();
    case "unMoinsCos":
      return construireUnMoinsCos();
    case "cotes":
      return construireCotes();
    case "infini":
      return construireInfini();
  }
}

export function construireAvecVarianteId(id: string): ExerciceTrigoLim {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "quotient") as VarianteTrigo);
}

export function genererExerciceTrigoLim(): ExerciceTrigoLim {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeur numérique de la fonction (contrôles indépendants). */
export function valeurFonction(e: ExerciceTrigoLim, x: number): number {
  switch (e.variante) {
    case "quotient":
      if (e.forme === "sinSurX") return (e.k * Math.sin(e.a * x)) / (e.b * x);
      if (e.forme === "tanSurX") return Math.tan(e.a * x) / (e.b * x);
      return Math.sin(e.a * x) / Math.sin(e.b * x);
    case "unMoinsCos": {
      const n = 1 - Math.cos(e.a * x);
      if (e.forme === "surX") return n / (e.b * x);
      if (e.forme === "surX2") return n / (e.b * x * x);
      return n / Math.sin(e.b * x);
    }
    case "cotes":
      if (e.forme === "inverseSin") return e.k / Math.sin(x);
      if (e.forme === "inverseCos") return e.k / Math.cos(x);
      if (e.forme === "tangente") return e.k * Math.tan(x);
      return (e.k * x) / (Math.tan(x) + 1);
    case "infini":
      if (e.forme === "sinSurX") return (e.k * Math.sin(e.a * x)) / (e.b * x);
      if (e.forme === "cosInverse") return Math.cos(e.a / x);
      if (e.forme === "sinInverse") return Math.sin(e.a / x);
      if (e.forme === "xPlusSin") return x + e.k * Math.sin(x);
      return (e.a * x + Math.cos(x)) / (e.b * x);
  }
}
