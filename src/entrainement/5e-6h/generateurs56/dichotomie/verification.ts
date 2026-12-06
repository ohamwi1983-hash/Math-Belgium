import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import type { ExerciceDicho } from "./index";
import type { PhaseDicho } from "./format";
import { bonneOption, precisionL } from "./format";

/**
 * Vérification de `56gen79`. Images aux bornes : exactes (polynôme) ou au centième près (trigo) ; milieu exact ; signe et
 * nouvel intervalle par boutons ; nombre de pas (entier) ; valeur approchée : toute valeur à moins de 10⁻ᵖ du zéro.
 * Illisible → `parse_error`, sans tentative.
 */

type E = ExerciceDicho;
type P = PhaseDicho;

const statutNombre = (brut: string, ok: (x: number) => boolean): StatutVerification => {
  const x = lireNombre56(brut ?? "");
  if (x === null) return "parse_error";
  return ok(x) ? "correct" : "not_equivalent";
};

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "commencer":
    case "zeros":
      return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
    case "depart": {
      const tol = e.exactes ? 1e-9 : 0.006;
      return [e.fa, e.fb].map((att, i) => statutNombre(v[i], (x) => Math.abs(x - att) <= tol));
    }
    case "pas1":
    case "pas2": {
      const s = e.pas[p === "pas1" ? 0 : 1];
      const choix = (c: string | undefined, att: string): StatutVerification => (c === "pos" || c === "neg" || c === "gauche" || c === "droite" ? (c === att ? "correct" : "not_equivalent") : "parse_error");
      return [statutNombre(v[0], (x) => Math.abs(x - s.m) < 1e-9), choix(v[1], s.fm > 0 ? "pos" : "neg"), choix(v[2], s.gauche ? "gauche" : "droite")];
    }
    case "nombrePas":
      return [statutNombre(v[0], (x) => x === e.nombrePas)];
    case "valeur":
      return [statutNombre(v[0], (x) => Math.abs(x - e.zero) <= 10 ** -e.precision)];
  }
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  switch (p) {
    case "commencer":
      if (v[0] === "pasContinue") return [lx("f"), tx(" est continue sur tout l'intervalle : ce n'est pas l'hypothèse qui manque.")];
      return e.impossible ? [tx("Regarde les signes de tes deux images : sont-ils contraires ?")] : [tx("Les deux images ont des signes contraires et "), lx("f"), tx(" est continue : on peut commencer.")];
    case "zeros":
      if (v[0] === "bolzano") return [tx("Un produit "), lx("f(a)\\cdot f(b)>0"), tx(" ne prouve rien : il pourrait y avoir deux zéros entre "), lx("a"), tx(" et "), lx("b"), tx(". Il faut une autre raison.")];
      return [tx("Regarde le signe de chaque terme de "), lx("f(x)"), tx(" : "), lx("f"), tx(" peut-elle s'annuler ?")];
    case "depart": {
      const x = v.map((s) => lireNombre56(s ?? ""));
      if (!e.exactes && x.some((y, i) => y !== null && Math.abs(y - [e.fa, e.fb][i]) < 0.06)) return [tx("Presque : arrondis au centième.")];
      return e.variante === "trigo" ? [tx("Vérifie que ta calculatrice est en mode radian.")] : null;
    }
    case "pas1":
    case "pas2": {
      const s = e.pas[p === "pas1" ? 0 : 1];
      if (d[0] !== "correct") return [tx("Le milieu de "), lx("[g\\,;\\,d]"), tx(" est la moyenne des deux bornes.")];
      if (d[1] !== "correct") return [tx(e.variante === "trigo" ? "Recalcule f(m) en mode radian." : "Recalcule f(m) : attention aux puissances d'un nombre négatif.")];
      void s;
      return [tx("On garde la moitié dont les deux bornes ont des images de signes contraires.")];
    }
    case "nombrePas": {
      const x = lireNombre56(v[0] ?? "");
      if (x !== null && x === e.nombrePas - 1) return [tx("Avec ce nombre de pas, l'amplitude n'est pas encore plus petite que "), lx(precisionL(e.precision)), tx(" : un pas de plus.")];
      return [tx("Calcule "), lx("\\dfrac{b-a}{2^{n}}"), tx(" pour plusieurs valeurs de "), lx("n"), tx(".")];
    }
    case "valeur":
      return [tx("Ta valeur est trop loin du zéro : continue les pas jusqu'à une amplitude plus petite que "), lx(precisionL(e.precision)), tx(".")];
  }
}
