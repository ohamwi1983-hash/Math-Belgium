import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { lireFonctionX } from "../communApplicationsDerivees";
import { FIN, approcheeExact, statutExact, valR } from "../communEquationsTrigo";
import type { ExerciceFT } from "./index";
import { arg1SigneLibre } from "./index";
import type { PhaseFT } from "./format";

/**
 * Vérification de `56gen122`. Choix : une tentative. Valeurs exactes : toute écriture équivalente (fraction, √) à 10⁻⁹ près ;
 * un décimal proche = « valeur approchée », sans tentative. Angles de la formule de Simpson : expressions en x comparées en
 * plusieurs points (« 4x », « (5x + 3x)/2 ») ; signe libre quand la fonction qui porte l'angle est paire (cosinus).
 */

type E = ExerciceFT;
type P = PhaseFT;

const POINTS = [0.37, 1.3, -0.8, 2.1];
/** Statut d'une expression k·x attendue (signe libre ou non). */
function statutArg(brut: string, k: number, signeLibre: boolean): StatutVerification {
  const f = lireFonctionX(brut ?? "");
  if (f === null) return "parse_error";
  const vaut = (c: number) => POINTS.every((x) => Math.abs(f(x) - c * x) <= 1e-9 * Math.max(1, Math.abs(c * x)));
  return vaut(k) || (signeLibre && vaut(-k)) ? "correct" : "not_equivalent";
}
const coefLu = (brut: string): number | null => {
  const f = lireFonctionX(brut ?? "");
  if (f === null) return null;
  const c = f(1) - f(0);
  return POINTS.every((x) => Math.abs(f(x) - f(0) - c * x) < 1e-9) ? c : null;
};

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "valeur":
      return [statutExact(v[0], valR(e.valeur))];
    case "autreA":
      return [statutExact(v[0], valR(e.autreA.valeur))];
    case "autreB":
      return [statutExact(v[0], valR(e.autreB.valeur))];
    case "arguments":
      return [statutArg(v[0], e.arg1, arg1SigneLibre(e)), statutArg(v[1], e.arg2, e.arg2SigneLibre)];
    default:
      return [v[0] === "juste" ? "correct" : "not_equivalent"];
  }
}

export function approchee(e: E, p: P, v: string[]): string | null {
  const cible = p === "valeur" ? valR(e.valeur) : p === "autreA" ? valR(e.autreA.valeur) : p === "autreB" ? valR(e.autreB.valeur) : null;
  if (cible !== null && approcheeExact(v[0], cible)) return `C'est une valeur approchée : on demande la valeur exacte (avec des fractions et des racines, par exemple (√6 − √2)/4).${FIN}`;
  return null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((s) => s === "correct")) return null;
  switch (p) {
    case "decomposition":
      return [tx("Les deux angles doivent être remarquables : on connaît leurs valeurs exactes.")];
    case "formule":
      if (v[0] === "naif") return [tx("Le sinus (ou le cosinus) d'une somme n'est pas la somme des sinus : par exemple "), lx("\\sin 90^{\\circ}\\neq\\sin 45^{\\circ}+\\sin 45^{\\circ}"), tx(".")];
      if (v[0] === "signe") return [tx("Attention au signe : pour le cosinus, il change ("), lx("\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b"), tx(") ; pour le sinus et la tangente au numérateur, il reste le même.")];
      if (e.fn === "tan") return [tx("Attention aux signes : "), lx("\\tan(a\\pm b)=\\dfrac{\\tan a\\pm\\tan b}{1\\mp\\tan a\\tan b}"), tx(" : en haut, le même signe qu'entre a et b ; en bas, le signe contraire.")];
      return [tx("Cette formule est celle d'une autre fonction : relis la fonction demandée.")];
    case "simpson":
      return [tx("Relis la formule : la fonction (sinus ou cosinus) et le signe entre les deux termes décident du produit.")];
    case "valeur": {
      const x = lireNombre56(v[0] ?? "");
      if (x === null) return null;
      const val = valR(e.valeur);
      if (Number.isFinite(e.valeurNaive) && Math.abs(x - e.valeurNaive) < 1e-9) return [tx("Le sinus (ou le cosinus) d'une somme n'est pas la somme des sinus : utilise la formule.")];
      if (Number.isFinite(e.valeurSigneFaux) && Math.abs(x - e.valeurSigneFaux) < 1e-9) return [tx("Vérifie le signe de l'autre nombre de a : il dépend du quadrant.")];
      if (Math.abs(x + val) < 1e-9) return [tx("Attention au signe.")];
      return [tx("Remplace chaque nombre par sa valeur exacte, puis réduis au même dénominateur.")];
    }
    case "autreA":
    case "autreB": {
      const x = lireNombre56(v[0] ?? "");
      if (x === null) return null;
      const a = p === "autreA" ? e.autreA : e.autreB;
      const val = valR(a.valeur);
      if (Math.abs(x + val) < 1e-9) return [tx("Le signe ne va pas : ici, "), lx(a.quadrantL), tx(", donc "), lx(a.nomL), tx(a.signe > 0 ? " est positif." : " est négatif.")];
      if (Math.abs(Math.abs(x) - val * val) < 1e-9) return [tx("Tu as donné le carré : prends la racine carrée.")];
      return [tx("Utilise "), lx("\\sin^{2}x+\\cos^{2}x=1"), tx(" : le carré cherché vaut 1 moins le carré donné.")];
    }
    case "arguments": {
      const c1 = coefLu(v[0] ?? "");
      const c2 = coefLu(v[1] ?? "");
      if (c1 !== null && c2 !== null && Math.abs(c1 - e.arg2) < 1e-9 && Math.abs(c2 - e.arg1) < 1e-9) return [tx("Les deux angles sont échangés.")];
      if (e.sens === "sommeProduit" && c1 !== null && Math.abs(c1 - 2 * e.arg1) < 1e-9) return [tx("Il faut diviser par 2 : "), lx("\\dfrac{p+q}{2}"), tx(".")];
      if (c2 !== null && Math.abs(c2 + e.arg2) < 1e-9) return [tx(e.sens === "sommeProduit" ? "Dans la demi-différence, c'est le premier angle moins le second." : "a + b : additionne les deux angles.")];
      if (c1 !== null && Math.abs(c1 + e.arg1) < 1e-9) return [tx("Attention à l'ordre : a − b, premier angle moins second.")];
      return null;
    }
  }
}
