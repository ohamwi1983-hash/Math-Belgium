import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { valF } from "../../commun56/fraction56";
import { decimalApproche, lireFonction, lireListeD, lireNombreD, memeEnsemble, memesValeurs, proche } from "../communDerivees56";
import type { ExerciceLagrange } from "./index";
import { sApplique } from "./index";
import type { PhaseLagrange } from "./format";
import { bonneOption, estChoix } from "./format";

/**
 * Vérification de `56gen104`. Nombres exacts (taux : fraction ou décimal exact ; moyenne d'un contexte : décimal) ; f′(x)
 * comparée en plusieurs points de ]a ; b[ ; valeurs de c : ensemble exact (ordre libre, √ et π acceptés), une valeur
 * décimale approchée d'une solution irrationnelle refusée SANS tentative. Illisible → `parse_error`, sans tentative.
 */

type E = ExerciceLagrange;
type P = PhaseLagrange;

/** Points de ]a ; b[ (évite les bornes). */
const pointsDans = (e: E) => [0.13, 0.27, 0.41, 0.58, 0.72, 0.86].map((t) => e.a + t * (e.b - e.a));

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (estChoix(e, p)) return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
  if (p === "deriveeF") {
    const f = lireFonction(v[0] ?? "");
    if (f === null) return ["parse_error"];
    if (f === "autre") return ["not_equivalent"];
    return [memesValeurs(f, e.fp, pointsDans(e), 5) ? "correct" : "not_equivalent"];
  }
  if (p === "valeursC") {
    const vals = lireListeD(v[0] ?? "");
    if (vals === null) return ["parse_error"];
    return [memeEnsemble(vals, e.solutions.map((s) => s.v)) ? "correct" : "not_equivalent"];
  }
  const attendus = p === "images" ? [valF(e.fa), valF(e.fb)] : [valF(e.taux)];
  return attendus.map((att, i) => {
    const x = lireNombreD(v[i] ?? "");
    if (x === null) return "parse_error";
    return proche(x, att) ? "correct" : "not_equivalent";
  });
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p === "valeursC") {
    const morceaux = (v[0] ?? "").split(";");
    return decimalApproche(morceaux, e.solutions.map((s) => s.v)) ? "C'est une valeur approchée : on demande la valeur exacte (une fraction, une racine comme 2 + √3, ou π/2). Cette saisie ne compte pas comme une tentative." : null;
  }
  if (p === "taux") {
    const t = (v[0] ?? "").trim();
    const x = Number(t.replace(",", ".").replace("−", "-"));
    if (/^[-−]?\d+[.,]\d+$/.test(t) && !proche(x, valF(e.taux)) && Math.abs(x - valF(e.taux)) < 0.01) return "C'est une valeur approchée : on demande la valeur exacte (une fraction, comme 7/3). Cette saisie ne compte pas comme une tentative.";
  }
  return null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  const s = v[0] ?? "";
  switch (p) {
    case "continuite":
      return s === "oui" ? [tx("Regarde le réel "), lx(`x=${e.c}`), tx(" : il est dans l'intervalle.")] : [tx("Le seul réel qui pourrait poser problème n'est pas un point de rupture ici.")];
    case "derivabilite":
      return s === "oui" ? [tx("En "), lx(`x=${e.c}`), tx(", la courbe a une pointe, une tangente verticale ou une rupture.")] : [tx("Le seul point non dérivable est en dehors de l'intervalle ouvert.")];
    case "conclusion":
      if (s === "unique") return [tx("Le théorème garantit au moins un réel "), lx("c"), tx(", jamais exactement un.")];
      if (sApplique(e)) return [tx("Les deux hypothèses sont vérifiées : le théorème affirme quelque chose.")];
      if (s === "aucun") return [tx("Quand une hypothèse manque, le théorème ne dit rien : il peut quand même exister un tel "), lx("c"), tx(".")];
      return [tx("Une hypothèse du théorème n'est pas vérifiée : relis tes deux premières réponses.")];
    case "conclusionContexte":
      if (s === "milieu") return [tx("Le théorème dit qu'un tel point existe, pas qu'il est au milieu.")];
      if (s === "partout") return [tx("La valeur instantanée n'est pas constante : elle égale la moyenne au moins une fois.")];
      return [tx("La fonction est dérivable : le théorème de Lagrange s'applique, même sans la formule.")];
    case "taux":
    case "moyenne": {
      const x = lireNombreD(s);
      const t = valF(e.taux);
      if (x !== null && proche(x, -t)) return e.contexte === "toboggan" ? [tx("Le toboggan descend : la pente moyenne est négative.")] : [tx("Attention à l'ordre : on calcule la valeur finale moins la valeur initiale.")];
      if (x !== null && t !== 0 && proche(x, 1 / t)) return [tx("Tu as inversé la fraction : la variation des images est au numérateur.")];
      return null;
    }
    case "images":
      return [tx("Remplace "), lx("x"), tx(" par chaque borne avec soin (attention aux signes).")];
    case "deriveeF":
      return null;
    case "valeursC": {
      const vals = lireListeD(s);
      if (vals === null) return null;
      const att = e.solutions.map((x) => x.v);
      if (e.rejetees.some((r) => vals.some((x) => proche(x, r.v)))) return [tx("Une de tes valeurs n'est pas dans "), lx(`\\mathopen{]}${e.aL}\\,;\\,${e.bL}\\mathclose{[}`), tx(" : il faut la rejeter.")];
      if (att.length === 2 && vals.length === 1 && att.some((a) => proche(a, vals[0]))) return [tx("Il manque une valeur : l'équation a deux solutions dans l'intervalle.")];
      if (e.gabarit === "cubique" && vals.some((x) => proche(x, (e.a + e.b) / 2))) return [tx("Le milieu de l'intervalle ne convient pas toujours : résous l'équation.")];
      return [tx("Vérifie en remplaçant "), lx("c"), tx(" par ta valeur dans l'équation.")];
    }
  }
}
