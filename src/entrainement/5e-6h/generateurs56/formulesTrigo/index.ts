import type { OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Fr56, Rad } from "../communEquationsTrigo";
import { addF, addR, cosExactR, divF, divR, fr56, melanger, mulR, negR, parmi, piL, radL, radN, radRacine, sinExactR, subR, tanExactR, valF, valR } from "../communEquationsTrigo";

/**
 * `56gen122` — « Formules trigonométriques » (5e (6h), « Équations et inéquations trigonométriques », points 1 à 3 ; manuel :
 * synthèses 1 à 5, exercice 5). Variantes :
 * - `valeurExacte` : sin, cos ou tan de 15°, 75°, 105°…, π ⁄ 12, 7π ⁄ 12…, 435° — choisir la décomposition en deux angles
 *   remarquables, choisir la formule d'addition, calculer la valeur exacte (exercice 5 A) ;
 * - `quadrants` : sin a (ou cos a) et cos b (ou sin b) donnés avec leur quadrant — cos a, sin b (signe !), puis sin(a ± b),
 *   cos(a ± b), sin 2a, cos 2a ou tan 2a (exercice 5 B) ;
 * - `produitSomme` : transformer une somme en produit (Simpson) ou un produit en somme — choisir la formule, compléter.
 */

export type VarianteFT = "valeurExacte" | "quadrants" | "produitSomme";
export type FnFT = "sin" | "cos" | "tan";

export const CATALOGUE_VARIANTES: { id: VarianteFT; label: string }[] = [
  { id: "valeurExacte", label: "Valeur exacte par une formule d'addition" },
  { id: "quadrants", label: "sin(a ± b), cos 2a… avec les quadrants" },
  { id: "produitSomme", label: "Produit en somme, somme en produit" },
];

export interface ExerciceFT {
  variante: VarianteFT;
  /* valeurExacte */
  fn: FnFT;
  angleL: string;
  decompositionL: string;
  optionsDecomposition: OptionEcran[];
  optionsFormule: OptionEcran[];
  formuleL: string;
  /** Lignes du calcul (corrigé) : formule avec les valeurs, réduction. */
  lignesValeur: [string, string][];
  valeur: Rad;
  valeurL: string;
  /** Étiquette du champ de la valeur (« \sin 15^{\circ}= »). */
  cibleL: string;
  /* quadrants */
  donneesL: string;
  deuxAngles: boolean;
  /** Donnée de a : « \sin a » ou « \cos a » ; on cherche l'autre. */
  autreA: { nomL: string; valeur: Rad; valeurL: string; quadrantL: string; signe: number; donneL: string };
  autreB: { nomL: string; valeur: Rad; valeurL: string; quadrantL: string; signe: number; donneL: string };
  /** Valeurs fausses repérées (pièges) : signe de cos a, formule naïve. */
  valeurSigneFaux: number;
  valeurNaive: number;
  /* produitSomme */
  sens: "sommeProduit" | "produitSomme";
  expressionL: string;
  optionsSimpson: OptionEcran[];
  /** Arguments attendus (coefficients de x) et leurs étiquettes. */
  arg1: number;
  arg2: number;
  arg2SigneLibre: boolean;
  etiquette1: string;
  etiquette2: string;
  resultatL: string;
  formuleSimpsonL: string;
}

const vide: Omit<ExerciceFT, "variante"> = {
  fn: "sin",
  angleL: "",
  decompositionL: "",
  optionsDecomposition: [],
  optionsFormule: [],
  formuleL: "",
  lignesValeur: [],
  valeur: radN(0),
  valeurL: "",
  cibleL: "",
  donneesL: "",
  deuxAngles: false,
  autreA: { nomL: "", valeur: radN(0), valeurL: "0", quadrantL: "", signe: 1, donneL: "" },
  autreB: { nomL: "", valeur: radN(0), valeurL: "0", quadrantL: "", signe: 1, donneL: "" },
  valeurSigneFaux: NaN,
  valeurNaive: NaN,
  sens: "sommeProduit",
  expressionL: "",
  optionsSimpson: [],
  arg1: 0,
  arg2: 0,
  arg2SigneLibre: false,
  etiquette1: "",
  etiquette2: "",
  resultatL: "",
  formuleSimpsonL: "",
};

/* ------------------------------------------------------------------------------------------------
 * Valeur exacte
 * ---------------------------------------------------------------------------------------------- */

interface Cible {
  q: Fr56;
  A: Fr56;
  B: Fr56;
  plus: boolean;
  degres: boolean;
}
const D = (n: number, a: number, b: number, plus: boolean): Cible => ({ q: fr56(n, 180), A: fr56(a, 180), B: fr56(b, 180), plus, degres: true });
const R = (q: Fr56, A: Fr56, B: Fr56, plus: boolean): Cible => ({ q, A, B, plus, degres: false });
const CIBLES: Cible[] = [
  D(15, 45, 30, false),
  D(75, 45, 30, true),
  D(105, 60, 45, true),
  D(165, 120, 45, true),
  D(195, 150, 45, true),
  D(255, 210, 45, true),
  D(285, 240, 45, true),
  D(435, 405, 30, true),
  R(fr56(1, 12), fr56(1, 3), fr56(1, 4), false),
  R(fr56(5, 12), fr56(1, 4), fr56(1, 6), true),
  R(fr56(7, 12), fr56(1, 3), fr56(1, 4), true),
  R(fr56(11, 12), fr56(2, 3), fr56(1, 4), true),
  R(fr56(13, 12), fr56(5, 6), fr56(1, 4), true),
  R(fr56(17, 12), fr56(7, 6), fr56(1, 4), true),
  R(fr56(19, 12), fr56(4, 3), fr56(1, 4), true),
  R(fr56(-1, 12), fr56(1, 4), fr56(1, 3), false),
];

/** Angle écrit : « 15^{\circ} », « \dfrac{7\pi}{12} », décimal en degrés « 7{,}5^{\circ} ». */
function angL(q: Fr56, degres: boolean): string {
  if (!degres) return piL(q);
  const d = valF(q) * 180;
  return `${Number.isInteger(Math.round(d * 1000) / 1000) ? Math.round(d) : String(Math.round(d * 100) / 100).replace(".", "{,}")}^{\\circ}`.replace(/^-/, "-");
}
/** « \sin 45^{\circ} », « \cos\dfrac{\pi}{4} ». */
const fnAngL = (fn: FnFT, a: string) => `\\${fn}${a.startsWith("\\") || a.startsWith("-") ? "" : " "}${a.startsWith("-") ? `\\left(${a}\\right)` : a}`;

function valeurExacte(): ExerciceFT {
  const c = parmi(CIBLES);
  const fn = parmi(["sin", "cos", "tan"] as const);
  const aL = angL(c.A, c.degres);
  const bL = angL(c.B, c.degres);
  const thL = angL(c.q, c.degres);
  const op = c.plus ? "+" : "-";
  const sumL = `${aL}${op}${bL}`;
  const sA = sinExactR(c.A);
  const cA = cosExactR(c.A);
  const sB = sinExactR(c.B);
  const cB = cosExactR(c.B);
  const tA = fn === "tan" ? tanExactR(c.A) : radN(0);
  const tB = fn === "tan" ? tanExactR(c.B) : radN(0);
  let valeur: Rad;
  let juste: string;
  let naif: string;
  let signe: string;
  let autre: string;
  const S = (a: string) => fnAngL("sin", a);
  const Co = (a: string) => fnAngL("cos", a);
  const T = (a: string) => fnAngL("tan", a);
  let ligneValeurs: string;
  if (fn === "sin") {
    valeur = c.plus ? addR(mulR(sA, cB), mulR(cA, sB)) : subR(mulR(sA, cB), mulR(cA, sB));
    juste = `${S(aL)}${Co(bL)}${op}${Co(aL)}${S(bL)}`;
    naif = `${S(aL)}${op}${S(bL)}`;
    signe = `${S(aL)}${Co(bL)}${c.plus ? "-" : "+"}${Co(aL)}${S(bL)}`;
    autre = `${Co(aL)}${Co(bL)}${c.plus ? "-" : "+"}${S(aL)}${S(bL)}`;
    ligneValeurs = `${radL(sA)}\\cdot ${par(radL(cB))}${op}${par(radL(cA))}\\cdot ${par(radL(sB))}`;
  } else if (fn === "cos") {
    valeur = c.plus ? subR(mulR(cA, cB), mulR(sA, sB)) : addR(mulR(cA, cB), mulR(sA, sB));
    juste = `${Co(aL)}${Co(bL)}${c.plus ? "-" : "+"}${S(aL)}${S(bL)}`;
    naif = `${Co(aL)}${op}${Co(bL)}`;
    signe = `${Co(aL)}${Co(bL)}${op}${S(aL)}${S(bL)}`;
    autre = `${S(aL)}${Co(bL)}${op}${Co(aL)}${S(bL)}`;
    ligneValeurs = `${radL(cA)}\\cdot ${par(radL(cB))}${c.plus ? "-" : "+"}${par(radL(sA))}\\cdot ${par(radL(sB))}`;
  } else {
    const num = c.plus ? addR(tA, tB) : subR(tA, tB);
    const den = c.plus ? subR(radN(1), mulR(tA, tB)) : addR(radN(1), mulR(tA, tB));
    valeur = divR(num, den);
    juste = `\\dfrac{${T(aL)}${op}${T(bL)}}{1${c.plus ? "-" : "+"}${T(aL)}${T(bL)}}`;
    naif = `${T(aL)}${op}${T(bL)}`;
    signe = `\\dfrac{${T(aL)}${op}${T(bL)}}{1${op}${T(aL)}${T(bL)}}`;
    autre = `\\dfrac{${T(aL)}${c.plus ? "-" : "+"}${T(bL)}}{1${c.plus ? "-" : "+"}${T(aL)}${T(bL)}}`;
    ligneValeurs = `\\dfrac{${radL(tA)}${op}${par(radL(tB))}}{1${c.plus ? "-" : "+"}${par(radL(tA))}\\cdot ${par(radL(tB))}}`;
  }
  const gauche = `\\${fn}\\left(${sumL}\\right)`;
  const optionsFormule = melanger<OptionEcran>([
    { id: "juste", fragments: [lx(`${gauche}=${juste}`)] },
    { id: "naif", fragments: [lx(`${gauche}=${naif}`)] },
    { id: "signe", fragments: [lx(`${gauche}=${signe}`)] },
    { id: "autre", fragments: [lx(`${gauche}=${autre}`)] },
  ]);
  // Décompositions : la bonne (deux angles remarquables) et trois autres qui n'en ont pas deux.
  const unite = c.degres ? fr56(1, 18) : fr56(1, 18); // 10° = π/18
  const moitie = divF(c.q, fr56(2));
  const tiers = divF(c.q, fr56(3));
  const optionsDecomposition = melanger<OptionEcran>([
    { id: "juste", fragments: [lx(`${thL}=${sumL}`)] },
    { id: "moitie", fragments: [lx(`${thL}=2\\times ${par(angL(moitie, c.degres))}`)] },
    { id: "decale", fragments: [lx(`${thL}=${angL(addF(c.q, unite), c.degres)}-${angL(unite, c.degres)}`)] },
    { id: "tiers", fragments: [lx(`${thL}=3\\times ${par(angL(tiers, c.degres))}`)] },
  ]);
  const valeurL = radL(valeur);
  const cibleL = `${fnAngL(fn, thL)}=`;
  const lignesValeur: [string, string][] = [
    [`${fnAngL(fn, thL)}=${gauche}`, "décomposition"],
    [`=${juste}`, fn === "tan" ? "formule de la tangente d'une somme" : "formule d'addition"],
    [`=${ligneValeurs}`, "valeurs remarquables"],
    [`=${valeurL}`, fn === "tan" ? "on multiplie par la quantité conjuguée et on simplifie" : "on calcule et on réduit au même dénominateur"],
  ];
  return {
    ...vide,
    variante: "valeurExacte",
    fn,
    angleL: thL,
    decompositionL: `${thL}=${sumL}`,
    optionsDecomposition,
    optionsFormule,
    formuleL: `${gauche}=${juste}`,
    lignesValeur,
    valeur,
    valeurL,
    cibleL,
    valeurNaive: fn === "sin" ? valR(sA) + (c.plus ? 1 : -1) * valR(sB) : fn === "cos" ? valR(cA) + (c.plus ? 1 : -1) * valR(cB) : valR(tA) + (c.plus ? 1 : -1) * valR(tB),
  };
}
const par = (l: string) => (l.startsWith("-") ? `\\left(${l}\\right)` : l);

/* ------------------------------------------------------------------------------------------------
 * Quadrants
 * ---------------------------------------------------------------------------------------------- */

/** Couples (|sin| ; |cos|) d'un angle. */
const COUPLES: [Rad, Rad][] = [
  [radN(3, 5), radN(4, 5)],
  [radN(4, 5), radN(3, 5)],
  [radN(5, 13), radN(12, 13)],
  [radN(12, 13), radN(5, 13)],
  [radN(8, 17), radN(15, 17)],
  [radN(7, 25), radN(24, 25)],
  [radN(1, 3), radRacine(2, fr56(2, 3))],
  [radN(2, 3), radRacine(5, fr56(1, 3))],
  [radN(1, 4), radRacine(15, fr56(1, 4))],
  [radN(2, 5), radRacine(21, fr56(1, 5))],
];
const QUADRANTS_DEG = ["0^{\\circ}<{v}<90^{\\circ}", "90^{\\circ}<{v}<180^{\\circ}", "180^{\\circ}<{v}<270^{\\circ}", "270^{\\circ}<{v}<360^{\\circ}"];
const QUADRANTS_RAD = ["0<{v}<\\dfrac{\\pi}{2}", "\\dfrac{\\pi}{2}<{v}<\\pi", "\\pi<{v}<\\dfrac{3\\pi}{2}", "\\dfrac{3\\pi}{2}<{v}<2\\pi"];

/** Valeur donnée écrite (fraction, ou décimal « −0{,}4 » quand il est court, comme le manuel). */
function donneeL(r: Rad): string {
  const v = valR(r);
  if ([...r.keys()].every((n) => n === 1) && Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 && Math.random() < 0.6) return String(Math.round(v * 10) / 10).replace(".", "{,}");
  return radL(r);
}

interface Angle {
  s: Rad;
  c: Rad;
  quadrant: number;
}
function angle(): Angle {
  const [s, c] = parmi(COUPLES);
  const quadrant = parmi([1, 2, 3, 4]);
  const ss = quadrant <= 2 ? 1 : -1;
  const sc = quadrant === 1 || quadrant === 4 ? 1 : -1;
  return { s: ss > 0 ? s : negR(s), c: sc > 0 ? c : negR(c), quadrant };
}

function quadrants(): ExerciceFT {
  const enDegres = Math.random() < 0.5;
  const Q = enDegres ? QUADRANTS_DEG : QUADRANTS_RAD;
  const deuxAngles = Math.random() < 0.6;
  const a = angle();
  let b = angle();
  for (let i = 0; i < 20 && valR(b.s) === valR(a.s); i++) b = angle();
  const donneSinA = Math.random() < 0.6;
  const donneCosB = Math.random() < 0.6;
  const fA = donneSinA ? "\\sin a" : "\\cos a";
  const fB = donneCosB ? "\\cos b" : "\\sin b";
  const vA = donneSinA ? a.s : a.c;
  const vB = donneCosB ? b.c : b.s;
  const qA = Q[a.quadrant - 1].replace("{v}", "a");
  const qB = Q[b.quadrant - 1].replace("{v}", "b");
  const dA = donneeL(vA);
  const dB = donneeL(vB);
  const autreA = { nomL: donneSinA ? "\\cos a" : "\\sin a", valeur: donneSinA ? a.c : a.s, valeurL: radL(donneSinA ? a.c : a.s), quadrantL: qA, signe: Math.sign(valR(donneSinA ? a.c : a.s)), donneL: `${fA}=${dA}` };
  const autreB = { nomL: donneCosB ? "\\sin b" : "\\cos b", valeur: donneCosB ? b.s : b.c, valeurL: radL(donneCosB ? b.s : b.c), quadrantL: qB, signe: Math.sign(valR(donneCosB ? b.s : b.c)), donneL: `${fB}=${dB}` };
  let cibleNom: string;
  let valeur: Rad;
  let formule: string;
  let ligne: string;
  let naive: number;
  let signeFaux: number;
  const sa = a.s;
  const ca = a.c;
  const sb = b.s;
  const cb = b.c;
  const L = (r: Rad) => par(radL(r));
  const L2 = (r: Rad) => `\\left(${radL(r)}\\right)^{2}`;
  if (deuxAngles) {
    const k = parmi(["sin+", "sin-", "cos+", "cos-"] as const);
    const plus = k.endsWith("+");
    const op = plus ? "+" : "-";
    if (k.startsWith("sin")) {
      cibleNom = `\\sin(a${op}b)`;
      valeur = plus ? addR(mulR(sa, cb), mulR(ca, sb)) : subR(mulR(sa, cb), mulR(ca, sb));
      formule = `\\sin a\\cos b${op}\\cos a\\sin b`;
      ligne = `${L(sa)}\\cdot ${L(cb)}${op}${L(ca)}\\cdot ${L(sb)}`;
      naive = valR(sa) + (plus ? 1 : -1) * valR(sb);
      signeFaux = valR(plus ? addR(mulR(sa, cb), mulR(negR(ca), sb)) : subR(mulR(sa, cb), mulR(negR(ca), sb)));
      if (!donneSinA) signeFaux = valR(plus ? addR(mulR(negR(sa), cb), mulR(ca, sb)) : subR(mulR(negR(sa), cb), mulR(ca, sb)));
    } else {
      cibleNom = `\\cos(a${op}b)`;
      valeur = plus ? subR(mulR(ca, cb), mulR(sa, sb)) : addR(mulR(ca, cb), mulR(sa, sb));
      formule = `\\cos a\\cos b${plus ? "-" : "+"}\\sin a\\sin b`;
      ligne = `${L(ca)}\\cdot ${L(cb)}${plus ? "-" : "+"}${L(sa)}\\cdot ${L(sb)}`;
      naive = valR(ca) + (plus ? 1 : -1) * valR(cb);
      const caF = donneSinA ? negR(ca) : ca;
      const saF = donneSinA ? sa : negR(sa);
      signeFaux = valR(plus ? subR(mulR(caF, cb), mulR(saF, sb)) : addR(mulR(caF, cb), mulR(saF, sb)));
    }
  } else {
    const k = parmi(["sin2", "cos2", "tan2"] as const);
    const s2 = mulR(radN(2), mulR(sa, ca));
    const c2 = subR(radN(1), mulR(radN(2), mulR(sa, sa)));
    if (k === "sin2") {
      cibleNom = "\\sin 2a";
      valeur = s2;
      formule = "2\\sin a\\cos a";
      ligne = `2\\cdot ${L(sa)}\\cdot ${L(ca)}`;
      naive = 2 * valR(sa);
      signeFaux = -valR(s2);
    } else if (k === "cos2") {
      cibleNom = "\\cos 2a";
      valeur = c2;
      formule = "1-2\\sin^{2}a";
      ligne = `1-2\\cdot ${L2(sa)}`;
      naive = 2 * valR(ca);
      signeFaux = NaN;
    } else {
      cibleNom = "\\tan 2a";
      valeur = divR(s2, c2);
      formule = "\\dfrac{\\sin 2a}{\\cos 2a}";
      ligne = `\\dfrac{2\\cdot ${L(sa)}\\cdot ${L(ca)}}{1-2\\cdot ${L2(sa)}}`;
      naive = 2 * valR(sa) / valR(ca);
      signeFaux = -valR(valeur);
    }
  }
  const donneesL = deuxAngles ? `${autreA.donneL}\\;\\left(${qA}\\right)\\quad\\text{et}\\quad ${autreB.donneL}\\;\\left(${qB}\\right)` : `${autreA.donneL}\\;\\left(${qA}\\right)`;
  return {
    ...vide,
    variante: "quadrants",
    donneesL,
    deuxAngles,
    autreA,
    autreB,
    valeur,
    valeurL: radL(valeur),
    cibleL: `${cibleNom}=`,
    formuleL: `${cibleNom}=${formule}`,
    lignesValeur: [
      [`${cibleNom}=${formule}`, deuxAngles ? "formule d'addition" : "formule de duplication"],
      [`=${ligne}`, "on remplace"],
      [`=${radL(valeur)}`, "on calcule"],
    ],
    valeurNaive: naive,
    valeurSigneFaux: signeFaux,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Produit ⟷ somme
 * ---------------------------------------------------------------------------------------------- */

const kx = (k: number) => (k === 1 ? "x" : k === -1 ? "-x" : `${k}x`);
const SIMPSON: Record<string, string> = {
  "sin+": "2\\sin\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}",
  "sin-": "2\\cos\\dfrac{p+q}{2}\\sin\\dfrac{p-q}{2}",
  "cos+": "2\\cos\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}",
  "cos-": "-2\\sin\\dfrac{p+q}{2}\\sin\\dfrac{p-q}{2}",
};
const PRODUITS: Record<string, string> = {
  sincos: "\\dfrac{1}{2}\\big(\\sin(a-b)+\\sin(a+b)\\big)",
  coscos: "\\dfrac{1}{2}\\big(\\cos(a-b)+\\cos(a+b)\\big)",
  sinsin: "\\dfrac{1}{2}\\big(\\cos(a-b)-\\cos(a+b)\\big)",
  faux: "\\dfrac{1}{2}\\big(\\sin(a+b)-\\sin(a-b)\\big)",
};

function produitSomme(): ExerciceFT {
  let p = 0;
  let q = 0;
  do {
    p = parmi([2, 3, 4, 5, 6, 7]);
    q = parmi([1, 2, 3, 4, 5]);
  } while (q >= p || (p - q) % 2 !== 0);
  if (Math.random() < 0.5) {
    const fn = parmi(["sin", "cos"] as const);
    const plus = Math.random() < 0.5;
    const cle = `${fn}${plus ? "+" : "-"}`;
    const s = (p + q) / 2;
    const d = (p - q) / 2;
    const [f1, f2, coef] = fn === "sin" ? (plus ? ["sin", "cos", "2"] : ["cos", "sin", "2"]) : plus ? ["cos", "cos", "2"] : ["sin", "sin", "-2"];
    const expressionL = `\\${fn} ${kx(p)}${plus ? "+" : "-"}\\${fn} ${kx(q)}`;
    return {
      ...vide,
      variante: "produitSomme",
      sens: "sommeProduit",
      expressionL,
      optionsSimpson: Object.entries(SIMPSON).map(([id, l]) => ({ id: id === cle ? "juste" : id, fragments: [lx(l)] })),
      formuleSimpsonL: `\\${fn} p${plus ? "+" : "-"}\\${fn} q=${SIMPSON[cle]}`,
      arg1: s,
      arg2: d,
      arg2SigneLibre: cle === "cos+",
      etiquette1: "\\dfrac{p+q}{2}=",
      etiquette2: "\\dfrac{p-q}{2}=",
      resultatL: `${expressionL}=${coef}\\${f1} ${kx(s)}\\,\\${f2} ${kx(d)}`,
    };
  }
  const a = p;
  const b = q;
  const genre = parmi(["sincos", "coscos", "sinsin"] as const);
  const [f1, f2] = genre === "sincos" ? ["sin", "cos"] : genre === "coscos" ? ["cos", "cos"] : ["sin", "sin"];
  const expressionL = `\\${f1} ${kx(a)}\\,\\${f2} ${kx(b)}`;
  const resultat =
    genre === "sincos"
      ? `\\dfrac{1}{2}\\big(\\sin ${kx(a - b)}+\\sin ${kx(a + b)}\\big)`
      : genre === "coscos"
        ? `\\dfrac{1}{2}\\big(\\cos ${kx(a - b)}+\\cos ${kx(a + b)}\\big)`
        : `\\dfrac{1}{2}\\big(\\cos ${kx(a - b)}-\\cos ${kx(a + b)}\\big)`;
  return {
    ...vide,
    variante: "produitSomme",
    sens: "produitSomme",
    expressionL,
    optionsSimpson: Object.entries(PRODUITS).map(([id, l]) => ({ id: id === genre ? "juste" : id, fragments: [lx(l)] })),
    formuleSimpsonL: `\\${f1} a\\,\\${f2} b=${PRODUITS[genre]}`,
    arg1: a - b,
    arg2: a + b,
    arg2SigneLibre: false,
    etiquette1: "a-b=",
    etiquette2: "a+b=",
    resultatL: `${expressionL}=${resultat}`,
  };
}

/** Premier argument : son signe est libre quand la fonction qui le porte est paire (cos). */
export const arg1SigneLibre = (e: ExerciceFT) => e.sens === "produitSomme" && !e.formuleSimpsonL.startsWith("\\sin a\\,\\cos");

function construire(v: VarianteFT): ExerciceFT {
  if (v === "quadrants") return quadrants();
  if (v === "produitSomme") return produitSomme();
  return valeurExacte();
}

export function construireAvecVarianteId(id: string): ExerciceFT {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "valeurExacte") as VarianteFT);
}

export function genererExerciceFT(): ExerciceFT {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
