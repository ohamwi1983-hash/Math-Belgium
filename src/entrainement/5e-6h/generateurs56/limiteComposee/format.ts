import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceComposee, ExerciceRacine, ExerciceTheoreme, ExerciceTrigo, ExerciceUnCote } from "./index";
import { argTrigoL, hRacineL, hTrigoL, hUnCoteL, radicandeL } from "./index";
import { angleL, coefDevantL, facteurL, limL, polyL, polyVal } from "../communLimitesCalcul/outils";

/**
 * Couche C — textes de `56gen71` « Limite d'une fonction composée » (cours, point 7 : théorème de la limite d'une
 * composée ; point 9 : terme dominant ; point 5 : définition). Source unique de l'écran, des aides, du corrigé et du
 * papier.
 */

type E = ExerciceComposee;
export type PhaseComposee = "decomposer" | "limiteU" | "limiteH" | "limitesU" | "cote" | "limiteF" | "hypothese";
export const COURS_7 = "(cours, point 7)";

export function phasesComposee(e: E): PhaseComposee[] {
  if (e.variante === "unCote") return ["limitesU", "cote", "limiteH"];
  if (e.variante === "theoreme") return ["limiteF", "hypothese", "limiteH"];
  return ["decomposer", "limiteU", "limiteH"];
}

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

export const sensL = (s: number) => (s > 0 ? "+\\infty" : "-\\infty");
/** « x\to+\infty », « x\to 3^{+} », « x\to 0 ». */
export function versL(e: E, avecCote = true): string {
  switch (e.variante) {
    case "racine":
    case "trigo":
      return sensL(e.sens);
    case "unCote":
      return avecCote ? `${e.p}^{${e.cote > 0 ? "+" : "-"}}` : `${e.p}`;
    case "theoreme":
      return e.sens === 0 ? `${e.alpha}` : sensL(e.sens);
  }
}
export function hL(e: E): string {
  switch (e.variante) {
    case "racine":
      return hRacineL(e);
    case "trigo":
      return hTrigoL(e);
    case "unCote":
      return hUnCoteL(e);
    case "theoreme":
      return "g\\big(f(x)\\big)";
  }
}
/** Limite de u (racine, trigo) : valeur KaTeX. */
export function limUL(e: ExerciceRacine | ExerciceTrigo): string {
  return e.variante === "racine" ? e.limU.l : angleL(e.theta);
}
export const betaL = (e: ExerciceTheoreme) => `${e.beta}`;

export function fTheoremeL(e: ExerciceTheoreme): string {
  switch (e.familleF) {
    case "xSinus":
      return "f(x)=\\begin{cases}x\\sin\\dfrac{1}{x} & \\text{si } x\\neq 0\\\\ 0 & \\text{si } x=0\\end{cases}";
    case "inverse":
      return `f(x)=${e.k < 0 ? "-" : ""}\\dfrac{${Math.abs(e.k)}}{x}`;
    case "trou":
      return `f(x)=\\dfrac{${polyL([1, 0, -e.a * e.a])}}{${facteurL(e.a)}}`;
    case "sinusSurX":
      return "f(x)=\\dfrac{\\sin x}{x}";
  }
}
export function gTheoremeL(e: ExerciceTheoreme): string {
  switch (e.familleG) {
    case "deplace":
      return `g(y)=\\begin{cases}${e.c} & \\text{si } y\\neq ${e.beta}\\\\ ${e.dg} & \\text{si } y=${e.beta}\\end{cases}`;
    case "saut":
      return `g(y)=\\begin{cases}${e.c} & \\text{si } y<${e.beta}\\\\ ${e.dg} & \\text{si } y\\geqslant ${e.beta}\\end{cases}`;
    case "affine":
      return `g(y)=${polyL([e.m, e.nAff], "y")}`;
    case "trouG":
      return `g(y)=\\dfrac{${polyL([1, 0, -e.beta * e.beta], "y")}}{${facteurL(e.beta, "y")}}`;
  }
}
const domaineFTexte = (e: ExerciceTheoreme) => (e.familleF === "inverse" || e.familleF === "sinusSurX" ? "\\mathbb{R}\\setminus\\{0\\}" : e.familleF === "trou" ? `\\mathbb{R}\\setminus\\{${e.a}\\}` : "\\mathbb{R}");
const domaineGTexte = (e: ExerciceTheoreme) => (e.familleG === "trouG" ? `\\mathbb{R}\\setminus\\{${e.beta}\\}` : "\\mathbb{R}");

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function donnees(e: E): Frag[] {
  if (e.variante === "theoreme")
    return [
      tx("On considère les fonctions "),
      lx(fTheoremeL(e)),
      tx(", définie sur "),
      lx(domaineFTexte(e)),
      tx(", et "),
      lx(gTheoremeL(e)),
      tx(", définie sur "),
      lx(domaineGTexte(e)),
      tx("."),
    ];
  if (e.variante === "unCote") return [tx("On considère la fonction "), lx(`h(x)=${hUnCoteL(e)}`), tx(".")];
  return [tx("On considère la fonction "), lx(`h(x)=${hL(e)}`), tx(".")];
}

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "theoreme") return [...donnees(e), tx(" On cherche "), lx(limL(versL(e), "(g\\circ f)(x)")), tx(".")];
  if (e.variante === "unCote") return [...donnees(e), tx(" On étudie "), lx("h"), tx(" près de "), lx(`x=${e.p}`), tx(".")];
  return [...donnees(e), tx(" On cherche "), lx(limL(versL(e), "h(x)")), tx(" en écrivant "), lx("h=g\\circ f"), tx(".")];
}

export function libelle(e: E, phase: PhaseComposee): string {
  switch (phase) {
    case "decomposer":
      return "Décomposer h";
    case "limiteU":
      return "Limite de la fonction intérieure";
    case "limitesU":
      return "Limites à gauche et à droite de u";
    case "cote":
      return "Côté où h existe";
    case "limiteF":
      return "Limite de f";
    case "hypothese":
      return "Hypothèses du théorème";
    case "limiteH":
      return e.variante === "theoreme" ? "Limite de la composée" : "Limite de h";
  }
}

export function consigne(e: E, phase: PhaseComposee): Frag[] {
  switch (phase) {
    case "decomposer":
      return [tx("Quelle décomposition "), lx("h=g\\circ f"), tx(" convient ? On calcule d'abord "), lx("u=f(x)"), tx(", puis "), lx("g(u)"), tx(".")];
    case "limiteU":
      return [tx("Calcule la limite de "), lx("u=f(x)"), tx(" quand "), lx(`x\\to ${versL(e)}`), tx(".")];
    case "limitesU": {
      const u = e as ExerciceUnCote;
      return [tx("Pose "), lx(`u=${radicandeL(u)}`), tx(". Donne la limite de "), lx("u"), tx(" quand "), lx("x"), tx(" tend vers "), lx(`${u.p}`), tx(" à gauche, puis à droite.")];
    }
    case "cote":
      return [tx("Près de "), lx(`x=${(e as ExerciceUnCote).p}`), tx(", de quel côté la fonction "), lx("h"), tx(" est-elle définie ?")];
    case "limiteF":
      return [tx("Calcule "), lx(limL(versL(e), "f(x)")), tx(".")];
    case "hypothese":
      return [tx("Peut-on appliquer le théorème de la limite d'une fonction composée pour calculer "), lx(limL(versL(e), "g\\big(f(x)\\big)")), tx(" ?")];
    case "limiteH":
      if (e.variante === "theoreme") return [tx("Calcule "), lx(limL(versL(e), "g\\big(f(x)\\big)")), tx(". Si elle n'existe pas, écris « pas de limite ».")];
      return [tx("Déduis-en "), lx(limL(versL(e), "h(x)")), tx(".")];
  }
}

/** Consigne à l'écran (lot 2 de la saisie) : « pas de limite » se choisit par le bouton « la limite n'existe pas ». */
export function consigneEcran(e: E, phase: PhaseComposee): Frag[] {
  if (phase === "limiteH" && e.variante === "theoreme") return [tx("Calcule "), lx(limL(versL(e), "g\\big(f(x)\\big)")), tx(". Si elle n'existe pas, choisis « la limite n'existe pas ».")];
  return consigne(e, phase);
}

export function champs(e: E, phase: PhaseComposee): ChampEcran[] {
  switch (phase) {
    case "limiteU":
      return [{ label: "limite de u", labelLatex: `\\lim\\limits_{x\\to ${versL(e)}}u=`, ...(e.variante === "trigo" ? { placeholder: "ex : π/7 ou pi/7" } : { placeholder: "ex : 5/2", saisie: { type: "limite" } }) }];
    case "limitesU": {
      const u = e as ExerciceUnCote;
      return [
        { label: "limite de u à gauche", labelLatex: `\\lim\\limits_{x\\to ${u.p}^{-}}u=`, placeholder: "ex : 5/2", saisie: { type: "limite" } },
        { label: "limite de u à droite", labelLatex: `\\lim\\limits_{x\\to ${u.p}^{+}}u=`, placeholder: "ex : 5/2", saisie: { type: "limite" } },
      ];
    }
    case "limiteF":
      return [{ label: "limite de f", labelLatex: `\\lim\\limits_{x\\to ${versL(e)}}f(x)=`, placeholder: "ex : 5/2", saisie: { type: "limite" } }];
    case "limiteH":
      if (e.variante === "theoreme") return [{ label: "limite de g(f(x))", labelLatex: `\\lim\\limits_{x\\to ${versL(e)}}g\\big(f(x)\\big)=`, placeholder: "ex : 5/2", saisie: { type: "limite", nExistePas: "pas de limite" } }];
      return [{ label: "limite de h", labelLatex: `\\lim\\limits_{x\\to ${versL(e)}}h(x)=`, ...(e.variante === "trigo" ? { placeholder: "ex : √7/4 ou sqrt(7)/4" } : { placeholder: "ex : √7 ou sqrt(7)", saisie: { type: "limite" } }) }];
    default:
      return [];
  }
}

/* ------------------------------------------------------------------------------------------------
 * Choix
 * ---------------------------------------------------------------------------------------------- */

export function options(e: E, phase: PhaseComposee): OptionEcran[] {
  if (phase === "decomposer" && (e.variante === "racine" || e.variante === "trigo")) {
    return e.options.map((o) => ({ id: o.id, fragments: [lx(`f(x)=${o.f}`), tx(" et "), lx(`g(u)=${o.g}`)] }));
  }
  if (phase === "cote") {
    const p = (e as ExerciceUnCote).p;
    return [
      { id: "gauche", fragments: [tx("Seulement à gauche de "), lx(`${p}`), tx(" (pour "), lx(`x<${p}`), tx(")")] },
      { id: "droite", fragments: [tx("Seulement à droite de "), lx(`${p}`), tx(" (pour "), lx(`x>${p}`), tx(")")] },
      { id: "deux", fragments: [tx("Des deux côtés de "), lx(`${p}`)] },
    ];
  }
  const t = e as ExerciceTheoreme;
  return [
    { id: "oui", fragments: [tx("Oui : "), lx("f"), tx(" a une limite "), lx("\\beta"), tx(" en "), lx(versL(t)), tx(" et "), lx("g"), tx(" a une limite en "), lx("\\beta"), tx(".")] },
    { id: "nonG", fragments: [tx("Non : "), lx("g"), tx(" n'a pas de limite en "), lx("\\beta"), tx(".")] },
    { id: "nonF", fragments: [tx("Non : "), lx("f"), tx(" n'a pas de limite en "), lx(versL(t)), tx(".")] },
  ];
}

export function bonneOption(e: E, phase: PhaseComposee): string {
  if (phase === "decomposer") return "bonne";
  if (phase === "cote") return (e as ExerciceUnCote).cote > 0 ? "droite" : "gauche";
  return (e as ExerciceTheoreme).applicable ? "oui" : "nonG";
}

export function explicationChoix(e: E, phase: PhaseComposee): string {
  if (phase === "decomposer") return "« g ∘ f » se lit « g après f » : f agit en premier, sur x ; g agit ensuite, sur toute l'expression u = f(x).";
  if (phase === "cote") return "Une racine carrée n'existe que pour un nombre positif : h est définie du côté où u est positif.";
  const t = e as ExerciceTheoreme;
  if (t.applicable) return "Les deux hypothèses sont vérifiées : f tend vers β, et g(y) tend vers un nombre quand y tend vers β.";
  return t.familleG === "deplace"
    ? "Avec la définition du cours, y = β compte aussi : g vaut une autre valeur en β que tout près. Donc g n'a pas de limite en β."
    : "À gauche de β et à droite de β, g ne tend pas vers la même valeur : g n'a pas de limite en β.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides (deux niveaux : propriété du cours, puis posée pour l'instance — jamais la réponse)
 * ---------------------------------------------------------------------------------------------- */

const THEOREME_L = "\\lim\\limits_{x\\to\\alpha}f(x)=\\beta\\ \\text{ et }\\ \\lim\\limits_{y\\to\\beta}g(y)=L\\ \\Longrightarrow\\ \\lim\\limits_{x\\to\\alpha}g\\big(f(x)\\big)=L";

export function aide1(e: E, phase: PhaseComposee): AideEcran {
  switch (phase) {
    case "decomposer":
      return { texte: [tx("Cherche le calcul fait en dernier : c'est "), lx("g"), tx(". Tout ce qui est « à l'intérieur » forme "), lx("u=f(x)"), tx(".")] };
    case "limiteU":
      if (e.variante === "racine") return { texte: [tx("En l'infini, une fonction rationnelle a la même limite que le quotient des termes de plus haut degré (cours, point 9).")] };
      return { texte: [tx("Divise numérateur et dénominateur par "), lx("x"), tx(", ou garde les termes de plus haut degré. Un nombre divisé par un très grand nombre tend vers 0.")] };
    case "limiteH":
      if (e.variante === "theoreme") return { texte: [tx("Si le théorème s'applique, la réponse est la limite de "), lx("g"), tx(" en "), lx("\\beta"), tx(". Sinon, regarde ce que vaut "), lx("g\\big(f(x)\\big)"), tx(" pour "), lx("x"), tx(" proche de "), lx(versL(e)), tx(".")] };
      return { texte: [tx(`Théorème de la limite d'une fonction composée ${COURS_7} :`)], latex: THEOREME_L };
    case "limitesU":
      return { texte: [tx("Le numérateur tend vers un nombre non nul et le dénominateur vers 0 : la limite est infinie. Son signe dépend du signe du dénominateur de chaque côté.")] };
    case "cote":
      return { texte: [tx("Une racine carrée n'existe que pour un nombre positif ou nul.")] };
    case "limiteF":
      return { texte: [tx("Calcule la limite de "), lx("f"), tx(" seule, sans t'occuper de "), lx("g"), tx(" pour l'instant.")] };
    case "hypothese":
      return { texte: [tx(`Le théorème ${COURS_7} demande deux choses :`)], latex: THEOREME_L };
  }
}

export function aide2(e: E, phase: PhaseComposee): AideEcran | null {
  switch (phase) {
    case "decomposer":
      return e.variante === "trigo"
        ? { texte: [tx("Ici, le dernier calcul est le "), lx(e.fn === "sin" ? "\\sin" : "\\cos"), tx(" : il porte sur toute la parenthèse.")] }
        : { texte: [tx("Ici, le dernier calcul est la racine carrée : elle porte sur toute la fraction.")] };
    case "limiteU": {
      if (e.variante === "racine") {
        const r = e as ExerciceRacine;
        const dom = `\\dfrac{${coefDevantL(r.num[0])}x^{${r.num.length - 1}}}{${coefDevantL(r.den[0])}x^{2}}`;
        return { texte: [tx("Ici, garde les termes de plus haut degré :")], latex: dom };
      }
      const t = e as ExerciceTrigo;
      if (t.forme === "angle") return { texte: [tx("Ici, garde les termes en "), lx("x"), tx(" :")], latex: `\\dfrac{${t.n === 1 ? "" : t.n}\\pi x}{${t.d === 1 ? "" : t.d}x}` };
      return { texte: [tx("Ici, le numérateur reste constant et le dénominateur devient très grand.")] };
    }
    case "limiteH": {
      if (e.variante === "racine") return { texte: [tx("Ici, "), lx("g(u)=\\sqrt{u}"), tx(" : calcule la racine de la limite de "), lx("u"), tx(".")] };
      if (e.variante === "trigo") return { texte: [tx("Ici, "), lx(`g(u)=\\${e.fn} u`), tx(" : utilise les valeurs remarquables du cercle trigonométrique, en radians.")] };
      if (e.variante === "unCote")
        return e.exterieur === "racine"
          ? { texte: [tx("Ici, "), lx("u"), tx(" devient très grand : que devient "), lx("\\sqrt{u}"), tx(" ?")] }
          : { texte: [tx("Ici, "), lx("u"), tx(" devient très grand, donc "), lx("\\sqrt{u}"), tx(" aussi. Que devient "), lx(`\\dfrac{${e.k}}{\\sqrt{u}}`), tx(" ?")] };
      const t = e as ExerciceTheoreme;
      if (t.applicable) return { texte: [tx("Ici, calcule "), lx(`\\lim\\limits_{y\\to ${t.beta}}g(y)`), tx(".")] };
      if (t.familleG === "deplace")
        return { texte: [tx("Ici, demande-toi si "), lx(`f(x)=${t.beta}`), tx(" arrive pour des "), lx("x"), tx(" aussi proches de "), lx(versL(t)), tx(" que l'on veut.")] };
      return { texte: [tx("Ici, demande-toi si "), lx("f(x)"), tx(" prend des valeurs des deux côtés de "), lx(`${t.beta}`), tx(" quand "), lx("x"), tx(" approche de "), lx(versL(t)), tx(".")] };
    }
    case "limitesU": {
      const u = e as ExerciceUnCote;
      return {
        texte: [tx("Ici, le dénominateur vaut "), lx(`(${facteurL(u.p)})(${facteurL(u.q)})`), tx(" et le numérateur tend vers "), lx(`${polyVal(u.num, u.p)}`), tx(". Cherche le signe de "), lx(facteurL(u.q)), tx(" près de "), lx(`${u.p}`), tx(".")],
      };
    }
    case "cote":
      return { texte: [tx("Ici, regarde l'écran précédent : de quel côté de "), lx(`${(e as ExerciceUnCote).p}`), tx(" le nombre "), lx("u"), tx(" est-il positif ?")] };
    case "limiteF": {
      const t = e as ExerciceTheoreme;
      if (t.familleF === "xSinus") return { texte: [tx("Ici, "), lx("\\left|x\\sin\\dfrac{1}{x}\\right|\\leqslant |x|"), tx(" : pense au théorème du sandwich (cours, point 6).")] };
      if (t.familleF === "sinusSurX") return { texte: [tx("Ici, "), lx("-\\dfrac{1}{x}\\leqslant\\dfrac{\\sin x}{x}\\leqslant\\dfrac{1}{x}"), tx(" pour "), lx("x>0"), tx(" : pense au sandwich.")] };
      if (t.familleF === "trou") return { texte: [tx("Ici, factorise le numérateur : "), lx(`${polyL([1, 0, -t.a * t.a])}=(${facteurL(t.a)})(${facteurL(-t.a)})`), tx(".")] };
      return { texte: [tx("Ici, un nombre fixe divisé par un nombre de plus en plus grand.")] };
    }
    case "hypothese": {
      const t = e as ExerciceTheoreme;
      return { texte: [tx("Ici, "), lx(`\\beta=${t.beta}`), tx(". Regarde les valeurs de "), lx("g(y)"), tx(" pour "), lx("y"), tx(" proche de "), lx(`${t.beta}`), tx(", et aussi en "), lx(`y=${t.beta}`), tx(".")] };
    }
  }
}

export function messageIllisible(e: E, phase: PhaseComposee): string {
  if (phase === "limiteH" && e.variante === "theoreme") return MESSAGES_56.limiteExiste;
  if (e.variante === "trigo") return MESSAGES_56.valeurExacte;
  return MESSAGES_56.limiteExacte;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses (écran, papier, corrigé)
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, phase: PhaseComposee): Frag[] {
  switch (phase) {
    case "decomposer": {
      const o = options(e, phase).find((x) => x.id === "bonne");
      return o ? o.fragments : [];
    }
    case "limiteU": {
      const r = e as ExerciceRacine | ExerciceTrigo;
      return [lx(`${limL(versL(e), "u")}=${limUL(r)}`)];
    }
    case "limitesU": {
      const u = e as ExerciceUnCote;
      return [lx(`\\lim\\limits_{x\\to ${u.p}^{-}}u=${u.limUGauche.l}`), tx(" ; "), lx(`\\lim\\limits_{x\\to ${u.p}^{+}}u=${u.limUDroite.l}`)];
    }
    case "cote": {
      const o = options(e, phase).find((x) => x.id === bonneOption(e, phase));
      return o ? o.fragments : [];
    }
    case "limiteF":
      return [lx(`${limL(versL(e), "f(x)")}=${(e as ExerciceTheoreme).beta}`)];
    case "hypothese": {
      const o = options(e, phase).find((x) => x.id === bonneOption(e, phase));
      return o ? o.fragments : [];
    }
    case "limiteH":
      if (e.variante === "theoreme") {
        if (Number.isNaN(e.limH.v)) return [tx("La limite de "), lx("g\\big(f(x)\\big)"), tx(" en "), lx(versL(e)), tx(" n'existe pas.")];
        return [lx(`${limL(versL(e), "g\\big(f(x)\\big)")}=${e.limH.l}`)];
      }
      return [lx(`${limL(versL(e), "h(x)")}=${e.limH.l}`)];
  }
}

export function recap(e: E, phase: PhaseComposee): Frag[] {
  if (phase === "decomposer" && (e.variante === "racine" || e.variante === "trigo")) {
    const o = e.options.find((x) => x.id === "bonne")!;
    return [lx(`u=${o.f}`), tx(", "), lx(`h=${o.g}`)];
  }
  if (phase === "hypothese") return [tx(bonneOption(e, phase) === "oui" ? "Oui, le théorème s'applique." : "Non : g n'a pas de limite en β.")];
  return reponse(e, phase);
}

/** Expression de u (racine, trigo) pour le corrigé. */
export function uL(e: ExerciceRacine | ExerciceTrigo): string {
  return e.variante === "racine" ? `\\dfrac{${polyL(e.num)}}{${polyL(e.den)}}` : argTrigoL(e);
}
