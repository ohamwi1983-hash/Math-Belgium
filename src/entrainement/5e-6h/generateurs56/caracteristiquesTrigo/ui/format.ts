import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { apercuEnsemble, RACCOURCIS_ENSEMBLE } from "../../../../5e-4h/moteur5e/ensemblesReels";
import { familleL, npL, q, qL } from "../../communTrigo56/outilsTrigo56";
import type { NombrePi, Q } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceCT, ExerciceSinusoide, ExerciceTangente } from "../index";
import { absQ, periode, surOmega } from "../index";

/**
 * Couche C — textes de `56gen46` « Caractéristiques de sin, cos et tan » : écriture de f, consignes,
 * options (familles « … + kπ/ω » calculées, sans doublon), aides à deux niveaux, réponses. Renvois
 * « (cours, point 6) » pour sin et cos, « (cours, point 7) » pour tan.
 */

type E = ExerciceCT;
export type PhaseCT = "domaine" | "periode" | "image" | "racines" | "amplitude" | "asymptotes";
type P = PhaseCT;

export const coursDe = (e: E): string => (estTan(e) ? "(cours, point 7)" : "(cours, point 6)");
export const estTan = (e: E): boolean => e.variante === "tangente" || (e.variante === "reference" && e.fn === "tan");

export function phases(e: E): P[] {
  switch (e.variante) {
    case "reference":
      return e.fn === "tan" ? ["domaine", "periode", "image", "racines", "amplitude", "asymptotes"] : ["domaine", "periode", "image", "racines", "amplitude"];
    case "sinusoide":
      return e.b === 0 ? ["periode", "amplitude", "image", "racines"] : ["periode", "amplitude", "image"];
    case "tangente":
      return ["periode", "domaine", "racines", "amplitude"];
  }
}

export function estChoix(e: E, p: P): boolean {
  if (p === "periode") return false;
  if (e.variante === "sinusoide") return p === "racines";
  return true;
}

/* --- écritures ------------------------------------------------------------------------------ */

/** Argument ωx : « 2x », « \dfrac{x}{2} », « \pi x », « \dfrac{\pi x}{2} ». */
export function argL(omega: NombrePi): string {
  const { n, d } = omega.c;
  const num = `${n === 1 ? "" : n}${omega.pi ? "\\pi " : ""}x`;
  return d === 1 ? num : `\\dfrac{${num}}{${d}}`;
}
const coefL = (A: Q): string => (A.n === 1 && A.d === 1 ? "" : A.n === -1 && A.d === 1 ? "-" : qL(A));
const appel = (fn: string, omega: NombrePi): string => (omega.c.d === 1 ? `\\${fn}(${argL(omega)})` : `\\${fn}\\left(${argL(omega)}\\right)`);

export function fL(e: E): string {
  if (e.variante === "reference") return `\\${e.fn} x`;
  if (e.variante === "tangente") return `${coefL(e.A)}${appel("tan", e.omega)}`;
  const b = e.b === 0 ? "" : e.b > 0 ? `+${e.b}` : `${e.b}`;
  return `${coefL(e.A)}${appel(e.fn, e.omega)}${b}`;
}
export const appelSansCoefL = (e: ExerciceSinusoide | ExerciceTangente): string => appel(e.variante === "tangente" ? "tan" : e.fn, e.omega);

export const periodeL = (e: E): string => npL(periode(e));
export const amplitudeL = (e: E): string => (estTan(e) ? "" : e.variante === "reference" ? "1" : qL(absQ(e.A)));
export function imageBornes(e: E): [number, number] | null {
  if (estTan(e)) return null;
  if (e.variante === "reference") return [-1, 1];
  if (e.variante !== "sinusoide") return null;
  const a = Math.abs(e.A.n / e.A.d);
  return [e.b - a, e.b + a];
}
export const nombreQL = (x: number): string => {
  const r = Math.round(x * 2);
  return r % 2 === 0 ? `${r / 2}` : qL(q(r, 2));
};
export function imageL(e: E): string {
  const bornes = imageBornes(e);
  if (!bornes) return "\\mathbb{R}";
  return `[${nombreQL(bornes[0])}\\,;${nombreQL(bornes[1])}]`;
}

/** Familles du cours, pour ω donné (référence : ω = 1). */
type SorteFamille = "k" | "demi" | "deux" | "kpi" | "pi2" | "demi2";
const UN: NombrePi = { c: q(1), pi: 0 };
function omegaDe(e: E): NombrePi {
  return e.variante === "reference" ? UN : e.omega;
}
export function familleDe(e: E, sorte: SorteFamille, variable = "x"): string {
  const w = omegaDe(e);
  switch (sorte) {
    case "k":
      return familleL(null, surOmega(q(1), w), variable);
    case "demi":
      return familleL(surOmega(q(1, 2), w), surOmega(q(1), w), variable);
    case "deux":
      return familleL(null, surOmega(q(2), w), variable);
    case "kpi":
      return familleL(null, { c: q(1), pi: 1 }, variable);
    case "pi2":
      return familleL({ c: q(1, 2), pi: 1 }, { c: q(1), pi: 1 }, variable);
    case "demi2":
      return familleL(surOmega(q(1, 2), w), surOmega(q(2), w), variable);
  }
}
/** Ensemble « ℝ ∖ {π/(2ω) + kπ/ω (k ∈ ℤ)} » (à partir d'une famille « x = … »). */
const priveL = (famille: string): string => `\\mathbb{R}\\setminus\\left\\{${famille.replace(/^x=/, "")}\\right\\}`;

/** Racines attendues (sorte) : sin et tan → k ; cos → demi. */
export const sorteRacines = (e: E): SorteFamille => (e.variante === "reference" ? (e.fn === "cos" ? "demi" : "k") : e.variante === "sinusoide" && e.fn === "cos" ? "demi" : "k");

/* --- consignes ------------------------------------------------------------------------------ */

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${fL(e)}`), tx(" ("), lx("x"), tx(" en radians).")];
}

export function libelle(_e: E, p: P): string {
  return { domaine: "Domaine", periode: "Période", image: "Ensemble image", racines: "Racines", amplitude: "Amplitude", asymptotes: "Asymptotes verticales" }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "domaine":
      return [tx("Quel est le domaine de "), lx("f"), tx(" ?")];
    case "periode":
      return [tx("Quelle est la période de "), lx("f"), tx(" ? Donne la valeur exacte.")];
    case "image":
      return e.variante === "sinusoide" ? [tx("Quel est l'ensemble image de "), lx("f"), tx(" ? Écris-le sous la forme d'un intervalle.")] : [tx("Quel est l'ensemble image de "), lx("f"), tx(" ?")];
    case "racines":
      return [tx("Quelles sont les racines de "), lx("f"), tx(" (les réels où elle s'annule) ?")];
    case "amplitude":
      return e.variante === "sinusoide" ? [tx("Quelle est l'amplitude de "), lx("f"), tx(" ?")] : [tx("Quelle est l'amplitude de "), lx("f"), tx(" ?")];
    case "asymptotes":
      return [tx("Quelles sont les asymptotes verticales du graphique de "), lx("f"), tx(" ?")];
  }
}

/* --- modes ---------------------------------------------------------------------------------- */

function optionsUniques(liste: { id: string; latex: string }[]): OptionEcran[] {
  const vus = new Set<string>();
  const out: OptionEcran[] = [];
  for (const o of liste) {
    if (vus.has(o.latex)) continue;
    vus.add(o.latex);
    out.push({ id: o.id, fragments: [lx(o.latex)] });
  }
  return out;
}

export function optionsDomaine(e: E): OptionEcran[] {
  if (e.variante === "reference") {
    return optionsUniques([
      { id: "R", latex: "\\mathbb{R}" },
      { id: "Rdemi", latex: priveL(familleDe(e, "demi")) },
      { id: "Rk", latex: priveL(familleDe(e, "k")) },
      { id: "m11", latex: "[-1\\,;1]" },
    ]);
  }
  return optionsUniques([
    { id: "Rdemi", latex: priveL(familleDe(e, "demi")) },
    { id: "Rpi2", latex: priveL(familleDe(e, "pi2")) },
    { id: "Rk", latex: priveL(familleDe(e, "k")) },
    { id: "R", latex: "\\mathbb{R}" },
  ]);
}
const OPTIONS_IMAGE: OptionEcran[] = [
  { id: "m11", fragments: [lx("[-1\\,;1]")] },
  { id: "R", fragments: [lx("\\mathbb{R}")] },
  { id: "01", fragments: [lx("[0\\,;1]")] },
  { id: "m11o", fragments: [lx("\\mathopen{]}-1\\,;1\\mathclose{[}")] },
];
const ORDRE_RACINES: SorteFamille[] = ["k", "demi", "deux", "kpi", "pi2", "demi2"];
export function optionsRacines(e: E): OptionEcran[] {
  const candidats = ORDRE_RACINES.map((s) => ({ id: s, latex: familleDe(e, s) }));
  const uniques = optionsUniques(candidats);
  // Quatre options : la bonne, puis les premières autres dans l'ordre fixe.
  const bonne = sorteRacines(e);
  const autres = uniques.filter((o) => o.id !== bonne).slice(0, 3).map((o) => o.id);
  return uniques.filter((o) => o.id === bonne || autres.includes(o.id));
}
export function optionsAmplitude(e: E): OptionEcran[] {
  const A = e.variante === "tangente" ? Math.abs(e.A.n / e.A.d) : 1;
  const nombres = [...new Set([1, 2, A])].sort((x, y) => x - y);
  return [
    ...nombres.map((x) => ({ id: `n${x}`, fragments: [lx(nombreQL(x))] })),
    { id: "aucune", fragments: [tx("Aucune : la fonction n'a ni maximum ni minimum.")] },
  ];
}
export function optionsAsymptotes(e: E): OptionEcran[] {
  return [
    { id: "demi", fragments: [lx(familleDe(e, "demi"))] },
    { id: "k", fragments: [lx(familleDe(e, "k"))] },
    { id: "demi2", fragments: [lx(familleDe(e, "demi2"))] },
    { id: "aucune", fragments: [tx("Aucune asymptote verticale.")] },
  ];
}

export function mode(e: E, p: P): ModeEcran {
  switch (p) {
    case "domaine":
      return { type: "choix", options: optionsDomaine(e) };
    case "image":
      return e.variante === "sinusoide"
        ? { type: "champs", champs: [{ label: "Ensemble image", labelLatex: "\\text{im}\\,f=", placeholder: "ex. : [−2 ; 4]", apercuLatex: apercuEnsemble, raccourcis: RACCOURCIS_ENSEMBLE }] }
        : { type: "choix", options: OPTIONS_IMAGE };
    case "racines":
      return { type: "choix", options: optionsRacines(e) };
    case "amplitude":
      return e.variante === "sinusoide" ? { type: "champs", champs: [{ label: "Amplitude", labelLatex: "\\text{amplitude}=", placeholder: "ex. : 5/2" }] } : { type: "choix", options: optionsAmplitude(e) };
    case "asymptotes":
      return { type: "choix", options: optionsAsymptotes(e) };
    case "periode":
      return { type: "champs", champs: [{ label: "Période", labelLatex: "T=", placeholder: "ex. : 2π/3", raccourcis: [{ libelle: "π", texte: "π" }] }] };
  }
}

export function bonneOption(e: E, p: P): string {
  switch (p) {
    case "domaine":
      return e.variante === "reference" && e.fn !== "tan" ? "R" : "Rdemi";
    case "image":
      return estTan(e) ? "R" : "m11";
    case "racines":
      return sorteRacines(e);
    case "amplitude":
      return estTan(e) ? "aucune" : "n1";
    case "asymptotes":
      return "demi";
    default:
      return "";
  }
}

/* --- aides ---------------------------------------------------------------------------------- */

export function aide1(e: E, p: P): AideEcran {
  const c = coursDe(e);
  switch (p) {
    case "domaine":
      return estTan(e) ? { texte: [tx(`La tangente est le quotient du sinus par le cosinus ${c} : elle n'existe pas là où le cosinus s'annule.`)] } : { texte: [tx(`Le point image existe pour tout réel ${c}.`)] };
    case "periode":
      if (e.variante === "reference") return { texte: [tx(`La période est le plus petit nombre T > 0 tel que la courbe se répète après T ${c}. Pense au cercle trigonométrique.`)] };
      return e.variante === "tangente" ? { texte: [tx(`La période de tan est π ${c} ; pour tan(ωx), elle est divisée par |ω| :`)], latex: "T=\\dfrac{\\pi}{|\\omega|}" } : { texte: [tx(`La période de sin et de cos est 2π ${c} ; pour A sin(ωx) + b, elle est divisée par |ω| :`)], latex: "T=\\dfrac{2\\pi}{|\\omega|}" };
    case "image":
      if (e.variante === "sinusoide") return { texte: [tx(`On part de −1 ≤ sin ≤ 1 (ou cos), on multiplie par A, puis on ajoute b ${c}.`)] };
      return estTan(e) ? { texte: [tx("Sur la tangente au cercle en A, le point T peut monter ou descendre aussi loin qu'on veut.")] } : { texte: [tx(`Le sinus et le cosinus sont les coordonnées d'un point du cercle de rayon 1 ${c}.`)] };
    case "racines":
      return { texte: [tx(`Sur le cercle, le sinus (et la tangente) s'annule aux points de l'axe horizontal, le cosinus aux points de l'axe vertical ${c}.`)] };
    case "amplitude":
      return { texte: [tx(`L'amplitude est la moitié de l'écart entre le maximum et le minimum ${c}.`)] };
    case "asymptotes":
      return { texte: [tx(`Le graphique de tan a une asymptote verticale là où tan n'est pas définie ${c}.`)] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "domaine":
      return estTan(e) ? { texte: [tx("Ici, cherche les réels x tels que "), lx(e.variante === "tangente" ? `\\cos(${argL(e.omega)})=0` : "\\cos x=0"), tx(".")] } : { texte: [tx("Ici, peux-tu placer sur le cercle le point image de n'importe quel réel, même négatif ou très grand ?")] };
    case "periode":
      if (e.variante === "reference") return { texte: [tx(e.fn === "tan" ? "Ici, deux points diamétralement opposés du cercle ont la même tangente : quel angle les sépare ?" : "Ici, après un tour complet du cercle, on retrouve le même point : combien mesure un tour ?")] };
      return { texte: [tx("Ici, "), lx(`\\omega=${npL(e.omega)}`), tx(" : divise "), lx(e.variante === "tangente" ? "\\pi" : "2\\pi"), tx(" par ce nombre.")] };
    case "image":
      if (e.variante === "sinusoide") return { texte: [tx("Ici, "), lx(`|A|=${amplitudeL(e)}`), tx(" et "), lx(`b=${e.b}`), tx(" : le minimum est b − |A|, le maximum b + |A|.")] };
      return estTan(e) ? { texte: [tx("Ici, tan x prend toutes les valeurs réelles quand x s'approche des valeurs interdites.")] } : { texte: [tx("Ici, jusqu'où peut monter ou descendre un point du cercle de rayon 1 ? Le point A(1 ; 0) est-il sur le cercle ?")] };
    case "racines":
      if (e.variante === "reference") return { texte: [tx(e.fn === "cos" ? "Ici, repère les points du cercle d'abscisse nulle : quels angles leur correspondent, et tous les combien reviennent-ils ?" : "Ici, repère les points du cercle d'ordonnée nulle : quels angles leur correspondent, et tous les combien reviennent-ils ?")] };
      return { texte: [tx("Ici, écris "), lx(`${appelSansCoefL(e)}=0`), tx(" : l'argument "), lx(argL(e.omega)), tx(sorteRacines(e) === "demi" ? " vaut π/2 + kπ ; divise par ω." : " vaut kπ ; divise par ω.")] };
    case "amplitude":
      if (e.variante === "sinusoide") return { texte: [tx("Ici, "), lx(`A=${qL(e.A)}`), tx(" : l'amplitude est toujours positive.")] };
      return estTan(e) ? { texte: [tx("Ici, la fonction a-t-elle un maximum ? un minimum ?")] } : { texte: [tx("Ici, le maximum vaut 1 et le minimum −1.")] };
    case "asymptotes":
      return { texte: [tx("Ici, ce sont les droites verticales passant par les valeurs exclues du domaine.")] };
  }
}

export function messageIllisible(_e: E, p: P): string {
  if (p === "periode") return "Écris un nombre exact, avec π si besoin (par exemple 2π/3 ou 4). Cette saisie ne compte pas comme une tentative.";
  if (p === "amplitude") return "Écris un nombre, par exemple 3 ou 1/2. Cette saisie ne compte pas comme une tentative.";
  if (p === "image") return "Écris un intervalle avec des crochets, par exemple [−2 ; 4]. Cette saisie ne compte pas comme une tentative.";
  return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses ------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  switch (p) {
    case "domaine":
      return [lx(`\\text{dom}\\,f=${estTan(e) ? priveL(familleDe(e, "demi")) : "\\mathbb{R}"}`)];
    case "periode":
      return [lx(`T=${periodeL(e)}`)];
    case "image":
      return [lx(`\\text{im}\\,f=${imageL(e)}`)];
    case "racines":
      return [lx(familleDe(e, sorteRacines(e)))];
    case "amplitude":
      return estTan(e) ? [tx("Aucune : la fonction n'a ni maximum ni minimum.")] : [tx("L'amplitude vaut "), lx(amplitudeL(e)), tx(".")];
    case "asymptotes":
      return [tx("Les droites "), lx(familleDe(e, "demi"))];
  }
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  if (p === "domaine") return estTan(e) ? "tan n'est pas définie là où le cosinus s'annule." : "sin et cos sont définies pour tout réel.";
  if (p === "image") return estTan(e) ? "tan prend toutes les valeurs réelles." : "Le sinus et le cosinus sont compris entre −1 et 1, bornes comprises.";
  if (p === "racines") return sorteRacines(e) === "demi" ? "Le cosinus s'annule en π/2 + kπ." : "Le sinus et la tangente s'annulent en kπ.";
  if (p === "amplitude") return estTan(e) ? "tan n'a ni maximum ni minimum : pas d'amplitude." : "L'amplitude est la moitié de max − min.";
  return "Les asymptotes verticales passent par les valeurs exclues du domaine.";
}

export function reponseBreve(e: E): Frag[] {
  const morceaux: Frag[] = [];
  phases(e).forEach((p, i) => {
    if (i > 0) morceaux.push(tx(" ; "));
    const r = reponse(e, p);
    morceaux.push(...(p === "amplitude" ? (estTan(e) ? [tx("pas d'amplitude")] : [tx("amplitude "), lx(amplitudeL(e))]) : p === "racines" ? [tx("racines "), ...r] : p === "asymptotes" ? [tx("asymptotes "), lx(familleDe(e, "demi"))] : r));
  });
  morceaux.push(tx("."));
  return morceaux;
}
