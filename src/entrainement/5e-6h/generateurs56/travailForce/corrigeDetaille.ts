import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { arrL, nbL, sommeProduitsL } from "../communProduitScalaire";
import type { ExerciceTF } from "./index";
import { G } from "./index";
import type { PhaseTF } from "./format";
import { WL, phasesTF, reponse } from "./format";

/** Corrigé « comme au tableau » de `56gen150` : W = F⃗ • d⃗ = F·d·cos θ ; poids P = m·g (g = 9,81 N/kg). */

const t = texte;
type E = ExerciceTF;
const DEF = "Travail d'une force constante pendant un déplacement : W = F⃗ • d⃗ = F·d·cos θ (en joules), θ étant l'angle entre la force et le déplacement.";

function etape(e: E, p: PhaseTF, l: string): EtapeCorrection[] {
  switch (p) {
    case "nature":
      return [utilise(l, [t("Signe du travail = signe de cos θ : moteur si θ < 90°, nul si θ = 90°, résistant si θ > 90°.")]), calcul(l, [ligne(`\\theta=${e.theta}^\\circ`, e.theta < 90 ? "angle aigu" : e.theta > 90 ? "angle obtus" : "angle droit")]), resultat(l, reponse(e, p))];
    case "natureComp":
      return [utilise(l, [t("Un travail positif est moteur, un travail négatif résistant, un travail nul : la force est perpendiculaire au déplacement.")]), resultat(l, reponse(e, p))];
    case "poids":
      return [utilise(l, [t("Le poids d'un objet de masse m : P = m·g, vertical, vers le bas.")]), calcul(l, [ligne(`P=${nbL(e.m)}\\cdot 9{,}81=${nbL(e.m * G, 2)}\\text{ N}`)]), resultat(l, reponse(e, p))];
    case "angle":
      return [
        utilise(l, [t("Le poids est vertical, la pente fait l'angle α avec l'horizontale : entre la verticale et la pente, il y a 90° ± α.")]),
        calcul(l, [ligne(`\\theta=90^\\circ${e.monte ? "+" : "-"}${e.alpha}^\\circ=${e.theta}^\\circ`, e.monte ? "montée : le poids freine (angle obtus)" : "descente : le poids aide (angle aigu)")]),
        resultat(l, reponse(e, p)),
      ];
    case "travailComp":
      return [utilise(l, [t(DEF + " Dans un repère orthonormé : W = Fx·dx + Fy·dy + Fz·dz.")]), calcul(l, [ligne(`W=${sommeProduitsL(e.Fv, e.dv, 3)}`), ligne(`=${nbL(e.W)}\\text{ J}`)]), resultat(l, reponse(e, p))];
    case "travail": {
      if (e.famille === "poids")
        return [
          utilise(l, [t(DEF + " Le poids est vertical : en montée θ = 180° (cos θ = −1), en descente θ = 0° (cos θ = 1).")]),
          calcul(l, [ligne(`${WL(e)}=P\\cdot h\\cdot\\cos ${e.theta}^\\circ`), ligne(`=${e.monte ? "-" : ""}${nbL(e.m * G, 2)}\\cdot ${e.h}`), ligne(`=${nbL(e.W, 2)}\\text{ J}`)]),
          resultat(l, reponse(e, p)),
          piege(l, [t(e.monte ? "En montée, le travail du poids est résistant : le moteur doit fournir le travail opposé." : "En descente, le travail du poids est moteur.")]),
        ];
      const F = e.famille === "pente" ? `${nbL(e.m)}\\cdot 9{,}81` : nbL(e.F);
      return [
        utilise(l, [t(DEF)]),
        calcul(l, [ligne(`${WL(e)}=${e.famille === "pente" ? "P" : "F"}\\cdot d\\cdot\\cos\\theta`), ligne(`=${F}\\cdot ${nbL(e.d)}\\cdot\\cos ${e.theta}^\\circ`), ligne(`${Number.isInteger(Math.round(e.W * 1e6) / 1e6) ? "=" : "\\approx"}${arrL(e.W, 0)}\\text{ J}`, "calculatrice en degrés")]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.theta === 90 ? "Une force perpendiculaire au déplacement ne travaille pas, même si elle est grande." : "Le cosinus de l'angle ENTRE la force et le déplacement, avec son signe.")]),
      ];
    }
  }
}

export function correctionDetailleeTF(e: E): EtapeCorrection[] {
  return phasesTF(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
