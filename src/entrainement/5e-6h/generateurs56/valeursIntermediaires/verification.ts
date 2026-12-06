import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import type { ExerciceTVI } from "./index";
import { existe } from "./index";
import type { PhaseTVI } from "./format";
import { bonneOption } from "./format";

/** Vérification de `56gen78` : images exactes (nombres), choix fermés. Illisible → `parse_error`, sans tentative. */

type E = ExerciceTVI;
type P = PhaseTVI;

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p !== "images") return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
  return [e.ha, e.hb].map((att, i) => {
    const x = lireNombre56(v[i] ?? "");
    if (x === null) return "parse_error";
    return Math.abs(x - att) < 1e-9 ? "correct" : "not_equivalent";
  });
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  switch (p) {
    case "transformer":
      if (v[0] === "image") return [lx(`f(${e.k})`), tx(" est un seul nombre : on cherche une fonction de "), lx("x"), tx(".")];
      if (v[0] === "produit" || v[0] === "deux") return [tx("Un produit (ou un quotient) nul ne dit pas que "), lx("f(c)=g(c)"), tx(". Il faut une différence.")];
      return [tx("Vérifie : pour un réel "), lx("c"), tx(" solution, ta fonction vaut-elle bien 0 ?")];
    case "images": {
      const x = v.map((s) => lireNombre56(s ?? ""));
      if (e.variante === "valeurK" && x.some((y, i) => y !== null && Math.abs(y - ([e.ha, e.hb][i] + e.k)) < 1e-9)) return [tx("Tu as calculé "), lx("f"), tx(" et pas "), lx("g"), tx(" : retire encore "), lx(`${e.k}`), tx(".")];
      if (x.some((y, i) => y !== null && Math.abs(y + [e.ha, e.hb][i]) < 1e-9)) return [tx("Attention aux signes : une puissance impaire d'un nombre négatif est négative.")];
      return null;
    }
    case "hypothese":
      if (v[0] === "oui") return e.forme === "quotient" ? [tx("Le dénominateur s'annule dans l'intervalle : la fonction n'y est pas définie partout.")] : [tx("Regarde le raccord des deux morceaux : le graphique fait un saut.")];
      return [tx("Un polynôme est continu partout.")];
    case "signe":
      return [tx("Relis les signes de tes deux images.")];
    case "conclusion":
      if (v[0] === "unique") return [tx("Le théorème garantit au moins une solution, jamais exactement une.")];
      if (existe(e)) return [tx("Les deux hypothèses sont vérifiées : le théorème affirme quelque chose.")];
      if (v[0] === "aucun") return [tx("Si une hypothèse manque, le théorème ne dit rien : il peut quand même y avoir une solution.")];
      if (v[0] === "existe") return [tx("Une hypothèse du théorème n'est pas vérifiée : relis tes réponses sur la continuité et sur le signe.")];
      return [tx("Les deux hypothèses sont vérifiées : le théorème affirme quelque chose.")];
  }
}
