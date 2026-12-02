import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceDouziemes } from "./index";
import { CUMUL_DOUZIEMES, demiMarnage, fin, hauteurModele, hauteurRegle, heureMaree, instant, marnage, milieu } from "./index";
import { COURS_11, dureeHmL, ecartTexte, fractionL, heureL, mL, reponse } from "./format";
import { nombreL } from "../communOndes/outilsOndes";

/**
 * Corrigé détaillé « comme au tableau » de `56gen49` (cours, point 11), une lettre par écran : a) durée de la marée
 * et heure-marée ; b) marnage et fraction cumulée ; c) heure et hauteur par la règle des douzièmes ; d) modèle
 * sinusoïdal au même instant et comparaison.
 */

const t = texte;
const f = latex;
type E = ExerciceDouziemes;

export function correctionDetailleeDouziemes(e: E): EtapeCorrection[] {
  const monte = e.variante === "montante";
  const hm = heureMaree(e);
  const M = marnage(e);
  const depart = monte ? e.basse : e.pleine;

  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`La marée va de la ${monte ? "basse" : "pleine"} mer à la ${monte ? "pleine" : "basse"} mer ; l'heure-marée est le sixième de sa durée ${COURS_11}.`)]),
    calcul("a", [
      ligne(`${heureL(fin(e))}-${heureL(e.debut)}=${dureeHmL(e.D)}=${e.D}\\ \\text{min}`, "durée de la marée"),
      ligne(`\\text{heure-marée}=\\dfrac{${e.D}}{6}=${hm}\\ \\text{min}`, "six heures-marée"),
    ]),
    resultat("a", reponse(e, "duree")),
    piege("a", [t("Diviser une durée écrite « 6 h 12 » comme le nombre 6,12 : il faut d'abord la convertir en minutes.")]),
  ];

  const termes = CUMUL_DOUZIEMES.slice(1, e.k + 1).map((c, i) => c - CUMUL_DOUZIEMES[i]);
  const etapeB: EtapeCorrection[] = [
    utilise("b", [t("Marnage = pleine mer − basse mer. Pendant les six heures-marée, la mer varie de 1, 2, 3, 3, 2, 1 douzièmes du marnage.")]),
    calcul("b", [
      ligne(`\\text{marnage}=${nombreL(e.pleine, 2)}-${nombreL(e.basse, 2)}=${mL(M)}`, "pleine mer moins basse mer"),
      ligne(`\\dfrac{${termes.join("+")}}{12}=${fractionL(e)}`, `douzièmes des ${e.k === 1 ? "première heure-marée" : `${e.k} premières heures-marée`}`),
    ]),
    resultat("b", reponse(e, "marnage")),
    piege("b", [t("Compter un douzième par heure-marée : la variation est lente au début et à la fin, rapide à mi-marée.")]),
  ];

  const delta = (CUMUL_DOUZIEMES[e.k] * M) / 12;
  const lignesC: LigneCalcul[] = [
    ligne(`${heureL(e.debut)}+${e.k}\\times ${hm}\\ \\text{min}=${heureL(instant(e))}`, `${e.k} heure${e.k > 1 ? "s" : ""}-marée après le début`),
    ligne(`${fractionL(e)}\\times ${nombreL(M, 2)}=${nombreL(delta, 2)}\\ \\text{m}`, monte ? "la mer a monté de" : "la mer est descendue de"),
    ligne(`${nombreL(depart, 2)}${monte ? "+" : "-"}${nombreL(delta, 2)}=${mL(hauteurRegle(e))}`, "hauteur selon la règle"),
  ];
  const etapeC: EtapeCorrection[] = [
    utilise("c", [t(`On ajoute les heures-marée à l'heure du début ; la hauteur est celle du début ${monte ? "plus" : "moins"} la fraction du marnage.`)]),
    calcul("c", lignesC),
    resultat("c", reponse(e, "hauteur")),
    verification("c", [t("La hauteur reste entre la basse mer et la pleine mer : "), f(`${nombreL(e.basse, 2)}<${nombreL(hauteurRegle(e), 2)}<${nombreL(e.pleine, 2)}`), t(".")]),
    piege("c", [t("Ajouter la variation à la hauteur de la fin de la marée au lieu de celle du début.")]),
  ];

  const tk = e.k * hm;
  const cos = Math.cos((Math.PI * tk) / e.D);
  const etapeD: EtapeCorrection[] = [
    utilise("d", [t("On remplace t par le temps écoulé depuis le début de la marée, en minutes ; la calculatrice est en radians.")]),
    calcul("d", [
      ligne(`t=${e.k}\\times ${hm}=${tk}`, "minutes écoulées"),
      ligne(`h(${tk})=${nombreL(milieu(e), 3)}${monte ? "-" : "+"}${nombreL(demiMarnage(e), 3)}\\cos\\left(\\dfrac{${tk}\\pi}{${e.D}}\\right)`, "modèle"),
      ligne(`\\dfrac{${tk}\\pi}{${e.D}}=\\dfrac{${e.k}\\pi}{6}\\quad\\text{et}\\quad\\cos\\dfrac{${e.k}\\pi}{6}${Math.abs(cos * 1000 - Math.round(cos * 1000)) < 1e-6 ? "=" : "\\approx "}${nombreL(cos, 3)}`, "angle en radians"),
      ligne(`h(${tk})${Math.abs(hauteurModele(e) * 100 - Math.round(hauteurModele(e) * 100)) < 1e-6 ? "=" : "\\approx "}${mL(hauteurModele(e))}`, "au centième"),
    ]),
    resultat("d", reponse(e, "modele")),
    verification("d", [t(`Règle des douzièmes : ${nombreL(hauteurRegle(e), 2).replace("{,}", ",")} m${ecartTexte(e).replace(" : ", " ; ")}`)]),
    piege("d", [t("Calculer le cosinus en degrés : l'angle "), f("\\dfrac{\\pi t}{D}"), t(" est en radians.")]),
  ];
  return [...etapeA, ...etapeB, ...etapeC, ...etapeD];
}
