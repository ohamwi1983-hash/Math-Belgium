import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { elementaireL, resoudreElementaire, seriesL } from "../communEquationsTrigo/elementaires";
import type { ExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { COURS_5, phasesEF, reponse, solutionsL } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen123`, une lettre par écran : transformation par une formule (duplication,
 * Simpson) et équations simples ; ou équation en t et ses racines ; homogène : cas cos x = 0 d'abord ; puis les séries de
 * solutions (racine hors de [−1 ; 1] écartée).
 */

const t = texte;
type E = ExerciceEF;

function etape(e: E, p: PhaseEF, l: string): EtapeCorrection[] {
  switch (p) {
    case "transformation":
      return [
        utilise(l, [t(e.variante === "duplication" ? `Formule de duplication ${COURS_5}, puis mise en évidence (sans diviser).` : `Formule de Simpson ${COURS_5} : `), ...(e.variante === "simpson" ? [latex(e.formuleL)] : [])]),
        calcul(l, [ligne(e.equationL, "équation de départ"), ...e.lignesTransformation.map(([a, b]) => ligne(a, b))]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.variante === "duplication" ? "Diviser par sin x (ou cos x) : on perdrait les solutions où ce facteur est nul." : "Oublier de diviser p + q et p − q par 2, ou écrire sin p + sin q = sin(p + q).")]),
      ];
    case "facteurs":
      return [
        utilise(l, [t("Un produit est nul si et seulement si l'un de ses facteurs est nul.")]),
        calcul(l, [ligne(e.produitL, "produit nul"), ligne(e.facteursL, "un facteur est nul")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Écrire « et » au lieu de « ou », ou oublier un facteur.")]),
      ];
    case "cosNul":
      return [
        utilise(l, [t(`Équation homogène ${COURS_5} : avant de diviser par cos² x, on regarde si cos x = 0 donne des solutions.`)]),
        calcul(l, [
          ligne("\\cos x=0\\implies \\sin^{2}x=1", "formule fondamentale"),
          ligne(e.cosNulSolutions ? "0=0" : `${e.aHomogene}\\cdot 1=0`, e.cosNulSolutions ? "chaque terme contient cos x : vrai" : "impossible"),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Diviser par cos² x sans vérifier ce cas.")]),
      ];
    case "poser":
      return [
        utilise(l, [t(e.variante === "homogene" ? "On divise par cos² x et on pose t = tan x." : "On n'écrit plus qu'une seule fonction (sin² x + cos² x = 1, cos 2x = 2 cos² x − 1 = 1 − 2 sin² x), puis on pose t.")]),
        calcul(l, [ligne(e.equationL, "équation de départ"), ...e.lignesPoser.map(([a, b]) => ligne(a, b))]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.variante === "homogene" ? "Diviser par sin² x : on obtiendrait une équation en 1 ⁄ tan x." : "Remplacer sin² x par 1 + cos² x, ou cos 2x par 2 cos² x.")]),
      ];
    case "racines": {
      const lignes = e.racines.length === 1 ? [ligne(e.polyTL, "premier degré"), ligne(`t=${e.racines[0].l}`, "on isole t")] : [ligne(e.polyTL, "second degré"), ligne(`t_1=${e.racines[0].l}\\quad\\text{et}\\quad t_2=${e.racines[1].l}`, "discriminant ou factorisation")];
      return [utilise(l, [t("On résout l'équation en t.")]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t("Oublier une racine, ou écarter trop tôt une valeur hors de [−1 ; 1].")])];
    }
    case "solutions": {
      const rejets = e.variante === "secondDegre" ? e.racines.filter((r) => Math.abs(r.v) > 1).map((r) => ligne(`${e.tL}=${r.l}`, "impossible : hors de [−1 ; 1]")) : [];
      const lignes = [
        ...rejets,
        ...e.elementaires.map((el) => ligne(`${elementaireL(el)}\\iff x${resoudreElementaire(el).every((s) => s.exacte) ? "=" : "\\approx"}${seriesL(resoudreElementaire(el))}`, el.fn === "tan" ? "une série, période π" : "formule du cours")),
      ];
      return [
        utilise(l, [t("On résout chaque équation simple (deux séries pour sin et cos, une seule pour tan ou pour ±1), puis on réunit les séries.")]),
        calcul(l, lignes),
        resultat(l, [latex(solutionsL(e))]),
        piege(l, [t(e.variante === "secondDegre" ? "Garder une valeur de t hors de [−1 ; 1]." : e.variante === "homogene" && e.cosNulSolutions ? "Oublier les solutions de cos x = 0." : "Oublier une des séries de solutions.")]),
      ];
    }
  }
}

export function correctionDetailleeEF(e: E): EtapeCorrection[] {
  return phasesEF(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
