import type { Valeur } from "../communLimitesCalcul/outils";
import { MOINS_INF, PAS_DE_LIMITE, PLUS_INF, facteurL, fr56, infini, parmi, polyL, termeL, valEnt, valFr } from "../communLimitesCalcul/outils";
import { parN } from "../communApplicationsDerivees";

/**
 * `56gen106` — « Règle de L'Hospital » (5e (6h), « Dérivées et applications », point 12 `regle-hospital` ; manuel :
 * exploration 15, synthèse 15 (th. 6.22 et ses variantes), exercice 22). Couche A : types et générateur
 * (`Math.random()` seul, pour `?code=`).
 *
 * Variantes : `zeroSurZero` (forme 0 ⁄ 0 en un réel : (xⁿ − aⁿ) ⁄ sin πx — ex. 22 b —, (px + sin²x) ⁄ (x² + qx cos x) —
 * synth. 15 ex. 1 —, (√(x + b) − c) ⁄ (x − a), tan(px) ⁄ sin(qx), (√2 + 2 cos x) ⁄ (tan²x − 1) en 3π⁄4 — ex. 22 a —,
 * (xᵐ − aᵐ) ⁄ (xⁿ − aⁿ)), `infiniSurInfini` ((p tan x + k) ⁄ (q tan x + m) et (tan⁴x + k) ⁄ (tan²x + m) en π⁄2 — synth. 15
 * ex. 2 —, (px + k tan 2x) ⁄ (qx + m tan 2x) en π⁄4 — ex. 22 h —, k√x + c et px + q en +∞), `lateral` (f′ ⁄ g′ → k ⁄ 0 :
 * (x³ + px) ⁄ (x⁴ + sin²x) — synth. 15 b —, px ⁄ sin²(qx) — ex. 22 c —, (xⁿ − aⁿ) ⁄ (x − a)² : côtés de signes contraires ;
 * sin(px) ⁄ (qx − sin qx), (xⁿ − aⁿ) ⁄ (x − a)³ : même infini des deux côtés ; verdict tiré AVANT, moitié-moitié),
 * `deuxFois` (règle appliquée deux fois : (1 − cos px) ⁄ (qx²), (cos px − 1) ⁄ sin²(qx), (ax² + b) ⁄ (cx² + dx) en ±∞,
 * racine double (x − a)²(x + b) ⁄ ((x − a)²(x + c))).
 * Dans chaque variante, une fois sur cinq (tirée AVANT), le PIÈGE de l'ex. 22 j : une expression qui ressemble, mais
 * dont la forme n'est PAS indéterminée (numérateur non nul, ou dénominateur non nul) — on calcule directement. Sauf dans
 * `deuxFois` (audit « exercices bidons », décision du professeur du 10/12/2026 : hors sujet dans « la règle appliquée deux
 * fois ») : le tirage du piège y est fait mais ignoré, seuls les tirages qui tombaient sur le piège changent.
 * Écrans : forme (choix), f′ et g′, [f″ et g″], limite (ou limites à gauche, à droite et en a) ; piège : forme, limites
 * de f et de g, limite. Puces fixes à quatre (`NOMBRE_PUCES`).
 */

export type VarianteHospital = "zeroSurZero" | "infiniSurInfini" | "lateral" | "deuxFois";
export type FormeHospital = "zero" | "infini" | "aucune";
export type PointHospital = number | "+inf" | "-inf";
export type LigneC = [string, string];

export interface ExerciceHospital {
  variante: VarianteHospital;
  modele: string;
  piege: boolean;
  numL: string;
  denL: string;
  pt: PointHospital;
  /** Point en KaTeX (« 2 », « \dfrac{\pi}{2} », « +\infty »). */
  ptL: string;
  trig: boolean;
  forme: FormeHospital;
  f: (x: number) => number;
  g: (x: number) => number;
  fp: (x: number) => number;
  gp: (x: number) => number;
  fpL: string;
  gpL: string;
  fpp?: (x: number) => number;
  gpp?: (x: number) => number;
  fppL?: string;
  gppL?: string;
  /** Règle de dérivation utile (aide 2 des écrans de dérivées), en KaTeX. */
  regle: string;
  regle2?: string;
  /** Lignes du corrigé : limites du numérateur et du dénominateur (écran « forme », et « limites de f et g »). */
  ligneNum: LigneC;
  ligneDen: LigneC;
  /** Deuxième application : f′ ⁄ g′ encore indéterminée. */
  lignesF2?: LigneC[];
  /** Dernier écran : une limite, ou les limites à gauche et à droite puis en a. */
  final: "unique" | "cotes";
  limite: Valeur;
  gauche?: Valeur;
  droite?: Valeur;
  /** Piège : limites du numérateur et du dénominateur. */
  limNum?: Valeur;
  limDen?: Valeur;
  lignesLimite: LigneC[];
  /** Points où comparer les dérivées tapées. */
  points: number[];
}

export const CATALOGUE_VARIANTES: { id: VarianteHospital; label: string }[] = [
  { id: "zeroSurZero", label: "Forme 0 ⁄ 0 en un réel" },
  { id: "infiniSurInfini", label: "Forme ∞ ⁄ ∞ (en π ⁄ 2, π ⁄ 4 ou en +∞)" },
  { id: "lateral", label: "À gauche et à droite : f′ ⁄ g′ tend vers k ⁄ 0" },
  { id: "deuxFois", label: "La règle appliquée deux fois" },
];

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

/** Coefficient devant une lettre : « x », « -x », « 3x ». */
const lin = (c: number, s: string) => (c === 1 ? s : c === -1 ? `-${s}` : `${c}${s}`);
/** Terme ajouté : « +x », « -x », « +3x », « -3x ». */
const terme = (c: number, s: string) => (c === 0 ? "" : c === 1 ? `+${s}` : c === -1 ? `-${s}` : c > 0 ? `+${c}${s}` : `${c}${s}`);
/** Fraction c ⁄ den ajoutée : « +\dfrac{4}{…} », « -\dfrac{4}{…} ». */
const fracTerme = (c: number, den: string) => (c > 0 ? `+\\dfrac{${c}}{${den}}` : `-\\dfrac{${-c}}{${den}}`);
/** Fraction c ⁄ den seule. */
const fracSeule = (c: number, den: string) => (c > 0 ? `\\dfrac{${c}}{${den}}` : `-\\dfrac{${-c}}{${den}}`);
/** Argument d'une fonction trigonométrique : « x » ou « (3x) » ; `espace` : « \sin x » plutôt que « \sinx ». */
const argT = (k: number) => (k === 1 ? " x" : `(${k}x)`);
const coefT = (k: number) => (k === 1 ? "" : k === -1 ? "-" : `${k}`);
/** xⁿ − c ou xⁿ + c (polynôme). */
const puissanceMoins = (n: number, c: number) => polyL([1, ...Array(n - 1).fill(0), -c]);
const puissancePlus = (n: number, c: number) => polyL([1, ...Array(n - 1).fill(0), c]);
const monome = (k: number, n: number) => `${coefT(k)}x${n === 1 ? "" : `^{${n}}`}`;
const piFois = (a: number) => (a === 1 ? "\\pi" : a === -1 ? "-\\pi" : `${a}\\pi`);
const valPiSur = (N: number): Valeur => ({ v: N / Math.PI, l: N > 0 ? `\\dfrac{${N}}{\\pi}` : `-\\dfrac{${-N}}{\\pi}` });
const frac = (p: number, q: number) => valFr(fr56(p, q));

/** « \lim\limits_{x\to a} expr » ; côté « - », « + ». Indice en `\tfrac`. */
export function limH(ptL: string, expr: string, cote: "" | "-" | "+" = ""): string {
  const p = ptL.replace(/\\dfrac/g, "\\tfrac");
  return `\\lim\\limits_{x\\to ${cote ? `{${p}}^{${cote}}` : p}}${expr}`;
}

const PTS_PRES = [0.11, -0.17, 0.23, -0.29, 0.07, 0.31];
const pointsPres = (a: number) => PTS_PRES.map((d) => a + d);
const PTS_INF = [1.7, 2.9, 4.3, 6.1, 9.7, 13.3];

/* ------------------------------------------------------------------------------------------------
 * Modèles
 * ---------------------------------------------------------------------------------------------- */

type Modele = Omit<ExerciceHospital, "variante" | "piege" | "final" | "limite" | "gauche" | "droite" | "lignesLimite" | "points"> & {
  fin: { type: "valeur"; limite: Valeur; lignes: LigneC[] } | { type: "cotes"; k: number; kL: string; d: (x: number) => number; nomD: string; hospital: boolean };
  points?: number[];
};

const sgn = (x: number) => (x > 0 ? 1 : -1);

/** Modèle de base en un réel a (champs communs). */
function base(id: string, a: number, ptL: string, trig: boolean, forme: FormeHospital): Pick<Modele, "modele" | "pt" | "ptL" | "trig" | "forme"> {
  return { modele: id, pt: a, ptL, trig, forme };
}
const zeroF = (ptL: string, nom: string, just: string): LigneC => [`${limH(ptL, nom)}=0`, just];

// ---- 0 ⁄ 0 ---------------------------------------------------------------------------------------

function z1(piege: boolean): Modele {
  const n = parmi([2, 3]);
  const a = parmi([-2, -1, 1, 2, 3]);
  const an = a ** n;
  const s = Math.abs(a) % 2 === 0 ? 1 : -1;
  const commun = {
    ...base("z1", a, `${a}`, true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: "\\sin(\\pi x)",
    g: (x: number) => Math.sin(Math.PI * x),
    fp: (x: number) => n * x ** (n - 1),
    gp: (x: number) => Math.PI * Math.cos(Math.PI * x),
    fpL: n === 2 ? "2x" : "3x^{2}",
    gpL: "\\pi\\cos(\\pi x)",
    regle: "(\\sin(\\pi x))'=\\pi\\cos(\\pi x)",
    ligneDen: [`${limH(`${a}`, "g(x)")}=\\sin(${piFois(a)})=0`, "sin s'annule en tout multiple de π"] as LigneC,
  };
  if (piege) {
    const k = 2 * an;
    return {
      ...commun,
      numL: puissancePlus(n, an),
      f: (x) => x ** n + an,
      ligneNum: [`${limH(`${a}`, "f(x)")}=${parN(a)}^{${n}}${termeL(an)}=${k}`, "f est continue : on remplace x par a"],
      limNum: valEnt(k),
      limDen: valEnt(0),
      fin: { type: "cotes", k, kL: `${k}`, d: (x) => Math.sin(Math.PI * x), nomD: "g(x)", hospital: false },
    };
  }
  const N = n * a ** (n - 1);
  const L = valPiSur(N * s);
  return {
    ...commun,
    numL: puissanceMoins(n, an),
    f: (x) => x ** n - an,
    ligneNum: zeroF(`${a}`, "f(x)", "on remplace x par a : f(a) = 0"),
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f'(${a})=${n === 2 ? `2\\cdot ${parN(a)}` : `3\\cdot ${parN(a)}^{2}`}=${N}`, "on remplace x par a"],
        [`g'(${a})=\\pi\\cos(${piFois(a)})=${s < 0 ? "-\\pi" : "\\pi"}`, "cos vaut 1 ou −1 en un multiple de π"],
        [`${limH(`${a}`, "\\dfrac{f(x)}{g(x)}")}=\\dfrac{${N}}{${s < 0 ? "-\\pi" : "\\pi"}}=${L.l}`, "règle de L'Hospital"],
      ],
    },
  };
}

function z2(piege: boolean): Modele {
  const p = parmi([-3, -2, -1, 1, 2, 3]);
  const q = parmi([-3, -2, -1, 1, 2, 3]);
  if (piege) {
    const L = frac(1, q);
    return {
      ...base("z2", 0, "0", true, "aucune"),
      numL: `${lin(p, "x")}+\\cos^{2}x`,
      denL: `x^{2}${terme(q, "\\cos x")}`,
      f: (x) => p * x + Math.cos(x) ** 2,
      g: (x) => x * x + q * Math.cos(x),
      fp: (x) => p - 2 * Math.sin(x) * Math.cos(x),
      gp: (x) => 2 * x - q * Math.sin(x),
      fpL: `${p}-2\\sin x\\cos x`,
      gpL: `2x${terme(-q, "\\sin x")}`,
      regle: "(\\cos^{2}x)'=-2\\sin x\\cos x",
      ligneNum: [`${limH("0", "f(x)")}=0+\\cos^{2}0=1`, "f est continue : on remplace x par 0"],
      ligneDen: [`${limH("0", "g(x)")}=0${terme(q, "\\cos 0")}=${q}`, "cos 0 = 1"],
      limNum: valEnt(1),
      limDen: valEnt(q),
      fin: { type: "valeur", limite: L, lignes: [[`${limH("0", "\\dfrac{f(x)}{g(x)}")}=\\dfrac{1}{${parN(q)}}=${L.l}`, "g(0) n'est pas nul : on remplace x par 0"]] },
    };
  }
  const L = frac(p, q);
  return {
    ...base("z2", 0, "0", true, "zero"),
    numL: `${lin(p, "x")}+\\sin^{2}x`,
    denL: `x^{2}${terme(q, "x\\cos x")}`,
    f: (x) => p * x + Math.sin(x) ** 2,
    g: (x) => x * x + q * x * Math.cos(x),
    fp: (x) => p + 2 * Math.sin(x) * Math.cos(x),
    gp: (x) => 2 * x + q * Math.cos(x) - q * x * Math.sin(x),
    fpL: `${p}+2\\sin x\\cos x`,
    gpL: `2x${terme(q, "\\cos x")}${terme(-q, "x\\sin x")}`,
    regle: "(\\sin^{2}x)'=2\\sin x\\cos x\\text{ et }(x\\cos x)'=\\cos x-x\\sin x",
    ligneNum: zeroF("0", "f(x)", "sin 0 = 0"),
    ligneDen: zeroF("0", "g(x)", "on remplace x par 0"),
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f'(0)=${p}+2\\sin 0\\cos 0=${p}`, "sin 0 = 0"],
        [`g'(0)=0${terme(q, "\\cos 0")}-0=${q}`, "cos 0 = 1"],
        [`${limH("0", "\\dfrac{f(x)}{g(x)}")}=\\dfrac{${p}}{${parN(q)}}=${L.l}`, "règle de L'Hospital"],
      ],
    },
  };
}

function z3(piege: boolean): Modele {
  const c = parmi([1, 2, 3]);
  const a = parmi([-2, -1, 0, 1, 2, 3]);
  const b = c * c - a;
  const rad = `\\sqrt{x${termeL(b)}}`;
  const commun = {
    ...base("z3", a, `${a}`, false, piege ? ("aucune" as const) : ("zero" as const)),
    denL: facteurL(a),
    g: (x: number) => x - a,
    fp: (x: number) => 1 / (2 * Math.sqrt(x + b)),
    gp: () => 1,
    fpL: `\\dfrac{1}{2${rad}}`,
    gpL: "1",
    regle: "(\\sqrt{u})'=\\dfrac{u'}{2\\sqrt{u}}",
    ligneDen: zeroF(`${a}`, "g(x)", "on remplace x par a"),
  };
  if (piege) {
    return {
      ...commun,
      numL: `${rad}+${c}`,
      f: (x) => Math.sqrt(x + b) + c,
      ligneNum: [`${limH(`${a}`, "f(x)")}=\\sqrt{${c * c}}+${c}=${2 * c}`, "f est continue : on remplace x par a"],
      limNum: valEnt(2 * c),
      limDen: valEnt(0),
      fin: { type: "cotes", k: 2 * c, kL: `${2 * c}`, d: (x) => x - a, nomD: "g(x)", hospital: false },
    };
  }
  const L = frac(1, 2 * c);
  return {
    ...commun,
    numL: `${rad}-${c}`,
    f: (x) => Math.sqrt(x + b) - c,
    ligneNum: [`${limH(`${a}`, "f(x)")}=\\sqrt{${c * c}}-${c}=0`, "on remplace x par a"],
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f'(${a})=\\dfrac{1}{2\\sqrt{${c * c}}}=\\dfrac{1}{${2 * c}}`, "on remplace x par a"],
        [`g'(${a})=1`, "la dérivée de x − a vaut 1"],
        [`${limH(`${a}`, "\\dfrac{f(x)}{g(x)}")}=\\dfrac{1}{${2 * c}}`, "règle de L'Hospital"],
      ],
    },
  };
}

function z4(piege: boolean): Modele {
  const [p, q] = parmi([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [1, 4], [4, 1]]);
  const commun = {
    ...base("z4", 0, "0", true, piege ? ("aucune" as const) : ("zero" as const)),
    numL: `\\tan${argT(p)}`,
    f: (x: number) => Math.tan(p * x),
    fp: (x: number) => p / Math.cos(p * x) ** 2,
    fpL: `\\dfrac{${p}}{\\cos^{2}${argT(p)}}`,
    ligneNum: zeroF("0", "f(x)", "tan 0 = 0"),
  };
  if (piege) {
    return {
      ...commun,
      denL: `\\cos${argT(q)}`,
      g: (x) => Math.cos(q * x),
      gp: (x) => -q * Math.sin(q * x),
      gpL: `-${coefT(q)}\\sin${argT(q)}`,
      regle: "(\\tan(kx))'=\\dfrac{k}{\\cos^{2}(kx)}",
      ligneDen: [`${limH("0", "g(x)")}=\\cos 0=1`, "g est continue : on remplace x par 0"],
      limNum: valEnt(0),
      limDen: valEnt(1),
      fin: { type: "valeur", limite: valEnt(0), lignes: [[`${limH("0", "\\dfrac{f(x)}{g(x)}")}=\\dfrac{0}{1}=0`, "g(0) = 1 n'est pas nul : on remplace x par 0"]] },
    };
  }
  const L = frac(p, q);
  return {
    ...commun,
    denL: `\\sin${argT(q)}`,
    g: (x) => Math.sin(q * x),
    gp: (x) => q * Math.cos(q * x),
    gpL: `${coefT(q)}\\cos${argT(q)}`,
    regle: "(\\tan(kx))'=\\dfrac{k}{\\cos^{2}(kx)}\\text{ et }(\\sin(kx))'=k\\cos(kx)",
    ligneDen: zeroF("0", "g(x)", "sin 0 = 0"),
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f'(0)=\\dfrac{${p}}{\\cos^{2}0}=${p}`, "cos 0 = 1"],
        [`g'(0)=${coefT(q)}\\cos 0=${q}`, "cos 0 = 1"],
        [`${limH("0", "\\dfrac{f(x)}{g(x)}")}=${L.l}`, "règle de L'Hospital"],
      ],
    },
  };
}

function z5(piege: boolean): Modele {
  const ptL = "\\dfrac{3\\pi}{4}";
  const a = (3 * Math.PI) / 4;
  const en = "\\left(\\tfrac{3\\pi}{4}\\right)";
  const commun = {
    ...base("z5", a, ptL, true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: "\\tan^{2}x-1",
    g: (x: number) => Math.tan(x) ** 2 - 1,
    fp: (x: number) => (piege ? 2 : -2) * Math.sin(x),
    gp: (x: number) => (2 * Math.tan(x)) / Math.cos(x) ** 2,
    fpL: piege ? "2\\sin x" : "-2\\sin x",
    gpL: "\\dfrac{2\\tan x}{\\cos^{2}x}",
    regle: "(\\tan^{2}x)'=2\\tan x\\cdot\\dfrac{1}{\\cos^{2}x}",
    ligneDen: [`${limH(ptL, "g(x)")}=(-1)^{2}-1=0`, "tan(3π ⁄ 4) = −1"] as LigneC,
  };
  if (piege) {
    return {
      ...commun,
      numL: "\\sqrt{2}-2\\cos x",
      f: (x) => Math.SQRT2 - 2 * Math.cos(x),
      ligneNum: [`${limH(ptL, "f(x)")}=\\sqrt{2}-2\\cdot\\left(-\\dfrac{\\sqrt{2}}{2}\\right)=2\\sqrt{2}`, "cos(3π ⁄ 4) = −√2 ⁄ 2"],
      limNum: { v: 2 * Math.SQRT2, l: "2\\sqrt{2}" },
      limDen: valEnt(0),
      fin: { type: "cotes", k: 2 * Math.SQRT2, kL: "2\\sqrt{2}", d: (x) => Math.tan(x) ** 2 - 1, nomD: "g(x)", hospital: false },
    };
  }
  return {
    ...commun,
    numL: "\\sqrt{2}+2\\cos x",
    f: (x) => Math.SQRT2 + 2 * Math.cos(x),
    ligneNum: [`${limH(ptL, "f(x)")}=\\sqrt{2}+2\\cdot\\left(-\\dfrac{\\sqrt{2}}{2}\\right)=0`, "cos(3π ⁄ 4) = −√2 ⁄ 2"],
    fin: {
      type: "valeur",
      limite: { v: Math.SQRT2 / 4, l: "\\dfrac{\\sqrt{2}}{4}" },
      lignes: [
        [`f'${en}=-2\\cdot\\dfrac{\\sqrt{2}}{2}=-\\sqrt{2}`, "sin(3π ⁄ 4) = √2 ⁄ 2"],
        [`g'${en}=\\dfrac{2\\cdot(-1)}{\\frac{1}{2}}=-4`, "tan(3π ⁄ 4) = −1 et cos²(3π ⁄ 4) = 1 ⁄ 2"],
        [`${limH(ptL, "\\dfrac{f(x)}{g(x)}")}=\\dfrac{-\\sqrt{2}}{-4}=\\dfrac{\\sqrt{2}}{4}`, "règle de L'Hospital"],
      ],
    },
  };
}

function z6(piege: boolean): Modele {
  const [m, n] = parmi([[2, 3], [3, 2], [2, 4], [4, 2], [3, 4], [4, 3]]);
  const a = parmi([-2, -1, 1, 2]);
  const am = a ** m;
  const an = a ** n;
  const commun = {
    ...base("z6", a, `${a}`, false, piege ? ("aucune" as const) : ("zero" as const)),
    denL: puissanceMoins(n, an),
    g: (x: number) => x ** n - an,
    fp: (x: number) => m * x ** (m - 1),
    gp: (x: number) => n * x ** (n - 1),
    fpL: monome(m, m - 1),
    gpL: monome(n, n - 1),
    regle: "(x^{n})'=n\\,x^{n-1}",
    ligneDen: zeroF(`${a}`, "g(x)", "on remplace x par a"),
  };
  if (piege) {
    return {
      ...commun,
      numL: puissancePlus(m, am),
      f: (x) => x ** m + am,
      fp: (x) => m * x ** (m - 1),
      ligneNum: [`${limH(`${a}`, "f(x)")}=${parN(a)}^{${m}}${termeL(am)}=${2 * am}`, "f est continue : on remplace x par a"],
      limNum: valEnt(2 * am),
      limDen: valEnt(0),
      fin: { type: "cotes", k: 2 * am, kL: `${2 * am}`, d: (x) => x ** n - an, nomD: "g(x)", hospital: false },
    };
  }
  const fa = m * a ** (m - 1);
  const ga = n * a ** (n - 1);
  const L = frac(fa, ga);
  const puis = (k: number) => (k - 1 === 1 ? parN(a) : `${parN(a)}^{${k - 1}}`);
  return {
    ...commun,
    numL: puissanceMoins(m, am),
    f: (x) => x ** m - am,
    ligneNum: zeroF(`${a}`, "f(x)", "on remplace x par a"),
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f'(${a})=${m}\\cdot ${puis(m)}=${fa}`, "on remplace x par a"],
        [`g'(${a})=${n}\\cdot ${puis(n)}=${ga}`, "on remplace x par a"],
        [`${limH(`${a}`, "\\dfrac{f(x)}{g(x)}")}=\\dfrac{${fa}}{${parN(ga)}}=${L.l}`, "règle de L'Hospital"],
      ],
    },
  };
}

// ---- ∞ ⁄ ∞ ---------------------------------------------------------------------------------------

const PI2 = "\\dfrac{\\pi}{2}";
const PI4 = "\\dfrac{\\pi}{4}";

function i1(piege: boolean): Modele {
  const p = parmi([-3, -2, -1, 1, 2, 3]);
  const q = parmi([-3, -2, -1, 1, 2, 3].filter((x) => x !== p));
  if (piege) {
    const k = parmi([-4, -2, -1, 1, 3, 5]);
    let m = parmi([-3, -2, -1, 1, 2, 3]);
    let q2 = parmi([1, 2, 3, 4, -2, -3]);
    if (q2 + m === 0) q2 += 2;
    if (q2 + m === 0) m += 1;
    const s = sgn(p) * sgn(q2 + m);
    return {
      ...base("i1", Math.PI / 2, PI2, true, "aucune"),
      numL: `${lin(p, "\\tan^{2}x")}${termeL(k)}`,
      denL: `${q2}${terme(m, "\\sin x")}`,
      f: (x) => p * Math.tan(x) ** 2 + k,
      g: (x) => q2 + m * Math.sin(x),
      fp: (x) => (2 * p * Math.tan(x)) / Math.cos(x) ** 2,
      gp: (x) => m * Math.cos(x),
      fpL: `\\dfrac{${2 * p}\\tan x}{\\cos^{2}x}`,
      gpL: `${coefT(m)}\\cos x`,
      regle: "(\\tan x)'=\\dfrac{1}{\\cos^{2}x}",
      ligneNum: [`${limH(PI2, "f(x)")}=${infini(sgn(p)).l}`, "tan² x tend vers +∞ des deux côtés de π ⁄ 2"],
      ligneDen: [`${limH(PI2, "g(x)")}=${q2}${terme(m, "\\sin\\tfrac{\\pi}{2}")}=${q2 + m}`, "sin(π ⁄ 2) = 1"],
      limNum: infini(sgn(p)),
      limDen: valEnt(q2 + m),
      fin: { type: "valeur", limite: infini(s), lignes: [[`${limH(PI2, "\\dfrac{f(x)}{g(x)}")}=${infini(s).l}`, "un infini divisé par un nombre non nul : c'est un infini, avec la règle des signes"]] },
      points: pointsPres(Math.PI / 2),
    };
  }
  let k = parmi([-5, -3, -1, 1, 2, 4]);
  const m = parmi([-4, -2, -1, 1, 3, 5]);
  if (p * m === q * k) k += 1;
  const L = frac(p, q);
  return {
    ...base("i1", Math.PI / 2, PI2, true, "infini"),
    numL: `${lin(p, "\\tan x")}${termeL(k)}`,
    denL: `${lin(q, "\\tan x")}${termeL(m)}`,
    f: (x) => p * Math.tan(x) + k,
    g: (x) => q * Math.tan(x) + m,
    fp: (x) => p / Math.cos(x) ** 2,
    gp: (x) => q / Math.cos(x) ** 2,
    fpL: fracSeule(p, "\\cos^{2}x"),
    gpL: fracSeule(q, "\\cos^{2}x"),
    regle: "(\\tan x)'=\\dfrac{1}{\\cos^{2}x}",
    ligneNum: [`${limH(PI2, "|f(x)|")}=+\\infty`, "tan x tend vers +∞ à gauche de π ⁄ 2 et vers −∞ à droite"],
    ligneDen: [`${limH(PI2, "|g(x)|")}=+\\infty`, "même raison"],
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`\\dfrac{f'(x)}{g'(x)}=\\dfrac{${p}}{\\cos^{2}x}\\cdot\\dfrac{\\cos^{2}x}{${q}}=${L.l}`, "on simplifie par cos² x"],
        [`${limH(PI2, "\\dfrac{f(x)}{g(x)}")}=${L.l}`, "règle de L'Hospital (des deux côtés)"],
      ],
    },
    points: pointsPres(Math.PI / 2),
  };
}

function i2(piege: boolean): Modele {
  const k = parmi([-3, -2, -1, 1, 2, 3]);
  const m = parmi([1, 2, 3]);
  const commun = {
    ...base("i2", Math.PI / 2, PI2, true, piege ? ("aucune" as const) : ("infini" as const)),
    numL: `\\tan^{4}x${termeL(k)}`,
    f: (x: number) => Math.tan(x) ** 4 + k,
    fp: (x: number) => (4 * Math.tan(x) ** 3) / Math.cos(x) ** 2,
    fpL: "\\dfrac{4\\tan^{3}x}{\\cos^{2}x}",
    ligneNum: [`${limH(PI2, "f(x)")}=+\\infty`, "tan⁴ x tend vers +∞ des deux côtés de π ⁄ 2"] as LigneC,
    points: pointsPres(Math.PI / 2),
  };
  if (piege) {
    return {
      ...commun,
      denL: `\\sin^{2}x+${m}`,
      g: (x) => Math.sin(x) ** 2 + m,
      gp: (x) => 2 * Math.sin(x) * Math.cos(x),
      gpL: "2\\sin x\\cos x",
      regle: "(\\tan^{4}x)'=4\\tan^{3}x\\cdot\\dfrac{1}{\\cos^{2}x}",
      ligneDen: [`${limH(PI2, "g(x)")}=1+${m}=${m + 1}`, "sin(π ⁄ 2) = 1"],
      limNum: PLUS_INF,
      limDen: valEnt(m + 1),
      fin: { type: "valeur", limite: PLUS_INF, lignes: [[`${limH(PI2, "\\dfrac{f(x)}{g(x)}")}=+\\infty`, "+∞ divisé par un nombre positif"]] },
    };
  }
  return {
    ...commun,
    denL: `\\tan^{2}x+${m}`,
    g: (x) => Math.tan(x) ** 2 + m,
    gp: (x) => (2 * Math.tan(x)) / Math.cos(x) ** 2,
    gpL: "\\dfrac{2\\tan x}{\\cos^{2}x}",
    regle: "(\\tan^{n}x)'=n\\tan^{n-1}x\\cdot\\dfrac{1}{\\cos^{2}x}",
    ligneDen: [`${limH(PI2, "g(x)")}=+\\infty`, "même raison"],
    fin: {
      type: "valeur",
      limite: PLUS_INF,
      lignes: [
        ["\\dfrac{f'(x)}{g'(x)}=\\dfrac{4\\tan^{3}x}{2\\tan x}=2\\tan^{2}x", "on simplifie par cos² x, puis par tan x"],
        [`${limH(PI2, "2\\tan^{2}x")}=+\\infty`, "tan² x tend vers +∞"],
        [`${limH(PI2, "\\dfrac{f(x)}{g(x)}")}=+\\infty`, "règle de L'Hospital"],
      ],
    },
  };
}

function i3(piege: boolean): Modele {
  const p = parmi([1, 2, 3]);
  const q = parmi([1, 2, 3]);
  if (piege) {
    const k = parmi([-3, -2, -1, 1, 2, 3]);
    const m = parmi([-4, -3, -1, 1, 2, 5]);
    const dv = (q * Math.PI) / 4 + m;
    const dL = `\\dfrac{${coefT(q)}\\pi}{4}${termeL(m)}`;
    const s = sgn(k) * sgn(dv);
    return {
      ...base("i3", Math.PI / 4, PI4, true, "aucune"),
      numL: `${lin(p, "x")}${terme(k, "\\tan^{2}(2x)")}`,
      denL: `${lin(q, "x")}${termeL(m)}`,
      f: (x) => p * x + k * Math.tan(2 * x) ** 2,
      g: (x) => q * x + m,
      fp: (x) => p + (4 * k * Math.tan(2 * x)) / Math.cos(2 * x) ** 2,
      gp: () => q,
      fpL: `${p}${fracTerme(4 * k, "\\cos^{2}(2x)")}\\tan(2x)`,
      gpL: `${q}`,
      regle: "(\\tan(2x))'=\\dfrac{2}{\\cos^{2}(2x)}",
      ligneNum: [`${limH(PI4, "f(x)")}=${infini(sgn(k)).l}`, "tan²(2x) tend vers +∞ des deux côtés de π ⁄ 4"],
      ligneDen: [`${limH(PI4, "g(x)")}=${dL}`, "g est continue : on remplace x par π ⁄ 4"],
      limNum: infini(sgn(k)),
      limDen: { v: dv, l: dL },
      fin: { type: "valeur", limite: infini(s), lignes: [[`${limH(PI4, "\\dfrac{f(x)}{g(x)}")}=${infini(s).l}`, `un infini divisé par un nombre ${dv > 0 ? "positif" : "négatif"}`]] },
      points: pointsPres(Math.PI / 4).map((x, i) => x + (i % 2 ? -0.02 : 0.02)),
    };
  }
  const [k, m] = parmi([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [-1, 2], [1, -2], [-1, 3], [2, -3], [1, -1], [-2, 1]]);
  const L = frac(k, m);
  return {
    ...base("i3", Math.PI / 4, PI4, true, "infini"),
    numL: `${lin(p, "x")}${terme(k, "\\tan(2x)")}`,
    denL: `${lin(q, "x")}${terme(m, "\\tan(2x)")}`,
    f: (x) => p * x + k * Math.tan(2 * x),
    g: (x) => q * x + m * Math.tan(2 * x),
    fp: (x) => p + (2 * k) / Math.cos(2 * x) ** 2,
    gp: (x) => q + (2 * m) / Math.cos(2 * x) ** 2,
    fpL: `${p}${fracTerme(2 * k, "\\cos^{2}(2x)")}`,
    gpL: `${q}${fracTerme(2 * m, "\\cos^{2}(2x)")}`,
    regle: "(\\tan(2x))'=\\dfrac{2}{\\cos^{2}(2x)}",
    ligneNum: [`${limH(PI4, "|f(x)|")}=+\\infty`, "tan(2x) tend vers +∞ à gauche de π ⁄ 4 et vers −∞ à droite"],
    ligneDen: [`${limH(PI4, "|g(x)|")}=+\\infty`, "même raison"],
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`\\dfrac{f'(x)}{g'(x)}=\\dfrac{${lin(p, "\\cos^{2}(2x)")}${termeL(2 * k)}}{${lin(q, "\\cos^{2}(2x)")}${termeL(2 * m)}}`, "on multiplie le numérateur et le dénominateur par cos²(2x)"],
        [`\\cos^{2}\\left(2\\cdot\\tfrac{\\pi}{4}\\right)=0`, "cos(π ⁄ 2) = 0"],
        [`${limH(PI4, "\\dfrac{f(x)}{g(x)}")}=\\dfrac{${2 * k}}{${parN(2 * m)}}=${L.l}`, "règle de L'Hospital"],
      ],
    },
    points: pointsPres(Math.PI / 4).map((x, i) => x + (i % 2 ? -0.02 : 0.02)),
  };
}

function i4(piege: boolean): Modele {
  const k = parmi([1, 2, 3]);
  const p = parmi([-4, -3, -2, -1, 1, 2, 3, 4]);
  const c = parmi([-5, -3, -1, 1, 2, 4]);
  const q = parmi([-5, -2, -1, 1, 3, 5]);
  const A = `${coefT(k)}\\sqrt{x}${termeL(c)}`;
  const Ap = k === 2 ? "\\dfrac{1}{\\sqrt{x}}" : `\\dfrac{${k}}{2\\sqrt{x}}`;
  const fA = (x: number) => k * Math.sqrt(x) + c;
  const fAp = (x: number) => k / (2 * Math.sqrt(x));
  const B = `${lin(p, "x")}${termeL(q)}`;
  const ligneA: LigneC = [`${limH("+\\infty", "f(x)")}=+\\infty`, "√x tend vers +∞"];
  if (piege) {
    const s = sgn(p);
    return {
      ...base("i4", Number.NaN, "+\\infty", false, "aucune"),
      pt: "+inf",
      numL: A,
      denL: `${p}${fracTerme(q, "x")}`,
      f: fA,
      g: (x) => p + q / x,
      fp: fAp,
      gp: (x) => -q / (x * x),
      fpL: Ap,
      gpL: fracSeule(-q, "x^{2}"),
      regle: "(\\sqrt{x})'=\\dfrac{1}{2\\sqrt{x}}",
      ligneNum: ligneA,
      ligneDen: [`${limH("+\\infty", "g(x)")}=${p}`, "le quotient par x tend vers 0"],
      limNum: PLUS_INF,
      limDen: valEnt(p),
      fin: { type: "valeur", limite: infini(s), lignes: [[`${limH("+\\infty", "\\dfrac{f(x)}{g(x)}")}=${infini(s).l}`, "+∞ divisé par un nombre non nul"]] },
      points: PTS_INF,
    };
  }
  const inverse = Math.random() < 0.5;
  const ligneB: LigneC = [`${limH("+\\infty", inverse ? "f(x)" : "g(x)")}=${infini(sgn(p)).l}`, "le terme en x domine"];
  if (!inverse) {
    return {
      ...base("i4", Number.NaN, "+\\infty", false, "infini"),
      pt: "+inf",
      numL: A,
      denL: B,
      f: fA,
      g: (x) => p * x + q,
      fp: fAp,
      gp: () => p,
      fpL: Ap,
      gpL: `${p}`,
      regle: "(\\sqrt{x})'=\\dfrac{1}{2\\sqrt{x}}",
      ligneNum: ligneA,
      ligneDen: ligneB,
      fin: {
        type: "valeur",
        limite: valEnt(0),
        lignes: [
          [`\\dfrac{f'(x)}{g'(x)}=\\dfrac{${k}}{${2 * p}\\sqrt{x}}`, "on divise par g′(x)"],
          [`${limH("+\\infty", "\\dfrac{f(x)}{g(x)}")}=0`, "un nombre divisé par une quantité qui tend vers l'infini"],
        ],
      },
      points: PTS_INF,
    };
  }
  const s = sgn(p);
  return {
    ...base("i4", Number.NaN, "+\\infty", false, "infini"),
    pt: "+inf",
    numL: B,
    denL: A,
    f: (x) => p * x + q,
    g: fA,
    fp: () => p,
    gp: fAp,
    fpL: `${p}`,
    gpL: Ap,
    regle: "(\\sqrt{x})'=\\dfrac{1}{2\\sqrt{x}}",
    ligneNum: ligneB,
    ligneDen: [`${limH("+\\infty", "g(x)")}=+\\infty`, "√x tend vers +∞"],
    fin: {
      type: "valeur",
      limite: infini(s),
      lignes: [
        [`\\dfrac{f'(x)}{g'(x)}=${p}\\cdot\\dfrac{2\\sqrt{x}}{${k}}=\\dfrac{${2 * p}\\sqrt{x}}{${k}}`, "diviser par une fraction, c'est multiplier par son inverse"],
        [`${limH("+\\infty", "\\dfrac{f(x)}{g(x)}")}=${infini(s).l}`, "√x tend vers +∞ ; règle des signes"],
      ],
    },
    points: PTS_INF,
  };
}

// ---- à gauche ⁄ à droite -------------------------------------------------------------------------

function l1(piege: boolean): Modele {
  const p = parmi([-3, -2, -1, 1, 2, 3]);
  const commun = {
    ...base("l1", 0, "0", true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: "x^{4}+\\sin^{2}x",
    g: (x: number) => x ** 4 + Math.sin(x) ** 2,
    gp: (x: number) => 4 * x ** 3 + 2 * Math.sin(x) * Math.cos(x),
    gpL: "4x^{3}+2\\sin x\\cos x",
    regle: "(\\sin^{2}x)'=2\\sin x\\cos x",
    ligneDen: zeroF("0", "g(x)", "sin 0 = 0"),
  };
  if (piege) {
    return {
      ...commun,
      numL: `x^{3}${termeL(p)}`,
      f: (x) => x ** 3 + p,
      fp: (x) => 3 * x * x,
      fpL: "3x^{2}",
      ligneNum: [`${limH("0", "f(x)")}=${p}`, "on remplace x par 0"],
      limNum: valEnt(p),
      limDen: valEnt(0),
      fin: { type: "cotes", k: p, kL: `${p}`, d: (x) => x ** 4 + Math.sin(x) ** 2, nomD: "g(x)", hospital: false },
    };
  }
  return {
    ...commun,
    numL: `x^{3}${terme(p, "x")}`,
    f: (x) => x ** 3 + p * x,
    fp: (x) => 3 * x * x + p,
    fpL: `3x^{2}${termeL(p)}`,
    ligneNum: zeroF("0", "f(x)", "on remplace x par 0"),
    fin: { type: "cotes", k: p, kL: `${p}`, d: (x) => 4 * x ** 3 + 2 * Math.sin(x) * Math.cos(x), nomD: "g'(x)", hospital: true },
  };
}

function l2(piege: boolean): Modele {
  const p = parmi([-4, -3, -2, -1, 1, 2, 3, 4]);
  const q = parmi([1, 2, 3]);
  const commun = {
    ...base("l2", 0, "0", true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: `\\sin^{2}${argT(q)}`,
    g: (x: number) => Math.sin(q * x) ** 2,
    gp: (x: number) => 2 * q * Math.sin(q * x) * Math.cos(q * x),
    gpL: `${2 * q}\\sin${argT(q)}\\cos${argT(q)}`,
    regle: "(\\sin^{2}u)'=2\\sin u\\cos u\\cdot u'",
    ligneDen: zeroF("0", "g(x)", "sin 0 = 0"),
  };
  if (piege) {
    return {
      ...commun,
      numL: `${lin(p, "x")}+1`,
      f: (x) => p * x + 1,
      fp: () => p,
      fpL: `${p}`,
      ligneNum: [`${limH("0", "f(x)")}=1`, "on remplace x par 0"],
      limNum: valEnt(1),
      limDen: valEnt(0),
      fin: { type: "cotes", k: 1, kL: "1", d: (x) => Math.sin(q * x) ** 2, nomD: "g(x)", hospital: false },
    };
  }
  return {
    ...commun,
    numL: lin(p, "x"),
    f: (x) => p * x,
    fp: () => p,
    fpL: `${p}`,
    ligneNum: zeroF("0", "f(x)", "on remplace x par 0"),
    fin: { type: "cotes", k: p, kL: `${p}`, d: (x) => 2 * q * Math.sin(q * x) * Math.cos(q * x), nomD: "g'(x)", hospital: true },
  };
}

function l3(piege: boolean): Modele {
  const p = parmi([1, 2, 3]);
  const s = parmi([-1, 1]);
  const q = parmi([1, 2]);
  const commun = {
    ...base("l3", 0, "0", true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: `${lin(q, "x")}-\\sin${argT(q)}`,
    g: (x: number) => q * x - Math.sin(q * x),
    gp: (x: number) => q - q * Math.cos(q * x),
    gpL: `${q}-${coefT(q)}\\cos${argT(q)}`,
    regle: "(\\sin(kx))'=k\\cos(kx)",
    ligneDen: zeroF("0", "g(x)", "sin 0 = 0"),
  };
  if (piege) {
    return {
      ...commun,
      numL: `${s < 0 ? "-" : ""}\\cos${argT(p)}`,
      f: (x) => s * Math.cos(p * x),
      fp: (x) => -s * p * Math.sin(p * x),
      fpL: `${s > 0 ? "-" : ""}${coefT(p)}\\sin${argT(p)}`,
      ligneNum: [`${limH("0", "f(x)")}=${s < 0 ? "-" : ""}\\cos 0=${s}`, "cos 0 = 1"],
      limNum: valEnt(s),
      limDen: valEnt(0),
      fin: { type: "cotes", k: s, kL: `${s}`, d: (x) => q * x - Math.sin(q * x), nomD: "g(x)", hospital: false },
    };
  }
  return {
    ...commun,
    numL: `${s < 0 ? "-" : ""}\\sin${argT(p)}`,
    f: (x) => s * Math.sin(p * x),
    fp: (x) => s * p * Math.cos(p * x),
    fpL: `${coefT(s * p)}\\cos${argT(p)}`,
    ligneNum: zeroF("0", "f(x)", "sin 0 = 0"),
    fin: { type: "cotes", k: s * p, kL: `${s * p}`, d: (x) => q - q * Math.cos(q * x), nomD: "g'(x)", hospital: true },
  };
}

/** (xⁿ − aⁿ) ⁄ (x − a)^e : e = 3 → même infini des deux côtés, e = 2 → côtés contraires. */
function lPuissance(id: "l4" | "l5", e: 2 | 3, piege: boolean): Modele {
  const n = parmi([2, 3]);
  const a = parmi([-3, -2, -1, 1, 2, 3]);
  const an = a ** n;
  const fac = facteurL(a);
  const commun = {
    ...base(id, a, `${a}`, false, piege ? ("aucune" as const) : ("zero" as const)),
    denL: `(${fac})^{${e}}`,
    g: (x: number) => (x - a) ** e,
    gp: (x: number) => e * (x - a) ** (e - 1),
    gpL: e === 3 ? `3(${fac})^{2}` : `2(${fac})`,
    regle: "\\left((x-a)^{n}\\right)'=n(x-a)^{n-1}",
    ligneDen: zeroF(`${a}`, "g(x)", "on remplace x par a"),
  };
  if (piege) {
    return {
      ...commun,
      numL: puissancePlus(n, an),
      f: (x) => x ** n + an,
      fp: (x) => n * x ** (n - 1),
      fpL: monome(n, n - 1),
      ligneNum: [`${limH(`${a}`, "f(x)")}=${2 * an}`, "on remplace x par a"],
      limNum: valEnt(2 * an),
      limDen: valEnt(0),
      fin: { type: "cotes", k: 2 * an, kL: `${2 * an}`, d: (x) => (x - a) ** e, nomD: "g(x)", hospital: false },
    };
  }
  const k = n * a ** (n - 1);
  return {
    ...commun,
    numL: puissanceMoins(n, an),
    f: (x) => x ** n - an,
    fp: (x) => n * x ** (n - 1),
    fpL: monome(n, n - 1),
    ligneNum: zeroF(`${a}`, "f(x)", "on remplace x par a"),
    fin: { type: "cotes", k, kL: `${k}`, d: (x) => e * (x - a) ** (e - 1), nomD: "g'(x)", hospital: true },
  };
}

// ---- deux fois -----------------------------------------------------------------------------------

function d1(piege: boolean): Modele {
  const p = parmi([1, 2, 3, 4]);
  const q = parmi([-3, -2, -1, 1, 2, 3]);
  const commun = {
    ...base("d1", 0, "0", true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: lin(q, "x^{2}"),
    g: (x: number) => q * x * x,
    gp: (x: number) => 2 * q * x,
    gpL: `${2 * q}x`,
    ligneDen: zeroF("0", "g(x)", "on remplace x par 0"),
  };
  if (piege) {
    return {
      ...commun,
      numL: `1+\\cos${argT(p)}`,
      f: (x) => 1 + Math.cos(p * x),
      fp: (x) => -p * Math.sin(p * x),
      fpL: `-${coefT(p)}\\sin${argT(p)}`,
      regle: "(\\cos(kx))'=-k\\sin(kx)",
      ligneNum: [`${limH("0", "f(x)")}=1+\\cos 0=2`, "cos 0 = 1"],
      limNum: valEnt(2),
      limDen: valEnt(0),
      fin: { type: "cotes", k: 2, kL: "2", d: (x) => q * x * x, nomD: "g(x)", hospital: false },
    };
  }
  const L = frac(p * p, 2 * q);
  return {
    ...commun,
    numL: `1-\\cos${argT(p)}`,
    f: (x) => 1 - Math.cos(p * x),
    fp: (x) => p * Math.sin(p * x),
    fpL: `${coefT(p)}\\sin${argT(p)}`,
    fpp: (x) => p * p * Math.cos(p * x),
    gpp: () => 2 * q,
    fppL: `${coefT(p * p)}\\cos${argT(p)}`,
    gppL: `${2 * q}`,
    regle: "(\\cos(kx))'=-k\\sin(kx)",
    regle2: "(\\sin(kx))'=k\\cos(kx)",
    ligneNum: [`${limH("0", "f(x)")}=1-\\cos 0=0`, "cos 0 = 1"],
    lignesF2: [
      [`${limH("0", "f'(x)")}=${coefT(p)}\\sin 0=0`, "sin 0 = 0"],
      [`${limH("0", "g'(x)")}=0`, "on remplace x par 0 : encore une forme 0 ⁄ 0"],
    ],
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f''(0)=${coefT(p * p)}\\cos 0=${p * p}`, "cos 0 = 1"],
        [`g''(0)=${2 * q}`, "g″ est constante"],
        [`${limH("0", "\\dfrac{f(x)}{g(x)}")}=${limH("0", "\\dfrac{f''(x)}{g''(x)}")}=\\dfrac{${p * p}}{${parN(2 * q)}}=${L.l}`, "règle de L'Hospital appliquée deux fois"],
      ],
    },
  };
}

function d2(piege: boolean): Modele {
  const p = parmi([1, 2, 3, 4]);
  const q = parmi([1, 2, 3]);
  const commun = {
    ...base("d2", 0, "0", true, piege ? ("aucune" as const) : ("zero" as const)),
    denL: `\\sin^{2}${argT(q)}`,
    g: (x: number) => Math.sin(q * x) ** 2,
    gp: (x: number) => 2 * q * Math.sin(q * x) * Math.cos(q * x),
    gpL: `${2 * q}\\sin${argT(q)}\\cos${argT(q)}`,
    ligneDen: zeroF("0", "g(x)", "sin 0 = 0"),
  };
  if (piege) {
    return {
      ...commun,
      numL: `\\cos${argT(p)}+1`,
      f: (x) => Math.cos(p * x) + 1,
      fp: (x) => -p * Math.sin(p * x),
      fpL: `-${coefT(p)}\\sin${argT(p)}`,
      regle: "(\\sin^{2}u)'=2\\sin u\\cos u\\cdot u'",
      ligneNum: [`${limH("0", "f(x)")}=\\cos 0+1=2`, "cos 0 = 1"],
      limNum: valEnt(2),
      limDen: valEnt(0),
      fin: { type: "cotes", k: 2, kL: "2", d: (x) => Math.sin(q * x) ** 2, nomD: "g(x)", hospital: false },
    };
  }
  const L = frac(-p * p, 2 * q * q);
  return {
    ...commun,
    numL: `\\cos${argT(p)}-1`,
    f: (x) => Math.cos(p * x) - 1,
    fp: (x) => -p * Math.sin(p * x),
    fpL: `-${coefT(p)}\\sin${argT(p)}`,
    fpp: (x) => -p * p * Math.cos(p * x),
    gpp: (x) => 2 * q * q * Math.cos(2 * q * x),
    fppL: `-${coefT(p * p)}\\cos${argT(p)}`,
    gppL: `${2 * q * q}\\cos(${2 * q}x)`,
    regle: "(\\sin^{2}u)'=2\\sin u\\cos u\\cdot u'",
    regle2: `${2 * q}\\sin${argT(q)}\\cos${argT(q)}=${coefT(q)}\\sin(${2 * q}x)`,
    ligneNum: [`${limH("0", "f(x)")}=\\cos 0-1=0`, "cos 0 = 1"],
    lignesF2: [
      [`${limH("0", "f'(x)")}=0`, "sin 0 = 0"],
      [`${limH("0", "g'(x)")}=0`, "sin 0 = 0 : encore une forme 0 ⁄ 0"],
    ],
    fin: {
      type: "valeur",
      limite: L,
      lignes: [
        [`f''(0)=-${coefT(p * p)}\\cos 0=${-p * p}`, "cos 0 = 1"],
        [`g''(0)=${2 * q * q}\\cos 0=${2 * q * q}`, "cos 0 = 1"],
        [`${limH("0", "\\dfrac{f(x)}{g(x)}")}=${limH("0", "\\dfrac{f''(x)}{g''(x)}")}=\\dfrac{${-p * p}}{${2 * q * q}}=${L.l}`, "règle de L'Hospital appliquée deux fois"],
      ],
    },
  };
}

function d3(piege: boolean): Modele {
  const a = parmi([-3, -2, -1, 1, 2, 3, 4]);
  const c = parmi([-3, -2, -1, 1, 2, 3, 5].filter((k) => k !== a));
  const b = parmi([-6, -5, -3, -1, 1, 2, 4, 7]);
  const d = parmi([-5, -4, -2, -1, 1, 3, 4]);
  const dir = parmi([1, -1]);
  const ptL = dir > 0 ? "+\\infty" : "-\\infty";
  const pt: PointHospital = dir > 0 ? "+inf" : "-inf";
  const points = PTS_INF.map((x) => dir * x);
  const numL = polyL([a, 0, b]);
  if (piege) {
    const s = sgn(a) * sgn(c);
    return {
      ...base("d3", Number.NaN, ptL, false, "aucune"),
      pt,
      numL,
      denL: `${c}${fracTerme(d, "x^{2}")}`,
      f: (x) => a * x * x + b,
      g: (x) => c + d / (x * x),
      fp: (x) => 2 * a * x,
      gp: (x) => (-2 * d) / x ** 3,
      fpL: `${2 * a}x`,
      gpL: fracSeule(-2 * d, "x^{3}"),
      regle: "(x^{n})'=n\\,x^{n-1}",
      ligneNum: [`${limH(ptL, "f(x)")}=${infini(sgn(a)).l}`, "le terme en x² domine"],
      ligneDen: [`${limH(ptL, "g(x)")}=${c}`, "le quotient par x² tend vers 0"],
      limNum: infini(sgn(a)),
      limDen: valEnt(c),
      fin: { type: "valeur", limite: infini(s), lignes: [[`${limH(ptL, "\\dfrac{f(x)}{g(x)}")}=${infini(s).l}`, "un infini divisé par un nombre non nul ; règle des signes"]] },
      points,
    };
  }
  const L = frac(a, c);
  return {
    ...base("d3", Number.NaN, ptL, false, "infini"),
    pt,
    numL,
    denL: polyL([c, d, 0]),
    f: (x) => a * x * x + b,
    g: (x) => c * x * x + d * x,
    fp: (x) => 2 * a * x,
    gp: (x) => 2 * c * x + d,
    fpL: `${2 * a}x`,
    gpL: polyL([2 * c, d]),
    fpp: () => 2 * a,
    gpp: () => 2 * c,
    fppL: `${2 * a}`,
    gppL: `${2 * c}`,
    regle: "(x^{n})'=n\\,x^{n-1}",
    regle2: "(kx)'=k",
    ligneNum: [`${limH(ptL, "f(x)")}=${infini(sgn(a)).l}`, "le terme en x² domine"],
    ligneDen: [`${limH(ptL, "g(x)")}=${infini(sgn(c)).l}`, "le terme en x² domine"],
    lignesF2: [
      [`${limH(ptL, "f'(x)")}=${infini(sgn(2 * a * dir)).l}`, "f′ est du premier degré"],
      [`${limH(ptL, "g'(x)")}=${infini(sgn(2 * c * dir)).l}`, "encore une forme ∞ ⁄ ∞"],
    ],
    fin: {
      type: "valeur",
      limite: L,
      lignes: [[`${limH(ptL, "\\dfrac{f(x)}{g(x)}")}=${limH(ptL, "\\dfrac{f''(x)}{g''(x)}")}=\\dfrac{${2 * a}}{${parN(2 * c)}}=${L.l}`, "règle de L'Hospital appliquée deux fois"]],
    },
    points,
  };
}

function d4(piege: boolean): Modele {
  for (;;) {
    const a = parmi([-2, -1, 1, 2]);
    const b = parmi([-3, -2, -1, 0, 1, 2, 3]);
    const c = parmi([-3, -2, -1, 0, 1, 2, 3]);
    if (a + b === 0 || a + c === 0 || b === c) continue;
    const cf = [1, b - 2 * a, a * a - 2 * a * b, a * a * b + (piege ? 1 : 0)];
    const cg = [1, c - 2 * a, a * a - 2 * a * c, a * a * c];
    if (cf[3] === 0 && cg[3] === 0) continue;
    const ev = (k: number[]) => (x: number) => k.reduce((s, t) => s * x + t, 0);
    const fpC = [3, 2 * cf[1], cf[2]];
    const gpC = [3, 2 * cg[1], cg[2]];
    const commun = {
      ...base("d4", a, `${a}`, false, piege ? ("aucune" as const) : ("zero" as const)),
      numL: polyL(cf),
      denL: polyL(cg),
      f: ev(cf),
      g: ev(cg),
      fp: ev(fpC),
      gp: ev(gpC),
      fpL: polyL(fpC),
      gpL: polyL(gpC),
      regle: "(x^{n})'=n\\,x^{n-1}",
      ligneDen: zeroF(`${a}`, "g(x)", "on remplace x par a"),
    };
    if (piege) {
      return {
        ...commun,
        ligneNum: [`${limH(`${a}`, "f(x)")}=1`, "on remplace x par a"],
        limNum: valEnt(1),
        limDen: valEnt(0),
        fin: { type: "cotes", k: 1, kL: "1", d: ev(cg), nomD: "g(x)", hospital: false },
      };
    }
    const L = frac(a + b, a + c);
    return {
      ...commun,
      fpp: ev([6, 2 * cf[1]]),
      gpp: ev([6, 2 * cg[1]]),
      fppL: polyL([6, 2 * cf[1]]),
      gppL: polyL([6, 2 * cg[1]]),
      regle2: "(x^{n})'=n\\,x^{n-1}",
      ligneNum: zeroF(`${a}`, "f(x)", "on remplace x par a"),
      lignesF2: [
        [`${limH(`${a}`, "f'(x)")}=f'(${a})=0`, "on remplace x par a"],
        [`${limH(`${a}`, "g'(x)")}=g'(${a})=0`, "encore une forme 0 ⁄ 0"],
      ],
      fin: {
        type: "valeur",
        limite: L,
        lignes: [
          [`f''(${a})=${2 * (a + b)}`, "on remplace x par a"],
          [`g''(${a})=${2 * (a + c)}`, "on remplace x par a"],
          [`${limH(`${a}`, "\\dfrac{f(x)}{g(x)}")}=${limH(`${a}`, "\\dfrac{f''(x)}{g''(x)}")}=\\dfrac{${2 * (a + b)}}{${parN(2 * (a + c))}}=${L.l}`, "règle de L'Hospital appliquée deux fois"],
        ],
      },
    };
  }
}

/* ------------------------------------------------------------------------------------------------
 * Assemblage
 * ---------------------------------------------------------------------------------------------- */

/** Limites à gauche et à droite d'un quotient k ⁄ d(x), d(x) → 0 : signe de d lu juste à côté de a. */
function cotesDe(m: Modele & { fin: { type: "cotes" } }): Pick<ExerciceHospital, "gauche" | "droite" | "limite" | "lignesLimite"> {
  const a = m.pt as number;
  const { k, kL, d, nomD, hospital } = m.fin;
  const sg = sgn(d(a - 1e-6));
  const sd = sgn(d(a + 1e-6));
  const gauche = infini(sgn(k) * sg);
  const droite = infini(sgn(k) * sd);
  const limite = gauche.v === droite.v ? gauche : PAS_DE_LIMITE;
  const nomN = hospital ? "f'(x)" : "f(x)";
  const q = hospital ? "\\dfrac{f'(x)}{g'(x)}" : "\\dfrac{f(x)}{g(x)}";
  const lg = limH(m.ptL, "\\dfrac{f(x)}{g(x)}", "-");
  const ld = limH(m.ptL, "\\dfrac{f(x)}{g(x)}", "+");
  const lignes: LigneC[] = [
    [`${limH(m.ptL, nomN)}=${kL}`, hospital ? "on remplace x par a dans f′" : "le numérateur ne tend pas vers 0"],
    [`${limH(m.ptL, nomD, "-")}=0^{${sg < 0 ? "-" : "+"}}`, `juste à gauche, ${nomD.replace("'", "′")} est ${sg < 0 ? "négatif" : "positif"}`],
    [`${limH(m.ptL, nomD, "+")}=0^{${sd < 0 ? "-" : "+"}}`, `juste à droite, ${nomD.replace("'", "′")} est ${sd < 0 ? "négatif" : "positif"}`],
    [`${lg}=${hospital ? `${limH(m.ptL, q, "-")}=` : ""}${gauche.l}`, hospital ? "règle de L'Hospital, à gauche" : "nombre non nul divisé par 0 : un infini"],
    [`${ld}=${hospital ? `${limH(m.ptL, q, "+")}=` : ""}${droite.l}`, hospital ? "règle de L'Hospital, à droite" : "même raison, à droite"],
  ];
  return { gauche, droite, limite, lignesLimite: lignes };
}

function assembler(variante: VarianteHospital, piege: boolean, m: Modele): ExerciceHospital {
  const { fin, points, ...reste } = m;
  const pts = points ?? pointsPres(m.pt as number);
  if (fin.type === "valeur") return { ...reste, variante, piege, final: "unique", limite: fin.limite, lignesLimite: fin.lignes, points: pts };
  return { ...reste, variante, piege, final: "cotes", ...cotesDe(m as Modele & { fin: { type: "cotes" } }), points: pts };
}

function construire(variante: VarianteHospital): ExerciceHospital {
  const piege = Math.random() < 0.2 && variante !== "deuxFois";
  let m: Modele;
  switch (variante) {
    case "zeroSurZero":
      m = parmi([z1, z1, z2, z2, z3, z3, z4, z4, z5, z6, z6])(piege);
      break;
    case "infiniSurInfini":
      m = parmi([i1, i2, i3, i4])(piege);
      break;
    case "lateral": {
      // Verdict tiré AVANT : côtés contraires (l1, l2, l5) ou même infini (l3, l4), moitié-moitié (hors piège).
      const contraires = Math.random() < 0.5;
      m = contraires ? parmi([() => l1(piege), () => l2(piege), () => lPuissance("l5", 2, piege)])() : parmi([() => l3(piege), () => lPuissance("l4", 3, piege)])();
      break;
    }
    default:
      m = parmi([d1, d2, d3, d4])(piege);
  }
  return assembler(variante, piege, m);
}

export function construireAvecVarianteId(id: string): ExerciceHospital {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "zeroSurZero") as VarianteHospital);
}

export function genererExerciceHospital(): ExerciceHospital {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

export { MOINS_INF, PLUS_INF };
