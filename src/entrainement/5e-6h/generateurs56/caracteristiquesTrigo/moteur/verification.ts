import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { egaux, intervalle, lireEnsemble } from "../../../../5e-4h/moteur5e/ensemblesReels";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { contientPi, lireNombre, npVal } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceCT } from "../index";
import { periode } from "../index";
import { bonneOption, estChoix, estTan, imageBornes, mode } from "../ui/format";
import type { PhaseCT } from "../ui/format";

/**
 * Couche B — vérification de `56gen46`. Période lue avec π, fractions (« 2π/3 », « 4 »), comparée à
 * 10⁻⁹ ; valeur décimale approchée : message sans tentative. Amplitude : nombre. Ensemble image : intervalle
 * lu par `ensemblesReels.lireEnsemble`, comparé numériquement ; intervalle à l'envers : à reprendre.
 */

type E = ExerciceCT;
type P = PhaseCT;
const EPS = 1e-9;

const absA = (e: E): number => (e.variante === "reference" ? 1 : Math.abs(e.A.n / e.A.d));
const omegaVal = (e: E): number => (e.variante === "reference" ? 1 : npVal(e.omega));

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  if (p === "periode" || p === "amplitude") {
    const v = lireNombre(brut);
    if (v === null) return ["parse_error"];
    const c = p === "periode" ? npVal(periode(e)) : absA(e);
    return [Math.abs(v - c) < EPS ? "correct" : "not_equivalent"];
  }
  const l = lireEnsemble(brut);
  if (!l) return ["parse_error"];
  const bornes = imageBornes(e)!;
  if (l.defauts.length > 0) return ["not_equivalent"];
  return [egaux([intervalle(bornes[0], true, bornes[1], true)], l.ensemble) ? "correct" : "not_equivalent"];
}

export function aReprendre(_e: E, p: P, valeurs: string[]): Frag[] | null {
  if (p !== "image") return null;
  const l = lireEnsemble(valeurs[0] ?? "");
  if (!l || l.defauts.length === 0) return null;
  return [tx("Dans un intervalle, la borne de gauche est la plus petite. Cette saisie ne compte pas comme une tentative.")];
}

export function approchee(e: E, p: P, valeurs: string[]): string | null {
  if (p !== "periode") return null;
  const brut = valeurs[0] ?? "";
  const v = lireNombre(brut);
  const T = periode(e);
  if (v === null || !T.pi || contientPi(brut)) return null;
  if (Math.abs(v - npVal(T)) < 0.01 && Math.abs(v - npVal(T)) > EPS) return "C'est une valeur approchée : donne la période exacte, avec π. Cette saisie ne compte pas comme une tentative.";
  return null;
}

const proche = (a: number, b: number) => Math.abs(a - b) < 1e-7;

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    switch (p) {
      case "domaine":
        return estTan(e) ? [tx("tan n'existe pas là où le cosinus s'annule : ce sont ces valeurs qu'on retire de "), lx("\\mathbb{R}"), tx(".")] : [tx("Le sinus et le cosinus existent pour tout réel : seule tan a des valeurs interdites.")];
      case "image":
        return [tx(estTan(e) ? "Le point T de la tangente au cercle n'est pas limité : tan prend toutes les valeurs." : "Les coordonnées d'un point du cercle de rayon 1 vont de −1 à 1, bornes comprises (en A, le cosinus vaut 1).")];
      case "racines":
        return [tx(e.variante === "reference" ? "Les racines se répètent tous les demi-tours : on ajoute kπ." : "Les racines de la fonction de référence sont divisées par ω, comme la période.")];
      case "amplitude":
        return [tx(estTan(e) ? "tan n'a ni maximum ni minimum : on ne peut pas parler d'amplitude." : "Le maximum de sin x est 1 et son minimum −1 : la moitié de l'écart vaut 1.")];
      default:
        return [tx("Les asymptotes verticales sont aux valeurs exclues du domaine de tan.")];
    }
  }
  if (p === "periode") {
    const v = lireNombre(brut);
    if (v === null) return null;
    const base = estTan(e) ? Math.PI : 2 * Math.PI;
    const autre = estTan(e) ? 2 * Math.PI : Math.PI;
    if (e.variante !== "reference" && proche(v, base * omegaVal(e))) return [tx("On divise par ω, on ne multiplie pas : "), lx(estTan(e) ? "T=\\dfrac{\\pi}{|\\omega|}" : "T=\\dfrac{2\\pi}{|\\omega|}"), tx(".")];
    if (proche(v, autre / omegaVal(e))) return [tx(estTan(e) ? "La période de tan est π, pas 2π : deux points opposés du cercle ont la même tangente." : "La période de sin et de cos est 2π (un tour complet), pas π.")];
    return null;
  }
  if (p === "amplitude") {
    const v = lireNombre(brut);
    if (v === null || e.variante !== "sinusoide") return null;
    if (proche(v, e.A.n / e.A.d)) return [tx("L'amplitude est toujours positive : c'est "), lx("|A|"), tx(".")];
    if (proche(v, 2 * absA(e))) return [tx("L'amplitude est la moitié de l'écart entre le maximum et le minimum.")];
    if (proche(v, absA(e) + e.b) || proche(v, absA(e) - e.b)) return [tx("Le décalage vertical b déplace la courbe, mais ne change pas son amplitude.")];
    return null;
  }
  const l = lireEnsemble(brut);
  if (!l || e.variante !== "sinusoide") return null;
  const a = absA(e);
  const meme = (g: number, d: number) => egaux([intervalle(g, true, d, true)], l.ensemble);
  if (meme(-a, a)) return [tx("N'oublie pas le décalage vertical : on ajoute "), lx(`b=${e.b}`), tx(" aux deux bornes.")];
  if (meme(e.b - 1, e.b + 1) || meme(-1, 1)) return [tx("Multiplie d'abord les bornes −1 et 1 par "), lx("|A|"), tx(".")];
  if (l.ensemble.length === 1 && (!l.ensemble[0].gF || !l.ensemble[0].dF)) return [tx("Le maximum et le minimum sont atteints : les crochets sont fermés.")];
  return null;
}
