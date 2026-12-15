// Copie 6e (4h) de `6e-6h/moteur6e/verificationEquationsCombinatoires.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Exercice101, Phase101 } from "../core/equationsCombinatoires";
import { coefficients, haut, polynome } from "../core/equationsCombinatoires";
import { contientSymboleCombinatoire, lireCompte, lirePolynomeN, memePolynome, vautEntier } from "../../../../6e-6h/moteur6e/lectureCombinatoireLotH";

/**
 * Vérification de `64gen72` (copie ajustée de `6gen101`). Saisie lue avant tout verdict (illisible → `parse_error`, aucune
 * tentative). Polynôme : comme 6gen101 — toute écriture équivalente (factorisée ou développée), comparée en sept points ;
 * une expression qui contient encore une factorielle ou un Cₙᵏ ⁄ Aₙᵏ est « à reprendre » (message, aucune tentative).
 * Valeur : un entier (un calcul sans factorielle comme « 9 × 8 » est accepté) ; « 9!/7! », « A(12, 2) » recopiés sont
 * « à reprendre » (on demande de passer par le polynôme). Messages ciblés : n! confondu avec n, dénominateur 2! oublié,
 * n remplacé par le nombre du haut au lieu de la bonne valeur.
 */

type E = Exercice101;
type P = Phase101;
const t = tx;
const l = lx;

export function diagnostiquer101(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const v = valeurs[0] ?? "";
  // Encore écrit avec « ! », C ou A : lisible, mais à reprendre (`aReprendre101`, sans tentative).
  if (contientSymboleCombinatoire(v)) return ["not_equivalent"];
  if (p === "polynome") {
    const f = lirePolynomeN(v);
    if (!f) return ["parse_error"];
    return [memePolynome(f, polynome(e)) ? "correct" : "not_equivalent"];
  }
  if (lireCompte(v) === null) return ["parse_error"];
  return [vautEntier(v, e.V) ? "correct" : "not_equivalent"];
}

/** Expression encore écrite avec « ! », Cₙᵏ ou Aₙᵏ : message, aucune tentative. */
export function aReprendre101(_e: E, p: P, valeurs: string[]): Frag[] | null {
  if (!contientSymboleCombinatoire(valeurs[0] ?? "")) return null;
  if (p === "polynome") return [t("Écris le membre de gauche sans factorielle ni "), l("C"), t(" ou "), l("A"), t(" : un polynôme en "), l("n"), t(" (développé ou factorisé). Cette saisie ne compte pas comme une tentative.")];
  return [t("Écris la valeur sans factorielle ni "), l("C"), t(" ou "), l("A"), t(" : un nombre entier, obtenu avec le polynôme. Cette saisie ne compte pas comme une tentative.")];
}

export function piege101(e: E, p: P, valeurs: string[]): Frag[] | null {
  const v = valeurs[0] ?? "";
  if (p === "polynome") {
    const f = lirePolynomeN(v);
    if (!f) return null;
    const { alpha, beta, gamma } = coefficients(e);
    if (alpha === 0.5 && memePolynome(f, (n) => n * n + beta * n + gamma)) return [t("N'oublie pas de diviser par "), l("2!=2"), t(" : une combinaison est un arrangement divisé par "), l("k!"), t(".")];
    if (memePolynome(f, (n) => n)) return [t("Une factorielle n'est pas le nombre lui-même : "), l("n!=n\\times(n-1)\\times\\cdots\\times 1"), t(".")];
    return null;
  }
  const r = lireCompte(v);
  if (r === null) return null;
  const h = haut(e);
  if (e.variante === "quotient" && e.s !== 0 && r === polynome(e)(h) && r !== e.V) return [t("Tu as remplacé "), l("n"), t(" par "), l(`${h}`), t(" : c'est "), l(`n${e.s > 0 ? "+" : "-"}${Math.abs(e.s)}`), t(" qui vaut "), l(`${h}`), t(".")];
  if (e.variante === "combinaison" && r === 2 * e.V) return [t("N'oublie pas de diviser par "), l("2!=2"), t(".")];
  return null;
}
