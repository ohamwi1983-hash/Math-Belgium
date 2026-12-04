import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceComposee, ExerciceRacine, ExerciceTheoreme, ExerciceTrigo, ExerciceUnCote } from "./index";
import { valeurH } from "./index";
import { betaL, COURS_7, gTheoremeL, limUL, phasesComposee, reponse, uL, versL } from "./format";
import { angleL, coefDevantL, facteurL, limL, polyL, polyVal, sousL } from "../communLimitesCalcul/outils";
import { nbL } from "../../commun56/lecture56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen71` (cours, point 7), une lettre par écran.
 * racine, trigo : a) décomposition h = g ∘ f ; b) limite de u ; c) limite de h par le théorème.
 * unCote : a) limites de u à gauche et à droite ; b) côté où h existe ; c) limite de h.
 * theoreme : a) limite de f ; b) hypothèses du théorème ; c) limite de g(f(x)).
 */

const t = texte;
const f = latex;
type E = ExerciceComposee;

const THEOREME = [t(`Limite d'une fonction composée ${COURS_7} : si `), f("\\lim\\limits_{x\\to\\alpha}f(x)=\\beta"), t(" et "), f("\\lim\\limits_{y\\to\\beta}g(y)=L"), t(", alors "), f("\\lim\\limits_{x\\to\\alpha}g\\big(f(x)\\big)=L"), t(".")];

function corrigeDecomposer(e: ExerciceRacine | ExerciceTrigo): EtapeCorrection[] {
  const g = e.variante === "racine" ? "\\sqrt{u}" : `\\${e.fn} u`;
  return [
    utilise("a", [t("« "), f("g\\circ f"), t(" » se lit « g après f » : on calcule d'abord "), f("u=f(x)"), t(", puis "), f("g(u)"), t(". Le dernier calcul fait est "), f("g"), t(".")]),
    calcul("a", [ligne(`u=f(x)=${uL(e)}`, "fonction intérieure"), ligne(`h(x)=g(u)=${g}`, "fonction extérieure")]),
    resultat("a", reponse(e, "decomposer")),
    piege("a", [t("Inverser l'ordre : avec "), f(e.variante === "racine" ? "f(x)=\\sqrt{x}" : `f(x)=\\${e.fn} x`), t(", on calculerait une autre fonction.")]),
  ];
}

function corrigeLimiteU(e: ExerciceRacine | ExerciceTrigo): EtapeCorrection[] {
  const pt = versL(e);
  const lignes: LigneCalcul[] = [];
  let usage = [t("En l'infini, une fonction rationnelle a la même limite que le quotient de ses termes de plus haut degré (cours, point 9).")];
  if (e.variante === "racine") {
    const a = e.num[0];
    const d = e.den[0];
    if (e.limUFr) {
      lignes.push(ligne(`${limL(pt, "u")}=${limL(pt, `\\dfrac{${coefDevantL(a)}x^{2}}{${coefDevantL(d)}x^{2}}`)}`, "termes de plus haut degré"));
      const brut = d === 1 ? `${a}` : `\\dfrac{${a}}{${d}}`;
      lignes.push(ligne(`=${brut}${brut === e.limU.l ? "" : `=${e.limU.l}`}`, "on simplifie par x²"));
    } else {
      lignes.push(ligne(`${limL(pt, "u")}=${limL(pt, `\\dfrac{${coefDevantL(a)}x^{3}}{${coefDevantL(d)}x^{2}}`)}`, "termes de plus haut degré"));
      lignes.push(ligne(`=${limL(pt, `${a % d === 0 ? coefDevantL(a / d) : `\\dfrac{${a}}{${d}}`}x`)}=+\\infty`, [t("signe de "), f(`\\dfrac{${a}}{${d}}`), t(" et de "), f("x")]));
    }
  } else if (e.forme === "angle") {
    lignes.push(ligne(`${limL(pt, "u")}=${limL(pt, `\\dfrac{${e.n === 1 ? "" : e.n}\\pi x}{${e.d === 1 ? "" : e.d}x}`)}`, "termes de plus haut degré"));
    lignes.push(ligne(`=${angleL({ n: e.n, d: e.d }) === angleL(e.theta) ? angleL(e.theta) : `\\dfrac{${e.n}\\pi}{${e.d}}=${angleL(e.theta)}`}`, "on simplifie par x"));
  } else {
    usage = [t("Un nombre fixe divisé par un nombre de plus en plus grand (en valeur absolue) tend vers 0.")];
    lignes.push(ligne(`${limL(pt, "u")}=${limL(pt, uL(e))}=0`, "le dénominateur devient infini"));
  }
  return [
    utilise("b", usage),
    calcul("b", lignes),
    resultat("b", reponse(e, "limiteU")),
    piege("b", e.variante === "racine" && e.limUFr ? [t("Remplacer "), f("x"), t(" par l'infini terme à terme : on tombe sur la forme indéterminée "), f("\\dfrac{\\infty}{\\infty}"), t(".")] : [t("Oublier le signe ou le facteur "), f("\\pi"), t(" du terme dominant.")]),
  ];
}

function corrigeLimiteHRacineTrigo(e: ExerciceRacine | ExerciceTrigo): EtapeCorrection[] {
  const pt = versL(e);
  const lignes: LigneCalcul[] = [];
  if (e.variante === "racine") {
    if (e.limUFr) {
      const sq = `\\sqrt{${e.limU.l}}`;
      lignes.push(ligne(`${limL(pt, "h(x)")}=\\lim\\limits_{u\\to ${sousL(e.limU.l)}}\\sqrt{u}=${sq}${sq === e.limH.l ? "" : `=${e.limH.l}`}`, "théorème de la composée"));
    } else lignes.push(ligne(`${limL(pt, "h(x)")}=\\lim\\limits_{u\\to +\\infty}\\sqrt{u}=+\\infty`, "théorème de la composée"));
  } else {
    const th = angleL(e.theta);
    lignes.push(ligne(`${limL(pt, "h(x)")}=\\lim\\limits_{u\\to ${sousL(th)}}\\${e.fn} u=\\${e.fn}${th === "0" ? " 0" : th.startsWith("\\dfrac") ? th : ` ${th}`}=${e.limH.l}`, "théorème de la composée"));
  }
  const etapes: EtapeCorrection[] = [utilise("c", THEOREME), calcul("c", lignes), resultat("c", reponse(e, "limiteH"))];
  if (Number.isFinite(e.limH.v)) {
    const x0 = e.sens * 1000;
    const v = valeurH(e, x0);
    etapes.push(verification("c", [t(e.variante === "trigo" ? "Contrôle à la calculatrice (mode Radian) : " : "Contrôle à la calculatrice : "), f(`h(${x0})\\approx ${nbL(v, 4)}`), t(", proche de "), f(e.limH.l), t(".")]));
  }
  etapes.push(piege("c", e.variante === "trigo" ? [t("Calculer "), f(`\\${e.fn}`), t(" avec la calculatrice en degrés : les angles sont en radians.")] : [t("Oublier d'appliquer "), f("g"), t(" : la limite de "), f("u"), t(" n'est pas celle de "), f("h"), t(".")]));
  return etapes;
}

function corrigeUnCote(e: ExerciceUnCote): EtapeCorrection[] {
  const Np = polyVal(e.num, e.p);
  const d = e.p - e.q;
  const signeG = -Math.sign(d) > 0 ? "+" : "-";
  const signeD = Math.sign(d) > 0 ? "+" : "-";
  const cote = e.cote > 0 ? "+" : "-";
  const ext = e.exterieur === "racine" ? "\\sqrt{u}" : `\\dfrac{${e.k}}{\\sqrt{u}}`;
  return [
    utilise("a", [t("Forme « nombre non nul sur 0 » : la limite est infinie ; son signe vient du signe du dénominateur de chaque côté (cours, point 8).")]),
    calcul("a", [
      ligne(`\\lim\\limits_{x\\to ${e.p}}\\left(${polyL(e.num)}\\right)=${Np}`, "numérateur"),
      ligne(`${polyL([1, -(e.p + e.q), e.p * e.q])}=(${facteurL(e.p)})(${facteurL(e.q)})`, [t("dénominateur factorisé ; "), f(`${facteurL(e.q)}\\to ${d}`)]),
      ligne(`\\lim\\limits_{x\\to ${e.p}^{-}}u=\\dfrac{${Np}}{0^{${signeG}}}=${e.limUGauche.l}`, [t("à gauche, "), f(`${facteurL(e.p)}<0`)]),
      ligne(`\\lim\\limits_{x\\to ${e.p}^{+}}u=\\dfrac{${Np}}{0^{${signeD}}}=${e.limUDroite.l}`, [t("à droite, "), f(`${facteurL(e.p)}>0`)]),
    ]),
    resultat("a", reponse(e, "limitesU")),
    piege("a", [t("Oublier le signe du facteur "), f(`${facteurL(e.q)}`), t(" : il vaut "), f(`${d}`), t(" près de "), f(`${e.p}`), t(".")]),
    utilise("b", [t("Une racine carrée n'existe que pour un nombre positif ou nul : "), f("h"), t(" est définie là où "), f("u\\geqslant 0"), t(".")]),
    calcul("b", [
      ligne(`\\lim\\limits_{x\\to ${e.p}^{${e.cote > 0 ? "-" : "+"}}}u=-\\infty`, [t("donc "), f("u<0"), t(" : "), f("h"), t(" n'existe pas de ce côté")]),
      ligne(`\\lim\\limits_{x\\to ${e.p}^{${cote}}}u=+\\infty`, [t("donc "), f("u>0"), t(" : "), f("h"), t(" existe")]),
    ]),
    resultat("b", reponse(e, "cote")),
    piege("b", [t("Croire qu'on peut approcher "), f(`${e.p}`), t(" des deux côtés : ici, la limite de "), f("h"), t(" n'a de sens que d'un côté.")]),
    utilise("c", THEOREME),
    calcul("c", [ligne(`${limL(`${e.p}^{${cote}}`, "h(x)")}=\\lim\\limits_{u\\to+\\infty}${ext}=${e.limH.l}`, e.exterieur === "racine" ? "la racine d'un très grand nombre est très grande" : "un nombre fixe divisé par un très grand nombre")]),
    resultat("c", reponse(e, "limiteH")),
    piege("c", [t("Écrire une limite en "), f(`${e.p}`), t(" sans préciser le côté : de l'autre côté, "), f("h"), t(" n'est pas définie.")]),
  ];
}

function lignesLimiteF(e: ExerciceTheoreme): LigneCalcul[] {
  const pt = versL(e);
  switch (e.familleF) {
    case "xSinus":
      return [ligne("-|x|\\leqslant x\\sin\\dfrac{1}{x}\\leqslant |x|", [t("car "), f("\\left|\\sin\\dfrac{1}{x}\\right|\\leqslant 1")]), ligne("\\lim\\limits_{x\\to 0}|x|=\\lim\\limits_{x\\to 0}\\left(-|x|\\right)=0", "théorème du sandwich")];
    case "inverse":
      return [ligne(`${limL(pt, "f(x)")}=${limL(pt, `${e.k < 0 ? "-" : ""}\\dfrac{${Math.abs(e.k)}}{x}`)}=0`, "un nombre fixe divisé par un très grand nombre")];
    case "trou":
      return [ligne(`\\dfrac{${polyL([1, 0, -e.a * e.a])}}{${facteurL(e.a)}}=\\dfrac{(${facteurL(e.a)})(${facteurL(-e.a)})}{${facteurL(e.a)}}=${facteurL(-e.a)}`, [t("pour "), f(`x\\neq ${e.a}`)]), ligne(`${limL(pt, "f(x)")}=${limL(pt, `(${facteurL(-e.a)})`)}=${e.beta}`, "on remplace x")];
    case "sinusSurX":
      return [ligne("-\\dfrac{1}{x}\\leqslant\\dfrac{\\sin x}{x}\\leqslant\\dfrac{1}{x}", [t("pour "), f("x>0"), t(", car "), f("-1\\leqslant\\sin x\\leqslant 1")]), ligne("\\lim\\limits_{x\\to+\\infty}\\dfrac{1}{x}=\\lim\\limits_{x\\to+\\infty}\\left(-\\dfrac{1}{x}\\right)=0", "théorème du sandwich")];
  }
}

function lignesHypothese(e: ExerciceTheoreme): LigneCalcul[] {
  const b = e.beta;
  const out = [ligne(`\\beta=${limL(versL(e), "f(x)")}=${b}`, "écran précédent")];
  switch (e.familleG) {
    case "affine":
      out.push(ligne(`\\lim\\limits_{y\\to ${b}}g(y)=\\lim\\limits_{y\\to ${b}}\\left(${polyL([e.m, e.nAff], "y")}\\right)=${e.m * b + e.nAff}`, "on remplace y par β"));
      break;
    case "trouG":
      out.push(ligne(`g(y)=\\dfrac{(${facteurL(b, "y")})(${facteurL(-b, "y")})}{${facteurL(b, "y")}}=${facteurL(-b, "y")}`, [t("pour "), f(`y\\neq ${b}`)]));
      out.push(ligne(`\\lim\\limits_{y\\to ${b}}g(y)=${2 * b}`, "g a une limite en β"));
      break;
    case "deplace":
      out.push(ligne(`g(${b})=${e.dg}\\neq ${e.c}=g(y)`, [t("pour "), f(`y\\neq ${b}`), t(" : y = β compte aussi")]));
      break;
    case "saut":
      out.push(ligne(`\\lim\\limits_{y\\to ${b}^{-}}g(y)=${e.c}\\neq ${e.dg}=\\lim\\limits_{y\\to ${b}^{+}}g(y)`, "deux limites différentes"));
      break;
  }
  return out;
}

function lignesLimiteH(e: ExerciceTheoreme): LigneCalcul[] {
  const pt = versL(e);
  if (e.applicable) return [ligne(`${limL(pt, "g\\big(f(x)\\big)")}=\\lim\\limits_{y\\to ${e.beta}}g(y)=${e.limH.l}`, "théorème de la composée")];
  if (e.familleG === "deplace") {
    if (e.atteintBeta) {
      const zero = e.familleF === "xSinus" ? "f\\left(\\dfrac{1}{k\\pi}\\right)=0" : "f(k\\pi)=0";
      return [
        ligne(zero, [t("pour tout entier "), f("k\\neq 0"), t(" : des "), f("x"), t(" aussi proches de "), f(pt), t(" qu'on veut")]),
        ligne(`g\\big(f(x)\\big)=g(0)=${e.dg}`, "en ces points"),
        ligne(`g\\big(f(x)\\big)=${e.c}`, "en tous les autres points"),
      ];
    }
    return [ligne(`f(x)\\neq ${e.beta}`, [t("pour tous les "), f("x"), t(" du domaine de "), f("f")]), ligne(`g\\big(f(x)\\big)=${e.c}`, "donc la composée est constante"), ligne(`${limL(pt, "g\\big(f(x)\\big)")}=${e.c}`, "limite d'une constante")];
  }
  if (e.familleF === "inverse") {
    const positif = e.k * e.sens > 0;
    return [ligne(`f(x)=${e.k < 0 ? "-" : ""}\\dfrac{${Math.abs(e.k)}}{x}${positif ? ">" : "<"}0`, [t("pour "), f(e.sens > 0 ? "x>0" : "x<0")]), ligne(`g\\big(f(x)\\big)=${positif ? e.dg : e.c}`, "valeur de g de ce côté de 0"), ligne(`${limL(pt, "g\\big(f(x)\\big)")}=${positif ? e.dg : e.c}`, "limite d'une constante")];
  }
  if (e.familleF === "trou")
    return [ligne(`f(x)=${facteurL(-e.a)}<${e.beta}`, [t("pour "), f(`x<${e.a}`), t(" : "), f(`g\\big(f(x)\\big)=${e.c}`)]), ligne(`f(x)=${facteurL(-e.a)}>${e.beta}`, [t("pour "), f(`x>${e.a}`), t(" : "), f(`g\\big(f(x)\\big)=${e.dg}`)])];
  return [ligne(`g\\big(f(x)\\big)=${e.c}`, [t("quand "), f(`f(x)<${e.beta}`)]), ligne(`g\\big(f(x)\\big)=${e.dg}`, [t("quand "), f(`f(x)\\geqslant ${e.beta}`), t(" : f change de signe une infinité de fois")])];
}

function corrigeTheoreme(e: ExerciceTheoreme): EtapeCorrection[] {
  const usageF =
    e.familleF === "xSinus" || e.familleF === "sinusSurX"
      ? [t("Théorème du sandwich (cours, point 6) : une fonction coincée entre deux fonctions de même limite a cette limite.")]
      : e.familleF === "trou"
        ? [t("Forme « 0 ⁄ 0 » : on factorise et on simplifie, puis on remplace (cours, point 8).")]
        : [t("Un nombre fixe divisé par un nombre de plus en plus grand tend vers 0.")];
  return [
    utilise("a", usageF),
    calcul("a", lignesLimiteF(e)),
    resultat("a", reponse(e, "limiteF")),
    piege(
      "a",
      e.familleF === "xSinus" || e.familleF === "sinusSurX"
        ? [t("Croire que la limite n'existe pas parce que le sinus oscille : ici, il est écrasé vers 0.")]
        : e.familleF === "trou"
          ? [t("Conclure « 0 ⁄ 0 » sans simplifier : la forme indéterminée se lève par la factorisation.")]
          : [t("Confondre « x tend vers l'infini » et « f(x) tend vers l'infini ».")],
    ),
    utilise("b", [...THEOREME, t(" Avec la définition du cours, la valeur de "), f("g"), t(" en "), f("\\beta"), t(" compte aussi.")]),
    calcul("b", lignesHypothese(e)),
    resultat("b", reponse(e, "hypothese")),
    piege("b", e.applicable ? [t("Chercher un problème là où il n'y en a pas : "), f(gTheoremeL(e)), t(" a bien une limite en "), f(betaL(e)), t(".")] : [t("Appliquer le théorème sans vérifier que "), f("g"), t(" a une limite en "), f("\\beta"), t(".")]),
    utilise("c", e.applicable ? THEOREME : [t("Le théorème ne s'applique pas : on regarde directement les valeurs de "), f("g\\big(f(x)\\big)"), t(" près de "), f(versL(e)), t(".")]),
    calcul("c", lignesLimiteH(e)),
    resultat("c", reponse(e, "limiteH")),
    piege("c", e.applicable ? [t("Remplacer "), f("x"), t(" par "), f(versL(e)), t(" dans "), f("g"), t(" au lieu de remplacer "), f("y"), t(" par "), f("\\beta"), t(".")] : [t("Croire qu'un théorème qui ne s'applique pas prouve que la limite n'existe pas : il faut regarder la composée.")]),
  ];
}

export function correctionDetailleeComposee(e: E): EtapeCorrection[] {
  void phasesComposee;
  void limUL;
  switch (e.variante) {
    case "racine":
    case "trigo":
      return [...corrigeDecomposer(e), ...corrigeLimiteU(e), ...corrigeLimiteHRacineTrigo(e)];
    case "unCote":
      return corrigeUnCote(e);
    case "theoreme":
      return corrigeTheoreme(e);
  }
}
