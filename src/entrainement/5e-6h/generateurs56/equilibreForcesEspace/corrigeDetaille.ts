import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { arrL, nbL, norme, norme2, parN } from "../communProduitScalaire";
import type { ExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { F, phasesEF, reponse } from "./format";

/** Corrigé « comme au tableau » de `56gen151` : condition d'équilibre composante par composante, puis la norme. */

const t = texte;
type E = ExerciceEF;

function etape(e: E, p: PhaseEF, l: string): EtapeCorrection[] {
  if (p === "composantes") {
    const c = (k: "x" | "y" | "z") => ligne(`${k}_{3}=-(${nbL(e.F1[k])}+${parN(e.F2[k])})=${nbL(e.F3[k])}`);
    return [
      utilise(l, [t("Équilibre : la somme des forces est nulle, F⃗₁ + F⃗₂ + F⃗₃ = 0⃗, donc F⃗₃ = −(F⃗₁ + F⃗₂), composante par composante.")]),
      calcul(l, [c("x"), c("y"), c("z")]),
      resultat(l, reponse(e, p)),
      piege(l, [t("Ne pas oublier le signe « − » : F⃗₃ compense les deux autres forces.")]),
    ];
  }
  return [
    utilise(l, [t("Intensité d'une force : norme du vecteur, racine de la somme des carrés des composantes (repère orthonormé).")]),
    calcul(l, [ligne(`\\|${F(3)}\\|=\\sqrt{${parN(e.F3.x)}^{2}+${parN(e.F3.y)}^{2}+${parN(e.F3.z)}^{2}}`), ligne(`=\\sqrt{${norme2(e.F3)}}`), ligne(`\\approx ${arrL(norme(e.F3), 1)}\\text{ N}`)]),
    resultat(l, reponse(e, p)),
    piege(l, [t("Les intensités ne s'additionnent pas : seules les composantes s'additionnent.")]),
  ];
}

export function correctionDetailleeEF(e: E): EtapeCorrection[] {
  return phasesEF(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
