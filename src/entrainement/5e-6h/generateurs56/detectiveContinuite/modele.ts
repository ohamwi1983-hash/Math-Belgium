import { ligne } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { lireNombre56, proche, statutNombre56 } from "../../commun56/lecture56";
import type { ScenarioDetective } from "../communDetective56";
import { fragsMini } from "../communDetective56";
import { absL, facteurL, fermeL, nbL, ouvertL, parL, plusL, polyL } from "../communDetective56/ecriture";
import { champListeValeurs, champNombre, FIN, lireValeurs, memesValeurs, statutValeurs } from "../communDetective56/saisie";
import type { ExerciceDC, VarianteDC } from "./index";

/**
 * Modèle de `56gen177` « Détective d'erreurs : continuité » : pour chaque type d'erreur, l'exercice, la copie de l'élève
 * fictif (cohérente avec SON erreur), les aides, la correction et le corrigé. Une seule source pour l'écran, le papier
 * et le corrigé. Renvois au cours : chapitre « Continuité » de la 5e (6h), points 1 à 5.
 */

type E = ExerciceDC;
const t = tx;
const l = lx;

/* ----------------------------------------------------------------------------------------------
 * Descriptions (écran 2) : la variante et trois leurres FAUX dans chaque instance.
 * -------------------------------------------------------------------------------------------- */

export const LEURRES: Record<VarianteDC, string[]> = {
  domaineOublie: ["dmLimites", "dmPolynome", "dmDeuxFormules"],
  pointIsole: ["piDomaine", "piLimites", "piDeuxFormules"],
  parametreDivision: ["pdMorceau", "pdLimite", "pdZero"],
  factorisation: ["faZero", "faSimplifier", "faK"],
  epsilonDelta: ["edEcart", "edEgal", "edRemplacer"],
  bolzanoSansContinuite: ["bzSignes", "bzProduit", "bzOuvert"],
  produitPositif: ["ppContinuite", "ppCalcul", "ppExactementUn"],
  dichotomie: ["diMilieu", "diSigne", "diContinuite"],
};

const DESCRIPTIONS: Record<string, string> = {
  domaineOublie: "Pour être continue en $a$, il faut d'abord $a \\in \\mathrm{dom}\\, f$ : ici, aucun morceau ne donne $f(a)$.",
  dmLimites: "La limite à droite est mal calculée : elle n'est pas égale à la limite à gauche.",
  dmPolynome: "Un polynôme n'est pas continu sur un intervalle ouvert.",
  dmDeuxFormules: "Une fonction donnée par deux formules n'est jamais continue.",
  pointIsole: "Les limites à gauche et à droite sont égales, mais pas égales à $f(a)$ : il fallait les comparer à l'image de $a$.",
  piDomaine: "Le réel $a$ n'est pas dans le domaine de $f$.",
  piLimites: "Les limites sont mal calculées : près de $a$, il fallait remplacer $f(x)$ par $f(a)$.",
  piDeuxFormules: "Une fonction donnée par deux formules n'est jamais continue.",
  parametreDivision: "En divisant par $m$, l'élève a perdu la solution $m = 0$ : il fallait mettre $m$ en évidence.",
  pdMorceau: "$f(c)$ devait être calculé avec le morceau défini pour $x > c$.",
  pdLimite: "La limite à droite en $c$ devait être calculée avec le morceau défini pour $x \\leq c$.",
  pdZero: "Pour recoller les morceaux, il fallait écrire $f(c) = 0$.",
  factorisation: "La factorisation du numérateur est fausse : en développant le produit écrit, on ne retrouve pas le numérateur.",
  faZero: "Une forme $\\dfrac{0}{0}$ n'a jamais de limite : $f$ ne peut pas être continue en $a$.",
  faSimplifier: "On ne peut pas simplifier par $x - a$ quand $x$ est proche de $a$.",
  faK: "Il fallait prendre $k = 0$, la valeur du numérateur en $a$.",
  epsilonDelta: "Le $\\delta$ choisi est trop grand : il faut diviser $\\varepsilon$ par $|m|$, pas le multiplier.",
  edEcart: "L'écart $|f(x) - f(a)|$ est mal calculé.",
  edEgal: "Il faut toujours prendre $\\delta = \\varepsilon$, quelle que soit la fonction.",
  edRemplacer: "Il suffisait de remplacer $x$ par $a$ dans la limite : le critère est inutile.",
  bolzanoSansContinuite: "$f$ n'est pas continue sur $[a\\,;b]$ : elle n'est pas définie en un réel de cet intervalle.",
  bzSignes: "Les signes de $f(a)$ et de $f(b)$ sont mal calculés.",
  bzProduit: "Le théorème de Bolzano demande $f(a) \\cdot f(b) > 0$.",
  bzOuvert: "Bolzano donne un zéro dans $[a\\,;b]$, jamais dans $\\left]a\\,;b\\right[$.",
  produitPositif: "Si $f(a) \\cdot f(b) > 0$, Bolzano ne permet rien d'affirmer : $f$ peut quand même s'annuler entre $a$ et $b$.",
  ppContinuite: "Un polynôme n'est pas continu sur un intervalle fermé.",
  ppCalcul: "$f(a)$ est mal calculé : en réalité, $f(a)$ est négatif.",
  ppExactementUn: "Par Bolzano, l'élève aurait dû conclure à exactement un zéro.",
  dichotomie: "À cette étape, l'élève a gardé la mauvaise moitié : il faut garder celle où $f$ change de signe.",
  diMilieu: "Le milieu de l'intervalle est mal calculé.",
  diSigne: "Le signe de $f(m)$ est mal calculé.",
  diContinuite: "$f$ n'est pas continue sur l'intervalle de départ : la dichotomie est impossible.",
};

export const description = (id: string): Frag[] => fragsMini(DESCRIPTIONS[id] ?? id);

/* ----------------------------------------------------------------------------------------------
 * Outils
 * -------------------------------------------------------------------------------------------- */

const li = (f: Frag[], regle: string) => ({ f, regle });
const facteurT = (r: number) => (r === 0 ? "x" : r < 0 ? `(x + ${-r})` : `(x − ${r})`);
const limL = (a: number, cote: "-" | "+" | "") => `\\lim\\limits_{x \\to ${nbL(a)}${cote ? `^{${cote}}` : ""}}`;
const casL = (l1: string, c1: string, l2: string, c2: string) => `f(x)=\\begin{cases}${l1} & \\text{si } ${c1}\\\\ ${l2} & \\text{si } ${c2}\\end{cases}`;
const st = (ok: boolean): StatutVerification => (ok ? "correct" : "not_equivalent");

/* ----------------------------------------------------------------------------------------------
 * Scénarios
 * -------------------------------------------------------------------------------------------- */

function domaineOublie(e: E): ScenarioDetective {
  const { a, c, m, q } = e.d;
  const L = a * a + c;
  const g = polyL([1, 0, c]);
  const dr = polyL([m, q]);
  const regle = { texte: [t("Continuité en un réel (cours, point 1) : "), l("f"), t(" est continue en "), l("a"), t(" si "), l("a\\in\\mathrm{dom}\\, f"), t(" et si "), l("\\lim\\limits_{x\\to a} f(x)=f(a)"), t(". On vérifie d'abord que "), l("f(a)"), t(" existe.")] };
  return {
    enonce: [t("Exercice : la fonction "), l(casL(g, `x<${nbL(a)}`, dr, `x>${nbL(a)}`)), t(` est-elle continue en ${a < 0 ? "−" : ""}${Math.abs(a)} ?`)],
    avant: [
      li([t("Chaque morceau est un polynôme : "), l("f"), t(" est continue sur "), l(ouvertL("-\\infty", nbL(a))), t(" et sur "), l(ouvertL(nbL(a), "+\\infty")), t(".")], "continuité des polynômes"),
      li([l(`${limL(a, "-")} f(x)=${limL(a, "-")}\\left(${g}\\right)=${nbL(L)}`)], "limite à gauche (morceau x < a)"),
      li([l(`${limL(a, "+")} f(x)=${limL(a, "+")}\\left(${dr}\\right)=${nbL(L)}`)], "limite à droite (morceau x > a)"),
    ],
    fausse: li([t("La limite à gauche et la limite à droite valent "), l(nbL(L)), t(" : "), l("f"), t(" est continue en "), l(nbL(a)), t(".")], "définition de la continuité en a"),
    apres: [li([t("Donc "), l("f"), t(" est continue sur "), l("\\mathbb{R}"), t(".")], "domaine de continuité")],
    regleCours: regle,
    aideCorrection: { texte: [t("Cherche dans l'énoncé la formule qui donne "), l(`f(${nbL(a)})`), t(" : regarde pour quels "), l("x"), t(" chaque morceau est défini.")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle conclusion faut-il écrire ?")],
      options: [
        [l("f"), t(" n'est pas continue en "), l(nbL(a)), t(" : "), l(nbL(a)), t(" n'est pas dans le domaine de "), l("f"), t(" (aucun morceau ne donne "), l(`f(${nbL(a)})`), t("). Donc "), l(`\\mathrm{dom}_c f=\\mathbb{R}\\setminus\\{${nbL(a)}\\}`), t(".")],
        [l("f"), t(" est continue en "), l(nbL(a)), t(" : les deux limites sont égales.")],
        [l("f"), t(" est continue en "), l(nbL(a)), t(", et "), l(`f(${nbL(a)})=${nbL(L)}`), t(".")],
        [l("f"), t(" n'est pas continue en "), l(nbL(a)), t(" : les deux limites sont différentes.")],
      ],
      explication: `Aucun morceau n'est défini pour x = ${a} : f(${a}) n'existe pas, donc f ne peut pas être continue en ${a}.`,
    },
    corrigeA: { utilise: [t("Avant de comparer les limites, on vérifie que "), l(`${nbL(a)}\\in\\mathrm{dom}\\, f`), t(". Les morceaux sont définis pour "), l(`x<${nbL(a)}`), t(" et pour "), l(`x>${nbL(a)}`), t(" : "), l(`f(${nbL(a)})`), t(" n'existe pas. La ligne devait conclure « non continue », et non « continue » comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Conclusion corrigée :")], lignes: [ligne(`${nbL(a)}\\notin\\mathrm{dom}\\, f`, "condition 1 de la définition non remplie"), ligne(`\\mathrm{dom}_c f=\\mathbb{R}\\setminus\\{${nbL(a)}\\}`)] },
    piegeC: [t("Conclure « continue » dès que la limite à gauche égale la limite à droite : il faut aussi que "), l("f(a)"), t(" existe et lui soit égale.")],
  };
}

function pointIsole(e: E): ScenarioDetective {
  const { a, b, c, L, v } = e.d;
  const g = polyL([1, b, c]);
  const regle = { texte: [t("Continuité en un réel (cours, point 1) : on compare "), l("f(a)"), t(", la limite à gauche et la limite à droite. "), l("f"), t(" est continue en "), l("a"), t(" si les trois sont égales.")] };
  return {
    enonce: [t("Exercice : soit "), l(`f(x)=${g}`), t(" si "), l(`x\\neq ${nbL(a)}`), t(", et "), l(`f(${nbL(a)})=${nbL(v)}`), t(". La fonction "), l("f"), t(" est-elle continue en "), l(nbL(a)), t(" ?")],
    avant: [
      li([l(`${nbL(a)}\\in\\mathrm{dom}\\, f`), t(" et "), l(`f(${nbL(a)})=${nbL(v)}`), t(".")], "image de a"),
      li([t("Pour "), l(`x\\neq ${nbL(a)}`), t(", "), l(`f(x)=${g}`), t(" : un polynôme.")], "formule près de a"),
      li([l(`${limL(a, "-")} f(x)=${limL(a, "+")} f(x)=${nbL(a * a)}${plusL(b * a)}${plusL(c)}=${nbL(L)}`)], "limites à gauche et à droite"),
    ],
    fausse: li([t("Les limites à gauche et à droite sont égales à "), l(nbL(L)), t(" : "), l("f"), t(" est continue en "), l(nbL(a)), t(".")], "définition de la continuité en a"),
    apres: [li([t("Donc "), l("\\mathrm{dom}_c f=\\mathbb{R}"), t(".")], "domaine de continuité")],
    regleCours: regle,
    aideCorrection: { texte: [t("Compare la limite trouvée avec la valeur de "), l(`f(${nbL(a)})`), t(" donnée dans l'énoncé.")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle conclusion faut-il écrire ?")],
      options: [
        [l("f"), t(" n'est pas continue en "), l(nbL(a)), t(" : la limite "), l(nbL(L)), t(" est différente de "), l(`f(${nbL(a)})=${nbL(v)}`), t(". Donc "), l(`\\mathrm{dom}_c f=\\mathbb{R}\\setminus\\{${nbL(a)}\\}`), t(".")],
        [l("f"), t(" est continue en "), l(nbL(a)), t(" : les limites à gauche et à droite sont égales.")],
        [l("f"), t(" n'est pas continue en "), l(nbL(a)), t(" : "), l(nbL(a)), t(" n'est pas dans le domaine de "), l("f"), t(".")],
        [l("f"), t(" est continue en "), l(nbL(a)), t(" : "), l(`f(${nbL(a)})`), t(" existe.")],
      ],
      explication: `La limite en ${a} vaut ${L}, mais f(${a}) = ${v} : le point (${a} ; ${v}) est isolé, f n'est pas continue en ${a}.`,
    },
    corrigeA: { utilise: [t("La ligne devait comparer les limites avec "), l(`f(${nbL(a)})`), t(" : "), l(`\\lim\\limits_{x\\to ${nbL(a)}} f(x)=${nbL(L)}\\neq ${nbL(v)}=f(${nbL(a)})`), t(". Donc "), l("f"), t(" n'est pas continue en "), l(nbL(a)), t(", et non « continue » comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Conclusion corrigée : le point "), l(`(${nbL(a)}\\,;${nbL(v)})`), t(" est isolé, loin du reste de la courbe.")], lignes: [ligne(`\\mathrm{dom}_c f=\\mathbb{R}\\setminus\\{${nbL(a)}\\}`)] },
    piegeC: [t("Oublier "), l("f(a)"), t(" : des limites à gauche et à droite égales ne suffisent pas.")],
  };
}

function parametreDivision(e: E): ScenarioDetective {
  const { c, k, u } = e.d;
  const gauche = `m^2x${plusL(u)}`;
  const droite = `${nbL(k)}mx${plusL(u)}`;
  const coef = (x: number) => (x === 1 ? "" : x === -1 ? "-" : nbL(x));
  const cm = `${coef(c)}m^2${plusL(u)}`;
  const kc = k * c;
  const kcm = `${coef(kc)}m${plusL(u)}`;
  const regle = { texte: [t("Paramètre (cours, point 1) : au point de raccord "), l("c"), t(", on écrit "), l("f(c)"), t(" = la limite de l'autre morceau, puis on résout l'équation en "), l("m"), t(". On ne divise jamais par une expression qui peut être nulle : on met en évidence. L'équation peut avoir aucune, une ou plusieurs solutions.")] };
  const valeurs = [0, k];
  const ph = "ex : 7/2";
  return {
    enonce: [t("Exercice : pour quelle(s) valeur(s) de "), l("m"), t(" la fonction "), l(casL(gauche, `x\\leq ${nbL(c)}`, droite, `x>${nbL(c)}`)), t(" est-elle continue sur "), l("\\mathbb{R}"), t(" ?")],
    avant: [
      li([t("Les deux morceaux sont des polynômes : seul le point de raccord "), l(`x=${nbL(c)}`), t(" pose question.")], "continuité des polynômes"),
      li([l(`f(${nbL(c)})=m^2\\cdot ${parL(c)}${plusL(u)}=${cm}`), t(" (morceau "), l(`x\\leq ${nbL(c)}`), t(").")], "image du point de raccord"),
      li([l(`${limL(c, "+")} f(x)=${kcm}`), t(".")], "limite de l'autre morceau"),
    ],
    fausse: li([l(`${cm}=${kcm}\\iff ${coef(c)}m^2=${coef(kc)}m\\iff m=${nbL(k)}`), t(" (on divise par "), l(`${coef(c)}m`), t(").")], "résolution de l'équation en m"),
    apres: [li([l("f"), t(" est continue sur "), l("\\mathbb{R}"), t(" seulement pour "), l(`m=${nbL(k)}`), t(".")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Ramène tout dans un membre et mets "), l("m"), t(" en évidence : un produit est nul si l'un de ses facteurs est nul.")] },
    correction: {
      genre: "champs",
      consigne: [t("donne toutes les valeurs de "), l("m"), t(" qui rendent "), l("f"), t(" continue sur "), l("\\mathbb{R}"), t(".")],
      champs: [champListeValeurs("m", ph)],
      diagnostiquer: (v) => [statutValeurs(v[0] ?? "", valeurs)],
      piege: (v) => {
        const x = lireValeurs(v[0] ?? "");
        if (x === null) return null;
        if (memesValeurs(x, [k])) return [t("C'est la réponse de la copie : en divisant par "), l("m"), t(", on perd une solution. Mets "), l("m"), t(" en évidence.")];
        if (x.length === 0) return [t("L'équation en "), l("m"), t(" a des solutions : résous-la.")];
        if (memesValeurs(x, [0])) return [t("Il manque une valeur : l'autre facteur peut aussi être nul.")];
        return null;
      },
      messageIllisible: `Nombre non reconnu : écris chaque valeur de m dans sa case, par exemple −3, 7/2 ou 2,5.${FIN}`,
      reponse: [l(`m=0`), t(" ou "), l(`m=${nbL(k)}`)],
    },
    corrigeA: { utilise: [t("On met en évidence au lieu de diviser :")], lignes: [ligne(`${coef(c)}m^2${plusL(-kc)}m=0\\iff ${coef(c)}m\\,(m${plusL(-k)})=0`, "et non « on divise par " + `${coef(c).replace("-", "−")}m` + " » comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("Un produit est nul si l'un de ses facteurs est nul.")],
      lignes: [ligne(`m=0\\quad\\text{ou}\\quad m=${nbL(k)}`), ligne(`m=0 : f(x)=${nbL(u)}\\ \\text{pour tout}\\ x`, "fonction constante, continue")],
    },
    piegeC: [t("Diviser les deux membres par "), l("m"), t(" : la solution "), l("m=0"), t(" disparaît.")],
  };
}

function factorisation(e: E): ScenarioDetective {
  const { a, r } = e.d;
  const N = polyL([1, -(a + r), a * r]);
  const bonne = a - r;
  const copieK = a + r;
  const regle = { texte: [t("Forme "), l("\\dfrac{0}{0}"), t(" (cours, point 3) : le numérateur s'annule en "), l("a"), t(", il contient le facteur "), l("(x-a)"), t(". On factorise, on simplifie par "), l("x-a"), t(" (permis car "), l("x\\neq a"), t("), puis on calcule la limite. Vérifie toujours une factorisation en la développant.")] };
  return {
    enonce: [t("Exercice : soit "), l(`f(x)=\\dfrac{${N}}{${facteurL(a).replace(/^\(|\)$/g, "")}}`), t(" si "), l(`x\\neq ${nbL(a)}`), t(", et "), l(`f(${nbL(a)})=k`), t(". Pour quelle valeur de "), l("k"), t(" la fonction "), l("f"), t(" est-elle continue en "), l(nbL(a)), t(" ?")],
    avant: [
      li([t("En "), l(nbL(a)), t(", le numérateur et le dénominateur valent "), l("0"), t(" : forme "), l("\\dfrac{0}{0}"), t(".")], "forme indéterminée"),
      li([t("Le numérateur s'annule en "), l(nbL(a)), t(" : il contient le facteur "), l(facteurL(a)), t(".")], "facteur commun"),
      li([l("f"), t(" est continue en "), l(nbL(a)), t(" si "), l(`k=\\lim\\limits_{x\\to ${nbL(a)}} f(x)`), t(".")], "définition de la continuité en a"),
    ],
    fausse: li([l(`${N}=${facteurL(a)}${facteurL(-r)}`)], "factorisation du numérateur"),
    apres: [
      li([t("Pour "), l(`x\\neq ${nbL(a)}`), t(", "), l(`f(x)=x${plusL(r)}`), t(".")], "simplification par x − a"),
      li([l(`\\lim\\limits_{x\\to ${nbL(a)}} f(x)=${nbL(a)}${plusL(r)}=${nbL(copieK)}`)], "limite"),
      li([t("Donc "), l(`k=${nbL(copieK)}`), t(".")], "conclusion"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Cherche le second facteur : "), l(`${N}=${facteurL(a)}\\,(x+\\dots)`), t(". Développe pour vérifier, puis simplifie et calcule la limite.")] },
    correction: {
      genre: "champs",
      consigne: [t("donne la valeur de "), l("k"), t(" qui rend "), l("f"), t(" continue en "), l(nbL(a)), t(".")],
      champs: [champNombre("k", "k=", "ex : 7/2")],
      diagnostiquer: (v) => [statutNombre56(v[0] ?? "", bonne)],
      piege: (v) => {
        const x = lireNombre56(v[0] ?? "");
        if (x !== null && proche(x, copieK)) return [t("C'est la valeur de la copie : développe "), l(`${facteurL(a)}${facteurL(-r)}`), t(", tu ne retrouves pas le numérateur.")];
        if (x !== null && proche(x, 0)) return [t("En "), l(nbL(a)), t(", la fraction donne "), l("\\dfrac{0}{0}"), t(" : ce n'est pas 0. Factorise et simplifie.")];
        return null;
      },
      messageIllisible: `Nombre non reconnu : écris un nombre, par exemple −3, 7/2 ou 2,5.${FIN}`,
      reponse: [l(`k=${nbL(bonne)}`)],
    },
    corrigeA: { utilise: [t("En développant, on vérifie la factorisation :")], lignes: [ligne(`${N}=${facteurL(a)}${facteurL(r)}`, `et non ${facteurT(a)}${facteurT(-r)} comme dans la copie`)] },
    corrigeB: { utilise: regle.texte, lignes: [ligne(`${facteurL(a)}${facteurL(-r)}=${polyL([1, r - a, -a * r])}\\neq ${N}`, "la copie ne retrouve pas le numérateur")] },
    corrigeC: {
      utilise: [t("On simplifie par "), l(`x${plusL(-a)}`), t(" (permis car "), l(`x\\neq ${nbL(a)}`), t("), puis on calcule la limite.")],
      lignes: [ligne(`f(x)=x${plusL(-r)}\\quad(x\\neq ${nbL(a)})`), ligne(`\\lim\\limits_{x\\to ${nbL(a)}} f(x)=${nbL(a)}${plusL(-r)}=${nbL(bonne)}`), ligne(`k=${nbL(bonne)}`)],
    },
    piegeC: [t("Se tromper de signe dans une factorisation : on la vérifie toujours en développant.")],
  };
}

function epsilonDelta(e: E): ScenarioDetective {
  const { m, p, a, eps } = e.d;
  const am = Math.abs(m);
  const fa = m * a + p;
  const dMax = eps / am;
  const dCopie = am * eps;
  const f = polyL([m, p]);
  const regle = { texte: [t("Critère ε–δ (cours, point 2) : si "), l("|f(x)-f(a)|\\leq k\\,|x-a|"), t(", alors "), l("\\delta=\\dfrac{\\varepsilon}{k}"), t(" convient. Tout "), l("\\delta"), t(" plus petit (et strictement positif) convient aussi.")] };
  return {
    enonce: [t("Exercice : on veut démontrer que "), l(`f(x)=${f}`), t(" est continue en "), l(nbL(a)), t(". Pour la marge "), l(`\\varepsilon=${nbL(eps)}`), t(", trouve un "), l("\\delta>0"), t(" tel que "), l(`|x-${parL(a)}|<\\delta`), t(" entraîne "), l(`|f(x)-f(${nbL(a)})|<\\varepsilon`), t(".")],
    avant: [
      li([l(`${nbL(a)}\\in\\mathrm{dom}\\, f=\\mathbb{R}`), t(" et "), l(`f(${nbL(a)})=${nbL(fa)}`), t(".")], "image de a"),
      li([l(`|f(x)-f(${nbL(a)})|=${absL(`${polyL([m, p - fa])}`)}=${nbL(am)}\\,|x${plusL(-a)}|`)], "écart |f(x) − f(a)|"),
      li([t("On veut "), l(`${nbL(am)}\\,|x${plusL(-a)}|<${nbL(eps)}`), t(".")], "inégalité à obtenir"),
    ],
    fausse: li([t("On pose "), l(`\\delta=${nbL(am)}\\cdot ${nbL(eps)}=${nbL(dCopie, 4)}`), t(".")], "choix de δ"),
    apres: [li([t("Si "), l(`|x${plusL(-a)}|<${nbL(dCopie, 4)}`), t(", alors "), l(`|f(x)-f(${nbL(a)})|<${nbL(eps)}`), t(" : "), l("f"), t(" est continue en "), l(nbL(a)), t(".")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Isole "), l(`|x${plusL(-a)}|`), t(" dans "), l(`${nbL(am)}\\,|x${plusL(-a)}|<${nbL(eps)}`), t(".")] },
    correction: {
      genre: "champs",
      consigne: [t("donne un "), l("\\delta"), t(" qui convient (sa valeur exacte ou un nombre plus petit, strictement positif).")],
      champs: [champNombre("δ", "\\delta=", "ex : 2,5")],
      diagnostiquer: (v) => {
        const x = lireNombre56(v[0] ?? "");
        if (x === null) return ["parse_error"];
        return [st(x > 0 && x <= dMax + 1e-12)];
      },
      piege: (v) => {
        const x = lireNombre56(v[0] ?? "");
        if (x === null) return null;
        if (proche(x, dCopie)) return [t("C'est le "), l("\\delta"), t(" de la copie : avec lui, l'écart "), l(`${nbL(am)}\\,|x${plusL(-a)}|`), t(" peut atteindre "), l(nbL(am * dCopie, 4)), t(", plus que "), l("\\varepsilon"), t(".")];
        if (x <= 0) return [t("Un "), l("\\delta"), t(" est une distance : il doit être strictement positif.")];
        if (proche(x, eps)) return [t("Avec "), l("\\delta=\\varepsilon"), t(", l'écart "), l(`${nbL(am)}\\,|x${plusL(-a)}|`), t(" peut dépasser "), l("\\varepsilon"), t(" : divise par "), l(nbL(am)), t(".")];
        return [t("Ce "), l("\\delta"), t(" est trop grand : l'écart peut dépasser "), l("\\varepsilon"), t(".")];
      },
      messageIllisible: `Nombre non reconnu : écris un nombre, par exemple 0,05 ou 1/40.${FIN}`,
      reponse: [l(`\\delta=\\dfrac{${nbL(eps)}}{${nbL(am)}}=${nbL(dMax, 4)}`), t(" (ou tout "), l("\\delta"), t(" plus petit, strictement positif)")],
    },
    corrigeA: { utilise: [t("On divise par "), l(nbL(am)), t(" :")], lignes: [ligne(`${nbL(am)}\\,|x${plusL(-a)}|<${nbL(eps)}\\iff |x${plusL(-a)}|<\\dfrac{${nbL(eps)}}{${nbL(am)}}=${nbL(dMax, 4)}`, `et non δ = ${String(dCopie).replace(".", ",")} comme dans la copie`)] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("Avec "), l(`\\delta=${nbL(dMax, 4)}`), t(" :")],
      lignes: [ligne(`|x${plusL(-a)}|<${nbL(dMax, 4)}\\Rightarrow |f(x)-f(${nbL(a)})|=${nbL(am)}\\,|x${plusL(-a)}|<${nbL(am)}\\cdot ${nbL(dMax, 4)}=${nbL(eps)}`)],
    },
    verificationC: { utilise: [t("Avec le "), l("\\delta"), t(" de la copie, "), l(`x=${nbL(a + dCopie / 2, 4)}`), t(" donne un écart "), l(`${nbL(am)}\\cdot ${nbL(dCopie / 2, 4)}=${nbL((am * dCopie) / 2, 4)}>${nbL(eps)}`), t(" : il ne convient pas.")] },
    piegeC: [t("Multiplier "), l("\\varepsilon"), t(" par le coefficient au lieu de le diviser : la marge est alors dépassée.")],
  };
}

function bolzanoSansContinuite(e: E): ScenarioDetective {
  const { a, b, c, z } = e.d;
  const fr = (x: number) => [x - z, x - c];
  const fracL = (n: number, d: number) => {
    const s = (n < 0) !== (d < 0) ? "-" : "";
    const an = Math.abs(n);
    const ad = Math.abs(d);
    return ad === 1 ? `${s}${an}` : `${s}\\dfrac{${an}}{${ad}}`;
  };
  const [na, da] = fr(a);
  const [nb, db] = fr(b);
  const fL = `\\dfrac{x${plusL(-z)}}{x${plusL(-c)}}`;
  const regle = { texte: [t("Théorème de Bolzano (cours, point 5) : si "), l("f"), t(" est continue sur "), l("[a\\,;b]"), t(" fermé et "), l("f(a)\\cdot f(b)<0"), t(", alors "), l("f"), t(" a un zéro dans "), l(ouvertL("a", "b")), t(". Une fonction rationnelle n'est continue que sur son domaine.")] };
  return {
    enonce: [t("Exercice : soit "), l(`f(x)=${fL}`), t(". La fonction "), l("f"), t(" s'annule-t-elle dans "), l(ouvertL(nbL(a), nbL(b))), t(" ? Justifie avec le théorème de Bolzano.")],
    avant: [
      li([t("Bolzano : si "), l("f"), t(" est continue sur "), l("[a\\,;b]"), t(" et "), l("f(a)\\cdot f(b)<0"), t(", alors "), l("f"), t(" a un zéro dans "), l(ouvertL("a", "b")), t(".")], "énoncé du théorème"),
      li([l(`f(${nbL(a)})=\\dfrac{${nbL(a)}${plusL(-z)}}{${nbL(a)}${plusL(-c)}}=${fracL(na, da)}`)], "calcul de f(a)"),
      li([l(`f(${nbL(b)})=\\dfrac{${nbL(b)}${plusL(-z)}}{${nbL(b)}${plusL(-c)}}=${fracL(nb, db)}`)], "calcul de f(b)"),
    ],
    fausse: li([l("f"), t(" est une fonction rationnelle, partout continue : elle est continue sur "), l(fermeL(nbL(a), nbL(b))), t(".")], "hypothèse de continuité"),
    apres: [
      li([l(`f(${nbL(a)})\\cdot f(${nbL(b)})<0`), t(" : les deux images sont de signes contraires.")], "signe du produit"),
      li([t("Par Bolzano, "), l("f"), t(" a au moins un zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(".")], "conclusion"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Cherche le domaine de "), l("f"), t(" : pour quel réel le dénominateur s'annule-t-il ? Est-il dans "), l(fermeL(nbL(a), nbL(b))), t(" ?")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle conclusion faut-il écrire ?")],
      options: [
        [t("Bolzano ne s'applique pas : "), l("f"), t(" n'est pas définie en "), l(nbL(c)), t(", qui est dans "), l(fermeL(nbL(a), nbL(b))), t(". En fait, "), l("f"), t(" ne s'annule qu'en "), l(nbL(z)), t(", hors de cet intervalle : aucun zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(".")],
        [l("f"), t(" a un zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(" : "), l("f(a)\\cdot f(b)<0"), t(" suffit.")],
        [l("f"), t(" s'annule en "), l(nbL(c)), t(", là où le dénominateur est nul.")],
        [t("On ne peut rien affirmer, car "), l("f(a)\\cdot f(b)<0"), t(".")],
      ],
      explication: `Le dénominateur s'annule en ${c}, dans [${a} ; ${b}] : f n'y est pas continue. Son seul zéro est ${z}, hors de l'intervalle.`,
    },
    corrigeA: { utilise: [t("Le dénominateur s'annule en "), l(nbL(c)), t(" : "), l(`\\mathrm{dom}\\, f=\\mathbb{R}\\setminus\\{${nbL(c)}\\}`), t(" et "), l(`${nbL(c)}\\in ${fermeL(nbL(a), nbL(b))}`), t(". Donc "), l("f"), t(" n'est pas continue sur "), l(fermeL(nbL(a), nbL(b))), t(", et non « continue » comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Bolzano ne s'applique pas. On résout directement :")], lignes: [ligne(`f(x)=0\\iff x${plusL(-z)}=0\\iff x=${nbL(z)}`), ligne(`${nbL(z)}\\notin ${ouvertL(nbL(a), nbL(b))}`, "aucun zéro dans l'intervalle")] },
    piegeC: [t("« Partout continue » veut dire continue sur son domaine, pas sur "), l("\\mathbb{R}"), t(" : vérifie que tout "), l("[a\\,;b]"), t(" est dans le domaine.")],
  };
}

function produitPositif(e: E): ScenarioDetective {
  const { r1, r2, a, b } = e.d;
  const f = (x: number) => (x - r1) * (x - r2);
  const fL = polyL([1, -(r1 + r2), r1 * r2]);
  const regle = { texte: [t("Bolzano (cours, point 5), remarque 3 : si "), l("f(a)\\cdot f(b)>0"), t(", on ne peut rien affirmer. Cela ne veut pas dire qu'il n'y a pas de zéro entre "), l("a"), t(" et "), l("b"), t(".")] };
  return {
    enonce: [t("Exercice : soit "), l(`f(x)=${fL}`), t(". La fonction "), l("f"), t(" a-t-elle un zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(" ?")],
    avant: [
      li([l("f"), t(" est un polynôme : elle est continue sur "), l(fermeL(nbL(a), nbL(b))), t(".")], "continuité des polynômes"),
      li([l(`f(${nbL(a)})=${nbL(f(a))}`)], "calcul de f(a)"),
      li([l(`f(${nbL(b)})=${nbL(f(b))}`)], "calcul de f(b)"),
    ],
    fausse: li([l(`f(${nbL(a)})\\cdot f(${nbL(b)})=${nbL(f(a) * f(b))}>0`), t(" : "), l("f"), t(" n'a aucun zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(".")], "conclusion par Bolzano"),
    apres: [li([t("L'équation "), l("f(x)=0"), t(" n'a pas de solution dans "), l(fermeL(nbL(a), nbL(b))), t(".")], "conséquence")],
    regleCours: regle,
    aideCorrection: { texte: [t("Bolzano ne dit rien ici. Résous plutôt "), l("f(x)=0"), t(" (discriminant ou factorisation).")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle conclusion faut-il écrire ?")],
      options: [
        [t("Avec "), l("f(a)\\cdot f(b)>0"), t(", Bolzano ne permet rien d'affirmer. En fait, "), l("f"), t(" a deux zéros dans "), l(ouvertL(nbL(a), nbL(b))), t(" : "), l(nbL(r1)), t(" et "), l(nbL(r2)), t(".")],
        [l("f"), t(" n'a aucun zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(" : "), l("f(a)\\cdot f(b)>0"), t(" le prouve.")],
        [l("f"), t(" a exactement un zéro dans "), l(ouvertL(nbL(a), nbL(b))), t(".")],
        [l("f"), t(" n'est pas continue sur "), l(fermeL(nbL(a), nbL(b))), t(" : on ne peut rien dire.")],
      ],
      explication: `f(x) = ${facteurT(r1)}${facteurT(r2)} : f s'annule en ${r1} et en ${r2}, entre ${a} et ${b}.`.replace(/-/g, "−"),
    },
    corrigeA: { utilise: [t("La ligne ne peut rien conclure : "), l(`f(${nbL(a)})\\cdot f(${nbL(b)})>0`), t(" ne prouve pas l'absence de zéro, et non « aucun zéro » comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On résout l'équation :")], lignes: [ligne(`${fL}=${facteurL(r1)}${facteurL(r2)}=0\\iff x=${nbL(r1)}\\ \\text{ou}\\ x=${nbL(r2)}`), ligne(`${nbL(r1)}\\in ${ouvertL(nbL(a), nbL(b))}\\ \\text{et}\\ ${nbL(r2)}\\in ${ouvertL(nbL(a), nbL(b))}`, "deux zéros")] },
    piegeC: [t("Lire Bolzano « à l'envers » : sans changement de signe aux bornes, la fonction peut s'annuler un nombre pair de fois.")],
  };
}

interface EtapeDicho {
  g: number;
  d: number;
  m: number;
  fm: number;
  ng: number;
  nd: number;
}
function etapesDicho(f: (x: number) => number, a: number, fauteA: boolean): EtapeDicho[] {
  const res: EtapeDicho[] = [];
  let g = a;
  let d = a + 1;
  for (let i = 0; i < 3; i++) {
    const m = (g + d) / 2;
    const fm = f(m);
    let garderGauche = f(g) * fm < 0;
    if (i === 0 && fauteA) garderGauche = !garderGauche;
    const [ng, nd] = garderGauche ? [g, m] : [m, d];
    res.push({ g, d, m, fm, ng, nd });
    g = ng;
    d = nd;
  }
  return res;
}

function dichotomie(e: E): ScenarioDetective {
  const { p, q, a } = e.d;
  const f = (x: number) => x ** 3 + p * x + q;
  const fL = polyL([1, 0, p, q]);
  const bonnes = etapesDicho(f, a, false);
  const fausses = etapesDicho(f, a, true);
  const sgn = (x: number) => (x > 0 ? ">0" : "<0");
  const etapeL = (s: EtapeDicho, i: number): Frag[] => [
    t(`Étape ${i + 1} : `),
    l(`m=${nbL(s.m, 4)}`),
    t(" ; "),
    l(`f(${nbL(s.m, 4)})\\approx ${nbL(s.fm, 2)}${sgn(s.fm)}`),
    t(" : on garde "),
    l(fermeL(nbL(s.ng, 4), nbL(s.nd, 4))),
    t("."),
  ];
  const finB = bonnes[2];
  const finC = fausses[2];
  const regle = { texte: [t("Dichotomie (cours, point 5) : on calcule le milieu "), l("m"), t(" et le signe de "), l("f(m)"), t(". Si "), l("f(a)"), t(" et "), l("f(m)"), t(" sont de signes contraires, on garde "), l("[a\\,;m]"), t(" ; sinon "), l("[m\\,;b]"), t(". On garde toujours la moitié où "), l("f"), t(" change de signe.")] };
  const ph = ["ex : 2,375", "ex : 2,5"];
  return {
    enonce: [t("Exercice : soit "), l(`f(x)=${fL}`), t(". Encadre le zéro de "), l("f"), t(" situé entre "), l(nbL(a)), t(" et "), l(nbL(a + 1)), t(" par trois étapes de dichotomie.")],
    avant: [
      li([l("f"), t(" est un polynôme : continue sur "), l(fermeL(nbL(a), nbL(a + 1))), t(".")], "continuité"),
      li([l(`f(${nbL(a)})=${nbL(f(a))}<0`), t(" et "), l(`f(${nbL(a + 1)})=${nbL(f(a + 1))}>0`), t(".")], "signes aux bornes"),
      li([t("Par Bolzano, "), l("f"), t(" a un zéro dans "), l(ouvertL(nbL(a), nbL(a + 1))), t(".")], "théorème de Bolzano"),
    ],
    fausse: li(etapeL(fausses[0], 0), "étape 1 de la dichotomie"),
    apres: [
      li(etapeL(fausses[1], 1), "étape 2 de la dichotomie"),
      li(etapeL(fausses[2], 2), "étape 3 de la dichotomie"),
      li([t("Le zéro est dans "), l(fermeL(nbL(finC.ng, 4), nbL(finC.nd, 4))), t(".")], "conclusion"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Reprends l'étape 1 : compare le signe de "), l(`f(${nbL(bonnes[0].m, 4)})`), t(" avec celui de "), l(`f(${nbL(a)})`), t(", puis fais les deux étapes suivantes.")] },
    correction: {
      genre: "champs",
      consigne: [t("donne l'intervalle "), l("[a_3\\,;b_3]"), t(" obtenu après la troisième étape.")],
      champs: [champNombre("a₃", "a_3=", ph[0]!), champNombre("b₃", "b_3=", ph[1]!)],
      enLigne: true,
      diagnostiquer: (v) => [statutNombre56(v[0] ?? "", finB.ng), statutNombre56(v[1] ?? "", finB.nd)],
      piege: (v) => {
        const x = lireNombre56(v[0] ?? "");
        const y = lireNombre56(v[1] ?? "");
        if (x !== null && y !== null && proche(x, finC.ng) && proche(y, finC.nd)) return [t("C'est l'intervalle de la copie : "), l("f"), t(" garde le même signe à ses deux bornes, le zéro n'y est pas.")];
        if (x !== null && y !== null && x > y) return [t("La borne de gauche doit être plus petite que celle de droite.")];
        return null;
      },
      messageIllisible: `Nombre non reconnu : écris chaque borne en nombre décimal ou en fraction, par exemple −1,625 ou −13/8.${FIN}`,
      reponse: [l(`[a_3\\,;b_3]=${fermeL(nbL(finB.ng, 4), nbL(finB.nd, 4))}`)],
    },
    corrigeA: {
      utilise: [t("Ligne refaite : "), ...etapeL(bonnes[0], 0)],
      lignes: [ligne(`f(${nbL(a)})<0\\ \\text{et}\\ f(${nbL(bonnes[0].m, 4)})${sgn(bonnes[0].fm)}`, `on garde [${String(bonnes[0].ng).replace(".", ",")} ; ${String(bonnes[0].nd).replace(".", ",")}], et non [${String(fausses[0].ng).replace(".", ",")} ; ${String(fausses[0].nd).replace(".", ",")}] comme dans la copie`.replace(/-/g, "−"))],
    },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On reprend les étapes 2 et 3 :")],
      lignes: bonnes.slice(1).map((s, i) => ligne(`m=${nbL(s.m, 4)}\\ ;\\ f(${nbL(s.m, 4)})\\approx ${nbL(s.fm, 2)}${sgn(s.fm)}\\ ;\\ ${fermeL(nbL(s.ng, 4), nbL(s.nd, 4))}`, `étape ${i + 2}`)),
    },
    verificationC: { utilise: [l(`f(${nbL(finB.ng, 4)})\\approx ${nbL(f(finB.ng), 2)}`), t(" et "), l(`f(${nbL(finB.nd, 4)})\\approx ${nbL(f(finB.nd), 2)}`), t(" : signes contraires, le zéro est bien dans cet intervalle.")] },
    piegeC: [t("Garder la moitié où "), l("f"), t(" ne change pas de signe : la suite des calculs est juste, mais le zéro n'est plus dans l'intervalle.")],
  };
}

export function scenario(e: E): ScenarioDetective {
  switch (e.variante) {
    case "domaineOublie":
      return domaineOublie(e);
    case "pointIsole":
      return pointIsole(e);
    case "parametreDivision":
      return parametreDivision(e);
    case "factorisation":
      return factorisation(e);
    case "epsilonDelta":
      return epsilonDelta(e);
    case "bolzanoSansContinuite":
      return bolzanoSansContinuite(e);
    case "produitPositif":
      return produitPositif(e);
    case "dichotomie":
      return dichotomie(e);
  }
}
