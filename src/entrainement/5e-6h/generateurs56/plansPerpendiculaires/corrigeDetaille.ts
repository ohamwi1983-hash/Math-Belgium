import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { droitesDuPlan } from "../communOrthogonalite";
import { justificationPerpPlan } from "../communOrthogonalite/justifications";
import type { ExercicePP } from "./index";
import type { PhasePP } from "./format";
import { dL, phasesPP, plL, reponse } from "./format";

/**
 * Corrigé « comme au tableau » de `56gen128`. (A) étape a : définition et conclusion (le raisonnement détaillé est
 * l'étape b, pour ne pas donner la réponse de l'écran 2) ; (B) p perpendiculaire à α, puis le plan (l, p).
 */

const t = texte;
type E = ExercicePP;
const DEF = "Deux plans sont perpendiculaires si l'un contient une droite perpendiculaire à l'autre.";

function etape(e: E, p: PhasePP, l: string): EtapeCorrection[] {
  const s = e.scene;
  const perpG = () => justificationPerpPlan(s, e.g, e.alpha, droitesDuPlan(s, e.alpha));
  switch (p) {
    case "verdict":
      return [
        utilise(l, [t(`${DEF} Si β est perpendiculaire à α, la perpendiculaire à α menée par un point de β est dans β (deux droites perpendiculaires à un même plan sont parallèles).`)]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Deux plans sécants ne sont pas toujours perpendiculaires : il faut trouver la droite qui le prouve.")]),
      ];
    case "droite":
      return e.perp
        ? [
            utilise(l, [t(DEF)]),
            calcul(l, [...perpG(), ligne(`${dL(e.g)}\\subset(${plL(e.beta)})`), ligne(`(${plL(e.alpha)})\\perp(${plL(e.beta)})`, "β contient une droite perpendiculaire à α")]),
            resultat(l, reponse(e, p)),
            piege(l, [t("Une droite de β orthogonale à une seule droite de α ne suffit pas.")]),
          ]
        : [
            utilise(l, [t("Si β était perpendiculaire à α, la perpendiculaire à α menée par un point de β serait dans β.")]),
            calcul(l, [
              ...perpG(),
              ligne(`${dL(e.g)}\\not\\subset(${plL(e.beta)})`, `${e.g[1]} n'est pas un sommet du plan β`),
              ligne(`(${plL(e.alpha)})\\not\\perp(${plL(e.beta)})`, `la perpendiculaire à α menée par ${e.x}, point de β, sort de β`),
            ]),
            resultat(l, reponse(e, p)),
            piege(l, [t("Ne pas confondre « perpendiculaire à α » et « orthogonale à une droite de α ».")]),
          ];
    case "perpendiculaire":
      return [
        utilise(l, [t("On mène, par un point de l, la perpendiculaire p au plan α.")]),
        calcul(l, [...perpG(), ligne(`${dL(e.g)}\\cap ${dL(e.l!)}=\\{${e.x}\\}`, "elle coupe l")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Une droite parallèle à α (ou incluse dans α) n'est pas perpendiculaire à α.")]),
      ];
    case "plan":
      return [
        utilise(l, [t(`Le plan qui contient l et p, deux droites sécantes, contient une droite perpendiculaire à α. ${DEF}`)]),
        calcul(l, [
          ligne(`${dL(e.l!)},\\ ${dL(e.g)}\\subset(${plL(e.beta)})`, `deux droites sécantes en ${e.x}`),
          ligne(`(${plL(e.beta)})\\perp(${plL(e.alpha)})`, `${dL(e.g)} est perpendiculaire à α`),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Un plan qui contient l sans contenir la perpendiculaire à α n'est pas perpendiculaire à α : ce plan est unique.")]),
      ];
  }
}

export function correctionDetailleePP(e: E): EtapeCorrection[] {
  return phasesPP(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
