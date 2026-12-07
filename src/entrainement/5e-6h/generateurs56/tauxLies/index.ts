import type { Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { melanger, parmi } from "../communLimitesCalcul/outils";
import { nbL, nbT, pgcd } from "../../commun56/lecture56";

/**
 * `56gen108` — « Taux liés : des vitesses qui dépendent l'une de l'autre » (5e (6h), « Dérivées et applications »,
 * point 16 `vitesses-taux-lies` ; manuel : exercices 28, 35 b, 36). Couche A : types et générateur (`Math.random()` seul,
 * pour `?code=`).
 *
 * Variantes (contextes) : `echelle` (ex. 36 : x² + y² = L² ; vitesse du haut quand le pied glisse, ou du pied quand le haut
 * descend — signe = sens), `entonnoir` (ex. 28 : cône pointe en bas, r = kh, V = πk²h³ ⁄ 3 ; on vide ou on remplit),
 * `hyperbole` (ex. 35 b : xy = k), `ballon` (V = 4πr³ ⁄ 3 ; on gonfle ou on dégonfle). Trois écrans : relation entre les
 * grandeurs (choix), relation dérivée par rapport au temps (choix : la bonne, règle de la chaîne oubliée, constante dérivée,
 * valeur instantanée remplacée trop tôt…), valeur demandée (valeur exacte ou arrondie au millième, avec son signe).
 */

export type ContexteTL = "echelle" | "entonnoir" | "hyperbole" | "ballon";

export interface ChampValeurTL {
  label: string;
  labelLatex: string;
  unite: string;
  valeur: number;
  /** Valeur exacte en KaTeX. */
  exacteL: string;
  /** Nom de la grandeur (« y », « y′ ») pour les messages. */
  nom: string;
}

export interface ExerciceTL {
  variante: ContexteTL;
  /** Situation (sans la question) ; papier et écran. */
  situation: Frag[];
  question: Frag[];
  /** Grandeurs liées (« x et y », « V et h »). */
  grandeurs: string;
  optionsRelation: OptionEcran[];
  optionsDerivee: OptionEcran[];
  relationL: string;
  deriveeL: string;
  champs: ChampValeurTL[];
  /** La grandeur cherchée diminue (vitesse négative). */
  diminue: boolean;
  /** Corrigé. */
  utiliseRelation: string;
  lignesRelation: [string, string][];
  lignesValeur: [string, string][];
  /** Valeur demandée si la règle de la chaîne est oubliée ou le signe inversé (messages ciblés). */
  sansSigne: number;
  /** Méthode du papier : 2 si l'élève construit la relation (Pythagore, Thalès), 1 si elle est donnée ou connue. */
  methode: 1 | 2;
  /** Grandeur cherchée en fonction du temps écoulé depuis l'instant étudié (contrôle numérique de la vitesse). */
  simulation: (t: number) => number;
}

export const CATALOGUE_VARIANTES: { id: ContexteTL; label: string }[] = [
  { id: "echelle", label: "Une échelle qui glisse (comme l'exercice 36)" },
  { id: "entonnoir", label: "Un entonnoir conique (comme l'exercice 28)" },
  { id: "hyperbole", label: "Un point sur une hyperbole (comme l'exercice 35)" },
  { id: "ballon", label: "Un ballon sphérique qu'on gonfle" },
];

/* ------------------------------------------------------------------------------------------------
 * Écritures exactes
 * ---------------------------------------------------------------------------------------------- */

/** Fraction p ⁄ q réduite, signe devant ; `facteur` en plus au numérateur (« \sqrt{21} ») ou au dénominateur (« \pi »). */
function fracL(p: number, q: number, num = "", den = ""): string {
  const s = p * q < 0 ? "-" : "";
  let a = Math.abs(p);
  let b = Math.abs(q);
  const g = pgcd(a, b);
  a /= g;
  b /= g;
  const haut = num ? (a === 1 ? num : `${a}${num}`) : `${a}`;
  const bas = den ? (b === 1 ? den : `${b}${den}`) : `${b}`;
  if (b === 1 && !den) return `${s}${haut}`;
  return `${s}\\dfrac{${haut}}{${bas}}`;
}
/** Racine √(n) simplifiée : [a, b] avec √n = a√b. */
function racineSimple(n: number): [number, number] {
  let a = 1;
  let b = n;
  for (let k = Math.floor(Math.sqrt(n)); k >= 2; k--) {
    if (n % (k * k) === 0) {
      a = k;
      b = n / (k * k);
      break;
    }
  }
  return [a, b];
}
const racL = ([a, b]: [number, number]) => (b === 1 ? `${a}` : a === 1 ? `\\sqrt{${b}}` : `${a}\\sqrt{${b}}`);
/** Vitesse en dixièmes (0,1 ; 0,2…) : [k, 10]. */
const dixiemes = (v: number): [number, number] => [Math.round(v * 10), 10];
const opt = (id: string, l: string): OptionEcran => ({ id, fragments: [lx(l)] });

/* ------------------------------------------------------------------------------------------------
 * Contextes
 * ---------------------------------------------------------------------------------------------- */

const ECHELLES: [number, number][] = [
  [5, 3], [5, 4], [10, 6], [10, 8], [13, 5], [13, 12], [25, 7], [25, 24],
  [10, 3], [10, 2], [5, 2], [13, 7], [10, 4],
];

function echelle(): ExerciceTL {
  const [L, x] = parmi(ECHELLES);
  const rac = racineSimple(L * L - x * x);
  const y = Math.sqrt(L * L - x * x);
  const yL = racL(rac);
  const haut = Math.random() < 0.5;
  const v = parmi([0.1, 0.2, 0.3, 0.5]);
  const [k, d] = dixiemes(v);
  const situation: Frag[] = [
    tx(`Une échelle de ${L} m est appuyée contre un mur vertical, son pied posé sur le sol horizontal. On note `),
    lx("x"),
    tx(" la distance du pied au mur et "),
    lx("y"),
    tx(" la hauteur du haut de l'échelle (en m) ; "),
    lx("x'"),
    tx(" et "),
    lx("y'"),
    tx(" sont leurs vitesses de variation (en m ⁄ s). "),
    tx(haut ? `Le pied glisse et s'éloigne du mur à ${nbT(v, 1)} m ⁄ s.` : `Le haut de l'échelle glisse vers le bas à ${nbT(v, 1)} m ⁄ s.`),
  ];
  const question: Frag[] = haut
    ? [tx("À quelle vitesse le haut de l'échelle descend-il quand "), lx(`x=${x}`), tx(" m ?")]
    : [tx("À quelle vitesse le pied s'éloigne-t-il du mur quand "), lx(`x=${x}`), tx(" m ?")];
  // haut : y′ = −x·v ⁄ y ; pied : x′ = −y·y′ ⁄ x = y·v ⁄ x.
  const [a, b] = rac;
  let exacte: string;
  let val: number;
  if (haut) {
    val = (-x * v) / y;
    exacte = b === 1 ? fracL(-x * k, d * a) : fracL(-x * k, d * a, "", `\\sqrt{${b}}`);
  } else {
    val = (y * v) / x;
    exacte = b === 1 ? fracL(a * k, d * x) : fracL(a * k, d * x, `\\sqrt{${b}}`);
  }
  const nomV = haut ? "y'" : "x'";
  const cL = `${L * L}`;
  return {
    variante: "echelle",
    situation,
    question,
    grandeurs: "x et y",
    optionsRelation: melanger([opt("juste", `x^{2}+y^{2}=${cL}`), opt("somme", `x+y=${L}`), opt("hypotenuse", `y^{2}=x^{2}+${cL}`), opt("sansCarre", `x^{2}+y^{2}=${L}`)]),
    optionsDerivee: melanger([opt("juste", "2x\\,x'+2y\\,y'=0"), opt("chaine", "2x+2y=0"), opt("constante", `2x\\,x'+2y\\,y'=${2 * L}`), opt("tropTot", "2y\\,y'=0")]),
    relationL: `x^{2}+y^{2}=${cL}`,
    deriveeL: "2x\\,x'+2y\\,y'=0",
    champs: [
      { label: "y", labelLatex: "y=", unite: "m", valeur: y, exacteL: yL, nom: "y" },
      { label: haut ? "y′" : "x′", labelLatex: `${nomV}=`, unite: "m/s", valeur: val, exacteL: exacte, nom: haut ? "y′" : "x′" },
    ],
    diminue: haut,
    utiliseRelation: "Le mur, le sol et l'échelle forment un triangle rectangle : théorème de Pythagore.",
    lignesRelation: [[`x^{2}+y^{2}=${L}^{2}=${cL}`, "Pythagore, l'échelle est l'hypoténuse"]],
    lignesValeur: [
      [`y=\\sqrt{${cL}-${x}^{2}}=${b === 1 ? `${a}` : `\\sqrt{${L * L - x * x}}${a === 1 ? "" : `=${yL}`}`}`, `on remplace x par ${x} dans la relation`],
      haut
        ? [`y'=-\\dfrac{x\\,x'}{y}=-\\dfrac{${x}\\cdot ${nbL(v, 1)}}{${yL}}=${exacte}${b === 1 && Number.isInteger(val * 1000) ? "" : `\\approx ${nbL(val, 3)}`}`, `on isole y′ ; x′ = ${nbT(v, 1)}`]
        : [`x'=-\\dfrac{y\\,y'}{x}=-\\dfrac{${yL}\\cdot(-${nbL(v, 1)})}{${x}}=${exacte}${b === 1 && Number.isInteger(val * 1000) ? "" : `\\approx ${nbL(val, 3)}`}`, `on isole x′ ; y′ = −${nbT(v, 1)} (le haut descend)`],
    ],
    sansSigne: -val,
    methode: 2,
    simulation: haut ? (t) => Math.sqrt(L * L - (x + v * t) ** 2) : (t) => Math.sqrt(L * L - (y - v * t) ** 2),
  };
}

const ENTONNOIRS: [number, number][] = [
  [8, 4], [10, 5], [12, 6], [12, 4], [9, 3], [6, 2], [9, 6], [12, 8],
];

function entonnoir(): ExerciceTL {
  const [H, R] = parmi(ENTONNOIRS);
  const g = pgcd(R, H);
  const kn = R / g;
  const kd = H / g;
  const h0 = parmi([2, 3, 4, 5, 6].filter((h) => h < H));
  const D = parmi([20, 30, 40, 50, 60]);
  const vide = Math.random() < 0.5;
  const s = vide ? -1 : 1;
  // V = π k² h³ ⁄ 3, V′ = π k² h² h′, h′ = V′ ⁄ (π k² h²).
  const c: [number, number] = [kn * kn, 3 * kd * kd];
  const c3: [number, number] = [kn * kn, kd * kd];
  const coefL = (p: number, q: number, corps: string) => {
    const gg = pgcd(p, q);
    const a = p / gg;
    const b = q / gg;
    return b === 1 ? `${a === 1 ? "" : a}${corps}` : `\\dfrac{${a === 1 ? "" : a}${corps}}{${b}}`;
  };
  const relation = `V=${coefL(c[0], c[1], "\\pi h^{3}")}`;
  const derivee = `V'=${coefL(c3[0], c3[1], "\\pi h^{2}\\,h'")}`;
  const val = (s * D * kd * kd) / (Math.PI * kn * kn * h0 * h0);
  const exacte = fracL(s * D * kd * kd, kn * kn * h0 * h0, "", "\\pi");
  const kL = kd === 1 ? `${kn}` : `\\dfrac{${kn}}{${kd}}`;
  return {
    variante: "entonnoir",
    situation: [
      tx(`Un entonnoir a la forme d'un cône, pointe en bas : sa hauteur est ${H} cm et le rayon de son bord ${R} cm. `),
      tx(vide ? `Le liquide s'écoule par la pointe à ${D} cm³ par seconde. ` : `On le remplit à ${D} cm³ par seconde. `),
      tx("On note "),
      lx("h"),
      tx(" la hauteur du liquide et "),
      lx("V"),
      tx(" son volume ; "),
      lx("h'"),
      tx(" et "),
      lx("V'"),
      tx(" sont leurs vitesses de variation."),
    ],
    question: [tx(vide ? "À quelle vitesse le niveau descend-il quand " : "À quelle vitesse le niveau monte-t-il quand "), lx(`h=${h0}`), tx(" cm ?")],
    grandeurs: "V et h",
    optionsRelation: melanger([opt("juste", relation), opt("rEgalH", "V=\\dfrac{\\pi h^{3}}{3}"), opt("rFixe", `V=\\dfrac{${R * R}\\pi h}{3}`), opt("kSansCarre", `V=${coefL(kn, 3 * kd, "\\pi h^{3}")}`)]),
    optionsDerivee: melanger([opt("juste", derivee), opt("chaine", `V'=${coefL(c3[0], c3[1], "\\pi h^{2}")}`), opt("exposant", `V'=${coefL(c[0], c[1], "\\pi h^{2}\\,h'")}`), opt("tropTot", "V'=0")]),
    relationL: relation,
    deriveeL: derivee,
    champs: [{ label: "h′", labelLatex: "h'=", unite: "cm/s", valeur: val, exacteL: exacte, nom: "h′" }],
    diminue: vide,
    utiliseRelation: "Thalès dans le cône : le rayon r de la surface du liquide est proportionnel à h. Volume d'un cône : un tiers de l'aire de la base fois la hauteur.",
    lignesRelation: [
      [`\\dfrac{r}{h}=\\dfrac{${R}}{${H}}\\iff r=${kL}\\,h`, "Thalès : même rapport en haut du cône et à la surface du liquide"],
      [`V=\\dfrac{1}{3}\\pi r^{2}h=\\dfrac{1}{3}\\pi\\left(${kL}\\,h\\right)^{2}h=${coefL(c[0], c[1], "\\pi h^{3}")}`, "volume du cône de liquide"],
    ],
    lignesValeur: [
      [`V'=${s < 0 ? "-" : ""}${D}`, vide ? "le volume diminue de D cm³ par seconde" : "le volume augmente de D cm³ par seconde"],
      [`h'=\\dfrac{V'}{${coefL(c3[0], c3[1], "\\pi h^{2}")}}=\\dfrac{${s < 0 ? "-" : ""}${D}}{${coefL(c3[0], c3[1], `\\pi\\cdot ${h0}^{2}`)}}=${exacte}\\approx ${nbL(val, 3)}`, `on isole h′ et on remplace h par ${h0}`],
    ],
    sansSigne: -val,
    methode: 2,
    simulation: (t) => Math.cbrt((3 * ((Math.PI * kn * kn * h0 ** 3) / (3 * kd * kd) + s * D * t) * kd * kd) / (Math.PI * kn * kn)),
  };
}

function hyperbole(): ExerciceTL {
  const k = parmi([2, 3, 4, 6, 8, 12]);
  const a = parmi([1, 2, 3, 4]);
  const v = parmi([1, 2, 3, 0.5]) * (Math.random() < 0.5 ? 1 : -1);
  const demi = Math.abs(v) === 0.5;
  const [vn, vd] = demi ? [Math.sign(v), 2] : [v, 1];
  const y0 = k / a;
  const val = (-k * v) / (a * a);
  const exacte = fracL(-k * vn, vd * a * a);
  const vL = demi ? `${v < 0 ? "-" : ""}\\dfrac{1}{2}` : `${v}`;
  return {
    variante: "hyperbole",
    situation: [
      tx("Un point M se déplace sur la courbe d'équation "),
      lx(`y=\\dfrac{${k}}{x}`),
      tx(". Ses coordonnées "),
      lx("x"),
      tx(" et "),
      lx("y"),
      tx(" varient avec le temps (en secondes) ; "),
      lx("x'"),
      tx(" et "),
      lx("y'"),
      tx(" sont leurs vitesses de variation. Quand "),
      lx(`x=${a}`),
      tx(v > 0 ? ", l'abscisse augmente à " : ", l'abscisse diminue à "),
      lx(demi ? "0{,}5" : `${Math.abs(v)}`),
      tx(Math.abs(v) === 1 ? " unité par seconde." : " unités par seconde."),
    ],
    question: [tx("Calcule "), lx("y"), tx(" et la vitesse de variation "), lx("y'"), tx(" de l'ordonnée à cet instant.")],
    grandeurs: "x et y",
    optionsRelation: melanger([opt("juste", `x\\,y=${k}`), opt("somme", `x+y=${k}`), opt("produitX", `y=${k}x`), opt("quotient", `\\dfrac{x}{y}=${k}`)]),
    optionsDerivee: melanger([opt("juste", "x'\\,y+x\\,y'=0"), opt("produit", "x'\\,y'=0"), opt("chaine", "y+x=0"), opt("constante", `x'\\,y+x\\,y'=${k}`)]),
    relationL: `x\\,y=${k}`,
    deriveeL: "x'\\,y+x\\,y'=0",
    champs: [
      { label: "y", labelLatex: "y=", unite: "", valeur: y0, exacteL: fracL(k, a), nom: "y" },
      { label: "y′", labelLatex: "y'=", unite: "unités/s", valeur: val, exacteL: exacte, nom: "y′" },
    ],
    diminue: val < 0,
    utiliseRelation: "Le point M est sur la courbe : ses coordonnées vérifient son équation, à chaque instant.",
    lignesRelation: [[`y=\\dfrac{${k}}{x}\\iff x\\,y=${k}`, "on multiplie par x (x n'est pas nul)"]],
    lignesValeur: [
      [`y=\\dfrac{${k}}{${a}}${Number.isInteger(y0) ? `=${y0}` : ""}`, `on remplace x par ${a}`],
      [`y'=-\\dfrac{x'\\,y}{x}=-\\dfrac{${v < 0 ? `(${vL})` : vL}\\cdot ${fracL(k, a)}}{${a}}=${exacte}`, `on isole y′ ; x′ = ${v < 0 ? "−" : ""}${demi ? "0,5" : Math.abs(v)}`],
    ],
    sansSigne: -val,
    methode: 1,
    simulation: (t) => k / (a + v * t),
  };
}

function ballon(): ExerciceTL {
  const D = parmi([36, 48, 72, 100, 144, 200]);
  const r0 = parmi([2, 3, 4, 5, 6, 10]);
  const gonfle = Math.random() < 0.5;
  const s = gonfle ? 1 : -1;
  const val = (s * D) / (4 * Math.PI * r0 * r0);
  const exacte = fracL(s * D, 4 * r0 * r0, "", "\\pi");
  return {
    variante: "ballon",
    situation: [
      tx(gonfle ? `On gonfle un ballon sphérique : son volume augmente de ${D} cm³ par seconde. ` : `Un ballon sphérique se dégonfle : son volume diminue de ${D} cm³ par seconde. `),
      tx("On note "),
      lx("r"),
      tx(" son rayon (en cm) et "),
      lx("V"),
      tx(" son volume ; "),
      lx("r'"),
      tx(" et "),
      lx("V'"),
      tx(" sont leurs vitesses de variation."),
    ],
    question: [tx(gonfle ? "À quelle vitesse le rayon augmente-t-il quand " : "À quelle vitesse le rayon diminue-t-il quand "), lx(`r=${r0}`), tx(" cm ?")],
    grandeurs: "V et r",
    optionsRelation: melanger([opt("juste", "V=\\dfrac{4}{3}\\pi r^{3}"), opt("aire", "V=4\\pi r^{2}"), opt("exposant", "V=\\dfrac{4}{3}\\pi r^{2}"), opt("cube", "V=\\pi r^{3}")]),
    optionsDerivee: melanger([opt("juste", "V'=4\\pi r^{2}\\,r'"), opt("chaine", "V'=4\\pi r^{2}"), opt("exposant", "V'=\\dfrac{4}{3}\\pi r^{2}\\,r'"), opt("tropTot", "V'=0")]),
    relationL: "V=\\dfrac{4}{3}\\pi r^{3}",
    deriveeL: "V'=4\\pi r^{2}\\,r'",
    champs: [{ label: "r′", labelLatex: "r'=", unite: "cm/s", valeur: val, exacteL: exacte, nom: "r′" }],
    diminue: !gonfle,
    utiliseRelation: "Volume d'une boule de rayon r.",
    lignesRelation: [["V=\\dfrac{4}{3}\\pi r^{3}", "volume d'une boule"]],
    lignesValeur: [
      [`V'=${s < 0 ? "-" : ""}${D}`, gonfle ? "le volume augmente" : "le volume diminue"],
      [`r'=\\dfrac{V'}{4\\pi r^{2}}=\\dfrac{${s < 0 ? "-" : ""}${D}}{4\\pi\\cdot ${r0}^{2}}=${exacte}\\approx ${nbL(val, 3)}`, `on isole r′ et on remplace r par ${r0}`],
    ],
    sansSigne: -val,
    methode: 1,
    simulation: (t) => Math.cbrt((3 * ((4 * Math.PI * r0 ** 3) / 3 + s * D * t)) / (4 * Math.PI)),
  };
}

function construire(variante: ContexteTL): ExerciceTL {
  if (variante === "entonnoir") return entonnoir();
  if (variante === "hyperbole") return hyperbole();
  if (variante === "ballon") return ballon();
  return echelle();
}

export function construireAvecVarianteId(id: string): ExerciceTL {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "echelle") as ContexteTL);
}

export function genererExerciceTL(): ExerciceTL {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
