import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceDiscussion, ExerciceRacine, ExerciceRationnelle } from "./index";
import { valeurF } from "./index";
import { COURS_10, COURS_8, autreSigneL, casStrictL, denominateurFactoriseL, denominateurL, denRacineL, ensembleFIL, limFIL, limFL, numerateurEnAL, numRacineL, r0L, reponse } from "./format";
import { coefDevantL, facteurL, latexF } from "../communLimitesCalcul/outils";
import { nbL } from "../../commun56/lecture56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen72`, une lettre par écran.
 * rationnelle : a) valeur critique ; b) limite pour r = r₀ ; c) r > r₀ ; d) r < r₀.
 * racine : a) valeurs de r qui donnent 0 ⁄ 0 ; b) limite dans ce cas (deux expressions conjuguées) ; c) r = 0 et l'autre signe.
 */

const t = texte;
const f = latex;
type E = ExerciceDiscussion;

const signeL = (s: number) => (s > 0 ? "+" : "-");

function corrigeRationnelle(e: ExerciceRationnelle): EtapeCorrection[] {
  const sNumGrand = -Math.sign(e.q);
  const sDroite = Math.sign(e.a - e.b);
  const facteurB = e.b === 0 ? "x" : `(${facteurL(e.b)})`;
  const etape = (lettre: "c" | "d", grand: boolean): EtapeCorrection[] => {
    const sNum = grand ? sNumGrand : -sNumGrand;
    const l = grand ? e.plusGrand : e.plusPetit;
    const cond = `r${grand ? ">" : "<"}${r0L(e)}`;
    return [
      utilise(lettre, [t(`Forme « nombre non nul ⁄ 0 » ${COURS_8} : la limite est infinie, avec la règle des signes.`)]),
      calcul(lettre, [
        ligne(`${numerateurEnAL(e)}${sNum > 0 ? ">" : "<"}0`, [t("numérateur en "), f(`x=${e.a}`), t(", pour "), f(cond)]),
        ligne(`${limFL(e, "^{-}")}=\\dfrac{${sNum > 0 ? "+" : "-"}}{0^{${signeL(-sDroite)}}}=${l[0].l}`, [t("à gauche, "), f(denominateurFactoriseL(e)), t(" est du signe de "), f(`${-sDroite}`)]),
        ligne(`${limFL(e, "^{+}")}=\\dfrac{${sNum > 0 ? "+" : "-"}}{0^{${signeL(sDroite)}}}=${l[1].l}`, [t("à droite, du signe de "), f(`${sDroite}`)]),
      ]),
      resultat(lettre, reponse(e, grand ? "plusGrand" : "plusPetit")),
      piege(lettre, [t("Oublier que le signe du numérateur dépend de "), f("r"), t(" : il change quand "), f("r"), t(" passe par "), f(r0L(e)), t(".")]),
    ];
  };
  return [
    utilise("a", [t(`En un réel où le dénominateur s'annule : si le numérateur s'annule aussi, c'est la forme indéterminée 0 ⁄ 0 ; sinon, « nombre ⁄ 0 » ${COURS_8}.`)]),
    calcul("a", [
      ligne(`${denominateurL(e)}=${denominateurFactoriseL(e)}`, [t("le dénominateur s'annule en "), f(`x=${e.a}`)]),
      ligne(`${numerateurEnAL(e)}=0`, [t("numérateur nul en "), f(`x=${e.a}`)]),
      ligne(`r=${r0L(e)}`, "on isole r"),
    ]),
    resultat("a", reponse(e, "critique")),
    piege("a", [t("Résoudre l'équation en "), f("x"), t(" au lieu de l'équation en "), f("r"), t(".")]),
    utilise("b", [t("Forme 0 ⁄ 0 : on factorise le numérateur, on simplifie par "), f(facteurL(e.a)), t(", puis on remplace "), f("x"), t(".")]),
    calcul("b", [
      ligne(`${coefDevantL(e.p)}x${e.p * e.a > 0 ? "-" : "+"}${Math.abs(e.p * e.a)}=${e.p === 1 ? "" : e.p}(${facteurL(e.a)})`, [t("numérateur pour "), f(`r=${r0L(e)}`)]),
      ligne(`f(x)=\\dfrac{${e.p === 1 ? "" : e.p}(${facteurL(e.a)})}{${denominateurFactoriseL(e)}}=\\dfrac{${e.p}}{${e.c === 1 ? facteurL(e.b) : `${e.c}${facteurB}`}}`, [t("on simplifie, "), f(`x\\neq ${e.a}`)]),
      ligne(`${limFL(e)}=\\dfrac{${e.p}}{${e.c === 1 ? `${e.a - e.b}` : `${e.c}\\cdot${e.a - e.b < 0 ? `(${e.a - e.b})` : e.a - e.b}`}}=${latexF(e.limCritique)}`, [t("on remplace "), f("x"), t(" par "), f(`${e.a}`)]),
    ]),
    resultat("b", reponse(e, "casCritique")),
    verification("b", [t("Contrôle : "), f(`f(${e.a}{,}001)\\approx ${nbL(valeurF(e, e.a + 0.001, e.r0.n / e.r0.d), 3)}`), t(" pour "), f(`r=${r0L(e)}`), t(".")]),
    piege("b", [t("Conclure « ±∞ » sans voir que c'est une forme 0 ⁄ 0.")]),
    ...etape("c", true),
    ...etape("d", false),
  ];
}

function corrigeRacine(e: ExerciceRacine): EtapeCorrection[] {
  const m2 = e.m * e.m;
  const conjN = e.sN > 0 ? `\\sqrt{x^{2}+r^{2}}-r` : `r+\\sqrt{x^{2}+r^{2}}`;
  const conjD = `\\sqrt{x^{2}+${m2}}+${e.m}`;
  const numTransforme = `${e.sN > 0 ? "" : "-"}\\dfrac{x^{2}}{${conjN}}`;
  const denTransforme = `${e.sD > 0 ? "" : "-"}\\dfrac{x^{2}}{${conjD}}`;
  const signe = e.sN * e.sD;
  const absR = e.sN > 0 ? "-r" : "r";
  return [
    utilise("a", [t("Pour tout réel "), f("r"), t(", "), f("\\sqrt{r^{2}}=|r|"), t(" : "), f("|r|=r"), t(" si "), f("r\\geqslant 0"), t(", "), f("|r|=-r"), t(" si "), f("r<0"), t(".")]),
    calcul("a", [
      ligne(`${denRacineL(e)}=${e.sD > 0 ? `-${e.m}+${e.m}` : `${e.m}-${e.m}`}=0`, [t("dénominateur en "), f("x=0")]),
      ligne(`${numRacineL(e).replace("x^{2}+", "")}=r${e.sN > 0 ? "+" : "-"}|r|`, [t("numérateur en "), f("x=0")]),
      ligne(`r${e.sN > 0 ? "+" : "-"}|r|=0\\iff ${ensembleFIL(e)}`, e.sN > 0 ? "|r| = −r exactement quand r ⩽ 0" : "|r| = r exactement quand r ⩾ 0"),
    ]),
    resultat("a", reponse(e, "formeFI")),
    piege("a", [t("Oublier "), f("r=0"), t(", ou écrire "), f("\\sqrt{r^{2}}=r"), t(" pour tous les "), f("r"), t(".")]),
    utilise("b", [t(`Forme 0 ⁄ 0 avec des racines : on multiplie numérateur et dénominateur par leurs expressions conjuguées ${COURS_10}, grâce à `), f("(A-B)(A+B)=A^{2}-B^{2}"), t(".")]),
    calcul("b", [
      ligne(`${numRacineL(e)}=${numTransforme}`, "conjuguée du numérateur"),
      ligne(`${denRacineL(e)}=${denTransforme}`, "conjuguée du dénominateur"),
      ligne(`f(x)=${signe < 0 ? "-" : ""}\\dfrac{${conjD}}{${conjN}}`, [t("on simplifie par "), f("x^{2}"), t(", "), f("x\\neq 0")]),
      ligne(`${limFL(e)}=${signe < 0 ? "-" : ""}\\dfrac{${2 * e.m}}{${e.sN > 0 ? "-r+|r|" : "r+|r|"}}=${signe < 0 ? "-" : ""}\\dfrac{${2 * e.m}}{${e.sN > 0 ? "-2r" : "2r"}}`, [t("pour "), f(casStrictL(e)), t(", "), f(`|r|=${absR}`)]),
      ligne(`=${limFIL(e)}`, "on simplifie par 2"),
    ]),
    resultat("b", reponse(e, "casFI")),
    verification("b", [t("Contrôle avec "), f(`r=${e.sN > 0 ? -2 : 2}`), t(" : "), f(`f(0{,}001)\\approx ${nbL(valeurF(e, 0.001, e.sN > 0 ? -2 : 2), 3)}`), t(" et "), f(`${limFIL(e).replace("{r}", `{${e.sN > 0 ? "(-2)" : "2"}}`)}=${nbL((-e.sD * e.m) / (e.sN > 0 ? -2 : 2), 3)}`), t(".")]),
    piege("b", e.sN > 0 ? [t("Écrire "), f("\\sqrt{r^{2}}=r"), t(" alors que "), f("r<0"), t(" : on se trompe de signe.")] : [t("Ne multiplier que le numérateur par son expression conjuguée : le dénominateur reste alors « 0 ».")]),
    utilise("c", [t("Forme « nombre ⁄ 0 » ou forme 0 ⁄ 0 dont le numérateur tend vers 0 moins vite que le dénominateur : la limite est infinie ; son signe vient des signes du numérateur et du dénominateur.")]),
    calcul("c", [
      ligne(`\\lim\\limits_{x\\to 0}\\left(${denRacineL(e)}\\right)=0^{${signeL(e.sD)}}`, [t("car "), f(`\\sqrt{x^{2}+${m2}}\\geqslant ${e.m}`)]),
      ligne(`f(x)=\\dfrac{${e.sN > 0 ? "" : "-"}|x|}{${denRacineL(e)}}=${signe < 0 ? "-" : ""}\\dfrac{${conjD}}{|x|}`, [t("pour "), f("r=0"), t(" ; "), f(`\\to ${e.limAutre.l}`)]),
      ligne(`${limFL(e)}=\\dfrac{2r}{0^{${signeL(e.sD)}}}=${e.limAutre.l}`, [t("pour "), f(autreSigneL(e)), t(", "), f(`2r${e.sN > 0 ? ">" : "<"}0`)]),
    ]),
    resultat("c", reponse(e, "autres")),
    piege("c", [t("Se tromper sur le signe du dénominateur : "), f(denRacineL(e)), t(` est toujours ${e.sD > 0 ? "positif" : "négatif"} (ou nul).`)]),
  ];
}

export function correctionDetailleeDiscussion(e: E): EtapeCorrection[] {
  return e.variante === "rationnelle" ? corrigeRationnelle(e) : corrigeRacine(e);
}
