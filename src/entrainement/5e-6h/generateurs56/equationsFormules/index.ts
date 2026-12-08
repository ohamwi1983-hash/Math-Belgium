import type { OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Fr56 } from "../communEquationsTrigo";
import { fr56, melanger, parmi, valF } from "../communEquationsTrigo";
import type { Elementaire, SerieSol, Valeur } from "../communEquationsTrigo/elementaires";
import { VALEURS, argKL, elementaireL, resoudreElementaire, valeurFr } from "../communEquationsTrigo/elementaires";

/**
 * `56gen123` — « Équations avec formules » (5e (6h), « Équations et inéquations trigonométriques », point 5 ; manuel :
 * synthèses 7, 8, 9, exercice 7 séries 2 à 4 et 6). Variantes :
 * - `duplication` : sin 2x + c·sin x = 0 ou sin 2x + c·cos x = 0 (formule de duplication, mise en évidence) ;
 * - `simpson` : sin px ± sin qx = 0, cos px ± cos qx = 0, sin x + sin 2x + sin 3x = 0 (formules de Simpson) ;
 * - `secondDegre` : a·cos²x + b·cos x + c = 0 (ou en sin), écrite telle quelle, avec sin² ⁄ cos² à remplacer
 *   (sin² + cos² = 1) ou avec cos 2x à remplacer ; on pose t = cos x (ou sin x) ;
 * - `homogene` : a·sin²x + b·sin x cos x + c·cos²x = 0 — vérifier si cos x = 0 donne des solutions, diviser par cos²x,
 *   poser t = tan x.
 * Solutions écrites x = … + 2kπ ⁄ kπ, une série par ligne, comme 5gen10. Tirage : `Math.random()` seul.
 */

export type VarianteEF = "duplication" | "simpson" | "secondDegre" | "homogene";

export const CATALOGUE_VARIANTES: { id: VarianteEF; label: string }[] = [
  { id: "duplication", label: "Angle double : sin 2x et mise en évidence" },
  { id: "simpson", label: "Formules de Simpson (somme en produit)" },
  { id: "secondDegre", label: "Second degré en sin x ou cos x" },
  { id: "homogene", label: "Équation homogène (t = tan x)" },
];

export interface ExerciceEF {
  variante: VarianteEF;
  equationL: string;
  /** Duplication, Simpson : équation transformée (produit nul) et équations élémentaires. */
  produitL: string;
  optionsTransformation: OptionEcran[];
  optionsFacteurs: OptionEcran[];
  facteursL: string;
  /** Lignes du corrigé pour la transformation (formule utilisée, mise en évidence). */
  lignesTransformation: [string, string][];
  formuleL: string;
  /** Second degré, homogène : variable t, polynôme en t, racines. */
  tL: string;
  polyTL: string;
  optionsPoser: OptionEcran[];
  lignesPoser: [string, string][];
  racines: Valeur[];
  /** Homogène : cos x = 0 donne-t-il des solutions ? */
  cosNulSolutions: boolean;
  /** Homogène : coefficient de sin² x (ce qui reste quand cos x = 0). */
  aHomogene: number;
  /** Équations élémentaires dont la réunion des solutions donne S. */
  elementaires: Elementaire[];
  series: SerieSol[];
  exact: boolean;
}

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

type Coef = Valeur;
const C = (v: number, l?: string): Coef => ({ v, l: l ?? `${v}` });

/** Somme de termes coef·symbole (symbole vide = constante) : « 2\cos^{2}x-3\cos x-2 ». */
export function sommeL(termes: [Coef, string][]): string {
  let s = "";
  for (const [c, sym] of termes) {
    if (Math.abs(c.v) < 1e-12) continue;
    let l = c.l;
    if (sym !== "" && l === "1") l = "";
    else if (sym !== "" && l === "-1") l = "-";
    const signe = s === "" || l.startsWith("-") ? "" : "+";
    s += `${signe}${l}${sym}`;
  }
  return s === "" ? "0" : s;
}
const polyT = (A: number, B: number, Cc: number, t = "t") => sommeL([[C(A), `${t}^{2}`], [C(B), t], [C(Cc), ""]]);

const opt = (id: string, l: string): OptionEcran => ({ id, fragments: [lx(l)] });
/** Options distinctes (rendu), la bonne d'abord, puis mélangées. */
function options(juste: string, leurres: [string, string][], n = 4): OptionEcran[] {
  const vus = new Set([juste]);
  const r: OptionEcran[] = [opt("juste", juste)];
  for (const [id, l] of leurres) {
    if (r.length >= n || vus.has(l)) continue;
    vus.add(l);
    r.push(opt(id, l));
  }
  return melanger(r);
}

function solutions(elementaires: Elementaire[]): { series: SerieSol[]; exact: boolean } {
  const series = elementaires.flatMap(resoudreElementaire);
  return { series, exact: series.every((s) => s.exacte) };
}

const COEFS_C: Coef[] = [C(1), C(-1), C(Math.SQRT2, "\\sqrt{2}"), C(-Math.SQRT2, "-\\sqrt{2}"), C(Math.sqrt(3), "\\sqrt{3}"), C(-Math.sqrt(3), "-\\sqrt{3}"), C(2), C(-2)];
/** −c/2 écrit exactement. */
function moitieOpposee(c: Coef): Valeur {
  const t: Record<string, string> = { "1": "-1/2", "-1": "1/2", "\\sqrt{2}": "-r2/2", "-\\sqrt{2}": "r2/2", "\\sqrt{3}": "-r3/2", "-\\sqrt{3}": "r3/2", "2": "-1", "-2": "1" };
  return VALEURS[t[c.l]];
}
const oppose = (v: Valeur): Valeur => ({ v: -v.v, l: v.l === "0" ? "0" : v.l.startsWith("-") ? v.l.slice(1) : `-${v.l}` });

const vide = { produitL: "", optionsTransformation: [], optionsFacteurs: [], facteursL: "", lignesTransformation: [], formuleL: "", tL: "", polyTL: "", optionsPoser: [], lignesPoser: [], racines: [], cosNulSolutions: false, aHomogene: 0 };

/* ------------------------------------------------------------------------------------------------
 * Duplication
 * ---------------------------------------------------------------------------------------------- */

function duplication(): ExerciceEF {
  const c = parmi(COEFS_C);
  const avecSin = Math.random() < 0.5; // sin 2x + c sin x (sinon + c cos x)
  const f = avecSin ? "\\sin x" : "\\cos x";
  const g = avecSin ? "\\cos x" : "\\sin x";
  const deplace = Math.random() < 0.4;
  const equationL = deplace ? `\\sin 2x=${sommeL([[{ v: -c.v, l: oppose(c).l }, f]])}` : `${sommeL([[C(1), "\\sin 2x"], [c, f]])}=0`;
  const v = moitieOpposee(c);
  const facteur = `2${g}${sommeL([[c, ""]]).replace(/^(?!-)/, "+")}`;
  const produitL = `${f}\\,\\left(${facteur}\\right)=0`;
  const elementaires: Elementaire[] = [
    { fn: avecSin ? "sin" : "cos", k: 1, val: VALEURS["0"] },
    { fn: avecSin ? "cos" : "sin", k: 1, val: v },
  ];
  const optionsTransformation = options(produitL, [
    ["sinxcosx", `${f}\\,\\left(${facteur.replace(/^2/, "")}\\right)=0`],
    ["division", `${facteur}=0`],
    ["deuxSin", `${sommeL([[C(2), "\\sin x"], [c, f]])}=0`],
  ]);
  const ff = avecSin ? "sin" : "cos";
  const gg = avecSin ? "cos" : "sin";
  const facteursL = `\\${ff} x=0\\quad\\text{ou}\\quad \\${gg} x=${v.l}`;
  const optionsFacteurs = options(facteursL, [
    ["et", `\\${ff} x=0\\quad\\text{et}\\quad \\${gg} x=${v.l}`],
    ["signe", `\\${ff} x=0\\quad\\text{ou}\\quad \\${gg} x=${oppose(v).l}`],
    ["oubli", `\\${gg} x=${v.l}`],
  ]);
  const { series, exact } = solutions(elementaires);
  return {
    ...vide,
    variante: "duplication",
    equationL,
    produitL,
    optionsTransformation,
    optionsFacteurs,
    facteursL,
    formuleL: "\\sin 2x=2\\sin x\\cos x",
    lignesTransformation: [
      ...(deplace ? [[`${sommeL([[C(1), "\\sin 2x"], [c, f]])}=0`, "on regroupe tout dans le premier membre"] as [string, string]] : []),
      [`${sommeL([[C(2), "\\sin x\\cos x"], [c, f]])}=0`, "duplication : sin 2x = 2 sin x cos x"],
      [produitL, `on met ${avecSin ? "sin x" : "cos x"} en évidence`],
    ],
    elementaires,
    series,
    exact,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Simpson
 * ---------------------------------------------------------------------------------------------- */

const trigK = (fn: string, k: number) => `\\${fn} ${argKL(k)}`;

function simpson(): ExerciceEF {
  if (Math.random() < 0.2) {
    // sin x + sin 2x + sin 3x = 0 (synthèse 7) ou cos x + cos 2x + cos 3x = 0.
    const fn = parmi(["sin", "cos"] as const);
    const equationL = `\\${fn} x+\\${fn} 2x+\\${fn} 3x=0`;
    const produitL = `\\${fn} 2x\\,\\left(1+2\\cos x\\right)=0`;
    const elementaires: Elementaire[] = [
      { fn, k: 2, val: VALEURS["0"] },
      { fn: "cos", k: 1, val: VALEURS["-1/2"] },
    ];
    const facteursL = `\\${fn} 2x=0\\quad\\text{ou}\\quad \\cos x=-\\dfrac{1}{2}`;
    const { series, exact } = solutions(elementaires);
    return {
      ...vide,
      variante: "simpson",
      equationL,
      produitL,
      formuleL: fn === "sin" ? "\\sin p+\\sin q=2\\sin\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}" : "\\cos p+\\cos q=2\\cos\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}",
      optionsTransformation: options(produitL, [
        ["oubli2", `\\${fn} 2x\\,\\left(1+\\cos x\\right)=0`],
        ["somme", `\\${fn} 6x=0`],
        ["formule", `\\${fn} 2x\\,\\left(1+2\\sin x\\right)=0`],
      ]),
      facteursL,
      optionsFacteurs: options(facteursL, [
        ["et", `\\${fn} 2x=0\\quad\\text{et}\\quad \\cos x=-\\dfrac{1}{2}`],
        ["signe", `\\${fn} 2x=0\\quad\\text{ou}\\quad \\cos x=\\dfrac{1}{2}`],
        ["oubli", `\\cos x=-\\dfrac{1}{2}`],
      ]),
      lignesTransformation: [
        [`\\${fn} 2x+\\left(\\${fn} x+\\${fn} 3x\\right)=0`, "on regroupe x et 3x"],
        [`\\${fn} 2x+2\\${fn} 2x\\cos x=0`, `Simpson : (3x + x) ⁄ 2 = 2x, (3x − x) ⁄ 2 = x`],
        [produitL, `on met ${fn} 2x en évidence`],
      ],
      elementaires,
      series,
      exact,
    };
  }
  const fn = parmi(["sin", "cos"] as const);
  const plus = Math.random() < 0.5;
  let p = 0;
  let q = 0;
  do {
    p = parmi([2, 3, 4, 5, 6, 7]);
    q = parmi([1, 2, 3, 4, 5]);
  } while (q >= p || (p - q) % 2 !== 0);
  const s = (p + q) / 2;
  const d = (p - q) / 2;
  // Produit : sin+sin = 2 sin s cos d ; sin−sin = 2 cos s sin d ; cos+cos = 2 cos s cos d ; cos−cos = −2 sin s sin d.
  const [f1, f2, coef] = fn === "sin" ? (plus ? ["sin", "cos", "2"] : ["cos", "sin", "2"]) : plus ? ["cos", "cos", "2"] : ["sin", "sin", "-2"];
  const equationL = `${trigK(fn, p)}${plus ? "+" : "-"}${trigK(fn, q)}=0`;
  const produitL = `${coef}${trigK(f1, s)}\\,${trigK(f2, d)}=0`;
  const formuleL = {
    "sin+": "\\sin p+\\sin q=2\\sin\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}",
    "sin-": "\\sin p-\\sin q=2\\cos\\dfrac{p+q}{2}\\sin\\dfrac{p-q}{2}",
    "cos+": "\\cos p+\\cos q=2\\cos\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}",
    "cos-": "\\cos p-\\cos q=-2\\sin\\dfrac{p+q}{2}\\sin\\dfrac{p-q}{2}",
  }[`${fn}${plus ? "+" : "-"}`]!;
  const elementaires: Elementaire[] = [
    { fn: f1 as "sin" | "cos", k: s, val: VALEURS["0"] },
    { fn: f2 as "sin" | "cos", k: d, val: VALEURS["0"] },
  ];
  const facteursL = `${trigK(f1, s)}=0\\quad\\text{ou}\\quad ${trigK(f2, d)}=0`;
  const autre = (f: string) => (f === "sin" ? "cos" : "sin");
  const { series, exact } = solutions(elementaires);
  return {
    ...vide,
    variante: "simpson",
    equationL,
    produitL,
    formuleL,
    optionsTransformation: options(produitL, [
      ["nonDivise", `${coef}${trigK(f1, p + q)}\\,${trigK(f2, p - q)}=0`],
      ["formule", `${coef}${trigK(autre(f1), s)}\\,${trigK(autre(f2), d)}=0`],
      ["somme", `${trigK(fn, p + q)}=0`],
      ["formule2", `${coef.replace("-", "")}${trigK(autre(f1), s)}\\,${trigK(f2, d)}=0`],
    ]),
    facteursL,
    optionsFacteurs: options(facteursL, [
      ["et", `${trigK(f1, s)}=0\\quad\\text{et}\\quad ${trigK(f2, d)}=0`],
      ["oubli", `${trigK(f1, s)}=0`],
      ["sansFonction", `${argKL(s)}=0\\quad\\text{ou}\\quad ${argKL(d)}=0`],
    ]),
    lignesTransformation: [
      [`p=${argKL(p)},\\; q=${argKL(q)},\\; \\dfrac{p+q}{2}=${argKL(s)},\\; \\dfrac{p-q}{2}=${argKL(d)}`, "on repère p et q"],
      [produitL, "formule de Simpson"],
    ],
    elementaires,
    series,
    exact,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Second degré
 * ---------------------------------------------------------------------------------------------- */

const RACINES_T: Fr56[] = [fr56(-1), fr56(-1, 2), fr56(0), fr56(1, 2), fr56(1), fr56(2), fr56(-2), fr56(3, 2), fr56(-3, 2), fr56(3)];
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) || 1 : pgcd(b, a % b));

/** a(t − r1)(t − r2) à coefficients entiers premiers entre eux, a > 0. */
function polynome(r1: Fr56, r2: Fr56): [number, number, number] {
  const A = r1.d * r2.d;
  const B = -(r1.n * r2.d + r2.n * r1.d);
  const Cc = r1.n * r2.n;
  const g = pgcd(pgcd(A, B), Cc);
  return [A / g, B / g, Cc / g];
}

function secondDegre(): ExerciceEF {
  for (let essai = 0; essai < 200; essai++) {
    const r1 = parmi(RACINES_T);
    const r2 = parmi(RACINES_T);
    if (r1.n * r2.d === r2.n * r1.d) continue;
    if (Math.abs(valF(r1)) > 1 && Math.abs(valF(r2)) > 1) continue;
    let [A, B, Cc] = polynome(r1, r2);
    if (A > 4 || Math.abs(B) > 10 || Math.abs(Cc) > 10) continue;
    const fn = parmi(["cos", "sin"] as const);
    const autre = fn === "cos" ? "sin" : "cos";
    const presentation = parmi(["direct", "pythagore", "pythagore", "cos2x", "cos2x"] as const);
    const T = `\\${fn} x`;
    const T2 = `\\${fn}^{2}x`;
    const A2 = `\\${autre}^{2}x`;
    let equationL: string;
    let leurres: [string, [number, number, number]][];
    let lignesPoser: [string, string][];
    if (presentation === "cos2x") {
      // cos 2x = 2cos²x − 1 = 1 − 2sin²x.
      if (A % 2 !== 0) {
        A *= 2;
        B *= 2;
        Cc *= 2;
      }
      if (A > 4 || Math.abs(B) > 10 || Math.abs(Cc) > 10) continue;
      const alpha = fn === "cos" ? A / 2 : -A / 2;
      const gamma = fn === "cos" ? Cc + alpha : Cc - alpha;
      equationL = `${sommeL([[C(alpha), "\\cos 2x"], [C(B), T], [C(gamma), ""]])}=0`;
      const formule = fn === "cos" ? "2\\cos^{2}x-1" : "1-2\\sin^{2}x";
      lignesPoser = [
        [`${sommeL([[C(alpha), `\\left(${formule}\\right)`], [C(B), T], [C(gamma), ""]])}=0`, fn === "cos" ? "cos 2x = 2 cos² x − 1" : "cos 2x = 1 − 2 sin² x"],
        [`${sommeL([[C(A), T2], [C(B), T], [C(Cc), ""]])}=0`, "on réduit"],
        [`${polyT(A, B, Cc)}=0`, `on pose t = ${fn} x`],
      ];
      leurres = [
        ["sansMoinsUn", fn === "cos" ? [A, B, Cc + alpha] : [A, B, Cc - alpha]],
        ["formule", [-A, B, fn === "cos" ? Cc + 2 * alpha : Cc - 2 * alpha]],
        ["signeB", [A, -B, Cc]],
      ];
    } else if (presentation === "pythagore") {
      const m = parmi([1, 2, 3]);
      equationL = `${sommeL([[C(A - m), T2], [C(-m), A2], [C(B), T], [C(Cc + m), ""]])}=0`;
      lignesPoser = [
        [`${sommeL([[C(A - m), T2], [C(-m), `\\left(1-${T2}\\right)`], [C(B), T], [C(Cc + m), ""]])}=0`, `${autre}² x = 1 − ${fn}² x`],
        [`${sommeL([[C(A), T2], [C(B), T], [C(Cc), ""]])}=0`, "on réduit"],
        [`${polyT(A, B, Cc)}=0`, `on pose t = ${fn} x`],
      ];
      leurres = [
        ["plusUn", [A - 2 * m, B, Cc]],
        ["oubliConstante", [A, B, Cc + m]],
        ["signeB", [A, -B, Cc]],
      ];
    } else {
      equationL = `${sommeL([[C(A), T2], [C(B), T], [C(Cc), ""]])}=0`;
      lignesPoser = [[`${polyT(A, B, Cc)}=0`, `on pose t = ${fn} x`]];
      leurres = [
        ["signeB", [A, -B, Cc]],
        ["signeC", [A, B, -Cc]],
        ["echange", [B === 0 ? Cc : B, A, Cc === 0 ? A : Cc]],
        ["echange2", [A, Cc, B]],
      ];
    }
    const juste = `${polyT(A, B, Cc)}=0`;
    const optionsPoser = options(
      juste,
      leurres.map(([id, [a, b, c]]) => [id, `${polyT(a, b, c)}=0`] as [string, string]),
    );
    if (optionsPoser.length < 4) continue;
    const racines = [valeurFr(r1), valeurFr(r2)];
    const elementaires: Elementaire[] = racines.filter((r) => Math.abs(r.v) <= 1).map((r) => ({ fn, k: 1, val: r }));
    const { series, exact } = solutions(elementaires);
    return { ...vide, variante: "secondDegre", equationL, tL: T, polyTL: juste, optionsPoser, lignesPoser, racines, elementaires, series, exact };
  }
  throw new Error("56gen123 : second degré impossible");
}

/* ------------------------------------------------------------------------------------------------
 * Homogène
 * ---------------------------------------------------------------------------------------------- */

interface RacineTan {
  v: number;
  l: string;
  /** Rationnel (pour les coefficients) ou `null` (√3, √3/3 : coefficients donnés à part). */
  q: Fr56 | null;
}
const rt = (q: Fr56): RacineTan => ({ ...valeurFr(q), q });

function homogene(): ExerciceEF {
  for (let essai = 0; essai < 200; essai++) {
    const type = parmi(["rationnelles", "rationnelles", "racines3", "aNul"] as const);
    let a: number;
    let b: number;
    let c: number;
    let racines: RacineTan[];
    if (type === "racines3") {
      if (Math.random() < 0.5) {
        [a, b, c] = [1, 0, -3];
        racines = [
          { v: Math.sqrt(3), l: "\\sqrt{3}", q: null },
          { v: -Math.sqrt(3), l: "-\\sqrt{3}", q: null },
        ];
      } else {
        [a, b, c] = [3, 0, -1];
        racines = [
          { v: Math.sqrt(3) / 3, l: "\\dfrac{\\sqrt{3}}{3}", q: null },
          { v: -Math.sqrt(3) / 3, l: "-\\dfrac{\\sqrt{3}}{3}", q: null },
        ];
      }
    } else if (type === "aNul") {
      const r = parmi([fr56(1), fr56(-1), fr56(2), fr56(-2), fr56(1, 2), fr56(-3)]);
      // b t + c = 0 avec t = r : b = r.d, c = −r.n.
      [a, b, c] = [0, r.d, -r.n];
      racines = [rt(r)];
    } else {
      const r1 = parmi([fr56(1), fr56(-1), fr56(0)]);
      const r2 = parmi([fr56(2), fr56(-2), fr56(1, 2), fr56(-1, 2), fr56(3), fr56(-3), fr56(1, 3), fr56(-1, 3), fr56(1), fr56(-1)]);
      if (r1.n * r2.d === r2.n * r1.d) continue;
      [a, b, c] = polynome(r1, r2);
      racines = [rt(r1), rt(r2)];
    }
    const lam = parmi([1, 1, 2]);
    [a, b, c] = [a * lam, b * lam, c * lam];
    if (Math.abs(b) > 10 || Math.abs(c) > 10 || a > 6) continue;
    const equationL = `${sommeL([[C(a), "\\sin^{2}x"], [C(b), "\\sin x\\cos x"], [C(c), "\\cos^{2}x"]])}=0`;
    const poly = a === 0 ? sommeL([[C(b), "t"], [C(c), ""]]) : polyT(a, b, c);
    const juste = `${poly}=0`;
    const leurres: [string, string][] = a === 0
      ? [
          ["inverse", `${sommeL([[C(c), "t"], [C(b), ""]])}=0`],
          ["signe", `${sommeL([[C(b), "t"], [C(-c), ""]])}=0`],
          ["carre", `${sommeL([[C(b), "t^{2}"], [C(c), ""]])}=0`],
        ]
      : [
          ["inverse", `${polyT(c, b, a)}=0`],
          ["signeB", `${polyT(a, -b, c)}=0`],
          ["signeC", `${polyT(a, b, -c)}=0`],
          ["milieu", `${sommeL([[C(a), "t^{2}"], [C(b), ""], [C(c), ""]])}=0`],
        ];
    const optionsPoser = options(juste, leurres);
    if (optionsPoser.length < 4) continue;
    const elementaires: Elementaire[] = [
      ...(a === 0 ? [{ fn: "cos" as const, k: 1, val: VALEURS["0"] }] : []),
      ...racines.map((r) => ({ fn: "tan" as const, k: 1, val: { v: r.v, l: r.l } })),
    ];
    const { series, exact } = solutions(elementaires);
    const lignesPoser: [string, string][] =
      a === 0
        ? [
            [`\\cos x\\,\\left(${sommeL([[C(b), "\\sin x"], [C(c), "\\cos x"]])}\\right)=0`, "on met cos x en évidence"],
            [`${sommeL([[C(b), "\\tan x"], [C(c), ""]])}=0`, "second facteur divisé par cos x (cos x ≠ 0)"],
            [juste, "on pose t = tan x"],
          ]
        : [
            [`${sommeL([[C(a), "\\dfrac{\\sin^{2}x}{\\cos^{2}x}"], [C(b), "\\dfrac{\\sin x}{\\cos x}"], [C(c), ""]])}=0`, "on divise par cos² x (cos x ≠ 0)"],
            [`${sommeL([[C(a), "\\tan^{2}x"], [C(b), "\\tan x"], [C(c), ""]])}=0`, "sin x ⁄ cos x = tan x"],
            [juste, "on pose t = tan x"],
          ];
    return {
      ...vide,
      variante: "homogene",
      equationL,
      tL: "\\tan x",
      polyTL: juste,
      optionsPoser,
      lignesPoser,
      racines: racines.map((r) => ({ v: r.v, l: r.l })),
      cosNulSolutions: a === 0,
      aHomogene: a,
      elementaires,
      series,
      exact,
    };
  }
  throw new Error("56gen123 : homogène impossible");
}

export const elementairesL = (e: ExerciceEF) => e.elementaires.map(elementaireL);

function construire(v: VarianteEF): ExerciceEF {
  if (v === "simpson") return simpson();
  if (v === "secondDegre") return secondDegre();
  if (v === "homogene") return homogene();
  return duplication();
}

export function construireAvecVarianteId(id: string): ExerciceEF {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "duplication") as VarianteEF);
}

export function genererExerciceEF(): ExerciceEF {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
