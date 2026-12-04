import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { limVal, lireLim, memeValeur } from "../../communRbarre56";
import type { ExerciceOR } from "../index";
import { bonneOption, estChoix, limiteAttendue, mode } from "../ui/format";
import type { PhaseOR } from "../ui/format";

/**
 * Couche B — vérification de `56gen70`. Choix fermés jugés une fois ; limite lue par `lireLim` (nombre exact,
 * fraction, « +∞ », « inf », « −∞ » ; « 0⁺ » lu 0) et comparée exactement. Une saisie illisible ne coûte
 * aucune tentative. Messages ciblés sur les pièges du cours (∞ − ∞ = 0, 0 · ∞ = 0, ∞ sur ∞ = 1, signe de
 * k sur 0⁺) — jamais sur une réponse juste.
 */

type E = ExerciceOR;
type P = PhaseOR;

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  const v = lireLim(brut);
  if (v === null) return ["parse_error"];
  const att = limiteAttendue(e);
  return [att && memeValeur(v, limVal(att)) ? "correct" : "not_equivalent"];
}

const MESSAGES_FI: Record<string, Frag[]> = {
  infMoinsInf: [tx("Les deux infinis tirent en sens opposés : le résultat dépend des fonctions. "), lx("+\\infty-\\infty"), tx(" est une forme indéterminée, elle ne vaut pas 0.")],
  zeroFoisInf: [tx("Un facteur tend vers 0, l'autre grandit sans limite : aucun ne gagne d'office. "), lx("0\\cdot\\infty"), tx(" est une forme indéterminée.")],
  infSurInf: [tx("Le haut et le bas grandissent tous les deux : tout dépend de qui grandit le plus vite. "), lx("\\dfrac{\\infty}{\\infty}"), tx(" est une forme indéterminée, elle ne vaut pas 1.")],
  zeroSurZero: [tx("Le haut et le bas tendent tous les deux vers 0 : tout dépend de qui y va le plus vite. "), lx("\\dfrac{0}{0}"), tx(" est une forme indéterminée.")],
};

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  if (e.variante !== "technique") {
    if (p === "nature") {
      if (e.resultat.fi) return MESSAGES_FI[e.resultat.forme];
      if (e.variante === "quotient" && e.g.t === "0") return [tx("Un réel non nul (ou un infini) divisé par "), lx("0^+"), tx(" ou "), lx("0^-"), tx(" n'est pas indéterminé : le quotient grandit sans limite, son signe suit la règle des signes.")];
      return [tx("Ce cas est dans le tableau du cours : il donne la réponse sans transformer. Seules les quatre formes du cours sont indéterminées.")];
    }
    if (p === "resultat") {
      if (e.resultat.fi) {
        if (brut === "zero") return [tx("Une forme indéterminée peut donner 0, mais aussi autre chose : "), lx("(x+1)+(-x)"), tx(" tend vers 1 en "), lx("+\\infty"), tx(".")];
        if (brut === "un") return [tx("Une forme indéterminée peut donner 1, mais aussi autre chose : "), lx("\\dfrac{x^2}{x}=x"), tx(" tend vers "), lx("+\\infty"), tx(".")];
        return [tx("Une forme indéterminée a souvent une limite : on la trouve en transformant l'expression (factoriser, mettre en évidence…).")];
      }
      const v = lireLim(brut);
      const att = limiteAttendue(e);
      if (v === null || !att) return null;
      const a = limVal(att);
      if (!Number.isFinite(a) && v === -a) return [tx("Vérifie le signe avec la règle des signes.")];
      if (!Number.isFinite(a) && Number.isFinite(v)) return [tx("Un nombre divisé par un nombre de plus en plus proche de 0 (ou multiplié par un nombre de plus en plus grand) devient de plus en plus grand.")];
      if (a === 0 && !Number.isFinite(v)) return [tx("Un nombre divisé par un nombre de plus en plus grand devient de plus en plus petit : il tend vers 0.")];
      if (Number.isFinite(a) && Number.isFinite(v) && memeValeur(v, -a)) return [tx("Attention au signe d'un des deux réels.")];
      return null;
    }
    return null;
  }
  if (p === "forme") {
    if (brut === "aucune") return [tx("Remplace chaque morceau par sa limite, sans rien simplifier : le résultat est-il vraiment dans le tableau du cours ?")];
    if (e.forme === "aucune") return [tx("Calcule d'abord la limite du numérateur, puis celle du dénominateur, séparément : l'une d'elles ne tend ni vers 0 ni vers l'infini.")];
    if ((brut === "zeroSurZero" || brut === "infSurInf") && e.forme !== "zeroSurZero" && e.forme !== "infSurInf") return [tx("Regarde la forme de l'expression : ce n'est pas un quotient de deux morceaux.")];
    return [tx(e.sens === 0 ? "En un réel, remplace x par cette valeur dans chaque morceau." : "À l'infini, cherche si chaque morceau tend vers 0 ou vers l'infini.")];
  }
  if (p === "technique") {
    if (brut === "direct") return [tx("Remplacer directement redonne la forme indéterminée : il faut d'abord transformer l'expression.")];
    if (e.technique === "direct") return [tx("Il n'y a pas de forme indéterminée ici : remplacer directement suffit.")];
    if (brut === "factoriser" && e.technique === "dominant") return [tx("À l'infini, on met en évidence le terme de plus haut degré. Factoriser par x − a sert en un réel a.")];
    if (brut === "dominant" && e.technique === "factoriser") return [tx("En un réel a, la forme cache un facteur x − a commun : factorise, puis simplifie.")];
    if (brut === "conjugue") return [tx("L'expression conjuguée sert quand une différence de racines carrées crée la forme "), lx("\\infty-\\infty"), tx(".")];
    if (e.technique === "conjugue") return [tx("Avec une différence de racines carrées, mettre en évidence ne suffit pas : multiplie par l'expression conjuguée.")];
    return null;
  }
  if (p === "limite") {
    const v = lireLim(brut);
    if (v === null) return null;
    const a = limVal(e.limite);
    if (!Number.isFinite(a) && v === -a) return [tx("Vérifie le signe : regarde le signe du terme qui domine.")];
    if (e.gabarit === "dominantQuotient" && Number.isFinite(v) && memeValeur(v, e.c[2] / e.c[4])) return [tx("À l'infini, ce sont les termes de plus haut degré qui comptent, pas les termes constants.")];
    if (e.gabarit === "conjugueX" && memeValeur(v, e.c[0])) return [tx("Après avoir divisé par x, le dénominateur tend vers 2, pas vers 1.")];
    return null;
  }
  return null;
}
