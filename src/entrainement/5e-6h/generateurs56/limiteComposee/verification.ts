import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceComposee, ExerciceTheoreme } from "./index";
import type { PhaseComposee } from "./format";
import { bonneOption } from "./format";
import type { Valeur } from "../communLimitesCalcul/outils";
import { approcheeValeur, lireValeurLimite, memeValeur, statutValeur, valAngle, valEnt } from "../communLimitesCalcul/outils";

/**
 * Vérification de `56gen71`. Limites exactes (fraction, racine, π, ±∞, « pas de limite ») lues par
 * `lireValeurLimite` ; valeur décimale proche d'une valeur exacte : « approchée », sans tentative ; saisie illisible :
 * `parse_error`, sans tentative. Choix fermés jugés par `bonneOption`.
 */

type E = ExerciceComposee;

function attendu(e: E, phase: PhaseComposee): Valeur[] {
  switch (phase) {
    case "limiteU":
      if (e.variante === "racine") return [e.limU];
      if (e.variante === "trigo") return [{ v: valAngle(e.theta), l: "" }];
      return [];
    case "limitesU":
      return e.variante === "unCote" ? [e.limUGauche, e.limUDroite] : [];
    case "limiteF":
      return [valEnt((e as ExerciceTheoreme).beta)];
    case "limiteH":
      return [e.limH];
    default:
      return [];
  }
}

export function diagnostiquer(e: E, phase: PhaseComposee, v: string[]): StatutVerification[] {
  if (phase === "decomposer" || phase === "cote" || phase === "hypothese") return [v[0] === bonneOption(e, phase) ? "correct" : "not_equivalent"];
  return attendu(e, phase).map((a, i) => statutValeur(v[i] ?? "", a));
}

export function approchee(e: E, phase: PhaseComposee, v: string[]): string | null {
  const a = attendu(e, phase);
  if (!a.some((x, i) => approcheeValeur(v[i] ?? "", x))) return null;
  return "Donne la valeur exacte (par exemple √2/2, 3/4 ou π/3), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
}

const lu = (s: string) => lireValeurLimite(s ?? "");
const egal = (x: number | null, y: number) => x !== null && memeValeur(x, y);

export function piege(e: E, phase: PhaseComposee, v: string[]): Frag[] | null {
  switch (phase) {
    case "decomposer":
      if (v[0] === "inverse") return [tx("C'est l'ordre inverse : "), lx("g\\circ f"), tx(" se lit « g après f ». Avec ce choix, on calculerait d'abord "), lx(e.variante === "trigo" ? `\\${e.fn} x` : "\\sqrt{x}"), tx(".")];
      if (v[0] === "morceau") {
        if (e.variante === "trigo" && e.forme !== "angle") return [tx("Avec ce choix, l'expression intérieure est appliquée deux fois : "), lx("g\\big(f(x)\\big)"), tx(" n'est pas "), lx("h(x)"), tx(".")];
        return [tx(e.variante === "trigo" ? "Ici, g dépend encore de x : g doit être une fonction de u seulement." : "La racine porte sur toute la fraction, pas seulement sur le numérateur.")];
      }
      return null;
    case "limiteU": {
      const x = lu(v[0]);
      if (x === null || diagnostiquer(e, phase, v)[0] === "correct") return null;
      if (e.variante === "racine" && egal(x, e.limH.v) && !egal(x, e.limU.v)) return [tx("Ici, on demande la limite de "), lx("u"), tx(", pas encore celle de "), lx("h"), tx(" : n'applique pas la racine.")];
      if (e.variante === "racine" && Number.isFinite(e.limU.v) && !Number.isFinite(x)) return [tx("Numérateur et dénominateur ont le même degré : la limite est le quotient des coefficients de plus haut degré (cours, point 9).")];
      if (e.variante === "trigo" && e.forme === "angle" && egal(x, e.n / e.d)) return [tx("N'oublie pas "), lx("\\pi"), tx(" : il fait partie du coefficient de "), lx("x"), tx(" au numérateur.")];
      if (e.variante === "trigo" && egal(x, e.limH.v) && !egal(x, valAngle(e.theta))) return [tx("Ici, on demande la limite de "), lx("u"), tx(" seulement : n'applique pas encore "), lx(`\\${e.fn}`), tx(".")];
      return null;
    }
    case "limiteH": {
      const x = lu(v[0]);
      if (x === null || diagnostiquer(e, phase, v)[0] === "correct") return null;
      if (e.variante === "racine" && e.limUFr && egal(x, e.limU.v)) return [tx("Il reste à appliquer "), lx("g(u)=\\sqrt{u}"), tx(" à la limite de "), lx("u"), tx(".")];
      if (e.variante === "trigo") {
        const th = valAngle(e.theta);
        const enDegres = e.fn === "sin" ? Math.sin((th * Math.PI) / 180) : Math.cos((th * Math.PI) / 180);
        if (Math.abs(x - enDegres) < 5e-4 && Math.abs(e.limH.v - enDegres) > 1e-3) return [tx("Ta calculatrice est en degrés : passe-la en mode Radian (et donne la valeur exacte).")];
        if (egal(x, th)) return [tx("Il reste à appliquer "), lx(`\\${e.fn}`), tx(" à la limite de "), lx("u"), tx(".")];
        if (egal(x, e.fn === "sin" ? Math.cos(th) : Math.sin(th))) return [tx(e.fn === "sin" ? "Tu as pris le cosinus au lieu du sinus." : "Tu as pris le sinus au lieu du cosinus.")];
        return null;
      }
      if (e.variante === "unCote") {
        if (e.exterieur === "inverse" && x === Infinity) return [tx("Quand "), lx("u"), tx(" devient très grand, "), lx("\\sqrt{u}"), tx(" aussi : un nombre fixe divisé par un très grand nombre tend vers 0.")];
        if (x === -Infinity) return [tx("Une racine carrée n'est jamais négative : "), lx("h(x)"), tx(" ne peut pas tendre vers "), lx("-\\infty"), tx(".")];
        return null;
      }
      if (e.variante === "theoreme") {
        if (e.familleG === "deplace" && e.atteintBeta && egal(x, e.c)) return [tx("Attention : "), lx(`f(x)=${e.beta}`), tx(" pour des "), lx("x"), tx(" aussi proches de "), lx(e.sens === 0 ? `${e.alpha}` : "+\\infty"), tx(" que l'on veut. En ces points, "), lx(`g\\big(f(x)\\big)=${e.dg}`), tx(".")];
        if (e.familleG === "deplace" && !e.atteintBeta && Number.isNaN(x)) return [tx("Ici, "), lx(`f(x)\\neq ${e.beta}`), tx(" pour tous les "), lx("x"), tx(" proches : "), lx("g\\big(f(x)\\big)"), tx(" vaut toujours "), lx(`${e.c}`), tx(".")];
        if (e.familleG === "saut" && e.familleF === "inverse" && Number.isNaN(x)) return [tx("Ici, "), lx("f(x)"), tx(" garde toujours le même signe : "), lx("g\\big(f(x)\\big)"), tx(" vaut toujours la même valeur.")];
        if (e.familleG === "saut" && Number.isNaN(e.limH.v) && (egal(x, e.c) || egal(x, e.dg))) return [lx("f(x)"), tx(" prend des valeurs des deux côtés de "), lx(`${e.beta}`), tx(" : "), lx("g\\big(f(x)\\big)"), tx(" saute entre "), lx(`${e.c}`), tx(" et "), lx(`${e.dg}`), tx(".")];
        if (e.applicable && egal(x, e.familleG === "affine" ? e.nAff : NaN)) return [tx("Remplace "), lx("y"), tx(" par la limite de "), lx("f"), tx(" dans "), lx("g(y)"), tx(".")];
        return null;
      }
      return null;
    }
    case "limitesU": {
      if (e.variante !== "unCote") return null;
      const g = lu(v[0]);
      const d = lu(v[1]);
      if (g === e.limUDroite.v && d === e.limUGauche.v) return [tx("Tu as échangé les deux côtés : juste à droite de "), lx(`${e.p}`), tx(", "), lx(`x-${e.p >= 0 ? e.p : `(${e.p})`}>0`), tx(".")];
      if ((g !== null && Number.isFinite(g) && !Number.isNaN(g)) || (d !== null && Number.isFinite(d) && !Number.isNaN(d))) return [tx("Le numérateur tend vers un nombre non nul et le dénominateur vers 0 : la limite est infinie.")];
      if (g !== null && g === d) return [tx("Le dénominateur ne garde pas le même signe des deux côtés de "), lx(`${e.p}`), tx(" : regarde le facteur "), lx(`x-${e.p >= 0 ? e.p : `(${e.p})`}`), tx(".")];
      return null;
    }
    case "cote":
      if (v[0] === "deux") return [tx("D'un côté, "), lx("u"), tx(" tend vers "), lx("-\\infty"), tx(" : il est négatif, et la racine n'y existe pas.")];
      if (e.variante === "unCote" && v[0] !== bonneOption(e, phase)) return [tx("La racine existe là où "), lx("u"), tx(" est positif, c'est-à-dire là où il tend vers "), lx("+\\infty"), tx(".")];
      return null;
    case "limiteF": {
      const x = lu(v[0]);
      if (x === null || diagnostiquer(e, phase, v)[0] === "correct") return null;
      const t = e as ExerciceTheoreme;
      if (Number.isNaN(x) && (t.familleF === "xSinus" || t.familleF === "sinusSurX")) return [tx("Le sinus oscille, mais il est multiplié (ou divisé) par un facteur qui l'écrase : pense au sandwich (cours, point 6).")];
      if (t.familleF === "trou" && Number.isNaN(x)) return [tx("C'est une forme 0 ⁄ 0 : simplifie par "), lx(`x${t.a > 0 ? `-${t.a}` : `+${-t.a}`}`), tx(" avant de remplacer.")];
      return null;
    }
    case "hypothese": {
      const t = e as ExerciceTheoreme;
      if (v[0] === "nonF") return [tx("Tu viens de calculer la limite de "), lx("f"), tx(" : elle existe et vaut "), lx(`${t.beta}`), tx(".")];
      if (v[0] === "oui" && !t.applicable)
        return t.familleG === "deplace"
          ? [tx("Avec la définition du cours, "), lx(`y=${t.beta}`), tx(" compte aussi : "), lx(`g(${t.beta})=${t.dg}`), tx(", mais "), lx(`g(y)=${t.c}`), tx(" tout près. Pas de limite.")]
          : [tx("À gauche de "), lx(`${t.beta}`), tx(", "), lx(`g(y)=${t.c}`), tx(" ; à droite, "), lx(`g(y)=${t.dg}`), tx(". Pas de limite en "), lx(`${t.beta}`), tx(".")];
      if (v[0] === "nonG" && t.applicable) return [tx("Ici, "), lx("g(y)"), tx(" tend bien vers un nombre quand "), lx("y"), tx(" tend vers "), lx(`${t.beta}`), tx(" : calcule-le.")];
      return null;
    }
  }
}
