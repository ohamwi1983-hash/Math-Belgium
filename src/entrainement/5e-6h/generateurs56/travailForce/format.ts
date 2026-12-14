import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { FIN, arrL, colL, cosDeg, lireNombreV, nbL, proche, sommeProduitsL, statutArrondi, statutExact } from "../communProduitScalaire";
import type { ExerciceTF } from "./index";
import { G, natureDe } from "./index";

/** Couche C — textes et vérification de `56gen150` (travail d'une force ; g = 9,81 N/kg). */

type E = ExerciceTF;
export type PhaseTF = "nature" | "travail" | "poids" | "angle" | "travailComp" | "natureComp";
export function phasesTF(e: E): PhaseTF[] {
  if (e.famille === "angle") return ["nature", "travail"];
  if (e.famille === "poids") return ["poids", "travail"];
  if (e.famille === "pente") return ["angle", "travail"];
  return ["travailComp", "natureComp"];
}

const GL = "{g=9{,}81\\text{ N/kg}}";
export const WL = (e: E) => (e.famille === "angle" ? "W" : e.famille === "composantes" ? "W" : "W(\\vec{P})");

export function consigneGenerale(e: E): Frag[] {
  const F = lx(`${nbL(e.F)}\\text{ N}`);
  const d = lx(`${nbL(e.d)}\\text{ m}`);
  const th = lx(`${e.theta}^\\circ`);
  switch (e.contexte) {
    case "tracteur":
      return [tx("Un tracteur tire sa remorque avec une force de "), F, tx(", dans la direction et le sens du déplacement. La remorque avance de "), d, tx(".")];
    case "cheval":
      return [tx("Un cheval tire un wagonnet le long des rails avec une force de "), F, tx(". La corde fait un angle de "), th, tx(" avec les rails. Le wagonnet avance de "), d, tx(".")];
    case "retenir":
      return [tx("Dans une descente, une personne retient un chariot : elle exerce une force de "), F, tx(" qui fait un angle de "), th, tx(" avec le déplacement du chariot. Le chariot descend de "), d, tx(".")];
    case "freins":
      return [tx("Un cycliste freine : les freins exercent une force de "), F, tx(", opposée au déplacement, pendant "), d, tx(".")];
    case "porter":
      return [tx("Un serveur porte un plateau à hauteur constante : il exerce une force verticale de "), F, tx(" vers le haut et marche tout droit sur "), d, tx(".")];
    case "monteCharge":
      return [tx(`Un monte-charge ${e.monte ? "monte" : "descend"} un meuble de masse `), lx(`${e.m}\\text{ kg}`), tx(" d'une hauteur de "), lx(`${e.h}\\text{ m}`), tx(". On prend "), lx(GL), tx(".")];
    case "funiculaire":
      if (e.famille === "poids") return [tx(`Un funiculaire ${e.monte ? "hisse" : "fait descendre"} une cabine de masse `), lx(`${nbL(e.m)}\\text{ kg}`), tx(" d'un dénivelé de "), lx(`${e.h}\\text{ m}`), tx(". On prend "), lx(GL), tx(".")];
      return [tx("Une cabine de funiculaire de masse "), lx(`${nbL(e.m)}\\text{ kg}`), tx(" monte de "), d, tx(" le long d'une pente qui fait un angle "), lx(`{\\alpha=${e.alpha}^\\circ}`), tx(" avec l'horizontale. On prend "), lx(GL), tx(".")];
    case "train":
      return [tx(`Un train de masse `), lx(`${nbL(e.m)}\\text{ kg}`), tx(e.monte ? " monte " : " descend "), d, tx(" sur une voie qui fait un angle "), lx(`{\\alpha=${e.alpha}^\\circ}`), tx(" avec l'horizontale. On prend "), lx(GL), tx(".")];
    case "luge":
      return [tx("Une luge et son passager, de masse totale "), lx(`${e.m}\\text{ kg}`), tx(", descendent "), d, tx(" sur une pente qui fait un angle "), lx(`{\\alpha=${e.alpha}^\\circ}`), tx(" avec l'horizontale. On prend "), lx(GL), tx(".")];
    case "robot":
      return [tx("Dans un repère orthonormé de l'espace (unité : le mètre), un robot déplace une caisse : il exerce une force "), lx(`\\vec{F}${colL(e.Fv, 3)}`), tx(" (en newtons) pendant le déplacement "), lx(`\\vec{d}${colL(e.dv, 3)}`), tx(" (en mètres).")];
  }
}

export function libelle(_e: E, p: PhaseTF): string {
  return { nature: "La nature du travail", travail: "Le travail", poids: "Le poids", angle: "L'angle entre le poids et le déplacement", travailComp: "Le travail", natureComp: "La nature du travail" }[p];
}

const quelleForce = (e: E) => (e.famille === "angle" ? (e.contexte === "freins" ? "de la force de freinage" : "de cette force") : "du poids");

export function consigne(e: E, p: PhaseTF): Frag[] {
  switch (p) {
    case "nature":
    case "natureComp":
      return [tx(`Le travail ${e.famille === "composantes" ? "de la force" : quelleForce(e)} est-il moteur, résistant ou nul ?`)];
    case "travail":
      return [tx(`Calcule le travail ${quelleForce(e)} en joules (arrondis à l'unité).`)];
    case "poids":
      return [tx("Calcule l'intensité P du poids de "), tx(e.contexte === "monteCharge" ? "du meuble" : "la cabine"), tx(" en newtons.")];
    case "angle":
      return [tx("Détermine l'angle θ entre le poids "), lx("\\vec{P}"), tx(" et le déplacement "), lx("\\vec{d}"), tx(" (en degrés).")];
    case "travailComp":
      return [tx("Calcule le travail "), lx("W=\\vec{F}\\bullet\\vec{d}"), tx(" de la force, en joules.")];
  }
}

const OPTIONS = [
  { id: "moteur", texte: "Moteur" },
  { id: "resistant", texte: "Résistant" },
  { id: "nul", texte: "Nul" },
];

export function mode(e: E, p: PhaseTF): ModeEcran {
  switch (p) {
    case "nature":
    case "natureComp":
      return { type: "choix", options: OPTIONS.map((o) => ({ id: o.id, fragments: [tx(o.texte)] })) };
    case "travail":
      return { type: "champs", champs: [{ label: "Travail", labelLatex: `${WL(e)}\\ (\\text{en J})=`, placeholder: "ex : −98765432" }] };
    case "poids":
      return { type: "champs", champs: [{ label: "Poids", labelLatex: "P\\ (\\text{en N})=", placeholder: "ex : 0,5" }] };
    case "angle":
      return { type: "champs", champs: [{ label: "Angle", labelLatex: "\\theta\\ (\\text{en degrés})=", placeholder: "ex : 37,5" }] };
    case "travailComp":
      return { type: "champs", champs: [{ label: "Travail", labelLatex: "W\\ (\\text{en J})=", placeholder: "ex : −98765" }] };
  }
}
export const estChoix = (_e: E, p: PhaseTF) => p === "nature" || p === "natureComp";
export const bonneOption = (e: E, p: PhaseTF) => (estChoix(e, p) ? natureDe(e.W) : "");

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(_e: E, p: PhaseTF): AideEcran {
  switch (p) {
    case "nature":
    case "natureComp":
      return { texte: [tx("Le travail est moteur s'il est positif (la force aide le mouvement), résistant s'il est négatif (elle le freine), nul si la force est perpendiculaire au déplacement.")] };
    case "travail":
      return { texte: [tx("Le travail est le produit scalaire de la force et du déplacement :")], latex: "W=\\vec{F}\\bullet\\vec{d}=F\\cdot d\\cdot\\cos\\theta" };
    case "poids":
      return { texte: [tx("Le poids d'un objet de masse m vaut "), lx("P=m\\cdot g"), tx(", vertical, vers le bas.")] };
    case "angle":
      return { texte: [tx("Le poids est vertical, vers le bas ; le déplacement suit la pente. Trace un angle droit entre la verticale et l'horizontale, puis ajoute ou retire l'angle α de la pente.")] };
    case "travailComp":
      return { texte: [tx("Le travail est le produit scalaire de la force et du déplacement ; dans un repère orthonormé :")], latex: "W=F_x\\cdot d_x+F_y\\cdot d_y+F_z\\cdot d_z" };
  }
}

export function aide2(e: E, p: PhaseTF): AideEcran | null {
  switch (p) {
    case "nature":
      return { texte: [tx(`L'angle entre la force et le déplacement vaut ${e.theta}°. Compare-le à 90°.`)] };
    case "natureComp":
      return { texte: [tx("Regarde le signe du travail que tu viens de calculer.")] };
    case "travail":
      if (e.famille === "poids") return { texte: [tx(`Le poids est vertical vers le bas ; la ${e.contexte === "monteCharge" ? "charge" : "cabine"} ${e.monte ? "monte : le poids freine le mouvement" : "descend : le poids aide le mouvement"}. Multiplie le poids par la hauteur, avec le bon signe.`)] };
      return { texte: [tx("Remplace : "), lx(`F=${nbL(e.F, 2)}\\text{ N}`), tx(", "), lx(`d=${nbL(e.d)}\\text{ m}`), tx(" et "), lx(`\\theta=${e.theta}^\\circ`), tx(" (calculatrice en degrés).")] };
    case "poids":
      return { texte: [tx("Multiplie la masse (en kg) par "), lx(GL), tx(".")] };
    case "angle":
      return { texte: [tx(`L'objet ${e.monte ? "monte" : "descend"} : l'angle entre le poids (vers le bas) et le déplacement est ${e.monte ? "plus grand" : "plus petit"} que 90°.`)] };
    case "travailComp":
      return { texte: [tx("Écris les trois produits :")], latex: sommeProduitsL(e.Fv, e.dv, 3) };
  }
}

export function messageIllisible(_e: E, p: PhaseTF): string {
  if (p === "nature" || p === "natureComp") return "";
  if (p === "angle") return `Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif).${FIN}`;
  if (p === "poids") return `Nombre non reconnu : écris un nombre de newtons, par exemple 490,5 (l'unité N est facultative).${FIN}`;
  return `Nombre non reconnu : écris un nombre de joules, par exemple −12500 (l'unité J est facultative).${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

export function diagnostiquer(e: E, p: PhaseTF, v: string[]): StatutVerification[] {
  const t = v[0] ?? "";
  switch (p) {
    case "nature":
    case "natureComp":
      return [t === natureDe(e.W) ? "correct" : "not_equivalent"];
    case "travail":
      return [statutArrondi(t, e.W, 0)];
    case "poids":
      return [statutArrondi(t, e.m * G, 2)];
    case "angle":
      return [statutExact(t, e.theta)];
    case "travailComp":
      return [statutExact(t, e.W)];
  }
}

export function piege(e: E, p: PhaseTF, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const t = v[0] ?? "";
  if (p === "nature" || p === "natureComp") {
    const n = natureDe(e.W);
    return [tx(n === "nul" ? "La force est perpendiculaire au déplacement : son travail est nul." : n === "moteur" ? "La force a une composante dans le sens du déplacement : travail moteur." : "La force a une composante dans le sens contraire du déplacement : travail résistant.")];
  }
  const x = lireNombreV(t);
  if (x === null) return null;
  const tol = (y: number, d = 0) => Math.abs(x - y) <= 0.5 * 10 ** -d + 1e-9;
  if (p === "poids") return tol(e.m, 2) ? [tx("C'est la masse : le poids vaut la masse multipliée par g.")] : null;
  if (p === "angle") return proche(x, e.alpha) ? [tx("C'est l'angle de la pente, pas l'angle entre le poids et le déplacement.")] : proche(x, 180 - e.theta) ? [tx(e.monte ? "En montée, le poids s'oppose au mouvement : l'angle est obtus." : "En descente, le poids aide le mouvement : l'angle est aigu.")] : null;
  if (p === "travailComp") {
    if (proche(x, e.Fv.x * e.dv.x + e.Fv.y * e.dv.y)) return [tx("Tu as oublié le produit des troisièmes composantes.")];
    if (Math.abs(e.W) > 0 && proche(x, -e.W)) return [tx("Vérifie les signes des produits.")];
    return null;
  }
  // travail
  if (Math.abs(e.W) > 0.5 && tol(-e.W)) return [tx(e.W < 0 ? "Le travail est résistant : il est négatif." : "Le travail est moteur : il est positif.")];
  if (e.famille === "poids") {
    if (tol(Math.sign(e.W) * e.m * e.h) || tol(-Math.sign(e.W) * e.m * e.h)) return [tx("Utilise le poids (m·g) et non la masse.")];
    return null;
  }
  const Fd = e.F * e.d;
  if (e.theta !== 0 && e.theta !== 180 && tol(Fd)) return [tx("Tu as oublié le cosinus de l'angle.")];
  if (tol(Fd * Math.sin((e.theta * Math.PI) / 180))) return [tx("Tu as pris le sinus : le travail utilise le cosinus de l'angle entre la force et le déplacement.")];
  if (tol(Fd * Math.cos(e.theta))) return [tx("Ta calculatrice est en radians : règle-la en degrés.")];
  if (e.famille === "pente" && tol(Fd * cosDeg(e.alpha))) return [tx("Tu as utilisé l'angle de la pente : il faut l'angle entre le poids et le déplacement.")];
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

const NATURE = { moteur: "Moteur", resistant: "Résistant", nul: "Nul" };
export function reponse(e: E, p: PhaseTF): Frag[] {
  switch (p) {
    case "nature":
      return [tx(`${NATURE[natureDe(e.W)]} : l'angle de ${e.theta}° est ${e.theta < 90 ? "aigu" : e.theta > 90 ? "obtus" : "droit"}.`)];
    case "natureComp":
      return [tx(`${NATURE[natureDe(e.W)]} : W ${e.W > 0 ? "> 0" : e.W < 0 ? "< 0" : "= 0"}.`)];
    case "travail":
      return [lx(`${WL(e)}${Number.isInteger(Math.round(e.W * 1e6) / 1e6) ? "=" : "\\approx"}${arrL(e.W, 0)}\\text{ J}`)];
    case "poids":
      return [lx(`P=${nbL(e.m * G, 2)}\\text{ N}`)];
    case "angle":
      return [lx(`\\theta=${e.theta}^\\circ`)];
    case "travailComp":
      return [lx(`W=${nbL(e.W)}\\text{ J}`)];
  }
}
export function recap(e: E, p: PhaseTF): Frag[] {
  if (p === "nature" || p === "natureComp") return [tx(NATURE[natureDe(e.W)].toLowerCase())];
  return reponse(e, p);
}
export const reponseBreve = (e: E): Frag[] => (e.famille === "composantes" ? [...reponse(e, "travailComp"), tx(" (travail "), tx(NATURE[natureDe(e.W)].toLowerCase()), tx(")")] : reponse(e, "travail"));
export { GL };
