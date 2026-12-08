import { lireReseau } from "../../../5e-4h/moteur5e/reseauxSolutionsTrig";
import { expressionLibreVersLatex } from "../../../5e-4h/ui/formatExpressionLatex";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { ChampEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { FIN } from "./index";

/**
 * Séries de solutions « c + k·p » (k entier) des générateurs 56gen123–56gen125, saisies COMME 5gen10 (une série par ligne,
 * « ex : π/5 + kπ/7 », « + Ajouter une série », choix préalable « Aucune solution / Au moins une série d'angles ») — même
 * lecture que le professeur (`lireReseau` : « x = » de tête retiré, kπ, 2kπ, kπ/3…, découpage libre). On compare les
 * RÉUNIONS : « kπ » ou « 2kπ » et « π + 2kπ » décrivent le même ensemble ; une série en trop ou en moins est refusée.
 */

export const SEPARATEUR = " ; ";
/** Valeur transmise pour « Aucune solution ». */
export const AUCUNE = "\u0002aucune";
export const PH_SERIE = "ex : π/5 + kπ/7 ou pi/5 + kpi/7";
export const AIDE_SERIE = "Saisie : π s'écrit π ou pi, k est un entier quelconque (kπ, 2kπ, kπ/3…).";
export const MESSAGE_SERIE = "Série non reconnue : écris une valeur, puis + et un multiple de k, par exemple 1,2 + kπ/4 ou π/5 + 2kπ/7." + FIN;

export interface Serie {
  c: number;
  p: number;
}

/** Lignes tapées → séries ; `null` : une ligne illisible ; `"nonSerie"` : une ligne lisible qui n'est pas une série. */
export function lireSeries(brut: string): Serie[] | null | "nonSerie" {
  const lignes = brut.split(SEPARATEUR).map((l) => l.trim());
  const lus = lignes.map((l) => (l === "" ? null : lireReseau(l)));
  if (lus.some((r) => r === null)) return null;
  if (lus.some((r) => r === "nonAffine")) return "nonSerie";
  return (lus as { constante: number; periode: number }[]).map((r) => ({ c: r.constante, p: Math.abs(r.periode) }));
}

function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}
/** Période écrite n·π/d (d ≤ 48) : `null` si ce n'est pas un multiple rationnel simple de π. */
function enFractionDePi(p: number): [number, number] | null {
  const r = p / Math.PI;
  for (let d = 1; d <= 48; d++) {
    const n = Math.round(r * d);
    if (n > 0 && Math.abs(p - (n * Math.PI) / d) <= 1e-6) {
      const g = pgcd(n, d);
      return [n / g, d / g];
    }
  }
  return null;
}

/** Les deux réunions de séries décrivent-elles le même ensemble (à `tol` près) ? Périodes : multiples rationnels de π. */
export function memesReunionsTol(soumises: Serie[], attendues: Serie[], tol: number): boolean {
  if (soumises.length === 0 || attendues.length === 0) return soumises.length === attendues.length;
  const fr = [...soumises, ...attendues].map((s) => enFractionDePi(s.p));
  if (fr.some((f) => f === null)) return false;
  const [n, d] = (fr as [number, number][]).reduce(([n1, d1], [n2, d2]) => [(n1 * n2) / pgcd(n1, n2), pgcd(d1, d2)]);
  const L = (n * Math.PI) / d;
  const points = (series: Serie[]): number[] | null => {
    const t: number[] = [];
    for (const s of series) {
      const nb = Math.round(L / s.p);
      if (nb > 4000) return null;
      const dep = ((s.c % s.p) + s.p) % s.p;
      for (let i = 0; i < nb; i++) t.push((dep + i * s.p) % L);
    }
    t.sort((a, b) => a - b);
    const u: number[] = [];
    for (const v of t) if (u.length === 0 || v - u[u.length - 1] > tol) u.push(v);
    if (u.length > 1 && u[0] + L - u[u.length - 1] <= tol) u.pop();
    return u;
  };
  const a = points(soumises);
  const b = points(attendues);
  if (a === null || b === null || a.length !== b.length) return false;
  const dist = (x: number, y: number) => {
    const e = Math.abs(x - y) % L;
    return Math.min(e, L - e);
  };
  return a.every((x) => b.some((y) => dist(x, y) <= tol)) && b.every((y) => a.some((x) => dist(x, y) <= tol));
}

/** Tolérance d'une réponse exacte (π/6 tapé π/6 ou 0,5235987…) et d'une réponse arrondie au centième. */
export const TOL_EXACTE = 1e-6;
export const TOL_CENTIEME = 0.0151;

/** Statut des séries soumises face aux séries attendues (`[]` : aucune solution). */
export function statutSeries(brut: string, attendues: Serie[], tol: number): StatutVerification {
  if (brut === AUCUNE) return attendues.length === 0 ? "correct" : "not_equivalent";
  const l = lireSeries(brut);
  if (l === null) return "parse_error";
  if (l === "nonSerie") return "not_equivalent";
  if (attendues.length === 0) return "not_equivalent";
  return memesReunionsTol(l, attendues, tol) ? "correct" : "not_equivalent";
}

/** Séries justes à 0,02 près mais pas à la tolérance exacte, tapées avec des décimales : « valeur approchée » (sans
 * tentative) quand les valeurs exactes sont demandées. */
export function seriesApprochees(brut: string, attendues: Serie[]): boolean {
  if (brut === AUCUNE || attendues.length === 0 || !/\d[.,]\d/.test(brut)) return false;
  const l = lireSeries(brut);
  if (l === null || l === "nonSerie") return false;
  return !memesReunionsTol(l, attendues, TOL_EXACTE) && memesReunionsTol(l, attendues, 0.02);
}

/** Aperçu KaTeX d'une ligne (« kpi » → « k\pi »). */
export function apercuSerie(t: string): string | null {
  const s = t.replace(/^\s*[a-zA-Z]\s*=\s*/, "").trim();
  if (!s || lireReseau(s) === null) return null;
  try {
    return expressionLibreVersLatex(s.replace(/π/g, "pi").replace(/k\s*\*?\s*pi/g, "k*pi")).replace(/k \\cdot \\pi/g, "k\\pi");
  } catch {
    return null;
  }
}

/** Champ « séries de solutions » (comme 5gen10) : « Aucune solution / Au moins une série d'angles », puis « x = » par ligne. */
export function champSeries(label = "Solutions", etiquette = "x="): ChampEcran {
  return {
    label,
    placeholder: PH_SERIE,
    apercuLatex: apercuSerie,
    aideSaisie: AIDE_SERIE,
    saisie: {
      type: "liste",
      ajouter: "+ Ajouter une série",
      etiquette: () => etiquette,
      joindre: (v) => v.join(SEPARATEUR),
      aucune: { libelle: "Aucune solution", auMoinsUne: "Au moins une série d'angles", valeur: AUCUNE },
    },
  };
}

/** Série en KaTeX : « \dfrac{\pi}{4}+k\pi », « 2k\pi », « -0{,}46+k\pi ». */
export function serieL(cL: string, pL: string): string {
  const k = pL === "\\pi" ? "k\\pi" : pL.startsWith("\\dfrac{") ? pL.replace(/^\\dfrac\{(\d*)\\pi\}\{(\d+)\}$/, (_m, n: string, d: string) => `\\dfrac{${n}k\\pi}{${d}}`) : `${pL.replace("\\pi", "")}k\\pi`;
  if (cL === "0") return k;
  return `${cL}+${k}`;
}
