import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lireLim, memeValeur } from "../../communRbarre56";
import type { ExerciceSW } from "../index";
import { limitesBornes, mxL } from "../index";
import { bonneOption, estChoix, mode, nomTrig, pointL } from "../ui/format";
import type { PhaseSW } from "../ui/format";

/**
 * Couche B — vérification de `56gen69`. Choix fermés jugés une fois ; limites des deux bornes lues par
 * `lireLim` (nombre exact, « +∞ », « −∞ ») et jugées case par case. Une saisie illisible ne coûte aucune
 * tentative. Messages ciblés sur l'erreur de calcul trahie par l'encadrement choisi — jamais sur une
 * réponse juste.
 */

type E = ExerciceSW;
type P = PhaseSW;

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  if (estChoix(e, p)) {
    const brut = valeurs[0] ?? "";
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  const att = limitesBornes(e);
  return [0, 1].map((i) => {
    const v = lireLim(valeurs[i] ?? "");
    if (v === null) return "parse_error";
    return memeValeur(v, att[i]) ? "correct" : "not_equivalent";
  });
}

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  const st = diagnostiquer(e, p, valeurs);
  if (!st.includes("not_equivalent") || st.includes("parse_error")) return null;
  const brut = valeurs[0] ?? "";
  const trig = nomTrig(e);
  if (p === "encadrement") {
    switch (brut) {
      case "sansCarre":
        return [tx("Garde exactement le facteur de f : ici, c'est un carré.")];
      case "sansAbs":
        return [tx("Quand x < a, le nombre x − a est négatif : multiplier par lui inverserait l'ordre. On multiplie par la valeur absolue "), lx(`|x-a|`), tx(".")];
      case "sansFacteur":
        return [tx(`Tu as oublié le facteur qui multiplie ${trig} dans f.`)];
      case "facteurInvente":
      case "facteurAbs":
        return [tx(`Dans f, ${trig} n'est multiplié que par un nombre : il n'y a pas d'autre facteur.`)];
      case "foisX":
        return e.variante === "comparaison" ? [tx("Seul le terme en "), lx(e.trig === "sin" ? "\\sin" : "\\cos"), tx(" est encadré : le terme "), lx(mxL(e.m)), tx(" s'ajoute ensuite, tel quel.")] : [tx(`Dans f, ${trig} est divisé par x, pas multiplié.`)];
      case "sansAbsInv":
        return [tx("Quand x < 0, diviser par x inverse l'ordre : on divise par "), lx("|x|"), tx(".")];
      case "sansB":
        return [tx("N'oublie pas d'ajouter le nombre "), lx(`${e.b}`), tx(" aux deux bornes.")];
      case "sansMx":
        return [tx("N'oublie pas d'ajouter "), lx(mxL(e.m)), tx(" aux deux bornes.")];
      case "sansK":
        return [tx("Multiplie aussi par le coefficient, sans son signe : "), lx(`${Math.abs(e.k)}`), tx(".")];
      case "moitie":
        return [tx(`${trig === "le sinus" ? "Le sinus" : "Le cosinus"} peut être négatif : f(x) peut descendre sous ${e.variante === "comparaison" ? "la droite" : "b"}. Il faut une borne de chaque côté.`)];
      default:
        return null;
    }
  }
  if (p === "limites") {
    const [lg, lh] = limitesBornes(e);
    const v = [lireLim(valeurs[0] ?? ""), lireLim(valeurs[1] ?? "")];
    if (e.variante === "comparaison" && v.some((x) => x === -lg)) return [tx("Regarde le signe de "), lx(mxL(e.m)), tx(" quand x tend vers "), lx(pointL(e)), tx(".")];
    if (e.b !== 0 && v.some((x) => x === 0)) return [tx("N'oublie pas le terme constant de chaque borne.")];
    if (e.variante !== "comparaison" && !e.concluant && v.every((x) => x !== null && memeValeur(x, e.b))) return [tx("Ici, les bornes sont des constantes : leur limite est leur valeur, pas b.")];
    if (v.some((x) => x !== null && !Number.isFinite(x)) && Number.isFinite(lg) && Number.isFinite(lh)) return [tx("Le facteur tend vers 0 : la borne tend vers un nombre, pas vers l'infini.")];
    return null;
  }
  if (e.variante === "comparaison") {
    if (brut === "rien") return [tx("Même si f oscille, elle reste au-dessus (ou en dessous) d'une droite qui part à l'infini : elle la suit.")];
    if (brut === "zero") return [tx("Les bornes tendent vers l'infini, pas vers 0.")];
    return [tx("Regarde quelle borne sert : celle qui « pousse » f vers l'infini, au-dessous de f pour +∞, au-dessus pour −∞.")];
  }
  if (brut === "nexiste") return e.concluant ? [tx(`${trig === "le sinus" ? "Le sinus" : "Le cosinus"} oscille, mais il est multiplié par un facteur qui tend vers 0 : le sandwich écrase les oscillations.`)] : [tx("Le théorème du sandwich ne sert jamais à prouver qu'une limite n'existe pas. Avec ces bornes, on ne peut rien conclure.")];
  if (brut === "moyenne") return [tx("La moyenne des limites n'a aucun rôle : le théorème demande deux limites égales.")];
  if (brut === "commune") return [tx("Le théorème demande que g et h aient la même limite : ce n'est pas le cas ici.")];
  if (brut === "rien") return [tx("Les deux bornes ont la même limite : le théorème du sandwich s'applique.")];
  return null;
}
