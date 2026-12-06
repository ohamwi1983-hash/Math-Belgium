import type { Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";

/**
 * Outils communs aux générateurs 56gen75–56gen81 (5e (6h), « Continuité », chantier GÉNÉRATEURS du 06/12/2026) :
 * renvois au cours (points 1 à 5 du chapitre `continuite`), définition par morceaux en KaTeX, conclusion
 * « continue / non continue en a » (choix fermé partagé par 56gen75 et 56gen77). Aucune notation clavier : tout ce qui
 * sort d'ici va dans un fragment `lx(...)` ou un texte en français.
 */

/** « (cours, point 3) » — jamais de numéro de chapitre. */
export const coursPoint = (n: 1 | 2 | 3 | 4 | 5) => `(cours, point ${n})`;

/** Définition par morceaux : `\begin{cases} … & \text{si } … \\ … \end{cases}`. */
export function casesL(lignes: [string, string][]): string {
  return `\\begin{cases} ${lignes.map(([e, c]) => `${e} & \\text{si } ${c}`).join(" \\\\ ")} \\end{cases}`;
}

/** Nombre entier dans un produit ou une puissance : entre parenthèses s'il est négatif. */
export const parN = (k: number): string => (k < 0 ? `(${k})` : `${k}`);

/** Remplace x par a dans un polynôme écrit (coefficients du plus haut degré au terme constant) : « 2\\cdot(-1)^{2}-3 ». */
export function substPoly(c: number[], a: number | string): string {
  const n = c.length - 1;
  const A = typeof a === "number" ? parN(a) : a;
  let s = "";
  c.forEach((k, i) => {
    if (k === 0) return;
    const deg = n - i;
    const abs = Math.abs(k);
    const base = deg === 0 ? "" : deg === 1 ? A : `${A}^{${deg}}`;
    const corps = deg === 0 ? `${abs}` : abs === 1 ? base : `${abs}\\cdot ${base}`;
    s += k < 0 ? `-${corps}` : `${s === "" ? "" : "+"}${corps}`;
  });
  return s === "" ? "0" : s;
}

/** Verdict de la conclusion « continue en a ? » (critères successifs de la définition du cours). */
export type VerdictContinuite = "continue" | "domaine" | "limite" | "image";

/** Les quatre conclusions possibles, dans l'ordre des critères de la définition (ordre fixe). */
export function optionsConclusion(a: string, f = "f"): OptionEcran[] {
  return [
    { id: "continue", fragments: [lx(f), tx(" est continue en "), lx(a), tx(".")] },
    { id: "domaine", fragments: [lx(f), tx(" n'est pas continue en "), lx(a), tx(" : "), lx(a), tx(" n'est pas dans le domaine de "), lx(f), tx(".")] },
    { id: "limite", fragments: [lx(f), tx(" n'est pas continue en "), lx(a), tx(" : "), lx(f), tx(" n'a pas de limite (finie) en "), lx(a), tx(".")] },
    { id: "image", fragments: [lx(f), tx(" n'est pas continue en "), lx(a), tx(" : la limite existe, mais elle n'est pas égale à "), lx(`${f}(${a})`), tx(".")] },
  ];
}

/** Phrase de conclusion (réponse attendue, corrigé). */
export function phraseConclusion(v: VerdictContinuite, a: string, f = "f"): Frag[] {
  return optionsConclusion(a, f).find((o) => o.id === v)!.fragments;
}

/** Message ciblé d'un mauvais choix de conclusion (jamais la réponse). */
export function piegeConclusion(choisi: string, bon: VerdictContinuite, a: string, f = "f"): Frag[] | null {
  if (choisi === bon) return null;
  if (choisi === "continue")
    return [tx("Vérifie les deux critères l'un après l'autre : "), lx(`${a}\\in\\operatorname{dom}${f}`), tx(", puis "), lx(`\\lim\\limits_{x\\to ${a}}${f}(x)=${f}(${a})`), tx(".")];
  if (choisi === "domaine") return [tx("Relis l'énoncé : "), lx(`${f}(${a})`), tx(" existe-t-elle ?")];
  if (choisi === "limite") return [tx("Relis l'écran des limites : la limite à gauche et la limite à droite sont-elles égales ?")];
  return [tx("Compare d'abord la limite à gauche et la limite à droite : il faut qu'elles soient égales pour que la limite existe.")];
}

/** Explication courte du bon choix (affichée avec la réponse révélée). */
export function explicationConclusion(v: VerdictContinuite, a: string, f = "f"): string {
  const A = a.replace(/-/g, "−").replace("{,}", ",");
  switch (v) {
    case "continue":
      return `Les deux critères sont vérifiés : ${A} est dans le domaine et la limite en ${A} est égale à ${f}(${A}).`;
    case "domaine":
      return `${f}(${A}) n'existe pas : le premier critère n'est pas vérifié.`;
    case "limite":
      return `Les limites à gauche et à droite ne sont pas égales (ou n'existent pas) : ${f} n'a pas de limite en ${A}.`;
    case "image":
      return `La limite existe, mais elle est différente de ${f}(${A}) : le second critère n'est pas vérifié.`;
  }
}
