import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { CRITERE_DROITE_PLAN, justificationNonOrtho, justificationPerpPlan } from "../communOrthogonalite/justifications";
import type { ExerciceDP } from "./index";
import type { PhaseDP } from "./format";
import { alphaL, dL, phasesDP, reponse } from "./format";

/**
 * Corrigé « comme au tableau » de `56gen127`. Étape a (verdict) : le critère et la conclusion seulement — le raisonnement
 * détaillé est l'étape b (sinon le corrigé de l'écran 1 donnerait la réponse de l'écran 2).
 */

const t = texte;
type E = ExerciceDP;

function etape(e: E, p: PhaseDP, l: string): EtapeCorrection[] {
  if (p === "verdict")
    return [
      utilise(l, [t(`Critère : ${CRITERE_DROITE_PLAN.replace("critère : ", "")}. À l'inverse, une seule droite du plan non orthogonale à d suffit pour conclure que d n'est pas perpendiculaire au plan.`)]),
      resultat(l, reponse(e, p)),
      piege(l, [t("Sur un dessin en perspective, l'angle entre une droite et un plan ne se lit pas : il faut le justifier.")]),
    ];
  const s = e.scene;
  const lignes = e.perp
    ? justificationPerpPlan(s, e.d, e.alpha, e.droitesAlpha)
    : [...justificationNonOrtho(s, e.d, e.exemple[0]), ligne(`${dL(e.d)}\\not\\perp(${alphaL(e)})`, "une droite perpendiculaire à un plan est orthogonale à toutes les droites de ce plan")];
  return [
    utilise(l, [t(e.perp ? "Il suffit de deux droites sécantes du plan, orthogonales à d (critère)." : "Il suffit d'une droite du plan qui n'est pas orthogonale à d.")]),
    calcul(l, lignes),
    resultat(l, reponse(e, p)),
    piege(l, [t(e.perp ? "Une seule droite orthogonale, ou deux droites parallèles du plan, ne suffisent pas." : "Une droite du plan orthogonale à d ne prouve rien : il en faut une qui ne l'est pas.")]),
  ];
}

export function correctionDetailleeDP(e: E): EtapeCorrection[] {
  return phasesDP(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
