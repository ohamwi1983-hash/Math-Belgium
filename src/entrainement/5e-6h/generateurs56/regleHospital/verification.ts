import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Valeur } from "../communLimitesCalcul/outils";
import { approcheeValeur, lireValeurLimite, memeValeur, statutValeur } from "../communLimitesCalcul/outils";
import { FIN, statutFonction, vaut } from "../communApplicationsDerivees";
import type { ExerciceHospital } from "./index";
import type { PhaseHospital } from "./format";

/**
 * Vérification de `56gen106`. Dérivées : toute écriture équivalente (comparaison en six points proches de a, trigonométrie
 * en radians) ; limites exactes (`lireValeurLimite` : fraction, √, π, ±∞, « pas de limite ») ; une valeur décimale proche
 * d'une valeur exacte est « approchée » (sans tentative) ; illisible → `parse_error` (sans tentative).
 */

type E = ExerciceHospital;
type P = PhaseHospital;

function attendues(e: E, p: P): Valeur[] {
  if (p === "limite") return [e.limite];
  if (p === "cotes") return [e.gauche!, e.droite!, e.limite];
  if (p === "limitesNumDen") return [e.limNum!, e.limDen!];
  return [];
}

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "forme":
      return [v[0] === e.forme ? "correct" : "not_equivalent"];
    case "derivees":
      return [statutFonction(v[0] ?? "", e.fp, e.points), statutFonction(v[1] ?? "", e.gp, e.points)];
    case "derivees2":
      return [statutFonction(v[0] ?? "", e.fpp!, e.points), statutFonction(v[1] ?? "", e.gpp!, e.points)];
    default:
      return attendues(e, p).map((a, i) => statutValeur(v[i] ?? "", a));
  }
}

export function approchee(e: E, p: P, v: string[]): string | null {
  const a = attendues(e, p);
  if (!a.some((x, i) => approcheeValeur(v[i] ?? "", x))) return null;
  return "C'est une valeur approchée : on demande la valeur exacte (une fraction, une racine ou π, par exemple 3/2, √2/4 ou 4/π)." + FIN;
}

const lu = (s: string | undefined) => lireValeurLimite(s ?? "");

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  switch (p) {
    case "forme":
      if (e.forme === "aucune") return [tx("Le numérateur tend vers "), lx(e.limNum!.l), tx(" et le dénominateur vers "), lx(e.limDen!.l), tx(" : ce n'est pas une forme indéterminée. Appliquer la règle de L'Hospital ici donnerait un résultat faux.")];
      if (v[0] === "aucune") return [tx("Les deux tendent vers "), tx(e.forme === "zero" ? "0" : "l'infini"), tx(" : c'est bien une forme indéterminée, on ne peut pas conclure directement.")];
      return [tx(e.forme === "zero" ? "Remplace x : le numérateur et le dénominateur valent 0, ils ne tendent pas vers l'infini." : "Le numérateur et le dénominateur tendent vers l'infini, pas vers 0.")];
    case "derivees":
    case "derivees2": {
      const [F, G, Fp, Gp] = p === "derivees" ? [e.f, e.g, e.fp, e.gp] : [e.fp, e.gp, e.fpp!, e.gpp!];
      const quotient = (x: number) => (Fp(x) * G(x) - F(x) * Gp(x)) / G(x) ** 2;
      if (v.some((s) => vaut(s ?? "", quotient, e.points))) return [tx("Avec la règle de L'Hospital, on dérive le numérateur et le dénominateur chacun de son côté : ce n'est pas la dérivée du quotient.")];
      if (vaut(v[0] ?? "", Gp, e.points) && vaut(v[1] ?? "", Fp, e.points)) return [tx("Tu as échangé les deux dérivées : "), lx(p === "derivees" ? "f'" : "f''"), tx(" va au numérateur.")];
      if (vaut(v[0] ?? "", F, e.points) || vaut(v[1] ?? "", G, e.points)) return [tx("Tu as recopié la fonction sans la dériver.")];
      if (e.trig) return [tx("Vérifie la règle de la chaîne : "), lx("(\\sin(kx))'=k\\cos(kx)"), tx(", "), lx("(\\cos(kx))'=-k\\sin(kx)"), tx(", "), lx("(\\sin^{2}x)'=2\\sin x\\cos x"), tx(".")];
      return null;
    }
    case "limite": {
      const x = lu(v[0]);
      if (x === null) return null;
      if (Number.isFinite(e.limite.v) && e.limite.v !== 0 && memeValeur(x, 1 / e.limite.v)) return [tx("Ton quotient est à l'envers : la dérivée du numérateur va au numérateur.")];
      if (Number.isFinite(e.limite.v) && memeValeur(x, -e.limite.v)) return [tx("Vérifie le signe de chaque dérivée.")];
      if (!Number.isFinite(e.limite.v) && memeValeur(x, -e.limite.v)) return [tx("Vérifie le signe : applique la règle des signes au quotient.")];
      return null;
    }
    case "cotes": {
      const g = lu(v[0]);
      const dr = lu(v[1]);
      if (g !== null && dr !== null && memeValeur(g, e.droite!.v) && memeValeur(dr, e.gauche!.v) && e.gauche!.v !== e.droite!.v) return [tx("Tu as échangé la gauche et la droite : à gauche, "), lx("x"), tx(" est un peu plus petit que "), lx(e.ptL), tx(".")];
      if (d[2] !== "correct" && d[0] === "correct" && d[1] === "correct") return Number.isNaN(e.limite.v) ? [tx("Les limites à gauche et à droite sont différentes : la limite en "), lx(e.ptL), tx(" n'existe pas.")] : [tx("Les limites à gauche et à droite sont égales : c'est aussi la limite en "), lx(e.ptL), tx(".")];
      return [tx("Regarde le signe du dénominateur juste à gauche et juste à droite : il décide du signe de l'infini.")];
    }
    case "limitesNumDen":
      return null;
  }
}
