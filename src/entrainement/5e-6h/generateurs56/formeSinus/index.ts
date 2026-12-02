import type { Pulsation, Rat, SinExact } from "../communOndes/outilsOndes";
import { entre, fois, parmi, pileOuFace, plus, rat, reduirePhase, sinExact, valeurPulsation, valeurRat, valeurSinExact } from "../communOndes/outilsOndes";

/**
 * `56gen47` — « Écrire une sinusoïde sous la forme A sin(ωx + φ) + b » (5e (6h), « Fonctions trigonométriques »,
 * point 8 `parametres`, exercice 21 d du manuel, synthèse 8). Couche A : types et générateur (`Math.random()`
 * seul, pour `?code=`).
 *
 * Variantes : `cosinus` A cos(ωx + ψ) + b (cos u = sin(u + π/2)) ; `moinsCosinus` b − A cos(ωx + ψ)
 * (−cos u = sin(u − π/2)) ; `moinsSinus` −A sin(ωx + ψ) + b (−sin u = sin(u + π)) ; `factorisee`
 * A sin(ω(x − h)) + b, l'écriture du manuel a sin(b(x + c/b)) + d (on distribue ω) ; `grandeRoue`
 * h(t) = b − A cos(πt/D) (exercice 21 du manuel). Forme attendue : A > 0, ω > 0, φ ∈ ]−π ; π] (unique).
 * Angles multiples de π/6 ou π/4 : la vérification en un point se fait en valeur exacte.
 */

export type VarianteFormeSinus = "cosinus" | "moinsCosinus" | "moinsSinus" | "factorisee" | "grandeRoue";

export interface ExerciceFormeSinus {
  variante: VarianteFormeSinus;
  /** Variable : « x », ou « t » (grande roue, pulsation en π). */
  v: "x" | "t";
  /** Amplitude (> 0) et décalage vertical. */
  A: number;
  b: number;
  omega: Pulsation;
  /** Angle ajouté dans l'expression donnée (ψ), en tours de π ; `factorisee` : 0. */
  psi: Rat;
  /** `factorisee` : décalage h de sin(ω(x − h)), en tours de π. */
  h: Rat;
  /** Décalage de l'égalité des angles associés (+π/2, −π/2, +π) ou −ωh (factorisée), avant réduction. */
  phiBrut: Rat;
  /** Réponse : φ ∈ ]−π ; π]. */
  phi: Rat;
  /** `moinsCosinus` : écrit « b − A cos(…) » (sinon « −A cos(…) + b »). */
  bDevant: boolean;
  /** Grande roue : demi-tour en D secondes (ω = π/D). */
  D: number;
  /** Point de vérification et valeur exacte de f en ce point. */
  x0: number;
  sinPhiX0: SinExact;
  valeurX0: number;
  cleCollecteur: string;
}

export const CATALOGUE_VARIANTES: { id: VarianteFormeSinus; label: string }[] = [
  { id: "cosinus", label: "A cos(ωx + ψ) + b → forme sinus" },
  { id: "moinsCosinus", label: "b − A cos(ωx + ψ) → forme sinus" },
  { id: "moinsSinus", label: "−A sin(ωx + ψ) + b → forme sinus (A > 0)" },
  { id: "factorisee", label: "A sin(ω(x − h)) + b (écriture du manuel) → forme développée" },
  { id: "grandeRoue", label: "Grande roue h(t) = b − A cos(πt/D) → forme sinus" },
];

/** Angles ψ (en tours de π) : multiples de π/6 et π/4 dans ]−π ; π[. */
const PSI: Rat[] = [rat(0), rat(1, 6), rat(1, 4), rat(1, 3), rat(1, 2), rat(2, 3), rat(3, 4), rat(5, 6), rat(-1, 6), rat(-1, 4), rat(-1, 3), rat(-1, 2), rat(-2, 3), rat(-3, 4), rat(-5, 6)];
const OMEGA_X: Pulsation[] = [
  { n: 1, d: 1, pi: false },
  { n: 2, d: 1, pi: false },
  { n: 3, d: 1, pi: false },
  { n: 4, d: 1, pi: false },
  { n: 1, d: 2, pi: false },
  { n: 1, d: 1, pi: true },
  { n: 1, d: 2, pi: true },
];
const H_FACTORISEE: Rat[] = [rat(1, 6), rat(1, 4), rat(1, 3), rat(1, 2), rat(2, 3), rat(-1, 6), rat(-1, 4), rat(-1, 3), rat(-1, 2), rat(-2, 3)];
const D_ROUE = [30, 40, 45, 50, 60, 75, 90];

/** Décalage de l'égalité des angles associés propre à la variante. */
export function decalageVariante(v: VarianteFormeSinus): Rat {
  if (v === "cosinus") return rat(1, 2);
  if (v === "moinsCosinus" || v === "grandeRoue") return rat(-1, 2);
  if (v === "moinsSinus") return rat(1);
  return rat(0);
}

function sinOk(r: Rat): SinExact | null {
  try {
    return sinExact(r);
  } catch {
    return null;
  }
}

function construire(variante: VarianteFormeSinus): ExerciceFormeSinus {
  for (;;) {
    let A = entre(1, 6);
    let b = entre(-4, 5);
    let omega = parmi(OMEGA_X);
    let psi = rat(0);
    let h = rat(0);
    let phiBrut: Rat;
    let D = 0;
    let x0 = 0;
    const v: "x" | "t" = variante === "grandeRoue" ? "t" : "x";
    if (variante === "grandeRoue") {
      A = entre(8, 30);
      b = A + entre(1, 4);
      D = parmi(D_ROUE);
      omega = { n: 1, d: D, pi: true };
      phiBrut = rat(-1, 2);
      x0 = D;
    } else if (variante === "factorisee") {
      omega = parmi(OMEGA_X.filter((w) => !w.pi && !(w.n === 1 && w.d === 1)));
      h = parmi(H_FACTORISEE);
      phiBrut = fois(rat(-omega.n, omega.d), h);
    } else {
      psi = parmi(PSI);
      phiBrut = plus(psi, decalageVariante(variante));
    }
    const phi = reduirePhase(phiBrut);
    if (variante === "moinsSinus" && psi.n === 0 && pileOuFace()) continue; // −A sin(ωx) + b : rare
    // Valeur en x₀ : sin(ω x₀ + φ) — x₀ = 0 (sin φ) ; grande roue : t₀ = D (sin(π − π/2) = 1).
    const argX0 = variante === "grandeRoue" ? plus(rat(1), phi) : phi;
    const s = sinOk(argX0);
    if (!s) continue;
    if (variante !== "grandeRoue" && b === 0 && s.c === 0) continue; // f(0) = 0 des deux côtés : vérification creuse
    const valeurX0 = b + A * valeurSinExact(s);
    return {
      variante,
      v,
      A,
      b,
      omega,
      psi,
      h,
      phiBrut,
      phi,
      bDevant: variante === "moinsCosinus" ? b !== 0 && pileOuFace() : false,
      D,
      x0,
      sinPhiX0: s,
      valeurX0,
      cleCollecteur: `${variante}/${phi.n}-${phi.d}${valeurRat(phiBrut) !== valeurRat(phi) ? "/reduit" : ""}`,
    };
  }
}

export function construireAvecVarianteId(id: string): ExerciceFormeSinus {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "cosinus") as VarianteFormeSinus);
}

export function genererExerciceFormeSinus(): ExerciceFormeSinus {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeur numérique de f (expression de départ) en x — contrôles indépendants. */
export function valeurDepart(e: ExerciceFormeSinus, x: number): number {
  const w = valeurPulsation(e.omega);
  const psi = valeurRat(e.psi) * Math.PI;
  switch (e.variante) {
    case "cosinus":
      return e.A * Math.cos(w * x + psi) + e.b;
    case "moinsCosinus":
    case "grandeRoue":
      return e.b - e.A * Math.cos(w * x + psi);
    case "moinsSinus":
      return -e.A * Math.sin(w * x + psi) + e.b;
    case "factorisee":
      return e.A * Math.sin(w * (x - valeurRat(e.h) * Math.PI)) + e.b;
  }
}

/** Valeur numérique de la forme attendue A sin(ωx + φ) + b. */
export function valeurForme(e: ExerciceFormeSinus, x: number): number {
  return e.A * Math.sin(valeurPulsation(e.omega) * x + valeurRat(e.phi) * Math.PI) + e.b;
}
