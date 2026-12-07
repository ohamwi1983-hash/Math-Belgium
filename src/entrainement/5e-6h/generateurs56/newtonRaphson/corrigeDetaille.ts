import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, lettreEtape, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceNewton } from "./index";
import type { PhaseNewton } from "./format";
import { COURS_13, egal6, n4, n6, phasesNewton, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen107`, une lettre par écran : dérivée, formule (démontrée à partir de
 * l'équation de la tangente), x₂, x₃, suite jusqu'à quatre décimales stables (ou cycle).
 */

const t = texte;
type E = ExerciceNewton;

/** « x_{2}=3-\dfrac{16}{25}=2{,}36 » à partir de x. */
function lignesPas(e: E, i: number, x: number) {
  const fx = e.f(x);
  const fpx = e.fp(x);
  const y = x - fx / fpx;
  const xL = n6(x);
  return [
    ligne(`f(${xL})${egal6(fx)}${n6(fx)}`, e.trig ? "on remplace x (mode radian)" : "on remplace x"),
    ligne(`f'(${xL})${egal6(fpx)}${n6(fpx)}`, "dans la dérivée"),
    ligne(`x_{${i + 1}}=${xL}-\\dfrac{${n6(fx)}}{${n6(fpx)}}${egal6(y)}${n6(y)}`, "formule de Newton-Raphson"),
  ];
}

function etape(e: E, p: PhaseNewton, l: string): EtapeCorrection[] {
  switch (p) {
    case "derivee":
      return [
        utilise(l, [t(e.trig ? "On dérive terme par terme : (sin x)′ = cos x et (cos x)′ = −sin x." : "On dérive terme par terme : (xⁿ)′ = n xⁿ⁻¹, et la dérivée d'une constante est 0.")]),
        calcul(l, [ligne(`f(x)=${e.fL}`, "la fonction"), ligne(`f'(x)=${e.fpL}`, "sa dérivée")]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.trig ? "Oublier le signe moins de la dérivée de cos x." : "Garder la constante dans la dérivée.")]),
      ];
    case "formule":
      return [
        utilise(l, [t(`Méthode de Newton-Raphson ${COURS_13} : on remplace le graphique par sa tangente au point d'abscisse xₙ et on cherche où elle coupe l'axe des abscisses.`)]),
        calcul(l, [
          ligne("y=f(x_{n})+f'(x_{n})(x-x_{n})", "équation de la tangente"),
          ligne("0=f(x_{n})+f'(x_{n})(x-x_{n})", "elle coupe l'axe quand y = 0"),
          ligne("x-x_{n}=-\\dfrac{f(x_{n})}{f'(x_{n})}", "on divise par f′(xₙ), qui n'est pas nul"),
          ligne("x_{n+1}=x_{n}-\\dfrac{f(x_{n})}{f'(x_{n})}", "ce point est le nombre suivant"),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Retenir x − f′(x) ⁄ f(x) : c'est l'inverse, et la suite ne s'approche plus du zéro.")]),
      ];
    case "x2":
      return [
        utilise(l, [t("On applique la formule une fois, à partir de x₁.")]),
        calcul(l, lignesPas(e, 1, e.x1)),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.trig ? "Calculer en degrés : les angles sont en radians." : "Se tromper de signe en divisant par un nombre négatif.")]),
      ];
    case "x3":
      return [
        utilise(l, [t("On recommence à partir de x₂, en gardant toutes ses décimales dans la calculatrice.")]),
        calcul(l, lignesPas(e, 2, e.x2)),
        resultat(l, reponse(e, p)),
        piege(l, [t("Repartir de x₁ au lieu de x₂, ou arrondir x₂ trop tôt.")]),
      ];
    case "zero": {
      const lignes = e.suite.slice(3).map((x, k) => ligne(`x_{${k + 4}}\\approx ${nbL8(x)}`, k === e.suite.length - 4 ? "les quatre premières décimales ne changent plus" : "même calcul"));
      return [
        utilise(l, [t("On répète le calcul (touche Ans) jusqu'à ce que deux valeurs successives aient les mêmes quatre premières décimales.")]),
        calcul(l, [ligne(`x_{3}\\approx ${nbL8(e.suite[2])}`, "trouvé à l'étape précédente"), ...lignes]),
        resultat(l, reponse(e, p)),
        verification(l, [t("Contrôle : "), latex(`f(${n4(e.zero)})\\approx ${nbE(e.f(Number(e.zero.toFixed(4))))}`), t(", presque 0.")]),
        piege(l, [t("S'arrêter après x₃ : la valeur n'a pas encore quatre décimales stables.")]),
      ];
    }
    case "conclusion":
      return [
        utilise(l, [t("La méthode ne converge pas toujours : si la suite revient à une valeur déjà obtenue, elle tourne en rond.")]),
        calcul(l, [
          ligne(`x_{3}=${n6(e.x3)}=x_{1}`, "on retrouve le départ"),
          ligne(`f(${n6(e.x1)})=${e.f(e.x1)}\\neq 0`, "x₁ n'est pas un zéro"),
          ligne(`x_{4}=x_{2}=${n6(e.x2)}`, "puis x₅ = x₁, et ainsi de suite"),
        ]),
        resultat(l, reponse(e, p)),
        verification(l, [t("Le seul zéro réel de f vaut environ "), latex(n4(e.zero)), t(" : on le trouve en partant d'un autre x₁, par exemple tout près de lui.")]),
        piege(l, [t("Conclure que x₁ ou x₂ est un zéro, ou que f n'en a pas : c'est la méthode qui échoue depuis ce départ.")]),
      ];
  }
}

/** Huit décimales (comme le tableau de l'exercice 20). */
function nbL8(x: number): string {
  return n6(x) === n6(Number(x.toFixed(8))) && Math.abs(x - Number(x.toFixed(6))) < 1e-12 ? n6(x) : x.toFixed(8).replace(".", "{,}").replace(/^-/, "-");
}
/** Petit nombre : décimal à deux chiffres significatifs, ou écriture 10^{…}. */
function nbE(x: number): string {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -4) return x.toFixed(Math.max(0, 1 - e)).replace(".", "{,}");
  const m = x / 10 ** e;
  return `${m.toFixed(1).replace(".", "{,}")}\\cdot 10^{${e}}`;
}

export function correctionDetailleeNewton(e: E): EtapeCorrection[] {
  return phasesNewton(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
