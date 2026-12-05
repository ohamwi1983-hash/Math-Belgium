import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceFormeSinus } from "./index";
import { decalageVariante } from "./index";
import { bPlusASL, nombreL, piL, plus, produitL, pulsationL, ratL, sinExactL, termePiL, valeurRat } from "../communOndes/outilsOndes";

/**
 * Couche C — textes de `56gen47` « Écrire une sinusoïde sous la forme A sin(ωx + φ) + b » (cours, point 8 ; angles
 * associés du point 6). Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceFormeSinus;
export type PhaseFormeSinus = "amplitude" | "identite" | "phase" | "verifier";
export const PHASES_FORME_SINUS: PhaseFormeSinus[] = ["amplitude", "identite", "phase", "verifier"];
export const COURS_8 = "(cours, point 8)";
export const COURS_6 = "(cours, point 6)";

const nomF = (e: E) => (e.variante === "grandeRoue" ? "h" : "f");
export const fDeVL = (e: E) => `${nomF(e)}(${e.v})`;

/** « +3 », « -2 », « » pour le décalage vertical en fin d'expression. */
export const finBL = (b: number) => (b === 0 ? "" : b > 0 ? `+${b}` : `-${-b}`);
const coefL = (A: number) => (A === 1 ? "" : `${A}`);

/** Argument de l'expression donnée : « 2x+\dfrac{\pi}{3} ». */
export function argDonneL(e: E): string {
  return `${produitL(e.omega, e.v)}${termePiL(e.psi)}`;
}

/** Expression donnée (membre de droite). */
export function expressionDonneeL(e: E): string {
  const arg = `\\left(${argDonneL(e)}\\right)`;
  switch (e.variante) {
    case "cosinus":
      return `${coefL(e.A)}\\cos${arg}${finBL(e.b)}`;
    case "moinsCosinus":
      return e.bDevant ? `${e.b}-${coefL(e.A)}\\cos${arg}` : `-${coefL(e.A)}\\cos${arg}${finBL(e.b)}`;
    case "moinsSinus":
      return `-${coefL(e.A)}\\sin${arg}${finBL(e.b)}`;
    case "grandeRoue":
      return `${e.b}-${e.A}\\cos\\left(${produitL(e.omega, "t")}\\right)`;
    case "factorisee": {
      const w = ratL({ n: e.omega.n, d: e.omega.d });
      return `${coefL(e.A)}\\sin\\left(${w}\\left(x${termePiL({ n: -e.h.n, d: e.h.d })}\\right)\\right)${finBL(e.b)}`;
    }
  }
}

/** Expression de départ en x₀ (argument déjà calculé) : « 3\cos\left(\dfrac{\pi}{3}\right)+1 », « 20-15\cos\pi ». */
export function departEnX0L(e: E): string {
  const enArg = (r: { n: number; d: number }) => (r.n === 0 ? "0" : r.d === 1 && Math.abs(r.n) === 1 ? piL(r) : `\\left(${piL(r)}\\right)`);
  const sep = (r: { n: number; d: number }) => (enArg(r).startsWith("\\left") ? "" : " ");
  switch (e.variante) {
    case "cosinus":
      return `${coefL(e.A)}\\cos${sep(e.psi)}${enArg(e.psi)}${finBL(e.b)}`;
    case "moinsCosinus":
      return e.bDevant ? `${e.b}-${coefL(e.A)}\\cos${sep(e.psi)}${enArg(e.psi)}` : `-${coefL(e.A)}\\cos${sep(e.psi)}${enArg(e.psi)}${finBL(e.b)}`;
    case "moinsSinus":
      return `-${coefL(e.A)}\\sin${sep(e.psi)}${enArg(e.psi)}${finBL(e.b)}`;
    case "grandeRoue":
      return `${e.b}-${e.A}\\cos\\pi`;
    case "factorisee": {
      const a = { n: -e.omega.n * e.h.n, d: e.omega.d * e.h.d };
      const g = Math.abs(gcd(a.n, a.d));
      const r = { n: a.n / g, d: a.d / g };
      return `${coefL(e.A)}\\sin${sep(r)}${enArg(r)}${finBL(e.b)}`;
    }
  }
}
function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Argument de la forme attendue : « 2x-\dfrac{\pi}{6} ». */
export const argFormeL = (e: E) => `${produitL(e.omega, e.v)}${termePiL(e.phi)}`;
/** Forme attendue (membre de droite). */
export const formeL = (e: E) => `${coefL(e.A)}\\sin\\left(${argFormeL(e)}\\right)${finBL(e.b)}`;

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function situation(e: E): Frag[] {
  if (e.variante === "grandeRoue") {
    return [
      tx("Une grande roue tourne à vitesse constante. La hauteur (en mètres) d'une de ses nacelles, "),
      lx("t"),
      tx(" secondes après son passage au point le plus bas, est "),
      lx(`h(t)=${expressionDonneeL(e)}`),
      tx("."),
    ];
  }
  return [tx("On considère la fonction "), lx(`${fDeVL(e)}=${expressionDonneeL(e)}`), tx(".")];
}

export const precisionFormeL = "A>0,\\ \\omega>0\\ \\text{et}\\ \\varphi\\in\\left]-\\pi\\,;\\pi\\right]";

export function consigneGenerale(e: E): Frag[] {
  return [...situation(e), tx(" On veut l'écrire sous la forme "), lx(`${fDeVL(e)}=A\\sin(\\omega ${e.v}+\\varphi)+b`), tx(", avec "), lx(precisionFormeL), tx(".")];
}

export function libelle(e: E, phase: PhaseFormeSinus): string {
  switch (phase) {
    case "amplitude":
      return "Amplitude et décalage vertical";
    case "identite":
      return e.variante === "factorisee" ? "Développer l'argument" : "Égalité des angles associés";
    case "phase":
      return "Pulsation et déphasage";
    case "verifier":
      return "Vérification en un point";
  }
}

export function consigne(e: E, phase: PhaseFormeSinus): Frag[] {
  switch (phase) {
    case "amplitude":
      return [tx("Donne l'amplitude "), lx("A"), tx(" (un nombre positif) et le décalage vertical "), lx("b"), tx(".")];
    case "identite":
      return e.variante === "factorisee"
        ? [tx("Quelle égalité permet d'écrire l'argument du sinus sous la forme "), lx(`\\omega ${e.v}+\\varphi`), tx(" ?")]
        : [tx("Quelle égalité, pour tout réel "), lx("u"), tx(", permet de remplacer "), lx(e.variante === "moinsSinus" ? "-\\sin u" : e.variante === "cosinus" ? "\\cos u" : "-\\cos u"), tx(" par un sinus ?")];
    case "phase":
      return [tx("Donne la pulsation "), lx("\\omega"), tx(" et le déphasage "), lx("\\varphi"), tx(", ramené dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(".")];
    case "verifier":
      return [
        tx("Vérifie ton écriture : calcule "),
        lx(`${nomF(e)}(${e.x0})`),
        tx(" avec l'expression de départ, puis avec "),
        lx(`A\\sin(\\omega ${e.v}+\\varphi)+b`),
        tx(". Donne la valeur exacte ou arrondie au centième."),
      ];
  }
}

export function champs(e: E, phase: PhaseFormeSinus): ChampEcran[] {
  switch (phase) {
    case "amplitude":
      return [
        { label: "amplitude A", labelLatex: "A=", placeholder: "ex : 13/7" },
        { label: "décalage vertical b", labelLatex: "b=", placeholder: "ex : −13/7" },
      ];
    case "phase":
      return [
        { label: "pulsation ω", labelLatex: "\\omega=", placeholder: "ex : 3π/7 ou 3pi/7" },
        { label: "déphasage φ", labelLatex: "\\varphi=", placeholder: "ex : −2π/7 ou -2pi/7" },
      ];
    default:
      return [{ label: `${nomF(e)}(${e.x0})`, labelLatex: `${nomF(e)}(${e.x0})=`, placeholder: "ex : 1 + √7 ou 1 + sqrt(7)" }];
  }
}

/** Options FIXES du choix « égalité » (mêmes dans toutes les variantes, ordre fixe). */
export function optionsIdentite(e: E): OptionEcran[] {
  return [
    { id: "cosPlus", fragments: [lx("\\cos u=\\sin\\left(u+\\dfrac{\\pi}{2}\\right)")] },
    { id: "cosMoins", fragments: [lx("\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)")] },
    { id: "moinsCos", fragments: [lx("-\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)")] },
    { id: "moinsSin", fragments: [lx("-\\sin u=\\sin\\left(u+\\pi\\right)")] },
    { id: "distribuer", fragments: [lx(`\\omega\\left(${e.v}-h\\right)=\\omega ${e.v}-\\omega h`), tx(" (on distribue ω)")] },
  ];
}

export function bonneIdentite(e: E): string {
  switch (e.variante) {
    case "cosinus":
      return "cosPlus";
    case "moinsCosinus":
    case "grandeRoue":
      return "moinsCos";
    case "moinsSinus":
      return "moinsSin";
    case "factorisee":
      return "distribuer";
  }
}

export function explicationChoix(e: E): string {
  if (e.variante === "factorisee") return "Le sinus multiplie déjà toute la parenthèse : il suffit de distribuer ω.";
  return "Teste chaque égalité en u = 0 : les deux membres doivent avoir la même valeur.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides (deux niveaux : propriété du cours, puis posée pour l'instance — jamais la réponse)
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseFormeSinus): AideEcran {
  switch (phase) {
    case "amplitude":
      return { texte: [tx(`Dans A sin(ωx + φ) + b, l'amplitude A est la moitié de l'écart entre le maximum et le minimum : elle est toujours positive. Le décalage vertical b est la valeur autour de laquelle la courbe oscille ${COURS_8}.`)] };
    case "identite":
      if (e.variante === "factorisee") return { texte: [tx("La forme demandée a un argument « ω fois la variable, plus un nombre ». Ici, ω multiplie toute la parenthèse.")] };
      return { texte: [tx(`Les angles associés relient sinus et cosinus : sur le cercle trigonométrique, ajouter π/2 à un angle fait un quart de tour, ajouter π un demi-tour ${COURS_6}.`)] };
    case "phase":
      return {
        texte: [tx("Remplace l'expression donnée grâce à l'égalité choisie : φ est l'angle ajouté dans le sinus. S'il n'est pas dans ]−π ; π], ajoute ou retire 2π (un tour) :")],
        latex: "\\sin(u+2\\pi)=\\sin u",
      };
    case "verifier":
      return { texte: [tx("Remplace "), lx(e.v), tx(" par "), lx(`${e.x0}`), tx(" dans les deux expressions. Si ton écriture est juste, tu trouves deux fois le même nombre.")] };
  }
}

export function aide2(e: E, phase: PhaseFormeSinus): AideEcran | null {
  switch (phase) {
    case "amplitude":
      if (e.variante === "moinsSinus" || e.variante === "moinsCosinus" || e.variante === "grandeRoue")
        return { texte: [tx("Ici, le coefficient devant la fonction trigonométrique est négatif : "), lx("A"), tx(" est sa valeur absolue ; le signe « − » sera pris en charge par l'angle. Le terme constant est le décalage vertical.")] };
      return { texte: [tx("Ici, lis le coefficient devant la fonction trigonométrique, puis le terme constant de l'expression.")] };
    case "identite": {
      if (e.variante === "factorisee") return { texte: [tx("Développe "), lx(`${ratL({ n: e.omega.n, d: e.omega.d })}\\left(x${termePiL({ n: -e.h.n, d: e.h.d })}\\right)`), tx(" comme un produit ordinaire.")] };
      const test = e.variante === "moinsSinus" ? "u=\\dfrac{\\pi}{2}" : "u=0";
      const gauche = e.variante === "moinsSinus" ? "-\\sin\\dfrac{\\pi}{2}=-1" : e.variante === "cosinus" ? "\\cos 0=1" : "-\\cos 0=-1";
      return { texte: [tx("Teste les égalités en "), lx(test), tx(" : "), lx(gauche), tx(". Garde celle dont le membre de droite donne la même valeur.")] };
    }
    case "phase": {
      if (e.variante === "factorisee")
        return { texte: [tx("Ici, "), lx("\\omega"), tx(" est le facteur devant la parenthèse et "), lx(`\\varphi=-\\omega h`), tx(" avec "), lx(`h=${piL(e.h)}`), tx(".")] };
      return {
        texte: [tx("Ici, l'argument devient :")],
        latex: `${argDonneL(e)}${termePiL(decalageVariante(e.variante))}`,
      };
    }
    case "verifier":
      return {
        texte: [tx("Ici, avec l'expression de départ :")],
        latex: `${nomF(e)}(${e.x0})=${departEnX0L(e)}`,
      };
  }
}

export function messageIllisible(_e: E, phase: PhaseFormeSinus): string {
  if (phase === "phase") return "Nombre non reconnu : écris un nombre exact, par exemple 2 ou −π/3 (ou -pi/3). Cette saisie ne compte pas comme une tentative.";
  if (phase === "verifier") return "Nombre non reconnu : écris un nombre, par exemple 1 + √3 (ou 1 + sqrt(3)), 5/2 ou 2,73. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre, par exemple 3 ou −2. Cette saisie ne compte pas comme une tentative.";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses (écran, papier, corrigé)
 * ---------------------------------------------------------------------------------------------- */

export const valeurX0L = (e: E) => bPlusASL(e.b, e.A, e.sinPhiX0);

/** « = 2{,}73 » / « \approx 2{,}73 » en plus de la valeur exacte quand elle n'est pas entière. */
function approxX0(e: E): string {
  const exacte = valeurX0L(e);
  const v = e.valeurX0;
  if (Number.isInteger(Math.round(v * 1e9) / 1e9)) return exacte;
  return `${exacte}\\approx ${nombreL(v, 2)}`;
}

export function reponse(e: E, phase: PhaseFormeSinus): Frag[] {
  switch (phase) {
    case "amplitude":
      return [lx(`A=${e.A}`), tx(" ; "), lx(`b=${e.b}`)];
    case "identite": {
      const o = optionsIdentite(e).find((x) => x.id === bonneIdentite(e));
      return o ? o.fragments : [];
    }
    case "phase":
      return [lx(`\\omega=${pulsationL(e.omega)}`), tx(" ; "), lx(`\\varphi=${piL(e.phi)}`), tx(", d'où "), lx(`${fDeVL(e)}=${formeL(e)}`)];
    case "verifier":
      return [lx(`${nomF(e)}(${e.x0})=${approxX0(e)}`)];
  }
}

export function recap(e: E, phase: PhaseFormeSinus): Frag[] {
  if (phase === "phase") return [lx(`${fDeVL(e)}=${formeL(e)}`)];
  return reponse(e, phase);
}

/** φ avant réduction (pour le corrigé). */
export const phiBrutL = (e: E) => piL(e.phiBrut);
export const reductionNecessaire = (e: E) => valeurRat(e.phiBrut) !== valeurRat(e.phi);
export const sinX0L = (e: E) => sinExactL(e.sinPhiX0);
export const argX0Rat = (e: E) => (e.variante === "grandeRoue" ? plus({ n: 1, d: 1 }, e.phi) : e.phi);

/* ------------------------------------------------------------------------------------------------
 * Un paramètre par écran (décision du professeur du 05/12/2026, comme 5gen8) : consigne et aides de chaque écran
 * de la définition d'écran (`ecran.ts`) ; le papier garde les phases d'origine.
 * ---------------------------------------------------------------------------------------------- */

export function consigneParametre(e: E, phase: PhaseFormeSinus, i: number): Frag[] | null {
  if (phase === "amplitude") return i === 0 ? [tx("Donne l'amplitude "), lx("A"), tx(" (un nombre positif).")] : [tx("Donne le décalage vertical "), lx("b"), tx(".")];
  if (phase === "phase") return i === 0 ? [tx("Donne la pulsation "), lx("\\omega"), tx(".")] : [tx("Donne le déphasage "), lx("\\varphi"), tx(", ramené dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(".")];
  void e;
  return null;
}

export function aide1Parametre(e: E, phase: PhaseFormeSinus, i: number): AideEcran | null {
  if (phase === "amplitude")
    return i === 0
      ? { texte: [tx(`Dans A sin(ωx + φ) + b, l'amplitude A est la moitié de l'écart entre le maximum et le minimum : elle est toujours positive ${COURS_8}.`)] }
      : { texte: [tx(`Dans A sin(ωx + φ) + b, le décalage vertical b est la valeur autour de laquelle la courbe oscille ${COURS_8}.`)] };
  if (phase === "phase" && i === 0) return { texte: [tx("Dans A sin(ωx + φ) + b, la pulsation ω est le nombre qui multiplie la variable dans l'argument du sinus.")] };
  void e;
  return null;
}

export function aide2Parametre(e: E, phase: PhaseFormeSinus, i: number): AideEcran | null | undefined {
  if (phase === "amplitude") {
    if (i === 1) return { texte: [tx("Ici, b est le terme constant de l'expression.")] };
    if (e.variante === "moinsSinus" || e.variante === "moinsCosinus" || e.variante === "grandeRoue")
      return { texte: [tx("Ici, le coefficient devant la fonction trigonométrique est négatif : "), lx("A"), tx(" est sa valeur absolue ; le signe « − » sera pris en charge par l'angle.")] };
    return { texte: [tx("Ici, lis le coefficient devant la fonction trigonométrique.")] };
  }
  if (phase === "phase" && i === 0) return e.variante === "factorisee" ? { texte: [tx("Ici, "), lx("\\omega"), tx(" est le facteur devant la parenthèse.")] } : aide2(e, phase);
  return undefined;
}
