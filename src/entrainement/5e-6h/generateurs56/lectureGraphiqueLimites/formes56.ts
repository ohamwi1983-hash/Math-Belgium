import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { SpecGraphe } from "../../../5e-4h/ui5e/figureLimitesLotG";
import { grapheSvg } from "../../../5e-4h/ui5e/figureLimitesLotG";
import { lireLimite, memeLimite } from "../../../5e-4h/moteur5e/lectureLimitesLotG";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, entier, fracL, melanger, statutLimite56, st } from "../outilsLimites56";

/**
 * 56gen56, variante AJOUTÉE EN FIN de catalogue « Formes du manuel » (chantier D1 « Limites et asymptotes »,
 * 04/12/2026 ; manuel 5e (6h), exercice 4, fig. 58–64) : trois formes absentes de la copie de 5gen22 —
 * - `coteFini` : d'un côté de x = a, la courbe arrive sur un point VIDE (limite finie), de l'autre elle part à
 *   l'infini (asymptote verticale d'un seul côté), asymptote horizontale en +∞ ;
 * - `tangente` : A tan x + b près de ±π ⁄ 2 et ±3π ⁄ 2 (asymptotes x = π ⁄ 2 + kπ, aucune horizontale) ;
 * - `trou` : limite finie des deux côtés de a (point vide) mais f(a) différente (point plein), asymptote
 *   horizontale y = b + k en −∞ et en +∞, aucune verticale.
 * Notation x → a⁻ ⁄ a⁺ demandée dans chaque champ. Écrans : limites (champs), asymptotes (choix jugé).
 */

export type FormeManuel = "coteFini" | "tangente" | "trou";
export type PhaseFormes = "limites" | "asymptotes";

export interface ExerciceFormes {
  famille56: "formesManuel";
  forme: FormeManuel;
  /** coteFini : a, b (point vide), k (pente à gauche), c (numérateur à droite), d (AH) ; tangente : A, b, et les
   * points demandés ; trou : a, b, k, c (f(a)). */
  d: Record<string, number>;
  ordre: number[];
}

export const CATALOGUE_FORMES = [
  { id: "formes-coteFini", label: "Formes du manuel : limite finie d'un côté (point vide), AV de l'autre" },
  { id: "formes-tangente", label: "Formes du manuel : fonction tangente près de ±π/2" },
  { id: "formes-trou", label: "Formes du manuel : point vide et point plein en a" },
];

export function estFormes(x: unknown): x is ExerciceFormes {
  return !!x && (x as ExerciceFormes).famille56 === "formesManuel";
}

function nonNul(a: number, b: number): number {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
}

export function construireFormes(forme: FormeManuel): ExerciceFormes {
  const ordre = melanger([0, 1, 2, 3]);
  for (;;) {
    if (forme === "coteFini") {
      const a = entier(-3, 2);
      const b = entier(-3, 3);
      const d = entier(-3, 3);
      if (d === b) continue;
      return { famille56: "formesManuel", forme, d: { a, b, k: choisir([1, -1, 0.5, -0.5]), c: choisir([1, 2, 3, -1, -2, -3]), dd: d }, ordre };
    }
    if (forme === "tangente") {
      // Asymptote demandée : π/2, −π/2 ou 3π/2 (en multiples de π/2 : 1, −1, 3).
      return { famille56: "formesManuel", forme, d: { A: choisir([1, -1]), b: entier(-2, 2), m: choisir([1, -1, 3]) }, ordre };
    }
    const a = entier(-3, 3);
    const b = entier(-2, 2);
    const k = choisir([2, 3, -2, -3]);
    const c = nonNul(-4, 4) + b;
    if (c === b || Math.abs(c) > 4 || c === b + k) continue;
    return { famille56: "formesManuel", forme, d: { a, b, k, c }, ordre };
  }
}

export function genererFormes(): ExerciceFormes {
  return construireFormes(choisir(["coteFini", "tangente", "trou"] as const));
}

// ============================================================================
// Fonction et figure.
// ============================================================================

function fonctionF(e: ExerciceFormes): (x: number) => number {
  const d = e.d;
  if (e.forme === "coteFini") return (x) => (x < d.a! ? d.b! + d.k! * (x - d.a!) : d.dd! + d.c! / (x - d.a!));
  if (e.forme === "tangente") return (x) => d.A! * Math.tan(x) + d.b!;
  return (x) => d.b! + (d.k! * (x - d.a!) ** 2) / ((x - d.a!) ** 2 + 1);
}

export function specFormes(e: ExerciceFormes, corrige = false): SpecGraphe {
  const d = e.d;
  const f = fonctionF(e);
  const base = { xmin: -7, xmax: 7, ymin: -6, ymax: 6, carreau: corrige ? 17 : 19, police: 10, etiquettes: corrige, couleur: corrige };
  if (e.forme === "coteFini") return { ...base, branches: [{ f, de: -Infinity, a: d.a! }, { f, de: d.a!, a: Infinity }], av: [d.a!], ah: [d.dd!], points: [{ x: d.a!, y: d.b!, creux: true }] };
  if (e.forme === "tangente") {
    const p = Math.PI / 2;
    const bornes = [-Infinity, -3 * p, -p, p, 3 * p, Infinity];
    return { ...base, branches: bornes.slice(0, -1).map((de, i) => ({ f, de, a: bornes[i + 1]! })), av: [-3 * p, -p, p, 3 * p], ah: [] };
  }
  return { ...base, branches: [{ f, de: -Infinity, a: Infinity }], ah: [d.b! + d.k!], points: [{ x: d.a!, y: d.b!, creux: true }, { x: d.a!, y: d.c! }] };
}

// ============================================================================
// Limites demandées.
// ============================================================================

interface Demande {
  /** LaTeX du membre de gauche (« \lim_{x\to 2^-}f(x)= », « f(2)= »). */
  labelL: string;
  label: string;
  valeur: number;
  /** Ligne du corrigé : ce qu'on lit. */
  lecture: string;
}

const piL = (m: number) => (m === 1 ? "\\dfrac{\\pi}{2}" : m === -1 ? "-\\dfrac{\\pi}{2}" : `\\dfrac{${m}\\pi}{2}`);
const limG = (cible: string) => `\\lim\\limits_{x\\to ${cible}}f(x)=`;

function demandes(e: ExerciceFormes): Demande[] {
  const d = e.d;
  if (e.forme === "coteFini") {
    const sDroite = Math.sign(d.c!);
    return [
      { labelL: limG("-\\infty"), label: "Limite en −∞", valeur: -Math.sign(d.k!) * Infinity, lecture: "tout à gauche, la demi-droite descend ou monte sans fin" },
      { labelL: limG(`${d.a}^-`), label: "Limite à gauche de a", valeur: d.b!, lecture: `à gauche de x = ${d.a}, la courbe arrive sur le point vide (${d.a} ; ${d.b})` },
      { labelL: limG(`${d.a}^+`), label: "Limite à droite de a", valeur: sDroite * Infinity, lecture: `à droite de x = ${d.a}, la branche ${sDroite > 0 ? "monte" : "descend"} le long de la droite en pointillés` },
      { labelL: limG("+\\infty"), label: "Limite en +∞", valeur: d.dd!, lecture: `tout à droite, la courbe se rapproche de la droite y = ${d.dd}` },
    ];
  }
  if (e.forme === "tangente") {
    const m = d.m!;
    const A = d.A!;
    return [
      { labelL: limG(`\\left(${piL(m)}\\right)^-`), label: "Limite à gauche", valeur: A * Infinity, lecture: `juste avant x = ${m === 1 ? "π/2" : m === -1 ? "−π/2" : "3π/2"}, la branche ${A > 0 ? "monte" : "descend"}` },
      { labelL: limG(`\\left(${piL(m)}\\right)^+`), label: "Limite à droite", valeur: -A * Infinity, lecture: `juste après, la branche suivante ${A > 0 ? "remonte du bas" : "redescend du haut"}` },
      { labelL: limG("0"), label: "Limite en 0", valeur: d.b!, lecture: `en x = 0, la courbe passe par (0 ; ${d.b}) : la fonction est définie en 0` },
    ];
  }
  return [
    { labelL: limG(`${d.a}^-`), label: "Limite à gauche de a", valeur: d.b!, lecture: `à gauche de x = ${d.a}, la courbe arrive sur le point vide (${d.a} ; ${d.b})` },
    { labelL: limG(`${d.a}^+`), label: "Limite à droite de a", valeur: d.b!, lecture: `à droite aussi, elle arrive sur le point vide` },
    { labelL: `f(${d.a})=`, label: "Image de a", valeur: d.c!, lecture: `le point plein (${d.a} ; ${d.c}) donne la valeur de f en ${d.a}` },
    { labelL: limG("+\\infty"), label: "Limite en +∞", valeur: d.b! + d.k!, lecture: `tout à droite, la courbe se rapproche de la droite y = ${d.b! + d.k!}` },
  ];
}

const valL = (v: number) => (v === Infinity ? "+\\infty" : v === -Infinity ? "-\\infty" : fracL(v * 2, 2));

// ============================================================================
// Asymptotes (choix jugé, une seule option juste).
// ============================================================================

const t = tx;
const l = lx;

function optionsAsymptotes(e: ExerciceFormes): Frag[][] {
  const d = e.d;
  if (e.forme === "coteFini")
    return [
      [t("Asymptote verticale "), l(`x=${d.a}`), t(" (à droite de "), l(`${d.a}`), t(" seulement) et asymptote horizontale "), l(`y=${d.dd}`), t(" en "), l("+\\infty"), t(".")],
      [t("Asymptote verticale "), l(`x=${d.a}`), t(" et asymptote horizontale "), l(`y=${d.b}`), t(".")],
      [t("Seulement l'asymptote horizontale "), l(`y=${d.dd}`), t(" : une limite est finie en "), l(`${d.a}`), t(", donc pas d'asymptote verticale.")],
      [t("Asymptote verticale "), l(`x=${d.a}`), t(" et asymptote horizontale "), l(`y=${d.dd}`), t(" en "), l("-\\infty"), t(" et en "), l("+\\infty"), t(".")],
    ];
  if (e.forme === "tangente")
    return [
      [t("Asymptotes verticales "), l("x=\\dfrac{\\pi}{2}+k\\pi"), t(" (k entier), aucune asymptote horizontale.")],
      [t("Asymptotes verticales "), l("x=k\\pi"), t(" (k entier), aucune asymptote horizontale.")],
      [t("Asymptotes verticales "), l("x=\\dfrac{\\pi}{2}+k\\pi"), t(" et asymptote horizontale "), l(`y=${d.b}`), t(".")],
      [t("Asymptotes verticales "), l("x=\\dfrac{\\pi}{2}+2k\\pi"), t(" (k entier) seulement.")],
    ];
  return [
    [t("Seulement l'asymptote horizontale "), l(`y=${d.b! + d.k!}`), t(", en "), l("-\\infty"), t(" et en "), l("+\\infty"), t(".")],
    [t("Asymptote verticale "), l(`x=${d.a}`), t(" et asymptote horizontale "), l(`y=${d.b! + d.k!}`), t(".")],
    [t("Asymptote horizontale "), l(`y=${d.b}`), t(" et asymptote horizontale "), l(`y=${d.b! + d.k!}`), t(".")],
    [t("Aucune asymptote : la courbe a un point vide.")],
  ];
}
const options = (e: ExerciceFormes): OptionEcran[] => {
  const o = optionsAsymptotes(e);
  return e.ordre.map((i) => ({ id: `o${i}`, fragments: o[i]! }));
};

// ============================================================================
// Définition.
// ============================================================================

function consigneGenerale(e: ExerciceFormes): Frag[] {
  if (e.forme === "tangente")
    return [t("Le graphique représente une fonction f de la famille de la tangente. Les droites en pointillés sont "), l("x=-\\dfrac{3\\pi}{2}"), t(", "), l("x=-\\dfrac{\\pi}{2}"), t(", "), l("x=\\dfrac{\\pi}{2}"), t(" et "), l("x=\\dfrac{3\\pi}{2}"), t(".")];
  return [t("Le graphique représente une fonction f. Un point vide n'appartient pas au graphe, un point plein en fait partie. Les droites en pointillés sont des asymptotes.")];
}

const RACC = [
  { libelle: "+∞", texte: "+∞" },
  { libelle: "−∞", texte: "−∞" },
];

function mode(e: ExerciceFormes, p: PhaseFormes): ModeEcran {
  if (p === "asymptotes") return { type: "choix", options: options(e) };
  const champs: ChampEcran[] = demandes(e).map((dm) => ({ label: dm.label, labelLatex: dm.labelL, placeholder: "ex. : 2 ou +∞", raccourcis: RACC }));
  return { type: "champs", champs };
}

function diagnostiquer(e: ExerciceFormes, p: PhaseFormes, v: string[]): StatutVerification[] {
  if (p === "asymptotes") return [st(v[0] === "o0")];
  return demandes(e).map((dm, i) => statutLimite56(v[i] ?? "", dm.valeur));
}

function piegeFormes(e: ExerciceFormes, p: PhaseFormes, v: string[]): Frag[] | null {
  const d = e.d;
  if (p === "asymptotes") {
    if (e.forme === "coteFini") return [t("Une seule limite infinie en "), l(`${d.a}`), t(" suffit pour une asymptote verticale. Le point vide n'est pas une asymptote.")];
    if (e.forme === "tangente") return [t("La tangente n'est pas définie en "), l("\\dfrac{\\pi}{2}+k\\pi"), t(" : ses asymptotes sont espacées de "), l("\\pi"), t(". Elle n'a pas de limite en "), l("\\pm\\infty"), t(".")];
    return [t("Un point vide n'est pas une asymptote verticale : la limite en "), l(`${d.a}`), t(" est finie.")];
  }
  const ds = demandes(e);
  for (let i = 0; i < ds.length; i++) {
    const x = lireLimite(v[i] ?? "");
    if (x === null || memeLimite(x, ds[i]!.valeur)) continue;
    if (e.forme === "trou" && i < 2 && memeLimite(x, d.c!)) return [t("Le point plein donne "), l(`f(${d.a})`), t(", pas la limite : la courbe arrive sur le point vide.")];
    if (e.forme === "trou" && i === 2 && memeLimite(x, d.b!)) return [t("La valeur de f en a se lit sur le point plein, pas sur le point vide.")];
    if (e.forme === "coteFini" && i === 1 && !Number.isFinite(x)) return [t("À gauche de "), l(`${d.a}`), t(", la courbe s'arrête sur un point vide : la limite est son ordonnée.")];
    if (!Number.isFinite(ds[i]!.valeur) && x === -ds[i]!.valeur) return [t("Signe de l'infini : regarde si la branche monte ("), l("+\\infty"), t(") ou descend ("), l("-\\infty"), t(").")];
  }
  return null;
}

function reponseAttendue(e: ExerciceFormes, p: PhaseFormes): Frag[] {
  if (p === "asymptotes") return optionsAsymptotes(e)[0]!;
  const out: Frag[] = [];
  demandes(e).forEach((dm, i) => {
    if (i > 0) out.push(t(" ; "));
    out.push(l(`${dm.labelL}${valL(dm.valeur)}`));
  });
  return out;
}

function aide1(_e: ExerciceFormes, p: PhaseFormes): AideEcran {
  if (p === "limites")
    return { texte: [t("Une limite se lit sur l'axe vertical : vers quelle hauteur va la courbe ? À gauche de a ("), l("x\\to a^-"), t("), lis la branche juste avant ; à droite ("), l("x\\to a^+"), t("), juste après (cours, point 14).")] };
  return { texte: [t("Une limite infinie en a (même d'un seul côté) donne l'asymptote verticale "), l("x=a"), t(". Une limite finie b en "), l("\\pm\\infty"), t(" donne l'asymptote horizontale "), l("y=b"), t(".")] };
}

function aide2(e: ExerciceFormes, p: PhaseFormes): AideEcran | null {
  const d = e.d;
  if (p === "limites") {
    if (e.forme === "trou") return { texte: [t("Le point vide "), l(`(${d.a}\\,;${d.b})`), t(" donne les limites ; le point plein donne "), l(`f(${d.a})`), t(".")] };
    if (e.forme === "tangente") return { texte: [t("Suis la branche qui passe par "), l("(0\\,;f(0))"), t(" vers la droite : elle longe "), l("x=\\dfrac{\\pi}{2}"), t(".")] };
    return { texte: [t("À gauche de "), l(`x=${d.a}`), t(", la courbe s'arrête sur un point vide ; à droite, elle longe la droite en pointillés.")] };
  }
  return { texte: [t("Reprends les limites de l'écran précédent : lesquelles sont infinies en un réel ? Lesquelles sont finies en "), l("\\pm\\infty"), t(" ?")] };
}

function correction(e: ExerciceFormes): EtapeCorrection[] {
  const lignes: LigneCalcul[] = demandes(e).map((dm) => ligne(`${dm.labelL}${valL(dm.valeur)}`, dm.lecture));
  const out: EtapeCorrection[] = [
    utilise("a", [t("On lit chaque limite sur l'axe vertical, en suivant la branche du bon côté (cours, point 14).")]),
    calcul("a", lignes),
    resultat("a", reponseAttendue(e, "limites")),
  ];
  if (e.forme === "trou") out.push(piege("a", [t("Confondre la limite en a (point vide) et la valeur f(a) (point plein).")]));
  if (e.forme === "coteFini") out.push(piege("a", [t("Écrire ±∞ du côté du point vide : de ce côté, la limite est finie.")]));
  out.push(utilise("b", [t("Limite infinie en un réel a : asymptote verticale "), l("x=a"), t(". Limite finie b en "), l("\\pm\\infty"), t(" : asymptote horizontale "), l("y=b"), t(".")]));
  out.push(resultat("b", reponseAttendue(e, "asymptotes")));
  if (e.forme === "tangente") out.push(piege("b", [t("Croire que la tangente a une asymptote horizontale : en "), l("\\pm\\infty"), t(", elle n'a pas de limite.")]));
  return out;
}

export const DEFINITION_FORMES: DefinitionEcrans<ExerciceFormes, PhaseFormes> = {
  phases: () => ["limites", "asymptotes"],
  estChoix: (_e, p) => p === "asymptotes",
  mode,
  libelle: (_e, p) => (p === "limites" ? "Limites lues" : "Asymptotes"),
  consigneGenerale,
  figure: (e) => grapheSvg({ ...specFormes(e), carreau: 24, police: 11 }),
  consigne: (_e, p) => (p === "limites" ? [t("Lis chaque limite sur le graphique (un nombre, "), l("+\\infty"), t(" ou "), l("-\\infty"), t(").")] : [t("Quelles sont les asymptotes du graphique ?")]),
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeFormes,
  messageIllisible: () => "Limite non reconnue : écris un nombre (2, −1) ou un infini (+∞, −∞, « inf »). Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: reponseAttendue,
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
  bonneOption: () => "o0",
  correction,
};

function listeDemandesPapier(e: ExerciceFormes): Frag[] {
  const out: Frag[] = [];
  demandes(e).forEach((dm, i) => {
    if (i > 0) out.push(t(i === demandes(e).length - 1 ? " et " : ", "));
    out.push(l(dm.labelL.replace(/=$/, "")));
  });
  return out;
}

export const adaptateurFormes = adaptateurEcrans56<ExerciceFormes, PhaseFormes>({
  def: DEFINITION_FORMES,
  titreDocument: "Limites et asymptotes — lecture graphique — Évaluation",
  nomFichierBase: "lecture-graphique-limites-formes",
  catalogue: CATALOGUE_FORMES,
  genererLibre: genererFormes,
  genererVariante: (id) => construireFormes(id.replace("formes-", "") as FormeManuel),
  figurePapier: (e) => grapheSvg(specFormes(e)),
  consignePapier: (e) => [t("Lis sur le graphique "), ...listeDemandesPapier(e), t(". Donne ensuite les équations des asymptotes du graphique.")],
  reponseBreve: (e) => [...reponseAttendue(e, "limites"), t(". "), ...reponseAttendue(e, "asymptotes")],
  critere: (e, p) => (p === "limites" ? { points: 2.5, critere: [t("Limites lues (côté et signe) : "), ...reponseAttendue(e, "limites")] } : { points: 1.5, critere: [t("Asymptotes : "), ...reponseAttendue(e, "asymptotes")] }),
  erreursFrequentes: (e) =>
    e.forme === "trou"
      ? [{ description: [t("Limite en a lue sur le point plein")], cout: "0,5 pt par limite" }]
      : e.forme === "tangente"
        ? [{ description: [t("Côtés gauche et droit échangés")], cout: "0,5 pt par limite" }]
        : [{ description: [t("Asymptote verticale refusée parce qu'un côté a une limite finie")], cout: "0,5 pt" }],
  criteres: (e) => ({ methode: 0, piege: e.forme === "trou" ? 1 : 0, nombres: 0, lectures: ["limites", "asymptotes"] }),
  profil: (e) => ({ casParticulier: null, forme: `formes-${e.forme}` }),
});
