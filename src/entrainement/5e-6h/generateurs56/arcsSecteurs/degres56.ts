import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { nbL } from "../../../5e-4h/ui5e/nombresTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { pgcd } from "../../commun56/lecture56";
import { choisir56, estDecimaleSeule, lireT56, statutT56, tolDirect } from "../communTrigo56";

/**
 * 56gen30, variantes AJOUTÉES EN FIN de catalogue (manuel 5e (6h), synthèse 2, exploration 2, exercice 6) :
 * - « degres » : arc et secteur EN DEGRÉS sans convertir (s = θ°/360°·2πr, A = θ°/360°·πr²), et la même
 *   question avec un angle donné en radians (s = rθ, A = ½r²θ) ; quatre formes tirées au hasard (arc et aire
 *   en degrés ; deux arcs ; deux aires ; deux rayons depuis un arc connu) — deux écrans chacune ;
 * - « partage » : cercle partagé en n arcs égaux — angle en degrés, en radians (exact), longueur d'un arc,
 *   aire d'un secteur (quatre écrans).
 * Réponses au centième (tolérance : un centième, arrondi ou troncature), aucune valeur exacte demandée sauf l'angle en π.
 */

export type FormeDegres = "arcAire" | "deuxArcs" | "deuxAires" | "deuxRayons";
export type PhaseDegres = "q1" | "q2" | "angleDeg" | "angleRad" | "arc" | "aire";

export interface ExerciceDegres {
  famille56: "degres" | "partage";
  forme: FormeDegres | "partage";
  /** Rayon (cm) — inconnu pour « deuxRayons ». */
  r: number;
  /** Angle en degrés (entier). */
  deg: number;
  /** Second angle, en radians (deux décimales). */
  rad: number;
  /** Arc connu (cm), forme « deuxRayons ». */
  s: number;
  /** Nombre d'arcs égaux (« partage »). */
  n: number;
}

export const CATALOGUE_DEGRES = [
  { id: "degres", label: "Arc et secteur en degrés, sans convertir (et en radians)" },
  { id: "partage", label: "Cercle partagé en n arcs égaux" },
];

export function estDegres(x: unknown): x is ExerciceDegres {
  const f = !!x && (x as ExerciceDegres).famille56;
  return f === "degres" || f === "partage";
}

const entre = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const rad2 = () => entre(15, 250) / 100;

export function genererDegres(forme?: FormeDegres): ExerciceDegres {
  const f = forme ?? choisir56<FormeDegres>(["arcAire", "deuxArcs", "deuxAires", "deuxRayons"]);
  let deg = entre(12, 170);
  while (deg % 30 === 0 || deg % 45 === 0) deg = entre(12, 170);
  return { famille56: "degres", forme: f, r: entre(3, 30), deg, rad: rad2(), s: entre(4, 30), n: 0 };
}

export function genererPartage(): ExerciceDegres {
  return { famille56: "partage", forme: "partage", r: entre(2, 15), deg: 0, rad: 0, s: 0, n: choisir56([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 36]) };
}

const t = tx;
const l = lx;
const c2 = (x: number) => nbL(x, 2, true);
const radL = (e: ExerciceDegres) => nbL(e.rad, 2);
const degL = (e: ExerciceDegres) => `${e.deg}^\\circ`;
/** 2π/n irréductible : « \dfrac{2\pi}{5} », « \dfrac{\pi}{6} ». */
function deuxPiSurN(n: number): string {
  const g = pgcd(2, n);
  const num = 2 / g;
  const den = n / g;
  return `\\dfrac{${num === 1 ? "" : num}\\pi}{${den}}`;
}

// Valeurs attendues.
const arcDeg = (e: ExerciceDegres) => (e.deg / 360) * 2 * Math.PI * e.r;
const aireDeg = (e: ExerciceDegres) => (e.deg / 360) * Math.PI * e.r * e.r;
const arcRad = (e: ExerciceDegres) => e.r * e.rad;
const aireRad = (e: ExerciceDegres) => 0.5 * e.r * e.r * e.rad;
const rayonDeg = (e: ExerciceDegres) => (e.s * 360) / (2 * Math.PI * e.deg);
const rayonRad = (e: ExerciceDegres) => e.s / e.rad;

function valeur(e: ExerciceDegres, p: PhaseDegres): number {
  switch (p) {
    case "q1":
      return e.forme === "deuxRayons" ? rayonDeg(e) : e.forme === "deuxAires" ? aireDeg(e) : arcDeg(e);
    case "q2":
      return e.forme === "arcAire" ? aireDeg(e) : e.forme === "deuxArcs" ? arcRad(e) : e.forme === "deuxAires" ? aireRad(e) : rayonRad(e);
    case "angleDeg":
      return 360 / e.n;
    case "angleRad":
      return (2 * Math.PI) / e.n;
    case "arc":
      return (2 * Math.PI * e.r) / e.n;
    case "aire":
      return (Math.PI * e.r * e.r) / e.n;
  }
}

/** Grandeur demandée par l'écran : symbole, unité, angle utilisé. */
export function grandeur(e: ExerciceDegres, p: PhaseDegres): { nom: string; sym: string; unite: string; angle: "deg" | "rad" } {
  if (e.forme === "deuxRayons") return { nom: "le rayon", sym: p === "q1" ? "r_1" : "r_2", unite: "cm", angle: p === "q1" ? "deg" : "rad" };
  if (e.forme === "arcAire") return p === "q1" ? { nom: "la longueur de l'arc", sym: "s", unite: "cm", angle: "deg" } : { nom: "l'aire du secteur", sym: "A", unite: "cm²", angle: "deg" };
  if (e.forme === "deuxArcs") return { nom: "la longueur de l'arc", sym: p === "q1" ? "s_1" : "s_2", unite: "cm", angle: p === "q1" ? "deg" : "rad" };
  return { nom: "l'aire du secteur", sym: p === "q1" ? "A_1" : "A_2", unite: "cm²", angle: p === "q1" ? "deg" : "rad" };
}

function consigneGenerale(e: ExerciceDegres): Frag[] {
  if (e.forme === "partage") return [t(`On partage un cercle de rayon ${e.r} cm en ${e.n} arcs égaux. Chaque arc est intercepté par un angle au centre.`)];
  if (e.forme === "arcAire") return [t(`Un secteur circulaire a un rayon de ${e.r} cm et un angle au centre de `), l(degL(e)), t(".")];
  if (e.forme === "deuxRayons") return [t(`Un arc de cercle mesure ${e.s} cm. Dans un premier cercle, il est intercepté par un angle au centre de `), l(degL(e)), t(" ; dans un second cercle, par un angle de "), l(radL(e)), t(" rad.")];
  return [t(`Dans un cercle de rayon ${e.r} cm, on considère deux secteurs : l'un d'angle au centre `), l(degL(e)), t(", l'autre d'angle "), l(radL(e)), t(" rad.")];
}

function consigne(e: ExerciceDegres, p: PhaseDegres): Frag[] {
  if (p === "angleDeg") return [t("Calcule l'angle au centre d'un arc, en degrés.")];
  if (p === "angleRad") return [t("Donne cet angle en radians (valeur exacte).")];
  if (p === "arc") return [t("Calcule la longueur d'un arc, au centième.")];
  if (p === "aire") return [t("Calcule l'aire d'un secteur, au centième.")];
  const g = grandeur(e, p);
  if (e.forme === "deuxRayons") return [t(`Calcule ${g.nom} du ${p === "q1" ? "premier" : "second"} cercle (angle de `), l(p === "q1" ? degL(e) : `${radL(e)}\\ \\text{rad}`), t("), au centième.")];
  if (e.forme === "arcAire") return [t(`Calcule ${g.nom}, au centième${p === "q1" ? ", sans convertir l'angle en radians" : ""}.`)];
  return [t(`Calcule ${g.nom} d'angle `), l(p === "q1" ? degL(e) : `${radL(e)}\\ \\text{rad}`), t(", au centième.")];
}

function mode(e: ExerciceDegres, p: PhaseDegres): ModeEcran {
  if (p === "angleDeg") return { type: "champs", champs: [{ label: "angle en degrés", labelLatex: "\\theta=", unite: "°", placeholder: "ex : 50" }] };
  if (p === "angleRad") return { type: "champs", champs: [{ label: "angle en radians", labelLatex: "\\theta=", unite: "rad", placeholder: "ex : 2π/7 ou 2pi/7" }] };
  if (p === "arc") return { type: "champs", champs: [{ label: "longueur d'un arc", labelLatex: "s\\approx", unite: "cm", placeholder: "ex : 4,19" }] };
  if (p === "aire") return { type: "champs", champs: [{ label: "aire d'un secteur", labelLatex: "A\\approx", unite: "cm²", placeholder: "ex : 12,57" }] };
  const g = grandeur(e, p);
  return { type: "champs", champs: [{ label: g.nom, labelLatex: `${g.sym}\\approx`, unite: g.unite, placeholder: "ex : 9,42" }] };
}

function diagnostiquer(e: ExerciceDegres, p: PhaseDegres, v: string[]): StatutVerification[] {
  const x = valeur(e, p);
  if (p === "angleRad" || p === "angleDeg") return [statutT56(v[0], x, p === "angleDeg" ? 1e-9 : undefined)];
  return [statutT56(v[0], x, tolDirect(2))];
}

function approchee(e: ExerciceDegres, p: PhaseDegres, v: string[]): string | null {
  if (p !== "angleRad" || !estDecimaleSeule(v[0])) return null;
  const x = lireT56(v[0]);
  if (x !== null && Math.abs(x - valeur(e, p)) < 0.01) return "C'est une valeur approchée : la valeur exacte est demandée (une fraction de π). Cette saisie ne compte pas comme une tentative.";
  return null;
}

/** Formule de l'écran, en LaTeX, avec les nombres. */
function formule(e: ExerciceDegres, p: PhaseDegres): { generale: string; posee: string } {
  const r = e.r;
  switch (p) {
    case "angleDeg":
      return { generale: "\\theta=\\dfrac{360^\\circ}{n}", posee: `\\theta=\\dfrac{360^\\circ}{${e.n}}` };
    case "angleRad":
      return { generale: "\\theta=\\dfrac{2\\pi}{n}", posee: `\\theta=\\dfrac{2\\pi}{${e.n}}` };
    case "arc":
      return { generale: "s=\\dfrac{2\\pi r}{n}", posee: `s=\\dfrac{2\\pi\\cdot ${r}}{${e.n}}` };
    case "aire":
      return { generale: "A=\\dfrac{\\pi r^2}{n}", posee: `A=\\dfrac{\\pi\\cdot ${r}^2}{${e.n}}` };
  }
  const g = grandeur(e, p);
  if (e.forme === "deuxRayons") return g.angle === "deg" ? { generale: "s=\\dfrac{\\theta}{360^\\circ}\\cdot 2\\pi r\\ \\Rightarrow\\ r=\\dfrac{360^\\circ\\cdot s}{2\\pi\\theta}", posee: `r_1=\\dfrac{360\\cdot ${e.s}}{2\\pi\\cdot ${e.deg}}` } : { generale: "s=r\\theta\\ \\Rightarrow\\ r=\\dfrac{s}{\\theta}", posee: `r_2=\\dfrac{${e.s}}{${radL(e)}}` };
  const estArc = g.sym.startsWith("s");
  if (g.angle === "deg") return estArc ? { generale: "s=\\dfrac{\\theta}{360^\\circ}\\cdot 2\\pi r", posee: `${g.sym}=\\dfrac{${e.deg}}{360}\\cdot 2\\pi\\cdot ${r}` } : { generale: "A=\\dfrac{\\theta}{360^\\circ}\\cdot \\pi r^2", posee: `${g.sym}=\\dfrac{${e.deg}}{360}\\cdot\\pi\\cdot ${r}^2` };
  return estArc ? { generale: "s=r\\theta\\quad(\\theta\\text{ en radians})", posee: `${g.sym}=${r}\\cdot ${radL(e)}` } : { generale: "A=\\dfrac{1}{2}r^2\\theta\\quad(\\theta\\text{ en radians})", posee: `${g.sym}=\\dfrac{1}{2}\\cdot ${r}^2\\cdot ${radL(e)}` };
}

function piegeDegres(e: ExerciceDegres, p: PhaseDegres, v: string[]): Frag[] | null {
  const x = lireT56(v[0]);
  if (x === null) return null;
  const pres = (y: number) => Math.abs(x - y) <= tolDirect(2);
  if (p === "angleRad" && Math.abs(x - 360 / e.n) < 1e-9) return [t("C'est la mesure en degrés. En radians, un tour vaut "), l("2\\pi"), t(".")];
  if (p === "aire" && pres((2 * Math.PI * e.r) / e.n)) return [t("Ça, c'est la longueur d'un arc. Pour l'aire, utilise "), l("\\pi r^2"), t(".")];
  if (p === "q1" || p === "q2") {
    const g = grandeur(e, p);
    if (g.angle === "deg" && !g.sym.startsWith("r")) {
      const faux = g.sym.startsWith("s") ? e.r * e.deg : 0.5 * e.r * e.r * e.deg;
      if (pres(faux)) return [t("Les formules "), l("s=r\\theta"), t(" et "), l("A=\\dfrac{1}{2}r^2\\theta"), t(" demandent un angle en radians. En degrés, prends la fraction "), l("\\dfrac{\\theta}{360^\\circ}"), t(" du cercle.")];
    }
    if (g.sym.startsWith("A") && g.angle === "rad" && pres(e.r * e.r * e.rad)) return [t("N'oublie pas le facteur "), l("\\dfrac{1}{2}"), t(" dans "), l("A=\\dfrac{1}{2}r^2\\theta"), t(".")];
    if (g.sym === "A" && pres(arcDeg(e))) return [t("Ça, c'est la longueur de l'arc. Pour l'aire, prends la fraction du disque : "), l("\\pi r^2"), t(".")];
  }
  return null;
}

function reponseAttendue(e: ExerciceDegres, p: PhaseDegres): Frag[] {
  const x = valeur(e, p);
  if (p === "angleDeg") return [l(`\\theta=${nbL(x, 2)}^\\circ`)];
  if (p === "angleRad") return [l(`\\theta=${deuxPiSurN(e.n)}`)];
  if (p === "arc") return [l(`s\\approx ${c2(x)}`), t(" cm")];
  if (p === "aire") return [l(`A\\approx ${c2(x)}`), t(" cm²")];
  const g = grandeur(e, p);
  return [l(`${g.sym}\\approx ${c2(x)}`), t(` ${g.unite}`)];
}

function aide1(e: ExerciceDegres, p: PhaseDegres): AideEcran {
  const f = formule(e, p);
  if (p === "angleDeg" || p === "angleRad") return { texte: [t(`Un tour complet (${p === "angleDeg" ? "360°" : "2π rad"}) est partagé en n angles égaux.`)], latex: f.generale };
  if (p === "arc" || p === "aire") return { texte: [t(`Chaque ${p === "arc" ? "arc" : "secteur"} est la n-ième partie du ${p === "arc" ? "cercle" : "disque"}.`)], latex: f.generale };
  const g = grandeur(e, p);
  return { texte: g.angle === "deg" ? [t("L'angle est en degrés : l'arc (ou le secteur) est la fraction "), l("\\dfrac{\\theta}{360^\\circ}"), t(" du cercle (ou du disque).")] : [t("L'angle est en radians : utilise la formule du cours.")], latex: f.generale };
}

function aide2(e: ExerciceDegres, p: PhaseDegres): AideEcran | null {
  return { texte: [t("Ici :")], latex: formule(e, p).posee };
}

function correction(e: ExerciceDegres): EtapeCorrection[] {
  const ph = DEFINITION_DEGRES.phases(e);
  const lettres = "abcd";
  const out: EtapeCorrection[] = [];
  ph.forEach((p, i) => {
    const f = formule(e, p);
    const x = valeur(e, p);
    const fin = p === "angleRad" ? deuxPiSurN(e.n) : p === "angleDeg" ? `${nbL(x, 2)}^\\circ` : `\\approx ${c2(x)}`;
    out.push(utilise(lettres[i], [l(f.generale)]));
    out.push(calcul(lettres[i], [ligne(`${f.posee}${p === "angleRad" ? "=" : ""}${fin}`)]));
    out.push(resultat(lettres[i], reponseAttendue(e, p)));
  });
  if (e.forme !== "partage" && e.forme !== "arcAire") out.push(piege("b", [t("Utiliser "), l("s=r\\theta"), t(" ou "), l("A=\\dfrac{1}{2}r^2\\theta"), t(" avec un angle en degrés.")]));
  if (e.forme === "arcAire") out.push(piege("a", [t("Utiliser "), l("s=r\\theta"), t(" avec l'angle en degrés.")]));
  return out;
}

export const DEFINITION_DEGRES: DefinitionEcrans<ExerciceDegres, PhaseDegres> = {
  phases: (e) => (e.forme === "partage" ? ["angleDeg", "angleRad", "arc", "aire"] : ["q1", "q2"]),
  estChoix: () => false,
  mode,
  libelle: (e, p) => {
    if (p === "angleDeg") return "Angle en degrés";
    if (p === "angleRad") return "Angle en radians";
    if (p === "arc") return "Longueur d'un arc";
    if (p === "aire") return "Aire d'un secteur";
    const g = grandeur(e, p);
    return `${g.nom.charAt(0).toUpperCase()}${g.nom.slice(1)} (${g.angle === "deg" ? "degrés" : "radians"})`;
  },
  consigneGenerale,
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeDegres,
  messageIllisible: (_e, p) => (p === "angleRad" ? "Écris une valeur comme 2π/9 ou pi/6. Cette saisie ne compte pas comme une tentative." : "Écris un nombre (virgule ou point décimal), sans autre texte que l'unité. Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  correction,
};

const reponseBreve = (e: ExerciceDegres): Frag[] => DEFINITION_DEGRES.phases(e).flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...reponseAttendue(e, p)]);

export const adaptateurDegres = adaptateurEcrans56<ExerciceDegres, PhaseDegres>({
  def: DEFINITION_DEGRES,
  titreDocument: "Arcs et secteurs — Évaluation",
  nomFichierBase: "arcs-secteurs-degres",
  catalogue: CATALOGUE_DEGRES,
  genererLibre: () => (Math.random() < 0.5 ? genererDegres() : genererPartage()),
  genererVariante: (id) => (id === "partage" ? genererPartage() : genererDegres()),
  consignePapier: (e) => {
    if (e.forme === "partage") return [t("Calcule l'angle au centre d'un arc en degrés, puis en radians (valeur exacte), la longueur d'un arc et l'aire d'un secteur, au centième.")];
    if (e.forme === "arcAire") return [t("Calcule la longueur de l'arc et l'aire du secteur, au centième, sans convertir l'angle en radians.")];
    if (e.forme === "deuxRayons") return [t("Calcule le rayon de chacun des deux cercles, au centième.")];
    if (e.forme === "deuxArcs") return [t("Calcule la longueur de l'arc de chaque secteur, au centième.")];
    return [t("Calcule l'aire de chacun des deux secteurs, au centième.")];
  },
  reponseBreve,
  critere: (e, p) => ({ points: e.forme === "partage" ? 1 : 2, critere: [t("Formule adaptée à l'unité de l'angle : "), ...reponseAttendue(e, p)] }),
  erreursFrequentes: () => [
    { description: [t("Formule en radians ("), l("s=r\\theta"), t(", "), l("A=\\dfrac{1}{2}r^2\\theta"), t(") appliquée à un angle en degrés")], cout: "0 pt sur la grandeur" },
    { description: [t("Facteur "), l("\\dfrac{1}{2}"), t(" oublié dans l'aire")], cout: "moitié des points" },
  ],
  reponsesAcceptees: () => [[t("Conversion de l'angle en radians puis formule du cours, si le résultat est juste au centième près")]],
  criteres: (e) => ({ methode: 0, piege: e.forme === "partage" ? 0 : 1, nombres: 1 }),
  profil: (e) => ({ casParticulier: null, forme: e.forme, calcul: "calculatrice" }),
  calculatriceIndispensable: true,
});
