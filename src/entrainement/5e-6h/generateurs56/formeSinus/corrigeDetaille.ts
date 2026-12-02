import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceFormeSinus } from "./index";
import { decalageVariante } from "./index";
import { argDonneL, argX0Rat, COURS_6, COURS_8, departEnX0L, expressionDonneeL, fDeVL, finBL, formeL, phiBrutL, reductionNecessaire, reponse, sinX0L, valeurX0L } from "./format";
import { piL, produitL, pulsationL, ratL, termePiL } from "../communOndes/outilsOndes";

/**
 * Corrigé détaillé « comme au tableau » de `56gen47` (cours, points 6 et 8), une lettre par écran :
 * a) amplitude et décalage vertical ; b) égalité des angles associés (ou distributivité) ; c) ω et φ, φ ramené
 * dans ]−π ; π] ; d) vérification en un point, avec les deux expressions.
 */

const t = texte;
const f = latex;
type E = ExerciceFormeSinus;

const nomF = (e: E) => (e.variante === "grandeRoue" ? "h" : "f");

export function correctionDetailleeFormeSinus(e: E): EtapeCorrection[] {
  const F = fDeVL(e);
  const negatif = e.variante === "moinsCosinus" || e.variante === "moinsSinus" || e.variante === "grandeRoue";

  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`Dans A sin(ωx + φ) + b, l'amplitude A est positive et b est le terme constant ${COURS_8}.`)]),
    calcul("a", [
      ligne(`${F}=${expressionDonneeL(e)}`, negatif ? "le coefficient devant la fonction est négatif" : "expression de départ"),
      ligne(`A=${e.A}\\qquad b=${e.b}`, negatif ? "A est sa valeur absolue" : "coefficient et terme constant"),
    ]),
    resultat("a", reponse(e, "amplitude")),
    piege("a", negatif ? [t("Prendre "), f(`A=-${e.A}`), t(" : la forme demandée a une amplitude positive, le signe « − » passe dans l'angle.")] : [t("Confondre "), f("A"), t(" et "), f("b"), t(".")]),
  ];

  const lignesB: LigneCalcul[] = [];
  if (e.variante === "factorisee") {
    const w = ratL({ n: e.omega.n, d: e.omega.d });
    lignesB.push(ligne(`${w}\\left(x${termePiL({ n: -e.h.n, d: e.h.d })}\\right)=${produitL(e.omega, "x")}${termePiL(e.phiBrut)}`, "on distribue ω"));
  } else {
    const u = argDonneL(e);
    if (e.variante === "cosinus") lignesB.push(ligne(`\\cos\\left(${u}\\right)=\\sin\\left(${u}+\\dfrac{\\pi}{2}\\right)`, [t("avec "), f(`u=${u}`)]));
    else if (e.variante === "moinsSinus") lignesB.push(ligne(`-\\sin\\left(${u}\\right)=\\sin\\left(${u}+\\pi\\right)`, [t("avec "), f(`u=${u}`)]));
    else lignesB.push(ligne(`-\\cos\\left(${u}\\right)=\\sin\\left(${u}-\\dfrac{\\pi}{2}\\right)`, [t("avec "), f(`u=${u}`)]));
  }
  const etapeB: EtapeCorrection[] = [
    utilise(
      "b",
      e.variante === "factorisee"
        ? [t("Le sinus multiplie toute la parenthèse : on distribue ω pour obtenir un argument « ωx + φ ».")]
        : [t(`Angles associés ${COURS_6} : `), f(e.variante === "cosinus" ? "\\cos u=\\sin\\left(u+\\dfrac{\\pi}{2}\\right)" : e.variante === "moinsSinus" ? "-\\sin u=\\sin(u+\\pi)" : "-\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)"), t(".")],
    ),
    calcul("b", lignesB),
    resultat("b", reponse(e, "identite")),
    verification("b", e.variante === "factorisee" ? [t("En redéveloppant, on retrouve bien l'argument de départ.")] : [t("En "), f("u=0"), t(" : "), f(e.variante === "cosinus" ? "\\cos 0=1=\\sin\\dfrac{\\pi}{2}" : e.variante === "moinsSinus" ? "-\\sin 0=0=\\sin\\pi" : "-\\cos 0=-1=\\sin\\left(-\\dfrac{\\pi}{2}\\right)"), t(".")]),
    piege("b", e.variante === "factorisee" ? [t("Oublier de multiplier "), f("h"), t(" par "), f("\\omega"), t(".")] : [t("Écrire "), f("\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)"), t(" : en "), f("u=0"), t(", le membre de droite vaut −1.")]),
  ];

  const lignesC: LigneCalcul[] = [];
  if (e.variante === "factorisee") lignesC.push(ligne(`\\varphi=-${ratL({ n: e.omega.n, d: e.omega.d })}\\cdot\\left(${piL(e.h)}\\right)=${phiBrutL(e)}`, "φ = −ωh"));
  else lignesC.push(ligne(`\\varphi=${piL(e.psi)}${termePiL(decalageVariante(e.variante))}=${phiBrutL(e)}`, "angle de départ plus le décalage"));
  if (reductionNecessaire(e)) lignesC.push(ligne(`\\varphi=${phiBrutL(e)}${e.phiBrut.n > 0 ? "-2\\pi" : "+2\\pi"}=${piL(e.phi)}`, "on ramène dans ]−π ; π]"));
  lignesC.push(ligne(`${F}=${formeL(e)}`, "forme demandée"));
  const etapeC: EtapeCorrection[] = [
    utilise("c", [t("La pulsation est le coefficient de la variable ; le déphasage est l'angle ajouté, ramené dans "), f("\\left]-\\pi\\,;\\pi\\right]"), t(" grâce à "), f("\\sin(u\\pm 2\\pi)=\\sin u"), t(".")]),
    calcul("c", [ligne(`\\omega=${pulsationL(e.omega)}`, "coefficient de " + e.v), ...lignesC]),
    resultat("c", reponse(e, "phase")),
    piege("c", reductionNecessaire(e) ? [t("Laisser "), f(`\\varphi=${phiBrutL(e)}`), t(" : c'est juste à un tour près, mais pas dans l'intervalle demandé.")] : [t("Oublier le décalage de l'égalité des angles associés.")]),
  ];

  const x0 = e.x0;
  const argX0 = argX0Rat(e);
  const etapeD: EtapeCorrection[] = [
    utilise("d", [t("Une même fonction donne la même valeur en tout point : on calcule "), f(`${nomF(e)}(${x0})`), t(" avec les deux expressions.")]),
    calcul("d", [
      ligne(`${nomF(e)}(${x0})=${departEnX0L(e)}=${valeurX0L(e)}`, "expression de départ"),
      ligne(`${nomF(e)}(${x0})=${e.A === 1 ? "" : e.A}\\sin\\left(${e.variante === "grandeRoue" ? `\\dfrac{\\pi\\cdot ${x0}}{${e.D}}${termePiL(e.phi)}` : piL(e.phi)}\\right)${finBL(e.b)}=${e.A === 1 ? "" : `${e.A}\\cdot`}\\left(${sinX0L(e)}\\right)${finBL(e.b)}`, [t("forme sinus, angle "), f(piL(argX0))]),
    ]),
    resultat("d", reponse(e, "verifier")),
    verification("d", [t("Les deux calculs donnent "), f(valeurX0L(e)), t(" : l'écriture est cohérente.")]),
    piege("d", [t("Une seule valeur égale ne prouve pas l'égalité des fonctions, mais une valeur différente prouve une erreur.")]),
  ];
  return [...etapeA, ...etapeB, ...etapeC, ...etapeD];
}
