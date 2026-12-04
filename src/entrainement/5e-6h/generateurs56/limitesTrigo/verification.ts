import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceTrigoLim } from "./index";
import type { PhaseTrigoLim } from "./format";
import { bonneOption, PHASES_CHOIX } from "./format";
import type { Valeur } from "../communLimitesCalcul/outils";
import { approcheeValeur, lireValeurLimite, memeValeur, statutValeur, valEnt, valFr } from "../communLimitesCalcul/outils";

/**
 * Vérification de `56gen73`. Limites exactes (`lireValeurLimite` : fraction, π, ±∞, « pas de limite ») ; valeur
 * décimale proche d'une valeur exacte : « approchée », sans tentative ; illisible : `parse_error`, sans tentative.
 */

type E = ExerciceTrigoLim;

function attendu(e: E, phase: PhaseTrigoLim): Valeur[] {
  switch (phase) {
    case "limiteRef":
      return [valEnt(1)];
    case "facteur":
      return [valEnt(2)];
    case "numerateur":
      return e.variante === "cotes" ? [e.limNum] : [];
    case "limites":
      return e.variante === "cotes" ? [e.limGauche, e.limDroite] : [];
    case "conclure":
      if (e.variante === "quotient" || e.variante === "unMoinsCos") return [valFr(e.limite)];
      if (e.variante === "infini") return [e.limite];
      return [];
    default:
      return [];
  }
}

export function diagnostiquer(e: E, phase: PhaseTrigoLim, v: string[]): StatutVerification[] {
  if (PHASES_CHOIX.includes(phase)) return [v[0] === bonneOption(e, phase) ? "correct" : "not_equivalent"];
  return attendu(e, phase).map((a, i) => statutValeur(v[i] ?? "", a));
}

export function approchee(e: E, phase: PhaseTrigoLim, v: string[]): string | null {
  const a = attendu(e, phase);
  if (!a.some((x, i) => approcheeValeur(v[i] ?? "", x))) return null;
  return "Donne la valeur exacte (une fraction, ou avec π), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
}

const lu = (s: string | undefined) => lireValeurLimite(s ?? "");

export function piege(e: E, phase: PhaseTrigoLim, v: string[]): Frag[] | null {
  if (diagnostiquer(e, phase, v).every((s) => s === "correct")) return null;
  switch (phase) {
    case "reecrire":
      if (v[0] === "inverse") return [tx("Ta constante est à l'envers : pour faire apparaître "), lx("ax"), tx(" au dénominateur, on multiplie par "), lx("a"), tx(", donc la constante a "), lx("a"), tx(" au numérateur.")];
      if (v[0] === "faux") return [tx("Le sinus d'un produit n'est pas le produit : "), lx("\\sin(ax)\\neq a\\sin x"), tx(", et on ne « simplifie » pas les "), lx("x"), tx(" dans un sinus.")];
      return null;
    case "conjugue":
      if (v[0] === "cos2") return [tx("Le produit vaut "), lx("1-\\cos^{2}"), tx(" : avec "), lx("\\cos^{2}+\\sin^{2}=1"), tx(", c'est un carré de sinus.")];
      if (v[0] === "carre") return [tx("Ce n'est pas "), lx("(1-c)^{2}"), tx(" : c'est le produit "), lx("(1-c)(1+c)=1-c^{2}"), tx(".")];
      if (v[0] === "un") return [tx("Développe : "), lx("(1-c)(1+c)=1-c^{2}"), tx(", pas 1.")];
      return null;
    case "signes":
      if (v[0] === "pp" || v[0] === "mm") return [tx("La fonction au dénominateur s'annule en changeant de signe : ses signes à gauche et à droite sont opposés.")];
      return [tx("C'est l'inverse : regarde si la fonction au dénominateur est croissante ou décroissante près de ce point.")];
    case "methode":
      if (v[0] === "remarquable") return [tx("La limite "), lx("\\dfrac{\\sin u}{u}\\to 1"), tx(" vaut quand "), lx("u"), tx(" tend vers 0, pas vers l'infini.")];
      return null;
    case "limiteRef": {
      const x = lu(v[0]);
      if (x === null) return null;
      if (memeValeur(x, 0)) return [tx("« "), lx("\\dfrac{\\sin 0}{0}"), tx(" » n'a pas de sens : c'est une forme 0 ⁄ 0. La limite remarquable vaut 1.")];
      return null;
    }
    case "facteur":
      if (memeValeur(lu(v[0]) ?? NaN, 1)) return [lx("\\cos 0=1"), tx(", donc "), lx("1+\\cos 0=2"), tx(".")];
      return null;
    case "numerateur": {
      if (e.variante !== "cotes") return null;
      const x = lu(v[0]);
      if (x === null) return null;
      if (e.forme === "tanPlusUn" && memeValeur(x, e.limNum.v / Math.PI)) return [tx("N'oublie pas "), lx("\\pi"), tx(" dans la valeur de "), lx("x"), tx(".")];
      if (memeValeur(x, -e.limNum.v)) return [tx("Attention au signe.")];
      return null;
    }
    case "limites": {
      if (e.variante !== "cotes") return null;
      const g = lu(v[0]);
      const d = lu(v[1]);
      if ((g !== null && Number.isFinite(g)) || (d !== null && Number.isFinite(d))) return [tx("Le numérateur ne tend pas vers 0 et le dénominateur tend vers 0 : la limite est infinie.")];
      if (g === e.limDroite.v && d === e.limGauche.v) return [tx("Tu as échangé la gauche et la droite. Reprends les signes de l'écran précédent.")];
      if (g === -e.limGauche.v && d === -e.limDroite.v) return [tx("Le signe du numérateur compte aussi : il vaut "), lx(e.limNum.l), tx(".")];
      return null;
    }
    case "conclure": {
      const x = lu(v[0]);
      if (x === null) return null;
      if (e.variante === "quotient") {
        const c = e.limite.n / e.limite.d;
        if (Math.abs(x - (c * Math.PI) / 180) < 1e-6 || Math.abs(x - (c * 180) / Math.PI) < 1e-3) return [tx("On travaille en radians : la limite remarquable n'est vraie qu'avec des angles en radians.")];
        if (memeValeur(x, 1)) return [tx("Il reste la constante devant "), lx("\\dfrac{\\sin u}{u}"), tx(" : elle ne disparaît pas.")];
        if (e.limite.n !== 0 && memeValeur(x, e.limite.d / e.limite.n)) return [tx("Ta fraction est à l'envers.")];
        return null;
      }
      if (e.variante === "unMoinsCos") {
        if (e.forme === "surX2" && memeValeur(x, (2 * e.limite.n) / e.limite.d)) return [tx("N'oublie pas le facteur "), lx("\\dfrac{1}{1+\\cos(ax)}"), tx(", qui tend vers "), lx("\\dfrac{1}{2}"), tx(".")];
        if (e.forme !== "surX2" && !Number.isFinite(x)) return [tx("Il reste un facteur qui tend vers 0 : la limite est finie.")];
        return null;
      }
      if (e.variante === "infini") {
        if (e.forme === "sinSurX" && memeValeur(x, (e.k * e.a) / e.b)) return [tx("C'est la limite en 0. En l'infini, le numérateur reste borné et le dénominateur grandit : regarde l'encadrement.")];
        if (Number.isNaN(x)) return [tx("Le sinus ou le cosinus oscille, mais l'outil choisi permet de conclure : la limite existe.")];
        if (e.forme === "xPlusSin" && x === -e.limite.v) return [tx("Regarde le signe : "), lx("x"), tx(" tend vers "), lx(e.sens > 0 ? "+\\infty" : "-\\infty"), tx(".")];
        if (e.forme === "cosInverse" && memeValeur(x, 0)) return [lx("\\dfrac{a}{x}\\to 0"), tx(", puis "), lx("\\cos 0=1"), tx(".")];
        return null;
      }
      return null;
    }
  }
}
