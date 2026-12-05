import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, decL, lireFonction56, memesFonctions56, nExistePas56, POINTS56, st, statutApproche56, statutValeur56 } from "../outilsLimites56";

/**
 * 56gen53, variantes AJOUTÉES EN FIN de catalogue (chantier D1 « Limites et asymptotes », 04/12/2026 ; manuel
 * 5e (6h), exploration 2 « Des fonctions en chaîne ») :
 * - `ceramiste` : prix d'achat A(x) = −a x² + b x + c d'une œuvre de x heures, prix de vente V = mA + q
 *   (manuel : −0,01x² + 9x + 52 et 2,1A + 3, huit heures → 262,06 €) ; A(x₀), V(A(x₀)) au centime, (V ∘ A)(x) ;
 * - `gaz` : volume V(t) = V₀ − k t² (m³), pression p = 5 432 ⁄ V (Pa) ; V(t₀), p(V(t₀)) au pascal, instant où la
 *   pression a doublé (manuel : √10 ≈ 3,16 s) ;
 * - `imagesH` : h = g ∘ f avec f(x) = ax + b et g(x) = √x ; trois images, dont une qui n'existe pas (l'étage
 *   intermédiaire sort du domaine de la racine : h(0), h(−1) du manuel).
 */

export type VarianteContexte = "ceramiste" | "gaz" | "imagesH";
export type PhaseContexte = "e1" | "e2" | "e3";

export interface ExerciceContexte {
  famille56: "contexteComposee";
  variante: VarianteContexte;
  d: Record<string, number>;
  /** imagesH : les trois abscisses, écrites en LaTeX et en valeur. */
  xs?: { L: string; v: number }[];
  source?: string;
}

export const CATALOGUE_CONTEXTE = [
  { id: "ctx-ceramiste", label: "Contexte : la céramiste (prix d'achat puis prix de vente)" },
  { id: "ctx-gaz", label: "Contexte : le gaz comprimé (volume puis pression)" },
  { id: "ctx-imagesH", label: "h = √(ax + b) : images, dont une qui n'existe pas" },
];

export function estContexte(x: unknown): x is ExerciceContexte {
  return !!x && (x as ExerciceContexte).famille56 === "contexteComposee";
}

export function construireContexte(v: VarianteContexte): ExerciceContexte {
  if (v === "ceramiste") {
    if (Math.random() < 0.3) return { famille56: "contexteComposee", variante: v, d: { a: 0.01, b: 9, c: 52, m: 2.1, q: 3, x0: 8 }, source: "exploration 2" };
    return { famille56: "contexteComposee", variante: v, d: { a: choisir([0.01, 0.02]), b: choisir([8, 9, 10]), c: choisir([40, 52, 60]), m: choisir([2, 2.1, 2.5]), q: choisir([3, 5]), x0: choisir([8, 10, 12, 20, 25]) } };
  }
  if (v === "gaz") {
    if (Math.random() < 0.3) return { famille56: "contexteComposee", variante: v, d: { V0: 0.02, k: 0.001, t0: 2 }, source: "exploration 2" };
    for (;;) {
      const V0 = choisir([0.018, 0.02, 0.024, 0.03]);
      const k = choisir([0.001, 0.002]);
      const t0 = choisir([1, 2, 3]);
      if (V0 - k * t0 * t0 < V0 / 4) continue;
      return { famille56: "contexteComposee", variante: v, d: { V0, k, t0 } };
    }
  }
  let a = 2;
  let b = -3;
  let candidatsEntiers: { x: number; y: number }[] = [];
  // Abscisses : une image entière, une image en racine, une image qui n'existe pas (a et b retirés tant qu'aucune
  // abscisse entière ou demi-entière ne donne une image entière : 3x − 1 n'en a pas).
  while (candidatsEntiers.length === 0) {
    a = choisir([2, 3]);
    b = choisir([-3, -5, -1]);
    candidatsEntiers = [1, 2, 3, 4, 5, 6, 7].map((y) => ({ x: (y * y - b) / a, y })).filter((c) => Number.isInteger(c.x * 2) && c.x <= 15);
  }
  const seuil = -b / a;
  const ent = choisir(candidatsEntiers);
  const racines = [2, 3, 4, 5].filter((x) => !Number.isInteger(Math.sqrt(a * x + b)) && a * x + b > 0);
  const r = choisir(racines);
  const non = choisir([0, -1, Math.floor(seuil) === seuil ? seuil - 1 : Math.floor(seuil)].filter((x) => a * x + b < 0));
  const L = (x: number) => (Number.isInteger(x) ? `${x}` : `\\dfrac{${x * 2}}{2}`);
  const xs = [ent.x, r, non].map((x) => ({ L: L(x), v: x }));
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [xs[i], xs[j]] = [xs[j]!, xs[i]!];
  }
  return { famille56: "contexteComposee", variante: v, d: { a, b }, xs };
}

export function genererContexte(): ExerciceContexte {
  return construireContexte(choisir(["ceramiste", "gaz", "imagesH"] as const));
}

// ============================================================================
// Valeurs.
// ============================================================================

const t = tx;
const l = lx;
const PHASES: PhaseContexte[] = ["e1", "e2", "e3"];
const num = (x: number, dec = 6) => decL(x, dec);
const Av = (d: Record<string, number>, x: number) => -d.a! * x * x + d.b! * x + d.c!;
const Vv = (d: Record<string, number>, A: number) => d.m! * A + d.q!;
const volume = (d: Record<string, number>, tt: number) => d.V0! - d.k! * tt * tt;
const pression = (V: number) => 5432 / V;
const tDouble = (d: Record<string, number>) => Math.sqrt(d.V0! / (2 * d.k!));
const hV = (d: Record<string, number>, x: number): number | null => (d.a! * x + d.b! < 0 ? null : Math.sqrt(d.a! * x + d.b!));
const affL = (a: number, b: number) => `${a}x${b < 0 ? "-" : "+"}${Math.abs(b)}`;

function racineL(n: number): string {
  if (n === 0) return "0";
  const r = Math.round(Math.sqrt(n));
  if (r * r === n) return `${r}`;
  return `\\sqrt{${n}}`;
}

function polyAL(d: Record<string, number>): string {
  return `-${num(d.a!)}x^2+${num(d.b!)}x+${num(d.c!)}`;
}
function composeeCoefs(d: Record<string, number>): [number, number, number] {
  return [-d.m! * d.a!, d.m! * d.b!, d.m! * d.c! + d.q!];
}
function composeeL(d: Record<string, number>): string {
  const [x2, x1, x0] = composeeCoefs(d);
  return `${num(x2)}x^2+${num(x1)}x+${num(x0)}`.replace("+-", "-");
}

// ============================================================================
// Écrans.
// ============================================================================

function consigneGenerale(e: ExerciceContexte): Frag[] {
  const d = e.d;
  if (e.variante === "ceramiste")
    return [t("Une céramiste vend ses œuvres par un décorateur. Pour une œuvre de x heures de travail, le prix d'achat payé par le décorateur est "), l(`A(x)=${polyAL(d)}`), t(" (en €). Le décorateur fixe le prix de vente "), l(`V(A)=${num(d.m!)}A+${d.q}`), t(" (en €).")];
  if (e.variante === "gaz")
    return [t("Un gaz est comprimé par un piston. Au temps t (en s), son volume est "), l(`V(t)=${num(d.V0!)}-${num(d.k!)}t^2`), t(" (en "), l("\\text{m}^3"), t("). Sa pression vaut "), l("p(V)=\\dfrac{5432}{V}"), t(" (en pascals).")];
  return [t("On donne "), l(`f(x)=${affL(d.a!, d.b!)}`), t(" et "), l("g(x)=\\sqrt{x}"), t(". La fonction "), l("h=g\\circ f"), t(" applique f, puis g : "), l("h(x)=g\\big(f(x)\\big)"), t(".")];
}

function consigne(e: ExerciceContexte, p: PhaseContexte): Frag[] {
  const d = e.d;
  const i = PHASES.indexOf(p);
  if (e.variante === "ceramiste") {
    if (p === "e1") return [t(`Calcule le prix d'achat d'une œuvre de ${d.x0} heures.`)];
    if (p === "e2") return [t(`Calcule son prix de vente en magasin, au centime près.`)];
    return [t("Exprime le prix de vente en fonction du nombre d'heures : donne "), l("(V\\circ A)(x)"), t(" sous forme développée.")];
  }
  if (e.variante === "gaz") {
    if (p === "e1") return [t("Calcule le volume du gaz au temps "), l(`t=${d.t0}`), t(" s.")];
    if (p === "e2") return [t("Calcule la pression à cet instant, au pascal près.")];
    return [t("À quel instant la pression est-elle le double de la pression au départ ("), l("t=0"), t(") ? Donne t au centième de seconde.")];
  }
  return [t("Calcule "), l(`h\\left(${e.xs![i]!.L}\\right)`), t(" (valeur exacte), ou écris « n'existe pas ».")];
}

/** Consigne à l'écran (lot 2 de la saisie) : « n'existe pas » se choisit par un bouton (comme 5gen4). */
function consigneEcran(e: ExerciceContexte, p: PhaseContexte): Frag[] {
  if (e.variante === "imagesH") return [t("Calcule "), l(`h\\left(${e.xs![PHASES.indexOf(p)]!.L}\\right)`), t(" (valeur exacte), si cette image existe.")];
  return consigne(e, p);
}

function mode(e: ExerciceContexte, p: PhaseContexte): ModeEcran {
  const d = e.d;
  if (e.variante === "ceramiste") {
    if (p === "e1") return { type: "champs", champs: [{ label: "Prix d'achat", labelLatex: `A(${d.x0})=`, unite: "€", placeholder: "ex : 120,5" }] };
    if (p === "e2") return { type: "champs", champs: [{ label: "Prix de vente", labelLatex: `V\\big(A(${d.x0})\\big)\\approx`, unite: "€", placeholder: "ex : 250,75" }] };
    return { type: "champs", champs: [{ label: "Prix de vente en fonction de x", labelLatex: "(V\\circ A)(x)=", placeholder: "ex : -0,02x² + 18x + 110", apercu: true }] };
  }
  if (e.variante === "gaz") {
    if (p === "e1") return { type: "champs", champs: [{ label: "Volume", labelLatex: `V(${d.t0})=`, unite: "m³", placeholder: "ex : 1,37" }] };
    if (p === "e2") return { type: "champs", champs: [{ label: "Pression", labelLatex: `p\\big(V(${d.t0})\\big)\\approx`, unite: "Pa", placeholder: "ex : 350000" }] };
    return { type: "champs", champs: [{ label: "Instant", labelLatex: "t\\approx", unite: "s", placeholder: "ex : 137,3" }] };
  }
  const i = PHASES.indexOf(p);
  return { type: "champs", champs: [{ label: "Image", labelLatex: `h\\left(${e.xs![i]!.L}\\right)=`, placeholder: "ex : √13 ou sqrt(13)", saisie: { type: "existence", valeur: "n'existe pas" } }] };
}

function diagnostiquer(e: ExerciceContexte, p: PhaseContexte, v: string[]): StatutVerification[] {
  const d = e.d;
  const s = v[0] ?? "";
  if (e.variante === "ceramiste") {
    const A = Av(d, d.x0!);
    if (p === "e1") return [statutValeur56(s, A, 1e-9)];
    if (p === "e2") return [statutApproche56(s, Vv(d, A), 0.0051)];
    const g = lireFonction56(s);
    if (!g) return ["parse_error"];
    const [x2, x1, x0] = composeeCoefs(d);
    return [st(memesFonctions56(g, (x) => x2 * x * x + x1 * x + x0, POINTS56))];
  }
  if (e.variante === "gaz") {
    const V = volume(d, d.t0!);
    if (p === "e1") return [statutValeur56(s, V, 1e-9)];
    if (p === "e2") return [statutApproche56(s, pression(V), 0.51)];
    return [statutApproche56(s, tDouble(d), 0.0051)];
  }
  const x = e.xs![PHASES.indexOf(p)]!.v;
  return [statutValeur56(s, hV(d, x), 1e-9)];
}

function approchee(e: ExerciceContexte, p: PhaseContexte, v: string[]): string | null {
  if (e.variante !== "imagesH") return null;
  const x = e.xs![PHASES.indexOf(p)]!.v;
  const c = hV(e.d, x);
  const lu = lireValeur(v[0] ?? "");
  if (c === null || lu === null || Number.isInteger(c)) return null;
  if (/\d[.,]\d/.test(v[0] ?? "") && !/√|sqrt/.test(v[0] ?? "") && Math.abs(lu - c) < 0.01) return "C'est une valeur approchée : donne la valeur exacte (avec une racine, par exemple √3). Cette saisie ne compte pas comme une tentative.";
  return null;
}

function piegeContexte(e: ExerciceContexte, p: PhaseContexte, v: string[]): Frag[] | null {
  const d = e.d;
  const s = v[0] ?? "";
  if (e.variante === "imagesH") {
    const x = e.xs![PHASES.indexOf(p)]!.v;
    const fx = d.a! * x + d.b!;
    if (fx < 0 && !nExistePas56(s)) return [l(`f(${e.xs![PHASES.indexOf(p)]!.L})=${num(fx)}`), t(" est négatif : sa racine carrée n'existe pas.")];
    if (fx >= 0 && nExistePas56(s)) return [l(`f(${e.xs![PHASES.indexOf(p)]!.L})=${num(fx)}`), t(" est positif ou nul : sa racine existe.")];
    const lu = lireValeur(s);
    if (lu !== null && Math.abs(lu - fx) < 1e-9) return [t("C'est "), l("f(x)"), t(" : applique ensuite la racine carrée g.")];
    return null;
  }
  const lu = lireValeur(s);
  if (e.variante === "ceramiste") {
    if (p === "e2" && lu !== null && Math.abs(lu - Vv(d, d.x0!)) < 1e-6) return [t("Tu as remplacé A par le nombre d'heures : remplace A par le prix d'achat trouvé.")];
    if (p === "e1" && lu !== null && Math.abs(lu - (d.a! * d.x0! * d.x0! + d.b! * d.x0! + d.c!)) < 1e-6) return [t("Attention au signe de "), l(`-${num(d.a!)}x^2`), t(" : ce terme est retiré.")];
    return null;
  }
  if (e.variante === "gaz") {
    if (p === "e3" && lu !== null && Math.abs(lu - Math.sqrt(d.V0! / d.k!)) < 0.01) return [t("À cet instant, le volume est nul : la pression n'existe plus. Pour doubler la pression, il faut DIVISER le volume par 2.")];
    if (p === "e2" && lu !== null && Math.abs(lu - pression(d.V0!)) < 1) return [t("C'est la pression au départ : utilise le volume au temps "), l(`t=${d.t0}`), t(".")];
  }
  return null;
}

function reponseAttendue(e: ExerciceContexte, p: PhaseContexte): Frag[] {
  const d = e.d;
  if (e.variante === "ceramiste") {
    const A = Av(d, d.x0!);
    if (p === "e1") return [l(`A(${d.x0})=${num(A)}`), t(" €")];
    if (p === "e2") return [l(`V\\big(A(${d.x0})\\big)=${num(Vv(d, A))}\\approx ${decL(Vv(d, A), 2)}`), t(" €")];
    return [l(`(V\\circ A)(x)=${composeeL(d)}`)];
  }
  if (e.variante === "gaz") {
    const V = volume(d, d.t0!);
    if (p === "e1") return [l(`V(${d.t0})=${num(V)}`), t(" m³")];
    if (p === "e2") return [l(`p\\big(V(${d.t0})\\big)=\\dfrac{5432}{${num(V)}}\\approx ${decL(pression(V), 0)}`), t(" Pa")];
    return [l(`t=\\sqrt{${num(d.V0! / (2 * d.k!))}}\\approx ${decL(tDouble(d), 2)}`), t(" s")];
  }
  const xi = e.xs![PHASES.indexOf(p)]!;
  const fx = d.a! * xi.v + d.b!;
  return fx < 0 ? [l(`h\\left(${xi.L}\\right)`), t(" n'existe pas")] : [l(`h\\left(${xi.L}\\right)=${racineL(fx)}`)];
}

function aide1(e: ExerciceContexte, p: PhaseContexte): AideEcran {
  if (e.variante === "ceramiste")
    return p === "e3" ? { texte: [t("Dans "), l("V(A)"), t(", remplace A par l'expression de "), l("A(x)"), t(", puis développe (cours, point 2).")] } : { texte: [t("On calcule de proche en proche : d'abord le prix d'achat, puis le prix de vente de ce prix d'achat (cours, point 2).")] };
  if (e.variante === "gaz")
    return p === "e3" ? { texte: [t("La pression double quand le volume est divisé par 2 : résous "), l("V(t)=\\dfrac{V(0)}{2}"), t(".")] } : { texte: [t("D'abord le volume au temps donné, puis la pression pour ce volume (cours, point 2).")] };
  return { texte: [t("Calcule d'abord "), l("f(x)"), t(", puis sa racine carrée. Une racine carrée n'existe que pour un nombre positif ou nul (cours, point 1).")] };
}

function aide2(e: ExerciceContexte, p: PhaseContexte): AideEcran | null {
  const d = e.d;
  if (e.variante === "ceramiste") {
    if (p === "e1") return { texte: [t("Remplace x par "), l(`${d.x0}`), t(" : "), l(`-${num(d.a!)}\\cdot ${d.x0}^2+${d.b}\\cdot ${d.x0}+${d.c}`), t(".")] };
    if (p === "e2") return { texte: [t("Remplace A par "), l(num(Av(d, d.x0!))), t(" dans "), l(`${num(d.m!)}A+${d.q}`), t(".")] };
    return { texte: [l(`(V\\circ A)(x)=${num(d.m!)}\\left(${polyAL(d)}\\right)+${d.q}`), t(" : distribue.")] };
  }
  if (e.variante === "gaz") {
    if (p === "e1") return { texte: [l(`V(${d.t0})=${num(d.V0!)}-${num(d.k!)}\\cdot ${d.t0}^2`)] };
    if (p === "e2") return { texte: [t("Divise 5 432 par le volume trouvé.")] };
    return { texte: [l(`${num(d.V0!)}-${num(d.k!)}t^2=${num(d.V0! / 2)}`), t(" : isole "), l("t^2"), t(", puis prends la racine (t est positif).")] };
  }
  const xi = e.xs![PHASES.indexOf(p)]!;
  return { texte: [l(`f\\left(${xi.L}\\right)=${num(d.a! * xi.v + d.b!)}`), t(".")] };
}

function correction(e: ExerciceContexte): EtapeCorrection[] {
  const d = e.d;
  if (e.variante === "ceramiste") {
    const A = Av(d, d.x0!);
    return [
      utilise("a", [t("Le prix de vente dépend du prix d'achat, qui dépend du nombre d'heures : on compose (cours, point 2).")]),
      calcul("a", [ligne(`A(${d.x0})=-${num(d.a!)}\\cdot ${d.x0! * d.x0!}+${d.b}\\cdot ${d.x0}+${d.c}`), ligne(`=${num(A)}`)]),
      resultat("a", reponseAttendue(e, "e1")),
      calcul("b", [ligne(`V\\big(A(${d.x0})\\big)=${num(d.m!)}\\cdot ${num(A)}+${d.q}`), ligne(`=${num(Vv(d, A))}`)]),
      resultat("b", reponseAttendue(e, "e2")),
      calcul("c", [ligne(`(V\\circ A)(x)=${num(d.m!)}\\left(${polyAL(d)}\\right)+${d.q}`, "on remplace A par A(x)"), ligne(`=${composeeL(d)}`, "on distribue")]),
      resultat("c", reponseAttendue(e, "e3")),
      piege("c", [t("Remplacer A par x au lieu de A(x) : le prix de vente dépend du prix d'achat, pas directement des heures.")]),
    ];
  }
  if (e.variante === "gaz") {
    const V = volume(d, d.t0!);
    return [
      utilise("a", [t("La pression dépend du volume, qui dépend du temps : "), l("p\\big(V(t)\\big)"), t(" (cours, point 2).")]),
      calcul("a", [ligne(`V(${d.t0})=${num(d.V0!)}-${num(d.k!)}\\cdot ${d.t0! * d.t0!}`), ligne(`=${num(V)}`)]),
      resultat("a", reponseAttendue(e, "e1")),
      calcul("b", [ligne(`p\\big(V(${d.t0})\\big)=\\dfrac{5432}{${num(V)}}`), ligne(`\\approx ${decL(pression(V), 0)}`, "calculatrice")]),
      resultat("b", reponseAttendue(e, "e2")),
      calcul("c", [ligne(`p\\big(V(t)\\big)=2\\,p\\big(V(0)\\big)\\iff V(t)=\\dfrac{${num(d.V0!)}}{2}`, "la pression double quand le volume est divisé par 2"), ligne(`${num(d.k!)}t^2=${num(d.V0! / 2)}`), ligne(`t^2=${num(d.V0! / (2 * d.k!))}`), ligne(`t\\approx ${decL(tDouble(d), 2)}`, "t positif")]),
      resultat("c", reponseAttendue(e, "e3")),
      piege("c", [t("Chercher l'instant où le volume est nul : la pression n'y existe plus.")]),
    ];
  }
  const out: EtapeCorrection[] = [utilise("a", [l("h(x)=\\sqrt{f(x)}"), t(" : on calcule f(x), puis sa racine ; elle n'existe que si f(x) ≥ 0 (cours, points 1 et 2).")])];
  e.xs!.forEach((xi, i) => {
    const lt = String.fromCharCode(97 + i);
    const fx = d.a! * xi.v + d.b!;
    out.push(calcul(lt, [ligne(`f\\left(${xi.L}\\right)=${d.a}\\cdot ${xi.v < 0 ? `(${xi.L})` : xi.L}${d.b! < 0 ? "-" : "+"}${Math.abs(d.b!)}=${num(fx)}`), fx < 0 ? ligne(`\\sqrt{${num(fx)}}\\ \\text{n'existe pas}`, "nombre négatif") : ligne(`h\\left(${xi.L}\\right)=\\sqrt{${num(fx)}}=${racineL(fx)}`)]));
    out.push(resultat(lt, reponseAttendue(e, PHASES[i]!)));
  });
  return out;
}

export const DEFINITION_CONTEXTE: DefinitionEcrans<ExerciceContexte, PhaseContexte> = {
  phases: () => PHASES,
  estChoix: () => false,
  mode,
  libelle: (e, p) =>
    e.variante === "ceramiste"
      ? ({ e1: "Prix d'achat", e2: "Prix de vente", e3: "Expression de V ∘ A" } as const)[p]
      : e.variante === "gaz"
        ? ({ e1: "Volume", e2: "Pression", e3: "Pression double" } as const)[p]
        : `Image ${PHASES.indexOf(p) + 1}`,
  consigneGenerale,
  consigne,
  consigneEcran,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeContexte,
  messageIllisible: (e, p) => (e.variante === "ceramiste" && p === "e3" ? "Expression non reconnue : vérifie les parenthèses, les signes et la place de x, par exemple -0,02x^2 + 18x + 110. Cette saisie ne compte pas comme une tentative." : e.variante === "imagesH" ? MESSAGES_56.valeurExacte : "Nombre non reconnu : écris un nombre, par exemple 2,45 (virgule ou point). Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: reponseAttendue,
  correction,
};

export const adaptateurContexte = adaptateurEcrans56<ExerciceContexte, PhaseContexte>({
  def: DEFINITION_CONTEXTE,
  titreDocument: "Composée en un point — Évaluation",
  nomFichierBase: "composee-point-contexte",
  catalogue: CATALOGUE_CONTEXTE,
  genererLibre: genererContexte,
  genererVariante: (id) => construireContexte(id.replace("ctx-", "") as VarianteContexte),
  consignePapier: (e) =>
    e.variante === "ceramiste"
      ? [t(`Calcule le prix d'achat puis le prix de vente d'une œuvre de ${e.d.x0} heures (au centime). Exprime ensuite le prix de vente en fonction du nombre d'heures.`)]
      : e.variante === "gaz"
        ? [t("Calcule le volume puis la pression au temps "), l(`t=${e.d.t0}`), t(" s (au pascal). À quel instant la pression est-elle le double de celle du départ (au centième de seconde) ?")]
        : [t("Calcule, s'ils existent, "), ...e.xs!.flatMap((xi, i) => [...(i > 0 ? [t(i === 2 ? " et " : ", ")] : []), l(`h\\left(${xi.L}\\right)`)]), t(" (valeurs exactes).")],
  reponseBreve: (e) => PHASES.flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...reponseAttendue(e, p)]),
  critere: (e, p) => ({ points: e.variante === "imagesH" ? (p === "e1" ? 1.5 : p === "e2" ? 1.5 : 1) : p === "e3" ? 2 : 1, critere: reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.variante === "imagesH"
      ? [{ description: [t("Racine d'un nombre négatif donnée comme existante")], cout: "0 pt sur l'image" }]
      : [{ description: [t("Composition dans le mauvais ordre (on remplace par x au lieu du résultat intermédiaire)")], cout: "0 pt sur l'étape" }],
  criteres: (e) => ({ methode: e.variante === "imagesH" ? 0 : 1, piege: e.variante === "imagesH" ? 1 : 0, nombres: e.variante === "imagesH" ? 0 : 1 }),
  profil: (e) => ({ casParticulier: null, forme: `contexte-${e.variante}`, calcul: e.variante === "imagesH" ? "exacte" : "calculatrice" }),
  calculatriceIndispensable: ["ctx-ceramiste", "ctx-gaz"],
});
