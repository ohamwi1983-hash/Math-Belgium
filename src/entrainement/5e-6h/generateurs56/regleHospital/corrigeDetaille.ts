import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExerciceHospital } from "./index";
import type { PhaseHospital } from "./format";
import { COURS_12, phasesHospital, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen106`, une lettre par écran : forme, dérivées (deux fois au besoin),
 * limite ; piège : forme, limites du numérateur et du dénominateur, calcul direct.
 */

const t = texte;
type E = ExerciceHospital;

function etape(e: E, p: PhaseHospital, l: string): EtapeCorrection[] {
  switch (p) {
    case "forme":
      return [
        utilise(l, [t("On cherche la limite du numérateur et celle du dénominateur. La règle de L'Hospital ne s'applique qu'aux formes « 0 sur 0 » et « infini sur infini ».")]),
        calcul(l, [ligne(e.ligneNum[0], e.ligneNum[1]), ligne(e.ligneDen[0], e.ligneDen[1])]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Appliquer la règle sans vérifier la forme : elle peut alors donner un résultat faux.")]),
      ];
    case "derivees":
      return [
        utilise(l, [t(`Règle de L'Hospital ${COURS_12} : on dérive le numérateur et le dénominateur chacun de son côté.`)]),
        calcul(l, [ligne(`f'(x)=${e.fpL}`, "dérivée du numérateur"), ligne(`g'(x)=${e.gpL}`, "dérivée du dénominateur")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Dériver le quotient f ⁄ g avec la formule (u ⁄ v)′ : ce n'est pas la règle de L'Hospital.")]),
      ];
    case "derivees2":
      return [
        utilise(l, [t("La limite de f′ ⁄ g′ est encore une forme indéterminée : on applique la règle une deuxième fois.")]),
        calcul(l, [...(e.lignesF2 ?? []).map(([a, b]) => ligne(a, b)), ligne(`f''(x)=${e.fppL}`, "on dérive f′"), ligne(`g''(x)=${e.gppL}`, "on dérive g′")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("S'arrêter après une seule dérivation et conclure « 0 ⁄ 0 = 0 » ou « pas de limite ».")]),
      ];
    case "limitesNumDen":
      return [
        utilise(l, [t("Pas de forme indéterminée : on calcule chaque limite directement, sans dériver.")]),
        calcul(l, [ligne(e.ligneNum[0], e.ligneNum[1]), ligne(e.ligneDen[0], e.ligneDen[1])]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Dériver quand même : la règle de L'Hospital donnerait ici un autre nombre, faux.")]),
      ];
    case "limite":
      return [
        utilise(l, [t(e.piege ? "On calcule la limite d'un quotient sans forme indéterminée." : "Si la limite de f′ ⁄ g′ existe, la limite de f ⁄ g est la même (règle de L'Hospital).")]),
        calcul(l, e.lignesLimite.map(([a, b]) => ligne(a, b))),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.piege ? "Croire que la règle de L'Hospital s'applique à toute limite d'un quotient." : "Remplacer x trop tôt dans f′ ⁄ g′ quand elle tend encore vers une forme indéterminée.")]),
      ];
    case "cotes":
      return [
        utilise(l, [t(e.piege ? "Un nombre non nul divisé par une quantité qui tend vers 0 donne un infini : son signe dépend du côté." : "Règle de L'Hospital à gauche et à droite : f′ ⁄ g′ tend vers un nombre non nul divisé par 0, donc vers un infini.")]),
        calcul(l, e.lignesLimite.map(([a, b]) => ligne(a, b))),
        resultat(l, reponse(e, p)),
        piege(l, [t("Oublier le signe du 0 : selon le côté, on obtient +∞ ou −∞, et la limite en a peut ne pas exister.")]),
      ];
  }
}

export function correctionDetailleeHospital(e: E): EtapeCorrection[] {
  return phasesHospital(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
