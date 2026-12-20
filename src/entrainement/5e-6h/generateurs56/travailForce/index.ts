/**
 * `56gen150` — « Travail d'une force » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel : exploration 5
 * (tracteur, cycliste, cheval, chariot retenu, lustre), exercices 6 (monte-charge, frottement), 29 c (funiculaire), 30
 * (train de charbon)). Chantier GÉNÉRATEURS B du 13/12/2026. NOUVEAU.
 *
 * DÉCOMPOSITION
 * - Raisonnement : W = F⃗ • d⃗ = F·d·cos θ (en joules, F en newtons, d en mètres ; θ = angle entre la force et le
 *   déplacement). (1) La NATURE : θ < 90° → travail moteur (W > 0), θ = 90° → nul, θ > 90° → résistant (W < 0) ;
 *   (2) le calcul. Poids : P = m·g, vertical vers le bas ; on prend g = 9,81 N/kg (dit dans l'énoncé). Montée d'une
 *   hauteur h : W(P⃗) = −m·g·h ; sur une pente d'angle α, l'angle entre P⃗ et d⃗ vaut 90° + α (montée) ou 90° − α
 *   (descente). Composantes : W = Fx·dx + Fy·dy + Fz·dz.
 * - Pièges : oublier le cosinus ; le signe d'un travail résistant ; sin au lieu de cos ; calculatrice en radians ; la
 *   masse au lieu du poids (oublier g) ; l'angle de la pente pris pour l'angle entre P⃗ et d⃗ ; une force
 *   perpendiculaire au déplacement « travaille ».
 * - Écrans : `angle` : nature (choix : moteur ⁄ résistant ⁄ nul), puis W ; `poids` : P (en N), puis W du poids ;
 *   `pente` : angle entre P⃗ et d⃗, puis W du poids ; `composantes` : W = F⃗ • d⃗, puis la nature.
 * - Aides : 1) la définition ; 2) posée pour l'instance (angle à utiliser, sens du déplacement) — jamais la valeur.
 * - Vérification : W arrondi à l'unité (écart ≤ 0,5 J), unités « J », « N », « ° » facultatives, milliers espacés
 *   acceptés (« 155 885 ») ; exact pour les composantes.
 * - Situations : forces de 20 à 2 000 N, déplacements de 5 à 500 m ; angles 0°, 15°–80°, 100°–165°, 180° (90° une fois
 *   sur dix : travail nul, la nature est un verdict) ; masses de 20 à 1 500 kg, hauteurs de 2 à 150 m ; pentes de 5° à
 *   35° ; composantes de −40 à 40 N et de −20 à 20 m.
 */
import type { Vec } from "../communProduitScalaire";
import { cosDeg, entier, parmi, scal, selonPoids, vec } from "../communProduitScalaire";
import { figureAngle, figurePente } from "../communProduitScalaire/figures";

export type FamilleTF = "angle" | "poids" | "pente" | "composantes";

export const CATALOGUE_VARIANTES: { id: FamilleTF; label: string }[] = [
  { id: "angle", label: "Force et déplacement font un angle" },
  { id: "poids", label: "Travail du poids en montée ou en descente" },
  { id: "pente", label: "Sur une pente" },
  { id: "composantes", label: "Force et déplacement en composantes" },
];

export const G = 9.81;

export type ContexteTF = "tracteur" | "cheval" | "retenir" | "freins" | "porter" | "monteCharge" | "funiculaire" | "train" | "luge" | "robot";

export interface ExerciceTF {
  famille: FamilleTF;
  contexte: ContexteTF;
  /** Force (N), déplacement (m), angle entre eux (degrés). */
  F: number;
  d: number;
  theta: number;
  /** Poids, pente : masse (kg), hauteur (m), angle de la pente (degrés), montée ? */
  m: number;
  h: number;
  alpha: number;
  monte: boolean;
  /** Composantes. */
  Fv: Vec;
  dv: Vec;
  /** Travail (J). */
  W: number;
  svg: string | null;
}

const vide = { m: 0, h: 0, alpha: 0, monte: true, Fv: vec(0, 0, 0), dv: vec(0, 0, 0) };

function construireAngle(): ExerciceTF {
  const genre = selonPoids(["moteur0", "moteur", "resistant", "freins", "nul"], [12, 38, 28, 12, 10]);
  const theta = genre === "moteur0" ? 0 : genre === "moteur" ? 5 * entier(3, 16) : genre === "resistant" ? 5 * entier(20, 33) : genre === "freins" ? 180 : 90;
  const contexte: ContexteTF = genre === "moteur0" ? "tracteur" : genre === "moteur" ? "cheval" : genre === "resistant" ? "retenir" : genre === "freins" ? "freins" : "porter";
  const F = contexte === "tracteur" ? 100 * entier(8, 20) : contexte === "cheval" ? 100 * entier(5, 20) : contexte === "retenir" ? 5 * entier(4, 30) : contexte === "freins" ? 10 * entier(3, 15) : 5 * entier(4, 20);
  const d = contexte === "tracteur" || contexte === "cheval" ? 10 * entier(5, 50) : contexte === "porter" ? entier(5, 30) : 5 * entier(2, 20);
  const W = F * d * cosDeg(theta);
  const svg = figureAngle({ theta, nomU: "d", nomV: "F", longU: 1.3, longV: 1, etiquetteAngle: `${theta}°`, directionU: 0, sol: true });
  return { famille: "angle", contexte, F, d, theta, W: Math.abs(W) < 1e-6 ? 0 : W, svg, ...vide };
}

function construirePoids(): ExerciceTF {
  const contexte = parmi(["monteCharge", "funiculaire"] as const);
  const monte = Math.random() < 0.6;
  const m = contexte === "monteCharge" ? 10 * entier(2, 30) : 100 * entier(5, 15);
  const h = contexte === "monteCharge" ? entier(3, 25) : 10 * entier(3, 15);
  const W = (monte ? -1 : 1) * m * G * h;
  return { famille: "poids", contexte, F: m * G, d: h, theta: monte ? 180 : 0, m, h, alpha: 0, monte, Fv: vec(0, 0, 0), dv: vec(0, 0, 0), W, svg: null };
}

function construirePente(): ExerciceTF {
  const contexte = parmi(["train", "luge", "funiculaire"] as const);
  const monte = contexte === "funiculaire" ? true : contexte === "train" ? Math.random() < 0.4 : false;
  const alpha = contexte === "train" ? entier(2, 6) : contexte === "luge" ? 5 * entier(2, 6) : 5 * entier(3, 7);
  const m = contexte === "train" ? 1000 * entier(2, 9) : contexte === "luge" ? 5 * entier(6, 18) : 100 * entier(8, 15);
  const d = contexte === "train" ? 100 * entier(10, 40) : contexte === "luge" ? 5 * entier(4, 20) : 10 * entier(10, 40);
  const theta = monte ? 90 + alpha : 90 - alpha;
  const W = m * G * d * cosDeg(theta);
  return { famille: "pente", contexte, F: m * G, d, theta, m, h: 0, alpha, monte, Fv: vec(0, 0, 0), dv: vec(0, 0, 0), W, svg: figurePente(alpha, monte) };
}

function construireComposantes(): ExerciceTF {
  const nul = Math.random() < 0.15;
  for (;;) {
    const Fv = vec(5 * entier(-8, 8), 5 * entier(-8, 8), 5 * entier(-8, 8));
    const dv = vec(entier(-20, 20), entier(-20, 20), entier(-20, 20));
    const nn = (w: Vec) => [w.x, w.y, w.z].filter((c) => c !== 0).length;
    if (nn(Fv) < 2 || nn(dv) < 2) continue;
    const W = scal(Fv, dv);
    if (nul !== (W === 0)) continue;
    return { famille: "composantes", contexte: "robot", F: 0, d: 0, theta: 0, m: 0, h: 0, alpha: 0, monte: true, Fv, dv, W, svg: null };
  }
}

export function construireAvecVarianteId(id: string): ExerciceTF {
  const f = (CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "angle") as FamilleTF;
  return f === "angle" ? construireAngle() : f === "poids" ? construirePoids() : f === "pente" ? construirePente() : construireComposantes();
}

/** Tirage libre : angle 35 %, poids 20 %, pente 25 %, composantes 20 %. */
export function genererExerciceTF(): ExerciceTF {
  return construireAvecVarianteId(selonPoids<FamilleTF>(["angle", "poids", "pente", "composantes"], [35, 20, 25, 20]));
}

export const natureDe = (W: number): "moteur" | "resistant" | "nul" => (Math.abs(W) < 1e-9 ? "nul" : W > 0 ? "moteur" : "resistant");
