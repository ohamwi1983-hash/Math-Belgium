import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { FIN, decimalesEcrites } from "../communApplicationsDerivees";
import type { ExerciceTL } from "./index";
import type { PhaseTL } from "./format";

/**
 * Vérification de `56gen108`. Choix : une tentative. Valeurs : exactes (fraction, √, π) ou décimales à un demi-millième
 * près ; un décimal plus court, proche, est « trop arrondi » (refusé SANS tentative) ; illisible → `parse_error`.
 */

type E = ExerciceTL;
type P = PhaseTL;

const juste = (x: number, cible: number) => Math.abs(x - cible) <= 5e-4 + 1e-9;

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p !== "valeur") return [v[0] === "juste" ? "correct" : "not_equivalent"];
  return e.champs.map((c, i) => {
    const x = lireNombre56(v[i] ?? "");
    if (x === null) return "parse_error";
    return juste(x, c.valeur) ? "correct" : "not_equivalent";
  });
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p !== "valeur") return null;
  const trop = e.champs.some((c, i) => {
    const x = lireNombre56(v[i] ?? "");
    return x !== null && !juste(x, c.valeur) && decimalesEcrites(v[i] ?? "") < 3 && Math.abs(x - c.valeur) < 0.02;
  });
  return trop ? `Ta valeur est trop arrondie : donne la valeur exacte, ou arrondis au millième (trois décimales).${FIN}` : null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  switch (p) {
    case "relation":
      if (v[0] === "somme") return [tx("Les grandeurs ne s'ajoutent pas : cherche une égalité de géométrie (Pythagore) ou l'équation de la courbe.")];
      if (v[0] === "hypotenuse") return [tx("L'échelle est l'hypoténuse : c'est son carré qui vaut la somme des deux autres.")];
      if (v[0] === "sansCarre") return [tx("Dans le théorème de Pythagore, la longueur de l'échelle est aussi au carré.")];
      if (v[0] === "rEgalH") return [tx("Le rayon de la surface n'est pas égal à la hauteur : utilise Thalès avec les dimensions du cône.")];
      if (v[0] === "rFixe") return [tx("Le rayon de la surface du liquide change avec "), lx("h"), tx(" : il ne vaut le rayon du bord qu'en haut.")];
      if (v[0] === "kSansCarre") return [tx("Le rayon intervient au carré dans le volume du cône : le rapport de Thalès aussi.")];
      if (v[0] === "exposant") return [tx("Un volume est une longueur au cube : le rayon intervient au cube, pas au carré.")];
      if (v[0] === "cube") return [tx("Il manque le coefficient "), lx("\\dfrac{4}{3}"), tx(" du volume de la boule.")];
      if (v[0] === "produitX" || v[0] === "quotient") return [tx("Multiplie les deux côtés de "), lx("y=\\dfrac{k}{x}"), tx(" par "), lx("x"), tx(".")];
      if (v[0] === "aire") return [lx("4\\pi r^{2}"), tx(" est l'aire de la sphère, pas le volume de la boule.")];
      return [tx("Relis la formule du cours : c'est la seule égalité vraie à chaque instant.")];
    case "derivee":
      if (v[0] === "chaine") return [tx("La règle de la chaîne est oubliée : chaque grandeur dépend du temps, sa dérivée fait apparaître sa vitesse ("), lx("x'"), tx(", "), lx("h'"), tx("…).")];
      if (v[0] === "constante") return [tx("La dérivée d'une constante est 0.")];
      if (v[0] === "tropTot") return [tx("Cette égalité vient d'une valeur de l'instant remplacée avant de dériver : cette valeur change avec le temps, on ne la remplace qu'après.")];
      if (v[0] === "produit") return [tx("La dérivée d'un produit n'est pas le produit des dérivées : "), lx("(x\\,y)'=x'\\,y+x\\,y'"), tx(".")];
      if (v[0] === "exposant") return [tx("En dérivant une puissance, l'exposant descend devant : "), lx("(h^{3})'=3h^{2}\\,h'"), tx(".")];
      return null;
    case "valeur": {
      const n = e.champs.length;
      const xs = v.map((s) => lireNombre56(s ?? ""));
      const fin = xs[n - 1];
      if (n === 2 && d[0] !== "correct") return [tx("Calcule d'abord "), lx(e.champs[0].labelLatex.replace("=", "")), tx(" avec la relation de l'étape 1, en remplaçant par la valeur de l'instant.")];
      if (fin !== null && juste(fin, e.sansSigne)) return [tx(e.diminue ? "Attention au signe : la grandeur diminue, sa vitesse est négative." : "Attention au signe : la grandeur augmente, sa vitesse est positive.")];
      return [tx("Remplace par les valeurs de l'instant dans "), lx(e.deriveeL), tx(", puis isole la vitesse cherchée.")];
    }
  }
}
