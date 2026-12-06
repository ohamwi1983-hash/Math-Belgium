import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExerciceContinuite } from "./index";
import { aL, COURS_1, limL, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen75`, une lettre par écran : a) f(a) ; b) limites à gauche et à droite ;
 * c) conclusion par les deux critères de la définition (cours, point 1).
 */

const t = texte;
const f = latex;
type E = ExerciceContinuite;

function conclusionLignes(e: E) {
  const a = aL(e);
  if (!e.image) return [ligne(`${a}\\notin\\operatorname{dom}f`, "premier critère non vérifié")];
  if (Number.isNaN(e.gauche.v) || e.gauche.v !== e.droite.v)
    return [ligne(`${a}\\in\\operatorname{dom}f`, "premier critère vérifié"), ligne(Number.isNaN(e.gauche.v) ? `\\nexists\\,${limL(e)}` : `${limL(e, "-")}\\neq ${limL(e, "+")}`, "pas de limite en a : second critère non vérifié")];
  const egal = e.gauche.v === e.image.v;
  return [
    ligne(`${a}\\in\\operatorname{dom}f`, "premier critère vérifié"),
    ligne(`${limL(e)}=${e.gauche.l}`, "même limite des deux côtés"),
    ligne(`${limL(e)}${egal ? "=" : "\\neq "}f(${a})=${e.image.l}`, egal ? "second critère vérifié" : "second critère non vérifié"),
  ];
}

export function correctionDetailleeContinuite(e: E): EtapeCorrection[] {
  const a = aL(e);
  return [
    utilise("a", [
      t(e.image ? `L'image de ${a.replace("-", "−")} se calcule avec la ligne de la définition qui contient x = ${a.replace("-", "−")} ${COURS_1}.` : `On remplace x par ${a.replace("-", "−")} : une division par 0 n'existe pas.`),
    ]),
    calcul("a", [ligne(e.calculImage, e.justifImage)]),
    resultat("a", reponse(e, "image")),
    piege("a", e.ferme === "gauche" || e.ferme === "droite" ? [t("Prendre la mauvaise ligne : le signe « = » ("), f("\\leqslant"), t(" ou "), f("\\geqslant"), t(") dit quelle ligne donne "), f(`f(${a})`), t(".")] : e.ferme === "point" ? [t("Confondre l'image "), f(`f(${a})`), t(" et la limite en "), f(a), t(".")] : [t("Croire que la limite existe donc que "), f(`f(${a})`), t(" existe : ce sont deux questions différentes.")]),
    utilise("b", [t("À gauche, x < a ; à droite, x > a : on utilise l'expression valable de chaque côté, sans jamais remplacer x par a dans une ligne « si x = a ».")]),
    calcul("b", [ligne(e.calculGauche, e.justifGauche), ligne(e.calculDroite, e.justifDroite)]),
    resultat("b", reponse(e, "limites")),
    piege("b", e.famille === "sin1x" ? [t("Croire qu'une fonction bornée a toujours une limite.")] : e.famille === "inverse" || e.famille === "carre" ? [t("Oublier le signe du dénominateur de chaque côté.")] : [t("Donner "), f(`f(${a})`), t(" au lieu de la limite.")]),
    utilise("c", [t(`Définition ${COURS_1} : f est continue en a si et seulement si a ∈ dom f, puis lim f(x) = f(a) quand x tend vers a. On vérifie les critères dans l'ordre.`)]),
    calcul("c", conclusionLignes(e)),
    resultat("c", reponse(e, "conclusion")),
    piege("c", [t("Conclure « continue » parce que la limite existe, sans la comparer à "), f(`f(${a})`), t(".")]),
  ];
}
