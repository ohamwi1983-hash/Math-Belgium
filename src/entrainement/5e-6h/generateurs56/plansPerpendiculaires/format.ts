import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Droite } from "../communOrthogonalite";
import { P, descriptionSolideL, droiteDansPlan, droitesDuPlan, perpPlan, pointDansPlan, pointSurDroite, position } from "../communOrthogonalite";
import { lireDroiteDesignee, lirePlanDesigne, messageIllisibleDesignation } from "../communOrthogonalite/designation";
import type { ExercicePP } from "./index";

/**
 * Couche C — textes et vérification de `56gen128` (plans perpendiculaires). (A) « vérifier » : verdict, puis droite
 * désignée ; (B) « construire » : perpendiculaire p désignée, puis plan désigné.
 */

type E = ExercicePP;
export type PhasePP = "verdict" | "droite" | "perpendiculaire" | "plan";
export const phasesPP = (e: E): PhasePP[] => (e.variante === "verifier" ? ["verdict", "droite"] : ["perpendiculaire", "plan"]);

export const dL = (d: Droite) => `${d[0]}${d[1]}`;
export const plL = (pl: string[]) => pl.join("");

export function donneesFrag(e: E): Frag[] {
  const sol = descriptionSolideL(e.scene);
  const debut = [tx(`Dans ${sol.texte}`), ...sol.fragments];
  if (e.variante === "verifier") return [...debut, tx(", on considère les plans "), lx(`\\alpha=${plL(e.alpha)}`), tx(" et "), lx(`\\beta=${plL(e.beta)}`), tx(".")];
  return [...debut, tx(", on considère le plan "), lx(`\\alpha=${plL(e.alpha)}`), tx(" et la droite "), lx(`l=${dL(e.l!)}`), tx(".")];
}
export const consigneGenerale = donneesFrag;

export function libelle(_e: E, p: PhasePP): string {
  return { verdict: "Verdict", droite: "La droite qui justifie", perpendiculaire: "Perpendiculaire à α", plan: "Le plan cherché" }[p];
}

export function consigne(e: E, p: PhasePP): Frag[] {
  switch (p) {
    case "verdict":
      return [tx("Les plans "), lx("\\alpha"), tx(" et "), lx("\\beta"), tx(" sont-ils perpendiculaires ? Choisis ta réponse.")];
    case "droite":
      return e.perp
        ? [tx("Justifie : désigne une droite du plan "), lx("\\beta"), tx(" qui est perpendiculaire au plan "), lx("\\alpha"), tx(".")]
        : [tx("Justifie : désigne la droite qui passe par le point "), lx(e.x), tx(" de "), lx("\\beta"), tx(" et qui est perpendiculaire au plan "), lx("\\alpha"), tx(" (elle n'est pas dans "), lx("\\beta"), tx(").")];
    case "perpendiculaire":
      return [tx("Désigne une droite perpendiculaire au plan "), lx("\\alpha"), tx(" qui coupe la droite "), lx("l"), tx(".")];
    case "plan":
      return [tx("Désigne le plan qui contient la droite "), lx("l"), tx(" et qui est perpendiculaire au plan "), lx("\\alpha"), tx(" (trois de ses sommets).")];
  }
}

const OPTIONS_VERDICT: OptionEcran[] = [
  { id: "oui", fragments: [lx("\\alpha\\perp\\beta"), tx(" : ils sont perpendiculaires")] },
  { id: "non", fragments: [tx("Ils ne sont pas perpendiculaires")] },
];

export function mode(e: E, p: PhasePP): ModeEcran {
  if (p === "verdict") return { type: "choix", options: OPTIONS_VERDICT };
  if (p === "plan") return { type: "champs", champs: [{ label: "Plan cherché", labelLatex: "\\pi=", placeholder: `ex : ${e.exemplePlan}`, saisie: { type: "sommets", nature: "plan", figure: e.touchable } }] };
  return { type: "champs", champs: [{ label: "Droite", labelLatex: p === "perpendiculaire" ? "p=" : "g=", placeholder: `ex : ${e.exempleDroite}`, saisie: { type: "sommets", nature: "droite", figure: e.touchable } }] };
}

export const bonneOption = (e: E, _p: PhasePP) => (e.perp ? "oui" : "non");
export function explicationChoix(e: E): string {
  return e.perp ? "Le plan β contient une droite perpendiculaire au plan α : les deux plans sont perpendiculaires." : `La perpendiculaire à α menée par ${e.x}, un point de β, n'est pas dans β : les plans ne sont pas perpendiculaires.`;
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const DEFINITION = "Deux plans sont perpendiculaires si l'un contient une droite perpendiculaire à l'autre.";
const CRITERE = "Une droite est perpendiculaire à un plan si elle est orthogonale à deux droites sécantes de ce plan. Une arête est perpendiculaire aux faces qu'elle traverse.";

export function aide1(_e: E, p: PhasePP): AideEcran {
  if (p === "verdict") return { texte: [tx(DEFINITION)] };
  if (p === "plan") return { texte: [tx("Le plan cherché contient l et la perpendiculaire p à α trouvée à l'écran précédent : deux droites sécantes déterminent un plan.")] };
  return { texte: [tx(CRITERE)] };
}

export function aide2(e: E, p: PhasePP): AideEcran | null {
  const liste = droitesDuPlan(e.scene, e.alpha).map(dL).join(", ");
  switch (p) {
    case "verdict":
      return { texte: [tx(`Par le sommet ${e.x} du plan β, mène la droite perpendiculaire au plan α : est-elle dans β ?`)] };
    case "droite":
      return e.perp
        ? { texte: [tx(`Cherche-la parmi les droites de β : ${droitesDuPlan(e.scene, e.beta).map(dL).join(", ")}. Elle doit être orthogonale à deux droites sécantes de α (${liste}).`)] }
        : { texte: [tx(`Elle part du sommet ${e.x} et doit être orthogonale à deux droites sécantes de α (droites de α : ${liste}).`)] };
    case "perpendiculaire":
      return { texte: [tx(`Elle passe par le sommet ${e.x} de l et doit être orthogonale à deux droites sécantes de α (droites de α : ${liste}).`)] };
    case "plan":
      return { texte: [tx("Trois points suffisent : les deux points de l et l'autre extrémité de p.")] };
  }
}

export function messageIllisible(e: E, p: PhasePP): string {
  if (p === "verdict") return "";
  return p === "plan" ? messageIllisibleDesignation("plan", e.exemplePlan) : messageIllisibleDesignation("droite", e.exempleDroite);
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

export function diagnostiquer(e: E, p: PhasePP, v: string[]): StatutVerification[] {
  const s = e.scene;
  if (p === "verdict") return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
  if (p === "plan") {
    const r = lirePlanDesigne(s, v[0]);
    if (!r) return ["parse_error"];
    if (r.alignes) return ["not_equivalent"];
    return [r.plan.every((n) => pointDansPlan(s, P(s, n), e.beta)) ? "correct" : "not_equivalent"];
  }
  const g = lireDroiteDesignee(s, v[0]);
  if (!g) return ["parse_error"];
  if (!perpPlan(s, g, e.alpha)) return ["not_equivalent"];
  if (p === "droite") return [e.perp ? (droiteDansPlan(s, g, e.beta) ? "correct" : "not_equivalent") : pointSurDroite(s, P(s, e.x), g) ? "correct" : "not_equivalent"];
  const coupe = position(s, g, e.l!) === "secantes";
  return [coupe ? "correct" : "not_equivalent"];
}

export function piege(e: E, p: PhasePP, v: string[]): Frag[] | null {
  const s = e.scene;
  if (p === "verdict") {
    if (v[0] === bonneOption(e, p)) return null;
    return e.perp ? [tx("Cherche dans β une droite perpendiculaire à α : elle existe.")] : [tx("Aucune droite de β n'est perpendiculaire à α : la perpendiculaire à α menée par un point de β sort de β.")];
  }
  if (p === "plan") {
    const r = lirePlanDesigne(s, v[0]);
    if (!r) return null;
    if (r.alignes) return [tx("Ces trois points sont alignés : ils ne déterminent pas un plan.")];
    if (diagnostiquer(e, p, v)[0] === "correct") return null;
    const l = e.l!;
    if (!(pointDansPlan(s, P(s, l[0]), r.plan) && pointDansPlan(s, P(s, l[1]), r.plan))) return [tx("Ce plan ne contient pas la droite l.")];
    return [tx("Ce plan contient l, mais pas la perpendiculaire à α : il n'est pas perpendiculaire à α.")];
  }
  const g = lireDroiteDesignee(s, v[0]);
  if (!g || diagnostiquer(e, p, v)[0] === "correct") return null;
  if (!perpPlan(s, g, e.alpha)) {
    const ortho = droitesDuPlan(s, e.alpha).filter((h) => Math.abs(dotDir(e, g, h)) < 1e-9);
    if (ortho.length === 1) return [tx(`${dL(g)} est orthogonale à ${dL(ortho[0])}, mais pas à deux droites sécantes de α : elle n'est pas perpendiculaire à α.`)];
    if (droiteDansPlan(s, g, e.alpha)) return [tx(`${dL(g)} est dans le plan α : elle ne peut pas lui être perpendiculaire.`)];
    return [tx(`${dL(g)} n'est pas perpendiculaire au plan α : elle n'est pas orthogonale à deux droites sécantes de α.`)];
  }
  if (p === "droite") return e.perp ? [tx(`${dL(g)} est bien perpendiculaire à α, mais elle n'est pas dans le plan β.`)] : [tx(`${dL(g)} est bien perpendiculaire à α, mais elle ne passe pas par ${e.x}.`)];
  return [tx(`${dL(g)} est bien perpendiculaire à α, mais elle ne coupe pas la droite l.`)];
}

function dotDir(e: E, a: Droite, b: Droite): number {
  const s = e.scene;
  const u = { x: P(s, a[1]).x - P(s, a[0]).x, y: P(s, a[1]).y - P(s, a[0]).y, z: P(s, a[1]).z - P(s, a[0]).z };
  const w = { x: P(s, b[1]).x - P(s, b[0]).x, y: P(s, b[1]).y - P(s, b[0]).y, z: P(s, b[1]).z - P(s, b[0]).z };
  return u.x * w.x + u.y * w.y + u.z * w.z;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhasePP): Frag[] {
  switch (p) {
    case "verdict":
      return e.perp ? [lx(`(${plL(e.alpha)})\\perp(${plL(e.beta)})`)] : [tx(`Les plans ${plL(e.alpha)} et ${plL(e.beta)} ne sont pas perpendiculaires.`)];
    case "droite":
      return e.perp ? [tx(`Par exemple ${dL(e.g)}, une droite de β perpendiculaire à α.`)] : [tx(`${dL(e.g)} : elle est perpendiculaire à α et elle n'est pas dans β.`)];
    case "perpendiculaire":
      return [tx(`Par exemple ${dL(e.g)}.`)];
    case "plan":
      return [tx(`Le plan ${plL(e.beta)}.`)];
  }
}
export const recap = (e: E, p: PhasePP): Frag[] => {
  if (p === "verdict") return e.perp ? [lx("\\alpha\\perp\\beta")] : [tx("pas perpendiculaires")];
  if (p === "plan") return [tx(`plan ${plL(e.beta)}`)];
  return [tx(`${dL(e.g)}${p === "droite" && !e.perp ? "" : " (par exemple)"}`)];
};

export function reponseBreve(e: E): Frag[] {
  if (e.variante === "verifier")
    return e.perp
      ? [lx(`(${plL(e.alpha)})\\perp(${plL(e.beta)})`), tx(` : le plan β contient la droite ${dL(e.g)}, perpendiculaire à α.`)]
      : [tx(`Non : la perpendiculaire ${dL(e.g)} à α menée par ${e.x} n'est pas dans β.`)];
  return [tx(`Le plan ${plL(e.beta)} : il contient l et la droite ${dL(e.g)}, perpendiculaire à α.`)];
}
