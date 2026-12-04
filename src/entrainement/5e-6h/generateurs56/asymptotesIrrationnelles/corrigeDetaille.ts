import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { CoteAsymptote, ExerciceAffineRacine, ExerciceIrrationnelle, ExerciceQuotientRacine } from "./index";
import { valeurF } from "./index";
import { COURS_12, COURS_13, asymptoteL, facteursL, pL, radicandeL, reponse } from "./format";
import type { Fr56 } from "../communLimitesCalcul/outils";
import { coefDevantL, fr56, latexF, polyL, termeL } from "../communLimitesCalcul/outils";
import { nbL } from "../../commun56/lecture56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen74` (cours, points 12 et 13), une lettre par écran.
 * affineRacine : a) domaine ; b) limites en +∞ et −∞ séparées ; c), d) formules de Cauchy du côté (des côtés) sans AH.
 * quotientRacine : a) domaine ; b) asymptotes verticales (un seul côté) ; c) asymptotes horizontales (+∞ ≠ −∞).
 */

const t = texte;
const f = latex;
type E = ExerciceIrrationnelle;

const frP = (x: Fr56) => (x.n < 0 ? `\\left(${latexF(x)}\\right)` : latexF(x));
const termeFrac = (n: number, den: string) => (n === 0 ? "" : n > 0 ? `+\\dfrac{${n}}{${den}}` : `-\\dfrac{${-n}}{${den}}`);
const pm = (s: number) => (s > 0 ? "+" : "-");

function corrigeAffine(e: ExerciceAffineRacine): EtapeCorrection[] {
  const R = radicandeL(e);
  const sq = `\\sqrt{${R}}`;
  const cx = `${coefDevantL(e.c)}x`;
  const interieur = `${e.c * e.c}${termeFrac(e.d, "x")}${termeFrac(e.e, "x^{2}")}`;
  const demi = fr56(e.d, 2 * e.c);
  const num = polyL([e.d, e.e]);
  const debutBeta = e.beta === 0 ? "" : `${e.beta}`;
  const s = pm(e.s);

  const lignesA: LigneCalcul[] = e.racines
    ? [ligne(`${R}=${facteursL(e)}`, "on factorise le radicande"), ligne(`${R}\\geqslant 0\\iff x\\leqslant ${latexF(e.racines[0])}\\ \\text{ou}\\ x\\geqslant ${latexF(e.racines[1])}`, "un trinôme a le signe de son premier coefficient à l'extérieur des racines")]
    : [ligne(`\\Delta=${e.d < 0 ? `(${e.d})` : e.d}^{2}-4\\cdot ${e.c * e.c}\\cdot ${e.e}=${e.d * e.d - 4 * e.c * e.c * e.e}<0`, "discriminant du radicande"), ligne(`${R}>0`, "pour tout réel x : signe du premier coefficient")];

  function lignesLimite(sens: 1 | -1, cote: CoteAsymptote): LigneCalcul[] {
    const inf = sens > 0 ? "+\\infty" : "-\\infty";
    if (cote.m === 0) {
      const conj = sens > 0 ? `${sq}-${cx}` : `${sq}+${cx}`;
      const conjB = sens > 0 ? `${sq}+${cx}` : `${sq}-${cx}`;
      const limConj = fr56(sens * demi.n, demi.d);
      return [
        ligne(`f(x)=${debutBeta}${debutBeta === "" && e.s > 0 ? "" : s}\\left(${conj}\\right)`, [t("forme "), f("\\infty-\\infty"), t(" : on regroupe")]),
        ligne(`${conj}=\\dfrac{${num}}{${conjB}}`, "expression conjuguée"),
        ligne(`\\lim\\limits_{x\\to ${inf}}\\dfrac{${num}}{${conjB}}=${latexF(limConj)}`, [t("on divise par "), f("x"), t(" ; "), f(`\\dfrac{${sq}}{x}\\to ${sens > 0 ? e.c : -e.c}`)]),
        ligne(`\\lim\\limits_{x\\to ${inf}}f(x)=${e.beta}${s}${frP(limConj)}=${pL(cote.p)}`, "somme des limites"),
      ];
    }
    const absx = sens > 0 ? "x" : "-x";
    const inside = `${e.alpha === 0 ? (sens * e.s > 0 ? "" : "-") : `${e.alpha}${pm(sens * e.s)}`}\\sqrt{${interieur}}`;
    return [
      ligne(`${sq}=${absx}\\sqrt{${interieur}}`, [t("on met "), f("x^{2}"), t(" en évidence ; "), f(`|x|=${absx}`)]),
      ligne(`f(x)=x\\left(${inside}\\right)${termeL(e.beta)}`, [t("on met "), f("x"), t(" en évidence")]),
      ligne(`\\lim\\limits_{x\\to ${inf}}f(x)=${cote.limite.l}`, [t("la parenthèse tend vers "), f(`${cote.m}\\neq 0`)]),
    ];
  }

  function etapeCauchy(lettre: string, sens: 1 | -1, cote: CoteAsymptote): EtapeCorrection[] {
    const inf = sens > 0 ? "+\\infty" : "-\\infty";
    const conj = sens > 0 ? `${sq}-${cx}` : `${sq}+${cx}`;
    const limConj = fr56(sens * demi.n, demi.d);
    const mx = `${coefDevantL(cote.m)}x`;
    return [
      utilise(lettre, [t(`Formules de Cauchy ${COURS_12} : `), f(`m=\\lim\\limits_{x\\to ${inf}}\\dfrac{f(x)}{x}`), t(", puis "), f(`p=\\lim\\limits_{x\\to ${inf}}\\big(f(x)-mx\\big)`), t(" ; l'asymptote oblique est "), f("y=mx+p"), t(".")]),
      calcul(lettre, [
        ligne(`m=\\lim\\limits_{x\\to ${inf}}\\dfrac{f(x)}{x}=${e.alpha}${pm(sens * e.s)}${e.c}=${cote.m}`, [f(`\\dfrac{${sq}}{x}\\to ${sens > 0 ? e.c : -e.c}`), t(sens > 0 ? " (|x| = x)" : " (|x| = −x)")]),
        ligne(`f(x)-${mx.startsWith("-") ? `(${mx})` : mx}=${debutBeta}${debutBeta === "" && e.s > 0 ? "" : s}\\left(${conj}\\right)`, "on soustrait mx"),
        ligne(`\\lim\\limits_{x\\to ${inf}}\\left(${conj}\\right)=${latexF(limConj)}`, "expression conjuguée, puis division par x"),
        ligne(`p=${e.beta}${s}${frP(limConj)}=${pL(cote.p)}`, "somme des limites"),
      ]),
      resultat(lettre, reponse(e, sens > 0 ? "cauchyPlus" : "cauchyMoins")),
      verification(lettre, [t("Contrôle : "), f(`f(${sens * 1000})\\approx ${nbL(valeurF(e, sens * 1000), 3)}`), t(" et "), f(`${cote.m}\\cdot(${sens * 1000})${cote.p.n === 0 ? "" : `+${frP(cote.p)}`}=${nbL(cote.m * sens * 1000 + cote.p.n / cote.p.d, 3)}`), t(".")]),
      piege(lettre, [t("Calculer "), f("p"), t(" sans l'expression conjuguée : "), f(`\\sqrt{${R}}-${cx}`), t(" n'est pas « ∞ − ∞ = 0 ».")]),
    ];
  }

  const etapes: EtapeCorrection[] = [
    utilise("a", [t("Une racine carrée existe quand le radicande est positif ou nul.")]),
    calcul("a", lignesA),
    resultat("a", reponse(e, "domaine")),
    piege("a", [t("Exiger "), f("x\\geqslant 0"), t(" : c'est le radicande qui doit être positif.")]),
    utilise("b", [t(`Les limites en +∞ et en −∞ se calculent séparément ${COURS_13} : `), f("\\sqrt{x^{2}}=|x|"), t(", qui vaut "), f("x"), t(" en "), f("+\\infty"), t(" et "), f("-x"), t(" en "), f("-\\infty"), t(".")]),
    calcul("b", [...lignesLimite(1, e.plus), ...lignesLimite(-1, e.moins)]),
    resultat("b", reponse(e, "limites")),
    piege("b", [t("Donner la même réponse des deux côtés en oubliant que "), f("|x|=-x"), t(" en "), f("-\\infty"), t(".")]),
  ];
  const lettres = ["c", "d"];
  let i = 0;
  if (e.plus.m !== 0) etapes.push(...etapeCauchy(lettres[i++], 1, e.plus));
  if (e.moins.m !== 0) etapes.push(...etapeCauchy(lettres[i++], -1, e.moins));
  return etapes;
}

function corrigeQuotient(e: ExerciceQuotientRacine): EtapeCorrection[] {
  const k = e.k;
  const k2 = k * k;
  const numL = e.forme === "affine" ? polyL([e.alpha, e.beta]) : `${coefDevantL(e.alpha)}x+\\sqrt{x^{2}+${e.e}}`;
  const racineL = (n: number) => {
    const r = Math.round(Math.sqrt(n));
    return r * r === n ? `${r}` : `\\sqrt{${n}}`;
  };
  const valNum = (x: number, val: number) => {
    if (e.forme === "affine") return `${val}`;
    const ex = `${e.alpha * x}+${racineL(x * x + e.e)}`;
    return Number.isInteger(Math.round(val * 1e9) / 1e9) ? `${ex}=${Math.round(val)}` : `${ex}\\approx ${nbL(val, 2)}`;
  };
  const den = `\\sqrt{x^{2}-${k2}}`;
  const horiz: LigneCalcul[] =
    e.forme === "affine"
      ? [
          ligne(`f(x)=\\dfrac{x\\left(${e.alpha}${termeFrac(e.beta, "x")}\\right)}{|x|\\sqrt{1-\\dfrac{${k2}}{x^{2}}}}`, [t("on met "), f("x"), t(" et "), f("|x|"), t(" en évidence")]),
          ligne(`\\lim\\limits_{x\\to+\\infty}f(x)=\\dfrac{${e.alpha}}{1}=${pL(e.ahPlus)}`, [f("\\dfrac{x}{|x|}=1"), t(" pour x > 0")]),
          ligne(`\\lim\\limits_{x\\to-\\infty}f(x)=\\dfrac{${e.alpha}}{-1}=${pL(e.ahMoins)}`, [f("\\dfrac{x}{|x|}=-1"), t(" pour x < 0")]),
        ]
      : [
          ligne(`f(x)=\\dfrac{${coefDevantL(e.alpha)}x+|x|\\sqrt{1+\\dfrac{${e.e}}{x^{2}}}}{|x|\\sqrt{1-\\dfrac{${k2}}{x^{2}}}}`, [t("on met "), f("|x|"), t(" en évidence sous les racines")]),
          ligne(`\\lim\\limits_{x\\to+\\infty}f(x)=\\dfrac{${e.alpha}+1}{1}=${pL(e.ahPlus)}`, [t("on divise par "), f("|x|=x")]),
          ligne(`\\lim\\limits_{x\\to-\\infty}f(x)=\\dfrac{${-e.alpha}+1}{1}=${pL(e.ahMoins)}`, [t("on divise par "), f("|x|=-x")]),
        ];
  return [
    utilise("a", [t("Une racine carrée au dénominateur : le radicande doit être strictement positif.")]),
    calcul("a", [ligne(`x^{2}-${k2}>0\\iff x<-${k}\\ \\text{ou}\\ x>${k}`, "signe d'un trinôme à l'extérieur des racines")]),
    resultat("a", reponse(e, "domaine")),
    piege("a", [t("Garder "), f(`\\pm ${k}`), t(" : on diviserait par 0.")]),
    utilise("b", [t("Forme « nombre non nul ⁄ 0⁺ » : la limite est infinie, du signe du numérateur. Le domaine impose un seul côté pour chaque valeur.")]),
    calcul("b", [
      ligne(`\\lim\\limits_{x\\to ${k}^{+}}\\left(${numL}\\right)=${valNum(k, e.numK)}`, "le numérateur ne s'annule pas"),
      ligne(`\\lim\\limits_{x\\to ${k}^{+}}f(x)=\\dfrac{${e.numK > 0 ? "+" : "-"}}{0^{+}}=${e.limK.l}`, [f(den), t(" tend vers "), f("0^{+}")]),
      ligne(`\\lim\\limits_{x\\to -${k}^{-}}\\left(${numL}\\right)=${valNum(-k, e.numMoinsK)}`, "toujours non nul : pas de forme 0 ⁄ 0"),
      ligne(`\\lim\\limits_{x\\to -${k}^{-}}f(x)=\\dfrac{${e.numMoinsK > 0 ? "+" : "-"}}{0^{+}}=${e.limMoinsK.l}`, "même règle des signes"),
    ]),
    resultat("b", reponse(e, "verticales")),
    piege("b", [t("Parler de forme 0 ⁄ 0 sans calculer le numérateur : ici, il ne s'annule pas en "), f(`\\pm ${k}`), t(".")]),
    utilise("c", [t(`En +∞ et en −∞ séparément ${COURS_13} : `), f("\\sqrt{x^{2}}=|x|"), t(".")]),
    calcul("c", horiz),
    resultat("c", reponse(e, "horizontales")),
    piege("c", [t("Donner la même asymptote horizontale des deux côtés.")]),
  ];
}

export function correctionDetailleeIrrationnelle(e: E): EtapeCorrection[] {
  return e.variante === "affineRacine" ? corrigeAffine(e) : corrigeQuotient(e);
}

export { asymptoteL };
