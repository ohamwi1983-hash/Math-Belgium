// Copie 5e (6h) de `5e-4h/ui5e/formatFonctionAsymptotes.ts` (56gen62 ← 5gen65, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceFonctionAsymptotes } from "../core/fonctionAsymptotes";
import { estDeuxAV, estGraphique, estOblique, FENETRE, fonction, limiteDroite, numerateurEnP } from "../core/fonctionAsymptotes";
import type { AideEcran, ChampEcran, Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { limiteL, limL, parL, plusL, pointC, polyL } from "../../../../5e-4h/ui5e/ecrituresLimitesLotG";
import type { SpecGraphe } from "../../../../5e-4h/ui5e/figureLimitesLotG";
import { grapheSvg } from "../../../../5e-4h/ui5e/figureLimitesLotG";

/**
 * Couche C — textes et figure de `5gen65` « Retrouver une fonction à partir de ses asymptotes » :
 * forme, données, consignes, champs, aides à deux niveaux, réponses ; figure (énoncé des variantes
 * graphiques, figure annotée du corrigé). Source unique de l'écran, du papier et du corrigé.
 */

type E = ExerciceFonctionAsymptotes;
export type PhaseFonctionAsymptotes = "av" | "horiz" | "point" | "fonction" | "verifier";
export const PHASES: PhaseFonctionAsymptotes[] = ["av", "horiz", "point", "fonction", "verifier"];

// ============================================================================
// Écritures.
// ============================================================================

export const formeL = (e: E): string => (estDeuxAV(e) ? "f(x)=k+\\dfrac{n}{(x-r)(x-s)}" : estOblique(e) ? "f(x)=mx+p+\\dfrac{c}{x-r}" : "f(x)=\\dfrac{ax+b}{x+d}");
export const avL = (e: E): string => (estDeuxAV(e) ? `x=${e.d.p}\\text{ et }x=${e.d.s}` : `x=${e.d.p}`);
/** Dénominateur de la variante « deux AV » : « (x+1)(x-2) », « x(x-3) ». */
export function den2L(e: E): string {
  const fac = (r: number) => (r === 0 ? "x" : `(${polyL([1, -r])})`);
  const a = fac(e.d.p);
  const b = fac(e.d.s);
  return a === "x" ? `x${b}` : b === "x" ? `x${a}` : `${a}${b}`;
}
export const horizL = (e: E): string => (estOblique(e) ? `y=${polyL([e.d.m, e.d.q])}` : `y=${e.d.k}`);
export const pointL = (e: E): string => `A(${e.d.x0}\\,;${e.d.y0})`;
const denL = (e: E): string => polyL([1, -e.d.p]);

/** f(x) trouvée (sans « f(x) = »). */
export function fL(e: E): string {
  const d = e.d;
  if (estOblique(e)) return `${polyL([d.m, d.q])}${d.c < 0 ? "-" : "+"}\\dfrac{${Math.abs(d.c)}}{${denL(e)}}`;
  if (estDeuxAV(e)) return `${d.k}${d.n < 0 ? "-" : "+"}\\dfrac{${Math.abs(d.n)}}{${den2L(e)}}`;
  return `\\dfrac{${polyL([d.k, d.b])}}{${denL(e)}}`;
}

export const nomHoriz = (e: E): string => (estOblique(e) ? "oblique" : "horizontale");

/** Inconnue de l'écran « point ». */
export const inconnuePoint = (e: E): string => (estDeuxAV(e) ? "n" : estOblique(e) ? "c" : "b");

// ============================================================================
// Figure.
// ============================================================================

export function specFigure(e: E, corrige = false): SpecGraphe {
  const d = e.d;
  const f = fonction(e);
  return {
    ...FENETRE,
    branches: estDeuxAV(e)
      ? [
          { f, de: -Infinity, a: d.p },
          { f, de: d.p, a: d.s },
          { f, de: d.s, a: Infinity },
        ]
      : [
          { f, de: -Infinity, a: d.p },
          { f, de: d.p, a: Infinity },
        ],
    av: estDeuxAV(e) ? [d.p, d.s] : [d.p],
    ah: estOblique(e) ? [] : [d.k],
    ao: estOblique(e) ? [{ m: d.m, q: d.q }] : [],
    points: [{ x: d.x0, y: d.y0, label: corrige ? `A(${d.x0 < 0 ? "−" : ""}${Math.abs(d.x0)} ; ${d.y0 < 0 ? "−" : ""}${Math.abs(d.y0)})` : "A" }],
    carreau: corrige ? 17 : 19,
    police: 10,
    etiquettes: corrige,
    couleur: corrige,
  };
}

export const figureEcran = (e: E): string => grapheSvg({ ...specFigure(e), carreau: 24, police: 11 });
export const figurePapier = (e: E, corrige = false): string => grapheSvg(specFigure(e, corrige));

// ============================================================================
// Écrans.
// ============================================================================

export const LIBELLES: Record<PhaseFonctionAsymptotes, string> = {
  av: "Asymptote verticale",
  horiz: "Asymptote horizontale ou oblique",
  point: "Point du graphe",
  fonction: "Expression de f",
  verifier: "Vérification",
};

export function libelle(e: E, p: PhaseFonctionAsymptotes): string {
  if (p === "horiz") return `Asymptote ${nomHoriz(e)}`;
  if (p === "av" && estDeuxAV(e)) return "Asymptotes verticales";
  return LIBELLES[p];
}

export function consigneGenerale(e: E): Frag[] {
  if (estGraphique(e))
    return [tx("Le graphique représente une fonction f de la forme "), lx(formeL(e)), tx(". Il est complet : les asymptotes sont en pointillés et le point A est sur un nœud du quadrillage. On veut retrouver f(x).")];
  if (estDeuxAV(e)) return [tx("Une fonction f est de la forme "), lx(formeL(e)), tx(", avec "), lx("r<s"), tx(". Son graphe admet les asymptotes verticales "), lx(avL(e)), tx(", l'asymptote horizontale "), lx(horizL(e)), tx(" et passe par le point "), lx(pointL(e)), tx(". On veut retrouver f(x).")];
  return [tx("Une fonction f est de la forme "), lx(formeL(e)), tx(". Son graphe admet l'asymptote verticale "), lx(avL(e)), tx(`, l'asymptote ${nomHoriz(e)} `), lx(horizL(e)), tx(" et passe par le point "), lx(pointL(e)), tx(". On veut retrouver f(x).")];
}

export function consigne(e: E, p: PhaseFonctionAsymptotes): Frag[] {
  const g = estGraphique(e);
  const ob = estOblique(e);
  if (estDeuxAV(e) && p === "av") return [tx("Traduis les asymptotes verticales "), lx(avL(e)), tx(". Le dénominateur "), lx("(x-r)(x-s)"), tx(" doit s'annuler en ces deux valeurs : donne r et s, avec "), lx("r<s"), tx(".")];
  if (estDeuxAV(e) && p === "horiz") return [tx("Traduis l'asymptote horizontale "), lx(horizL(e)), tx(". Donne k.")];
  if (p === "av") {
    const debut = g ? [tx("Lis l'asymptote verticale sur le graphique. ")] : [tx("Traduis l'asymptote verticale "), lx(avL(e)), tx(". ")];
    return ob ? [...debut, tx("Le dénominateur "), lx("x-r"), tx(" doit s'y annuler : donne r.")] : [...debut, tx("Le dénominateur "), lx("x+d"), tx(" doit s'y annuler : donne d.")];
  }
  if (p === "horiz") {
    const debut = g ? [tx(`Lis l'asymptote ${nomHoriz(e)} sur le graphique. `)] : [tx(`Traduis l'asymptote ${nomHoriz(e)} `), lx(horizL(e)), tx(". ")];
    return ob ? [...debut, tx("Donne m et p.")] : [...debut, tx("Donne a.")];
  }
  if (p === "point") {
    const debut = g ? [tx("Lis les coordonnées de A. ")] : [tx("Le point "), lx(pointL(e)), tx(" est sur le graphe. ")];
    return [...debut, tx("Remplace x et f(x) par ses coordonnées et calcule "), lx(inconnuePoint(e)), tx(".")];
  }
  if (p === "fonction") return [tx("Écris f(x) avec les valeurs trouvées.")];
  return [tx("Vérifie que "), lx(avL(e)), tx(" est bien une asymptote verticale : donne "), lx(`${limL(pointC(e.d.p, "+"))}f(x)`), tx(".")];
}

const RACCOURCIS_X = [
  { libelle: "x", texte: "x" },
  { libelle: "/", texte: "/" },
  { libelle: "( )", texte: "()" },
];

export function champs(e: E, p: PhaseFonctionAsymptotes): ChampEcran[] {
  const ob = estOblique(e);
  if (estDeuxAV(e) && p === "av") return [{ label: "r", labelLatex: "r=", placeholder: "ex. : −7" }, { label: "s", labelLatex: "s=", placeholder: "ex. : 9" }];
  if (estDeuxAV(e) && p === "horiz") return [{ label: "k", labelLatex: "k=", placeholder: "ex. : 7" }];
  if (p === "av") return [ob ? { label: "r", labelLatex: "r=", placeholder: "ex. : 9" } : { label: "d", labelLatex: "d=", placeholder: "ex. : 9" }];
  if (p === "horiz") return ob ? [{ label: "m", labelLatex: "m=", placeholder: "ex. : 7" }, { label: "p", labelLatex: "p=", placeholder: "ex. : −8" }] : [{ label: "a", labelLatex: "a=", placeholder: "ex. : 7" }];
  if (p === "point") return [{ label: inconnuePoint(e), labelLatex: `${inconnuePoint(e)}=`, placeholder: "ex. : 15" }];
  if (p === "fonction") return [{ label: "f(x)", labelLatex: "f(x)=", placeholder: ob ? "ex. : 3x − 2 + 5/(x + 4)" : "ex. : (3x − 2)/(x + 4)", apercu: true, raccourcis: RACCOURCIS_X }];
  return [{ label: "Limite à droite", labelLatex: `${limL(pointC(e.d.p, "+"))}f(x)=`, placeholder: "ex. : +∞ ou −∞", raccourcis: [{ libelle: "+∞", texte: "+∞" }, { libelle: "−∞", texte: "−∞" }] }];
}

export function aide1(e: E, p: PhaseFonctionAsymptotes): AideEcran {
  const ob = estOblique(e);
  if (p === "av") return { texte: [tx("Une fonction rationnelle a une asymptote verticale là où son dénominateur s'annule (et pas son numérateur).")] };
  if (p === "horiz" && estDeuxAV(e)) return { texte: [tx("En l'infini, une fraction dont le numérateur est un nombre et le dénominateur un polynôme tend vers 0 :")], latex: "\\lim\\limits_{x\\to\\pm\\infty}\\dfrac{n}{(x-r)(x-s)}=0" };
  if (p === "horiz") {
    if (ob) return { texte: [tx("La droite "), lx("y=mx+p"), tx(" est asymptote oblique quand l'écart tend vers 0 en l'infini :")], latex: "f(x)-(mx+p)=\\dfrac{c}{x-r}\\ \\xrightarrow[x\\to\\pm\\infty]{}\\ 0" };
    return { texte: [tx("En l'infini, un quotient de deux polynômes de même degré tend vers le quotient des coefficients des termes de plus haut degré :")], latex: "\\lim\\limits_{x\\to\\pm\\infty}\\dfrac{ax+b}{x+d}=\\dfrac{a}{1}" };
  }
  if (p === "point") return { texte: [tx("Un point est sur le graphe quand ses coordonnées vérifient "), lx("y=f(x)"), tx(" : remplace x par l'abscisse et f(x) par l'ordonnée, puis isole l'inconnue.")] };
  if (p === "fonction") return { texte: [tx("Remplace chaque lettre de la forme donnée par la valeur trouvée aux écrans précédents.")] };
  return { texte: [tx("Près de p, le numérateur tend vers un nombre non nul et le dénominateur vers 0 : la limite est infinie ; son signe vient des signes du numérateur et du dénominateur.")] };
}

export function aide2(e: E, p: PhaseFonctionAsymptotes): AideEcran | null {
  const d = e.d;
  const ob = estOblique(e);
  if (estDeuxAV(e)) {
    if (p === "av") return { texte: [tx("Ici "), lx("(x-r)(x-s)"), tx(" doit valoir 0 pour "), lx(`x=${d.p}`), tx(" et pour "), lx(`x=${d.s}`), tx(" : un produit est nul quand l'un de ses facteurs l'est.")] };
    if (p === "horiz") return { texte: [tx("Ici f(x) tend vers k en l'infini : k est l'ordonnée de l'asymptote horizontale "), lx(horizL(e)), tx(".")] };
    if (p === "point") return { texte: [tx("Avec k, r et s trouvés, l'égalité à résoudre est :")], latex: `${d.k}+\\dfrac{n}{(${d.x0}${plusL(-d.p)})(${d.x0}${plusL(-d.s)})}=${d.y0}` };
    if (p === "fonction") return { texte: [tx("Le dénominateur s'écrit "), lx(den2L(e)), tx(" ; écris le reste de la forme avec tes valeurs.")] };
    if (p === "verifier") return { texte: [tx("Près de "), lx(`${d.p}`), tx(", le facteur "), lx(polyL([1, -d.s])), tx(" tend vers "), lx(`${d.p - d.s}`), tx(", le facteur "), lx(polyL([1, -d.p])), tx(" tend vers "), lx("0^+"), tx(", et n vaut "), lx(`${d.n}`), tx(".")] };
  }
  if (p === "av") return ob ? { texte: [tx("Ici "), lx("x-r"), tx(" doit valoir 0 pour "), lx(`x=${d.p}`), tx(".")] } : { texte: [tx("Ici "), lx("x+d"), tx(" doit valoir 0 pour "), lx(`x=${d.p}`), tx(" : résous l'équation")], latex: `${d.p}+d=0` };
  if (p === "horiz") return ob ? { texte: [tx("Compare "), lx("y=mx+p"), tx(" et "), lx(horizL(e)), tx(" coefficient par coefficient.")] } : { texte: [tx("Ici cette limite doit valoir l'ordonnée de l'asymptote horizontale :")], latex: `\\dfrac{a}{1}=${d.k}` };
  if (p === "point") {
    if (ob) return { texte: [tx("Avec m, p et r trouvés, l'égalité à résoudre est :")], latex: `${d.m}\\cdot ${parL(d.x0)}${plusL(d.q)}+\\dfrac{c}{${d.x0}${plusL(-d.p)}}=${d.y0}` };
    return { texte: [tx("Avec a et d trouvés, l'égalité à résoudre est :")], latex: `\\dfrac{${d.k}\\cdot ${parL(d.x0)}+b}{${d.x0}${plusL(-d.p)}}=${d.y0}` };
  }
  if (p === "fonction") return { texte: [tx("Le dénominateur s'écrit "), lx(denL(e)), tx(" ; écris le reste de la forme avec tes valeurs.")] };
  return { texte: [tx(ob ? "Ici le numérateur de la fraction vaut " : "Ici le numérateur tend vers "), lx(`${numerateurEnP(e)}`), tx(" et le dénominateur "), lx(denL(e)), tx(" tend vers "), lx("0^+"), tx(".")] };
}

export function reponse(e: E, p: PhaseFonctionAsymptotes): Frag[] {
  const d = e.d;
  const ob = estOblique(e);
  if (estDeuxAV(e)) {
    if (p === "av") return [lx(`r=${d.p}`), tx(" et "), lx(`s=${d.s}`), tx(" (dénominateur "), lx(den2L(e)), tx(")")];
    if (p === "horiz") return [lx(`k=${d.k}`)];
    if (p === "point") return [lx(`n=${d.n}`)];
  }
  if (p === "av") return ob ? [lx(`r=${d.p}`)] : [lx(`d=${-d.p}`), tx(" (dénominateur "), lx(denL(e)), tx(")")];
  if (p === "horiz") return ob ? [lx(`m=${d.m}`), tx(" et "), lx(`p=${d.q}`)] : [lx(`a=${d.k}`)];
  if (p === "point") return [lx(ob ? `c=${d.c}` : `b=${d.b}`)];
  if (p === "fonction") return [lx(`f(x)=${fL(e)}`)];
  return [lx(`${limL(pointC(d.p, "+"))}f(x)=${limiteL(limiteDroite(e))}`)];
}

export const recap = reponse;

export function messageIllisible(_e: E, p: PhaseFonctionAsymptotes): string {
  if (p === "fonction") return "Expression non reconnue : écris f(x) avec x, par exemple (3x − 2)/(x + 4) ou 2x + 1 + 3/(x − 2). Cette saisie ne compte pas comme une tentative.";
  if (p === "verifier") return "Limite non reconnue : écris +∞ ou −∞ (ou « inf », « -inf »), ou un nombre. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un entier, par exemple 3 ou −2. Cette saisie ne compte pas comme une tentative.";
}
