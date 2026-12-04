import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56, nettoyer56 } from "../../../commun56/lecture56";
import { lireLim, memeValeur } from "../../communRbarre56";
import type { ExerciceST } from "../index";
import { limites } from "../index";
import { bonneOption, estChoix, mode, valeurAttendue } from "../ui/format";
import type { PhaseST } from "../ui/format";

/**
 * Couche B — vérification de `56gen67`. Image exacte (reel) ou arrondie à 10⁻⁴ (infini : tout arrondi
 * au moins aussi précis est accepté ; un arrondi plus court, proche, est refusé SANS tentative). Limites
 * lues par `lireLim` (« +∞ », « −∞ », fractions). Choix fermés jugés une fois. Illisible : aucune
 * tentative.
 */

type E = ExerciceST;
type P = PhaseST;
const TOL4 = 0.0000501;

function decimales(texte: string): number {
  const m = /[.,](\d+)/.exec(nettoyer56(texte));
  return m ? m[1].length : 0;
}

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  if (p === "image") {
    const v = lireNombre56(brut);
    if (v === null) return ["parse_error"];
    const c = valeurAttendue(e, p);
    if (e.variante === "reel") return [Math.abs(v - c) <= 1e-9 * Math.max(1, Math.abs(c)) ? "correct" : "not_equivalent"];
    return [Math.abs(v - c) <= TOL4 ? "correct" : "not_equivalent"];
  }
  const v = lireLim(brut);
  if (v === null) return ["parse_error"];
  return [memeValeur(v, valeurAttendue(e, p)) ? "correct" : "not_equivalent"];
}

/** Arrondi trop court (infini) ou valeur approchée d'une image exacte (reel) : message, sans tentative. */
export function approchee(e: E, p: P, valeurs: string[]): string | null {
  if (p !== "image") return null;
  const brut = valeurs[0] ?? "";
  const v = lireNombre56(brut);
  if (v === null || diagnostiquer(e, p, valeurs)[0] === "correct") return null;
  const c = valeurAttendue(e, p);
  if (e.variante === "infini") return Math.abs(v - c) < 0.006 && decimales(brut) < 4 ? "Arrondi trop court : donne quatre chiffres après la virgule. Cette saisie ne compte pas comme une tentative." : null;
  return Math.abs(v - c) <= 0.01 * Math.max(1, Math.abs(c)) && /[.,]\d/.test(brut) ? "C'est une valeur arrondie : la calculatrice donne la valeur exacte, écris-la en entier. Cette saisie ne compte pas comme une tentative." : null;
}

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  const [l1, l2] = limites(e);
  if (p === "existe") {
    if (e.variante === "deuxSuites") return brut === "troisieme" ? [tx("Deux résultats différents suffisent déjà : une troisième suite ne changerait rien.")] : [tx("Une seule suite ne suffit pas : si la limite existait, toutes les suites qui tendent vers 0 donneraient la même.")];
    if (brut === "nsp") return [tx("Le tableau donne une bonne idée, et la forme de f le confirme : compare les deux limites trouvées.")];
    if (brut === "non") return [tx("Les deux côtés donnent la même limite : elle existe, même si elle est infinie.")];
    return [tx("Les limites à gauche et à droite sont différentes : la limite en a n'existe pas.")];
  }
  if (p === "asymptote") {
    if (brut === "deux") return [tx("Les limites en "), lx("+\\infty"), tx(" et en "), lx("-\\infty"), tx(" ne sont pas deux nombres différents.")];
    if (brut === "une") return Number.isFinite(l1) ? [tx("Regarde les deux côtés séparément : les limites ne sont pas les mêmes.")] : [tx("f tend vers l'infini : il n'y a pas de droite horizontale dont la courbe se rapproche.")];
    return [tx("Une limite finie en l'infini donne une asymptote horizontale.")];
  }
  if (p === "image") {
    const v = lireNombre56(brut);
    const c = valeurAttendue(e, p);
    if (v !== null && memeValeur(v, -c)) return [tx("Attention au signe : vérifie la parenthèse autour du nombre négatif.")];
    return [tx("Vérifie ce que tu as tapé : tout le numérateur, puis tout le dénominateur, chacun entre parenthèses.")];
  }
  const v = lireLim(brut);
  if (v === null) return null;
  const att = valeurAttendue(e, p);
  if (!Number.isFinite(att) && v === -att) return [tx("Regarde le signe des images dans le tableau.")];
  if (!Number.isFinite(att) && Number.isFinite(v)) return [tx("Les images deviennent de plus en plus grandes en valeur absolue : elles ne se rapprochent d'aucun nombre.")];
  if (Number.isFinite(att) && !Number.isFinite(v)) return [tx("Les images se rapprochent d'un nombre : elles ne grandissent pas sans fin.")];
  const autre = p === "gauche" || p === "plusInfini" || p === "suite1" ? l2 : l1;
  if (memeValeur(v, autre)) return [tx(p === "gauche" || p === "droite" ? "Ce nombre est la limite de l'autre côté : lis les lignes du bon côté de a." : "C'est la limite de l'autre colonne (ou de l'autre côté).")];
  if (e.variante === "deuxSuites" && memeValeur(v, e.p)) return [tx("Le cosinus ne disparaît pas : calcule "), lx("\\cos\\left(\\dfrac{\\pi}{x}\\right)"), tx(" pour ces valeurs de x.")];
  return null;
}
