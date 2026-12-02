import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { decimalesEcrites, lireRadians } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceRA } from "../index";
import { bonneOption, cL, cT, estChoix, mode } from "../ui/format";
import type { PhaseRA } from "../ui/format";

/**
 * Couche B — vérification de `56gen44`. Angle de la calculatrice au centième (écart ≤ 0,0051) ; les
 * deux mesures principales dans un ordre libre, à 0,012 près (θ₂ calculé depuis α arrondi reste
 * accepté). Mesure juste à 2π près mais hors de ]−π ; π] : à reprendre, sans tentative. Réponse en
 * degrés (calculatrice en mode degré) ou arrondi trop court : message, sans tentative.
 */

type E = ExerciceRA;
type P = PhaseRA;
const TOL_REF = 0.0051;
export const TOL_MESURE = 0.012;

const ecartModulo = (v: number, c: number) => {
  let d = (v - c) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d <= -Math.PI) d += 2 * Math.PI;
  return d;
};
const dansIntervalle = (v: number) => v > -Math.PI - 1e-9 && v <= Math.PI + 0.006;

/** Statuts des deux mesures (ordre libre ; une même valeur ne compte qu'une fois). */
function statutsMesures(e: E, a: number, b: number): StatutVerification[] {
  const ok = (v: number, c: number) => Math.abs(v - c) <= TOL_MESURE;
  if (ok(a, e.m1) && ok(b, e.m2)) return ["correct", "correct"];
  if (ok(a, e.m2) && ok(b, e.m1)) return ["correct", "correct"];
  const sa = ok(a, e.m1) || ok(a, e.m2);
  const sb = (ok(b, e.m1) || ok(b, e.m2)) && !(sa && Math.abs(a - b) <= TOL_MESURE);
  return [sa ? "correct" : "not_equivalent", sb ? "correct" : "not_equivalent"];
}

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  if (estChoix(e, p)) {
    const v = valeurs[0] ?? "";
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === v)) return ["parse_error"];
    return [v === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  if (p === "reference") {
    const v = lireRadians(valeurs[0] ?? "");
    if (v === null) return ["parse_error"];
    return [Math.abs(v - e.alpha) <= TOL_REF ? "correct" : "not_equivalent"];
  }
  const a = lireRadians(valeurs[0] ?? "");
  const b = lireRadians(valeurs[1] ?? "");
  if (a === null || b === null) return [a === null ? "parse_error" : "correct", b === null ? "parse_error" : "correct"];
  return statutsMesures(e, a, b);
}

/** Mesure juste à 2π près, hors de ]−π ; π]. */
export function aReprendre(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (p !== "mesures") return null;
  const a = lireRadians(valeurs[0] ?? "");
  const b = lireRadians(valeurs[1] ?? "");
  if (a === null || b === null) return null;
  for (const v of [a, b]) {
    if (dansIntervalle(v)) continue;
    if ([e.m1, e.m2].some((m) => Math.abs(ecartModulo(v, m)) <= TOL_MESURE)) {
      return [tx("Une de tes mesures repère bien un des deux points, mais elle n'est pas dans "), lx("\\mathopen{]}-\\pi\\,;\\pi\\mathclose{]}"), tx(" : retire ou ajoute "), lx("2\\pi"), tx(". Cette saisie ne compte pas comme une tentative.")];
    }
  }
  return null;
}

const enDegres = (v: number, c: number) => Math.abs(v - (c * 180) / Math.PI) <= 0.06;

export function approchee(e: E, p: P, valeurs: string[]): string | null {
  if (p === "reference") {
    const brut = valeurs[0] ?? "";
    const v = lireRadians(brut);
    if (v === null || Math.abs(v - e.alpha) <= TOL_REF) return null;
    if (enDegres(v, e.alpha)) return "Cette valeur est en degrés : règle la calculatrice en radians (menu SET UP, Angle : Rad). Cette saisie ne compte pas comme une tentative.";
    if (Math.abs(v - e.alpha) < 0.06 && decimalesEcrites(brut) < 2) return "Arrondi trop court : donne l'angle au centième (deux décimales). Cette saisie ne compte pas comme une tentative.";
    return null;
  }
  if (p !== "mesures") return null;
  const lus = [valeurs[0] ?? "", valeurs[1] ?? ""].map(lireRadians);
  if (lus.some((v) => v === null)) return null;
  if (diagnostiquer(e, p, valeurs).every((s) => s === "correct")) return null;
  if (lus.some((v) => enDegres(v!, e.m1) || enDegres(v!, e.m2))) return "Une de tes mesures est en degrés : les mesures principales sont en radians, dans ]−π ; π]. Cette saisie ne compte pas comme une tentative.";
  return null;
}

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  const statuts = diagnostiquer(e, p, valeurs);
  if (!statuts.includes("not_equivalent")) return null;
  const v0 = valeurs[0] ?? "";
  if (p === "droite") {
    if (v0 === "v" && e.variante === "sinus") return [tx("La droite verticale fixe l'abscisse, c'est-à-dire le cosinus. Le sinus est l'ordonnée.")];
    if (v0 === "h" && e.variante === "cosinus") return [tx("La droite horizontale fixe l'ordonnée, c'est-à-dire le sinus. Le cosinus est l'abscisse.")];
    if (e.variante === "tangente") return [tx("La tangente n'est ni l'abscisse ni l'ordonnée du point image : elle se lit sur la tangente au cercle en A.")];
    return [tx("Une droite qui passe par O sert à lire une tangente, pas un sinus ni un cosinus.")];
  }
  if (p === "quadrants") {
    if (e.variante === "tangente") return [tx("Le point T est à l'ordonnée "), lx(`${cL(e)}${e.c > 0 ? ">" : "<"}0`), tx(" : la droite (OT) traverse deux quarts de cercle opposés par le centre O.")];
    return [tx(e.variante === "sinus" ? "Le sinus donne la position en hauteur : les deux points sont du même côté de l'axe horizontal." : "Le cosinus donne la position gauche-droite : les deux points sont du même côté de l'axe vertical.")];
  }
  if (p === "reference") {
    const v = lireRadians(v0);
    if (v === null) return null;
    if (Math.abs(v + e.alpha) <= TOL_REF) return [tx("Attention au signe : recopie c avec son signe dans la calculatrice.")];
    return [tx("Vérifie la touche utilisée : "), lx(e.variante === "sinus" ? "\\sin^{-1}" : e.variante === "cosinus" ? "\\cos^{-1}" : "\\tan^{-1}"), tx(", et le mode radian.")];
  }
  const a = lireRadians(v0);
  const b = lireRadians(valeurs[1] ?? "");
  if (a === null || b === null) return null;
  const autre = statuts[0] === "correct" ? b : a;
  if (e.variante === "sinus" && Math.abs(autre - -e.alpha) <= TOL_MESURE) return [tx("−α a le même cosinus que α, pas le même sinus : pour le sinus, l'autre point est symétrique par rapport à l'axe vertical.")];
  if (e.variante === "cosinus" && Math.abs(autre - (Math.PI - e.alpha)) <= TOL_MESURE) return [tx("π − α a le même sinus que α, pas le même cosinus : pour le cosinus, l'autre point est symétrique par rapport à l'axe horizontal.")];
  if (e.variante === "tangente" && (Math.abs(autre - (Math.PI - e.alpha)) <= TOL_MESURE || Math.abs(autre + e.alpha) <= TOL_MESURE)) return [tx("Pour la tangente, les deux points sont diamétralement opposés : l'autre mesure est "), lx("\\alpha+\\pi"), tx(" ou "), lx("\\alpha-\\pi"), tx(".")];
  if (Math.abs(a - b) <= TOL_MESURE) return [tx("Tu as donné deux fois le même angle : la droite coupe le cercle en deux points différents.")];
  return [tx("Repère les deux points sur la figure et vérifie avec la calculatrice : "), lx(e.variante === "sinus" ? "\\sin\\theta_2" : e.variante === "cosinus" ? "\\cos\\theta_2" : "\\tan\\theta_2"), tx(` doit valoir environ ${cT(e)}.`)];
}
