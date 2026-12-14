import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, latex, utilise } from "../../../export/corrigeTableau";
import { nbL, polyL } from "../../../5e-6h/generateurs56/communProduitScalaire";
import type { ExerciceOP } from "./index";
import { produitsTriangle } from "./index";
import type { PhaseOP } from "./format";
import { angleProduitL, CRITERE, CRITERE_L, phasesOP, produitL, produitsEcritsL, psL, reponse, solL, vecteursSommetL } from "./format";

/** Corrigé « comme au tableau » de `64gen40` (copie de `56gen148`) : critère d'orthogonalité x_u x_v + y_u y_v + z_u z_v = 0
 * (manuel 4h, 3.12 — jamais « produit scalaire »), équation en k du premier degré, triangle rectangle. */

const t = texte;
type E = ExerciceOP;
const critere = () => [t(CRITERE + " "), latex(CRITERE_L), t(".")];
const SOMME = "Somme des produits des composantes de même rang (repère orthonormé).";

function etape(e: E, p: PhaseOP, l: string): EtapeCorrection[] {
  switch (p) {
    case "produit":
      return [utilise(l, [t(SOMME)]), calcul(l, [ligne(`${psL(e)}=${produitsEcritsL(e)}`), ligne(`=${nbL(e.produit[0])}`)]), resultat(l, reponse(e, p))];
    case "verdict":
      return [utilise(l, critere()), calcul(l, [ligne(`${psL(e)}=${nbL(e.produit[0])}${e.produit[0] === 0 ? "" : "\\neq 0"}`)]), resultat(l, reponse(e, p)), piege(l, [t("Orthogonaux ne veut pas dire colinéaires : on ne compare pas les composantes, on calcule la somme de leurs produits.")])];
    case "expression": {
      const lignes = [ligne(`${psL(e)}=${produitsEcritsL(e)}`, "somme des produits des composantes"), ligne(`=${produitL(e)}`, "développé et réduit")];
      if (e.points) {
        const ab = e.u.map((c) => polyL(c, e.lettre));
        lignes.unshift(ligne(`\\overrightarrow{AB}=\\begin{pmatrix}${ab.join("\\\\")}\\end{pmatrix},\\quad\\overrightarrow{CD}=\\begin{pmatrix}${e.v.map((c) => polyL(c, e.lettre)).join("\\\\")}\\end{pmatrix}`, "arrivée moins départ"));
      }
      return [utilise(l, [t(SOMME)]), calcul(l, lignes), resultat(l, reponse(e, p))];
    }
    case "solution": {
      const [b, a] = [e.produit[0] ?? 0, e.produit[1] ?? 0];
      return [
        utilise(l, critere()),
        calcul(l, [ligne(`${psL(e)}=0\\iff ${produitL(e)}=0`), ligne(`\\iff ${nbL(a)}${e.lettre}=${nbL(-b)}`), ligne(`\\iff ${e.lettre}=${solL(e.solutions[0])}`)]),
        resultat(l, reponse(e, p)),
      ];
    }
    case "produits": {
      const T = e.triangle!;
      const P = produitsTriangle(e);
      const lignes = (["A", "B", "C"] as const).map((n, i) => {
        const [x, y] = (["A", "B", "C"] as const).filter((m) => m !== n);
        const a = [T[x].x - T[n].x, T[x].y - T[n].y, T[x].z - T[n].z];
        const b = [T[y].x - T[n].x, T[y].y - T[n].y, T[y].z - T[n].z];
        return ligne(`${angleProduitL(n)}=${a.map((c, k) => `${c < 0 ? `(${c})` : c}\\cdot ${b[k] < 0 ? `(${b[k]})` : b[k]}`).join("+")}=${P[i]}`, `${vecteursSommetL(n).join(" et ").replace(/\\overrightarrow\{([A-C]{2})\}/g, "$1")}`);
      });
      return [utilise(l, [t("En chaque sommet, les deux vecteurs qui partent de ce sommet (arrivée moins départ), et la somme des produits de leurs composantes.")]), calcul(l, lignes), resultat(l, reponse(e, p))];
    }
    case "verdictTriangle":
      return [utilise(l, [t("Un triangle est rectangle en un sommet si les deux côtés issus de ce sommet sont orthogonaux (somme des produits des composantes nulle).")]), resultat(l, reponse(e, p))];
  }
}

export function correctionDetailleeOP(e: E): EtapeCorrection[] {
  return phasesOP(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
