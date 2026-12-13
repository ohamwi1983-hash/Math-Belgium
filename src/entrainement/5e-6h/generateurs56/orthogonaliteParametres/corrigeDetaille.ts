import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { nbL, polyL } from "../communProduitScalaire";
import type { ExerciceOP } from "./index";
import { produitsTriangle } from "./index";
import type { PhaseOP } from "./format";
import { angleProduitL, phasesOP, produitL, produitsEcritsL, psL, reponse, solL } from "./format";

/** Corrigé « comme au tableau » de `56gen148` : critère d'orthogonalité (produit scalaire nul), équations en k. */

const t = texte;
type E = ExerciceOP;
const CRITERE = "Deux vecteurs sont orthogonaux si et seulement si leur produit scalaire est nul ; dans un repère orthonormé : x·x′ + y·y′ + z·z′ = 0.";

function etape(e: E, p: PhaseOP, l: string): EtapeCorrection[] {
  switch (p) {
    case "produit":
      return [utilise(l, [t("Produit scalaire dans un repère orthonormé : somme des produits des composantes.")]), calcul(l, [ligne(`${psL(e)}=${produitsEcritsL(e)}`), ligne(`=${nbL(e.produit[0])}`)]), resultat(l, reponse(e, p))];
    case "verdict":
      return [utilise(l, [t(CRITERE)]), calcul(l, [ligne(`${psL(e)}=${nbL(e.produit[0])}${e.produit[0] === 0 ? "" : "\\neq 0"}`)]), resultat(l, reponse(e, p)), piege(l, [t("Orthogonaux ne veut pas dire colinéaires : on ne compare pas les composantes, on calcule le produit scalaire.")])];
    case "expression": {
      const lignes = [ligne(`${psL(e)}=${produitsEcritsL(e)}`, "somme des produits des composantes"), ligne(`=${produitL(e)}`, "développé et réduit")];
      if (e.points) {
        const ab = e.u.map((c) => polyL(c, e.lettre));
        lignes.unshift(ligne(`\\overrightarrow{AB}=\\begin{pmatrix}${ab.join("\\\\")}\\end{pmatrix},\\quad\\overrightarrow{CD}=\\begin{pmatrix}${e.v.map((c) => polyL(c, e.lettre)).join("\\\\")}\\end{pmatrix}`, "arrivée moins départ"));
      }
      return [utilise(l, [t("Produit scalaire dans un repère orthonormé : somme des produits des composantes.")]), calcul(l, lignes), resultat(l, reponse(e, p))];
    }
    case "solution": {
      const [b, a] = [e.produit[0] ?? 0, e.produit[1] ?? 0];
      return [
        utilise(l, [t(CRITERE)]),
        calcul(l, [ligne(`${psL(e)}=0\\iff ${produitL(e)}=0`), ligne(`\\iff ${nbL(a)}${e.lettre}=${nbL(-b)}`), ligne(`\\iff ${e.lettre}=${solL(e.solutions[0])}`)]),
        resultat(l, reponse(e, p)),
      ];
    }
    case "valeurs": {
      const [c, b, a] = [e.produit[0] ?? 0, e.produit[1] ?? 0, e.produit[2] ?? 0];
      const delta = b * b - 4 * a * c;
      const lignes = [ligne(`${psL(e)}=0\\iff ${produitL(e)}=0`, "critère d'orthogonalité"), ligne(`\\Delta=${b < 0 ? `(${b})` : b}^{2}-4\\cdot ${a < 0 ? `(${a})` : a}\\cdot ${c < 0 ? `(${c})` : c}=${delta}`)];
      if (delta > 0) lignes.push(ligne(`k=\\dfrac{${-b}\\pm\\sqrt{${delta}}}{${2 * a}}`), ligne(`k=${solL(e.solutions[0])}\\ \\text{ou}\\ k=${solL(e.solutions[1])}`));
      else if (delta === 0) lignes.push(ligne(`k=\\dfrac{${-b}}{${2 * a}}=${solL(e.solutions[0])}`, "Δ = 0 : une seule solution"));
      return [utilise(l, [t(CRITERE + " L'équation obtenue est du second degré : on la résout avec Δ.")]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t(delta < 0 ? "Δ < 0 : aucune valeur de k ne convient." : "Garder TOUTES les solutions de l'équation.")])];
    }
    case "produits": {
      const T = e.triangle!;
      const P = produitsTriangle(e);
      const lignes = (["A", "B", "C"] as const).map((n, i) => {
        const [x, y] = (["A", "B", "C"] as const).filter((m) => m !== n);
        const a = [T[x].x - T[n].x, T[x].y - T[n].y, T[x].z - T[n].z];
        const b = [T[y].x - T[n].x, T[y].y - T[n].y, T[y].z - T[n].z];
        return ligne(`${angleProduitL(n)}=${a.map((c, k) => `${c < 0 ? `(${c})` : c}\\cdot ${b[k] < 0 ? `(${b[k]})` : b[k]}`).join("+")}=${P[i]}`);
      });
      return [utilise(l, [t("En chaque sommet, les deux vecteurs qui partent de ce sommet (arrivée moins départ), et leur produit scalaire.")]), calcul(l, lignes), resultat(l, reponse(e, p))];
    }
    case "verdictTriangle":
      return [utilise(l, [t("Un triangle est rectangle en un sommet si les deux côtés issus de ce sommet sont orthogonaux (produit scalaire nul).")]), resultat(l, reponse(e, p))];
  }
}

export function correctionDetailleeOP(e: E): EtapeCorrection[] {
  return phasesOP(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
