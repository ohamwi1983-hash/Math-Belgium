import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import type { EtapeV, OptionsDefinition, SaisieEtape } from "../communVectorielle/etapes";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { V3 } from "./index";
import { colineaires, comps, cross, dot, estNul, FIN, lireNombreV, maxAbs, proche, sub, v3 } from "./index";
import type { Affine } from "./lineaire";
import { latexEcrit, lireAffine, lireEquation, proportionnelles } from "./lineaire";

/**
 * Étapes en données des générateurs 56gen153–56gen164 : le socle `communVectorielle/etapes.ts` (triplet, nombres, exact,
 * existence, liste, choix, désignation — INCHANGÉ, appelé tel quel) + les saisies propres à la géométrie analytique :
 *
 * - `equation` : une équation du premier degré (plan « 2x − 3y + z = 5 », condition « 3m − 2 = 0 », relation en λ et μ)
 *   tapée librement, jugée À UN FACTEUR NON NUL PRÈS (une équation de plan n'est pas unique, manuel synth. 12), aperçu
 *   KaTeX de ce qui est tapé ;
 * - `droiteCart` : équations cartésiennes d'une droite = DEUX équations (un champ chacune : « (x − 2)/3 = (y + 1)/2 »,
 *   « x = 2 »…) ; chacune juste si son plan contient la droite, les deux non proportionnelles ;
 * - `parametriques` : x =, y =, z = en fonction de λ (un champ par coordonnée) ; juste pour N'IMPORTE QUEL point de la
 *   droite et N'IMPORTE QUEL vecteur directeur (multiple non nul) ; `parametriquesPlan` : λ et μ, point du plan et deux
 *   vecteurs directeurs non colinéaires ;
 * - `direction` : un vecteur directeur ⁄ normal (trois champs côte à côte), juste pour tout multiple non nul ;
 * - `pointDe` : les coordonnées d'UN point d'un ensemble (droite, plan) — tout point qui convient est juste.
 *
 * Façon du professeur (`.claude/rules/saisie-reponses.md`) : étiquette KaTeX à gauche (« π ≡ », « x = »), « ex : … » hors
 * tirages, frappe jamais bloquée, illisible SANS tentative au gabarit « … non reconnue : écris …, par exemple … ».
 */

export type Eq = { coef: number[]; d: number };

export type SaisieA =
  | SaisieEtape
  | {
      type: "equation";
      /** Variables canoniques (« x », « y », « z » ; « m » ; « λ », « μ »). */
      vars: string[];
      label: string;
      labelLatex: string;
      placeholder: string;
      attendu: Eq;
      /** Erreurs typiques : équation fausse reconnue (à un facteur près) → message. */
      leurres?: [Eq, string][];
      illisible: string;
      /** Message propre d'une équation fausse (après les leurres). */
      cible?: (eq: Eq) => string | null;
    }
  | {
      /** Expression du premier degré (coordonnée en fonction de λ, produit scalaire en fonction de m), comparée
       * coefficient par coefficient. `unParametre` : le paramètre peut s'appeler λ, k, t… (un seul). */
      type: "affine";
      vars: string[];
      label: string;
      labelLatex: string;
      placeholder: string;
      attendu: Affine;
      illisible: string;
      unParametre?: boolean;
      leurres?: [Affine, string][];
    }
  | { type: "droiteCart"; A: V3; u: V3; placeholders: [string, string] }
  | { type: "parametriques"; A: V3; u: V3; placeholders: [string, string, string] }
  | { type: "parametriquesPlan"; A: V3; n: V3; placeholders: [string, string, string] }
  | { type: "direction"; indice: string; nom: string; attendu: V3; nature: "directeur" | "normal"; placeholder: string; leurres?: [V3, string][] }
  | { type: "pointDe"; indice: string; nom: string; placeholder: string; test: (p: V3) => boolean; ensemble: string; cible?: (p: V3) => string | null };

export interface EtapeA extends Omit<EtapeV, "saisie"> {
  saisie: SaisieA;
}

const XYZ = ["x", "y", "z"];
/** Paramètres reconnus dans les équations paramétriques (λ se tape l, lambda ou k, t…). */
export const PARAMS = ["λ", "μ", "θ", "k", "t", "r", "s"];
export const AIDE_LAMBDA = "Saisie : λ s'écrit l (ou lambda), μ s'écrit mu ; k ou t conviennent aussi.";
export const AIDE_LAMBDA_SEUL = "Saisie : λ s'écrit l (ou lambda) ; k ou t conviennent aussi.";

const nouveau = (s: SaisieA): boolean => ["affine", "equation", "droiteCart", "parametriques", "parametriquesPlan", "direction", "pointDe"].includes(s.type);

export const ILLISIBLE_A = {
  plan: (ex: string) => `Équation non reconnue : écris une équation en x, y et z avec un seul signe « = », par exemple ${ex}.${FIN}`,
  droite: (ex: string) => `Équation non reconnue : écris une équation en x, y et z avec un seul signe « = », par exemple ${ex} (une équation par case).${FIN}`,
  param: (ex: string) => `Expression non reconnue : écris la coordonnée en fonction de λ, par exemple ${ex} (λ s'écrit l ou lambda).${FIN}`,
  paramPlan: (ex: string) => `Expression non reconnue : écris la coordonnée en fonction de λ et de μ, par exemple ${ex} (λ s'écrit l, μ s'écrit mu).${FIN}`,
  composante: `Nombre non reconnu : écris chaque composante dans sa case, par exemple −4, 1,5 ou 13/7.${FIN}`,
  coordonnee: `Nombre non reconnu : écris chaque coordonnée dans sa case, par exemple −3, 2,5 ou 13/7.${FIN}`,
};

/* ------------------------------------------------------------------------------------------------
 * Lecture des saisies propres
 * ---------------------------------------------------------------------------------------------- */

function lireParam(valeurs: string[], n: number): { P: V3; w: V3[]; noms: string[] } | null {
  const a: Affine[] = [];
  for (let i = 0; i < 3; i++) {
    const r = lireAffine(valeurs[i] ?? "", PARAMS);
    if (!r) return null;
    a.push(r);
  }
  const noms = [...new Set(a.flatMap((x) => Object.entries(x.coef).filter(([, v]) => Math.abs(v) > 1e-12).map(([k]) => k)))];
  const ordre = PARAMS.filter((p) => noms.includes(p));
  const w = ordre.map((p) => v3(a[0].coef[p] ?? 0, a[1].coef[p] ?? 0, a[2].coef[p] ?? 0));
  void n;
  return { P: v3(a[0].c, a[1].c, a[2].c), w, noms: ordre };
}

function lireTriplet3(valeurs: string[]): V3 | null {
  const t = [0, 1, 2].map((i) => lireNombreV(valeurs[i] ?? ""));
  return t.some((x) => x === null) ? null : v3(t[0]!, t[1]!, t[2]!);
}

/** Expression lue ; avec `unParametre`, le paramètre (λ, k, t…) est renommé en celui de l'attendu. */
function lireAffineA(s: { vars: string[]; unParametre?: boolean; attendu: Affine }, texte: string): Affine | null {
  const a = lireAffine(texte, s.vars, ["x", "y", "z", "m"]);
  if (!a || !s.unParametre) return a;
  const noms = Object.keys(a.coef).filter((k) => Math.abs(a.coef[k]) > 1e-12);
  if (noms.length > 1) return { coef: { ...a.coef, "\u0003plusieurs": 1 }, c: a.c };
  const cible = Object.keys(s.attendu.coef)[0] ?? "λ";
  return { coef: noms.length ? { [cible]: a.coef[noms[0]] } : {}, c: a.c };
}
function memeAffine(a: Affine, b: Affine): boolean {
  if (!proche(a.c, b.c)) return false;
  const noms = new Set([...Object.keys(a.coef), ...Object.keys(b.coef)]);
  return [...noms].every((n) => proche(a.coef[n] ?? 0, b.coef[n] ?? 0));
}

/** Plan d'une équation lue (n = coefficients de x, y, z). */
const planDe = (eq: Eq) => ({ n: v3(eq.coef[0], eq.coef[1], eq.coef[2]), d: eq.d });
const contientDroite = (eq: Eq, A: V3, u: V3) => {
  const p = planDe(eq);
  return !estNul(p.n) && Math.abs(dot(p.n, u)) < 1e-9 && Math.abs(dot(p.n, A) - p.d) < 1e-9 * Math.max(1, Math.abs(p.d));
};

function diagnostiquerA(s: SaisieA, v: string[]): StatutVerification[] {
  switch (s.type) {
    case "equation": {
      const eq = lireEquation(v[0] ?? "", s.vars);
      if (!eq) return ["parse_error"];
      return [proportionnelles(eq, s.attendu) ? "correct" : "not_equivalent"];
    }
    case "affine": {
      const a = lireAffineA(s, v[0] ?? "");
      if (!a) return ["parse_error"];
      return [memeAffine(a, s.attendu) ? "correct" : "not_equivalent"];
    }
    case "droiteCart": {
      const eqs = [0, 1].map((i) => lireEquation(v[i] ?? "", XYZ));
      if (eqs.some((e) => !e)) return eqs.map((e) => (e ? "correct" : "parse_error"));
      const st: StatutVerification[] = eqs.map((e) => (contientDroite(e!, s.A, s.u) ? "correct" : "not_equivalent"));
      if (st[0] === "correct" && st[1] === "correct" && colineaires(planDe(eqs[0]!).n, planDe(eqs[1]!).n)) st[1] = "not_equivalent";
      return st;
    }
    case "parametriques": {
      const r = lireParam(v, 1);
      if (!r) return [0, 1, 2].map((i) => (lireAffine(v[i] ?? "", PARAMS) ? "correct" : "parse_error"));
      const ok = r.noms.length === 1 && !estNul(r.w[0]) && colineaires(r.w[0], s.u) && colineaires(sub(r.P, s.A), s.u);
      if (ok) return ["correct", "correct", "correct"];
      // Champ par champ quand on peut comparer à l'écriture attendue (même point, même vecteur) : sinon tout est faux.
      if (r.noms.length === 1) {
        const P = comps(r.P);
        const w = comps(r.w[0]);
        const A = comps(s.A);
        const u = comps(s.u);
        const memePoint = P.every((c, i) => proche(c, A[i]));
        const memeVect = w.every((c, i) => proche(c, u[i]));
        if (memePoint || memeVect) return [0, 1, 2].map((i) => (proche(P[i], A[i]) && proche(w[i], u[i]) ? "correct" : "not_equivalent"));
      }
      return ["not_equivalent", "not_equivalent", "not_equivalent"];
    }
    case "parametriquesPlan": {
      const r = lireParam(v, 2);
      if (!r) return [0, 1, 2].map((i) => (lireAffine(v[i] ?? "", PARAMS) ? "correct" : "parse_error"));
      const ok = r.noms.length === 2 && r.w.every((w) => !estNul(w) && Math.abs(dot(w, s.n)) < 1e-9) && !colineaires(r.w[0], r.w[1]) && Math.abs(dot(sub(r.P, s.A), s.n)) < 1e-9;
      return ok ? ["correct", "correct", "correct"] : ["not_equivalent", "not_equivalent", "not_equivalent"];
    }
    case "direction": {
      const w = lireTriplet3(v);
      if (!w) return [0, 1, 2].map((i) => (lireNombreV(v[i] ?? "") === null ? "parse_error" : "correct"));
      const ok = !estNul(w) && colineaires(w, s.attendu);
      if (ok) return ["correct", "correct", "correct"];
      const a = comps(s.attendu);
      return comps(w).map((c, i) => (proche(c, a[i]) ? "correct" : "not_equivalent"));
    }
    case "pointDe": {
      const p = lireTriplet3(v);
      if (!p) return [0, 1, 2].map((i) => (lireNombreV(v[i] ?? "") === null ? "parse_error" : "correct"));
      const ok = s.test(p);
      return ok ? ["correct", "correct", "correct"] : ["not_equivalent", "not_equivalent", "not_equivalent"];
    }
    default:
      return [];
  }
}

function piegeA(s: SaisieA, v: string[]): Frag[] | null {
  if (diagnostiquerA(s, v).every((x) => x === "correct")) return null;
  switch (s.type) {
    case "affine": {
      const a = lireAffineA(s, v[0] ?? "");
      if (!a) return null;
      for (const [x, m] of s.leurres ?? []) if (memeAffine(a, x) && !memeAffine(x, s.attendu)) return [tx(m)];
      return null;
    }
    case "equation": {
      const eq = lireEquation(v[0] ?? "", s.vars);
      if (!eq) return null;
      for (const [l, m] of s.leurres ?? []) if (proportionnelles(eq, l) && !proportionnelles(l, s.attendu)) return [tx(m)];
      if (eq.coef.every((c) => Math.abs(c) < 1e-12)) return [tx("Ton équation ne contient plus d'inconnue : ce n'est l'équation d'aucun plan.")];
      if (s.vars.length === 3 && colineaires(v3(eq.coef[0], eq.coef[1], eq.coef[2]), v3(s.attendu.coef[0], s.attendu.coef[1], s.attendu.coef[2])))
        return [tx("Les coefficients de x, y et z conviennent, mais pas le second membre : vérifie qu'un point connu du plan vérifie ton équation.")];
      const m = s.cible?.(eq);
      return m ? [tx(m)] : null;
    }
    case "droiteCart": {
      const eqs = [0, 1].map((i) => lireEquation(v[i] ?? "", XYZ));
      if (eqs.some((e) => !e)) return null;
      const st = eqs.map((e) => contientDroite(e!, s.A, s.u));
      if (st[0] && st[1]) return [tx("Tes deux équations décrivent le même plan : une droite est l'intersection de deux plans différents (des équations non proportionnelles).")];
      const faux = eqs.find((e) => !contientDroite(e!, s.A, s.u))!;
      const p = planDe(faux);
      if (estNul(p.n)) return [tx("Une de tes équations ne contient plus d'inconnue.")];
      if (Math.abs(dot(p.n, s.u)) < 1e-9) return [tx("Une de tes équations est bien celle d'un plan parallèle à la droite, mais le point donné ne la vérifie pas : vérifie les signes (x − 2 pour le point d'abscisse 2).")];
      if (Math.abs(dot(p.n, s.A) - p.d) < 1e-9) return [tx("Le point vérifie ton équation, mais pas les autres points de la droite : les dénominateurs sont les composantes du vecteur directeur, dans le bon ordre (x avec la 1re, y avec la 2e, z avec la 3e).")];
      return [tx("Une de tes équations n'est pas vérifiée par les points de la droite : remplace x, y et z par les coordonnées du point donné pour contrôler.")];
    }
    case "parametriques": {
      const r = lireParam(v, 1);
      if (!r) return null;
      if (r.noms.length === 0) return [tx("Le paramètre λ n'apparaît pas : avec des nombres seuls, on décrit un point, pas une droite.")];
      if (r.noms.length > 1) return [tx("Une droite n'a qu'un paramètre : le même λ dans les trois équations.")];
      if (!colineaires(r.w[0], s.u)) {
        if (maxAbs(sub(r.P, s.u)) < 1e-9 && maxAbs(sub(r.w[0], s.A)) < 1e-9) return [tx("Le point et le vecteur directeur sont échangés : les nombres seuls sont les coordonnées du point, les coefficients de λ les composantes du vecteur.")];
        return [tx("Les coefficients de λ doivent être les composantes d'un vecteur directeur de la droite (ou d'un multiple) : vérifie-les.")];
      }
      return [tx("Les coefficients de λ conviennent, mais le point (les nombres seuls) n'est pas sur la droite : vérifie les signes.")];
    }
    case "parametriquesPlan": {
      const r = lireParam(v, 2);
      if (!r) return null;
      if (r.noms.length !== 2) return [tx("Un plan a deux paramètres (λ et μ), un pour chaque vecteur directeur.")];
      if (r.w.some((w) => Math.abs(dot(w, s.n)) > 1e-9)) return [tx("Les coefficients de λ et de μ doivent être les composantes de deux vecteurs directeurs du plan : vérifie-les.")];
      if (colineaires(r.w[0], r.w[1])) return [tx("Tes deux vecteurs directeurs sont parallèles : il en faut deux non parallèles.")];
      return [tx("Les vecteurs conviennent, mais le point (les nombres seuls) n'est pas dans le plan : vérifie les signes.")];
    }
    case "direction": {
      const w = lireTriplet3(v);
      if (!w) return null;
      if (estNul(w)) return [tx("Le vecteur nul n'est le vecteur directeur ni le vecteur normal de rien.")];
      for (const [x, m] of s.leurres ?? []) if (colineaires(w, x) && !colineaires(x, s.attendu)) return [tx(m)];
      return null;
    }
    case "pointDe": {
      const p = lireTriplet3(v);
      if (!p) return null;
      const m = s.cible?.(p);
      return m ? [tx(m)] : [tx(`Ce point n'appartient pas à ${s.ensemble} : remplace x, y et z par ses coordonnées pour contrôler.`)];
    }
    default:
      return null;
  }
}

function modeA(s: SaisieA): ModeEcran {
  switch (s.type) {
    case "affine":
      return { type: "champs", champs: [{ label: s.label, labelLatex: s.labelLatex, placeholder: s.placeholder, apercuLatex: (t) => latexEcrit(t, s.vars), ...(s.unParametre ? { aideSaisie: AIDE_LAMBDA_SEUL } : {}) }] };
    case "equation":
      return { type: "champs", champs: [{ label: s.label, labelLatex: s.labelLatex, placeholder: s.placeholder, apercuLatex: (t) => latexEcrit(t, s.vars) }] };
    case "droiteCart":
      return {
        type: "champs",
        champs: s.placeholders.map((ph, i): ChampEcran => ({ label: `Équation ${i + 1} de la droite`, labelLatex: `\\text{(${i + 1})}`, placeholder: ph, apercuLatex: (t) => latexEcrit(t, XYZ) })),
      };
    case "parametriques":
    case "parametriquesPlan":
      return {
        type: "champs",
        champs: XYZ.map(
          (a, i): ChampEcran => ({
            label: `${a} en fonction ${s.type === "parametriques" ? "de λ" : "de λ et μ"}`,
            labelLatex: `${a}=`,
            placeholder: s.placeholders[i],
            apercuLatex: (t) => {
              const r = latexEcrit(t.replace(/^\s*[xyz]\s*=/i, ""), PARAMS);
              return r ? `${a}=${r}` : null;
            },
            ...(i === 2 ? { aideSaisie: s.type === "parametriques" ? AIDE_LAMBDA_SEUL : AIDE_LAMBDA } : {}),
          }),
        ),
      };
    case "direction":
    case "pointDe":
      return {
        type: "champs",
        enLigne: true,
        champs: XYZ.map((a) => ({
          label: `${s.type === "pointDe" ? (a === "x" ? "Abscisse" : a === "y" ? "Ordonnée" : "Cote") : `Composante ${a}`} de ${s.nom}`,
          labelLatex: `${a}_{${s.indice}}=`,
          placeholder: s.placeholder,
        })),
      };
    default:
      return { type: "champs", champs: [] };
  }
}

function illisibleA(s: SaisieA): string {
  const ex = (p: string) => p.replace(/^ex : /, "");
  switch (s.type) {
    case "affine":
    case "equation":
      return s.illisible;
    case "droiteCart":
      return ILLISIBLE_A.droite(ex(s.placeholders[0]));
    case "parametriques":
      return ILLISIBLE_A.param("7 − 13λ");
    case "parametriquesPlan":
      return ILLISIBLE_A.paramPlan("7 + 13λ − 2μ");
    case "direction":
      return ILLISIBLE_A.composante;
    case "pointDe":
      return ILLISIBLE_A.coordonnee;
    default:
      return "";
  }
}

export interface OptionsDefinitionA<E> {
  etapes: (e: E) => EtapeA[];
  consigneGenerale: (e: E) => Frag[];
  figure?: (e: E) => string | null;
  apercuEnonce?: (e: E) => Frag[];
}

/** `DefinitionEcrans` du socle : les saisies du socle vectoriel passent par `definitionEtapes` (inchangé), les saisies
 * propres par les fonctions ci-dessus. Mêmes étapes pour l'écran, le `?code=`, le papier et le corrigé. */
export function definitionEtapesA<E extends object>(o: OptionsDefinitionA<E>): DefinitionEcrans<E, string> {
  const base = definitionEtapes<E>(o as unknown as OptionsDefinition<E>);
  const CACHE = new WeakMap<object, EtapeA[]>();
  const etapes = (e: E): EtapeA[] => {
    let r = CACHE.get(e);
    if (!r) {
      r = o.etapes(e);
      CACHE.set(e, r);
    }
    return r;
  };
  const et = (e: E, p: string): EtapeA => etapes(e).find((x) => x.id === p) ?? etapes(e)[0];
  const neuf = (e: E, p: string) => nouveau(et(e, p).saisie);
  return {
    ...base,
    phases: (e) => etapes(e).map((x) => x.id),
    estChoix: (e, p) => et(e, p).saisie.type === "choix",
    mode: (e, p) => (neuf(e, p) ? modeA(et(e, p).saisie) : base.mode(e, p)),
    libelle: (e, p) => et(e, p).libelle,
    consigne: (e, p) => et(e, p).consigne,
    consigneEcran: (e, p) => et(e, p).consigneEcran ?? et(e, p).consigne,
    aide1: (e, p): AideEcran => et(e, p).aide1,
    aide2: (e, p) => et(e, p).aide2,
    approchee: (e, p, v) => (neuf(e, p) ? null : (base.approchee?.(e, p, v) ?? null)),
    diagnostiquer: (e, p, v) => (neuf(e, p) ? diagnostiquerA(et(e, p).saisie, v) : base.diagnostiquer(e, p, v)),
    piege: (e, p, v) => (neuf(e, p) ? piegeA(et(e, p).saisie, v) : base.piege(e, p, v)),
    messageIllisible: (e, p) => (neuf(e, p) ? illisibleA(et(e, p).saisie) : base.messageIllisible(e, p)),
    reponseAttendue: (e, p) => et(e, p).reponse,
    recap: (e, p) => et(e, p).recap,
    figure: (e, p) => (et(e, p).saisie.type === "designation" ? null : (o.figure?.(e) ?? null)),
    correction: (e) => base.correction(e) as EtapeCorrection[],
  };
}

/** Raccourci : la croix pour un vecteur normal de deux vecteurs (aides ⁄ corrigés). */
export const normaleCroix = cross;
