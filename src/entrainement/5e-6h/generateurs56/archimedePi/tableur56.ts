import type { AideEcran, DefinitionEcrans, Frag, ModeEcran, OptionEcran, TableauDonnees } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { nbL } from "../../../5e-4h/ui5e/nombresTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir56, estDecimaleSeule, lireT56, melange56, statutT56 } from "../communTrigo56";

/**
 * 56gen29, variante AJOUTÉE EN FIN de catalogue « Démarche du tableur » (manuel 5e (6h), exploration 1 c) :
 * on double le nombre de côtés à partir de l'hexagone (6 → 12 → 24 → 48 → 96) ; α = π/n EN RADIANS
 * (calculatrice en mode Radian) ; une ligne du tableau à compléter, le premier n dont l'écart
 * n tan α − n sin α passe sous ε, puis le contrôle de l'encadrement d'Archimède 3 + 10/71 < π < 3 + 1/7.
 * Écrans : α exact (champ), ligne du tableau (deux champs, au dix-millième), premier n (champ),
 * Archimède (choix fermé jugé, une tentative).
 */

export type PhaseTableur = "alpha" | "ligne" | "premier" | "archimede";

export interface ExerciceTableur {
  famille56: "tableur";
  /** Ligne à compléter (12, 24, 48 ou 96 côtés). */
  N: number;
  epsilon: number;
  /** Premier n du tableau dont l'écart est < ε. */
  nPremier: number;
  ordre: number[];
}

export const CATALOGUE_TABLEUR = [{ id: "tableur", label: "Démarche du tableur : doublements de 6 à 96 côtés (radians)" }];

export function estTableur(x: unknown): x is ExerciceTableur {
  return !!x && (x as ExerciceTableur).famille56 === "tableur";
}

export const LIGNES_TABLEUR = [6, 12, 24, 48, 96];
export const minT = (n: number) => n * Math.sin(Math.PI / n);
export const maxT = (n: number) => n * Math.tan(Math.PI / n);
export const ecartT = (n: number) => maxT(n) - minT(n);
/** Seuils : la réponse est nette (aucun écart à moins de 15 % du seuil) et se trouve dans le tableau. */
const EPSILONS = [0.3, 0.2, 0.15, 0.05, 0.04, 0.02, 0.01, 0.005, 0.003, 0.002];

export function genererTableur(): ExerciceTableur {
  const N = choisir56([12, 24, 48, 96]);
  const epsilon = choisir56(EPSILONS);
  const nPremier = LIGNES_TABLEUR.find((n) => ecartT(n) < epsilon) ?? 96;
  return { famille56: "tableur", N, epsilon, nPremier, ordre: melange56(4) };
}

const t = tx;
const l = lx;
const q4 = (x: number) => nbL(x, 4, true);
const q5 = (x: number) => nbL(x, 5, true);
const epsL = (e: ExerciceTableur) => nbL(e.epsilon, 3);

function consigneGenerale(e: ExerciceTableur): Frag[] {
  return [
    t("Comme Archimède, on encadre π entre "),
    l("n\\sin\\alpha"),
    t(" et "),
    l("n\\tan\\alpha"),
    t(", avec "),
    l("\\alpha=\\dfrac{\\pi}{n}"),
    t(" en radians. Un tableur double le nombre de côtés à partir de l'hexagone. La ligne "),
    l(`n=${e.N}`),
    t(" est à compléter."),
  ];
}

function tableau(e: ExerciceTableur): TableauDonnees {
  return {
    entetes: [[l("n")], [l("n\\sin\\dfrac{\\pi}{n}")], [l("n\\tan\\dfrac{\\pi}{n}")]],
    lignes: LIGNES_TABLEUR.map((n) => (n === e.N ? [String(n), "?", "?"] : [String(n), q5(minT(n)).replace("{,}", ","), q5(maxT(n)).replace("{,}", ",")])),
  };
}

function tableauLatex(e: ExerciceTableur): string {
  const rangs = LIGNES_TABLEUR.map((n) => (n === e.N ? `${n} & \\ldots & \\ldots` : `${n} & ${q5(minT(n))} & ${q5(maxT(n))}`));
  return `\\begin{array}{c|c|c} n & n\\sin\\frac{\\pi}{n} & n\\tan\\frac{\\pi}{n}\\\\ \\hline ${rangs.join("\\\\ ")}\\end{array}`;
}

const OPTIONS: Frag[][] = [
  [t("Ses deux fractions sont un peu à l'extérieur de l'encadrement à 96 côtés : son encadrement est juste, mais un peu moins précis.")],
  [t("Ses deux fractions sont à l'intérieur de l'encadrement à 96 côtés : son encadrement est plus précis que le tableau.")],
  [t("La fraction "), l("3+\\dfrac{1}{7}"), t(" est plus petite que π : son encadrement est faux.")],
  [t("La fraction "), l("3+\\dfrac{10}{71}"), t(" est plus grande que π : son encadrement est faux.")],
];
const options = (e: ExerciceTableur): OptionEcran[] => e.ordre.map((i) => ({ id: `o${i}`, fragments: OPTIONS[i] }));

function consigne(e: ExerciceTableur, p: PhaseTableur): Frag[] {
  if (p === "alpha") return [t("Donne la valeur exacte de "), l("\\alpha"), t(` en radians pour un polygone à ${e.N} côtés.`)];
  if (p === "ligne") return [t(`Complète la ligne de ${e.N} côtés : calcule `), l(`${e.N}\\sin\\alpha`), t(" et "), l(`${e.N}\\tan\\alpha`), t(" au dix-millième (calculatrice en mode Radian).")];
  if (p === "premier") return [t("Quel est le premier nombre de côtés du tableau pour lequel l'écart "), l("n\\tan\\alpha-n\\sin\\alpha"), t(" est inférieur à "), l(epsL(e)), t(" ?")];
  return [t("Avec 96 côtés, Archimède a obtenu "), l("3+\\dfrac{10}{71}<\\pi<3+\\dfrac{1}{7}"), t(". Compare avec la ligne de 96 côtés. Que peux-tu dire ?")];
}

function mode(e: ExerciceTableur, p: PhaseTableur): ModeEcran {
  if (p === "archimede") return { type: "choix", options: options(e) };
  if (p === "alpha") return { type: "champs", champs: [{ label: "α", labelLatex: "\\alpha=", unite: "rad", placeholder: "ex : π/7 ou pi/7" }] };
  if (p === "ligne")
    return {
      type: "champs",
      champs: [
        { label: `${e.N} sin α`, labelLatex: `${e.N}\\sin\\alpha\\approx`, placeholder: "ex : 3,1234" },
        { label: `${e.N} tan α`, labelLatex: `${e.N}\\tan\\alpha\\approx`, placeholder: "ex : 3,2345" },
      ],
    };
  return { type: "champs", champs: [{ label: "nombre de côtés", labelLatex: "n=", placeholder: "ex : 6" }] };
}

function diagnostiquer(e: ExerciceTableur, p: PhaseTableur, v: string[]): StatutVerification[] {
  if (p === "archimede") return [v[0] === "o0" ? "correct" : "not_equivalent"];
  if (p === "alpha") return [statutT56(v[0], Math.PI / e.N)];
  if (p === "ligne") return [statutT56(v[0], minT(e.N), 0.00011), statutT56(v[1], maxT(e.N), 0.00011)];
  return [statutT56(v[0], e.nPremier)];
}

function approchee(e: ExerciceTableur, p: PhaseTableur, v: string[]): string | null {
  if (p !== "alpha" || !estDecimaleSeule(v[0])) return null;
  const x = lireT56(v[0]);
  if (x !== null && Math.abs(x - Math.PI / e.N) < 0.01) return "C'est une valeur approchée : la valeur exacte est demandée (une fraction de π, comme π/6). Cette saisie ne compte pas comme une tentative.";
  return null;
}

function piegeTableur(e: ExerciceTableur, p: PhaseTableur, v: string[]): Frag[] | null {
  if (p === "archimede") return [l("3+\\dfrac{10}{71}\\approx 3{,}14085"), t(" est plus petit que le minorant "), l(q5(minT(96))), t(" et "), l("3+\\dfrac{1}{7}\\approx 3{,}14286"), t(" plus grand que le majorant "), l(`${q5(maxT(96))}`), t(".")];
  const x = lireT56(v[0]);
  if (x === null) return null;
  if (p === "alpha" && Math.abs(x - 180 / e.N) < 1e-9) return [t("Ça, c'est la mesure en degrés. En radians, un demi-tour vaut "), l("\\pi"), t(".")];
  if (p === "ligne") {
    // Mode Degré : sin(π/N) est lu comme π/N degrés.
    const modeDegre = e.N * Math.sin(((Math.PI / e.N) * Math.PI) / 180);
    if (Math.abs(x - modeDegre) < 0.001) return [t("Ta calculatrice est en mode Degré : passe-la en mode Radian.")];
    if (Math.abs(x - Math.sin(Math.PI / e.N)) < 0.001) return [t("N'oublie pas de multiplier par "), l(`n=${e.N}`), t(".")];
  }
  if (p === "premier") {
    const avant = LIGNES_TABLEUR[LIGNES_TABLEUR.indexOf(e.nPremier) - 1];
    if (avant !== undefined && Math.abs(x - avant) < 1e-9) return [t("Pour "), l(`n=${avant}`), t(", l'écart vaut "), l(q5(ecartT(avant))), t(" : il n'est pas encore inférieur à "), l(epsL(e)), t(".")];
  }
  return null;
}

function reponseAttendue(e: ExerciceTableur, p: PhaseTableur): Frag[] {
  if (p === "alpha") return [l(`\\alpha=\\dfrac{\\pi}{${e.N}}`)];
  if (p === "ligne") return [l(`${e.N}\\sin\\dfrac{\\pi}{${e.N}}\\approx ${q4(minT(e.N))}`), t(" ; "), l(`${e.N}\\tan\\dfrac{\\pi}{${e.N}}\\approx ${q4(maxT(e.N))}`)];
  if (p === "premier") return [t(`À partir de ${e.nPremier} côtés (écart `), l(`\\approx ${q5(ecartT(e.nPremier))}`), t(").")];
  return OPTIONS[0];
}

function aide1(e: ExerciceTableur, p: PhaseTableur): AideEcran {
  if (p === "alpha") return { texte: [t("L'angle au centre d'un côté vaut "), l("\\dfrac{2\\pi}{n}"), t(" ; "), l("\\alpha"), t(" en est la moitié.")], latex: "\\alpha=\\dfrac{\\pi}{n}" };
  if (p === "ligne") return { texte: [t("Remplace n par "), l(`${e.N}`), t(" dans les deux formules. Mets la calculatrice en mode Radian.")] };
  if (p === "premier") return { texte: [t("Calcule l'écart (majorant − minorant) ligne par ligne, en partant de "), l("n=6"), t(".")] };
  return { texte: [t("Écris les deux fractions en décimal, puis compare-les au minorant et au majorant de la ligne "), l("n=96"), t(".")] };
}

function aide2(e: ExerciceTableur, p: PhaseTableur): AideEcran | null {
  if (p === "alpha") return { texte: [t(`Ici, n = ${e.N}.`)] };
  if (p === "ligne") return { texte: [t("Tape exactement :")], latex: `${e.N}\\times\\sin\\left(\\dfrac{\\pi}{${e.N}}\\right)\\quad\\text{et}\\quad ${e.N}\\times\\tan\\left(\\dfrac{\\pi}{${e.N}}\\right)` };
  if (p === "premier") return { texte: [t("Écarts : "), l(LIGNES_TABLEUR.filter((n) => n < e.nPremier).map((n) => `w_{${n}}\\approx ${q4(ecartT(n))}`).join(" ;\\ ") || "w_6\\approx 0{,}4641"), t(" ; continue.")] };
  return { texte: [l("3+\\dfrac{10}{71}\\approx 3{,}14085"), t(" et "), l("3+\\dfrac{1}{7}\\approx 3{,}14286"), t(".")] };
}

function correction(e: ExerciceTableur): EtapeCorrection[] {
  const lignesEcarts = LIGNES_TABLEUR.filter((n) => n <= e.nPremier).map((n) => ligne(`w_{${n}}=${q5(maxT(n))}-${q5(minT(n))}\\approx ${q5(ecartT(n))}`));
  return [
    utilise("a", [t("Le demi-angle au centre d'un polygone régulier à n côtés vaut "), l("\\alpha=\\dfrac{\\pi}{n}"), t(" en radians.")]),
    resultat("a", [l(`\\alpha=\\dfrac{\\pi}{${e.N}}`)]),
    calcul("b", [ligne(`${e.N}\\sin\\dfrac{\\pi}{${e.N}}\\approx ${q4(minT(e.N))}`), ligne(`${e.N}\\tan\\dfrac{\\pi}{${e.N}}\\approx ${q4(maxT(e.N))}`)], [t("Calculatrice en mode Radian :")]),
    piege("b", [t("Laisser la calculatrice en mode Degré avec "), l("\\alpha=\\dfrac{\\pi}{n}"), t(".")]),
    calcul("c", lignesEcarts, [t("Écart = majorant − minorant, ligne par ligne :")]),
    resultat("c", [t(`Le premier écart inférieur à `), l(epsL(e)), t(` est celui de ${e.nPremier} côtés.`)]),
    calcul("d", [ligne(`3+\\dfrac{10}{71}\\approx 3{,}14085<${q5(minT(96))}`), ligne(`${q5(maxT(96))}<3{,}14286\\approx 3+\\dfrac{1}{7}`)]),
    resultat("d", [t("Les fractions d'Archimède encadrent l'encadrement à 96 côtés : son résultat est juste, un peu moins précis.")]),
  ];
}

export const DEFINITION_TABLEUR: DefinitionEcrans<ExerciceTableur, PhaseTableur> = {
  phases: () => ["alpha", "ligne", "premier", "archimede"],
  estChoix: (_e, p) => p === "archimede",
  mode,
  libelle: (e, p) => ({ alpha: "Angle α en radians", ligne: `Ligne de ${e.N} côtés`, premier: "Premier écart sous le seuil", archimede: "Encadrement d'Archimède" })[p],
  consigneGenerale,
  tableau,
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeTableur,
  messageIllisible: (_e, p) => (p === "alpha" ? "Nombre non reconnu : écris un angle en radians, par exemple π/6 (ou pi/6). Cette saisie ne compte pas comme une tentative." : "Nombre non reconnu : écris un nombre décimal, par exemple 3,1234 (virgule ou point). Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  piegeChoixRevele: true,
  bonneOption: () => "o0",
  correction,
};

export const adaptateurTableur = adaptateurEcrans56<ExerciceTableur, PhaseTableur>({
  def: DEFINITION_TABLEUR,
  titreDocument: "Encadrer π comme Archimède — Évaluation",
  nomFichierBase: "encadrer-pi-tableur",
  catalogue: CATALOGUE_TABLEUR,
  genererLibre: genererTableur,
  genererVariante: () => genererTableur(),
  donneesPapier: (e) => [...consigneGenerale(e), l(tableauLatex(e))],
  consignePapier: (e) => [
    t(`Calcule α en radians et complète la ligne de ${e.N} côtés au dix-millième. Donne le premier nombre de côtés du tableau dont l'écart est inférieur à `),
    l(epsL(e)),
    t(". Compare enfin l'encadrement d'Archimède "),
    l("3+\\dfrac{10}{71}<\\pi<3+\\dfrac{1}{7}"),
    t(" à la ligne de 96 côtés."),
  ],
  reponseBreve: (e) => [...reponseAttendue(e, "alpha"), t(" ; "), ...reponseAttendue(e, "ligne"), t(` ; ${e.nPremier} côtés ; Archimède : juste, un peu moins précis.`)],
  critere: (e, p) =>
    p === "alpha"
      ? { points: 0.5, critere: [t("Angle en radians : "), ...reponseAttendue(e, "alpha")] }
      : p === "ligne"
        ? { points: 1.5, critere: [t("Ligne complétée (mode Radian) : "), ...reponseAttendue(e, "ligne")] }
        : p === "premier"
          ? { points: 1, critere: [t("Écarts calculés ligne par ligne : "), ...reponseAttendue(e, "premier")] }
          : { points: 1, critere: [t("Comparaison des fractions aux bornes à 96 côtés")] },
  erreursFrequentes: () => [
    { description: [t("Calculatrice en mode Degré avec "), l("\\alpha=\\dfrac{\\pi}{n}")], cout: "0 pt sur la ligne" },
    { description: [t("Écart d'une ligne trop tôt (écart encore supérieur au seuil)")], cout: "0 pt sur le nombre de côtés" },
  ],
  reponsesAcceptees: () => [[t("Valeurs de la ligne à un dix-millième près (arrondi ou troncature)")]],
  criteres: () => ({ methode: 0, piege: 0, nombres: 1 }),
  profil: () => ({ casParticulier: null, forme: "tableur", calcul: "calculatrice" }),
  calculatriceIndispensable: ["tableur"],
});
