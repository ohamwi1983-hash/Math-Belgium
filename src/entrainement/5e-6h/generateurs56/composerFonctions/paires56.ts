import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { Ensemble } from "../../../5e-4h/moteur5e/ensemblesReels";
import { apercuEnsemble, ensembleL, intervalle, lireEnsemble, normaliser, R, RACCOURCIS_ENSEMBLE } from "../../../5e-4h/moteur5e/ensemblesReels";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, entier, fracL, lireFonction56, memesFonctions56, POINTS56, st, statutEnsemble56 } from "../outilsLimites56";

/**
 * 56gen54, variantes AJOUTÉES EN FIN de catalogue (chantier D1 « Limites et asymptotes », 04/12/2026 ; manuel
 * 5e (6h), exploration 2 C, synthèse 4, exercice 15) :
 * - `inverseCarre` : f(x) = ax² + b et g(x) = k ⁄ x — une composée parmi f ∘ g, g ∘ f, f ∘ f, g ∘ g (manuel :
 *   2x² − 1 et 1 ⁄ x ; g ∘ g = x, mais seulement sur ℝ \ {0}) ;
 * - `racineCarre` : f(x) = x² et g(x) = √x — f ∘ g = x sur [0 ; +∞[ seulement, g ∘ f = |x| sur ℝ (synthèse 4) ;
 * - `racineAffine` : f(x) = ax + b et g(x) = √x — g ∘ f et f ∘ g (synthèse 4 : 3x − 1) ;
 * - `troisEtages` : f(x) = x + c, g(x) = k ⁄ x, h(x) = √x — h ∘ g ∘ f (exercice 15 : √(2 ⁄ (x + 4)), ]−4 ; +∞[).
 * Écrans : expression simplifiée de la composée (comparée point par point), puis son domaine (ensemble).
 */

export type CasPaires = "inverseCarre" | "racineCarre" | "racineAffine" | "troisEtages";
export type QuelleCompo = "fg" | "gf" | "ff" | "gg" | "hgf";
export type PhasePaires = "expression" | "domaine";

export interface ExercicePaires {
  famille56: "pairesCompo";
  cas: CasPaires;
  compo: QuelleCompo;
  d: Record<string, number>;
  source?: string;
}

export const CATALOGUE_PAIRES = [
  { id: "paires-inverseCarre", label: "Paires du manuel : ax² + b et k/x (f∘g, g∘f, f∘f, g∘g)" },
  { id: "paires-racineCarre", label: "Paires du manuel : x² et √x (f∘g = x sur [0 ; +∞[)" },
  { id: "paires-racineAffine", label: "Paires du manuel : ax + b et √x" },
  { id: "paires-troisEtages", label: "Trois étages : h∘g∘f avec x + c, k/x, √x (exercice 15)" },
];

export function estPaires(x: unknown): x is ExercicePaires {
  return !!x && (x as ExercicePaires).famille56 === "pairesCompo";
}

function nonNul(a: number, b: number): number {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
}

export function construirePaires(cas: CasPaires): ExercicePaires {
  const base = { famille56: "pairesCompo" as const, cas };
  if (cas === "inverseCarre") {
    const compo = choisir(["fg", "gf", "ff", "gg"] as const);
    if (Math.random() < 0.3) return { ...base, compo, d: { a: 2, b: -1, k: 1 }, source: "exploration 2" };
    // a x² + b = 0 a des racines entières ou n'en a pas (b et a de même signe).
    const a = choisir([1, 2, 3, -1]);
    const b = choisir([1, 2, 3, -1, -4, -9]) * (Math.random() < 0.5 ? 1 : a);
    return { ...base, compo, d: { a, b: b === 0 ? 1 : b, k: choisir([1, 2, 3]) } };
  }
  if (cas === "racineCarre") return { ...base, compo: choisir(["fg", "gf"] as const), d: {}, source: "synthèse 4" };
  if (cas === "racineAffine") {
    if (Math.random() < 0.3) return { ...base, compo: choisir(["fg", "gf"] as const), d: { a: 3, b: -1 }, source: "synthèse 4" };
    return { ...base, compo: choisir(["fg", "gf"] as const), d: { a: choisir([2, 3, 4, -2, -3]), b: nonNul(-5, 5) } };
  }
  if (Math.random() < 0.3) return { ...base, compo: "hgf", d: { c: 4, k: 2 }, source: "exercice 15" };
  return { ...base, compo: "hgf", d: { c: nonNul(-4, 5), k: choisir([1, 2, 3, -1, -2]) } };
}

export function genererPaires(): ExercicePaires {
  return construirePaires(choisir(["inverseCarre", "racineCarre", "racineAffine", "troisEtages"] as const));
}

// ============================================================================
// Mathématiques.
// ============================================================================

const t = tx;
const l = lx;
const affL = (a: number, b: number) => `${a === 1 ? "" : a === -1 ? "-" : a}x${b === 0 ? "" : b > 0 ? `+${b}` : `${b}`}`;
const nbF = (v: number) => fracL(Math.round(v * 60), 60);

function fonctionsL(e: ExercicePaires): string[] {
  const d = e.d;
  if (e.cas === "inverseCarre") return [`f(x)=${d.a === 1 ? "" : d.a === -1 ? "-" : d.a}x^2${d.b! > 0 ? "+" : ""}${d.b}`, `g(x)=\\dfrac{${d.k}}{x}`];
  if (e.cas === "racineCarre") return ["f(x)=x^2", "g(x)=\\sqrt{x}"];
  if (e.cas === "racineAffine") return [`f(x)=${affL(d.a!, d.b!)}`, "g(x)=\\sqrt{x}"];
  return [`f(x)=${affL(1, d.c!)}`, `g(x)=\\dfrac{${d.k}}{x}`, "h(x)=\\sqrt{x}"];
}
const compoL = (e: ExercicePaires) => ({ fg: "f\\circ g", gf: "g\\circ f", ff: "f\\circ f", gg: "g\\circ g", hgf: "h\\circ g\\circ f" })[e.compo];

/** Valeur exacte de la composée (NaN hors du domaine). */
function compoV(e: ExercicePaires): (x: number) => number {
  const d = e.d;
  if (e.cas === "inverseCarre") {
    const f = (x: number) => d.a! * x * x + d.b!;
    const g = (x: number) => (x === 0 ? NaN : d.k! / x);
    return { fg: (x: number) => f(g(x)), gf: (x: number) => g(f(x)), ff: (x: number) => f(f(x)), gg: (x: number) => g(g(x)), hgf: (x: number) => x }[e.compo];
  }
  if (e.cas === "racineCarre") return e.compo === "fg" ? (x) => (x < 0 ? NaN : x) : (x) => Math.abs(x);
  if (e.cas === "racineAffine") return e.compo === "gf" ? (x) => Math.sqrt(d.a! * x + d.b!) : (x) => (x < 0 ? NaN : d.a! * Math.sqrt(x) + d.b!);
  return (x) => (x + d.c! === 0 ? NaN : Math.sqrt(d.k! / (x + d.c!)));
}

function expressionL(e: ExercicePaires): string {
  const d = e.d;
  if (e.cas === "inverseCarre") {
    const { a, b, k } = d as { a: number; b: number; k: number };
    if (e.compo === "fg") return `\\dfrac{${a * k * k}}{x^2}${b > 0 ? "+" : ""}${b}`.replace("\\dfrac{-", "-\\dfrac{");
    if (e.compo === "gf") return `\\dfrac{${k}}{${a === 1 ? "" : a === -1 ? "-" : a}x^2${b > 0 ? "+" : ""}${b}}`;
    if (e.compo === "gg") return "x";
    // f∘f = a(ax² + b)² + b = a³x⁴ + 2a²b x² + ab² + b
    const c4 = a ** 3;
    const c2 = 2 * a * a * b;
    const c0 = a * b * b + b;
    const terme = (c: number, p: string, premier: boolean) => (c === 0 ? "" : `${c < 0 ? "-" : premier ? "" : "+"}${Math.abs(c) === 1 && p ? "" : Math.abs(c)}${p}`);
    return `${terme(c4, "x^4", true)}${terme(c2, "x^2", false)}${terme(c0, "", false)}` || "0";
  }
  if (e.cas === "racineCarre") return e.compo === "fg" ? "x" : "|x|";
  if (e.cas === "racineAffine") return e.compo === "gf" ? `\\sqrt{${affL(d.a!, d.b!)}}` : `${d.a === 1 ? "" : d.a === -1 ? "-" : d.a}\\sqrt{x}${d.b! > 0 ? "+" : ""}${d.b}`;
  return `\\sqrt{\\dfrac{${d.k}}{${affL(1, d.c!)}}}`;
}

export function domaine(e: ExercicePaires): Ensemble {
  const d = e.d;
  if (e.cas === "inverseCarre") {
    const { a, b } = d as { a: number; b: number };
    const zeros = -b / a > 0 ? [-Math.sqrt(-b / a), Math.sqrt(-b / a)] : [];
    const prive = (pts: number[]) => normaliser(pts.length === 0 ? [...R] : [intervalle(-Infinity, false, pts[0]!, false), ...pts.slice(0, -1).map((p, i) => intervalle(p, false, pts[i + 1]!, false)), intervalle(pts[pts.length - 1]!, false, Infinity, false)]);
    if (e.compo === "ff") return [...R];
    if (e.compo === "fg" || e.compo === "gg") return prive([0]);
    return prive(zeros);
  }
  if (e.cas === "racineCarre") return e.compo === "fg" ? normaliser([intervalle(0, true, Infinity, false)]) : [...R];
  if (e.cas === "racineAffine") {
    if (e.compo === "fg") return normaliser([intervalle(0, true, Infinity, false)]);
    const s = -d.b! / d.a!;
    return d.a! > 0 ? normaliser([intervalle(s, true, Infinity, false)]) : normaliser([intervalle(-Infinity, false, s, true)]);
  }
  return d.k! > 0 ? normaliser([intervalle(-d.c!, false, Infinity, false)]) : normaliser([intervalle(-Infinity, false, -d.c!, false)]);
}

// ============================================================================
// Écrans.
// ============================================================================

function consigneGenerale(e: ExercicePaires): Frag[] {
  const fs = fonctionsL(e);
  const out: Frag[] = [t("On donne ")];
  fs.forEach((f, i) => {
    if (i > 0) out.push(t(i === fs.length - 1 ? " et " : ", "));
    out.push(l(f));
  });
  out.push(t(". On s'intéresse à "), l(compoL(e)), t("."));
  return out;
}

function mode(_e: ExercicePaires, p: PhasePaires): ModeEcran {
  if (p === "expression") return { type: "champs", champs: [{ label: "Expression", labelLatex: "(\\ldots)(x)=", placeholder: "ex. : 1/(2x²−1)", apercu: true }] };
  return { type: "champs", champs: [{ label: "Domaine", labelLatex: "\\operatorname{dom}=", placeholder: "ex. : ]−4 ; +∞[", apercuLatex: apercuEnsemble, raccourcis: RACCOURCIS_ENSEMBLE }] };
}

function diagnostiquer(e: ExercicePaires, p: PhasePaires, v: string[]): StatutVerification[] {
  if (p === "expression") {
    const g = lireFonction56(v[0] ?? "");
    if (!g) return ["parse_error"];
    return [st(memesFonctions56(g, compoV(e), POINTS56))];
  }
  return [statutEnsemble56(v[0] ?? "", domaine(e))];
}

function piegePaires(e: ExercicePaires, p: PhasePaires, v: string[]): Frag[] | null {
  if (p === "expression") {
    const g = lireFonction56(v[0] ?? "");
    if (!g) return null;
    const inverse: ExercicePaires = { ...e, compo: e.compo === "fg" ? "gf" : e.compo === "gf" ? "fg" : e.compo };
    if (inverse.compo !== e.compo && memesFonctions56(g, compoV(inverse), POINTS56)) return [t("C'est l'autre composée : dans "), l(compoL(e)), t(", on applique d'abord la fonction de droite.")];
    if (e.cas === "racineCarre" && e.compo === "gf" && memesFonctions56(g, (x) => x, POINTS56)) return [l("\\sqrt{x^2}=|x|"), t(", pas x : pour x négatif, la racine reste positive.")];
    return null;
  }
  const lu = lireEnsemble(v[0] ?? "");
  if (!lu) return null;
  if (lu.ensemble.length === 1 && lu.ensemble[0]!.g === -Infinity && lu.ensemble[0]!.d === Infinity) {
    if ((e.cas === "racineCarre" || e.cas === "racineAffine") && e.compo === "fg") return [t("Pour calculer "), l("f\\big(g(x)\\big)"), t(", il faut d'abord que "), l("g(x)=\\sqrt{x}"), t(" existe : x ≥ 0.")];
    if (e.cas === "inverseCarre" && e.compo === "gg") return [t("L'expression simplifiée est x, mais "), l("g(x)"), t(" doit exister : x ≠ 0.")];
  }
  return null;
}

/** √(n ⁄ d) exacte : k√r ⁄ d' (n ⁄ d > 0, entiers). */
function racineExacteL(n: number, dd: number): string {
  let m = n * dd;
  let k = 1;
  for (let i = 2; i * i <= m; i++) {
    while (m % (i * i) === 0) {
      m /= i * i;
      k *= i;
    }
  }
  const pg = (a: number, b: number): number => (b ? pg(b, a % b) : a);
  const g = pg(k, dd);
  const kk = k / g;
  const den = dd / g;
  const num = m === 1 ? `${kk}` : `${kk === 1 ? "" : kk}\\sqrt{${m}}`;
  return den === 1 ? num : `\\dfrac{${num}}{${den}}`;
}

/** Domaine en LaTeX ; valeurs interdites irrationnelles (g ∘ f de la paire ax² + b, k ⁄ x) écrites exactement. */
function domaineL(e: ExercicePaires): string {
  const d = e.d;
  if (e.cas === "inverseCarre" && e.compo === "gf" && -d.b! / d.a! > 0) {
    const r = racineExacteL(Math.abs(d.b!), Math.abs(d.a!));
    return `\\mathbb{R}\\setminus\\left\\{-${r}\\,;\\,${r}\\right\\}`;
  }
  return ensembleL(domaine(e));
}

function reponseAttendue(e: ExercicePaires, p: PhasePaires): Frag[] {
  if (p === "expression") return [l(`(${compoL(e)})(x)=${expressionL(e)}`)];
  return [l(`\\operatorname{dom}(${compoL(e)})=${domaineL(e)}`)];
}

function aide1(e: ExercicePaires, p: PhasePaires): AideEcran {
  if (p === "expression") return { texte: [t("Dans "), l(compoL(e)), t(", on applique d'abord la fonction de droite. Remplace x par son expression dans la fonction de gauche (cours, point 2).")] };
  return { texte: [t("x doit être dans le domaine de la première fonction appliquée, et son image dans le domaine de la suivante (cours, point 2).")] };
}

function aide2(e: ExercicePaires, p: PhasePaires): AideEcran | null {
  const d = e.d;
  if (p === "expression") {
    if (e.compo === "hgf") return { texte: [l(`g\\big(f(x)\\big)=\\dfrac{${d.k}}{${affL(1, d.c!)}}`), t(", puis on prend la racine.")] };
    return { texte: [t("Écris la fonction de gauche avec des parenthèses à la place de x, puis mets-y l'autre expression.")] };
  }
  if (e.compo === "hgf") return { texte: [t("Il faut "), l(`${affL(1, d.c!)}\\neq 0`), t(" et "), l(`\\dfrac{${d.k}}{${affL(1, d.c!)}}\\geq 0`), t(".")] };
  if (e.cas === "inverseCarre" && e.compo === "gf") return { texte: [t("Le dénominateur "), l(`${fonctionsL(e)[0]!.slice(5)}`), t(" ne peut pas être nul.")] };
  return { texte: [t("Quelles valeurs de x sont interdites pour la première fonction appliquée ? Et pour la suivante ?")] };
}

function correction(e: ExercicePaires): EtapeCorrection[] {
  const d = e.d;
  const lignesExpr =
    e.compo === "hgf"
      ? [ligne(`f(x)=${affL(1, d.c!)}`), ligne(`g\\big(f(x)\\big)=\\dfrac{${d.k}}{${affL(1, d.c!)}}`), ligne(`h\\Big(g\\big(f(x)\\big)\\Big)=${expressionL(e)}`)]
      : [ligne(`(${compoL(e)})(x)=${expressionL(e)}`, e.cas === "racineCarre" && e.compo === "gf" ? "√(x²) = |x|" : e.compo === "gg" ? "1/(1/x) = x pour x ≠ 0" : "on remplace et on simplifie")];
  const conditions =
    e.compo === "hgf"
      ? [ligne(`${affL(1, d.c!)}\\neq 0\\ \\text{et}\\ \\dfrac{${d.k}}{${affL(1, d.c!)}}\\geq 0`), ligne(`\\iff ${affL(1, d.c!)}${d.k! > 0 ? ">" : "<"}0`, "un quotient de numérateur constant a le signe de son dénominateur")]
      : e.cas === "inverseCarre"
        ? e.compo === "gf"
          ? [ligne(`${fonctionsL(e)[0]!.slice(5)}\\neq 0`, "f(x) doit être dans le domaine de g")]
          : e.compo === "ff"
            ? [ligne("\\text{aucune condition}", "f est un polynôme")]
            : [ligne("x\\neq 0", "x doit être dans le domaine de g")]
        : e.compo === "fg"
          ? [ligne("x\\geq 0", "g(x) = √x doit exister")]
          : e.cas === "racineAffine"
            ? [ligne(`${affL(d.a!, d.b!)}\\geq 0`, "f(x) doit être dans le domaine de g"), ligne(`x${d.a! > 0 ? "\\geq" : "\\leq"}${nbF(-d.b! / d.a!)}`)]
            : [ligne("x^2\\geq 0\\ \\text{pour tout x}", "f(x) = x² est toujours dans le domaine de g")];
  return [
    utilise("a", [t("On applique d'abord la fonction de droite : on remplace x par son expression dans la fonction suivante (cours, point 2).")]),
    calcul("a", lignesExpr),
    resultat("a", reponseAttendue(e, "expression")),
    utilise("b", [t("x appartient au domaine de la première fonction appliquée, et son image au domaine de la suivante.")]),
    calcul("b", conditions),
    resultat("b", reponseAttendue(e, "domaine")),
    piege("b", [t(e.compo === "gg" || (e.compo === "fg" && e.cas !== "inverseCarre") ? "Lire le domaine sur l'expression simplifiée : elle cache une condition sur la première fonction appliquée." : "Oublier une valeur interdite de la première fonction appliquée.")]),
  ];
}

export const DEFINITION_PAIRES: DefinitionEcrans<ExercicePaires, PhasePaires> = {
  phases: () => ["expression", "domaine"],
  estChoix: () => false,
  mode,
  libelle: (_e, p) => (p === "expression" ? "Expression de la composée" : "Domaine de la composée"),
  consigneGenerale,
  consigne: (e, p) => (p === "expression" ? [t("Donne l'expression simplifiée de "), l(`(${compoL(e)})(x)`), t(".")] : [t("Donne le domaine de "), l(compoL(e)), t(".")]),
  aide1,
  aide2,
  diagnostiquer,
  piege: piegePaires,
  messageIllisible: (_e, p) => (p === "expression" ? "Expression non reconnue : écris par exemple 1/(2x^2-1), sqrt(x+4) ou |x|. Cette saisie ne compte pas comme une tentative." : "Ensemble non reconnu : écris par exemple ]−4 ; +∞[ ou ℝ \\ {0}. Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: reponseAttendue,
  correction,
};

export const adaptateurPaires = adaptateurEcrans56<ExercicePaires, PhasePaires>({
  def: DEFINITION_PAIRES,
  titreDocument: "Composer f et g — expressions et domaines — Évaluation",
  nomFichierBase: "composer-paires-manuel",
  catalogue: CATALOGUE_PAIRES,
  genererLibre: genererPaires,
  genererVariante: (id) => construirePaires(id.replace("paires-", "") as CasPaires),
  consignePapier: (e) => [t("Détermine l'expression simplifiée de "), l(`(${compoL(e)})(x)`), t(" et son domaine.")],
  reponseBreve: (e) => [...reponseAttendue(e, "expression"), t(" ; "), ...reponseAttendue(e, "domaine")],
  critere: (e, p) => (p === "expression" ? { points: 2, critere: reponseAttendue(e, "expression") } : { points: 2, critere: reponseAttendue(e, "domaine") }),
  erreursFrequentes: () => [
    { description: [t("Composée calculée dans l'autre ordre")], cout: "0 pt sur l'expression" },
    { description: [t("Domaine lu sur l'expression simplifiée (condition de la première fonction oubliée)")], cout: "1 pt" },
  ],
  criteres: (e) => ({ methode: 1, piege: e.compo === "gg" || (e.cas === "racineCarre" && e.compo === "fg") ? 1 : 0, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: `paires-${e.cas}-${e.compo}` }),
});
