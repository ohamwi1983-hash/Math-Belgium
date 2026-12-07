import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { FIN, decimalesEcrites, statutFonction, vaut } from "../communApplicationsDerivees";
import type { ExerciceNewton } from "./index";
import type { PhaseNewton } from "./format";
import { bonneOption } from "./format";

/**
 * Vérification de `56gen107`. Dérivée : toute écriture équivalente (six points). x₂, x₃ : à 10⁻⁶ près (x₃ calculé depuis
 * x₂ exact OU arrondi au millionième) ; zéro : à 10⁻⁴ près. Un décimal plus court, proche de la valeur, est « trop
 * arrondi » : refusé SANS tentative. Illisible → `parse_error`, sans tentative.
 */

type E = ExerciceNewton;
type P = PhaseNewton;

const statutNombre = (brut: string, ok: (x: number) => boolean): StatutVerification => {
  const x = lireNombre56(brut ?? "");
  if (x === null) return "parse_error";
  return ok(x) ? "correct" : "not_equivalent";
};
const pres = (x: number, cible: number, tol: number) => Math.abs(x - cible) <= tol + 1e-12;

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "formule":
    case "conclusion":
      return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
    case "derivee":
      return [statutFonction(v[0] ?? "", e.fp, e.points)];
    case "x2":
      return [statutNombre(v[0], (x) => pres(x, e.x2, 1e-6))];
    case "x3":
      return [statutNombre(v[0], (x) => pres(x, e.x3, 1e-6) || pres(x, e.x3Arrondi, 1e-6))];
    case "zero":
      return [statutNombre(v[0], (x) => pres(x, e.zero, 1e-4))];
  }
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p !== "x2" && p !== "x3" && p !== "zero") return null;
  const x = lireNombre56(v[0] ?? "");
  if (x === null || diagnostiquer(e, p, v)[0] === "correct") return null;
  const cible = p === "x2" ? e.x2 : p === "x3" ? e.x3 : e.zero;
  const voulues = p === "zero" ? 4 : 6;
  if (decimalesEcrites(v[0] ?? "") < voulues && Math.abs(x - cible) < 0.01) {
    return p === "zero" ? `Ta valeur est trop arrondie : donne au moins quatre décimales.${FIN}` : `Ta valeur est trop arrondie : donne six décimales (arrondis au millionième).${FIN}`;
  }
  return null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((s) => s === "correct")) return null;
  const x = lireNombre56(v[0] ?? "");
  switch (p) {
    case "formule":
      if (v[0] === "inverse") return [tx("C'est l'inverse : la tangente coupe l'axe quand "), lx("0=f(x_{n})+f'(x_{n})(x-x_{n})"), tx(", donc on divise "), lx("f(x_{n})"), tx(" par "), lx("f'(x_{n})"), tx(".")];
      if (v[0] === "signe") return [tx("Attention au signe : on isole "), lx("x-x_{n}=-\\dfrac{f(x_{n})}{f'(x_{n})}"), tx(".")];
      return [tx("On ne multiplie pas : on cherche où la tangente coupe l'axe, ce qui fait apparaître un quotient.")];
    case "conclusion":
      if (v[0] === "zeroX1") return [lx(`f(x_{1})=${e.f(e.x1)}`), tx(" n'est pas nul : "), lx("x_{1}"), tx(" n'est pas un zéro de "), lx("f"), tx(".")];
      if (v[0] === "aucun") return [tx("Un polynôme du troisième degré a toujours au moins un zéro : ici, c'est la méthode qui échoue depuis ce départ.")];
      return [tx("Comme "), lx("x_{3}=x_{1}"), tx(", on retrouvera ensuite "), lx("x_{4}=x_{2}"), tx(", et ainsi de suite : la suite ne s'approche de rien.")];
    case "derivee":
      if (vaut(v[0] ?? "", e.f, e.points)) return [tx("Tu as recopié f(x) sans la dériver.")];
      if (e.trig) return [tx("Vérifie les dérivées : "), lx("(\\sin x)'=\\cos x"), tx(" et "), lx("(\\cos x)'=-\\sin x"), tx(".")];
      return [tx("Dérive chaque terme : "), lx("(x^{3})'=3x^{2}"), tx(", la dérivée d'une constante est 0.")];
    case "x2":
    case "x3": {
      if (x === null) return null;
      const depart = p === "x2" ? e.x1 : e.x2;
      if (pres(x, depart - e.fp(depart) / e.f(depart), 1e-5)) return [tx("Tu as divisé "), lx("f'"), tx(" par "), lx("f"), tx(" : la formule est "), lx("x_{n+1}=x_{n}-\\dfrac{f(x_{n})}{f'(x_{n})}"), tx(".")];
      if (pres(x, depart + e.f(depart) / e.fp(depart), 1e-5)) return [tx("Attention au signe : on soustrait "), lx("\\dfrac{f(x_{n})}{f'(x_{n})}"), tx(".")];
      if (p === "x3" && pres(x, e.x2, 1e-5)) return [tx("C'est "), lx("x_{2}"), tx(" : recommence le calcul en partant de "), lx("x_{2}"), tx(".")];
      if (e.trig) return [tx("Vérifie que ta calculatrice est en mode radian.")];
      return [tx("Recalcule "), lx(p === "x2" ? "f(x_{1})" : "f(x_{2})"), tx(" et "), lx(p === "x2" ? "f'(x_{1})" : "f'(x_{2})"), tx(" avant de faire le quotient.")];
    }
    case "zero":
      if (x !== null && pres(x, e.x3, 1e-6)) return [tx("C'est "), lx("x_{3}"), tx(" : il faut continuer jusqu'à ce que deux valeurs successives aient les mêmes quatre décimales.")];
      return [tx("Ta valeur est trop loin du zéro : continue les calculs jusqu'à ce que les quatre premières décimales ne changent plus.")];
  }
}
