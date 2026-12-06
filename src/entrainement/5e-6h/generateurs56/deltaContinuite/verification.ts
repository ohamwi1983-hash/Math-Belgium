import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { evaluerExpressionGenerale } from "../../../5e-4h/moteur/expressionGenerale";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { valF } from "../../commun56/fraction56";
import type { ExerciceDC } from "./index";
import { convient, deltaMax } from "./index";
import { bonneOption } from "./format";
import type { PhaseDC } from "./format";

/**
 * Couche B — vérification de `56gen80` (copie adaptée de `epsilonDelta/moteur/verification.ts`). Le δ proposé n'est PAS
 * comparé à une valeur unique : tout δ strictement positif au plus égal au plus grand δ qui convient est juste. La formule
 * en ε est essayée pour six marges, de 7 à 10⁻⁵. Lecture : nombres (virgule, fraction, préfixe « δ = » ou « δ ≤ »
 * retiré), formules avec ε (« ε », « eps », « epsilon ») et « min(… ; …) » / « min(…, …) ». Illisible : aucune tentative.
 */

type E = ExerciceDC;
type P = PhaseDC;

export const MARGES_TEST = [7, 1, 0.3, 0.05, 0.001, 1e-5];

function sansPrefixe(texte: string): string {
  const s = normaliserSigneMoins(texte ?? "").trim();
  const i = Math.max(s.lastIndexOf("="), s.lastIndexOf("≈"), s.lastIndexOf("≤"), s.lastIndexOf("<"));
  return i >= 0 ? s.slice(i + 1).trim() : s;
}

export function lireSeuil(texte: string): number | null {
  const s = sansPrefixe(texte);
  if (s === "") return null;
  return lireNombre56(s);
}

/** Expression en t (= ε), `null` si illisible. */
function expressionT(u: string): ((m: number) => number) | null {
  const s = u.trim().replace(/,(?=\d)/g, ".").replace(/epsilon|eps|ε|ϵ/gi, "t");
  if (s === "" || /[a-zA-Z]/.test(s.replace(/sqrt|racine|abs|t/g, ""))) return null;
  try {
    const v = evaluerExpressionGenerale(s, Number.NaN, { t: 0.5 });
    if (!Number.isFinite(v)) return null;
  } catch {
    return null;
  }
  return (m: number) => {
    try {
      return evaluerExpressionGenerale(s, Number.NaN, { t: m });
    } catch {
      return Number.NaN;
    }
  };
}

/** Formule en ε (« ε/4 », « min(1 ; eps/5) ») : fonction de la marge, `null` si illisible. */
export function lireFormule(texte: string): ((m: number) => number) | null {
  const s = sansPrefixe(texte);
  if (s === "") return null;
  const mm = /^min\s*\((.*)\)$/i.exec(s);
  if (mm) {
    const corps = mm[1];
    const parties = corps.includes(";") ? corps.split(";") : corps.split(/,(?!\d)/);
    if (parties.length !== 2) return null;
    const f1 = expressionT(parties[0]);
    const f2 = expressionT(parties[1]);
    if (!f1 || !f2) return null;
    return (m: number) => Math.min(f1(m), f2(m));
  }
  return expressionT(s);
}

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (p === "definition") {
    if (!e.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  if (p === "majorer") {
    const v = lireSeuil(brut);
    if (v === null) return ["parse_error"];
    return [Math.abs(v - e.k) < 1e-9 ? "correct" : "not_equivalent"];
  }
  if (p === "seuilNum") {
    const v = lireSeuil(brut);
    if (v === null) return ["parse_error"];
    return [convient(e, valF(e.marge), v) ? "correct" : "not_equivalent"];
  }
  const fn = lireFormule(brut);
  if (!fn) return ["parse_error"];
  return [MARGES_TEST.every((m) => convient(e, m, fn(m))) ? "correct" : "not_equivalent"];
}

const proche = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  if (p === "definition") {
    switch (brut) {
      case "quantif":
        return [tx("L'ordre des quantificateurs compte : la marge est imposée d'abord (« pour tout »), puis on trouve δ (« il existe »).")];
      case "roles":
        return [tx("Les rôles sont échangés : c'est la marge ε sur f(x) qui est imposée, et la distance δ sur x qu'on trouve.")];
      case "implication":
        return [tx("Le sens de la flèche est inversé : on part de x proche de a pour arriver à f(x) proche de f(a).")];
      default:
        return null;
    }
  }
  if (p === "majorer") {
    const v = lireSeuil(brut);
    if (v === null) return null;
    if (proche(v, -e.k) && e.k !== 0) return [tx("Une valeur absolue est toujours positive : k est positif.")];
    if (e.variante === "carre" && proche(v, 2 * Math.abs(e.a))) return [lx("x"), tx(" peut aller jusqu'à 1 de "), lx(`${e.a}`), tx(" : ajoute cette distance.")];
    if (e.variante === "constante") return [tx("f(x) − f(a) vaut toujours 0 : quel nombre k donne 0 fois |x − a| ?")];
    return [tx("Simplifie l'écart jusqu'à faire apparaître un seul nombre devant la valeur absolue.")];
  }
  const marge = valF(e.marge);
  if (p === "seuilNum") {
    const v = lireSeuil(brut);
    if (v === null) return null;
    if (v <= 0) return [tx("δ doit être strictement positif.")];
    const s = deltaMax(e, marge);
    if (v > s && v <= s * 1.02) return [tx("Presque : ce nombre est un tout petit peu trop grand (arrondi vers le haut). Arrondis vers le bas, ou garde la fraction.")];
    if (proche(v, marge) && e.k > 1) return [tx("Avec δ = ε, l'écart peut aller jusqu'à k fois ε : c'est trop. Divise par k.")];
    return [tx("Trop grand : pour x presque à cette distance de a, l'écart dépasse ε. Prends un nombre plus petit.")];
  }
  const fn = lireFormule(brut);
  if (!fn) return null;
  const vals = MARGES_TEST.map(fn);
  if (vals.some((v) => !(v > 0))) return [tx("Ta formule donne un nombre négatif ou nul pour certaines marges : δ doit rester strictement positif.")];
  if (e.variante !== "constante" && vals.every((v) => proche(v, vals[0]))) return [tx("Ta formule ne dépend pas de ε : elle ne marche plus quand ε devient très petit.")];
  if (e.variante === "carre" && MARGES_TEST.every((m, i) => proche(vals[i], m / e.k))) return [tx("Presque : pour une grande marge, ε ⁄ "), lx(`${e.k}`), tx(" dépasse 1, et l'encadrement de "), lx("|x+a|"), tx(" ne tient plus. Prends le plus petit de 1 et de ε ⁄ "), lx(`${e.k}`), tx(".")];
  if (MARGES_TEST.every((m, i) => proche(vals[i], m)) && e.k > 1) return [tx("Avec δ = ε, l'écart peut aller jusqu'à k fois ε : divise par k.")];
  if (MARGES_TEST.every((m, i) => proche(vals[i], e.k * m))) return [tx("Tu as multiplié par k : il faut diviser ε par k.")];
  return [tx("Vérifie ta formule avec la marge de l'écran précédent : elle doit redonner un nombre qui convient.")];
}
