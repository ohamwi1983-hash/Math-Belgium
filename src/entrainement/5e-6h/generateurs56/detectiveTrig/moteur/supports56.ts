import type { FragmentConsigne, LigneCalcul } from "../../../../export/genererFeuilleExercices";
import { ligne } from "../../../../export/corrigeTableau";
import type {
  AngleAssocie,
  DonneesDetectiveTrig,
  ErreurAssocies,
  ErreurCercle,
  ErreurSon,
  ErreurTangente,
  ExerciceAssocies,
  ExerciceCercle,
  ExerciceSon,
  ExerciceTangente,
  IdDescriptionTrig,
  LeurreTrig,
  ResultatDetectiveTrig,
} from "../core/detectiveTrig.types";
import { choisir, cosExact, ensembleLatex, exactDepuisValeur, mul, neg, piLatex, piTexte, rat, ratLatex, reduirePiPi, sinExact, sub, tanExact, val, valeursDans02, type Rat, type ValeurExacte } from "../../../../5e-4h/moteur5e/trigExact";

/**
 * 56gen40 (5e (6h)) — les quatre supports AJOUTÉS EN FIN de catalogue du détective d'erreurs (copie de 5gen50) :
 * - « cercle » (point 5) : mesure principale de x = (p + 2k)π, puis conversion en degrés ; erreurs : multiple
 *   IMPAIR de π retiré (ligne 1), mesure laissée hors de ]−π ; π] (ligne 2), π rad converti en 360° (ligne 3) ;
 * - « associes » (point 6) : valeur exacte de sin, cos ou tan de π − a, π + a ou 2π − a ; erreurs : décomposition
 *   fausse (ligne 1), signe de la formule de l'angle associé (ligne 2), valeur de la table confondue (ligne 4) ;
 * - « tangente » (point 7) : asymptotes de tan(ωx) dans [0 ; 2π[ ; erreurs : période 2π (ligne 1), asymptotes
 *   prises en u = kπ (zéros, ligne 2), kπ non divisé par ω (ligne 3) ;
 * - « son » (point 11) : période en ms → fréquence → longueur d'onde (v = 344 m/s) ; erreurs : ms mal converties
 *   (ligne 1), f = T (ligne 2), λ = v · f (ligne 3).
 * Le TYPE D'ERREUR est tiré AVANT les nombres (verdict des écrans 1 et 2) ; l'erreur se voit toujours (résultat de
 * la copie ≠ bon résultat, contrôlé par tirages). Une seule source pour l'écran, le papier et le corrigé.
 */

type Fragments = FragmentConsigne[];
const t = (valeur: string): FragmentConsigne => ({ type: "texte", valeur });
const l = (valeur: string): FragmentConsigne => ({ type: "latex", valeur });

export type Support56 = ExerciceCercle | ExerciceAssocies | ExerciceTangente | ExerciceSon;
export const VARIANTES_56 = ["cercle", "associes", "tangente", "son"] as const;

export function estSupport56(e: DonneesDetectiveTrig): e is Support56 {
  return (VARIANTES_56 as readonly string[]).includes(e.variante);
}

/** Nombre décimal en LaTeX : virgule, espace fine des milliers dès 10 000. */
export function nb(x: number): string {
  const r = Math.round(x * 1e6) / 1e6;
  const [i, d] = Math.abs(r).toString().split(".");
  const ent = i!.length > 4 ? i!.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") : i!;
  return `${r < 0 ? "-" : ""}${ent}${d ? `{,}${d}` : ""}`;
}
const nbT = (x: number) => nb(x).replace("{,}", ",").replace(/\\,/g, " ").replace("-", "−");
const par = (s: string) => (s.startsWith("-") ? `\\left(${s}\\right)` : s);
const plusPi = (c: Rat) => (c.n < 0 ? `- ${piLatex(neg(c))}` : `+ ${piLatex(c)}`);

/** « \dfrac{k\pi}{3} », « k\pi », « 2k\pi », « \dfrac{2k\pi}{3} » : le terme k·p·π. */
export function kTerme(p: Rat): string {
  const n = p.n === 1 ? "k\\pi" : `${p.n}k\\pi`;
  return p.d === 1 ? n : `\\dfrac{${n}}{${p.d}}`;
}

// ---------------------------------------------------------------------------------------------
// Tirage
// ---------------------------------------------------------------------------------------------

const PRINCIPALES = [rat(1, 6), rat(1, 4), rat(1, 3), rat(1, 2), rat(2, 3), rat(3, 4), rat(5, 6), rat(1, 12), rat(5, 12), rat(7, 12), rat(11, 12)];

function tirerCercle(type: ErreurCercle): ExerciceCercle {
  const p0 = choisir(PRINCIPALES);
  const p = type === "horsIntervalle" ? neg(p0) : Math.random() < 0.5 ? neg(p0) : p0;
  const k = choisir(type === "horsIntervalle" ? [-3, -2, -1, 2, 3] : [-3, -2, -1, 1, 2, 3]);
  return { variante: "cercle", type, x: rat(p.n + 2 * k * p.d, p.d) };
}

const ASSOCIES: AngleAssocie[] = ["piMoins", "piPlus", "deuxPiMoins"];
/** Signe de f(angle associé) / f(a). */
const SIGNE: Record<"sin" | "cos" | "tan", Record<AngleAssocie, 1 | -1>> = {
  sin: { piMoins: 1, piPlus: -1, deuxPiMoins: -1 },
  cos: { piMoins: -1, piPlus: -1, deuxPiMoins: 1 },
  tan: { piMoins: -1, piPlus: 1, deuxPiMoins: -1 },
};

function tirerAssocies(type: ErreurAssocies): ExerciceAssocies {
  for (;;) {
    const fn = choisir(["sin", "cos", "tan"] as const);
    const associe = choisir(ASSOCIES);
    const a = choisir(type === "tableConfondue" ? [rat(1, 6), rat(1, 3)] : [rat(1, 6), rat(1, 4), rat(1, 3)]);
    let associeCopie = associe;
    if (type === "decomposition") {
      const autres = ASSOCIES.filter((x) => x !== associe && SIGNE[fn][x] !== SIGNE[fn][associe]);
      if (autres.length === 0) continue;
      associeCopie = choisir(autres);
    }
    const e: ExerciceAssocies = { variante: "associes", type, fn, associe, a, associeCopie };
    if (Math.abs(valeurAssocies(e, true) - valeurAssocies(e, false)) > 1e-9) return e;
  }
}

function tirerTangente(type: ErreurTangente): ExerciceTangente {
  return { variante: "tangente", type, omega: choisir([2, 3, 4]) };
}

const PERIODES_MS = [1, 1.25, 2, 2.5, 4, 5, 8];
function tirerSon(type: ErreurSon): ExerciceSon {
  return { variante: "son", type, T: choisir(PERIODES_MS) };
}

export function tirerSupport56(variante: (typeof VARIANTES_56)[number]): Support56 {
  switch (variante) {
    case "cercle":
      return tirerCercle(choisir(["kPi", "horsIntervalle", "piTour"] as const));
    case "associes":
      return tirerAssocies(choisir(["decomposition", "signeAssocie", "tableConfondue"] as const));
    case "tangente":
      return tirerTangente(choisir(["periodeTanAsym", "racinesAsymptotes", "periodeNonDiviseeTan"] as const));
    case "son":
      return tirerSon(choisir(["conversionMs", "frequenceEgaleT", "lambdaFV"] as const));
  }
}

export const LEURRES_56: Record<ErreurCercle | ErreurAssocies | ErreurTangente | ErreurSon, LeurreTrig[]> = {
  kPi: ["tourEnDegres", "diviserParDeuxPi", "ajouterPi"],
  horsIntervalle: ["principalePositive", "principaleDemi", "principaleDegres"],
  piTour: ["conversionInverseDeg", "degresSansPi", "radianTour"],
  decomposition: ["referenceDegres", "referenceNegative", "referenceDouble"],
  signeAssocie: ["associeToujoursMoins", "associeEchange", "associeQuart"],
  tableConfondue: ["tableDegres", "tableArrondie", "tableNegative"],
  periodeTanAsym: ["tanNonPeriodique", "tanPeriodeDemi", "tanPeriodeOmega"],
  racinesAsymptotes: ["asymTanUn", "asymCosUn", "asymAucune"],
  periodeNonDiviseeTan: ["nonDiviseDepart", "multiplieOmega", "diviseDeux"],
  conversionMs: ["msMinute", "msMille", "msHeure"],
  frequenceEgaleT: ["freqDeuxPi", "freqProduit", "freqVitesse"],
  lambdaFV: ["lambdaT", "lambdaVsurT", "lambdaFsurV"],
};

// ---------------------------------------------------------------------------------------------
// Calculs (justes et ceux de la copie)
// ---------------------------------------------------------------------------------------------

// --- cercle ---
export const principale = (e: ExerciceCercle) => reduirePiPi(e.x);
/** Mesure « principale » écrite par la copie (ligne 2). */
export function principaleCopie(e: ExerciceCercle): Rat {
  const p = principale(e);
  if (e.type === "kPi") return val(p) > 0 ? sub(p, rat(1)) : sub(p, rat(-1));
  if (e.type === "horsIntervalle") return sub(p, rat(-2));
  return p;
}
const degres = (c: Rat, tour = 180) => val(c) * tour;

// --- associés ---
export function angleAssocie(associe: AngleAssocie, a: Rat): Rat {
  return associe === "piMoins" ? sub(rat(1), a) : associe === "piPlus" ? sub(rat(1), neg(a)) : sub(rat(2), a);
}
export function formeLatex(associe: AngleAssocie, a: Rat): string {
  return associe === "piMoins" ? `\\pi - ${piLatex(a)}` : associe === "piPlus" ? `\\pi + ${piLatex(a)}` : `2\\pi - ${piLatex(a)}`;
}
const formeSymbolique = (associe: AngleAssocie) => (associe === "piMoins" ? "\\pi - a" : associe === "piPlus" ? "\\pi + a" : "2\\pi - a");
export function formule(associe: AngleAssocie, fn: "sin" | "cos" | "tan", signe: number): string {
  return `\\${fn}(${formeSymbolique(associe)}) = ${signe < 0 ? "-" : ""}\\${fn} a`;
}
function table(fn: "sin" | "cos" | "tan", c: Rat): ValeurExacte {
  return fn === "sin" ? sinExact(c) : fn === "cos" ? cosExact(c) : tanExact(c)!;
}
/** Valeur lue par erreur dans la table : sinus ↔ cosinus, tangente de l'angle complémentaire. */
function tableConfondue(fn: "sin" | "cos" | "tan", a: Rat): ValeurExacte {
  return fn === "sin" ? cosExact(a) : fn === "cos" ? sinExact(a) : tanExact(sub(rat(1, 2), a))!;
}
export const xAssocies = (e: ExerciceAssocies) => angleAssocie(e.associe, e.a);
export function signeCopie(e: ExerciceAssocies): number {
  return e.type === "signeAssocie" ? -SIGNE[e.fn][e.associe] : SIGNE[e.fn][e.associeCopie];
}
export function valeurAssocies(e: ExerciceAssocies, copie: boolean): number {
  if (!copie) return SIGNE[e.fn][e.associe] * table(e.fn, e.a).valeur;
  return signeCopie(e) * (e.type === "tableConfondue" ? tableConfondue(e.fn, e.a) : table(e.fn, e.a)).valeur;
}
const exact = (v: number) => exactDepuisValeur(v)!.latex;

// --- tangente ---
export interface CalculTangente {
  periodeU: 1 | 2;
  /** Départ (coefficient de π) et pas des asymptotes en x. */
  depart: Rat;
  pas: Rat;
  solutions: Rat[];
}
export function calculTangente(e: ExerciceTangente, copie: boolean): CalculTangente {
  const w = e.omega;
  let periodeU: 1 | 2 = 1;
  let depart = rat(1, 2 * w);
  let pas = rat(1, w);
  if (copie && e.type === "periodeTanAsym") {
    periodeU = 2;
    pas = rat(2, w);
  }
  if (copie && e.type === "racinesAsymptotes") depart = rat(0);
  if (copie && e.type === "periodeNonDiviseeTan") pas = rat(1);
  return { periodeU, depart, pas, solutions: valeursDans02(depart, pas) };
}

// --- son ---
export interface CalculSon {
  Ts: number;
  f: number;
  lambda: number;
}
export function calculSon(e: ExerciceSon, copie: boolean): CalculSon {
  const Ts = copie && e.type === "conversionMs" ? e.T / 100 : e.T / 1000;
  const f = copie && e.type === "frequenceEgaleT" ? Ts : 1 / Ts;
  const lambda = copie && e.type === "lambdaFV" ? 344 * f : 344 / f;
  return { Ts, f, lambda };
}

// ---------------------------------------------------------------------------------------------
// Copie, ligne fausse, résultat
// ---------------------------------------------------------------------------------------------

export function copieSupport56(e: Support56): Fragments[] {
  switch (e.variante) {
    case "cercle": {
      const pC = principaleCopie(e);
      const tour = e.type === "piTour" ? 360 : 180;
      const d = degres(pC, tour);
      return [
        [l(`x = ${piLatex(e.x)} = ${piLatex(pC)} ${plusPi(sub(e.x, pC))}`)],
        [t("Mesure principale : "), l(`x_0 = ${piLatex(pC)}`), t(".")],
        [l(`x_0 = ${par(ratLatex(pC))} \\times ${tour}^\\circ = ${nb(d)}^\\circ`)],
        [t("La mesure principale de x vaut "), l(`${nb(d)}^\\circ`), t(".")],
      ];
    }
    case "associes": {
      const x = xAssocies(e);
      const s = signeCopie(e);
      const fn = `\\${e.fn}`;
      return [
        [l(`x = ${piLatex(x)} = ${formeLatex(e.associeCopie, e.a)}`)],
        [t("Formule de l'angle associé : "), l(formule(e.associeCopie, e.fn, s)), t(".")],
        [l(`${fn}\\left(${piLatex(x)}\\right) = ${s < 0 ? "-" : ""}${fn}\\left(${piLatex(e.a)}\\right)`)],
        [l(`${fn}\\left(${piLatex(x)}\\right) = ${exact(valeurAssocies(e, true))}`)],
      ];
    }
    case "tangente": {
      const c = calculTangente(e, true);
      const famU = e.type === "racinesAsymptotes" ? "k\\pi" : c.periodeU === 2 ? "\\dfrac{\\pi}{2} + 2k\\pi" : "\\dfrac{\\pi}{2} + k\\pi";
      const famX = c.depart.n === 0 ? `x = ${kTerme(c.pas)}` : `x = ${piLatex(c.depart)} + ${kTerme(c.pas)}`;
      return [
        [t("La fonction tangente a pour période "), l(c.periodeU === 2 ? "2\\pi" : "\\pi"), t(".")],
        e.type === "racinesAsymptotes" ? [l("\\tan u"), t(" n'existe pas quand "), l("\\sin u = 0"), t(" : "), l(`u = ${famU}`), t(".")] : [l("\\tan u"), t(" n'existe pas quand "), l("\\cos u = 0"), t(" : "), l(`u = ${famU}`), t(".")],
        [l(`${e.omega}x = ${famU} \\iff ${famX}`)],
        [t("Dans "), l("[0\\,;\\,2\\pi["), t(" : "), l(`S = ${ensembleLatex(c.solutions)}`), t(".")],
      ];
    }
    case "son": {
      const c = calculSon(e, true);
      return [
        [l(`T = ${nb(e.T)}\\ \\text{ms} = ${nb(c.Ts)}\\ \\text{s}`)],
        e.type === "frequenceEgaleT" ? [l(`f = T = ${nb(c.f)}\\ \\text{Hz}`)] : [l(`f = \\dfrac{1}{T} = \\dfrac{1}{${nb(c.Ts)}} = ${nb(c.f)}\\ \\text{Hz}`)],
        e.type === "lambdaFV" ? [l(`\\lambda = v \\cdot f = 344 \\times ${nb(c.f)} = ${nb(c.lambda)}\\ \\text{m}`)] : [l(`\\lambda = \\dfrac{v}{f} = \\dfrac{344}{${nb(c.f)}} = ${nb(c.lambda)}\\ \\text{m}`)],
        [t("La longueur d'onde du son vaut "), l(`${nb(c.lambda)}\\ \\text{m}`), t(".")],
      ];
    }
  }
}

export function indiceSupport56(e: Support56): number {
  switch (e.type) {
    case "kPi":
    case "decomposition":
    case "periodeTanAsym":
    case "conversionMs":
      return 0;
    case "horsIntervalle":
    case "signeAssocie":
    case "racinesAsymptotes":
    case "frequenceEgaleT":
      return 1;
    case "piTour":
    case "periodeNonDiviseeTan":
    case "lambdaFV":
      return 2;
    case "tableConfondue":
      return 3;
  }
}

export function resultatSupport56(e: Support56, copie: boolean): ResultatDetectiveTrig {
  switch (e.variante) {
    case "cercle": {
      const d = degres(copie ? principaleCopie(e) : principale(e), copie && e.type === "piTour" ? 360 : 180);
      return { genre: "valeur", valeur: d, latex: `${nb(d)}^\\circ` };
    }
    case "associes": {
      const v = valeurAssocies(e, copie);
      return { genre: "valeur", valeur: v, latex: exact(v) };
    }
    case "tangente":
      return { genre: "ensemble", angles: calculTangente(e, copie).solutions };
    case "son": {
      const v = calculSon(e, copie).lambda;
      return { genre: "valeur", valeur: v, latex: `${nb(v)}\\ \\text{m}` };
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Textes (énoncé, réponse, champ, consignes)
// ---------------------------------------------------------------------------------------------

export function sectionSupport56(e: Support56): number {
  return e.variante === "cercle" ? 5 : e.variante === "associes" ? 6 : e.variante === "tangente" ? 7 : 11;
}

export function enonceSupport56(e: Support56): Fragments {
  switch (e.variante) {
    case "cercle":
      return [t("L'élève doit donner la mesure principale de l'angle "), l(`x = ${piLatex(e.x)}`), t(" (dans "), l("]-\\pi\\,;\\pi]"), t("), puis l'écrire en degrés.")];
    case "associes":
      return [t("L'élève doit calculer la valeur exacte de "), l(`\\${e.fn}\\left(${piLatex(xAssocies(e))}\\right)`), t(" à l'aide d'un angle associé.")];
    case "tangente":
      return [t("On donne "), l(`f(x) = \\tan(${e.omega}x)`), t(". L'élève doit trouver les abscisses des asymptotes verticales de la courbe de "), l("f"), t(" dans "), l("[0\\,;\\,2\\pi["), t(".")];
    case "son":
      return [t(`Un son pur a une période de ${nbT(e.T)} ms. L'élève doit calculer sa longueur d'onde, sachant que le son se propage à 344 m/s.`)];
  }
}

export function reponseSupport56(e: Support56, r: ResultatDetectiveTrig): Fragments {
  switch (e.variante) {
    case "cercle":
      return [l(`x_0 = ${piLatex(principale(e))}`), t(", soit "), l(r.genre === "valeur" ? r.latex : "")];
    case "associes":
      return [l(`\\${e.fn}\\left(${piLatex(xAssocies(e))}\\right) = ${r.genre === "valeur" ? r.latex : ""}`)];
    case "tangente":
      return [t("Asymptotes : "), l(`x \\in ${r.genre === "ensemble" ? ensembleLatex(r.angles) : ""}`)];
    case "son":
      return [l(`\\lambda = ${r.genre === "valeur" ? r.latex : ""}`)];
  }
}

export function prefixeSupport56(e: Support56): string {
  switch (e.variante) {
    case "cercle":
      return "x₀ =";
    case "associes":
      return `${e.fn}(${piTexte(xAssocies(e))}) =`;
    case "tangente":
      return "x ∈";
    case "son":
      return "λ =";
  }
}

export function suffixeSupport56(e: Support56): string | undefined {
  return e.variante === "cercle" ? "°" : e.variante === "son" ? "m" : undefined;
}

export function aideSaisieSupport56(e: Support56): string {
  switch (e.variante) {
    case "cercle":
      return "Écris la mesure principale en degrés, par exemple −30 ou 150.";
    case "associes":
      return "Écris la valeur exacte, par exemple −√3/2 (ou -sqrt(3)/2) ou √3.";
    case "tangente":
      return "Écris chaque abscisse dans sa case (+ Ajouter une solution), par exemple π/4 (ou pi/4).";
    case "son":
      return "Écris la longueur d'onde en mètres, par exemple 0,86.";
  }
}

export function precisionSupport56(e: Support56): Fragments {
  switch (e.variante) {
    case "cercle":
      return [t(" : la mesure principale de x, en degrés.")];
    case "associes":
      return [t(" : la valeur exacte demandée.")];
    case "tangente":
      return [t(" : les abscisses de toutes les asymptotes dans "), l("[0\\,;\\,2\\pi["), t(", séparées par « ; ».")];
    case "son":
      return [t(" : la longueur d'onde, en mètres.")];
  }
}

// ---------------------------------------------------------------------------------------------
// Descriptions d'erreur (écran 2), nom de l'erreur
// ---------------------------------------------------------------------------------------------

/** `null` : identifiant d'un support d'origine (traité par `formatDetectiveTrig.ts`). */
export function descriptionSupport56(id: IdDescriptionTrig, e: DonneesDetectiveTrig): Fragments | null {
  const w = e.variante === "tangente" ? e.omega : 2;
  switch (id) {
    // --- cercle ---
    case "kPi":
      return [t("On ne peut retirer que des tours entiers, des multiples de "), l("2\\pi"), t(". Retirer un multiple impair de "), l("\\pi"), t(" mène au point diamétralement opposé.")];
    case "tourEnDegres":
      return [t("Il fallait retirer des multiples de 360, car un tour mesure 360.")];
    case "diviserParDeuxPi":
      return [t("Il fallait diviser "), l("x"), t(" par "), l("2\\pi"), t(" au lieu de retirer des tours.")];
    case "ajouterPi":
      return [t("Il fallait ajouter "), l("\\pi"), t(" pour obtenir un angle positif.")];
    case "horsIntervalle": {
      const pC = e.variante === "cercle" ? principaleCopie(e) : rat(0);
      return [t("La mesure principale est dans "), l("]-\\pi\\,;\\pi]"), t(" : "), l(piLatex(pC)), t(" dépasse "), l("\\pi"), t(", il fallait encore retirer "), l("2\\pi"), t(".")];
    }
    case "principalePositive":
      return [t("Une mesure principale est toujours positive : il fallait garder un angle de "), l("[0\\,;2\\pi["), t(".")];
    case "principaleDemi":
      return [t("La mesure principale doit être dans "), l("\\left]-\\dfrac{\\pi}{2}\\,;\\dfrac{\\pi}{2}\\right]"), t(".")];
    case "principaleDegres":
      return [t("La mesure principale doit être écrite en degrés dès cette ligne.")];
    case "piTour":
      return [t("Pour passer en degrés, "), l("\\pi"), t(" rad vaut "), l("180^\\circ"), t(" (un demi-tour), pas "), l("360^\\circ"), t(".")];
    case "conversionInverseDeg":
      return [t("Pour passer en degrés, on multiplie par "), l("\\dfrac{\\pi}{180}"), t(".")];
    case "degresSansPi":
      return [t("Il fallait multiplier l'angle par 180 en gardant "), l("\\pi"), t(".")];
    case "radianTour":
      return [t("Un radian vaut "), l("360^\\circ"), t(".")];
    // --- associés ---
    case "decomposition": {
      if (e.variante !== "associes") return [];
      return [t("La décomposition est fausse : "), l(`${formeLatex(e.associeCopie, e.a)} = ${piLatex(angleAssocie(e.associeCopie, e.a))}`), t(", pas "), l(piLatex(xAssocies(e))), t(". Il fallait écrire "), l(`${piLatex(xAssocies(e))} = ${formeLatex(e.associe, e.a)}`), t(".")];
    }
    case "referenceDegres":
      return [t("L'angle de référence doit être écrit en degrés pour utiliser la table.")];
    case "referenceNegative":
      return [t("L'angle de référence doit être négatif.")];
    case "referenceDouble":
      return [t("Il fallait prendre comme angle de référence le double de "), l(e.variante === "associes" ? piLatex(e.a) : "a"), t(".")];
    case "signeAssocie": {
      if (e.variante !== "associes") return [];
      return [t("La formule de l'angle associé est fausse : "), l(formule(e.associe, e.fn, SIGNE[e.fn][e.associe])), t(". La copie a changé le signe.")];
    }
    case "associeToujoursMoins":
      return [t("Un angle associé change toujours le signe du sinus, du cosinus et de la tangente.")];
    case "associeEchange":
      return [t("Un angle associé échange toujours le sinus et le cosinus.")];
    case "associeQuart":
      return [t("Les formules des angles associés ne valent que pour "), l("a = \\dfrac{\\pi}{4}"), t(".")];
    case "tableConfondue": {
      if (e.variante !== "associes") return [];
      const juste = table(e.fn, e.a).latex;
      const faux = tableConfondue(e.fn, e.a).latex;
      const fin: Fragments = e.fn === "tan" ? [t(" (c'est la tangente de "), l(piLatex(sub(rat(1, 2), e.a))), t(").")] : [t(e.fn === "sin" ? " (c'est la valeur du cosinus)." : " (c'est la valeur du sinus).")];
      return [t("La valeur de la table est fausse : "), l(`\\${e.fn}\\left(${piLatex(e.a)}\\right) = ${juste}`), t(", pas "), l(faux), ...fin];
    }
    case "tableDegres":
      return [t("La table ne donne des valeurs exactes que pour des angles écrits en degrés.")];
    case "tableArrondie":
      return [t("Il fallait donner une valeur arrondie, lue à la calculatrice.")];
    case "tableNegative":
      return [t("Les valeurs de la table sont toujours négatives pour ces angles.")];
    // --- tangente ---
    case "periodeTanAsym":
      return [t("La tangente a pour période "), l("\\pi"), t(", pas "), l("2\\pi"), t(" : ses asymptotes reviennent tous les "), l("\\pi"), t(" en "), l("u"), t(".")];
    case "tanNonPeriodique":
      return [t("La fonction tangente n'est pas périodique.")];
    case "tanPeriodeDemi":
      return [t("La tangente a pour période "), l("\\dfrac{\\pi}{2}"), t(".")];
    case "tanPeriodeOmega":
      return [t("La période de la tangente vaut "), l(`${w}\\pi`), t(".")];
    case "racinesAsymptotes":
      return [l("\\tan u"), t(" n'existe pas quand "), l("\\cos u = 0"), t(", c'est-à-dire pour "), l("u = \\dfrac{\\pi}{2} + k\\pi"), t(". En "), l("u = k\\pi"), t(", c'est "), l("\\sin u"), t(" qui est nul : ce sont les zéros de la tangente.")];
    case "asymTanUn":
      return [l("\\tan u"), t(" n'existe pas quand "), l("\\tan u = 1"), t(".")];
    case "asymCosUn":
      return [l("\\tan u"), t(" n'existe pas quand "), l("\\cos u = 1"), t(", c'est-à-dire pour "), l("u = 2k\\pi"), t(".")];
    case "asymAucune":
      return [t("La courbe de la tangente n'a aucune asymptote.")];
    case "periodeNonDiviseeTan":
      return [t("Pour isoler "), l("x"), t(", on divise tout par "), l(`${w}`), t(", y compris "), l("k\\pi"), t(" : "), l(`+ ${kTerme(rat(1, w))}`), t(", et non "), l("+ k\\pi"), t(".")];
    case "nonDiviseDepart":
      return [t("Il ne fallait pas diviser "), l("\\dfrac{\\pi}{2}"), t(" par "), l(`${w}`), t(".")];
    case "multiplieOmega":
      return [t("Il fallait multiplier par "), l(`${w}`), t(" au lieu de diviser.")];
    case "diviseDeux":
      return [t("Il fallait écrire "), l("+ 2k\\pi"), t(" : la période double quand on divise.")];
    // --- son ---
    case "conversionMs": {
      const T = e.variante === "son" ? e.T : 1;
      return [t("Une milliseconde vaut un millième de seconde : "), l(`${nb(T)}\\ \\text{ms} = ${nb(T / 1000)}\\ \\text{s}`), t(", et non "), l(`${nb(T / 100)}\\ \\text{s}`), t(".")];
    }
    case "msMinute":
      return [t("Une milliseconde vaut un millième de minute.")];
    case "msMille":
      return [t("Pour passer des millisecondes aux secondes, on multiplie par 1 000.")];
    case "msHeure":
      return [t("Il fallait convertir la période en heures.")];
    case "frequenceEgaleT":
      return [t("La fréquence est l'inverse de la période : "), l("f = \\dfrac{1}{T}"), t(", et non "), l("f = T"), t(".")];
    case "freqDeuxPi":
      return [t("La fréquence vaut "), l("f = \\dfrac{2\\pi}{T}"), t(".")];
    case "freqProduit":
      return [t("La fréquence vaut "), l("f = 2\\pi T"), t(".")];
    case "freqVitesse":
      return [t("La fréquence vaut "), l("f = v \\cdot T"), t(".")];
    case "lambdaFV":
      return [t("La longueur d'onde est la distance parcourue pendant une période : "), l("\\lambda = v \\cdot T = \\dfrac{v}{f}"), t(", et non "), l("v \\cdot f"), t(".")];
    case "lambdaT":
      return [t("La longueur d'onde est égale à la période : "), l("\\lambda = T"), t(".")];
    case "lambdaVsurT":
      return [t("La longueur d'onde vaut "), l("\\lambda = \\dfrac{v}{T}"), t(".")];
    case "lambdaFsurV":
      return [t("La longueur d'onde vaut "), l("\\lambda = \\dfrac{f}{v}"), t(".")];
    default:
      return null;
  }
}

export function nomErreurSupport56(e: Support56): string {
  switch (e.type) {
    case "kPi":
      return "multiple impair de π retiré au lieu de tours entiers";
    case "horsIntervalle":
      return "mesure principale laissée hors de ]−π ; π]";
    case "piTour":
      return "π rad converti en 360° au lieu de 180°";
    case "decomposition":
      return "angle mal décomposé avec l'angle de référence";
    case "signeAssocie":
      return "signe de la formule de l'angle associé changé";
    case "tableConfondue":
      return e.variante === "associes" && e.fn === "tan" ? "tangente de l'angle complémentaire lue dans la table" : "sinus et cosinus échangés dans la table";
    case "periodeTanAsym":
      return "période 2π au lieu de π pour la tangente";
    case "racinesAsymptotes":
      return "asymptotes confondues avec les zéros de la tangente";
    case "periodeNonDiviseeTan":
      return "kπ non divisé par le coefficient de x";
    case "conversionMs":
      return "millisecondes mal converties en secondes";
    case "frequenceEgaleT":
      return "fréquence prise égale à la période";
    case "lambdaFV":
      return "longueur d'onde calculée par v · f au lieu de v / f";
  }
}

// ---------------------------------------------------------------------------------------------
// Aides
// ---------------------------------------------------------------------------------------------

export function reglesSupport56(e: Support56): Fragments {
  switch (e.variante) {
    case "cercle":
      return [t("Règles utilisées : "), l("x"), t(" et "), l("x + 2k\\pi"), t(" ont le même point image ; la mesure principale est dans "), l("]-\\pi\\,;\\pi]"), t(" ; "), l("\\pi\\ \\text{rad} = 180^\\circ"), t(".")];
    case "associes":
      return [t("Règles utilisées : on écrit l'angle avec un angle de référence a ("), l("\\pi - a"), t(", "), l("\\pi + a"), t(" ou "), l("2\\pi - a"), t("), on applique la formule de l'angle associé, puis on lit la table des valeurs.")];
    case "tangente":
      return [t("Règles utilisées : la tangente a pour période "), l("\\pi"), t(" ; "), l("\\tan u"), t(" n'existe pas quand "), l("\\cos u = 0"), t(" ; on isole "), l("x"), t(" en divisant tout par le coefficient de "), l("x"), t(".")];
    case "son":
      return [t("Règles utilisées : "), l("1\\ \\text{ms} = 0{,}001\\ \\text{s}"), t(", "), l("f = \\dfrac{1}{T}"), t(" et "), l("\\lambda = v \\cdot T = \\dfrac{v}{f}"), t(".")];
  }
}

export function regleLigneSupport56(e: Support56): Fragments {
  switch (e.type) {
    case "kPi":
      return [t("Rappel : on retire ou on ajoute des tours entiers, "), l("2k\\pi"), t(".")];
    case "horsIntervalle":
      return [t("Rappel : la mesure principale vérifie "), l("-\\pi < x_0 \\leq \\pi"), t(".")];
    case "piTour":
      return [t("Rappel : "), l("\\pi\\ \\text{rad} = 180^\\circ"), t(".")];
    case "decomposition":
      return [t("Rappel : vérifie l'égalité de la ligne en calculant son membre de droite.")];
    case "signeAssocie":
      return [t("Rappel : place "), l("a"), t(" et l'angle associé sur le cercle, puis compare le signe de leurs coordonnées.")];
    case "tableConfondue":
      return [t("Rappel : relis la table des valeurs remarquables pour l'angle de référence.")];
    case "periodeTanAsym":
      return [t("Rappel : "), l("\\tan(u + \\pi) = \\tan u"), t(".")];
    case "racinesAsymptotes":
      return [t("Rappel : "), l("\\tan u = \\dfrac{\\sin u}{\\cos u}"), t(" n'existe pas quand le dénominateur est nul.")];
    case "periodeNonDiviseeTan":
      return [t("Rappel : pour isoler "), l("x"), t(", on divise chaque terme par le coefficient de "), l("x"), t(".")];
    case "conversionMs":
      return [t("Rappel : "), l("1\\ \\text{ms} = 0{,}001\\ \\text{s}"), t(".")];
    case "frequenceEgaleT":
      return [t("Rappel : "), l("f = \\dfrac{1}{T}"), t(".")];
    case "lambdaFV":
      return [t("Rappel : "), l("\\lambda = v \\cdot T"), t(".")];
  }
}

export function aidesCorrectionSupport56(e: Support56): Fragments[] {
  switch (e.variante) {
    case "cercle": {
      const p = principale(e);
      return [
        [t("Mesure principale (cours, point 5) : retire des tours entiers "), l("2\\pi"), t(" jusqu'à tomber dans "), l("]-\\pi\\,;\\pi]"), t(", puis remplace "), l("\\pi"), t(" par "), l("180^\\circ"), t(".")],
        [t("Ici "), l(`${piLatex(e.x)} = ${piLatex(p)} ${plusPi(sub(e.x, p))}`), t(" : il reste à convertir "), l(piLatex(p)), t(" en degrés.")],
      ];
    }
    case "associes":
      return [
        [t("Angles associés (cours, point 6) : écris l'angle avec un angle de référence "), l("a"), t(", applique la formule de l'angle associé, puis lis la table.")],
        [t("Ici "), l(`${piLatex(xAssocies(e))} = ${formeLatex(e.associe, e.a)}`), t(" et "), l(formule(e.associe, e.fn, SIGNE[e.fn][e.associe])), t(".")],
      ];
    case "tangente":
      return [
        [t("Asymptotes de la tangente (cours, point 7) : "), l("u = \\dfrac{\\pi}{2} + k\\pi"), t(", avec "), l(`u = ${e.omega}x`), t(" ; divise tout par "), l(`${e.omega}`), t(".")],
        [t("Ici "), l(`x = ${piLatex(rat(1, 2 * e.omega))} + ${kTerme(rat(1, e.omega))}`), t(" : garde les valeurs de "), l("[0\\,;\\,2\\pi["), t(".")],
      ];
    case "son": {
      const c = calculSon(e, false);
      return [
        [t("Le son (cours, point 11) : "), l("f = \\dfrac{1}{T}"), t(" avec "), l("T"), t(" en secondes, puis "), l("\\lambda = \\dfrac{v}{f}"), t(".")],
        [t("Ici "), l(`T = ${nb(c.Ts)}\\ \\text{s}`), t(" et "), l(`f = ${nb(c.f)}\\ \\text{Hz}`), t(" : il reste à calculer "), l("\\lambda"), t(".")],
      ];
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Corrigé « comme au tableau »
// ---------------------------------------------------------------------------------------------

export function controleSupport56(e: Support56): LigneCalcul[] {
  const n = indiceSupport56(e) + 1;
  const copie = `ligne ${n} de la copie`;
  switch (e.variante) {
    case "cercle": {
      const pC = principaleCopie(e);
      const p = principale(e);
      if (e.type === "kPi") return [ligne(`${piLatex(e.x)} - ${par(piLatex(pC))} = ${piLatex(sub(e.x, pC))}`, `${copie} : un nombre impair de π`), ligne(`${piLatex(sub(e.x, pC))} \\neq 2k\\pi`, "ce n'est pas un nombre entier de tours")];
      if (e.type === "horsIntervalle") return [ligne(`${piLatex(pC)} > \\pi`, `${copie} : hors de ]−π ; π]`)];
      return [ligne(`\\pi\\ \\text{rad} = 180^\\circ`, "conversion du cours"), ligne(`${par(ratLatex(p))} \\times 180^\\circ \\neq ${par(ratLatex(p))} \\times 360^\\circ`, copie)];
    }
    case "associes": {
      const s = SIGNE[e.fn][e.associe];
      if (e.type === "decomposition") {
        const xC = angleAssocie(e.associeCopie, e.a);
        return [ligne(`${formeLatex(e.associeCopie, e.a)} = ${piLatex(xC)}`, `on calcule le membre de droite de la ${copie}`), ligne(`${piLatex(xC)} \\neq ${piLatex(xAssocies(e))}`, "l'égalité est fausse")];
      }
      if (e.type === "signeAssocie") return [ligne(formule(e.associe, e.fn, s), "formule du cours (symétrie sur le cercle)"), ligne(formule(e.associe, e.fn, -s), `${copie} : le signe est changé`)];
      return [ligne(`\\${e.fn}\\left(${piLatex(e.a)}\\right) = ${table(e.fn, e.a).latex}`, "table des valeurs remarquables"), ligne(`${table(e.fn, e.a).latex} \\neq ${tableConfondue(e.fn, e.a).latex}`, copie)];
    }
    case "tangente": {
      if (e.type === "periodeTanAsym") return [ligne("\\tan(u + \\pi) = \\tan u", "la tangente se répète tous les π"), ligne("\\pi \\neq 2\\pi", copie)];
      if (e.type === "racinesAsymptotes") return [ligne("\\cos 0 = 1 \\neq 0", "u = 0 est de la forme kπ"), ligne("\\tan 0 = 0", "en u = kπ, la tangente existe : ce sont ses zéros")];
      const x1 = sub(rat(1, 2 * e.omega), neg(rat(1, e.omega)));
      const u1 = mul(rat(e.omega), x1);
      return [ligne(`${e.omega} \\times ${piLatex(x1)} = ${piLatex(u1)}`, "avec k = 1 dans le bon résultat"), ligne(`\\cos\\left(${piLatex(u1)}\\right) = 0`, `asymptote perdue par la ${copie}`)];
    }
    case "son": {
      const c = calculSon(e, false);
      const cc = calculSon(e, true);
      if (e.type === "conversionMs") return [ligne(`${nb(e.T)}\\ \\text{ms} = ${nb(e.T)} \\times 0{,}001\\ \\text{s} = ${nb(c.Ts)}\\ \\text{s}`, "1 ms = 0,001 s"), ligne(`${nb(c.Ts)} \\neq ${nb(cc.Ts)}`, copie)];
      if (e.type === "frequenceEgaleT") return [ligne(`f = \\dfrac{1}{${nb(c.Ts)}} = ${nb(c.f)}`, "la fréquence est l'inverse de la période"), ligne(`${nb(c.f)} \\neq ${nb(cc.f)}`, copie)];
      return [ligne(`\\lambda = 344 \\times ${nb(c.Ts)} = ${nb(c.lambda)}`, "distance parcourue en une période"), ligne(`${nb(c.lambda)} \\neq ${nb(cc.lambda)}`, copie)];
    }
  }
}

export function resolutionSupport56(e: Support56): LigneCalcul[] {
  switch (e.variante) {
    case "cercle": {
      const p = principale(e);
      return [
        ligne(`x = ${piLatex(e.x)} = ${piLatex(p)} ${plusPi(sub(e.x, p))}`, "on retire des tours entiers"),
        ligne(`x_0 = ${piLatex(p)}`, "dans ]−π ; π]"),
        ligne(`x_0 = ${par(ratLatex(p))} \\times 180^\\circ`, "π rad = 180°"),
        ligne(`= ${nb(degres(p))}^\\circ`),
      ];
    }
    case "associes": {
      const x = xAssocies(e);
      const s = SIGNE[e.fn][e.associe];
      return [
        ligne(`${piLatex(x)} = ${formeLatex(e.associe, e.a)}`, [l(`a = ${piLatex(e.a)}`)]),
        ligne(formule(e.associe, e.fn, s), "formule de l'angle associé"),
        ligne(`\\${e.fn}\\left(${piLatex(x)}\\right) = ${s < 0 ? "-" : ""}\\${e.fn}\\left(${piLatex(e.a)}\\right)`),
        ligne(`= ${exact(valeurAssocies(e, false))}`, "table des valeurs remarquables"),
      ];
    }
    case "tangente": {
      const c = calculTangente(e, false);
      return [
        ligne("u = \\dfrac{\\pi}{2} + k\\pi", [f2("\\cos u = 0")]),
        ligne(`${e.omega}x = \\dfrac{\\pi}{2} + k\\pi`, [l(`u = ${e.omega}x`)]),
        ligne(`x = ${piLatex(c.depart)} + ${kTerme(c.pas)}`, `on divise tout par ${e.omega}`),
        ...c.solutions.map((s) => ligne(`x = ${piLatex(s)}`, "dans [0 ; 2π[")),
      ];
    }
    case "son": {
      const c = calculSon(e, false);
      return [
        ligne(`T = ${nb(e.T)}\\ \\text{ms} = ${nb(c.Ts)}\\ \\text{s}`, "1 ms = 0,001 s"),
        ligne(`f = \\dfrac{1}{${nb(c.Ts)}} = ${nb(c.f)}\\ \\text{Hz}`, [f2("f = \\dfrac{1}{T}")]),
        ligne(`\\lambda = \\dfrac{344}{${nb(c.f)}} = ${nb(c.lambda)}\\ \\text{m}`, [f2("\\lambda = \\dfrac{v}{f}")]),
      ];
    }
  }
}
function f2(s: string): FragmentConsigne {
  return l(s);
}

export function verificationSupport56(e: Support56): Fragments {
  switch (e.variante) {
    case "cercle": {
      const p = principale(e);
      return [t("Retour en radians : "), l(`${par(nb(degres(p)))} \\times \\dfrac{\\pi}{180} = ${piLatex(p)}`), t(", et "), l(`-\\pi < ${piLatex(p)} \\leq \\pi`), t(".")];
    }
    case "associes": {
      const v = valeurAssocies(e, false);
      return [t("À la calculatrice (mode radian) : "), l(`\\${e.fn}\\left(${piLatex(xAssocies(e))}\\right) \\approx ${nb(Math.round(v * 10000) / 10000)}`), t(", la valeur approchée de "), l(exact(v)), t(".")];
    }
    case "tangente": {
      const c = calculTangente(e, false);
      return [t("Pour "), l(`x = ${piLatex(c.solutions[0]!)}`), t(" : "), l(`${e.omega}x = \\dfrac{\\pi}{2}`), t(", où le cosinus est nul ; deux asymptotes voisines sont distantes de "), l(`\\dfrac{\\pi}{${e.omega}}`), t(", la période de "), l("f"), t(".")];
    }
    case "son": {
      const c = calculSon(e, false);
      return [t("Autre calcul : "), l(`\\lambda = v \\cdot T = 344 \\times ${nb(c.Ts)} = ${nb(c.lambda)}`), t(" m.")];
    }
  }
}

export function utiliseSupport56(e: Support56, s: number): Fragments {
  switch (e.variante) {
    case "cercle":
      return [t(`Mesure principale (cours, point ${s}) : `), l("x"), t(" et "), l("x + 2k\\pi"), t(" désignent le même point ; on garde la mesure de "), l("]-\\pi\\,;\\pi]"), t(", puis "), l("\\pi\\ \\text{rad} = 180^\\circ"), t(".")];
    case "associes":
      return [t(`Angles associés (cours, point ${s}) : on écrit l'angle avec un angle de référence. On applique la formule de l'angle associé, puis on lit la table des valeurs remarquables.`)];
    case "tangente":
      return [t(`Asymptotes de la tangente (cours, point ${s}) : `), l("\\tan u"), t(" n'existe pas quand "), l("u = \\dfrac{\\pi}{2} + k\\pi"), t(" ; on isole "), l("x"), t(" en divisant tout par le coefficient de "), l("x"), t(".")];
    case "son":
      return [t(`Le son (cours, point ${s}) : `), l("f = \\dfrac{1}{T}"), t(" (T en secondes) et "), l("\\lambda = \\dfrac{v}{f}"), t(", avec "), l("v = 344\\ \\text{m/s}"), t(".")];
  }
}
