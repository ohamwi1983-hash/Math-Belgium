import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lireValeur } from "../../../../5e-4h/moteur5e/lectureValeurTrigo";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { contientPi, lireNombre, lireRadians, nbL, sansPrefixe } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceAA, Fn } from "../index";
import { angleAssocie, regle, valeurFn } from "../index";
import { appelL, bonneOption, estChoix, mode, termeL } from "../ui/format";
import type { PhaseAA } from "../ui/format";

/**
 * Couche B — vérification de `56gen45`. Angle de référence et valeur exacte lus par l'évaluateur du
 * chapitre (π, √, fractions) et comparés à 10⁻⁹ ; valeur décimale approchée : message sans tentative.
 * Expression simplifiée : « a » remplacé par quatre valeurs (0,37 ; 1,13 ; 2,29 ; −0,8), comparée à
 * cs·sin a + cc·cos a ; une autre lettre que a = illisible ; juste mais encore écrite avec π : à reprendre.
 */

type E = ExerciceAA;
type P = PhaseAA;
const EPS = 1e-9;
const POINTS_TEST = [0.37, 1.13, 2.29, -0.8];

/** Valeur de l'expression tapée pour a donné ; `null` si illisible. */
export function evaluerExpressionA(texte: string, a: number): number | null {
  let t = normaliserSigneMoins(sansPrefixe(texte)).toLowerCase().trim();
  if (t === "") return null;
  if (/[b-hj-oq-zàâçéèêëîïôûù]/.test(t.replace(/sin|cos|tan|pi/g, ""))) return null;
  const val = `(${a})`;
  t = t.replace(/(sin|cos|tan)\s*a(?![a-z])/g, `$1${val}`).replace(/(?<![a-z])a(?![a-z])/g, val);
  return lireValeur(t);
}

function lireExpression(texte: string): number[] | null {
  const v = POINTS_TEST.map((a) => evaluerExpressionA(texte, a));
  return v.some((x) => x === null) ? null : (v as number[]);
}

const attenduExpression = (cs: number, cc: number) => POINTS_TEST.map((a) => cs * Math.sin(a) + cc * Math.cos(a));
const memesValeurs = (u: number[], v: number[]) => u.every((x, i) => Math.abs(x - v[i]) < 1e-7);

export function valeurRef(e: E): number {
  return e.variante === "valeurExacte" ? (e.ref.n / e.ref.d) * Math.PI : NaN;
}

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  if (e.variante === "valeurExacte") {
    const v = p === "reference" ? lireRadians(brut) : lireNombre(brut);
    if (v === null) return ["parse_error"];
    const c = p === "reference" ? valeurRef(e) : e.valeur;
    return [Math.abs(v - c) < EPS ? "correct" : "not_equivalent"];
  }
  if (e.variante === "simplifier") {
    const v = lireExpression(brut);
    if (v === null) return ["parse_error"];
    return [memesValeurs(v, attenduExpression(e.cs, e.cc)) ? "correct" : "not_equivalent"];
  }
  return ["parse_error"];
}

export function aReprendre(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (e.variante !== "simplifier" || p !== "resultat") return null;
  const brut = valeurs[0] ?? "";
  if (!contientPi(brut)) return null;
  const v = lireExpression(brut);
  if (v && memesValeurs(v, attenduExpression(e.cs, e.cc))) return [tx("C'est juste, mais pas encore simplifié : écris "), lx("E"), tx(" avec "), lx("\\sin a"), tx(" et "), lx("\\cos a"), tx(" seulement, sans "), lx("\\pi"), tx(". Cette saisie ne compte pas comme une tentative.")];
  return null;
}

export function approchee(e: E, p: P, valeurs: string[]): string | null {
  if (e.variante !== "valeurExacte" || (p !== "reference" && p !== "valeur")) return null;
  const brut = valeurs[0] ?? "";
  const v = p === "reference" ? lireRadians(brut) : lireNombre(brut);
  if (v === null || diagnostiquer(e, p, valeurs)[0] === "correct") return null;
  const c = p === "reference" ? valeurRef(e) : e.valeur;
  if (p === "reference" && !contientPi(brut) && Math.abs(v - c) < 0.01) return "C'est une valeur approchée : écris l'angle exact avec π (par exemple π/4). Cette saisie ne compte pas comme une tentative.";
  if (p === "valeur" && !/√|sqrt|racine/i.test(brut) && Math.abs(v - c) < 0.01) return "C'est une valeur approchée : donne la valeur exacte (avec √ si besoin). Cette saisie ne compte pas comme une tentative.";
  return null;
}

/** Comparaison numérique d'une égalité pour a = π/6 (message des vrai ou faux). */
function controleNumerique(fn: Fn, assoc: Parameters<typeof angleAssocie>[0], droite: { fn: Fn; signe: number }): Frag[] {
  const a = Math.PI / 6;
  const g = valeurFn(fn, angleAssocie(assoc, a));
  const d = droite.signe * valeurFn(droite.fn, a);
  return [tx("Essaie "), lx("a=\\dfrac{\\pi}{6}"), tx(" : "), lx(`${appelL(fn, assoc).replace(/a\b/, "\\tfrac{\\pi}{6}")}\\approx ${nbL(g, 3)}`), tx(" et "), lx(`${termeL({ fn: droite.fn, signe: droite.signe as 1 | -1 }).replace(/ a$/, "\\tfrac{\\pi}{6}")}\\approx ${nbL(d, 3)}`), tx(".")];
}

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  switch (e.variante) {
    case "vraiFaux": {
      const it = e.items[{ vf1: 0, vf2: 1, vf3: 2 }[p as "vf1"]];
      return controleNumerique(it.fn, it.assoc, it.droite);
    }
    case "cercle":
      return [tx("Repère d'abord le quadrant du point cherché : en haut ou en bas, à gauche ou à droite.")];
    case "simplifier": {
      if (p === "terme1" || p === "terme2") {
        const t = p === "terme1" ? e.t1 : e.t2;
        const vrai = regle(t.fn, t.assoc)!;
        const [fnChoisie] = [brut.slice(0, 3)];
        if (fnChoisie === vrai.fn) return [tx("La fonction est la bonne : revois le signe, avec la position du point sur le cercle.")];
        return t.assoc.startsWith("demi") ? [tx("Avec "), lx("\\dfrac{\\pi}{2}"), tx(", sinus et cosinus s'échangent.")] : [tx("Avec "), lx("-a"), tx(", "), lx("\\pi-a"), tx(" ou "), lx("\\pi+a"), tx(", la fonction reste la même : seul le signe peut changer.")];
      }
      const v = lireExpression(brut);
      if (!v) return null;
      const r1 = regle(e.t1.fn, e.t1.assoc)!;
      const r2 = regle(e.t2.fn, e.t2.assoc)!;
      const cs = (r1.fn === "sin" ? r1.signe : 0) - e.signe2 * (r2.fn === "sin" ? r2.signe : 0);
      const cc = (r1.fn === "cos" ? r1.signe : 0) - e.signe2 * (r2.fn === "cos" ? r2.signe : 0);
      if (memesValeurs(v, attenduExpression(cs, cc))) return [tx("Attention au signe "), lx(e.signe2 > 0 ? "+" : "-"), tx(" devant le second terme : il s'applique au terme simplifié entier.")];
      return [tx("Remplace chaque terme par sa forme simplifiée trouvée aux écrans précédents, puis regroupe.")];
    }
    case "valeurExacte": {
      const v = p === "reference" ? lireRadians(brut) : lireNombre(brut);
      if (v === null) return null;
      if (p === "reference") {
        if (Math.abs(v - ((e.theta.n / e.theta.d) * Math.PI)) < EPS) return [tx("On demande l'angle aigu "), lx("a"), tx(", entre 0 et "), lx("\\dfrac{\\pi}{2}"), tx(", pas l'angle de l'énoncé.")];
        if (Math.abs(v - (Math.PI / 2 - valeurRef(e))) < EPS) return [tx("L'angle aigu se mesure à partir de l'axe horizontal, pas de l'axe vertical.")];
        return null;
      }
      if (Math.abs(v + e.valeur) < EPS) return [tx("La valeur absolue est juste : revois le signe avec le quadrant du point image.")];
      const autre: Fn = e.fn === "sin" ? "cos" : e.fn === "cos" ? "sin" : "tan";
      const ref = valeurRef(e);
      const valAutre = e.fn === "tan" ? 1 / Math.tan(ref) : valeurFn(autre, ref);
      if (Math.abs(Math.abs(v) - Math.abs(valAutre)) < EPS) return [tx(e.fn === "tan" ? "Tu as pris l'inverse de la tangente : vérifie la valeur remarquable." : "Tu as pris la valeur de l'autre fonction : vérifie le tableau des valeurs remarquables.")];
      return null;
    }
  }
}
