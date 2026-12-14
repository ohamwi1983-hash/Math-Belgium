import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { nbL, norme2, parN, scal, sommeCarresL, sommeProduitsL } from "../communProduitScalaire";
import type { ExercicePC } from "./index";
import type { PhasePC } from "./format";
import { AB, CD, coordL, normeL, phasesPC, reponse, tL, uL, vL } from "./format";

/** Corrigé « comme au tableau » de `56gen146` : formule du repère orthonormé, une ligne par transformation. */

const t = texte;
type E = ExercicePC;
const FORMULE = "Dans un repère orthonormé : u⃗ • v⃗ = x·x′ + y·y′ + z·z′ (sans z dans le plan), et ‖u⃗‖ = √(u⃗ • u⃗).";

function etape(e: E, p: PhasePC, l: string): EtapeCorrection[] {
  switch (p) {
    case "produit":
    case "produitPoints": {
      const nom = p === "produit" ? `${uL}\\bullet ${vL}` : `${AB}\\bullet ${CD}`;
      return [
        utilise(l, [t(FORMULE)]),
        calcul(l, [ligne(`${nom}=${sommeProduitsL(e.u, e.v, e.dim)}`), ligne(`=${scal(e.u, e.v)}`)]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.dim === 3 ? "Ne pas oublier le produit des troisièmes composantes ; attention aux signes." : "Attention aux signes des produits.")]),
      ];
    }
    case "normes":
      return [
        utilise(l, [t(FORMULE)]),
        calcul(l, [ligne(`\\|${uL}\\|=\\sqrt{${sommeCarresL(e.u, e.dim)}}=\\sqrt{${norme2(e.u)}}=${normeL(e.u)}`), ligne(`\\|${vL}\\|=\\sqrt{${sommeCarresL(e.v, e.dim)}}=\\sqrt{${norme2(e.v)}}=${normeL(e.v)}`)]),
        resultat(l, reponse(e, p)),
      ];
    case "compAB":
    case "compCD": {
      const [d, a, w] = p === "compAB" ? [e.A, e.B, e.u] : [e.C, e.D, e.v];
      const [nd, na] = p === "compAB" ? ["A", "B"] : ["C", "D"];
      return [
        utilise(l, [t("Composantes d'un vecteur : coordonnées de l'arrivée moins coordonnées du départ.")]),
        calcul(l, [
          ligne(`x=x_${na}-x_${nd}=${nbL(a.x)}-${parN(d.x)}=${nbL(w.x)}`),
          ligne(`y=y_${na}-y_${nd}=${nbL(a.y)}-${parN(d.y)}=${nbL(w.y)}`),
          ligne(`z=z_${na}-z_${nd}=${nbL(a.z)}-${parN(d.z)}=${nbL(w.z)}`),
        ]),
        resultat(l, reponse(e, p)),
      ];
    }
    case "carre":
      return [
        utilise(l, [t("Le carré scalaire est le carré de la norme : la somme des carrés des composantes.")]),
        calcul(l, [ligne(`${AB}=\\begin{pmatrix}${nbL(e.u.x)}\\\\${nbL(e.u.y)}\\\\${nbL(e.u.z)}\\end{pmatrix}`, "arrivée moins départ"), ligne(`${AB}\\bullet ${AB}=${sommeCarresL(e.u, 3)}`), ligne(`=${norme2(e.u)}`)]),
        resultat(l, reponse(e, p)),
      ];
    case "t":
      return [
        utilise(l, [t("E est sur la droite AB : AE⃗ = t·AB⃗, et le produit scalaire se distribue (associativité mixte).")]),
        calcul(l, [ligne(`\\overrightarrow{AE}\\bullet ${AB}=t\\cdot(${AB}\\bullet ${AB})`), ligne(`${nbL(e.k)}=t\\cdot ${norme2(e.u)}`), ligne(`t=${tL(e)}`)]),
        resultat(l, reponse(e, p)),
      ];
    case "pointE":
      return [
        utilise(l, [t("Coordonnées de E : celles de A, plus les composantes de AE⃗ = t·AB⃗.")]),
        calcul(l, [
          ligne(`x_E=${nbL(e.A.x)}+${tL(e)}\\cdot ${parN(e.u.x)}=${coordL(e.E.x)}`),
          ligne(`y_E=${nbL(e.A.y)}+${tL(e)}\\cdot ${parN(e.u.y)}=${coordL(e.E.y)}`),
          ligne(`z_E=${nbL(e.A.z)}+${tL(e)}\\cdot ${parN(e.u.z)}=${coordL(e.E.z)}`),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Ne pas oublier d'ajouter les coordonnées de A.")]),
      ];
  }
}

export function correctionDetailleePC(e: E): EtapeCorrection[] {
  return phasesPC(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
