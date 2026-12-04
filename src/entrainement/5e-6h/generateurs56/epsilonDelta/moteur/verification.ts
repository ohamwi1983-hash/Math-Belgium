import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";
import { evaluerExpressionGenerale } from "../../../../5e-4h/moteur/expressionGenerale";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../../commun56/lecture56";
import { valF } from "../../../commun56/fraction56";
import type { ExerciceED } from "../index";
import { convient } from "../index";
import { bonneOption } from "../ui/format";
import type { PhaseED } from "../ui/format";

/**
 * Couche B — vérification de `56gen68`. Le δ (ou r) proposé n'est PAS comparé à une valeur unique : TOUT
 * δ strictement positif et au plus égal à δ_max (tout r au moins égal à r_min) est juste. La formule en ε
 * (ou en B) est essayée pour six marges, de 7 à 10⁻⁵ : elle doit convenir pour chacune. Lecture : nombres
 * (virgule, fraction, préfixe « δ = » ou « δ ≤ » retiré), formules avec ε (« ε », « eps », « epsilon ») ou B.
 * Une saisie illisible ne coûte aucune tentative.
 */

type E = ExerciceED;
type P = PhaseED;

const MARGES_TEST_EPS = [7, 1, 0.3, 0.05, 0.001, 1e-5];
const MARGES_TEST_B = [0.5, 1, 50, 1000, 1e6, 3e8];
export const margesTest = (e: E): number[] => (e.variante === "infinie" ? MARGES_TEST_B : MARGES_TEST_EPS);

function sansPrefixe(texte: string): string {
  const s = normaliserSigneMoins(texte ?? "").trim();
  const i = Math.max(s.lastIndexOf("="), s.lastIndexOf("≈"), s.lastIndexOf("≤"), s.lastIndexOf("≥"), s.lastIndexOf("<"), s.lastIndexOf(">"));
  return i >= 0 ? s.slice(i + 1).trim() : s;
}

export function lireSeuil(texte: string): number | null {
  const s = sansPrefixe(texte);
  if (s === "") return null;
  return lireNombre56(s);
}

/** Formule en ε (ou en B) : fonction de la marge, `null` si illisible. */
export function lireFormule(e: E, texte: string): ((m: number) => number) | null {
  let s = sansPrefixe(texte).replace(/,/g, ".");
  if (s === "") return null;
  s = e.variante === "infinie" ? s.replace(/B|(?<![a-z])b(?![a-z])/g, "t") : s.replace(/epsilon|eps|ε|ϵ/gi, "t");
  if (/[a-zA-Z]/.test(s.replace(/sqrt|racine|abs|t/g, ""))) return null;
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
  const fn = lireFormule(e, brut);
  if (!fn) return ["parse_error"];
  return [margesTest(e).every((m) => convient(e, m, fn(m))) ? "correct" : "not_equivalent"];
}

const proche = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  const infini = e.variante === "infini";
  if (p === "definition") {
    switch (brut) {
      case "quantif":
        return [tx("L'ordre des quantificateurs compte : la marge est imposée d'abord (« pour tout »), puis on trouve la réponse (« il existe »).")];
      case "roles":
        return [tx("Les rôles sont échangés : c'est la marge ε sur f(x) qui est imposée, et la distance δ sur x qu'on trouve.")];
      case "implication":
        return [tx("Le sens de la flèche est inversé : on part de x proche de a pour arriver à f(x) proche de b.")];
      case "sens":
        return [tx("Regarde le signe de f(x) près de a, de ce côté : f(x) doit dépasser le seuil vers "), lx(e.m * e.cote > 0 ? "+\\infty" : "-\\infty"), tx(".")];
      case "deuxCotes":
        return [tx("On s'approche de a d'un seul côté : la condition sur x doit le dire.")];
      case "sensX":
        return [tx("x part vers l'infini : la condition doit dire que x dépasse r (en valeur absolue).")];
      case "ecart":
        return [tx("L'écart entre f(x) et b doit devenir plus petit que ε, pas plus grand.")];
      default:
        return null;
    }
  }
  if (p === "majorer") {
    const v = lireSeuil(brut);
    if (v === null) return null;
    if (proche(v, -e.k)) return [tx("Une valeur absolue est toujours positive : k est positif.")];
    if (e.variante === "oscillante" && proche(v, 1)) return [tx("La valeur absolue du sinus (ou du cosinus) est au plus 1, mais garde le coefficient devant (x − a).")];
    return [tx("Simplifie l'écart jusqu'à faire apparaître un seul nombre devant la valeur absolue.")];
  }
  const marge = valF(e.marge);
  if (p === "seuilNum") {
    const v = lireSeuil(brut);
    if (v === null) return null;
    if (v <= 0) return [tx(`${infini ? "r" : "δ"} doit être strictement positif.`)];
    const s = valF(e.seuil);
    if (!infini && v > s && v <= s * 1.02) return [tx("Presque : ce nombre est un tout petit peu trop grand (arrondi vers le haut). Arrondis vers le bas, ou garde la fraction.")];
    if (infini && v < s && v >= s * 0.98) return [tx("Presque : ce nombre est un tout petit peu trop petit (arrondi vers le bas). Arrondis vers le haut, ou garde la fraction.")];
    if (!infini && e.variante !== "infinie" && proche(v, marge) && e.k > 1) return [tx("Avec δ = ε, l'écart peut aller jusqu'à k fois ε : c'est trop. Divise par k.")];
    if (infini) return [tx("Trop petit : pour x juste au-delà de ce nombre, l'écart dépasse encore ε. Prends un nombre plus grand.")];
    return [tx("Trop grand : pour x presque à cette distance de a, la condition n'est plus vraie. Prends un nombre plus petit.")];
  }
  const fn = lireFormule(e, brut);
  if (!fn) return null;
  const ms = margesTest(e);
  const vals = ms.map(fn);
  if (vals.every((v) => proche(v, vals[0]))) return [tx("Ta formule ne dépend pas de la marge : elle ne marche plus quand la marge devient très petite (ou très grande).")];
  if (e.variante !== "infinie" && !infini && ms.every((m, i) => proche(vals[i], m)) && e.k > 1) return [tx("Avec δ = ε, l'écart peut aller jusqu'à k fois ε : divise par k.")];
  if (e.variante !== "infinie" && !infini && ms.every((m, i) => proche(vals[i], e.k * m))) return [tx("Tu as multiplié par k : il faut diviser ε par k.")];
  if (e.variante === "infinie" && ms.every((m, i) => proche(vals[i], m / e.k))) return [tx("La fraction est à l'envers : de "), lx(`\\dfrac{${e.k}}{\\delta}\\geq B`), tx(", on tire δ en fonction de B.")];
  if (infini && ms.every((m, i) => proche(vals[i], m / e.k))) return [tx("La fraction est à l'envers : de "), lx(`\\dfrac{${e.k}}{r}\\leq\\varepsilon`), tx(", on tire r en fonction de ε.")];
  return [tx("Vérifie ta formule avec la marge de l'écran précédent : elle doit redonner un nombre qui convient.")];
}
