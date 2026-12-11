import type { AideEcran, DefinitionEcrans, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection, ProfilInstance } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { Ensemble } from "../../../5e-4h/moteur5e/ensemblesReels";
import { apercuEnsemble, ensembleL, intervalle, lireEnsemble, normaliser } from "../../../5e-4h/moteur5e/ensemblesReels";
import { polyL } from "../../../5e-4h/ui5e/ecrituresLimitesLotG";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, entier, fracL, lireListe56, melanger, statutEnsemble56, statutListe56, st } from "../outilsLimites56";

/**
 * 56gen51, variante AJOUTÉE EN FIN de catalogue « Fonctions irrationnelles du manuel » (chantier D1 « Limites et
 * asymptotes », 04/12/2026 ; manuel 5e (6h), synthèse 22 et exercice 20) :
 * - `deuxRacines` : √(x² + p) − √(x² − a²) (le premier radicande est toujours positif ; manuel : √(x² + 4) − √(x² − 4))
 *   ou √(x² + p) + √(a² − x²) ;
 * - `affineRacine` : m + nx + √(px² + qx) (réunion de deux intervalles si p > 0 ; manuel : −1 − 2x + √(4x² − 2x)) ;
 * - `racineQuotient` : √((ax + b) ⁄ (cx + d)) (quotient positif ou nul, dénominateur non nul : tableau de signes ;
 *   manuel : √((4x + 1) ⁄ (2x + 3))) ;
 * - `racineDenominateur` : (k − x) ⁄ √(x² − sx) (condition STRICTE ; manuel : (3 − x) ⁄ √(x² − 2x)).
 * Audit « exercices bidons » (décision du professeur du 10/12/2026) : hors exemples du manuel, le trinôme de
 * `affineRacine` et de `racineDenominateur` a un TERME CONSTANT et deux racines entières non nulles (champs `r1`, `r2`)
 * — avant, il était toujours sans terme constant (x = 0 se lisait, Δ remplacé par une mise en évidence). Les exemples
 * du manuel (√(4x² − 2x), (3 − x) ⁄ √(x² − 2x)) restent, marqués cas particulier `radicande-sans-constante`.
 * Écrans : conditions d'existence (choix jugé), valeurs qui annulent (liste), domaine (ensemble).
 */

export type FormeIrr = "deuxRacines" | "affineRacine" | "racineQuotient" | "racineDenominateur";
export type PhaseIrr = "conditions" | "racines" | "domaine";

export interface ExerciceIrr {
  famille56: "irrationnelles";
  forme: FormeIrr;
  d: Record<string, number>;
  ordre: number[];
  source?: string;
}

export const CATALOGUE_IRR = [
  { id: "irr-deuxRacines", label: "Irrationnelles du manuel : deux racines (un radicande toujours positif)" },
  { id: "irr-affineRacine", label: "Irrationnelles du manuel : affine + racine d'un trinôme" },
  { id: "irr-racineQuotient", label: "Irrationnelles du manuel : racine d'un quotient (tableau de signes)" },
  { id: "irr-racineDenominateur", label: "Irrationnelles du manuel : racine au dénominateur (condition stricte)" },
];

export function estIrr(x: unknown): x is ExerciceIrr {
  return !!x && (x as ExerciceIrr).famille56 === "irrationnelles";
}

function nonNul(a: number, b: number): number {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
}

/** Deux racines entières distinctes NON NULLES (terme constant non nul), triées, avec un terme constant |p·r1·r2| ≤ 20. */
function deuxRacinesEntieres(p: number): [number, number] {
  for (;;) {
    const r1 = nonNul(-5, 5);
    const r2 = nonNul(-5, 5);
    if (r1 === r2 || Math.abs(p * r1 * r2) > 20) continue;
    return r1 < r2 ? [r1, r2] : [r2, r1];
  }
}

/** Trinôme à racines entières (champs `r1`, `r2`) — sinon forme sans terme constant (exemples du manuel, anciens codes). */
const aRacinesEntieres = (e: ExerciceIrr) => e.d.r1 !== undefined && e.d.r2 !== undefined;

/** Radicande sans terme constant (exemples du manuel) : cas particulier `radicande-sans-constante`. */
export function radicandeSansConstante(e: ExerciceIrr): boolean {
  return (e.forme === "affineRacine" || e.forme === "racineDenominateur") && !aRacinesEntieres(e);
}

/** Profil d'instance (tirage équilibré, cas particulier facultatif) : léger, importé par l'appli. */
export function profilIrr(e: ExerciceIrr): ProfilInstance {
  return { casParticulier: radicandeSansConstante(e) ? "radicande-sans-constante" : null, forme: `irr-${e.forme}` };
}

export function construireIrr(forme: FormeIrr): ExerciceIrr {
  const ordre = melanger([0, 1, 2, 3]);
  const base = { famille56: "irrationnelles" as const, forme, ordre };
  for (;;) {
    if (forme === "deuxRacines") {
      if (Math.random() < 0.25) return { ...base, d: { a: 2, p: 4, interieur: 0 }, source: "synthèse 22" };
      return { ...base, d: { a: entier(1, 5), p: choisir([1, 2, 3, 4, 9]), interieur: choisir([0, 1]) } };
    }
    if (forme === "affineRacine") {
      if (Math.random() < 0.25) return { ...base, d: { m: -1, n: -2, p: 4, q: -2 }, source: "synthèse 22" };
      const p = choisir([1, 2, -1, -2]);
      const [r1, r2] = deuxRacinesEntieres(p);
      return { ...base, d: { m: entier(-3, 3), n: nonNul(-3, 3), p, r1, r2 } };
    }
    if (forme === "racineQuotient") {
      if (Math.random() < 0.25) return { ...base, d: { a: 4, b: 1, c: 2, dd: 3 }, source: "exercice 20" };
      const a = choisir([1, 2, 3, 4, -1, -2]);
      const b = entier(-6, 6);
      const c = choisir([1, 2, 3, -1, -2]);
      const dd = entier(-6, 6);
      if (b * c === a * dd) continue;
      return { ...base, d: { a, b, c, dd } };
    }
    if (Math.random() < 0.25) return { ...base, d: { k: 3, s: 2, sg: 1 }, source: "exercice 20" };
    const [r1, r2] = deuxRacinesEntieres(1);
    return { ...base, d: { k: entier(-4, 4), sg: choisir([1, -1]), r1, r2 } };
  }
}

export function genererIrr(): ExerciceIrr {
  return construireIrr(choisir(["deuxRacines", "affineRacine", "racineQuotient", "racineDenominateur"] as const));
}

// ============================================================================
// Mathématiques.
// ============================================================================

const t = tx;
const l = lx;

/** Radicande à étudier (coefficients décroissants) — `racineQuotient` : numérateur et dénominateur à part. */
function radicande(e: ExerciceIrr): number[] {
  const d = e.d;
  if (e.forme === "deuxRacines") return d.interieur ? [-1, 0, d.a! * d.a!] : [1, 0, -d.a! * d.a!];
  if (aRacinesEntieres(e)) {
    const a = e.forme === "affineRacine" ? d.p! : d.sg!;
    return [a, -a * (d.r1! + d.r2!), a * d.r1! * d.r2!];
  }
  if (e.forme === "affineRacine") return [d.p!, d.q!, 0];
  if (e.forme === "racineDenominateur") return d.sg! > 0 ? [1, -d.s!, 0] : [-1, d.s!, 0];
  return [];
}
const radL = (e: ExerciceIrr) => polyL(radicande(e));
const numL = (e: ExerciceIrr) => polyL([e.d.a!, e.d.b!]);
const denL = (e: ExerciceIrr) => polyL([e.d.c!, e.d.dd!]);

/** Racines du radicande (ou zéros du numérateur et du dénominateur), triées. */
export function racines(e: ExerciceIrr): number[] {
  const d = e.d;
  if (e.forme === "deuxRacines") return [-d.a!, d.a!];
  if (aRacinesEntieres(e)) return [d.r1!, d.r2!].sort((x, y) => x - y);
  if (e.forme === "affineRacine") return [0, -d.q! / d.p!].sort((x, y) => x - y);
  if (e.forme === "racineDenominateur") return [0, d.s!].sort((x, y) => x - y);
  return [-d.b! / d.a!, -d.dd! / d.c!].sort((x, y) => x - y);
}

export function domaine(e: ExerciceIrr): Ensemble {
  const d = e.d;
  const [r1, r2] = racines(e) as [number, number];
  if (e.forme === "racineQuotient") {
    const zN = -d.b! / d.a!;
    const inclus = (r: number) => Math.abs(r - zN) < 1e-12;
    if (d.a! * d.c! > 0) return normaliser([intervalle(-Infinity, false, r1, inclus(r1)), intervalle(r2, inclus(r2), Infinity, false)]);
    return normaliser([intervalle(r1, inclus(r1), r2, inclus(r2))]);
  }
  const strict = e.forme === "racineDenominateur";
  const p = radicande(e)[0]!;
  if (p > 0) return normaliser([intervalle(-Infinity, false, r1, !strict), intervalle(r2, !strict, Infinity, false)]);
  return normaliser([intervalle(r1, !strict, r2, !strict)]);
}

function fL(e: ExerciceIrr): string {
  const d = e.d;
  if (e.forme === "deuxRacines") return d.interieur ? `\\sqrt{x^2+${d.p}}+\\sqrt{${radL(e)}}` : `\\sqrt{x^2+${d.p}}-\\sqrt{${radL(e)}}`;
  if (e.forme === "affineRacine") return `${polyL([d.n!, d.m!])}+\\sqrt{${radL(e)}}`.replace(/^0\+/, "");
  if (e.forme === "racineQuotient") return `\\sqrt{\\dfrac{${numL(e)}}{${denL(e)}}}`;
  return `\\dfrac{${polyL([-1, d.k!])}}{\\sqrt{${radL(e)}}}`;
}

// ============================================================================
// Options des conditions (la première est la seule juste).
// ============================================================================

function optionsConditions(e: ExerciceIrr): Frag[][] {
  const d = e.d;
  if (e.forme === "deuxRacines")
    return [
      [l(`${radL(e)}\\geq 0`), t(" (l'autre radicande, "), l(`x^2+${d.p}`), t(", est toujours positif)")],
      [l(`${radL(e)}>0`), t(" (l'autre radicande est toujours positif)")],
      [l(`x^2+${d.p}\\geq 0`), t(" seulement")],
      [l(`${radL(e)}\\neq 0`), t(" (l'autre radicande est toujours positif)")],
    ];
  if (e.forme === "affineRacine")
    return [
      [l(`${radL(e)}\\geq 0`)],
      [l(`${radL(e)}>0`)],
      [l(`${fL(e)}\\geq 0`), t(" (toute l'expression)")],
      [l(`${radL(e)}\\geq 0`), t(" et "), l(`${polyL([d.n!, d.m!])}\\geq 0`)],
    ];
  if (e.forme === "racineQuotient")
    return [
      [l(`\\dfrac{${numL(e)}}{${denL(e)}}\\geq 0`), t(" et "), l(`${denL(e)}\\neq 0`)],
      [l(`${numL(e)}\\geq 0`), t(" et "), l(`${denL(e)}>0`)],
      [l(`\\dfrac{${numL(e)}}{${denL(e)}}>0`), t(" seulement")],
      [l(`${numL(e)}\\geq 0`), t(" et "), l(`${denL(e)}\\neq 0`)],
    ];
  return [
    [l(`${radL(e)}>0`)],
    [l(`${radL(e)}\\geq 0`)],
    [l(`${radL(e)}\\neq 0`)],
    [l(`${polyL([-1, d.k!])}\\geq 0`), t(" et "), l(`${radL(e)}>0`)],
  ];
}
const options = (e: ExerciceIrr): OptionEcran[] => {
  const o = optionsConditions(e);
  return e.ordre.map((i) => ({ id: `o${i}`, fragments: o[i]! }));
};

// ============================================================================
// Écrans.
// ============================================================================

const nb = (v: number) => fracL(Math.round(v * 60), 60);
const listeL = (v: number[]) => v.map(nb).join("\\,;\\,");

function consigne(e: ExerciceIrr, p: PhaseIrr): Frag[] {
  if (p === "conditions") return [t("Quelles conditions d'existence faut-il écrire pour f ?")];
  if (p === "racines")
    return e.forme === "racineQuotient"
      ? [t("Donne les valeurs de x qui annulent le numérateur ou le dénominateur.")]
      : [t("Donne les valeurs de x qui annulent "), l(radL(e)), t(".")];
  return [t("Donne le domaine de définition de f.")];
}

function mode(e: ExerciceIrr, p: PhaseIrr): ModeEcran {
  if (p === "conditions") return { type: "choix", options: options(e) };
  if (p === "racines") return { type: "champs", champs: [{ label: "Valeurs qui annulent", labelLatex: "x=", placeholder: "ex : −2 ; 1/2" }] };
  return { type: "champs", champs: [{ label: "Domaine", labelLatex: "\\operatorname{dom}f=", placeholder: "ex : ]−∞ ; −2] ∪ [2 ; +∞[", apercuLatex: apercuEnsemble }] };
}

function diagnostiquer(e: ExerciceIrr, p: PhaseIrr, v: string[]): StatutVerification[] {
  if (p === "conditions") return [st(v[0] === "o0")];
  if (p === "racines") return [statutListe56(v[0] ?? "", racines(e))];
  return [statutEnsemble56(v[0] ?? "", domaine(e))];
}

function piegeIrr(e: ExerciceIrr, p: PhaseIrr, v: string[]): Frag[] | null {
  if (p === "conditions") {
    if (e.forme === "racineQuotient") return [t("On ne sépare pas le quotient. Il est positif ou nul quand le numérateur et le dénominateur ont le même signe : les deux positifs, ou les deux négatifs.")];
    if (e.forme === "racineDenominateur") return [t("La racine est au dénominateur : elle doit exister ET ne pas être nulle, donc le radicande est strictement positif.")];
    if (e.forme === "deuxRacines") return [t("Chaque racine carrée demande un radicande positif ou nul ; "), l(`x^2+${e.d.p}`), t(" l'est toujours.")];
    return [t("Seul le nombre sous la racine doit être positif ou nul ; la partie affine existe pour tout x.")];
  }
  if (p === "racines") {
    const lu = lireListe56(v[0] ?? "");
    if (lu && e.forme === "deuxRacines" && lu.length === 1) return [t("Une équation "), l("x^2=k"), t(" (k > 0) a deux solutions opposées.")];
    if (lu && radicandeSansConstante(e) && !lu.some((x) => Math.abs(x) < 1e-12)) return [t("Mets x en évidence : "), l("x=0"), t(" est une des valeurs.")];
    return null;
  }
  const lu = lireEnsemble(v[0] ?? "");
  if (!lu) return null;
  if (lu.defauts.includes("infiniFerme")) return [t("Le crochet est toujours ouvert du côté de "), l("\\infty"), t(".")];
  const r = racines(e);
  const ferme = (x: number) => lu.ensemble.some((i) => (Math.abs(i.g - x) < 1e-9 && i.gF) || (Math.abs(i.d - x) < 1e-9 && i.dF));
  if (e.forme === "racineDenominateur" && r.some(ferme)) return [t("Condition stricte : les valeurs qui annulent le radicande sont exclues (crochets ouverts).")];
  if (e.forme === "racineQuotient" && ferme(-e.d.dd! / e.d.c!)) return [t("La valeur qui annule le dénominateur est toujours exclue.")];
  return null;
}

function reponseAttendue(e: ExerciceIrr, p: PhaseIrr): Frag[] {
  if (p === "conditions") return optionsConditions(e)[0]!;
  if (p === "racines") return [l(`x=${listeL(racines(e))}`)];
  return [l(`\\operatorname{dom}f=${ensembleL(domaine(e))}`)];
}

function aide1(e: ExerciceIrr, p: PhaseIrr): AideEcran {
  if (p === "conditions") return { texte: [t("Une racine carrée existe si son radicande est positif ou nul ; un dénominateur doit être non nul (cours, point 1).")] };
  if (p === "racines") return { texte: [t(e.forme === "racineQuotient" ? "Résous séparément « numérateur = 0 » et « dénominateur = 0 »." : e.forme === "deuxRacines" ? "Résous « radicande = 0 » : isole x²." : radicandeSansConstante(e) ? "Résous « radicande = 0 » : mets x en évidence." : "Résous « radicande = 0 » : calcule le discriminant Δ.")] };
  return { texte: [t("Fais le tableau de signes avec les valeurs de l'écran précédent, puis garde les x qui vérifient la condition (cours, point 1).")] };
}

function aide2(e: ExerciceIrr, p: PhaseIrr): AideEcran | null {
  const r = racines(e);
  if (p === "conditions")
    return e.forme === "racineQuotient"
      ? { texte: [t("Le quotient doit être positif ou nul, et son dénominateur ne peut pas valoir 0.")] }
      : e.forme === "racineDenominateur"
        ? { texte: [t("Une racine nulle au dénominateur : division par 0.")] }
        : { texte: [t("Quels radicandes peuvent être négatifs ?")] };
  if (p === "racines") return { texte: [t("Il y a deux valeurs.")] };
  const sg = e.forme === "racineQuotient" ? e.d.a! * e.d.c! : radicande(e)[0]!;
  return { texte: [t("Valeurs : "), l(listeL(r)), t(sg > 0 ? ". Le signe est positif à l'extérieur de ces valeurs." : ". Le signe est positif entre ces valeurs.")] };
}

/** Résolution d'un trinôme à racines entières par le discriminant (corrigé). */
function lignesDelta(c: number[], r: number[]) {
  const [a, b, cc] = c as [number, number, number];
  const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);
  const delta = b * b - 4 * a * cc;
  return [
    ligne(`\\Delta=${par(b)}^2-4\\cdot ${par(a)}\\cdot ${par(cc)}=${delta}`, "discriminant"),
    ligne(`x=\\dfrac{${-b}\\pm\\sqrt{${delta}}}{${2 * a}}`),
    ligne(`x=${listeL(r)}`),
  ];
}

function correction(e: ExerciceIrr): EtapeCorrection[] {
  const r = racines(e);
  const lignesRac =
    e.forme === "racineQuotient"
      ? [ligne(`${numL(e)}=0\\iff x=${nb(-e.d.b! / e.d.a!)}`), ligne(`${denL(e)}=0\\iff x=${nb(-e.d.dd! / e.d.c!)}`, "valeur exclue")]
      : e.forme === "deuxRacines"
        ? [ligne(`${radL(e)}=0\\iff x^2=${e.d.a! * e.d.a!}\\iff x=${listeL(r)}`)]
        : radicandeSansConstante(e)
          ? [ligne(`${radL(e)}=x\\left(${polyL(radicande(e).slice(0, 2))}\\right)`, "mise en évidence"), ligne(`x=${listeL(r)}`)]
          : lignesDelta(radicande(e), r);
  const sg = e.forme === "racineQuotient" ? e.d.a! * e.d.c! : radicande(e)[0]!;
  return [
    utilise("a", [t("On écrit une condition par racine carrée (radicande ≥ 0) et par dénominateur (≠ 0) ; une racine au dénominateur donne une condition stricte (cours, point 1).")]),
    resultat("a", reponseAttendue(e, "conditions")),
    calcul("b", lignesRac),
    resultat("b", reponseAttendue(e, "racines")),
    calcul("c", [ligne(`${sg > 0 ? "\\text{positif à l'extérieur de }" : "\\text{positif entre }"}${listeL(r)}`, "tableau de signes (signe du coefficient de x² à l'extérieur des racines)")]),
    resultat("c", reponseAttendue(e, "domaine")),
    piege("c", [t(e.forme === "racineDenominateur" ? "Fermer les crochets aux valeurs qui annulent le radicande : la racine serait nulle au dénominateur." : e.forme === "racineQuotient" ? "Inclure la valeur qui annule le dénominateur." : "Oublier une des deux parties du domaine.")]),
  ];
}

export const DEFINITION_IRR: DefinitionEcrans<ExerciceIrr, PhaseIrr> = {
  phases: () => ["conditions", "racines", "domaine"],
  estChoix: (_e, p) => p === "conditions",
  mode,
  libelle: (_e, p) => ({ conditions: "Conditions d'existence", racines: "Valeurs qui annulent", domaine: "Domaine" })[p],
  consigneGenerale: (e) => [t("On considère la fonction "), l(`f(x)=${fL(e)}`), t(". On cherche son domaine de définition.")],
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeIrr,
  messageIllisible: (_e, p) => (p === "racines" ? "Écris les valeurs séparées par « ; » (par exemple −2 ; 1/2). Cette saisie ne compte pas comme une tentative." : "Ensemble non reconnu : écris par exemple ]−∞ ; −2] ∪ [2 ; +∞[. Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: reponseAttendue,
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
  bonneOption: () => "o0",
  correction,
};

export const adaptateurIrr = adaptateurEcrans56<ExerciceIrr, PhaseIrr>({
  def: DEFINITION_IRR,
  titreDocument: "Domaine de définition — Évaluation",
  nomFichierBase: "domaine-irrationnelles",
  catalogue: CATALOGUE_IRR,
  genererLibre: genererIrr,
  genererVariante: (id) => construireIrr(id.replace("irr-", "") as FormeIrr),
  donneesPapier: (e) => [t("On considère la fonction "), l(`f(x)=${fL(e)}`), t(".")],
  consignePapier: () => [t("Détermine son domaine de définition, en justifiant.")],
  reponseBreve: (e) => reponseAttendue(e, "domaine"),
  critere: (e, p) => (p === "conditions" ? { points: 1, critere: [t("Conditions d'existence : "), ...reponseAttendue(e, "conditions")] } : p === "racines" ? { points: 1, critere: [t("Valeurs qui annulent : "), ...reponseAttendue(e, "racines")] } : { points: 2, critere: [t("Tableau de signes et domaine : "), ...reponseAttendue(e, "domaine")] }),
  erreursFrequentes: (e) => [
    e.forme === "racineDenominateur"
      ? { description: [t("Condition « ≥ 0 » au lieu de « > 0 » pour une racine au dénominateur")], cout: "0,5 pt" }
      : e.forme === "racineQuotient"
        ? { description: [t("Quotient séparé en « numérateur ≥ 0 et dénominateur > 0 »")], cout: "1 pt" }
        : { description: [t("Une seule des deux parties du domaine")], cout: "1 pt" },
  ],
  criteres: () => ({ methode: 1, piege: 0, nombres: 0 }),
  profil: profilIrr,
});

// ============================================================================
// Écran « conditions d'existence » à la façon du professeur (5gen1, `EtapeCEDomaineDefinition`) : expression choisie
// dans une liste + type de condition (≠ 0, ≥ 0, > 0), une ligne par condition. Le papier garde `optionsConditions`.
// ============================================================================

/** Expression proposée dans la liste : condition attendue (`attendu`), facultative (radicande toujours positif,
 * décision A du professeur : l'écrire est juste aussi) ou distracteur (`attendu` absent). */
export interface SlotCEIrr {
  id: string;
  texte: string;
  attendu?: "≠" | "≥" | ">";
  facultatif?: boolean;
}

/** Polynôme en texte brut, comme les listes du professeur (« 2x^2 + 12x + 16 », « x - 6 »). */
const polyTexte = (c: number[]) => polyL(c).replace(/(?<=[^\s(^])([+-])/g, " $1 ");

export function slotsCEIrr(e: ExerciceIrr): SlotCEIrr[] {
  const d = e.d;
  const rad = polyTexte(radicande(e));
  if (e.forme === "deuxRacines")
    return [
      { id: "r2", texte: rad, attendu: "≥" },
      { id: "r1", texte: `x^2 + ${d.p}`, attendu: "≥", facultatif: true },
    ];
  if (e.forme === "affineRacine") {
    const aff = polyTexte([d.n!, d.m!]);
    return [
      { id: "rad", texte: rad, attendu: "≥" },
      { id: "aff", texte: aff },
      { id: "tout", texte: `${aff} + √(${rad})` },
    ];
  }
  if (e.forme === "racineQuotient") {
    const n = polyTexte([d.a!, d.b!]);
    const dd = polyTexte([d.c!, d.dd!]);
    return [
      { id: "quot", texte: `(${n})/(${dd})`, attendu: "≥" },
      { id: "den", texte: dd, attendu: "≠" },
      { id: "num", texte: n },
    ];
  }
  return [
    { id: "rad", texte: rad, attendu: ">" },
    { id: "num", texte: polyTexte([-1, d.k!]) },
  ];
}

/** Même jugement que `verifierCE` (5gen1) : chaque condition attendue sur sa propre ligne, ordre indifférent ; « ≥ » et
 * « ≠ » sur la même expression valent « > » ; une condition facultative peut être écrite (juste) ou omise ; un
 * distracteur ou une condition de trop rend la réponse fausse. */
export function verifierCEIrr(e: ExerciceIrr, reponse: { aucuneCE: true } | { aucuneCE: false; lignes: { slotId: string; symbole: "≠" | "≥" | ">" }[] }): boolean {
  if (reponse.aucuneCE) return false;
  const slots = slotsCEIrr(e);
  const parSlot = new Map<string, string[]>();
  for (const l of reponse.lignes) parSlot.set(l.slotId, [...(parSlot.get(l.slotId) ?? []), l.symbole]);
  for (const [id, symboles] of parSlot) {
    const slot = slots.find((s) => s.id === id);
    if (!slot?.attendu) return false;
    const distincts = new Set(symboles);
    const effectif = symboles.length === 1 ? symboles[0] : symboles.length === 2 && distincts.has("≥") && distincts.has("≠") ? ">" : null;
    if (effectif !== slot.attendu) return false;
  }
  return slots.every((s) => !s.attendu || s.facultatif || parSlot.has(s.id));
}
