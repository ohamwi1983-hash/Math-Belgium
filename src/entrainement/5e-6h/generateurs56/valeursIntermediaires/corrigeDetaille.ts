import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { parN } from "../communContinuite";
import type { ExerciceTVI } from "./index";
import { existe } from "./index";
import type { PhaseTVI } from "./format";
import { COURS_3, COURS_5, fMoinsK, intervalleL, ouvertL, phasesTVI, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen78`, une lettre par écran : (se ramener à un zéro,) images aux bornes,
 * continuité sur [a ; b], signe du produit, conclusion par le théorème de Bolzano (cours, point 5).
 */

const t = texte;
type E = ExerciceTVI;

function etape(e: E, p: PhaseTVI, l: string): EtapeCorrection[] {
  const n = e.nom;
  switch (p) {
    case "transformer":
      return e.variante === "valeurK"
        ? [
            utilise(l, [t("Bolzano parle des zéros d'une fonction : on passe tout dans un seul membre.")]),
            calcul(l, [ligne(`f(x)=${e.k}\\iff ${fMoinsK(e.k)}=0`, `on ${e.k > 0 ? "retire" : "ajoute"} ${Math.abs(e.k)}`), ligne(`g(x)=${fMoinsK(e.k)}=${e.hL}`, "la fonction étudiée")]),
            resultat(l, reponse(e, p)),
            piege(l, [t("Étudier les zéros de f au lieu de ceux de f − k.")]),
          ]
        : [
            utilise(l, [t("Les graphiques se coupent en x = c exactement quand f(c) = g(c), c'est-à-dire f(c) − g(c) = 0.")]),
            calcul(l, [ligne("f(x)=g(x)\\iff f(x)-g(x)=0", "on retire g(x)"), ligne(`h(x)=\\left(${e.fL}\\right)-\\left(${e.gL}\\right)=${e.hL}`, "on réduit")]),
            resultat(l, reponse(e, p)),
            piege(l, [t("Oublier de changer les signes de tous les termes de g en les retirant.")]),
          ];
    case "images":
      return [
        utilise(l, [t("On remplace x par chaque borne de l'intervalle.")]),
        calcul(l, [ligne(`${n}(${e.a})=${e.calculA}=${e.ha}`, "borne de gauche"), ligne(`${n}(${e.b})=${e.calculB}=${e.hb}`, "borne de droite")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Se tromper de signe sur une puissance d'un nombre négatif.")]),
      ];
    case "hypothese":
      return [
        utilise(l, [t(e.continue ? `Un polynôme est continu sur ℝ ${COURS_3}, donc sur tout intervalle.` : "Une fonction n'est pas continue en un réel où elle n'est pas définie, ni en un réel où son graphique fait un saut.")]),
        calcul(
          l,
          e.continue
            ? [ligne(`${n}(x)=${e.hL}`, "c'est un polynôme")]
            : e.forme === "quotient"
              ? [ligne(`${e.a}<${e.d}<${e.b}`, "le dénominateur s'annule en un réel de l'intervalle"), ligne(`${e.d}\\notin\\operatorname{dom}f`, "f n'est pas continue en ce réel")]
              : [ligne(`\\lim\\limits_{x\\to ${e.d}^{-}}f(x)=${Math.round(e.valeur(e.d - 1e-9))}\\neq f(${e.d})=${e.valeur(e.d)}`, "le graphique fait un saut")],
        ),
        resultat(l, reponse(e, p)),
        piege(l, [t("Appliquer le théorème sans vérifier la continuité sur tout l'intervalle fermé.")]),
      ];
    case "signe":
      return [
        utilise(l, [t("Règle des signes d'un produit.")]),
        calcul(l, [ligne(`${n}(${e.a})\\cdot ${n}(${e.b})=${parN(e.ha)}\\cdot ${parN(e.hb)}=${e.ha * e.hb}`, e.ha * e.hb < 0 ? "signes contraires" : "même signe")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Conclure sur un seul signe au lieu du produit.")]),
      ];
    case "conclusion":
      return [
        utilise(l, [t(`Théorème de Bolzano ${COURS_5} : si ${n} est continue sur [a ; b] et si ${n}(a) · ${n}(b) < 0, alors ${n} a au moins un zéro dans ]a ; b[. Il ne dit rien si une hypothèse manque.`)]),
        calcul(l, [
          e.continue ? ligne(`${n}(x)=${e.hL}`, "polynôme, continu sur [a ; b] : hypothèse 1 vérifiée") : ligne(`${e.d}\\in ${intervalleL(e)}`, "f n'est pas continue en ce réel : hypothèse 1 non vérifiée"),
          ligne(`${n}(${e.a})\\cdot ${n}(${e.b})${e.ha * e.hb < 0 ? "<" : ">"}0`, e.ha * e.hb < 0 ? "hypothèse 2 vérifiée" : "hypothèse 2 non vérifiée"),
          ...(existe(e) ? [ligne(`\\exists\\, c\\in ${ouvertL(e)} : ${n}(c)=0`, "conclusion du théorème")] : []),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, existe(e) ? [t("Affirmer qu'il n'y a qu'un seul zéro : le théorème donne « au moins un ».")] : [t("Conclure qu'il n'y a aucun zéro : le théorème ne dit simplement rien.")]),
      ];
  }
}

export function correctionDetailleeTVI(e: E): EtapeCorrection[] {
  return phasesTVI(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
