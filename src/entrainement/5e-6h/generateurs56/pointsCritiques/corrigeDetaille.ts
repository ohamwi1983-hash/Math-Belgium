import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExercicePoints, PointCritique } from "./index";
import { fp } from "./index";
import { COURS_6, COURS_8, COURS_9, NATURE_T, listeL, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen105`, une lettre par écran.
 */

const t = texte;

type E = ExercicePoints;

const signe = (x: number) => (x > 0 ? "+" : "-");

/** Signe de f′ juste avant ⁄ après un réel critique, et pourquoi c'est cette nature. */
function ligneNature(e: E, pc: PointCritique) {
  const h = 1e-3;
  const g = fp(e, pc.v - h);
  const d = fp(e, pc.v + h);
  const jus = pc.nul
    ? `f′ ${signe(g)} avant, ${signe(d)} après : ${NATURE_T[pc.nature]}`
    : pc.nature === "anguleux"
      ? "pentes finies différentes à gauche et à droite"
      : pc.nature === "rebroussement"
        ? "pentes infinies de signes contraires"
        : "pente infinie de même signe des deux côtés";
  return ligne(pc.nul ? `f'(${pc.l}-h)${g > 0 ? ">" : "<"}0\\ \\text{ et }\\ f'(${pc.l}+h)${d > 0 ? ">" : "<"}0` : `\\lim\\limits_{x\\to ${pc.l}}\\left|f'(x)\\right|${pc.nature === "anguleux" ? "\\neq +\\infty" : "=+\\infty"}`, jus);
}

export function correctionDetailleePoints(e: E): EtapeCorrection[] {
  const a: EtapeCorrection[] = [
    utilise("a", [t("Dérivées usuelles, règles de calcul et règle de la chaîne (points 3 à 5).")]),
    calcul("a", [ligne(`f'(x)=${e.fpL}`, "on dérive"), ...(e.fpFactL ? [ligne(`f'(x)=${e.fpFactL}`, "on factorise")] : [])]),
    resultat("a", reponse(e, "deriveeF")),
    piege("a", [t("Oublier la dérivée de l'intérieur d'une racine ou d'une puissance (règle de la chaîne).")]),
  ];
  if (e.variante === "concavite") {
    return [
      ...a,
      utilise("b", [t(`La dérivée seconde ${COURS_9} est la dérivée de f′.`)]),
      calcul("b", [ligne(`f''(x)=${e.fsecL}`, "on dérive f′")]),
      resultat("b", reponse(e, "deriveeSeconde")),
      piege("b", [t("Donner f′ au lieu de f″ : il faut dériver deux fois.")]),
      utilise("c", [t(`Point d'inflexion ${COURS_9} : f″ s'annule en changeant de signe (la concavité change de sens).`)]),
      calcul(
        "c",
        e.inflexions.length === 0
          ? [ligne(`f''(x)=0\\iff x=${e.params[1]}`, "zéro de f″ (un carré)"), ligne(`f''(${e.params[1]}-h)\\cdot f''(${e.params[1]}+h)>0`, "f″ ne change pas de signe : pas de point d'inflexion")]
          : [ligne(`f''(x)=0\\iff ${listeL(e.inflexions).replace(/\\ ;\\ /g, "\\ \\text{ ou }\\ ")}`, "zéros de f″"), ...e.inflexions.map((i) => ligne(`f''(${i.l}-h)\\cdot f''(${i.l}+h)<0`, "f″ change de signe"))],
      ),
      resultat("c", reponse(e, "inflexions")),
      piege("c", [t("Croire que f″(a) = 0 suffit : il faut aussi un changement de signe (contre-exemple : (x − r)⁴).")]),
    ];
  }
  const nonNul = e.points.filter((p) => !p.nul);
  return [
    ...a,
    utilise("b", [t(`Réel critique ${COURS_8} : réel intérieur au domaine où f′ s'annule ou n'existe pas.`)]),
    calcul("b", [
      ...(e.points.some((p) => p.nul) ? [ligne(`f'(x)=0\\iff ${listeL(e.points.filter((p) => p.nul)).replace(/x_\{\d\}/g, "x").replace(/\\ ;\\ /g, "\\ \\text{ ou }\\ ")}`, "zéros de f′")] : []),
      ...(nonNul.length ? [ligne(`f'(x)\\ \\text{n'existe pas pour}\\ ${nonNul.map((p) => `x=${p.l}`).join("\\ \\text{ ou }\\ ")}`, "dénominateur nul, dans le domaine")] : []),
      ...e.pieges.map((pg) => ligne(`${pg.l}\\notin\\ ${pg.raison === "horsDomaine" ? "\\operatorname{dom}f" : "\\text{intérieur du domaine}"}`, pg.raison === "horsDomaine" ? "hors du domaine : pas critique" : "borne : pas un réel intérieur")),
    ]),
    resultat("b", reponse(e, "critiques")),
    piege("b", [t(nonNul.length ? "Oublier les réels où f′ n'existe pas (dénominateur nul)." : e.pieges.length ? "Garder un réel qui n'est pas dans le domaine." : "Oublier un zéro de f′.")]),
    utilise("c", [t(`Nature ${COURS_8} : si f′ change de signe, extremum ; sinon, inflexion à tangente horizontale. Point non dérivable ${COURS_6} : anguleux, rebroussement ou tangente verticale.`)]),
    calcul("c", e.points.map((pc) => ligneNature(e, pc))),
    resultat("c", reponse(e, "nature")),
    piege("c", [t(e.points.some((p) => p.nature === "inflexionH") ? "Conclure à un extremum dès que f′(a) = 0 : sans changement de signe, c'est une inflexion." : "Confondre maximum et minimum : f′ passe de + à − pour un maximum.")]),
  ];
}
