import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { figureCercle56 } from "../../communTrigo56/figureCercle56";
import { piL } from "../../communTrigo56/outilsTrigo56";
import type { Assoc, ExerciceAA, ExerciceCercle, ExerciceSimplifier, ExerciceValeur, Fn, ItemVF, Terme, TermeE } from "../index";
import { angleAssocie, ASSOCS, regle } from "../index";

/**
 * Couche C — textes de `56gen45` « Angles associés » : écritures (sin(π − a)…), consignes, options,
 * aides à deux niveaux (symétrie du cours, puis posée pour l'instance), réponses, figure du cercle de la
 * variante « cercle ». Renvois « (cours, point 6) ».
 */

type E = ExerciceAA;
export type PhaseAA = "vf1" | "vf2" | "vf3" | "reference" | "signe" | "valeur" | "terme1" | "terme2" | "resultat" | "c1" | "c2" | "c3";
type P = PhaseAA;

export const COURS = "(cours, point 6)";

export function phases(e: E): P[] {
  switch (e.variante) {
    case "vraiFaux":
      return ["vf1", "vf2", "vf3"];
    case "valeurExacte":
      return ["reference", "signe", "valeur"];
    case "simplifier":
      return ["terme1", "terme2", "resultat"];
    case "cercle":
      return ["c1", "c2", "c3"];
  }
}

export const estChoix = (_e: E, p: P): boolean => p !== "reference" && p !== "valeur" && p !== "resultat";

/* --- écritures ------------------------------------------------------------------------------ */

const ARG: Record<Assoc, string> = {
  moins: "-a",
  piMoins: "\\pi-a",
  piPlus: "\\pi+a",
  demiPiMoins: "\\dfrac{\\pi}{2}-a",
  demiPiPlus: "\\dfrac{\\pi}{2}+a",
};
export const argL = (assoc: Assoc): string => ARG[assoc];
/** « \sin(\pi-a) », « \cos\left(\dfrac{\pi}{2}+a\right) ». */
export const appelL = (fn: Fn, assoc: Assoc): string => (assoc.startsWith("demi") ? `\\${fn}\\left(${ARG[assoc]}\\right)` : `\\${fn}(${ARG[assoc]})`);
export const termeL = (t: Terme): string => `${t.signe < 0 ? "-" : ""}\\${t.fn} a`;
export const egaliteL = (it: ItemVF): string => `${appelL(it.fn, it.assoc)}=${termeL(it.droite)}`;
export const egaliteVraieL = (it: { fn: Fn; assoc: Assoc }): string => `${appelL(it.fn, it.assoc)}=${termeL(regle(it.fn, it.assoc)!)}`;

/** Description de la symétrie qui envoie le point image de a sur celui de l'angle associé. */
export const SYMETRIE: Record<Assoc, string> = {
  moins: "symétrique par rapport à l'axe horizontal : même abscisse (cosinus), ordonnée (sinus) opposée",
  piMoins: "symétrique par rapport à l'axe vertical : même ordonnée (sinus), abscisse (cosinus) opposée",
  piPlus: "symétrique par rapport au centre O : abscisse et ordonnée opposées",
  demiPiMoins: "symétrique par rapport à la droite y = x : abscisse et ordonnée échangées",
  demiPiPlus: "image par un quart de tour : le nouveau cosinus est l'opposé de sin a, le nouveau sinus est cos a",
};
/** Position du point associé, décrite à partir de M (variante « cercle »). */
const IMAGE_DE_M: Record<Assoc, string> = {
  moins: "le symétrique de M par rapport à l'axe horizontal",
  piMoins: "le symétrique de M par rapport à l'axe vertical",
  piPlus: "le symétrique de M par rapport au centre O",
  demiPiMoins: "le symétrique de M par rapport à la droite d'équation y = x",
  demiPiPlus: "l'image de M par un quart de tour dans le sens positif",
};
const NOM_ASSOC: Record<Assoc, string> = { moins: "−a", piMoins: "π − a", piPlus: "π + a", demiPiMoins: "π/2 − a", demiPiPlus: "π/2 + a" };
export const nomAssoc = (a: Assoc): string => NOM_ASSOC[a];

export const thetaL = (e: ExerciceValeur): string => piL(e.theta);
export const refL = (e: ExerciceValeur): string => piL(e.ref);
/** Appel de l'énoncé : « \sin\dfrac{5\pi}{6} », « \tan\left(-\dfrac{\pi}{3}\right) ». */
export const appelValeurL = (e: ExerciceValeur): string => (e.theta.n < 0 ? `\\${e.fn}\\left(${thetaL(e)}\\right)` : `\\${e.fn}${thetaL(e)}`);

const VALEURS: Record<Fn, Record<number, string>> = {
  sin: { 6: "\\dfrac{1}{2}", 4: "\\dfrac{\\sqrt{2}}{2}", 3: "\\dfrac{\\sqrt{3}}{2}" },
  cos: { 6: "\\dfrac{\\sqrt{3}}{2}", 4: "\\dfrac{\\sqrt{2}}{2}", 3: "\\dfrac{1}{2}" },
  tan: { 6: "\\dfrac{\\sqrt{3}}{3}", 4: "1", 3: "\\sqrt{3}" },
};
/** f(a) exacte (a = π/6, π/4, π/3). */
export const valeurRefL = (e: ExerciceValeur): string => VALEURS[e.fn][e.ref.d];
export const valeurL = (e: ExerciceValeur): string => `${e.positif ? "" : "-"}${valeurRefL(e)}`;
/** Règle du cours appliquée (« \sin(\pi-a)=\sin a »). */
export const regleValeurL = (e: ExerciceValeur): string => egaliteVraieL({ fn: e.fn, assoc: e.assoc });

/** « \pi-\dfrac{\pi}{6} », « \dfrac{\pi}{6}-\pi », « 2\pi-\dfrac{\pi}{6} ». */
export function decompositionL(e: ExerciceValeur): string {
  const r = refL(e);
  switch (e.forme) {
    case "piMoins":
      return `\\pi-${r}`;
    case "piPlus":
      return `\\pi+${r}`;
    case "aMoinsPi":
      return `${r}-\\pi`;
    case "moins":
      return `-${r}`;
    case "deuxPiMoins":
      return `2\\pi-${r}`;
  }
}

export const appelEL = (t: TermeE): string => appelL(t.fn, t.assoc);
export const expressionL = (e: ExerciceSimplifier): string => `${appelEL(e.t1)}${e.signe2 > 0 ? "+" : "-"}${appelEL(e.t2)}`;
/** « 2\sin a », « \sin a-\cos a », « 0 ». */
export function combinaisonL(cs: number, cc: number): string {
  const morceau = (c: number, nom: string, premier: boolean) => {
    if (c === 0) return "";
    const signe = c < 0 ? "-" : premier ? "" : "+";
    return `${signe}${Math.abs(c) === 1 ? "" : Math.abs(c)}\\${nom} a`;
  };
  const s = morceau(cs, "sin", true) + morceau(cc, "cos", cs === 0);
  return s === "" ? "0" : s;
}
export const resultatL = (e: ExerciceSimplifier): string => combinaisonL(e.cs, e.cc);

/* --- consignes ------------------------------------------------------------------------------ */

export function consigneGenerale(e: E): Frag[] {
  switch (e.variante) {
    case "vraiFaux":
      return [tx("Vrai ou faux ? Réponds par lecture sur le cercle trigonométrique ("), lx("a"), tx(" est un réel quelconque).")];
    case "valeurExacte":
      return [tx("Sans calculatrice, détermine la valeur exacte de "), lx(appelValeurL(e)), tx(" à l'aide d'un angle associé.")];
    case "simplifier":
      return [tx("On considère l'expression "), lx(`E=${expressionL(e)}`), tx(", où "), lx("a"), tx(" est un réel.")];
    case "cercle":
      return [tx("Sur le cercle trigonométrique, M est le point image du réel "), lx("a"), tx(". Les points N, P, Q, R et S sont les points images de "), lx("-a"), tx(", "), lx("\\pi-a"), tx(", "), lx("\\pi+a"), tx(", "), lx("\\dfrac{\\pi}{2}-a"), tx(" et "), lx("\\dfrac{\\pi}{2}+a"), tx(", dans le désordre.")];
  }
}

const INDICE: Partial<Record<P, number>> = { vf1: 0, vf2: 1, vf3: 2, c1: 0, c2: 1, c3: 2 };

export function libelle(e: E, p: P): string {
  if (p.startsWith("vf")) return `Affirmation ${(INDICE[p] ?? 0) + 1}`;
  if (p.startsWith("c") && e.variante === "cercle") return `Image de ${nomAssoc(e.cibles[INDICE[p] ?? 0])}`;
  return { reference: "Angle de référence", signe: "Signe du résultat", valeur: "Valeur exacte", terme1: "Premier terme", terme2: "Second terme", resultat: "Expression simplifiée" }[p as "reference"];
}

export function consigne(e: E, p: P): Frag[] {
  if (e.variante === "vraiFaux") {
    const it = e.items[INDICE[p] ?? 0];
    return [tx("Cette égalité est-elle vraie pour tout réel "), lx("a"), tx(" ? "), lx(egaliteL(it))];
  }
  if (e.variante === "cercle") return [tx("Quel point est l'image de "), lx(argL(e.cibles[INDICE[p] ?? 0])), tx(" ?")];
  switch (p) {
    case "reference":
      return [tx("Écris "), lx(e.variante === "valeurExacte" ? thetaL(e) : "\\theta"), tx(" à l'aide d'un angle aigu "), lx("a"), tx(", comme "), lx("\\pi-a"), tx(", "), lx("\\pi+a"), tx(" ou "), lx("-a"), tx(" (à un tour près). Quel est cet angle "), lx("a"), tx(" ?")];
    case "signe":
      return e.variante === "valeurExacte" ? [tx("Quel est le signe de "), lx(appelValeurL(e)), tx(" ?")] : [];
    case "valeur":
      return e.variante === "valeurExacte" ? [tx("Donne la valeur exacte de "), lx(appelValeurL(e)), tx(".")] : [];
    case "terme1":
      return e.variante === "simplifier" ? [tx("Simplifie le premier terme : "), lx(`${appelEL(e.t1)}=\\ ?`)] : [];
    case "terme2":
      return e.variante === "simplifier" ? [tx("Simplifie le second terme : "), lx(`${appelEL(e.t2)}=\\ ?`)] : [];
    case "resultat":
      return [tx("Écris "), lx("E"), tx(" simplifiée, avec "), lx("\\sin a"), tx(" et "), lx("\\cos a"), tx(" seulement.")];
    default:
      return [];
  }
}

/* --- modes ---------------------------------------------------------------------------------- */

const OPTIONS_VF: OptionEcran[] = [
  { id: "vrai", fragments: [tx("Vrai")] },
  { id: "faux", fragments: [tx("Faux")] },
];
const OPTIONS_SIGNE: OptionEcran[] = [
  { id: "positif", fragments: [tx("Positif")] },
  { id: "negatif", fragments: [tx("Négatif")] },
];
export const OPTIONS_TERME: OptionEcran[] = [
  { id: "sin+", fragments: [lx("\\sin a")] },
  { id: "sin-", fragments: [lx("-\\sin a")] },
  { id: "cos+", fragments: [lx("\\cos a")] },
  { id: "cos-", fragments: [lx("-\\cos a")] },
];
const idTerme = (t: Terme): string => `${t.fn}${t.signe > 0 ? "+" : "-"}`;

function optionsLettres(e: ExerciceCercle): OptionEcran[] {
  return ASSOCS.map((as) => e.lettres[as])
    .sort()
    .map((l) => ({ id: l, fragments: [tx(`Le point ${l}`)] }));
}

const RACCOURCIS_VALEUR = [
  { libelle: "√", texte: "√" },
  { libelle: "π", texte: "π" },
];
const RACCOURCIS_EXPR = [
  { libelle: "sin a", texte: "sin a" },
  { libelle: "cos a", texte: "cos a" },
];

export function mode(e: E, p: P): ModeEcran {
  if (e.variante === "vraiFaux") return { type: "choix", options: OPTIONS_VF };
  if (e.variante === "cercle") return { type: "choix", options: optionsLettres(e) };
  if (p === "signe") return { type: "choix", options: OPTIONS_SIGNE };
  if (p === "terme1" || p === "terme2") return { type: "choix", options: OPTIONS_TERME };
  if (p === "reference") return { type: "champs", champs: [{ label: "Angle aigu a", labelLatex: "a=", placeholder: "ex. : π/4", raccourcis: [{ libelle: "π", texte: "π" }] }] };
  if (p === "valeur") return { type: "champs", champs: [{ label: "Valeur exacte", labelLatex: e.variante === "valeurExacte" ? `${appelValeurL(e)}=` : "", placeholder: "ex. : −√2/2", raccourcis: RACCOURCIS_VALEUR }] };
  return { type: "champs", champs: [{ label: "E simplifiée", labelLatex: "E=", placeholder: "ex. : 2 sin a − cos a", raccourcis: RACCOURCIS_EXPR }] };
}

export function bonneOption(e: E, p: P): string {
  if (e.variante === "vraiFaux") return e.items[INDICE[p] ?? 0].vrai ? "vrai" : "faux";
  if (e.variante === "cercle") return e.lettres[e.cibles[INDICE[p] ?? 0]];
  if (p === "signe" && e.variante === "valeurExacte") return e.positif ? "positif" : "negatif";
  if (e.variante === "simplifier" && (p === "terme1" || p === "terme2")) {
    const t = p === "terme1" ? e.t1 : e.t2;
    return idTerme(regle(t.fn, t.assoc)!);
  }
  return "";
}

/* --- aides ---------------------------------------------------------------------------------- */

function assocDe(e: E, p: P): Assoc | null {
  if (e.variante === "vraiFaux") return e.items[INDICE[p] ?? 0].assoc;
  if (e.variante === "cercle") return e.cibles[INDICE[p] ?? 0];
  if (e.variante === "simplifier") return p === "terme1" ? e.t1.assoc : p === "terme2" ? e.t2.assoc : null;
  return null;
}

export function aide1(e: E, p: P): AideEcran {
  const as = assocDe(e, p);
  if (as) {
    if (e.variante === "cercle") return { texte: [tx(`Chaque angle associé correspond à une symétrie du point M, ou à un quart de tour ${COURS}.`)] };
    return { texte: [tx(`Place le point image de a, puis celui de ${nomAssoc(as)} : quelle symétrie passe de l'un à l'autre ${COURS} ?`)] };
  }
  switch (p) {
    case "reference":
      return { texte: [tx(`Situe le point image sur le cercle, puis cherche l'angle aigu qui le relie à l'axe horizontal ${COURS}.`)] };
    case "signe":
      return { texte: [tx("Le sinus est positif en haut, le cosinus à droite ; la tangente est positive quand sinus et cosinus ont le même signe.")] };
    case "valeur":
      return { texte: [tx("Valeurs remarquables (vues en 4e) :")], latex: "\\sin\\dfrac{\\pi}{6}=\\cos\\dfrac{\\pi}{3}=\\dfrac{1}{2},\\quad \\sin\\dfrac{\\pi}{4}=\\cos\\dfrac{\\pi}{4}=\\dfrac{\\sqrt{2}}{2},\\quad \\tan\\dfrac{\\pi}{3}=\\sqrt{3}" };
    case "resultat":
      return { texte: [tx("Remplace chaque terme par sa forme simplifiée, puis regroupe les termes en sin a et en cos a.")] };
    default:
      return { texte: [] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  const as = assocDe(e, p);
  if (as) {
    if (e.variante === "cercle") {
      return { texte: [tx(`Ici, le point image de ${nomAssoc(as)} est ${IMAGE_DE_M[as]}.`)] };
    }
    return { texte: [tx(`Ici, le point image de ${nomAssoc(as)} est ${SYMETRIE[as]}.`)] };
  }
  if (e.variante === "valeurExacte") {
    switch (p) {
      case "reference":
        return { texte: [tx("Ici, "), lx(`${thetaL(e)}=${decompositionL(e).replace(refL(e), "a")}`), tx(" : trouve la valeur de "), lx("a"), tx(".")] };
      case "signe":
        return { texte: [tx(`Ici, le point image de θ est dans le ${{ piMoins: "deuxième", piPlus: "troisième", moins: "quatrième" }[e.assoc]} quadrant.`)] };
      case "valeur":
        return { texte: [tx("Ici, utilise "), lx(regleValeurL(e)), tx(" avec "), lx(`a=${refL(e)}`), tx(".")] };
    }
  }
  if (e.variante === "simplifier" && p === "resultat") return { texte: [tx("Attention au signe placé devant le second terme : "), lx(e.signe2 > 0 ? "+" : "-"), tx(".")] };
  return null;
}

export function messageIllisible(_e: E, p: P): string {
  if (p === "reference") return "Écris un angle avec π, par exemple π/4. Cette saisie ne compte pas comme une tentative.";
  if (p === "valeur") return "Écris un nombre exact, par exemple −√3/2 ou 1/2. Cette saisie ne compte pas comme une tentative.";
  if (p === "resultat") return "Écris une expression avec sin a et cos a, par exemple 2 sin a − cos a, ou 0. Cette saisie ne compte pas comme une tentative.";
  return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses ------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  if (e.variante === "vraiFaux") {
    const it = e.items[INDICE[p] ?? 0];
    return it.vrai ? [tx("Vrai : "), lx(egaliteVraieL(it))] : [tx("Faux : en fait, "), lx(egaliteVraieL(it))];
  }
  if (e.variante === "cercle") {
    const as = e.cibles[INDICE[p] ?? 0];
    return [tx(`Le point ${e.lettres[as]} est l'image de `), lx(argL(as)), tx(".")];
  }
  if (e.variante === "valeurExacte") {
    switch (p) {
      case "reference":
        return [lx(`${thetaL(e)}=${decompositionL(e)}`), tx(", donc "), lx(`a=${refL(e)}`)];
      case "signe":
        return [lx(appelValeurL(e)), tx(e.positif ? " est positif." : " est négatif.")];
      default:
        return [lx(`${appelValeurL(e)}=${valeurL(e)}`)];
    }
  }
  if (e.variante === "simplifier") {
    if (p === "terme1" || p === "terme2") {
      const t = p === "terme1" ? e.t1 : e.t2;
      return [lx(egaliteVraieL(t))];
    }
    return [lx(`E=${resultatL(e)}`)];
  }
  return [];
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  const as = assocDe(e, p);
  if (as) return `Le point image de ${nomAssoc(as)} est ${SYMETRIE[as]}.`;
  return "Le quadrant du point image donne le signe : sinus positif en haut, cosinus positif à droite.";
}

export function reponseBreve(e: E): Frag[] {
  switch (e.variante) {
    case "vraiFaux":
      return e.items.flatMap((it, i) => [tx(`${"abc"[i]}) ${it.vrai ? "vrai" : "faux"}${i < 2 ? " ; " : "."}`)]);
    case "valeurExacte":
      return reponse(e, "valeur");
    case "simplifier":
      return [lx(`E=${resultatL(e)}`)];
    case "cercle":
      return e.cibles.flatMap((as, i) => [tx(`${"abc"[i]}) `), lx(argL(as)), tx(` : ${e.lettres[as]}${i < 2 ? " ; " : "."}`)]);
  }
}

/** Figure de la variante « cercle » (écran et papier) : M (image de a, rayon tracé) et les cinq points
 * associés, sans nom d'angle. */
export function figureCercle(e: ExerciceCercle): string {
  return figureCercle56({
    points: [{ a: e.a, label: "M", rayon: true, accent: true }, ...ASSOCS.map((as) => ({ a: angleAssocie(as, e.a), label: e.lettres[as] }))],
    ariaLabel: "Cercle trigonométrique : le point M et cinq points nommés N, P, Q, R, S",
  });
}
