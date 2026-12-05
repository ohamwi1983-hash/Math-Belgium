import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { add, cosExact, mul, piLatex, rat, reduire02, sinExact, tanExact, val, type Rat } from "../../../5e-4h/moteur5e/trigExact";
import { estNexistePas } from "../../../5e-4h/moteur5e/saisieTrig";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir56, estDecimaleSeule, lireT56, statutT56 } from "../communTrigo56";
import { ANGLES_REMARQUABLES } from "./moteur/modeleAnglesRadians";
import { figureCercleRadians } from "./ui/figureCercleRadians";

/**
 * 56gen33, variante AJOUTÉE EN FIN de catalogue « Mesure principale » (manuel 5e (6h), synthèses 3–4,
 * figure 19, exercice 2). Un angle très grand ou négatif, donné en radians (17π/6, −23π/4…) ou en degrés
 * (1 230°, −495°…). Écrans : (conversion en radians si l'angle est en degrés), mesure principale dans
 * ]−π ; π], cos et sin exacts, tan LUE SUR LA TANGENTE au cercle en A(1 ; 0) (ou « n'existe pas »).
 */

export type PhasePrincipale = "radians" | "principale" | "cosSin" | "tangente";

export interface ExercicePrincipale {
  famille56: "principale";
  /** Mesure principale (coefficient de π) dans ]−1 ; 1]. */
  p: Rat;
  /** Tours ajoutés : θ = p + 2·tours (non nul). */
  tours: number;
  enDegres: boolean;
}

export const CATALOGUE_PRINCIPALE = [{ id: "principale", label: "Mesure principale dans ]−π ; π] (radians ou degrés), tangente sur le cercle" }];

export function estPrincipale(x: unknown): x is ExercicePrincipale {
  return !!x && (x as ExercicePrincipale).famille56 === "principale";
}

export function genererPrincipale(): ExercicePrincipale {
  const c = choisir56(ANGLES_REMARQUABLES);
  const p = val(c) > 1 ? add(c, rat(-2)) : c;
  const tours = choisir56([-3, -2, -1, 1, 2, 3]);
  return { famille56: "principale", p, tours, enDegres: Math.random() < 0.4 };
}

const t = tx;
const l = lx;
const theta = (e: ExercicePrincipale): Rat => add(e.p, mul(rat(2), rat(e.tours)));
const degres = (e: ExercicePrincipale) => Math.round(val(theta(e)) * 180);
const degL = (x: number) => `${x < 0 ? "-" : ""}${Math.abs(x) >= 10000 ? Math.abs(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") : Math.abs(x)}^\\circ`;
const thetaL = (e: ExercicePrincipale) => (e.enDegres ? degL(degres(e)) : piLatex(theta(e)));
const INTERVALLE = "]-\\pi\\,;\\,\\pi]";
/** Angle de référence dans [0 ; π/2] (coefficient de π). */
function angleRef(e: ExercicePrincipale): Rat {
  const a = rat(Math.abs(e.p.n), e.p.d);
  return val(a) > 0.5 ? add(rat(1), rat(-a.n, a.d)) : a;
}

function consigneGenerale(e: ExercicePrincipale): Frag[] {
  return [t("On donne l'angle orienté "), l(`\\theta=${thetaL(e)}`), t(e.enDegres ? "." : " (en radians).")];
}

function figureTangente(e: ExercicePrincipale): string {
  const S = 80;
  const W = 300;
  const H = 300;
  const cx = 120;
  const cy = 150;
  const f2 = (x: number) => (Math.round(x * 100) / 100).toString();
  const police = 'font-family="Georgia, \'Times New Roman\', serif"';
  const a = val(e.p) * Math.PI;
  const mx = cx + S * Math.cos(a);
  const my = cy - S * Math.sin(a);
  const p: string[] = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`];
  p.push(`<line x1="20" y1="${cy}" x2="${W - 10}" y2="${cy}" stroke="#555" stroke-width="1"/>`);
  p.push(`<line x1="${cx}" y1="${H - 10}" x2="${cx}" y2="10" stroke="#555" stroke-width="1"/>`);
  p.push(`<circle cx="${cx}" cy="${cy}" r="${S}" fill="none" stroke="#222" stroke-width="1.3"/>`);
  // Tangente en A(1 ; 0), graduée de −2 à 2.
  const xa = cx + S;
  p.push(`<line x1="${xa}" y1="8" x2="${xa}" y2="${H - 8}" stroke="#b65c1f" stroke-width="1.4"/>`);
  for (let k = -1.5; k <= 1.5001; k += 0.5) {
    const y = cy - k * S;
    p.push(`<line x1="${xa - 4}" y1="${f2(y)}" x2="${xa + 4}" y2="${f2(y)}" stroke="#b65c1f" stroke-width="1"/>`);
    if (Number.isInteger(k) && k !== 0) p.push(`<text x="${xa + 8}" y="${f2(y + 4)}" font-size="11" ${police} fill="#b65c1f">${k < 0 ? "−" : ""}${Math.abs(k)}</text>`);
  }
  const co = Math.cos(a);
  if (Math.abs(co) > 1e-9) {
    const tg = Math.tan(a);
    const yT = cy - tg * S;
    // Droite (OM) prolongée jusqu'à la tangente (dans le cadre).
    const ext = Math.max(-1.8, Math.min(1.8, tg));
    const kx = Math.abs(tg) < 1e-9 ? 1 : ext / tg;
    p.push(`<line x1="${f2(cx - (co < 0 ? S * 1.2 * Math.cos(a) : 0))}" y1="${f2(cy + (co < 0 ? S * 1.2 * Math.sin(a) : 0))}" x2="${f2(cx + S * kx)}" y2="${f2(cy - S * kx * tg)}" stroke="#1a7f37" stroke-width="1.3" stroke-dasharray="${co < 0 ? "5 3" : "0"}"/>`);
    if (Math.abs(tg) <= 1.8) {
      p.push(`<circle cx="${xa}" cy="${f2(yT)}" r="3" fill="#1a7f37"/>`);
      p.push(`<text x="${xa - 8}" y="${f2(yT - 6)}" font-size="13" ${police} fill="#1a7f37" text-anchor="end">T</text>`);
    }
  } else {
    p.push(`<line x1="${cx}" y1="${cy}" x2="${f2(mx)}" y2="${f2(my)}" stroke="#1a7f37" stroke-width="1.3"/>`);
  }
  p.push(`<circle cx="${f2(mx)}" cy="${f2(my)}" r="3" fill="#222"/>`);
  p.push(`<text x="${f2(mx + (Math.cos(a) >= 0 ? -14 : 8))}" y="${f2(my + (Math.sin(a) >= 0 ? -6 : 16))}" font-size="13" ${police} fill="#222">M</text>`);
  p.push(`<text x="${cx - 12}" y="${cy + 16}" font-size="13" ${police} fill="#222">O</text>`);
  p.push(`<text x="${xa + 6}" y="${cy + 16}" font-size="13" ${police} fill="#222">A</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cercle trigonométrique et tangente en A">${p.join("")}</svg>`;
}

function consigne(_e: ExercicePrincipale, p: PhasePrincipale): Frag[] {
  if (p === "radians") return [t("Écris "), l("\\theta"), t(" en radians (valeur exacte).")];
  if (p === "principale") return [t("Donne la mesure principale de "), l("\\theta"), t(", c'est-à-dire la mesure du même angle dans "), l(INTERVALLE), t(".")];
  if (p === "cosSin") return [t("Donne les valeurs exactes de "), l("\\cos\\theta"), t(" et de "), l("\\sin\\theta"), t(".")];
  return [t("La droite (OM) coupe la tangente au cercle en A au point T. Donne la valeur exacte de "), l("\\tan\\theta"), t(", ou écris « n'existe pas ».")];
}

/** Consigne à l'écran (lot 2 de la saisie) : « n'existe pas » se choisit par un bouton. */
function consigneEcran(e: ExercicePrincipale, p: PhasePrincipale): Frag[] {
  if (p === "tangente") return [t("La droite (OM) coupe la tangente au cercle en A au point T. Calcule la valeur exacte de "), l("\\tan\\theta"), t(", si elle existe.")];
  return consigne(e, p);
}

function mode(_e: ExercicePrincipale, p: PhasePrincipale): ModeEcran {
  if (p === "radians") return { type: "champs", champs: [{ label: "θ en radians", labelLatex: "\\theta=", unite: "rad", placeholder: "ex : 41π/7 ou 41pi/7" }] };
  if (p === "principale") return { type: "champs", champs: [{ label: "mesure principale", labelLatex: "\\theta_p=", unite: "rad", placeholder: "ex : −2π/7 ou -2pi/7" }] };
  if (p === "cosSin")
    return {
      type: "champs",
      champs: [
        { label: "cos θ", labelLatex: "\\cos\\theta=", placeholder: "ex : −√7/4 ou -sqrt(7)/4" },
        { label: "sin θ", labelLatex: "\\sin\\theta=", placeholder: "ex : −√7/4 ou -sqrt(7)/4" },
      ],
    };
  return { type: "champs", champs: [{ label: "tan θ", labelLatex: "\\tan\\theta=", placeholder: "ex : −√7/3 ou -sqrt(7)/3", saisie: { type: "existence", valeur: "n'existe pas" } }] };
}

const cosV = (e: ExercicePrincipale) => cosExact(reduire02(e.p));
const sinV = (e: ExercicePrincipale) => sinExact(reduire02(e.p));
const tanV = (e: ExercicePrincipale) => tanExact(reduire02(e.p));

function diagnostiquer(e: ExercicePrincipale, p: PhasePrincipale, v: string[]): StatutVerification[] {
  if (p === "radians") return [statutT56(v[0], val(theta(e)) * Math.PI)];
  if (p === "principale") {
    const x = lireT56(v[0]);
    if (x === null) return ["parse_error"];
    return [Math.abs(x - val(e.p) * Math.PI) < 1e-9 ? "correct" : "not_equivalent"];
  }
  if (p === "cosSin") return [statutT56(v[0], cosV(e).valeur), statutT56(v[1], sinV(e).valeur)];
  const tg = tanV(e);
  if (estNexistePas(v[0])) return [tg === null ? "correct" : "not_equivalent"];
  const x = lireT56(v[0]);
  if (x === null) return ["parse_error"];
  return [tg !== null && Math.abs(x - tg.valeur) < 1e-9 ? "correct" : "not_equivalent"];
}

function approchee(e: ExercicePrincipale, p: PhasePrincipale, v: string[]): string | null {
  const msg = "C'est une valeur approchée : la valeur exacte est demandée (avec π ou une racine carrée). Cette saisie ne compte pas comme une tentative.";
  const cibles: (number | null)[] = p === "radians" ? [val(theta(e)) * Math.PI] : p === "principale" ? [val(e.p) * Math.PI] : p === "cosSin" ? [cosV(e).valeur, sinV(e).valeur] : [tanV(e)?.valeur ?? null];
  for (let i = 0; i < cibles.length; i++) {
    const c = cibles[i];
    if (c === null || !estDecimaleSeule(v[i] ?? "")) continue;
    const x = lireT56(v[i]);
    if (x !== null && Math.abs(x - c) > 1e-9 && Math.abs(x - c) < 0.01 * Math.max(1, Math.abs(c))) return msg;
  }
  return null;
}

function piegePrincipale(e: ExercicePrincipale, p: PhasePrincipale, v: string[]): Frag[] | null {
  if (p === "tangente" && estNexistePas(v[0])) return [t("Ici "), l("\\cos\\theta\\neq 0"), t(" : la droite (OM) coupe bien la tangente.")];
  const x = lireT56(v[0]);
  if (x === null) return null;
  if (p === "radians" && Math.abs(x - degres(e) / 180) < 1e-9) return [t("Tu as divisé par 180 : il faut aussi multiplier par "), l("\\pi"), t(".")];
  if (p === "principale") {
    const r02 = val(reduire02(e.p)) * Math.PI;
    if (Math.abs(x - r02) < 1e-9 && val(e.p) < 0) return [t("Cette mesure est dans "), l("[0\\,;\\,2\\pi["), t(". La mesure principale doit être dans "), l(INTERVALLE), t(" : retire encore un tour.")];
    if (Math.abs(x + Math.PI) < 1e-9) return [t("L'intervalle "), l(INTERVALLE), t(" est ouvert en "), l("-\\pi"), t(" : la mesure principale de ce point est "), l("\\pi"), t(".")];
    const memePoint = Math.abs(Math.cos(x) - Math.cos(val(e.p) * Math.PI)) < 1e-6 && Math.abs(Math.sin(x) - Math.sin(val(e.p) * Math.PI)) < 1e-6;
    if (memePoint) return [t("C'est bien le même point image, mais cette mesure n'est pas dans "), l(INTERVALLE), t(".")];
    return [t("Cet angle n'a pas le même point image : la différence avec "), l("\\theta"), t(" doit être un multiple de "), l("2\\pi"), t(".")];
  }
  if (p === "cosSin" && Math.abs(x - sinV(e).valeur) < 1e-9 && Math.abs(x - cosV(e).valeur) > 1e-9) return [t("Le cosinus est l'abscisse du point M (et le sinus son ordonnée).")];
  if (p === "tangente") {
    const tg = tanV(e);
    if (tg && Math.abs(x + tg.valeur) < 1e-9 && tg.valeur !== 0) return [t("Attention au signe : T est au-dessus de A si "), l("\\tan\\theta>0"), t(", en dessous sinon.")];
    if (tg && Math.abs(x - 1 / tg.valeur) < 1e-9) return [l("\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}"), t(", pas l'inverse.")];
  }
  return null;
}

function reponseAttendue(e: ExercicePrincipale, p: PhasePrincipale): Frag[] {
  if (p === "radians") return [l(`\\theta=${piLatex(theta(e))}`)];
  if (p === "principale") return [l(`\\theta_p=${piLatex(e.p)}`)];
  if (p === "cosSin") return [l(`\\cos\\theta=${cosV(e).latex}`), t(" et "), l(`\\sin\\theta=${sinV(e).latex}`)];
  const tg = tanV(e);
  return tg ? [l(`\\tan\\theta=${tg.latex}`)] : [l("\\tan\\theta"), t(" n'existe pas : (OM) est parallèle à la tangente ("), l("\\cos\\theta=0"), t(").")];
}

function aide1(_e: ExercicePrincipale, p: PhasePrincipale): AideEcran {
  if (p === "radians") return { texte: [t("Un demi-tour mesure 180° ou "), l("\\pi"), t(" radians : le tableau est proportionnel.")], latex: "\\theta_{\\text{rad}}=\\theta_{\\text{deg}}\\cdot\\dfrac{\\pi}{180}" };
  if (p === "principale") return { texte: [t("Ajouter ou retirer des tours ne change pas le point image : "), l("\\theta"), t(" et "), l("\\theta+2k\\pi"), t(" ont le même point. Choisis k pour arriver dans "), l(INTERVALLE), t(".")] };
  if (p === "cosSin") return { texte: [t("Le point image a pour coordonnées "), l("(\\cos\\theta\\,;\\,\\sin\\theta)"), t(". Lis-les sur le cercle quadrillé.")] };
  return { texte: [t("L'ordonnée du point T sur la tangente en A vaut "), l("\\tan\\theta"), t(".")], latex: "\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}" };
}

function aide2(e: ExercicePrincipale, p: PhasePrincipale): AideEcran | null {
  if (p === "radians") return { texte: [t("Ici :")], latex: `\\theta=${degres(e)}\\cdot\\dfrac{\\pi}{180}` };
  if (p === "principale") return { texte: [t(`Ici, ${Math.abs(e.tours)} tour${Math.abs(e.tours) > 1 ? "s" : ""} à ${e.tours > 0 ? "retirer" : "ajouter"} : `), l(`${e.tours > 0 ? "-" : "+"}${Math.abs(e.tours) * 2}\\pi`), t(".")] };
  if (p === "cosSin") return { texte: [t("Angle de référence, dans le premier quadrant : "), l(piLatex(angleRef(e))), t(". Le signe se lit au quadrant de M.")] };
  const tg = tanV(e);
  return tg ? { texte: [t("Ici :")], latex: `\\tan\\theta=\\dfrac{${sinV(e).latex}}{${cosV(e).latex}}` } : { texte: [t("Ici "), l("\\cos\\theta=0"), t(" : M est sur l'axe vertical.")] };
}

function correction(e: ExercicePrincipale): EtapeCorrection[] {
  const out: EtapeCorrection[] = [];
  const L = "abcd";
  let i = 0;
  if (e.enDegres) {
    out.push(calcul(L[i], [ligne(`\\theta=${degres(e)}\\cdot\\dfrac{\\pi}{180}=${piLatex(theta(e))}`)], [t("Proportionnalité (180° ↔ π) :")]));
    i++;
  }
  out.push(utilise(L[i], [l("\\theta"), t(" et "), l("\\theta+2k\\pi"), t(" ont le même point image ; la mesure principale est dans "), l(INTERVALLE), t(".")]));
  out.push(calcul(L[i], [ligne(`\\theta_p=${piLatex(theta(e))}${e.tours > 0 ? "-" : "+"}${Math.abs(e.tours) * 2}\\pi=${piLatex(e.p)}`)]));
  out.push(piege(L[i], [t("S'arrêter dans "), l("[0\\,;\\,2\\pi["), t(" quand le point est sous l'axe horizontal (la mesure principale est alors négative).")]));
  i++;
  out.push(resultat(L[i], reponseAttendue(e, "cosSin")));
  i++;
  const tg = tanV(e);
  out.push(tg ? calcul(L[i], [ligne(`\\tan\\theta=\\dfrac{${sinV(e).latex}}{${cosV(e).latex}}=${tg.latex}`)], [t("Ordonnée de T, ou quotient :")]) : resultat(L[i], reponseAttendue(e, "tangente")));
  return out;
}

export const DEFINITION_PRINCIPALE: DefinitionEcrans<ExercicePrincipale, PhasePrincipale> = {
  phases: (e) => (e.enDegres ? ["radians", "principale", "cosSin", "tangente"] : ["principale", "cosSin", "tangente"]),
  estChoix: () => false,
  mode,
  libelle: (_e, p) => ({ radians: "Angle en radians", principale: "Mesure principale", cosSin: "Cosinus et sinus", tangente: "Tangente lue sur le cercle" })[p],
  consigneGenerale,
  figure: (e, p) => (p === "tangente" ? figureTangente(e) : p === "cosSin" ? figureCercleRadians({ reduit: reduire02(e.p) }) : figureCercleRadians({ reduit: null })),
  consigne,
  consigneEcran,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegePrincipale,
  messageIllisible: () => MESSAGES_56.valeurExacte,
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  correction,
};

export const adaptateurPrincipale = adaptateurEcrans56<ExercicePrincipale, PhasePrincipale>({
  def: DEFINITION_PRINCIPALE,
  titreDocument: "Angles en radians sur le cercle — Évaluation",
  nomFichierBase: "mesure-principale",
  catalogue: CATALOGUE_PRINCIPALE,
  genererLibre: genererPrincipale,
  genererVariante: () => genererPrincipale(),
  figurePapier: () => figureCercleRadians({ reduit: null }),
  consignePapier: (e) => [
    ...(e.enDegres ? [t("Écris "), l("\\theta"), t(" en radians, puis donne ")] : [t("Donne ")]),
    t("sa mesure principale dans "),
    l(INTERVALLE),
    t(", les valeurs exactes de "),
    l("\\cos\\theta"),
    t(" et "),
    l("\\sin\\theta"),
    t(", et celle de "),
    l("\\tan\\theta"),
    t(" lue sur la tangente au cercle en A(1 ; 0) (ou dis pourquoi elle n'existe pas)."),
  ],
  reponseBreve: (e) => DEFINITION_PRINCIPALE.phases(e).flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...reponseAttendue(e, p)]),
  critere: (e, p) => ({ points: p === "principale" ? 1.5 : p === "cosSin" ? 1 : e.enDegres && p === "radians" ? 0.5 : 1, critere: reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [t("Mesure laissée dans "), l("[0\\,;\\,2\\pi[")], cout: "moitié des points de la mesure principale" },
    { description: [t("Signe de la tangente lu à l'envers")], cout: "0 pt sur la tangente" },
  ],
  criteres: () => ({ methode: 0, piege: 1, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: e.enDegres ? "degres" : "radians", calcul: "exacte" }),
});
